import { config } from "dotenv";
import { ref, set } from "firebase/database";
import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import * as fs from "fs";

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
const realtimeDatabase = getDatabase(app);

interface Personnel {
  svcNo: string;
  rank: string;
  name: string;
  field?: string;
  comLevel?: string;
  photoUrl?: string;
}

interface PersonnelData {
  [category: string]: {
    [svcNoKey: string]: Personnel | any;
  };
}

/**
 * Import personnel data from a JSON file and restore to Firebase
 * 
 * Expected JSON format:
 * {
 *   "Officers": [
 *     { "svcNo": "12731", "rank": "Fg Off", "name": "HGD CHATHUMAL", "field": "Officers", "comLevel": "01st Line" }
 *   ],
 *   "Aero Engine": [
 *     { "svcNo": "AW/4669", "rank": "Lac", "name": "FERNANDO HTPS", "field": "Aero Engine", "comLevel": "01st Line" }
 *   ]
 * }
 */
async function restorePersonnelFromJSON(filePath: string) {
  try {
    // Read the JSON file
    const fileContent = fs.readFileSync(filePath, "utf-8");
    const personnelData = JSON.parse(fileContent);
    
    // Convert array format to Firebase format if needed
    const firebaseData: PersonnelData = {};
    let totalCount = 0;

    for (const [category, personnel] of Object.entries(personnelData)) {
      if (!Array.isArray(personnel)) {
        continue;
      }

      firebaseData[category] = {};

      for (const person of personnel as Personnel[]) {
        // Extract the key part of service number (remove prefix if exists)
        const svcNoKey = person.svcNo.includes("/") 
          ? person.svcNo.split("/")[0]
          : person.svcNo;

        // Create nested structure: category -> svcNoPrefix -> fullSvcNo -> data
        const prefix = person.svcNo.includes("/") ? person.svcNo.split("/")[0] : "";
        
        if (prefix) {
          if (!firebaseData[category][prefix]) {
            firebaseData[category][prefix] = {};
          }
          const fullSvcNo = person.svcNo.replace("/", "_");
          firebaseData[category][prefix][fullSvcNo] = person;
        } else {
          firebaseData[category][person.svcNo] = person;
        }
        
        totalCount++;
      }

    }

    await new Promise(resolve => setTimeout(resolve, 5000));

    const personnelRef = ref(realtimeDatabase, "personnel");
    await set(personnelRef, firebaseData);

    process.exit(0);
  } catch (error) {
    console.error("\n❌ Error during restoration:", error);
    process.exit(1);
  }
}

// Usage: npx tsx scripts/restore-personnel.ts <path-to-json-file>
const filePath = process.argv[2];

if (!filePath) {
  console.error("❌ Please provide a JSON file path");
  process.exit(1);
}

if (!fs.existsSync(filePath)) {
  console.error(`❌ File not found: ${filePath}`);
  process.exit(1);
}

restorePersonnelFromJSON(filePath);
