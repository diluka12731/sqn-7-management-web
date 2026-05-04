# How to Find and Set Firebase Realtime Database Rules

## Step-by-Step Guide

### 1. Go to Firebase Console
- Open https://console.firebase.google.com/
- Click on your project: **"attendance-project-50250"**

### 2. Find Realtime Database
In the left sidebar, look for the menu. You should see:
- **Build** section (expand it if collapsed)
- Under Build, you'll see:
  - Authentication
  - Firestore Database
  - **Realtime Database** ← Click this

If you don't see "Realtime Database":
- Click the menu icon (≡) to expand the sidebar
- Scroll down under "Build" section
- It should be there

### 3. Once in Realtime Database
You'll see several tabs at the top:
- **Data** (shows your data)
- **Rules** ← Click this tab
- Backups
- Analysis

### 4. Update the Rules
You should see a code editor with JSON. Replace everything with:

```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

### 5. Publish the Rules
- Click the **"Publish"** button (usually blue button on the right)
- Confirm when it asks

## Alternative: If you can't find Realtime Database

It might not be created yet. Here's how to create it:

1. Go to your Firebase Console
2. In the left sidebar, click **Build** → **Realtime Database**
3. Click **"Create Database"**
4. Choose your region (closest to you)
5. Select **"Start in test mode"** (automatically sets open rules)
6. Click **"Enable"**
7. Wait a few seconds for it to be created
8. Then follow the "Update the Rules" steps above

## Screenshots Path:
1. Firebase Console Home
2. Left sidebar → Build section
3. Click "Realtime Database"
4. Click "Rules" tab at the top
5. Paste the JSON code
6. Click "Publish"

## Still Can't Find It?

If the Realtime Database option isn't showing:
1. Make sure you're in the correct Firebase project (top left should show "attendance-project-50250")
2. Your Firebase plan might not have Realtime Database
3. Check if you created it as "Firestore Database" instead (different service)

If it's Firestore, you'll need to go back and create a Realtime Database instead.

## Verify It's Working

After publishing the rules, go back to the "Data" tab and you should see:
- Your database URL: `https://attendance-project-50250.firebaseio.com`
- An empty tree (or existing data if you already checked in)

Once this is set up, your check-in button should start working!
