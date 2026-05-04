import {
  ref,
  push,
  set,
  get,
  update,
  remove,
  onValue,
  query,
  orderByChild,
  equalTo,
} from "firebase/database";
import { realtimeDatabase } from "./firebase";

export interface SpecialAuthorityToolRecord {
  id?: string;
  name: string;
  svcNo: string;
  rank: string;
  tools: string[]; 
  approver: string; 
  approverRemark: string;
  issuedAt: string; 
  canReturn: boolean; 
  returnedAt?: string; 
  returnedTools?: string[]; 
}

const SPECIAL_AUTHORITY_PATH = "special_authority_tools";


export async function createSpecialAuthorityRecord(
  record: Omit<SpecialAuthorityToolRecord, "id">
): Promise<string> {
  try {
    const recordsRef = ref(realtimeDatabase, SPECIAL_AUTHORITY_PATH);
    const newRecordRef = push(recordsRef);
    
    await set(newRecordRef, {
      ...record,
      id: newRecordRef.key,
    });
    return newRecordRef.key || "";
  } catch (error) {
    console.error("Error creating special authority record:", error);
    throw error;
  }
}


export async function getAllSpecialAuthorityRecords(): Promise<SpecialAuthorityToolRecord[]> {
  try {
    const recordsRef = ref(realtimeDatabase, SPECIAL_AUTHORITY_PATH);
    const snapshot = await get(recordsRef);
    
    if (snapshot.exists()) {
      const data = snapshot.val() as Record<string, SpecialAuthorityToolRecord>;
      return Object.values(data);
    }
    return [];
  } catch (error) {
    console.error("Error fetching special authority records:", error);
    return [];
  }
}


export async function getSpecialAuthorityRecordsByPerson(
  name: string,
  svcNo: string
): Promise<SpecialAuthorityToolRecord[]> {
  try {
    const recordsRef = ref(realtimeDatabase, SPECIAL_AUTHORITY_PATH);
    const snapshot = await get(recordsRef);
    
    if (snapshot.exists()) {
      const data = snapshot.val() as Record<string, SpecialAuthorityToolRecord>;
      return Object.values(data).filter(
        (record: SpecialAuthorityToolRecord) =>
          record.name === name && record.svcNo === svcNo
      );
    }
    return [];
  } catch (error) {
    console.error("Error fetching special authority records:", error);
    return [];
  }
}


export async function enableToolReturnForPerson(
  svcNo: string
): Promise<void> {
  try {
    const recordsRef = ref(realtimeDatabase, SPECIAL_AUTHORITY_PATH);
    const snapshot = await get(recordsRef);
    
    if (snapshot.exists()) {
      const data = snapshot.val() as Record<string, SpecialAuthorityToolRecord>;
      
      Object.entries(data).forEach(async ([key, record]: [string, SpecialAuthorityToolRecord]) => {
        if (record.svcNo === svcNo && !record.returnedAt) {
          const recordRef = ref(realtimeDatabase, `${SPECIAL_AUTHORITY_PATH}/${key}`);
          await update(recordRef, { canReturn: true });
        }
      });
    }
  } catch (error) {
    console.error("Error enabling tool return:", error);
    throw error;
  }
}


export async function updateSpecialAuthorityRecordReturn(
  recordId: string,
  returnedTools: string[],
  returnedAt: string
): Promise<void> {
  try {
    const recordRef = ref(realtimeDatabase, `${SPECIAL_AUTHORITY_PATH}/${recordId}`);
    
    await update(recordRef, {
      returnedTools,
      returnedAt,
    });
  } catch (error) {
    console.error("Error updating special authority record:", error);
    throw error;
  }
}


export function subscribeToSpecialAuthorityRecords(
  callback: (records: SpecialAuthorityToolRecord[]) => void
): () => void {
  try {
    const recordsRef = ref(realtimeDatabase, SPECIAL_AUTHORITY_PATH);
    
    const unsubscribe = onValue(recordsRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val() as Record<string, SpecialAuthorityToolRecord>;
        const records = Object.values(data);
        callback(records);
      } else {
        callback([]);
      }
    });
    
    return unsubscribe;
  } catch (error) {
    console.error("Error subscribing to special authority records:", error);
    return () => {};
  }
}

export async function deleteSpecialAuthorityRecord(recordId: string): Promise<void> {
  try {
    const recordRef = ref(realtimeDatabase, `${SPECIAL_AUTHORITY_PATH}/${recordId}`);
    await remove(recordRef);
  } catch (error) {
    console.error("Error deleting special authority record:", error);
    throw error;
  }
}
