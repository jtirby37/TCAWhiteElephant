import assert from 'node:assert/strict';
import {setup,action,legal,feasible,frozen,giftOf,shuffle} from './engine.js';
const subs=Object.fromEntries(Array.from({length:25},(_,i)=>['p'+i,{name:'Person '+i,title:'Gift '+i,wrap:'cranberry'}]));
const ids=Object.keys(subs);let games=0,moves=0,steals=0,swaps=0;
for(const n of [2,3,4,10,25])for(let j=0;j<120;j++){
 const participants=ids.slice(0,n),selected=Object.fromEntries(participants.map(id=>[id,subs[id]]));const {state,mapping}=setup(selected,shuffle(participants),1000,shuffle(participants));let s=state,turns=0;
 assert(feasible(s,mapping));
 while(s.phase==='playing'){
  const opts=Object.entries(s.gifts).map(([g,v])=>[v.opened?'steal':'open',g]).filter(([t,g])=>legal(s,mapping,selected,t,g));assert(opts.length,'No legal moves');
  const stealOpts=opts.filter(([t])=>t==='steal'),options=stealOpts.length&&Math.random()<.72?stealOpts:opts;const [t,g]=options[Math.floor(Math.random()*options.length)];const prev=s;s=action(s,mapping,selected,t,g,1000+turns*100);if(t==='steal'){steals++;assert.equal(s.active,prev.gifts[g].owner);assert(!legal(s,mapping,selected,'steal',g));}
  assert(feasible(s,mapping));assert.equal(new Set(Object.values(s.gifts).filter(g=>g.owner).map(g=>g.owner)).size,Object.values(s.gifts).filter(g=>g.owner).length);for(const [id,v] of Object.entries(s.gifts)){assert(v.steals<=2);if(v.owner)assert.notEqual(v.owner,mapping[id]);if(frozen(v))assert(!legal(s,mapping,selected,'steal',id));if(!v.opened)assert(!v.title&&!v.giver&&!v.image)}
  turns++;moves++;assert(turns<=3*n);
 }
 assert.equal(s.phase,'final');const options=Object.keys(s.gifts).filter(g=>legal(s,mapping,selected,'swap',g));if(options.length){s=action(s,mapping,selected,'swap',options[0]);swaps++}else{s=action(s,mapping,selected,'keep')};assert.equal(s.phase,'finished');for(const id of participants){const g=giftOf(s,id);assert(g);assert.notEqual(mapping[g],id)}games++;
}
const {state:s,mapping:m}=setup(subs,ids,1000,ids);assert.throws(()=>action(s,m,subs,'open','g1'),/own gift/);const p=action(s,m,subs,'pause',null,1500);assert.equal(p.remaining,59500);assert.throws(()=>action(p,m,subs,'open','g2'),/Resume/);const r=action(p,m,subs,'resume',null,2500);assert.equal(r.deadline,62000);
console.log(`PASS: ${games} simulated games; ${moves} moves; ${steals} steals; ${swaps} final swaps. No duplicate owners, self-gifts, frozen-gift violations, deadlocks or immediate steal-backs.`);
