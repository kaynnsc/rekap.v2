# Rekap — Admin Order Recap

iOS-style admin app for subscription-resale orders: dashboard, reminders, orders with filters / sort / swipe-to-delete + Undo, add & edit orders, plan sub-categories, custom durations, First Hand admins, notifications, and Excel export/import.

React + Vite + Firebase (Firestore for data, Authentication for login). Each admin signs in with their own email and password, and the Firestore rules only let your admin accounts read or write. Someone who copies the Firebase config gets nothing.

## 1. Firebase config (one file)

Open `src/firebase.config.ts` and paste the values from Firebase console → Project settings → Your apps → Config. Use the same project as your pricelist site.

These values are public by design; the rules below are what protect the data.

## 2. Turn on login and create the admin accounts

1. Firebase console → **Authentication → Sign-in method** → enable **Email/Password**.
2. **Authentication → Settings → User actions**: untick **Enable create (sign-up)** if you see it, so nobody can make their own account.
3. **Authentication → Users → Add user**: create one account per admin.
4. Copy each admin's **User UID** from that list. You need them for the rules.

## 3. Firestore rules

Firestore → **Rules**. Add the `isAdmin()` function and the two `rekap` blocks next to your existing rules, then **Publish**:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    function isAdmin() {
      return request.auth != null && request.auth.uid in [
        'PASTE_ADMIN_UID_1',
        'PASTE_ADMIN_UID_2'
      ];
    }

    match /rekap/settings {
      allow read, write: if isAdmin();
    }
    match /rekapOrders/{orderId} {
      allow read, write: if isAdmin();
    }

    // ...keep your existing pricelist / nota rules here...
  }
}
```

The rules check UIDs, not emails. A UID only exists for accounts you created, so nobody can get in by signing up with a lookalike email.

If an admin signs in but isn't in the list yet, the app shows their UID with a copy button, so you can paste it into the rules.

## 4. Deploy to Cloudflare Pages

1. Push this folder to a GitHub repo.
2. Cloudflare → **Workers & Pages → Create → Pages → Connect to Git** → pick the repo.
   - Framework preset: **Vite** (or None)
   - Build command: `npm run build`
   - Build output directory: `dist`
3. No environment variables needed. Deploy.
4. Optional: **Custom domains** → e.g. `rekap.xiao-qi.my.id`.

`.node-version` pins Node 20 for the build.

## Using it

- **Sign in** with the admin email and password. The login is remembered on that device.
- **Forgot password**: type the email on the login screen and tap *Lupa password?*. Firebase emails a reset link.
- **Settings → Ganti password akun** changes your own password. It asks for the current one.
- **Settings → Keluar** signs out.
- The old shared admin password is no longer used or stored online. The first save of Settings also removes any old copy from Firestore.

## Moving your data from the Quick version

Quick version: Settings → **Export to Excel**. New version: Settings → **Import orders** with that file. Check Settings afterwards; the dropdown lists are rebuilt from the file.

## Without Firebase

If `src/firebase.config.ts` is left empty, the app runs in local mode: data stays in that one browser and the old in-app password screen is used.

## Run locally

```
npm install
npm run dev
```
