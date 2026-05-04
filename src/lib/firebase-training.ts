import { realtimeDatabase } from "./firebase";
import { ref, push, onValue, remove } from "firebase/database";

export interface TrainingRecord {
  serviceNumber: string;
  rank: string;
  name: string;
  currentCompetencyLevel: string;
  syllabusNo: string;
  requiredTypeCompetency: string;
  postedDate: string;
  initialRenewal: string;
  lastCompetencyDateAuthority: string;
  instructors: string;
  duration: string;
  timestamp: number;
}

export interface TrainingRecordFirebase extends TrainingRecord {
  id: string;
}

export function addTrainingRecord(record: Omit<TrainingRecord, "timestamp">): void {
  const trainingRecordsRef = ref(realtimeDatabase, "training-records");
  push(trainingRecordsRef, {
    ...record,
    timestamp: Date.now(),
  });
}

export async function deleteTrainingRecord(id: string): Promise<void> {
  const recordRef = ref(realtimeDatabase, `training-records/${id}`);
  await remove(recordRef);
}

export function subscribeToTrainingRecords(
  callback: (records: TrainingRecordFirebase[]) => void
): () => void {
  const trainingRecordsRef = ref(realtimeDatabase, "training-records");

  const unsubscribe = onValue(trainingRecordsRef, (snapshot) => {
    const data = snapshot.val();
    if (!data) {
      callback([]);
      return;
    }

    const recordsArray: TrainingRecordFirebase[] = Object.entries(
      data as Record<string, unknown>
    ).map(([id, value]) => {
      const record = value as Record<string, unknown>;
      return {
        id,
        serviceNumber: String(record.serviceNumber || ""),
        rank: String(record.rank || ""),
        name: String(record.name || ""),
        currentCompetencyLevel: String(record.currentCompetencyLevel || ""),
        syllabusNo: String(record.syllabusNo || ""),
        requiredTypeCompetency: String(record.requiredTypeCompetency || ""),
        postedDate: String(record.postedDate || ""),
        initialRenewal: String(record.initialRenewal || ""),
        lastCompetencyDateAuthority: String(record.lastCompetencyDateAuthority || ""),
        instructors: String(record.instructors || ""),
        duration: String(record.duration || ""),
        timestamp: Number(record.timestamp || 0),
      };
    });

    recordsArray.sort((a, b) => b.timestamp - a.timestamp);
    callback(recordsArray);
  });

  return unsubscribe;
}

export function getTodayTrainingRecords(
  records: TrainingRecordFirebase[]
): TrainingRecordFirebase[] {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayTimestamp = todayStart.getTime();

  return records.filter((record) => record.timestamp >= todayTimestamp);
}
