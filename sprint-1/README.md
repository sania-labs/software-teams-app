# Software Teams – Sprint 1

**AI-enhanced task management, built for developers.**

Software Teams is a lightweight task management app for small software development teams. It runs on Android, iOS and the web from one React Native + Expo codebase, with Firebase for accounts, data and server logic. Sprint 1 delivers secure account access for three roles.

- 🎥 **Video walkthrough:** https://youtu.be/e1N9uOw_5Hc
- 🔗 **LinkedIn post:** https://lnkd.in/p/gTbe3Rv2 

Built by **Sania Sadaf** · JediWarriors LLC
Client and Scrum Master: Dr. Victor Govindaswamy · Project Manager: Mishree Patel

---

## Sprint 1 at a glance

| Feature | What it does | Status |
| --- | --- | --- |
| Welcome and About Me | Logo and tagline for 5 seconds, then Sign In, Sign Up and About Me | ✓ Done |
| Sign Up | Email, Password, Confirm Password; every new account is a Team Member | ✓ Done |
| Sign In | Password checked on the server; each role opens its own dashboard | ✓ Done |
| Lock Account | 5 wrong passwords lock the email for 5 minutes, with a countdown | ✓ Done |
| Forgot / Reset Password | Verify Email sends a secure link; the link opens Reset Password | ✓ Done |
| Remember Me | Email and password filled in next time | ✓ Done |
| Face ID / Fingerprint | One-tap sign-in on phones; Windows Hello or Touch ID on the web | ✓ Done |
| Three roles | Team Member, Manager and Admin dashboards | ✓ Done |
| Task board, workload chart, AI features | Kanban board, AI Auto-Assign, AI Task Writer, AI Weekly Summary | ○ Planned for Sprint 2 |

## Built with

React Native · Expo · TypeScript · Firebase Authentication · Cloud Firestore (with Security Rules) · Cloud Functions · Figma · draw.io

## How the email and password are protected

- Everything the app sends to Firebase travels over **HTTPS**, so the email and password are encrypted in transit.
- Firebase Authentication never stores the password, only a one-way hash.
- The password check and the 5-try lock run in a Cloud Function, so they can't be bypassed from the app.
- Saved logins for Remember Me and Face ID stay encrypted in the phone's Keychain / Keystore, or in the browser's password manager on the web.

## How to open the app

**On a computer (web)**

```bash
npm install
npx expo start      # then press w: the app opens at http://localhost:8081
```

**On a phone (Android or iPhone)**

1. Install **Expo Go** from the Play Store or the App Store.
2. Connect the phone to the same Wi-Fi as the computer.
3. Run `npx expo start` and scan the QR code: in Expo Go on Android, or with the Camera app on iPhone.

## What's in this folder

| Folder | Contents |
| --- | --- |
| [code](code/) | Sprint 1 app source code: React Native + Expo app and Firebase Cloud Functions (see code/README.md to run it) |
| [presentation](presentation/) | Sprint 1 slide deck (.pptx) |
| [diagrams/png](diagrams/png/) | Every design diagram as an image |
| [diagrams/drawio](diagrams/drawio/) | Editable draw.io source for each diagram |
| [gui](gui/) | Figma GUI wireframes of every screen |

## Design diagrams

| Diagram | What it shows |
| --- | --- |
| [Use Case](diagrams/png/01%20-%20Use%20Case%20Diagram%20(updated).png) | Who uses the app and what each actor can do |
| [Sign In sequence](diagrams/png/2%20-%20Sign%20In%20Sequence%20(updated).png) | Server password check, invalid password, lock after 5 tries |
| [Sign Up sequence](diagrams/png/3%20-%20Sign%20Up%20Sequence%20(updated).png) | Field checks, account created as Team Member |
| [About Me sequence](diagrams/png/4%20-%20About%20Me%20Sequence%20(updated).png) | Opening About Me and going back |
| [Remember Me sequence](diagrams/png/5%20-%20Remember%20Me%20Sequence%20(updated).png) | Saving and filling in the email and password |
| [Reset Password sequence](diagrams/png/6%20-%20Reset%20Password%20Sequence%20(updated).png) | Verify Email, the one-time link, the new password |
| [Face ID / Fingerprint sequence](diagrams/png/7%20-%20Face%20ID%20-%20Fingerprint%20Sequence%20(updated).png) | Biometric check, then the same server sign-in |
| [Hierarchical Task Analysis](diagrams/png/8%20-%20HTA%20Diagram.png) | The tasks under Run App and Welcome |
| [FSM Level 0](diagrams/png/09%20-%20FSM%20Level%200%20(updated).png) | Every screen as a state, with the code function on each arrow |
| [FSM Level 1: Sign In](diagrams/png/10%20-%20FSM%20Sign%20In%20Level%201%20(updated).png) | Inside Sign In: User Input, Verify Sign In, Locked, Dashboard |
| [Data and Control Flow](diagrams/png/11%20-%20Data%20and%20Control%20Flow%20Diagram.png) | Control flow (blue) and data flow (red) |

## What comes next (Sprint 2)

- Task board: tasks move from To Do to In Progress to Done
- Workload chart showing how much work each person has
- AI Smart Auto-Assign: suggests who should take a task and explains why
- AI Task Writer and AI Weekly Summary
- Scheduling meetings or calls
