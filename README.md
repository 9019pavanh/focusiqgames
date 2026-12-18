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
| **Quick Maths** | Is the sum right? Tap Right or Wrong. 30 seconds. | Highest score |

## Features

- **Play with friends:** host a room and share its 6-digit code or link. Everyone gets the **same puzzle** in each round, and a room-only leaderboard shows who won.
- **Rank stickers:** after each room round, every player sees a drawn sticker for their place: a person lifting a trophy for 1st, medals for 2nd and 3rd, encouragement in the middle, and a crying person under a rain cloud for last.
- **All-time records:** every game shows the current record holder ("beat it!") and an all-time top 10.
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
├── firebase.json             ← hosting settings
└── .firebaserc               ← Firebase project name
```

The Firestore security rules for the `fqrooms` and `fqbest` collections are in the
[bangalorefix](https://github.com/9019pavanh/bangalorefix) repository, because both apps share one Firebase project.

## Run locally

```bash
python -m http.server 5173 --directory public
```
Open http://localhost:5173.

## Deploy

```bash
npm install -g firebase-tools
firebase login
firebase deploy --only hosting
```

## License

MIT, see [LICENSE](LICENSE).
