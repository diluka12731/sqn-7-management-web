import {
  ref,
  push,
  set,
  onValue,
  query,
  orderByChild,
  equalTo,
  get,
  remove,
} from "firebase/database";
import { realtimeDatabase } from "./firebase";

export type DutyAssignment = {
  id?: string;
  date: string; 
  duty: string;
  remark?: string;
  svcNo: string;
  rank: string;
  name: string;
  timestamp?: number;
};

const DUTY_ROSTER_PATH = "duty_roster";


export async function addDutyAssignment(
  assignment: Omit<DutyAssignment, "id" | "timestamp">
): Promise<boolean> {
  try {
    const timestamp = Date.now();
    const assignmentRef = ref(realtimeDatabase, DUTY_ROSTER_PATH);
    const newAssignmentRef = push(assignmentRef);

    const dataToWrite = {
      ...assignment,
      timestamp,
    };
    
    await set(newAssignmentRef, dataToWrite);
    return true;
  } catch (error) {
    console.error("❌ [DutyAssignment] Error adding duty assignment:", error);
    return false;
  }
}


export function subscribeToDutyRoster(
  callback: (assignments: DutyAssignment[]) => void,
  errorCallback?: (error: Error) => void
): () => void {
  try {
    const assignmentRef = ref(realtimeDatabase, DUTY_ROSTER_PATH);
    

    const unsubscribe = onValue(
      assignmentRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.val() as Record<string, Omit<DutyAssignment, "id">>;
          const assignments = Object.entries(data).map(([id, assignment]) => {
            return {
              ...assignment,
              id,
            };
          });
          callback(assignments);
        } else {
          callback([]);
        }
      },
      (error) => {
        console.error("❌ [DutyRoster] Firebase subscription error:", error);
        errorCallback?.(error as Error);
      }
    );

    return () => unsubscribe();
  } catch (error) {
    console.error("Error setting up duty roster subscription:", error);
    return () => {};
  }
}


export async function getDutyAssignmentsByDate(date: string): Promise<DutyAssignment[]> {
  try {
    const assignmentRef = ref(realtimeDatabase, DUTY_ROSTER_PATH);
    const dateQuery = query(assignmentRef, orderByChild("date"), equalTo(date));
    const snapshot = await get(dateQuery);

    if (snapshot.exists()) {
      const data = snapshot.val() as Record<string, Omit<DutyAssignment, "id">>;
      return Object.entries(data).map(([id, assignment]) => ({
        ...assignment,
        id,
      }));
    }
    return [];
  } catch (error) {
    console.error("Error fetching duty assignments by date:", error);
    return [];
  }
}


export async function clearDutyAssignmentsNotForDate(date: string): Promise<number> {
  try {
    const assignmentRef = ref(realtimeDatabase, DUTY_ROSTER_PATH);
    const snapshot = await get(assignmentRef);

    if (!snapshot.exists()) {
      return 0;
    }

    const data = snapshot.val() as Record<string, Omit<DutyAssignment, "id">>;
    const removals: Array<Promise<void>> = [];
    let removedCount = 0;

    Object.entries(data).forEach(([id, assignment]) => {
      if (assignment.date !== date) {
        removals.push(remove(ref(realtimeDatabase, `${DUTY_ROSTER_PATH}/${id}`)));
        removedCount += 1;
      }
    });

    if (removals.length > 0) {
      await Promise.all(removals);
    }

    return removedCount;
  } catch (error) {
    console.error("Error clearing duty assignments:", error);
    return 0;
  }
}
