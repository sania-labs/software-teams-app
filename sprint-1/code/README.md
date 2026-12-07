# Software Teams — Sprint 1 (account access)

React Native + Expo Router + TypeScript, Firebase Auth, Cloud Firestore + Rules, Cloud Functions.
One codebase for Android, iOS and Web.

## Screens and routes

| Screen | Route |
|---|---|
| Welcome | `/` (goes to Home after 2.5 s) |
| Home | `/home` |
| About Me | `/about-me` |
| Sign Up | `/sign-up` |
| Sign In | `/sign-in` |
| Reset Password | `/reset-password` |
| Locked | `/locked` |
| Team Member Dashboard | `/team-member-dashboard` |
| Manager Dashboard | `/manager-dashboard` |
| Admin Dashboard | `/admin-dashboard` |

Screens live in `src/app/`. All on-screen text lives in `src/constants/wording.ts`. Change wording only there.

## 1. Create the Expo project

```bash
npx create-expo-app@latest software-teams
cd software-teams
npm run reset-project          # answer "n" to delete the example app
npx expo install @react-native-async-storage/async-storage
npm install firebase
```

Copy everything in this download into the project folder, replacing files when asked:
`src/` (screens are in `src/app/`), `functions/`, `firestore.rules`, `firebase.json`, `.env.example`.

## 2. Set up Firebase

1. Create a project at console.firebase.google.com.
2. **Upgrade to the Blaze plan** (needed for Cloud Functions; the free usage tier covers a class project).
3. **Authentication > Sign-in method:** enable **Email/Password**.
4. **Firestore Database:** create a database (production mode).
5. **Project settings > General:** add a **Web app**, then copy its config values into a new `.env` file (see `.env.example`).
6. Copy `functions/.env.example` to `functions/.env` and paste your **Web API Key**.

## 3. Allow the server to create sign-in tokens

The `signIn` function creates a custom token, which needs one permission:

1. Google Cloud console > IAM & Admin > IAM.
2. Find the **Default compute service account** (`...-compute@developer.gserviceaccount.com`).
3. Edit it and add the role **Service Account Token Creator**.

Without this you'll see `iam.serviceAccounts.signBlob` permission errors in the function logs.

## 4. Point reset emails at your app

Authentication > Templates > Password reset > edit > **Customize action URL**:
- Local testing: `http://localhost:8081/reset-password`
- After deploying the web app: `https://YOUR-PROJECT.web.app/reset-password`

The emailed link then opens the app's Reset Password screen with New Password and Confirm New Password.

## 5. Deploy rules and functions

```bash
npm install -g firebase-tools
firebase login
firebase use --add                 # pick your project
cd functions && npm install && cd ..
firebase deploy --only firestore:rules,functions
```

## 6. Run the app

```bash
npx expo start      # press w for web, a for Android, i for iOS, or scan with Expo Go
```

## 7. Create a Manager and an Admin

Sign Up always creates a **Team Member**. To test other roles:
1. Sign Up two accounts in the app.
2. Firebase console > Firestore > `users` > open the account > change `role` to `Manager` or `Admin`.

## 8. Deploy the web app (optional)

```bash
npx expo export -p web
firebase deploy --only hosting
```

## How Sign In and Lock Account work

The app sends Email and Password to the `signIn` Cloud Function. The function:
1. refuses if the email is locked,
2. checks the password with Firebase Auth,
3. on a wrong password, counts it in `signInAttempts`; the 5th failure locks the email for 5 minutes,
4. on success, clears the count, reads the role from `users/{uid}`, and returns a sign-in token.

Known limit (fine for Sprint 1): someone calling Firebase Auth directly could skip the lock.
Fully closing that needs Identity Platform blocking functions — a future-sprint item.
