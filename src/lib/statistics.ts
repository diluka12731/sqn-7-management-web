import { getCheckInRecords } from "./db";
import { getToolRecords } from "./tools";

const SHIFT_START_HOUR = 4;
const SHIFT_START_MINUTE = 30;

export interface DailyStats {
  date: string;
  checkIn: number;
  checkOut: number;
  toolsIn: number;
  toolsOut: number;
}


function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isAtOrBeforeShiftStart(date: Date): boolean {
  const hour = date.getHours();
  const minute = date.getMinutes();
  if (hour < SHIFT_START_HOUR) return true;
  if (hour > SHIFT_START_HOUR) return false;
  if (minute < SHIFT_START_MINUTE) return true;
  if (minute > SHIFT_START_MINUTE) return false;
  return date.getSeconds() === 0 && date.getMilliseconds() === 0;
}

export function getDailyPeriodStart(): { date: string; timestamp: number } {
  const now = new Date();
  const periodDate = new Date(now);

  if (isAtOrBeforeShiftStart(now)) {
    periodDate.setDate(periodDate.getDate() - 1);
  }

  periodDate.setHours(SHIFT_START_HOUR, SHIFT_START_MINUTE, 0, 0);

  return { date: formatLocalDate(periodDate), timestamp: periodDate.getTime() };
}


export function getShiftDateFromTimestamp(timestamp: number): string {
  const date = new Date(timestamp);
  if (isAtOrBeforeShiftStart(date)) {
    date.setDate(date.getDate() - 1);
  }
  return formatLocalDate(date);
}


export function getStatsByDate(dateStr: string): DailyStats {
  const startDate = new Date(`${dateStr}T04:30:00`);
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + 1);

  const startTime = startDate.getTime();
  const endTime = endDate.getTime();

  const records = getCheckInRecords();

  const checkInCount = records.filter((r) => {
    const fullDateTime = `${r.date}T${r.time || "00:00:00"}`;
    const recordTime = new Date(fullDateTime).getTime();
    return (
      r.type === "checkin" && recordTime >= startTime && recordTime < endTime
    );
  }).length;

  const checkOutCount = records.filter((r) => {
    const fullDateTime = `${r.date}T${r.time || "00:00:00"}`;
    const recordTime = new Date(fullDateTime).getTime();
    return (
      r.type === "checkout" && recordTime >= startTime && recordTime < endTime
    );
  }).length;

  const toolRecords = getToolRecords();
  const toolsInCount = toolRecords.filter((r) => {
    if (!r.takenAt) return false;
    const takenTime = new Date(r.takenAt).getTime();
    return takenTime >= startTime && takenTime < endTime;
  }).length;

  const toolsOutCount = toolRecords.filter((r) => {
    if (!r.returnedAt) return false;
    const returnTime = new Date(r.returnedAt).getTime();
    return returnTime >= startTime && returnTime < endTime;
  }).length;

  return {
    date: dateStr,
    checkIn: checkInCount,
    checkOut: checkOutCount,
    toolsIn: toolsInCount,
    toolsOut: toolsOutCount,
  };
}


export function getTodayStats(): DailyStats {
  const { date } = getDailyPeriodStart();
  return getStatsByDate(date);
}


export function getLast3DaysStats(): DailyStats[] {
  const { date: todayStr } = getDailyPeriodStart();
  const today = new Date(todayStr);

  const stats: DailyStats[] = [];

  for (let i = 0; i < 3; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const dateStr = `${year}-${month}-${day}`;
    stats.push(getStatsByDate(dateStr));
  }

  return stats.reverse(); 
}


export function getStatsByDaysAgo(daysAgo: number): DailyStats {
  const { date: todayStr } = getDailyPeriodStart();
  const date = new Date(todayStr);
  date.setDate(date.getDate() - daysAgo);
  const dateStr = date.toISOString().slice(0, 10);
  return getStatsByDate(dateStr);
}
