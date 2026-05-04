import { config } from "dotenv";
import { ref, remove } from "firebase/database";
import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

// Load environment variables
config({ path: ".env.local" });

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

async function clearPath(label: string, path: string) {
  try {
    await remove(ref(db, path));
  } catch (err) {
    console.error(`   ❌ Failed to clear ${label}:`, err);
    throw err;
  }
}

async function main() {
  // 1. Check-in / checkout records
  await clearPath("Check-in / Checkout records", "checkin_records");

  // 2. Tool issued / returned records
  await clearPath("Tool issue / return records", "tool_records");

  // 3. Daily stats (aggregated from check-in records)
  await clearPath("Daily stats", "daily_stats");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("\n❌ Script failed:", err);
    process.exit(1);
  });
