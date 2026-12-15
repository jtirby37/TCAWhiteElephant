# TCA Analytics White Elephant

A GitHub Pages website for a hybrid, host-controlled virtual gift exchange. Create a room on December 15, 2026, send the submission link today, and start the game on December 16, 2026. Rooms remain saved in Firebase until you delete them. There is no automatic expiration or countdown to the event itself; the host closes submissions and starts manually. Reusable for future events.

## 1. Create and configure Firebase (one time)

1. Go to https://console.firebase.google.com/ and create a project (prefer a separate project from any other games). Analytics is optional; disable it if you do not need it. Use the Spark/no-billing plan if it is available for your project.
2. In Project Overview, choose the web app `</>` icon. Register a web app, for example `TCA White Elephant`. You do not need Firebase Hosting.
3. Under Project settings > General > Your apps, copy the **web app configuration object**. Replace the placeholder fields in `config.js` with your actual object. Keep `export const firebaseConfig =` before the object. Never add a service account JSON, Admin SDK private key, or host password to GitHub.
4. Build > Realtime Database > Create Database. Choose your desired region, select locked mode, and create it. Copy the actual database URL from the database page into the `databaseURL` field of `config.js`; use the exact regional URL, not a guessed URL.
5. In the Realtime Database **Rules** tab, replace all existing rules with the entire contents of `database.rules.json`, then click **Publish**. These are designed for this standalone project; do not overwrite another project's rules if it contains unrelated data.
6. Build > Authentication > Get started > Sign-in method. Enable **Email/Password** (not email link) and **Anonymous** authentication.
7. Authentication > Settings > Authorized domains: add your GitHub Pages hostname, e.g. `jtirby37.github.io` (no `https://`, slash, or repository path). For local testing, add `localhost` if it is not listed.

The Firebase web configuration is not a secret. Firebase authentication and database rules protect private submissions. A high-entropy room code acts as an invitation link, not a full corporate identity verification system. Anyone with the link and access to Firebase can join; an anonymous user can submit once per browser identity, but can use another browser to submit again. Review the participant roster before starting. Public board data becomes visible to people with the room code once opened. Do not enter confidential information or actual gift redemption codes. Obtain any required workplace approval before storing employee data in an external Firebase project.

## 2. Publish to GitHub Pages

1. Create a new GitHub repository, e.g. `WhiteElephant`, using the account that owns your GitHub Pages site. A public repository works with GitHub Pages on a free personal plan; use your organization's approved hosting policy instead if required.
2. Unzip this package. Upload **the files themselves** to the root of the repository, not a nested folder. Ensure `index.html`, `app.js`, `engine.js`, `style.css`, `config.js` and `.nojekyll` are at the root. The rules file and README can also be kept in the repo; do not upload any actual backups or results.
3. Commit the files. Repository Settings > Pages > Build and deployment > Source: Deploy from a branch > `main` > `/ (root)` > Save.
4. Once GitHub Pages publishes, open `https://YOUR-USERNAME.github.io/WhiteElephant/` (replace the username and repository name). If your account is `jtirby37` and repo is `WhiteElephant`, that is `https://jtirby37.github.io/WhiteElephant/`.
5. Click **Host**, create a host email/password account, and create a room. Save the eight-character room code and your login privately. You can sign in and reopen the same room on another device by entering the code. The room list on the dashboard is stored locally for convenience, not as the sole source of room access.

## 3. Today: collect gifts

- From the host dashboard, copy the **submission link** and distribute it through Teams or email. Employees need no account registration; their anonymous Firebase identity is saved in their browser.
- Employees enter name, gift title, description, optional product URL and image URL or uploaded photo, and select one of five wrapping styles. Uploaded photos are compressed on-device to a small JPEG and saved in the database (no Firebase Storage required). Employees get confirmation only after the write is acknowledged. They can edit using the same browser until submissions close. A different browser/device may create a second entry; remove duplicates from the host dashboard.
- Employees can submit from home or a mobile phone if workplace networking blocks the site, provided company policy permits it. Both GitHub Pages AND Firebase (including `www.gstatic.com`, Firebase Auth/Identity Toolkit and Realtime Database endpoints) must work on the submitting device. A GitHub Pages page alone is not enough.
- Entries persist overnight in Firebase even when every browser is closed. Host can review/edit/remove/add gifts and export a CSV. Save a **private JSON backup** after submissions close and before starting; it includes unrevealed gifts and employee names and must not be shared or committed to GitHub.
- No private gift-card codes, redemption links, payment details or secrets. Contributors deliver actual virtual gifts directly to their final recipients after the event.

## 4. Tomorrow: play

1. Sign in to Host, enter your saved room code, verify all 25 submissions and remove duplicates/absent participants. Close submissions when ready. Export a private backup.
2. The starting turn order is randomized; click Randomize order again if desired or use up/down arrows. Gift numbering is independently randomized when you start.
3. Open the **live board** in a separate browser window/tab and share only that window in Teams or display it on the conference room screen. Keep the host dashboard private. Remote participants can also open the board link. Start the game when ready.
4. Ask the active player for a number or opened gift. Click Open/Steal on the host dashboard. Gift title, description, image, product link and contributor appear on the live board only when opened. The host can see contributors privately beforehand.
5. A steal transfers ownership and immediately gives the displaced player the next decision. Their chain continues until an unopened gift is taken. The next scheduled player then starts. The 60-second countdown resets for each decision; at zero the host still decides what happens (no automatic moves). Pause/resume/reset controls are provided.
6. Each gift freezes at two steals. Immediate steal-back and choosing your own gift are prohibited. The engine also disables a choice that would leave remaining giftless players unable to receive distinct unopened non-self gifts. This is a deliberately conservative safeguard that may disable a move that could otherwise work via later stealing. It prevents a last-player deadlock without relaxing your rules.
7. After the final scheduled turn, the first player may keep their gift or swap with another eligible player. Both gifts must be unfrozen and neither recipient may get their own gift. A final swap increments the target gift's steal count, not the outgoing gift's. No eligible swaps means Keep is the only option.
8. Undo restores the previous gameplay state (up to ten actions), including ownership and steals, and resets the timer. It clears voting if undoing a completed exchange. Reset game preserves submissions but clears gameplay, votes and gift numbering. Only one host should actively control the game. No trading after the game.
9. After the game, share the **voting link**. Employees should vote using the same browser identity they used to submit. Host can see the vote count, export votes, and publish the awards to the live board. Publication closes voting. Ties display all winning gifts. Manually added participants do not have a linked voting identity unless their submission was originally made by their own browser. Export final gift assignments as CSV and arrange private gift delivery.

## 5. Emergency fallback

Download `offline.html` and a private JSON backup before the event. Open the HTML directly in a modern browser (no internet, server, Firebase or GitHub required). Import the private backup. It supports opening, stealing, final swaps, timer, undo, reset and CSV export. Use Show/Hide controls to avoid displaying host buttons during presentation; switch to a private host screen when needed. It is a single-device backup and does not support remote submissions, live synchronization or voting. Download updated backups if you want to resume elsewhere. The fallback does not upload changes back to Firebase. Keep a local copy of both files. If Firebase is blocked *before* gifts have been collected, gather submissions through an approved corporate form and enter them into the offline tool manually.

## 6. Preflight test (do this before sending the real submission link)

- Make a separate test room. Open its submission link in two different browser profiles or devices; submit two test gifts, including a photo. Reopen one page and verify the gift is still saved.
- Sign out of the host account, sign in again, reopen the test room, and verify both submissions remain. Check that an ordinary participant cannot read someone else's submission or perform host moves (Firebase rules).
- Open the board on your work network, start the test exchange, verify opened details and giver, complete the final decision, vote from an original submission device, and publish awards.
- Export backup and test `offline.html`. Confirm your screen sharing is showing the board, not host view.
- Test the real submission link from a coworker's work device. If blocked, do not try to evade your employer's security controls; use an approved collection workflow and offline game if permitted.

## Technical notes

- ES modules; no build step or dependencies to install. The online app loads Firebase Web SDK 10.14.1 from Google's CDN. The offline file bundles the engine and styles inline.
- `npm test` runs the pure JS game engine simulations (Node 18+). The Firebase integration requires your actual project configuration; it has not been live-tested against your account or employer network.
- A room is stored at `/rooms/<CODE>`. The private contributor mapping and unrevealed submissions are host-only, except each participant can read/write their own entry while open. Board state is readable by authenticated users who have the room code. Host mutations use Firebase transactions; UI indicates connection status. On network failure do not assume unacknowledged writes are saved.
- No automatic room deletion. Delete obsolete rooms manually in the Firebase console when company retention requirements allow; be careful to remove only the intended room. Monitor your Firebase usage, especially photos, realtime listeners and downloads. A 25-person exchange is intended for low usage, but service quotas and pricing may change.
