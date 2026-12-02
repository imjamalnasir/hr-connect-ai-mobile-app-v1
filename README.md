# HRConnect.AI Mobile

This is the mobile app for HRConnect.AI, built with Expo and React Native. It covers the employee self-service workspace (the web app's `/me` pages), plus a small approvals area for managers and HR.

Each screen's fields, labels, statuses and flows are copied from the web app (`../hrconnect-frontend/src`). The app uses the brand plum colours `#6C3845` and `#D9C8CC`, the Inter and Sora fonts, and the "Neural H" logo mark.

<p>
  <img src="docs/screenshots/02-home.jpg" width="200" alt="Home">
  <img src="docs/screenshots/04-apply-leave.jpg" width="200" alt="Apply leave">
  <img src="docs/screenshots/08-new-expense.jpg" width="200" alt="Expense claim">
  <img src="docs/screenshots/10-approvals.jpg" width="200" alt="Approvals">
</p>

- **Screen map and navigation:** [`docs/screen-flow.svg`](docs/screen-flow.svg) is the diagram. [`docs/SCREEN-FLOW.md`](docs/SCREEN-FLOW.md) has the navigator tree, a full Mermaid chart, and a table mapping each screen to its web page and API. [`docs/screen-flow.html`](docs/screen-flow.html) shows the diagram next to the screenshots.
- **Screenshots:** [`docs/screenshots/`](docs/screenshots). These were taken from Expo web at 390×844.

## Run it

You need Node 20 or newer (it was tested with Node 24 and npm 11).

```bash
cd mobile-app
```

```bash
npm install
```

```bash
npx expo start
```

Then choose where to open it:

| Target | How |
|---|---|
| Phone | Install **Expo Go** and scan the QR code shown in the terminal. The phone must be on the same Wi-Fi as your computer. |
| iOS Simulator (macOS with Xcode) | Press `i` in the Expo terminal, or run `npm run ios`. |
| Android emulator | Press `a`, or run `npm run android`. |
| Browser | Press `w`, or run `npm run web`. Then switch the browser's dev tools to a phone viewport. |

To check types:

```bash
npm run typecheck
```

### Demo sign-in

The app runs in **demo mode**: all data is in memory and resets when you reload. On the Login screen, tap a demo account button to fill in the email and password.

| Account | Email | Password | What you see |
|---|---|---|---|
| Employee | `employee@hrconnect.ai` | `Demo@1234` | All self-service screens |
| HR / Manager | `manager@hrconnect.ai` | `Demo@1234` | Self-service, plus **Approvals** (approvals card on Home, entry in More) |
| First sign-in | `new@hrconnect.ai` | `Temp@1234` | Goes to **Activate Account** |

In demo mode, the reset code on Forgot Password is always `123456`.

## Deploy the web build to Vercel

The web version can be hosted on Vercel as a static site. The native iOS and Android apps can't; those go through EAS Build and the app stores.

`vercel.json` already sets the build command (`npx expo export -p web`), the output folder (`dist`), and a rewrite that sends every path to `index.html`. With that rewrite, deep links such as `/leave` and page refreshes work instead of returning 404.

**Option A, Vercel CLI:**

```bash
cd mobile-app
```

```bash
npx vercel
```

The first run asks you to log in and confirm the project settings, which are taken from `vercel.json`. It then gives you a preview URL. To publish to production:

```bash
npx vercel --prod
```

**Option B, Git:** push the repo to GitHub, GitLab or Bitbucket. In Vercel, choose **Add New → Project**, import the repo, and set **Root Directory** to `mobile-app`. Keep the build settings that come from `vercel.json`.

To build and test locally first:

```bash
npm run build:web
```

```bash
npx serve -s dist
```

Things to know:

- **Demo data only.** The app runs in demo mode, so it needs no backend or environment variables.
- **Reloads reset everything.** A reload signs you out and resets the demo data, because state is held in memory.
- **The URL is public.** Anyone with it can open the demo, but it shows only fake data.

## What's in it

| Area | Screens |
|---|---|
| Sign in | Login, Forgot Password (email → OTP → new password), Activate Account |
| Home | KPI tiles (Leave Balance, Latest Net Pay, Pending Expenses, Pending Requests), Quick Actions, Expenses/Loans/Advances summary, last 5 payslips |
| Leave | Requests, Balances (Entitled, Carried Forward, Used, Remaining) and a calendar; New/Edit Leave Request with the "If approved" day count (weekends excluded); request detail with Edit and Delete while pending |
| Pay | Payslip list and payslip document (earnings, deductions, net, amount in words, Download); My Loans, Loan Details with repayment schedule, New/Edit Loan with EMI preview |
| Claims | My Expenses: receipt scan → claim, settle via payroll or against an advance, detail, Edit/Resubmit. My Advances: request, utilization, expense adjustment history |
| More | My Profile (employment details, reporting line, personal, pay, bank, documents; edit contacts), Notifications (grouped, mark read, deep links), My Assets, Asset Store, My ID Card (QR + BLE UUID), Company Policies, Support Tickets (create, comment, history), Settings (change password), Sign Out |
| Manager / HR | Approvals queue (leave, expenses, advances, loans), Review Request, Approve, Reject with a required reason |

## Project layout

```
mobile-app/
├── App.tsx                     fonts, providers, toast host
├── src/
│   ├── navigation/             RootNavigator (auth stack / tabs / app stack + deep links), param types
│   ├── screens/
│   │   ├── auth/               Login, ForgotPassword, ActivateAccount
│   │   ├── home/               Home dashboard, Profile, EditContact
│   │   ├── leave/              Leave tab, ApplyLeave, LeaveDetail
│   │   ├── pay/                Pay tab, PayslipDetail, Loans, LoanDetail, ApplyLoan
│   │   ├── claims/             Claims tab, expense + advance forms and details
│   │   ├── more/               More menu, assets, ID card, notifications, policies, tickets, settings
│   │   └── approvals/          Approvals list + review/decision
│   ├── components/             UI kit (ui.tsx), Logo, DateField/Calendar, Attachments, toasts/confirm
│   ├── context/AppContext.tsx  session + in-memory store; each action names the backend endpoint it maps to
│   ├── data/                   types (mirroring web API types), status labels/tones, demo data
│   ├── lib/format.ts           date / money helpers (SAR default, like the web app)
│   └── theme/                  colours, fonts, radii (from hrconnect-frontend/src/index.css)
└── docs/                       screen-flow diagram, SCREEN-FLOW.md, screenshots
```

## Connecting to the real backend

In `src/context/AppContext.tsx`, each action has a comment naming the endpoint it stands in for. These are the same endpoints the web app calls through `hrconnect-frontend/src/api`, for example `POST /auth/login` or `POST /leave-requests/:id/decision`. The full list is in the table in [`docs/SCREEN-FLOW.md`](docs/SCREEN-FLOW.md).

To go live:

1. Add an API client with base URL `http://<host>:8080/api/v1`. Phones can't reach `localhost`, so use your computer's LAN IP or a tunnel.
2. Store the `accessToken` and `refreshToken` from the login response in `expo-secure-store`, and refresh tokens through `POST /auth/refresh`.
3. Replace each in-memory action with its API call. Money comes back as BigInt minor-unit strings; convert it to major units at the edge.

### Limits carried over from the backend

These come from how the current backend works. The app doesn't invent features to cover them.

- **Leave:** there are no half-days and no "cancel" status. Employees delete a request while it is still pending.
- **Assets and Asset Store:** these screens match the web UI, but `hrconnect-backend` has no assets or asset-requests controller yet. The web `AssetContext` is also marked "not ported", so these screens only show demo data.
- **ID card:** there is no ID-card API; the card is built from the employee record. Door access over BLE isn't ported yet, so the app shows "No door access assigned".
- **Policies:** there is no acknowledgement action, because the backend doesn't store acknowledgements yet.
- **Approvals:** each decision is a single step, made through each module's own `/decision` endpoint. The multi-level approval matrix has no backend controller.
- **Account settings:** only change password. The web app has no preferences or 2FA settings.

The app icon and splash screen are still the Expo template images in `assets/`. Swap them for HRConnect.AI artwork before publishing.
