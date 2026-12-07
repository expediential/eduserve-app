# Karunya One API

The FastAPI service is an intentional integration boundary. Run it with `uvicorn app.main:app --reload` from this directory after installing `requirements.txt`.

## Campus Google sign-in

The Karunya One Google Cloud project (`artful-oxygen-516204-e5`) has Android, iOS, and Web OAuth clients. The Android registration pairs `com.karunyaone.app` with signing certificate SHA-1 `91:75:0E:1F:02:8F:64:91:F4:92:26:06:59:EC:16:FE:8B:A5:2E:CF`. The iOS bundle ID is `com.karunyaone.app`. Google Auth Platform uses the External testing audience and requests basic account identity. [Google documents the testing exception for these scopes.](https://support.google.com/cloud/answer/15549945)

Deploy the backend directory with Python 3.10 or later behind HTTPS. Install `requirements.txt` and start `uvicorn app.main:app --host 0.0.0.0 --port $PORT` on a host that supplies the port. Set `GOOGLE_WEB_CLIENT_ID` to the Web client ID and `KARUNYA_HOSTED_DOMAINS` to the comma-separated university-managed Google Workspace domains confirmed by the institution.

Set `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` and `EXPO_PUBLIC_API_BASE_URL` in the EAS preview build environment. For iOS add `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`. Build a fresh native binary. An Android client secret is unnecessary. Test with a managed account, a personal Google account, cancelled sign-in, sign-out, and app restart.

The mobile client sends a Google ID token over HTTPS to `GET /api/auth/me`. The backend checks the signature, issuer, audience, expiry, verified email and hosted domain. The app keeps only the verified email and expiry in memory. A verified Google account identifies a campus account holder. Academic records require a separately authorized EduServe API. Student API routes currently return fictional data.

The preview APK validates the native Google ID token using Google's HTTPS signing certificate endpoint. It checks the signature, issuer, audience, expiry, selected subject, verified email and Karunya hosted domain. Its local campus session expires after at most 15 minutes. This flow needs only the token returned by the account picker. OAuth access tokens are unnecessary. A configured FastAPI backend independently verifies credentials for its own endpoints.
