export type CheckInRecord = {
  name: string;
  date: string; 
  time: string; 
  type: "checkin" | "checkout";
  dutyNumber?: string;
};

const STORAGE_KEY = "attendance_checkin_records";

export function getCheckInRecords(): CheckInRecord[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

export function addCheckInRecord(record: Omit<CheckInRecord, "time">) {
  if (typeof window === "undefined") return;
  const now = new Date();
  const time = now.toTimeString().slice(0, 8);
  const records = getCheckInRecords();
  let checkedIn = false;
  for (let i = records.length - 1; i >= 0; i--) {
    if (records[i].name === record.name) {
      if (records[i].type === "checkin") {
        checkedIn = true;
        break;
      } else if (records[i].type === "checkout") {
        break;
      }
    }
  }
  if (record.type === "checkin" && checkedIn) {
    return;
  }
  records.push({ ...record, time });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

export function getDailyStats() {
  const records = getCheckInRecords();
  const stats: Record<
    string,
    { date: string; checkIn: number; checkOut: number }
  > = {};
  for (const rec of records) {
    if (!stats[rec.date])
      stats[rec.date] = { date: rec.date, checkIn: 0, checkOut: 0 };
    if (rec.type === "checkin") stats[rec.date].checkIn++;
    else stats[rec.date].checkOut++;
  }
  return Object.values(stats).sort((a, b) => a.date.localeCompare(b.date));
}

export function getCheckInOutTableData() {
  const records = getCheckInRecords();
  const sessions: {
    name: string;
    dutyNumber?: string;
    checkInDate?: string;
    checkInTime?: string;
    checkOutDate?: string;
    checkOutTime?: string;
  }[] = [];
  const currentSession: Record<
    string,
    {
      name: string;
      dutyNumber?: string;
      checkInDate?: string;
      checkInTime?: string;
    }
  > = {};
  for (const rec of records) {
    if (rec.type === "checkin") {
      currentSession[rec.name] = {
        name: rec.name,
        checkInDate: rec.date,
        checkInTime: rec.time,
        dutyNumber: rec.dutyNumber,
      };
    } else if (rec.type === "checkout" && currentSession[rec.name]) {
      sessions.push({
        ...currentSession[rec.name],
        checkOutDate: rec.date,
        checkOutTime: rec.time,
      });
      delete currentSession[rec.name];
    }
  }
  for (const name in currentSession) {
    sessions.push(currentSession[name]);
  }
  return sessions;
}

export function getActiveDutyNumber(name: string): string | undefined {
  if (!name) return undefined;
  const records = getCheckInRecords();
  let duty: string | undefined = undefined;
  let foundCheckInWithoutCheckout = false;
  for (let i = records.length - 1; i >= 0; i--) {
    const r = records[i];
    if (r.name !== name) continue;
    if (r.type === "checkout") {
      break;
    }
    if (r.type === "checkin") {
      duty = r.dutyNumber;
      foundCheckInWithoutCheckout = true;
      break;
    }
  }
  return foundCheckInWithoutCheckout ? duty : undefined;
}

export function getLastDutyNumber(name: string): string | undefined {
  if (!name) return undefined;
  const records = getCheckInRecords();
  for (let i = records.length - 1; i >= 0; i--) {
    const r = records[i];
    if (r.name === name && r.dutyNumber) {
      return r.dutyNumber;
    }
  }
  return undefined;
}
