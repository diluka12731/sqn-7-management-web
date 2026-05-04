import {
  ref,
  onValue,
  get,
  runTransaction,
} from "firebase/database";
import { realtimeDatabase } from "./firebase";

export type DailyStatsRecord = {
  date: string;
  checkIn: number;
  checkOut: number;
  toolsIn: number;
  toolsOut: number;
};

const DAILY_STATS_PATH = "daily_stats";

function normalizeDailyStats(date: string, data: Partial<DailyStatsRecord> | null): DailyStatsRecord {
  return {
    date,
    checkIn: data?.checkIn ?? 0,
    checkOut: data?.checkOut ?? 0,
    toolsIn: data?.toolsIn ?? 0,
    toolsOut: data?.toolsOut ?? 0,
  };
}

export async function incrementDailyStats(
  date: string,
  updates: Partial<Pick<DailyStatsRecord, "checkIn" | "checkOut" | "toolsIn" | "toolsOut">>
): Promise<void> {
  const statsRef = ref(realtimeDatabase, `${DAILY_STATS_PATH}/${date}`);
  await runTransaction(statsRef, (current) => {
    const normalized = normalizeDailyStats(date, current as Partial<DailyStatsRecord> | null);
    return {
      date,
      checkIn: normalized.checkIn + (updates.checkIn ?? 0),
      checkOut: normalized.checkOut + (updates.checkOut ?? 0),
      toolsIn: normalized.toolsIn + (updates.toolsIn ?? 0),
      toolsOut: normalized.toolsOut + (updates.toolsOut ?? 0),
    };
  });
}

export async function getDailyStatsByDate(date: string): Promise<DailyStatsRecord> {
  const statsRef = ref(realtimeDatabase, `${DAILY_STATS_PATH}/${date}`);
  const snapshot = await get(statsRef);
  if (snapshot.exists()) {
    return normalizeDailyStats(date, snapshot.val() as Partial<DailyStatsRecord>);
  }
  return normalizeDailyStats(date, null);
}

export function subscribeToDailyStats(
  callback: (records: Record<string, DailyStatsRecord>) => void,
  errorCallback?: (error: Error) => void
): () => void {
  const statsRef = ref(realtimeDatabase, DAILY_STATS_PATH);
  const unsubscribe = onValue(
    statsRef,
    (snapshot) => {
      if (!snapshot.exists()) {
        callback({});
        return;
      }
      const data = snapshot.val() as Record<string, DailyStatsRecord>;
      callback(data);
    },
    (error) => {
      errorCallback?.(error as Error);
    }
  );
  return () => unsubscribe();
}
