import {
  ref,
  push,
  query,
  orderByChild,
  equalTo,
  get,
  set,
  update,
  remove,
  onValue,
} from "firebase/database";
import { realtimeDatabase } from "./firebase";
import { getDailyPeriodStart, getShiftDateFromTimestamp } from "./statistics";
import { incrementDailyStats } from "./firebase-daily-stats";

export type CheckInRecord = {
  id?: string;
  name: string;
  date: string; 
  time: string; 
  type: "checkin" | "checkout";
  dutyNumber?: string;
  timestamp?: number; 
};

export type VisitorRecord = {
  id?: string;
  svcNo: string;
  passNumber?: string;
  rank: string;
  name: string;
  trade: string;
  remark: string;
  date: string; 
  time: string; 
  type: "checkin" | "checkout";
  timestamp?: number;
};


const CHECKIN_RECORDS_PATH = "checkin_records";
const VISITOR_RECORDS_PATH = "visitor_records";


export async function getCheckInRecords(): Promise<CheckInRecord[]> {
  try {
    const recordsRef = ref(realtimeDatabase, CHECKIN_RECORDS_PATH);
    
    const timeoutPromise = new Promise<never>((_, reject) => 
      setTimeout(() => reject(new Error("Firebase query timeout - database may not be initialized")), 5000)
    );
    
    const snapshot = await Promise.race([get(recordsRef), timeoutPromise]);
    
    if (snapshot.exists()) {
      const data = snapshot.val() as Record<string, Omit<CheckInRecord, 'id'>>;
      const records = Object.entries(data).map(([id, record]) => ({
        ...record,
        id,
      }));
      return records;
    }
    return [];
  } catch (error) {
    console.error("❌ Firebase: Error fetching check-in records:", error);
    if (error instanceof Error) {
      console.error("❌ Firebase Error details:", error.message);
    }
    return [];
  }
}


export async function getCheckInRecordsByDate(date: string): Promise<CheckInRecord[]> {
  try {
    const records = await getCheckInRecords();
    return records.filter((record) => record.date === date);
  } catch (error) {
    console.error("Error fetching records by date:", error);
    return [];
  }
}


export async function getCheckInRecordsByPerson(
  name: string
): Promise<CheckInRecord[]> {
  try {
    const records = await getCheckInRecords();
    return records.filter((record) => record.name === name);
  } catch (error) {
    console.error("Error fetching records by person:", error);
    return [];
  }
}


export async function addCheckInRecord(
  record: Omit<CheckInRecord, "time" | "timestamp" | "id">
): Promise<boolean> {
  try {
    const now = new Date();
    const time = now.toTimeString().slice(0, 8);
    const timestamp = now.getTime();

    const recordsRef = ref(realtimeDatabase, CHECKIN_RECORDS_PATH);
    const newRecordRef = push(recordsRef);

    const dataToWrite: {
      name: string;
      date: string;
      type: "checkin" | "checkout";
      time: string;
      timestamp: number;
      dutyNumber?: string;
    } = {
      name: record.name,
      date: record.date,
      type: record.type,
      time,
      timestamp,
    };
    
    if (record.dutyNumber) {
      dataToWrite.dutyNumber = record.dutyNumber;
    }

    await set(newRecordRef, dataToWrite);

    const shiftDate = getShiftDateFromTimestamp(timestamp);
    await incrementDailyStats(shiftDate, {
      checkIn: record.type === "checkin" ? 1 : 0,
      checkOut: record.type === "checkout" ? 1 : 0,
    });
    return true;
  } catch (error) {
    console.error("❌ Firebase: Error adding check-in record:", error);
    if (error instanceof Error) {
      console.error("❌ Firebase: Error details:", error.message);
      console.error("❌ Firebase: Error stack:", error.stack);
    }
    return false;
  }
}


export async function addVisitorRecord(
  record: Omit<VisitorRecord, "time" | "timestamp" | "id">
): Promise<boolean> {
  try {
    const now = new Date();
    const time = now.toTimeString().slice(0, 8);
    const timestamp = now.getTime();

    const recordsRef = ref(realtimeDatabase, VISITOR_RECORDS_PATH);
    const newRecordRef = push(recordsRef);

    const dataToWrite: Omit<VisitorRecord, "id"> = {
      svcNo: record.svcNo,
      passNumber: record.passNumber,
      rank: record.rank,
      name: record.name,
      trade: record.trade,
      remark: record.remark,
      date: record.date,
      type: record.type,
      time,
      timestamp,
    };

    await set(newRecordRef, dataToWrite);
    return true;
  } catch (error) {
    console.error("❌ Firebase: Error adding visitor record:", error);
    return false;
  }
}

export function subscribeToVisitorRecords(
  callback: (records: VisitorRecord[]) => void,
  errorCallback?: (error: Error) => void
): (() => void) {
  try {
    const { date: today } = getDailyPeriodStart();
    
    const recordsRef = ref(realtimeDatabase, VISITOR_RECORDS_PATH);
    const todayQuery = query(recordsRef, orderByChild("date"), equalTo(today));

    const unsubscribe = onValue(
      todayQuery,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.val() as Record<string, Omit<VisitorRecord, "id">>;
          const records = Object.entries(data).map(([id, record]) => ({
            ...record,
            id,
          }));
          callback(records);
        } else {
          callback([]);
        }
      },
      (error) => {
        console.error("Error subscribing to visitor records:", error);
        errorCallback?.(error as Error);
      }
    );

    return () => unsubscribe();
  } catch (error) {
    console.error("Error setting up visitor subscription:", error);
    return () => {};
  }
}


export async function deleteCheckInRecord(recordId: string): Promise<boolean> {
  try {
    const recordRef = ref(realtimeDatabase, `${CHECKIN_RECORDS_PATH}/${recordId}`);
    await remove(recordRef);
    return true;
  } catch (error) {
    console.error("Error deleting check-in record:", error);
    return false;
  }
}


export async function updateCheckInRecord(
  recordId: string,
  updates: Partial<CheckInRecord>
): Promise<boolean> {
  try {
    const recordRef = ref(realtimeDatabase, `${CHECKIN_RECORDS_PATH}/${recordId}`);
    await update(recordRef, updates);
    return true;
  } catch (error) {
    console.error("Error updating check-in record:", error);
    return false;
  }
}


export function subscribeToCheckInRecords(
  callback: (records: CheckInRecord[]) => void,
  errorCallback?: (error: Error) => void
): (() => void) {
  try {
    const recordsRef = ref(realtimeDatabase, CHECKIN_RECORDS_PATH);

    const unsubscribe = onValue(
      recordsRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.val() as Record<string, Omit<CheckInRecord, 'id'>>;
          const records = Object.entries(data).map(([id, record]) => ({
            ...record,
            id,
          }));
          callback(records);
        } else {
          callback([]);
        }
      },
      (error) => {
        console.error("Error subscribing to records:", error);
        errorCallback?.(error as Error);
      }
    );

    return () => unsubscribe();
  } catch (error) {
    console.error("Error setting up subscription:", error);
    return () => {};
  }
}


export async function getDailyStats(): Promise<
  Record<string, { date: string; checkIn: number; checkOut: number }>
> {
  try {
    const records = await getCheckInRecords();
    const stats: Record<
      string,
      { date: string; checkIn: number; checkOut: number }
    > = {};

    records.forEach((record) => {
      const date = record.date;
      if (!stats[date]) {
        stats[date] = { date, checkIn: 0, checkOut: 0 };
      }

      if (record.type === "checkin") {
        stats[date].checkIn++;
      } else if (record.type === "checkout") {
        stats[date].checkOut++;
      }
    });

    return stats;
  } catch (error) {
    console.error("Error getting daily stats:", error);
    return {};
  }
}
