# Firebase Security Rules Deployment

To enforce single-login per page at the Firebase database level, you must deploy the security rules.

## Steps to Deploy:

1. **Install Firebase CLI** (if not already installed):
   ```bash
   npm install -g firebase-tools
   ```

2. **Login to Firebase**:
   ```bash
   firebase login
   ```

3. **Deploy the Rules**:
   ```bash
   firebase deploy --only database
   ```

## What the Rules Do:

The rules in `firebase-rules.json` enforce:
- **Single-login per page**: Only one user can have a session in `page_sessions/{page}` at a time
- Only allows write if:
  1. The path is empty (first login), OR
  2. The `svcNo` matches the existing session (user re-login)
- Prevents any other user from overwriting an existing session

## Verifying the Rules:

After deployment, test by:
1. Have User A login to CheckIn page
2. Try to login User B to the same CheckIn page
3. User B should see: "Someone is already logged in. Please try again."
4. When User A logs out, User B can then login

## Firebase Console Alternative:

If CLI doesn't work, you can:
1. Go to https://console.firebase.google.com
2. Select your project → Realtime Database
3. Click "Rules" tab
4. Paste the rules from `firebase-rules.json`
5. Click "Publish"
