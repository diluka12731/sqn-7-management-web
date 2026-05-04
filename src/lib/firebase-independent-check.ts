import { ref, push, set, onValue, remove } from "firebase/database";
import { realtimeDatabase } from "./firebase";

export interface IndependentCheckEntry {
  id: string;
  inspector: string;
  remark: string;
  date: string;
  createdByName?: string;
  createdBySvcNo?: string;
}

const INDEPENDENT_CHECKS_PATH = "independent_checks";

export async function addIndependentCheck(entry: Omit<IndependentCheckEntry, "id">): Promise<string> {
  const listRef = ref(realtimeDatabase, INDEPENDENT_CHECKS_PATH);
  const newRef = push(listRef);
  if (!newRef.key) {
    throw new Error("Failed to create independent check entry.");
  }
  await set(newRef, entry);
  return newRef.key;
}

export function subscribeToIndependentChecks(
  callback: (entries: IndependentCheckEntry[]) => void
): () => void {
  const listRef = ref(realtimeDatabase, INDEPENDENT_CHECKS_PATH);
  return onValue(listRef, (snapshot) => {
    if (!snapshot.exists()) {
      callback([]);
      return;
    }

    const data = snapshot.val() as Record<string, Omit<IndependentCheckEntry, "id">>;
    const entries = Object.entries(data).map(([id, value]) => ({
      id,
      ...value,
    }));

    entries.sort((a, b) => b.date.localeCompare(a.date));
    callback(entries);
  });
}

export async function deleteIndependentCheck(id: string): Promise<void> {
  const entryRef = ref(realtimeDatabase, `${INDEPENDENT_CHECKS_PATH}/${id}`);
  await remove(entryRef);
}
