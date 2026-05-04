import { realtimeDatabase } from "./firebase";
import { ref, push, onValue, update } from "firebase/database";
import { getShiftDateFromTimestamp } from "./statistics";

export interface ASRRecord {
  duty: string;
  name: string;
  serviceNumber: string;
  rank: string;
  otherDuties: string;
  timestamp: number;
}

export interface ASRRecordFirebase extends ASRRecord {
  id: string;
}

export async function addASRRecord(record: Omit<ASRRecord, 'timestamp'>): Promise<void> {
  const asrRef = ref(realtimeDatabase, "asr-records");
  await push(asrRef, { ...record, timestamp: Date.now() });
}

export function subscribeToASRRecords(
  callback: (records: ASRRecordFirebase[]) => void
): () => void {
  const asrRef = ref(realtimeDatabase, "asr-records");
  const unsubscribe = onValue(asrRef, (snapshot) => {
    const data = snapshot.val();
    if (!data) { callback([]); return; }
    const records: ASRRecordFirebase[] = Object.entries(data).map(([id, record]) => {
      const rec = record as Record<string, string | number>;
      return {
        id,
        duty: (rec.duty as string) || "",
        name: (rec.name as string) || "",
        serviceNumber: (rec.serviceNumber as string) || "",
        rank: (rec.rank as string) || "",
        otherDuties: (rec.otherDuties as string) || "",
        timestamp: (rec.timestamp as number) || 0,
      };
    });
    records.sort((a, b) => b.timestamp - a.timestamp);
    callback(records);
  });
  return unsubscribe;
}

export function getTodayASRRecords(records: ASRRecordFirebase[]): ASRRecordFirebase[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return records.filter(r => r.timestamp >= today.getTime());
}


export interface ASRAssignment {
  duty: string;
  name: string;
  serviceNumber: string;
  rank: string;
}

export type ASRSheetStatus = "pending_crew_chief" | "pending_duty_engineer" | "approved";

export interface ASRSheet {
  shiftDate: string;
  submittedAt: number;
  status: ASRSheetStatus;
  otherDuties: string;
  assignments: ASRAssignment[];
  crewChiefRemarks?: string;
  crewChiefForwardedAt?: number;
  dutyEngineerRemarks?: string;
  approvedAt?: number;
}

export interface ASRSheetFirebase extends ASRSheet {
  id: string;
}

/** Production Control saves a complete ASR sheet */
export async function saveASRSheet(
  assignments: ASRAssignment[],
  otherDuties: string
): Promise<void> {
  const sheetsRef = ref(realtimeDatabase, "asr-sheets");
  const now = Date.now();
  await push(sheetsRef, {
    shiftDate: getShiftDateFromTimestamp(now),
    submittedAt: now,
    status: "pending_crew_chief",
    otherDuties,
    assignments,
  });
}

/** Crew Chief adds remarks and forwards to Duty Engineer */
export async function crewChiefForwardSheet(id: string, remarks: string): Promise<void> {
  const sheetRef = ref(realtimeDatabase, `asr-sheets/${id}`);
  await update(sheetRef, {
    status: "pending_duty_engineer",
    crewChiefRemarks: remarks,
    crewChiefForwardedAt: Date.now(),
  });
}

/** Duty Engineer updates assignments on a sheet */
export async function updateASRSheetAssignments(
  id: string,
  assignments: ASRAssignment[]
): Promise<void> {
  const sheetRef = ref(realtimeDatabase, `asr-sheets/${id}`);
  await update(sheetRef, { assignments });
}

/** Duty Engineer approves the sheet */
export async function dutyEngineerApproveSheet(id: string, remarks: string): Promise<void> {
  const sheetRef = ref(realtimeDatabase, `asr-sheets/${id}`);
  await update(sheetRef, {
    status: "approved",
    dutyEngineerRemarks: remarks,
    approvedAt: Date.now(),
  });
}

export function subscribeToASRSheets(
  callback: (sheets: ASRSheetFirebase[]) => void
): () => void {
  const sheetsRef = ref(realtimeDatabase, "asr-sheets");
  const unsubscribe = onValue(sheetsRef, (snapshot) => {
    const data = snapshot.val();
    if (!data) { callback([]); return; }
    const sheets: ASRSheetFirebase[] = Object.entries(data).map(([id, raw]) => {
      const s = raw as Omit<ASRSheet, 'assignments'> & { assignments?: Record<string, ASRAssignment> | ASRAssignment[] };
      let assignments: ASRAssignment[] = [];
      if (Array.isArray(s.assignments)) {
        assignments = s.assignments;
      } else if (s.assignments && typeof s.assignments === 'object') {
        assignments = Object.values(s.assignments);
      }
      return {
        id,
        shiftDate: s.shiftDate || "",
        submittedAt: s.submittedAt || 0,
        status: s.status || "pending_crew_chief",
        otherDuties: s.otherDuties || "",
        assignments,
        crewChiefRemarks: s.crewChiefRemarks,
        crewChiefForwardedAt: s.crewChiefForwardedAt,
        dutyEngineerRemarks: s.dutyEngineerRemarks,
        approvedAt: s.approvedAt,
      };
    });
    sheets.sort((a, b) => b.submittedAt - a.submittedAt);
    callback(sheets);
  });
  return unsubscribe;
}

/** Get today's ASR sheets (by shift date) */
export function getTodayASRSheets(sheets: ASRSheetFirebase[]): ASRSheetFirebase[] {
  const today = getShiftDateFromTimestamp(Date.now());
  return sheets.filter(s => s.shiftDate === today);
}
