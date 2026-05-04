import { config } from "dotenv";
import { ref, get, remove } from "firebase/database";
import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

// Load environment variables
config({ path: ".env.local" });

// Initialize Firebase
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
const realtimeDatabase = getDatabase(app);

async function clearUsersExceptOne() {
  try {
    const personnelRef = ref(realtimeDatabase, "personnel");
    const snapshot = await get(personnelRef);

    if (!snapshot.exists()) {
      return;
    }

    const allData = snapshot.val();
    let totalCount = 0;
    let deletedCount = 0;
    const keepSvcNo = "12731";
    const keepName = "HGD CHATHUMAL";

    for (const category in allData) {
      const categoryData = allData[category];
      
      for (const svcNo in categoryData) {
        totalCount++;
        const person = categoryData[svcNo];
        
        // Keep only the specified user
        if (svcNo !== keepSvcNo) {
          const personRef = ref(realtimeDatabase, `personnel/${category}/${svcNo}`);
          await remove(personRef);
          deletedCount++;
        }
      }
    }
  } catch (error) {
    console.error("❌ Error:", error);
  }
}

// Run the cleanup
clearUsersExceptOne().then(() => {
  process.exit(0);
}).catch((error) => {
  console.error("❌ Script failed:", error);
  process.exit(1);
});
