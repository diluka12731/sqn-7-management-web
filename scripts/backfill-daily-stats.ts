import { initializeApp } from "firebase/app";
import { getDatabase, ref, get, update } from "firebase/database";
import { getShiftDateFromTimestamp } from "../src/lib/statistics";
import type { CheckInRecord } from "../src/lib/firebase-db";
import type { ToolRecordFirebase } from "../src/lib/firebase-tools";

// Hardcoded config for script - use your project details
const firebaseConfig = {
  databaseURL: "https://attendance-project-50250-default-rtdb.firebaseio.com/",
  projectId: "attendance-project-50250",
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

async function backfillDailyStats() {
  // Get all check-in records
  const checkInRef = ref(database, "checkin_records");
  const checkInSnapshot = await get(checkInRef);
  
  const dailyStats: Record<string, { checkIn: number; checkOut: number; toolsIn: number; toolsOut: number }> = {};

  if (checkInSnapshot.exists()) {
    const data = checkInSnapshot.val() as Record<string, Omit<CheckInRecord, "id">>;
    
    Object.values(data).forEach((record) => {
      if (!record.timestamp) return;
      const shiftDate = getShiftDateFromTimestamp(record.timestamp);
      
      if (!dailyStats[shiftDate]) {
        dailyStats[shiftDate] = { checkIn: 0, checkOut: 0, toolsIn: 0, toolsOut: 0 };
      }
      
      if (record.type === "checkin") {
        dailyStats[shiftDate].checkIn += 1;
      } else {
        dailyStats[shiftDate].checkOut += 1;
      }
    });
  }

  // Get all tool records
  const toolRef = ref(database, "tool_records");
  const toolSnapshot = await get(toolRef);
  
  if (toolSnapshot.exists()) {
    const data = toolSnapshot.val() as Record<string, Record<string, ToolRecordFirebase>>;
    let toolCount = 0;
    
    Object.values(data).forEach((userRecords) => {
      Object.values(userRecords).forEach((record) => {
        toolCount++;
        
        // Count tool checkouts
        if (record.takenAt) {
          const takenTime = new Date(record.takenAt).getTime();
          if (!Number.isNaN(takenTime)) {
            const shiftDate = getShiftDateFromTimestamp(takenTime);
            if (!dailyStats[shiftDate]) {
              dailyStats[shiftDate] = { checkIn: 0, checkOut: 0, toolsIn: 0, toolsOut: 0 };
            }
            dailyStats[shiftDate].toolsOut += 1;
          }
        }
        
        // Count tool returns
        if (record.returnedAt) {
          const returnTime = new Date(record.returnedAt).getTime();
          if (!Number.isNaN(returnTime)) {
            const shiftDate = getShiftDateFromTimestamp(returnTime);
            if (!dailyStats[shiftDate]) {
              dailyStats[shiftDate] = { checkIn: 0, checkOut: 0, toolsIn: 0, toolsOut: 0 };
            }
            dailyStats[shiftDate].toolsIn += 1;
          }
        }
      });
    });
  }

  // Write all daily stats to Firebase directly
  const updates: Record<string, { checkIn: number; checkOut: number; toolsIn: number; toolsOut: number }> = {};
  for (const [date, stats] of Object.entries(dailyStats)) {
    updates[`daily_stats/${date}`] = stats;
  }
  
  await update(ref(database), updates);
  process.exit(0);
}

backfillDailyStats().catch((error) => {
  console.error("❌ Error during backfill:", error);
  process.exit(1);
});
