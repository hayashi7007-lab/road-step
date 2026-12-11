<p align="center"><img src="assets/icon.png" alt="Road Step icon" width="128" height="128"></p>

<h1 align="center">Road Step</h1>

<p align="center">Walk through buying a car</p>

Road Step is a practice app for people buying their very first car. Pick a budget, browse used cars from private owners, and walk through every step from purchase request to delivery.

Find cars by budget
- Set your total budget from ¥250,000 to ¥1,500,000 in ¥50,000 steps with a slider or +/- buttons
- See the cars within your budget, sorted from lowest price
- Each car shows safety badges such as "No major repairs"

Details and safety check
- See the year, mileage, area and a note from the owner
- Review five checks with short explanations: no major repairs, service records, non-smoking, one owner, and 1+ year of inspection left
- Read a first-timer tip for each car

Your road to purchase
- Move through five steps: request sent, reply from owner, test drive, contract and name change, and delivery
- Tick off checklists for the test drive (brakes, A/C, noises, view) and the papers you need for the contract
- Reach delivery to see a "Congrats on your new car!" celebration
- Continue any journey from the home screen, or start one over

Please note
All cars and owners are sample data built into the app. No real purchase or payment happens, and no request is sent to anyone.

Switch between Japanese and English at any time.

## Links

- Website: https://hayashi7007-lab.github.io/road-step/
- Privacy policy: https://hayashi7007-lab.github.io/road-step/privacy.html
- Android APK (built by GitHub Actions): https://github.com/hayashi7007-lab/road-step/releases/latest
- Store checklist (in Japanese): [STORE_CHECKLIST.md](STORE_CHECKLIST.md)

## Run it

```bash
npm install
npx expo start          # scan the QR code with Expo Go (iPhone / Android)
npx expo start --web    # or open it in a browser
```

Built with [Expo](https://expo.dev) SDK 58 (React Native). App ID: `io.github.hayashi7007lab.roadstep`.

## What is in this repository

| Path | What it is |
| --- | --- |
| `App.js` | The app |
| `app.json`, `locales/` | Name (English / Japanese), app ID, icon, splash |
| `assets/` | Icon (1024×1024), Android adaptive icon, splash image, favicon |
| `store.config.json` | App Store text for [EAS Metadata](https://docs.expo.dev/eas/metadata/) (English / Japanese) |
| `store/screenshots/` | Store screenshots, taken by the *Store screenshots* workflow |
| `docs/` | Website and privacy policy (GitHub Pages) |
| `.github/workflows/android-apk.yml` | Builds an APK (`expo prebuild` → `gradlew assembleRelease`) and publishes it on Releases. Runs only when asked (a `build-apk-*` tag, or "Run workflow") |
| `.github/workflows/ios-eas.yml` | EAS Build + Submit to App Store Connect. Does nothing until the secrets are set |
| `eas.json`, `store/apple.json` | EAS and App Store Connect settings |

Made by [@hayashi7007-lab](https://github.com/hayashi7007-lab) with AI Chat Studio.
