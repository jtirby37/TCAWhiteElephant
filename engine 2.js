/* Pure game logic; no browser or Firebase dependencies. */
export const DEFAULTS={maxSteals:2,seconds:60,finalSwap:true,immediateBack:false,ownGift:false,freeze:true};
const fail=m=>{throw new Error(m)};
const clone=x=>JSON.parse(JSON.stringify(x));
export function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export function newGame(submissions,order,now=Date.now()){
 const ids=Object.keys(submissions||{});if(ids.length<2)fail('At least two submissions are required.');
 if(order.length!==ids.length||new Set(order).size!==ids.length||order.some(id=>!submissions[id]))fail('Turn order must contain every participant exactly once.');
 const gifts={};shuffle(ids).forEach((id,i)=>{gifts['g'+(i+1)]={number:i+1,wrap:submissions[id].wrap||'cranberry',opened:false,steals:0,owner:null}});
 // Private mapping is kept outside public game state.
 return {state:{phase:'playing',players:Object.fromEntries(ids.map(id=>[id,{name:submissions[id].name}])),order,turn:0,active:order[0],gifts,deadline:now+60000,paused:false,remaining:60000,log:[{at:now,text:'The exchange has begun.'}],chain:0,longestChain:0,stealStats:{}},mapping:null};
}
export function setup(submissions,order,now=Date.now(),giftOrder=shuffle(Object.keys(submissions))){
 const {state}=newGame(submissions,order,now);const mapping={};giftOrder.forEach((id,i)=>{const gid='g'+(i+1);mapping[gid]=id;state.gifts[gid].wrap=submissions[id].wrap||'cranberry'});return {state,mapping};
}
export function giftOf(s,id){return Object.keys(s.gifts).find(k=>s.gifts[k].owner===id)}
export function frozen(g){return g.steals>=2}
function name(s,id){return s.players[id]?.name||'Player'}
function log(s,text,now){s.log=[...(s.log||[]),{at:now,text}].slice(-150)}
function timer(s,now){s.deadline=now+60000;s.remaining=60000;s.paused=false}
function advance(s,now){s.longestChain=Math.max(s.longestChain||0,s.chain||0);s.chain=0;delete s.blocked;s.turn++;if(s.turn>=s.order.length){s.phase='final';s.active=s.order[0];timer(s,now);log(s,`${name(s,s.active)} may make a final swap or keep their gift.`,now)}else{s.active=s.order[s.turn];timer(s,now)}}
// Require an assignment of remaining unopened gifts to giftless players without self-gifts.
// This avoids stranding someone with their own gift even if all opened gifts become frozen.
export function feasible(s,mapping){const people=s.order.filter(id=>!giftOf(s,id)),left=Object.keys(s.gifts).filter(g=>!s.gifts[g].opened);if(people.length!==left.length)return false;const assigned={};function match(p,seen){for(const g of left){if(mapping[g]===p||seen.has(g))continue;seen.add(g);if(!assigned[g]||match(assigned[g],seen)){assigned[g]=p;return true}}return false}return people.every(p=>match(p,new Set()))}
export function action(state,mapping,submissions,type,gid,now=Date.now()){
 const s=clone(state);if(!['playing','final'].includes(s.phase))fail('The game is not active.');
 if(type==='pause'){if(s.paused)fail('Already paused.');s.remaining=Math.max(0,s.deadline-now);s.paused=true;return s}
 if(type==='resume'){if(!s.paused)fail('Not paused.');s.deadline=now+(s.remaining??60000);s.paused=false;return s}
 if(type==='resetTimer'){timer(s,now);return s}
 if(s.paused)fail('Resume the game before making a move.');const p=s.active,g=s.gifts[gid];
 if(s.phase==='final'){
  if(type==='keep'){s.phase='finished';delete s.active;delete s.deadline;log(s,'The exchange is complete!',now);return s}
  if(type!=='swap'||!g?.opened||g.owner===p)fail('Choose another player’s opened gift.');const own=s.gifts[giftOf(s,p)],other=g.owner;if(frozen(g)||frozen(own))fail('Frozen gifts cannot be swapped.');if(mapping[gid]===p||mapping[giftOf(s,p)]===other)fail('A final swap cannot give either player their own gift.');own.owner=other;g.owner=p;g.steals++;s.stealStats={...s.stealStats,[p]:(s.stealStats?.[p]||0)+1};s.phase='finished';delete s.active;delete s.deadline;log(s,`${name(s,p)} made the final swap with ${name(s,other)}.`,now);return s;
 }
 if(!g)fail('Choose a gift.');if(giftOf(s,p))fail('Active player already has a gift.');if(mapping[gid]===p)fail('You cannot select your own gift.');
 if(type==='open'){
  if(g.opened)fail('Gift already opened.');const sub=submissions[mapping[gid]];if(!sub)fail('Gift submission missing.');Object.assign(g,{opened:true,owner:p,title:sub.title,description:sub.description||'',image:sub.image||'',product:sub.product||'',giver:sub.name,giverId:mapping[gid]});if(!feasible(s,mapping))fail('That choice would leave a future player with their own gift. Choose another gift.');log(s,`${name(s,p)} opened ${g.title} (from ${g.giver}).`,now);advance(s,now);
 }else if(type==='steal'){
  if(!g.opened||!g.owner)fail('Only opened gifts can be stolen.');if(frozen(g))fail('This gift is frozen.');if(s.blocked===gid)fail('No immediate steal-back.');const victim=g.owner;g.owner=p;g.steals++;s.active=victim;s.blocked=gid;s.chain=(s.chain||0)+1;s.stealStats={...s.stealStats,[p]:(s.stealStats?.[p]||0)+1};if(!feasible(s,mapping))fail('That steal would leave a player with only their own unopened gift. Choose another gift.');timer(s,now);log(s,`${name(s,p)} stole ${g.title} from ${name(s,victim)}${frozen(g)?' — gift frozen!':'.'}`,now);
 }else fail('Unknown action.');return s;
}
export function legal(state,mapping,subs,type,gid){try{const slim={...state,gifts:Object.fromEntries(Object.entries(state.gifts).map(([id,g])=>{const {image,...rest}=g;return [id,rest]})),log:[]};action(slim,mapping,subs,type,gid);return true}catch{return false}}
