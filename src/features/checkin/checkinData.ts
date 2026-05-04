// Shared in-memory data for demo (replace with backend or context for real app)
export type CheckInRecord = {
  name: string;
  date: string; // YYYY-MM-DD
  type: "checkin" | "checkout";
};

export const names = ["Alice", "Bob", "Charlie", "Diana", "Eve", "Frank"];

export const checkInRecords: CheckInRecord[] = [];

export function addCheckInRecord(name: string, type: "checkin" | "checkout") {
  const today = new Date().toISOString().slice(0, 10);
  checkInRecords.push({ name, date: today, type });
}

export function getDailyStats() {
  // Returns array of { date, checkIn, checkOut }
  const stats: Record<
    string,
    { date: string; checkIn: number; checkOut: number }
  > = {};
  for (const rec of checkInRecords) {
    if (!stats[rec.date])
      stats[rec.date] = { date: rec.date, checkIn: 0, checkOut: 0 };
    if (rec.type === "checkin") stats[rec.date].checkIn++;
    else stats[rec.date].checkOut++;
  }
  return Object.values(stats).sort((a, b) => a.date.localeCompare(b.date));
}
