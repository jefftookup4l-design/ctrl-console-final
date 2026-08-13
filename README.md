# CTRL Console — Hybrid Firebase (RTDB + Firestore) version

Kini nga bersyon kay **hybrid**:

- **Realtime Database** (plain REST, PATCH/GET) — para sa `system/status` ug
  `system/time`, kay mao ni ang exact paths nga gi-poll sa ESP32 firmware
  (`ayaw-panghilabot-default-rtdb.asia-southeast1.firebasedatabase.app`).
- **Firestore** (npm SDK) — para lang sa `loginAttempts` collection logging.

## Unsaon pag-run

```bash
npm install
npm run dev
npm run build
npm run preview
```

## Unsay naa sa `src/firebase.js`

- `fbSet(fields)` — nag-PATCH sa `/system.json` sa RTDB (e.g. `fbSet({status:"READY"})`,
  `fbSet({status:"COUNTDOWN", time:60})`). PATCH = partial update, dili mawala ang
  laing sibling keys.
- `fbGet(path)` — one-off read gikan sa RTDB (e.g. `fbGet("system/status")`).
- `logLoginAttempt(username, success)` — mo-`addDoc` sa Firestore `loginAttempts`
  collection, naay `username`, `success`, ug server `timestamp`.

## IMPORTANTE — duha ka lugar nga i-check ang rules

### 1. Realtime Database Rules
Adto sa Firebase Console > **Realtime Database** > Rules tab:

```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

### 2. Firestore Rules
Adto sa Firebase Console > **Firestore Database** > Rules tab:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /system/{docId} {
      allow read, write: if true;
    }
    match /loginAttempts/{docId} {
      allow read, write: if true;
    }
    match /users/{docId} {
      allow read, write: if true;
    }
  }
}
```

⚠️ Kining rules kay bukas sa tanan (`if true` / `.read/.write: true`) — para
testing/prototype lang, ayaw gamiton sa production nga wala'y
authentication/authorization.

## ESP32 firmware

Ang `FINALLLJUD.ino` kay nag-poll og `/system/status.json` ug `/system/time.json`
gikan sa parehas nga RTDB host sa taas, so dungan silang mag-sync sa dashboard
karon nga PATCH na ang gamit sa `fbSet`.

## I-deploy sa GitHub Pages ug i-"install" sa phone

### 1. I-push sa GitHub
```bash
git init
git add .
git commit -m "CTRL console - hybrid RTDB + Firestore"
git branch -M main
git remote add origin https://github.com/<imong-username>/<repo-name>.git
git push -u origin main
```

### 2. I-enable ang GitHub Pages
1. Sa GitHub, adto sa repo > **Settings** > **Pages**
2. Sa "Build and deployment" > Source, pilia **GitHub Actions**
   (dili "Deploy from a branch" — naay na daan nga workflow file
   `.github/workflows/deploy.yml` nga mag-build ug mag-deploy automatic
   matag `git push` sa `main`)
3. Human sa first push, tan-awa ang **Actions** tab sa repo — mo-run
   automatic ang "Deploy to GitHub Pages" workflow (~1-2 minutes)
4. Kung human na, mobalik sa Settings > Pages ug makita nimo didto ang
   live URL, e.g. `https://<username>.github.io/<repo-name>/`

### 3. I-install sa phone (Add to Home Screen)
1. Open ang GitHub Pages URL sa Chrome (Android) o Safari (iPhone)
2. **Android/Chrome:** tap ⋮ menu > "Add to Home screen" / "Install app"
3. **iPhone/Safari:** tap Share icon > "Add to Home Screen"
4. Mo-appear na siya as icon sa home screen, mag-open nga fullscreen
   (walay browser address bar), parehas gyud sa native app

Naa na'y `manifest.json` ug icon nga naka-setup para ani nga "Add to Home
Screen" experience.


