PIP POCKET PET V2 — FREE, OFFLINE, EXTENDABLE

WHAT'S NEW
- Custom creature artwork drawn with SVG in the page (no image downloads).
- Three personalities chosen at hatch: Sunny, Curious, Cozy. They have different colors, likes/dislikes and reactions.
- Animated bobbing creature; expressions change for sleep and emotional states.
- Tap the creature for an affectionate boop.
- New Hug button.
- Favorite actions give an extra happiness boost; disliked activities produce gentle, non-shaming responses.
- Legacy save key pip-pocket-pet-v1 is retained. Existing V1 saves are read automatically on the same browser/site origin. Old saves default to Curious.
- No external libraries, ads, tracking, accounts, or online requests. Offline cache is versioned.

FILES
- index.html: app markup, CSS, SVG drawing, logic, state and action handlers.
- manifest.json: app install metadata.
- sw.js: offline service worker. Cache name bumped to v2; removes previous Pip cache during activation.
- icon.svg: icon.

PC TEST
1. Download the ZIP and extract it.
2. Open pip_v2/index.html in a browser to test the game.
3. For service worker testing, open a terminal in the folder and run: python -m http.server 8000
4. On the PC, open http://localhost:8000. (localhost is considered secure for service-worker development.)

INSTALL/UPDATE TO HONOR 6X (RECOMMENDED)
PWA install and offline service workers generally need HTTPS (or localhost). GitHub Pages is free:
1. Sign into GitHub and create a public repository, e.g. pip-pocket-pet.
2. Upload index.html, manifest.json, sw.js, icon.svg to the repository root (not inside another folder).
3. Open repository Settings > Pages.
4. Under Build and deployment, choose Deploy from a branch; choose main and /(root), then Save.
5. Wait until GitHub Pages says the site is published. Its URL is typically https://YOURUSERNAME.github.io/pip-pocket-pet/.
6. On the Honor 6X, connect to Wi-Fi, open that URL in Chrome, and let it load fully.
7. Chrome menu (three dots) > Install app or Add to Home screen (menu text may vary). Confirm.
8. Open the installed icon once while online. Then test offline by enabling airplane mode and reopening Pip.

UPDATING V1 WITHOUT LOSING THE SAVE
- V2 intentionally reuses the exact V1 localStorage key.
- Existing V1 data migrates automatically if both versions use the same browser profile and exact web origin/site. Old pets receive Curious personality.
- For GitHub Pages, keep the same repository/site URL. Replace the four files with the V2 files and commit/upload them.
- Open Pip online again and reload/close-reopen it. The V2 service worker has a new cache version and refreshes the app files.
- Do not clear Chrome site data, change browser, change site URL, or use Reset if you want to keep the save.
- If V1 was used as a file:// HTML or on a different URL/browser, its local save is isolated. Browser local storage cannot automatically move across origins. Keep the old browser/site intact until you decide whether to manually copy its save.

HOW TO EXTEND
- Personality definitions: find PERSONALITIES in index.html. Add an entry for a new personality.
- Action logic: find const actions. Add a function for a new action and a matching button with data-action="actionName".
- SVG creature: find renderCreature(). It builds the SVG from personality colors and mood.
- State/save: defaults() and load() keep saved fields. Add state properties in defaults and migration/load logic; keep SAVE_KEY unchanged for compatible updates.
- Diary: log(text). Reactions: reaction(action). Mood: mood(). Rendering: render().

SAVE DATA
Pip saves locally in browser localStorage. It never uploads pet data. Clearing browser storage, switching origin/browser, or Reset deletes the local save. Keep the same published URL and browser to retain the save.
