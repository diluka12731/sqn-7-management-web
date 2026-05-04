import { ref, remove } from "firebase/database";
import { realtimeDatabase } from "./firebase";

export async function clearAllAttendanceData() {
  try {
    const checkInRef = ref(realtimeDatabase, "checkin_records");
    const toolRecordsRef = ref(realtimeDatabase, "tool_records");
    const approvalsRef = ref(realtimeDatabase, "tool_approvals");
    
    await Promise.all([
      remove(checkInRef),
      remove(toolRecordsRef),
      remove(approvalsRef)
    ]);
    
    if (typeof window !== "undefined") {
      localStorage.removeItem("attendance_checkin_records");
      localStorage.removeItem("attendance_tool_records");
    }
    return true;
  } catch (error) {
    console.error("❌ Error clearing data:", error);
    return false;
  }
}
