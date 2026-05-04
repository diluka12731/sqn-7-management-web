import { ref, push, set, onValue, remove } from "firebase/database";
import { realtimeDatabase } from "./firebase";

export interface DailyToolCheckEntry {
  id: string;
  name: string;
  serviceNumber: string;
  rank: string;
  remark: string;
  crewChiefRemark?: string;
  date: string;
  createdByName?: string;
  createdBySvcNo?: string;
}

const DAILY_TOOL_CHECKS_PATH = "daily_tool_checks";

export async function addDailyToolCheck(
  entry: Omit<DailyToolCheckEntry, "id">
): Promise<string> {
  const listRef = ref(realtimeDatabase, DAILY_TOOL_CHECKS_PATH);
  const newRef = push(listRef);
  if (!newRef.key) {
    throw new Error("Failed to create daily tool check entry.");
  }
  await set(newRef, entry);
  return newRef.key;
}

export function subscribeToDailyToolChecks(
  callback: (entries: DailyToolCheckEntry[]) => void
): () => void {
  const listRef = ref(realtimeDatabase, DAILY_TOOL_CHECKS_PATH);
  return onValue(listRef, (snapshot) => {
    if (!snapshot.exists()) {
      callback([]);
      return;
    }
    const data = snapshot.val() as Record<string, Omit<DailyToolCheckEntry, "id">>;
    const entries = Object.entries(data).map(([id, value]) => ({ id, ...value }));
    entries.sort((a, b) => b.date.localeCompare(a.date));
    callback(entries);
  });
}

export async function deleteDailyToolCheck(id: string): Promise<void> {
  const entryRef = ref(realtimeDatabase, `${DAILY_TOOL_CHECKS_PATH}/${id}`);
  await remove(entryRef);
}
