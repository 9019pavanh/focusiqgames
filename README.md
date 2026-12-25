# Focus IQ

**Quick brain games you can play alone or with friends in a live room, on any phone, with no app to install.**

🌐 **Play now:** https://focusiqgames.web.app

## Games

| Game | What you do | Ranked by |
|---|---|---|
| **Number Rush** | Tap the numbers (or letters) in order as fast as you can. Grid sizes from 3×3 to 10×10. | Fastest time, separately for each grid size and mode |
| **Colour Clash** | Tap the colour the word is written in, not the word itself. | Highest score |
| **Memory Grid** | Watch the tiles light up, then tap the same ones. One more each level. | Highest level |
| **Odd One Out** | One tile is a slightly different colour: tap it. 30 seconds. | Highest score |
| **Quick Maths** | Pick the right answer from 4. A wrong tap takes 1 point away. 30 seconds. | Highest score |
| **Arrow Focus** | Tap the way the middle arrow points while the side arrows try to trick you. Easy (left/right), Medium (side arrows point the other way), Hard (4 directions; a red middle arrow means tap the opposite way). 30 seconds. | Highest score, separately for each level |
| **Brain Back** | A picture appears every 2 seconds. Tap Match when it is the same as the one 1, 2 or 3 pictures back (the level). 8 matches per game: +2 each, −2 for a wrong tap, −1 for a miss. | Highest points (best 16), separately for each level |

## Features

- **Play with friends:** host a room and share its 6-digit code or link. Everyone gets the **same puzzle** in each round, and a room-only leaderboard shows who won.
- **Rank stickers:** after each room round, every player sees a drawn sticker for their place: a person lifting a trophy for 1st, medals for 2nd and 3rd, encouragement in the middle, and a crying person under a rain cloud for last.
- **All-time records:** every game shows the current record holder ("beat it!") and an all-time top 10.
- **Your IQ level:** when a game ends, a result card shows your IQ level, from "Keep practising" to "Advanced intelligent". Every game has a set average (30 seconds for Number Rush 5 × 5), and an average result is IQ 100. Mistakes lower it. The averages are in `public/iq.js`. It is a fun game score, not a real IQ test.
- **Installable (PWA):** add it to the home screen on Android or iPhone; it opens like an app.
- **No sign-up:** players just type a name.

## Install on your phone

No Play Store or App Store needed. Focus IQ installs straight from the website.

**Android (Chrome):**
1. Open **https://focusiqgames.web.app** in Chrome.
2. Tap the **⋮** menu (top right).
3. Tap **Add to Home screen** (or **Install app**), then **Install**.
4. The Focus IQ icon appears on your home screen. Tap it to open it like an app.

**iPhone (Safari):**
1. Open **https://focusiqgames.web.app** in Safari.
2. Tap the **Share** button (square with an arrow, at the bottom).
3. Scroll down and tap **Add to Home Screen**, then **Add**.
4. The Focus IQ icon appears on your home screen.

**Laptop (Chrome or Edge):** open the site and click the **install icon** at the right end of the address bar.

To remove it, long-press the icon and choose **Uninstall** (Android) or **Remove App** (iPhone).

## Tech stack

| Part | Used |
|---|---|
| Front end | Plain HTML, CSS and JavaScript (no framework) |
| Live rooms and records | Cloud Firestore (real-time listeners, transactions) |
| Same puzzle for everyone | Seeded random numbers (mulberry32) shared through the room |
| Hosting | Firebase Hosting |

## Project structure

```
focusiq/
├── public/
│   ├── index.html            ← the 4 games and the game list
│   ├── number-rush/index.html← Number Rush
│   ├── rooms.js              ← host / join rooms, room leaderboard
│   ├── records.js            ← all-time records and top 10
│   ├── stickers.js           ← rank stickers after each room round
│   ├── manifest.webmanifest, sw.js, icons/
├── firestore.rules           ← database security rules
├── firebase.json             ← hosting and rules settings
└── .firebaserc               ← Firebase project name
```

**Database:** Focus IQ has its own Firebase project, `focusiq-games-db` (Firestore in asia-south1, Mumbai).
Collections: `fqrooms` (rooms for the 4 games), `rooms` (Number Rush rooms) and `fqbest` (all-time records).
Security rules are in `firestore.rules`.

**Website:** the `focusiqgames` and `focusiq-games` hosting sites live in the `bangalorefix` project,
so the address https://focusiqgames.web.app stays the same.

## Run locally

```bash
python -m http.server 5173 --directory public
```
Open http://localhost:5173.

## Deploy

```bash
npm install -g firebase-tools
firebase login
firebase deploy --only firestore:rules          # rules  → focusiq-games-db (default)
firebase deploy --only hosting --project hosting # website → focusiqgames.web.app
```

## License

MIT, see [LICENSE](LICENSE).
