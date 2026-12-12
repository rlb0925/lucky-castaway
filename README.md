# 🍀 Lucky Castaway — Island Farm, Café & Fish

Fired from your job, you flip the table, win the lottery by pure luck, sail away on a yacht… and get shipwrecked on **Isla Suerte**, an island full of friendly villagers. Rebuild their farm, reopen the beach café and bring the lagoon back to life.

The game combines farming, restaurant and aquarium gameplay (in the style of FarmVille, Cafeland and fish games). It runs in **any browser** on **Android, iPhone/iPad, laptops and desktops**. You can install it like an app, and it works offline after the first visit.

No build tools, no installs, no frameworks. It is just HTML, CSS and JavaScript.

---

## 🎮 Features

| | |
|---|---|
| 👤 **Character creator** | Male or female, skin tone, hair color and name |
| 🎬 **Story cutscenes** | Fired ➜ table flip ➜ lottery jackpot ➜ yacht vacation ➜ storm and shipwreck ➜ island villagers. There's also an ending when you repair the yacht. |
| 🌾 **Farm** | Isometric island with pan and zoom. 12 crops, growth stages, clearing land, chickens, cows, bees and a fishing dock |
| ☕ **Café** | Cook 16 recipes from your farm goods. Customers walk in, order and run out of patience. Serve them for coins and tips. Buy more stoves and tables, and hire a waiter. |
| 🐠 **Lagoon** | 11 sea creatures that swim around. Feed them and they grow from baby to teen to adult. Collect their coins and buy decorations that add a coin bonus. |
| 📜 **Tasks** | 26 story tasks from 4 villagers, then endless random requests |
| 🔓 **Unlockables** | Levels and XP unlock new crops, dishes, animals, fish, decor, the café, the lagoon, a waiter and Harvest All |
| 🎁 **Extras** | Daily login gifts, gems to finish timers, a barn market for selling items, sound effects and save codes for moving your game between devices |
| ⏱ **Real-time timers** | Crops, animals and cooking keep progressing while the game is closed |

All art is drawn in code or uses emoji, and all sounds are generated in code. There are no image or audio files to manage.

---

## 🚀 Put it on GitHub (free hosting with GitHub Pages)

1. Create a new **public** repository on GitHub, for example `lucky-castaway`.
2. Upload **all the files and folders** from this zip (`index.html`, `css/`, `js/`, `icons/`, `manifest.json`, `sw.js`, `README.md`) into the repo root.
   On the GitHub website, click **Add file ➜ Upload files**, drag everything in, then click **Commit**.
3. Open **Settings ➜ Pages**. Under **Build and deployment**, choose **Deploy from a branch**, then select the **main** branch and the **/ (root)** folder. Click **Save**.
4. Wait about 1 minute. Your game will be live at:
   `https://YOUR-USERNAME.github.io/lucky-castaway/`

## 📱 Install it on a phone like an app

- **Android (Chrome):** Open the link, tap the **⋮** menu, then tap **Add to Home screen** or **Install app**.
- **iPhone/iPad (Safari):** Open the link, tap the **Share** button, then tap **Add to Home Screen**.

The game opens full screen with its own icon. Progress saves on each device. To move a game to another device, use **⚙️ Settings ➜ Copy save code**.

## 💻 Play on a laptop

Open the GitHub Pages link in any browser. You can click to play, drag to move the farm, and use the scroll wheel to zoom. **Space** advances the story and **Esc** closes popups.

To test without GitHub, double-click `index.html`. For the offline/install features, run a local server instead:
```bash
python3 -m http.server 8000     # then open http://localhost:8000
```

## 🏪 Optional: real Play Store / App Store apps

The game is already a full web app. To publish it in the stores, wrap it with [Capacitor](https://capacitorjs.com):
```bash
npm init -y
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios
npx cap init "Lucky Castaway" com.yourname.luckycastaway --web-dir .
npx cap add android      # needs Android Studio
npx cap add ios          # needs a Mac with Xcode
npx cap open android
```
(It's cleaner to move the game files into a `www/` folder first and use `--web-dir www`.)

---

## 🛠 Customize the game

Almost everything you'd want to change is in **`js/data.js`**:
- **Crops:** price, grow time, yield and unlock level
- **Dishes:** ingredients, cooking time, servings and price
- **Fish and decorations:** cost, coins and unlock level
- **Quests:** text, goals and rewards. Add a new line to `D.quests`.
- **XP curve, café and lagoon build costs, upgrade prices**

The story dialogue is in **`js/story.js`**. Each scene has a `lines` list you can edit.

After changing files, bump `CACHE` in `sw.js` (for example `v1` ➜ `v2`) so installed players get the update.

## 📁 Files

```
index.html        page layout + screens
css/style.css     all styling (mobile first)
js/util.js        helpers, emoji sprite cache
js/audio.js       synthesized sound effects
js/data.js        ★ game content & balance
js/state.js       save/load, coins/XP/levels, quest engine
js/person.js      cartoon character renderer
js/fx.js          particles, floating text, confetti
js/story.js       cutscene engine + backstory scenes
js/farm.js        isometric farm, crops, animals, villagers
js/cafe.js        café: stoves, counter, customers, waiter
js/aquarium.js    lagoon: fish AI, feeding, coins, decor
js/ui.js          HUD, menus, shops, tasks, popups
js/main.js        boot, game loop, input, screens
sw.js             offline support
manifest.json     installable app settings
icons/            app icons
```

Enjoy island life! 🌴

## 🤖 Build and install the Android APK

The repository includes a Capacitor Android wrapper and a GitHub Actions workflow. Each update to the game on `main` builds an installable Android debug APK with the current game files bundled locally.

1. Open the repository's **Actions** tab and select **Build Lucky Castaway Android APK**.
2. Open the latest successful run and download the `lucky-castaway-android-apk` artifact, or open the matching GitHub Release and download `app-debug.apk`.
3. Transfer the APK to your Android phone and open it to install. Android may ask you to allow installs from that source.

The APK includes the game files, so the core game does not depend on GitHub Pages being online. The first build is a debug-signed APK for direct installation and testing. A Play Store release requires a separately configured private release-signing key and store setup.
