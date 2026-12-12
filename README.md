# KARUNYA ONE - 

**Everything Karunya. One place.** A native, Android-first student companion built with React Native, Expo, TypeScript, and Expo Router. It is an independent development application, not an official university service.

## What is included

- Native phone navigation: Home, Academics, Schedule, Notices, and More
- Attendance analytics with transparent threshold, recovery, and permitted-absence calculations
- Assessment history and target-mark calculator
- Timetable, examinations, notices, fees, digital ID preview, and profile
- An offline Academic Guide with explainable, deterministic answers from student data
- Typed mock provider, FastAPI API boundary, and test coverage for key calculations
- Light/dark/system-aware design tokens and accessible native pressable controls

## Campus accounts and offline records

Sign in with a Karunya Google account and choose **My records → Import from EduServe**. Copy the dashboard values with their labels (class attendance, assembly attendance and arrears) or the payment history table including its headings. Preview the values before saving. A new import replaces the previous copy of the same kind for that account. Each section shows its import time.

Records are saved in the local SQLite database under the signed-in account. **Offline access → Enable for this account** links the account to this phone's biometrics. After signing out or restarting, choose **Unlock saved records offline** to view the saved copies. Sign in online to import or remove data. Edits in EduServe appear after another import.

An HTTPS FastAPI service can optionally verify Google identity. Automatic EduServe record refresh requires a university-supported data connection. The sample workspace is available in development builds. [Campus account setup](backend/README.md)

## Run the mobile app

```bash
npm install
npx expo start
npx expo start --android
```

Use an Android emulator or Expo Go device for development. The Android application id is `com.karunyaone.app`; configure signing/EAS build profiles before release `.apk`/`.aab` builds.

For APK installation, use Android 7.0 (API 24) or newer, remove an earlier copy of Karunya One if Android reports a signing conflict, and allow installation from the browser/files app that opened the download. The current build uses a stable EAS signing identity so newer builds can update earlier EAS builds.

## Run checks

```bash
npm run typecheck
npm run lint
npm test
npx expo export --platform android --output-dir dist
```

The export command verifies the production Android JavaScript bundle. A distributable APK is created separately through the EAS `preview` profile:

```bash
npx eas-cli build --platform android --profile preview
```

Download the APK from the finished build. Run `python scripts/check_android_release.py path/to/app.apk --apksigner path/to/apksigner.jar` to check archive integrity, the configured Google client ID, and the certificate registered for Android sign-in. The verifier uses Android SDK Build Tools and prints the file's SHA-256 for distribution.

## Optional backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
.venv\Scripts\uvicorn app.main:app --reload
```

Set `EXPO_PUBLIC_API_BASE_URL` using `.env.example` when connecting the mobile service to a local or deployed authorized backend. The campus records workspace reads locally imported records.

## Data and integration boundary

`src/domain/types.ts` defines `StudentDataProvider`; `src/data/mockStudentProvider.ts` is the active implementation. Future authorized EduServe work belongs behind this interface and `backend/app/provider.py`. Read [the integration policy](docs/eduserve-integration.md) before adding it.

The development sample workspace uses a single in-memory student snapshot for all screens, so Home, attendance, marks, timetable, calendar, search, and the deterministic Academic Guide always refer to the same fictional James Martin record. The visible “demo data” freshness label is deliberately not a live-sync claim.

## Limitations

Live academic records require an authorized EduServe data provider. Payments and official digital IDs are handled by the university.
