import { ref, push, set, onValue, remove } from "firebase/database";
import { realtimeDatabase } from "./firebase";

export interface CorrosionCheckEntry {
  id: string;
  name: string;
  serviceNumber: string;
  rank: string;
  category: string;
  remark: string;
  crewChiefRemark?: string;
  date: string;
  createdByName?: string;
  createdBySvcNo?: string;
}

const CORROSION_CHECKS_PATH = "corrosion_checks";

export async function addCorrosionCheck(
  entry: Omit<CorrosionCheckEntry, "id">
): Promise<string> {
  const listRef = ref(realtimeDatabase, CORROSION_CHECKS_PATH);
  const newRef = push(listRef);
  if (!newRef.key) {
    throw new Error("Failed to create corrosion check entry.");
  }
  await set(newRef, entry);
  return newRef.key;
}

export function subscribeToCorrosionChecks(
  callback: (entries: CorrosionCheckEntry[]) => void
): () => void {
  const listRef = ref(realtimeDatabase, CORROSION_CHECKS_PATH);
  return onValue(listRef, (snapshot) => {
    if (!snapshot.exists()) {
      callback([]);
      return;
    }

    const data = snapshot.val() as Record<string, Omit<CorrosionCheckEntry, "id">>;
    const entries = Object.entries(data).map(([id, value]) => ({
      id,
      ...value,
    }));

    entries.sort((a, b) => b.date.localeCompare(a.date));
    callback(entries);
  });
}

export async function deleteCorrosionCheck(id: string): Promise<void> {
  const entryRef = ref(realtimeDatabase, `${CORROSION_CHECKS_PATH}/${id}`);
  await remove(entryRef);
}
