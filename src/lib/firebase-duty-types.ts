import { ref, set, get, onValue } from "firebase/database";
import { realtimeDatabase } from "./firebase";

export const DEFAULT_DUTY_TYPES = [
  "ASR Duty",
  "Other duty",
  "Base duty",
  "Training",
  "Attachment",
  "Leave",
  "Tech Control",
  "Production control",
  "Reporting sick",
  "AWOL",
  "Off",
  "Servicing",
  "On Parade",
  "Other Duty",
];

const DUTY_TYPES_PATH = "production_control_duty_types";

function sanitizeDutyTypes(duties: string[]): string[] {
  const cleaned = duties
    .map((duty) => duty.trim().replace(/\s+/g, " "))
    .filter((duty) => duty.length > 0);

  const seen = new Set<string>();
  const deduped: string[] = [];

  cleaned.forEach((duty) => {
    const key = duty.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      deduped.push(duty);
    }
  });

  return deduped;
}

export async function setDutyTypes(duties: string[]): Promise<void> {
  const normalized = sanitizeDutyTypes(duties);
  await set(ref(realtimeDatabase, DUTY_TYPES_PATH), normalized);
}

export async function ensureDefaultDutyTypes(): Promise<void> {
  const dutyTypesRef = ref(realtimeDatabase, DUTY_TYPES_PATH);
  const snapshot = await get(dutyTypesRef);
  if (!snapshot.exists()) {
    await set(dutyTypesRef, DEFAULT_DUTY_TYPES);
    return;
  }

  const value = snapshot.val();
  if (!Array.isArray(value) || value.length === 0) {
    await set(dutyTypesRef, DEFAULT_DUTY_TYPES);
  }
}

export function subscribeToDutyTypes(callback: (duties: string[]) => void): () => void {
  const dutyTypesRef = ref(realtimeDatabase, DUTY_TYPES_PATH);
  const unsubscribe = onValue(dutyTypesRef, (snapshot) => {
    const value = snapshot.val();
    if (Array.isArray(value)) {
      callback(sanitizeDutyTypes(value));
      return;
    }
    callback([]);
  });

  return unsubscribe;
}
