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

const KEEP_SVC_NO = "12731";
const KEEP_NAME = "HGD CHATHUMAL";

async function clearCheckInRecords() {
  const recordsRef = ref(realtimeDatabase, "checkin_records");
  const snapshot = await get(recordsRef);
  
  if (!snapshot.exists()) {
    return;
  }

  const records = snapshot.val();
  let deleted = 0;
  let kept = 0;

  for (const id in records) {
    const record = records[id];
    if (record.name !== KEEP_NAME) {
      await remove(ref(realtimeDatabase, `checkin_records/${id}`));
      deleted++;
    } else {
      kept++;
    }
  }

}

async function clearVisitorRecords() {
  const recordsRef = ref(realtimeDatabase, "visitor_records");
  const snapshot = await get(recordsRef);
  
  if (!snapshot.exists()) {
    return;
  }

  const records = snapshot.val();
  let deleted = 0;
  let kept = 0;

  for (const id in records) {
    const record = records[id];
    if (record.svcNo !== KEEP_SVC_NO && record.name !== KEEP_NAME) {
      await remove(ref(realtimeDatabase, `visitor_records/${id}`));
      deleted++;
    } else {
      kept++;
    }
  }

}

async function clearDutyRoster() {
  const rosterRef = ref(realtimeDatabase, "duty_roster");
  const snapshot = await get(rosterRef);
  
  if (!snapshot.exists()) {
    return;
  }

  const records = snapshot.val();
  let deleted = 0;
  let kept = 0;

  for (const id in records) {
    const record = records[id];
    if (record.svcNo !== KEEP_SVC_NO && record.name !== KEEP_NAME) {
      await remove(ref(realtimeDatabase, `duty_roster/${id}`));
      deleted++;
    } else {
      kept++;
    }
  }

}

async function clearToolRecords() {
  const recordsRef = ref(realtimeDatabase, "tool_records");
  const snapshot = await get(recordsRef);
  
  if (!snapshot.exists()) {
    return;
  }

  const records = snapshot.val();
  let deleted = 0;
  let kept = 0;

  for (const id in records) {
    const record = records[id];
    if (record.personnelName !== KEEP_NAME) {
      await remove(ref(realtimeDatabase, `tool_records/${id}`));
      deleted++;
    } else {
      kept++;
    }
  }

}

async function clearASRRecords() {
  const recordsRef = ref(realtimeDatabase, "asr_records");
  const snapshot = await get(recordsRef);
  
  if (!snapshot.exists()) {
    return;
  }

  const records = snapshot.val();
  let deleted = 0;

  for (const id in records) {
    await remove(ref(realtimeDatabase, `asr_records/${id}`));
    deleted++;
  }

}

async function clearSessions() {
  const sessionsRef = ref(realtimeDatabase, "page_sessions");
  const snapshot = await get(sessionsRef);
  
  if (!snapshot.exists()) {
    return;
  }

  const sessions = snapshot.val();
  let deleted = 0;
  let kept = 0;

  for (const page in sessions) {
    const session = sessions[page];
    if (session && session.svcNo !== KEEP_SVC_NO) {
      await remove(ref(realtimeDatabase, `page_sessions/${page}`));
      deleted++;
    } else if (session) {
      kept++;
    }
  }

}

async function clearApprovalRequests() {
  const requestsRef = ref(realtimeDatabase, "approval_requests");
  const snapshot = await get(requestsRef);
  
  if (!snapshot.exists()) {
    return;
  }

  const requests = snapshot.val();
  let deleted = 0;
  let kept = 0;

  for (const id in requests) {
    const request = requests[id];
    if (request.requesterName !== KEEP_NAME) {
      await remove(ref(realtimeDatabase, `approval_requests/${id}`));
      deleted++;
    } else {
      kept++;
    }
  }

}

async function clearTrainingRecords() {
  const recordsRef = ref(realtimeDatabase, "training_records");
  const snapshot = await get(recordsRef);
  
  if (!snapshot.exists()) {
    return;
  }

  const records = snapshot.val();
  let deleted = 0;

  for (const id in records) {
    await remove(ref(realtimeDatabase, `training_records/${id}`));
    deleted++;
  }

}

async function clearAllData() {
  try {
    await clearCheckInRecords();
    await clearVisitorRecords();
    await clearDutyRoster();
    await clearToolRecords();
    await clearASRRecords();
    await clearSessions();
    await clearApprovalRequests();
    await clearTrainingRecords();
  } catch (error) {
    console.error("\n❌ Error:", error);
    throw error;
  }
}

// Run the cleanup
clearAllData().then(() => {
  process.exit(0);
}).catch((error) => {
  console.error("❌ Script failed:", error);
  process.exit(1);
});
