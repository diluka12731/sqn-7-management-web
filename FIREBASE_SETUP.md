# Firebase Setup Guide for Attendance System

## Overview
This guide walks you through setting up Firebase for your attendance tracking system. Firebase provides real-time database capabilities, authentication, and hosting.

## Prerequisites
- Node.js installed
- A Google account
- Firebase CLI (optional but recommended)

## Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"**
3. Enter your project name (e.g., "attendance-tracker")
4. Choose your region
5. Accept the Firebase terms and click **"Create project"**
6. Wait for project creation to complete

## Step 2: Get Firebase Configuration

1. In Firebase Console, click the **Settings icon** (gear) → **Project settings**
2. Scroll down to **"Your apps"** section
3. Click **"Web"** to create a web app, or if already created, select it
4. Copy the configuration object that looks like:
```javascript
{
  apiKey: "AIzaSy...",
  authDomain: "project-id.firebaseapp.com",
  databaseURL: "https://project-id.firebaseio.com",
  projectId: "project-id",
  storageBucket: "project-id.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
}
```

## Step 3: Update Environment Variables

Edit `.env.local` in your project root with your Firebase credentials:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain_here
NEXT_PUBLIC_FIREBASE_DATABASE_URL=https://your_project.firebaseio.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id_here
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket_here
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id_here
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id_here
```

## Step 4: Enable Realtime Database

1. In Firebase Console, go to **Realtime Database**
2. Click **"Create Database"**
3. Choose your region
4. Start in **Test mode** (for development) or set custom rules
5. Click **"Enable"**

### Test Mode Security Rules (Development Only)
In the **Rules** tab, use:
```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

⚠️ **IMPORTANT**: Change these rules before deploying to production!

### Production Security Rules
```json
{
  "rules": {
    "checkin_records": {
      ".read": "auth != null",
      ".write": "auth != null",
      "$recordId": {
        ".validate": "newData.hasChildren(['name', 'date', 'time', 'type'])"
      }
    },
    "personnel": {
      ".read": "auth != null",
      ".write": "root.child('admins').child(auth.uid).exists()"
    },
    "tools": {
      ".read": "auth != null",
      ".write": "root.child('admins').child(auth.uid).exists()"
    },
    "tool_checkout_history": {
      ".read": "auth != null",
      ".write": "auth != null"
    }
  }
}
```

## Step 5: Enable Authentication (Optional)

1. Go to **Authentication** in Firebase Console
2. Click **"Set up sign-in method"**
3. Choose **Email/Password**
4. Enable it
5. Add users in the **Users** tab

## Step 6: Initialize Database with Data

Run this once to seed your personnel data:

```typescript
// In a page or component (use with caution)
import { initializePersonnelDatabase } from '@/lib/firebase-personnel';
import { personnelData } from '@/lib/personnel';

async function seedDatabase() {
  const success = await initializePersonnelDatabase(personnelData);
  console.log('Database initialized:', success);
}
```

## Database Structure

### Check-in Records
```
checkin_records/
  record_id_1/
    name: "RGSC KUMARA"
    date: "2024-01-04"
    time: "08:30:15"
    type: "checkin"
    dutyNumber: "123"
    timestamp: 1704355815000
```

### Personnel
```
personnel/
  AERO ENGINE/
    28741/
      svcNo: "28741"
      rank: "WO"
      name: "RGSC KUMARA RGSC"
      field: "AERO ENGINE"
```

### Tools
```
tools/
  Tool Board 1/
    tools/
      ToolBoard1-1/
        id: "ToolBoard1-1"
        description: "Screwdriver"
        size: "Large"
        qty: 1
        checkedOut: false
```

## Using Firebase in Your Code

### Check-In Operations
```typescript
import { addCheckInRecord, getCheckInRecords } from '@/lib/firebase-db';

// Add a check-in
await addCheckInRecord({
  name: "RGSC KUMARA",
  date: "2024-01-04",
  type: "checkin",
  dutyNumber: "123"
});

// Get all records
const records = await getCheckInRecords();

// Subscribe to real-time updates
const unsubscribe = subscribeToCheckInRecords((records) => {
  console.log('Records updated:', records);
});

// Cleanup
unsubscribe();
```

### Tool Operations
```typescript
import { checkOutTool, checkInTool } from '@/lib/firebase-tools';

// Check out a tool
await checkOutTool("Tool Board 1", "ToolBoard1-1", "RGSC KUMARA");

// Check in a tool
await checkInTool("Tool Board 1", "ToolBoard1-1");
```

### Personnel Operations
```typescript
import { getAllPersonnel, addPersonnel } from '@/lib/firebase-personnel';

// Get all personnel
const personnel = await getAllPersonnel();

// Add new personnel
await addPersonnel("AERO ENGINE", {
  svcNo: "28741",
  rank: "WO",
  name: "RGSC KUMARA RGSC",
  field: "AERO ENGINE"
});
```

## Deploying to Firebase Hosting

1. Install Firebase CLI:
```bash
npm install -g firebase-tools
```

2. Login:
```bash
firebase login
```

3. Initialize:
```bash
firebase init hosting
```

4. Build your Next.js project:
```bash
npm run build
```

5. Deploy:
```bash
firebase deploy --only hosting
```

## Monitoring and Debugging

### View Database in Firebase Console
- Go to **Realtime Database** → **Data** tab to see your data in real-time

### Check Cloud Functions Logs
- Go to **Functions** → **Logs** (if using Cloud Functions)

### Monitor Usage
- Go to **Realtime Database** → **Usage** tab to see read/write operations

## Cost Considerations

Firebase has a free tier:
- **Realtime Database**: 100 concurrent connections, 1GB storage
- **Authentication**: 50,000 sign-ups per month
- **Hosting**: 10GB/month bandwidth

For production apps, enable billing and monitor usage.

## Troubleshooting

### "Permission denied" errors
- Check your security rules in Firebase Console
- Ensure authentication is properly set up
- Verify API keys in environment variables

### "Cannot read property 'get' of undefined"
- Check that environment variables are properly loaded
- Restart your development server after adding `.env.local`

### Data not syncing
- Verify internet connection
- Check Firebase Realtime Database is enabled
- Confirm no active listeners are causing issues

## Next Steps

1. ✅ Create Firebase project
2. ✅ Get Firebase credentials
3. ✅ Update `.env.local`
4. ✅ Enable Realtime Database
5. ✅ Configure security rules
6. ⏳ Test check-in operations
7. ⏳ Deploy to production
