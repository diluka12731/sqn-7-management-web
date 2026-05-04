import { useEffect, useState } from "react";
import { getDailyPeriodStart } from "./statistics";
import type { DailyStats } from "./statistics";
import { subscribeToDailyStats, type DailyStatsRecord } from "./firebase-daily-stats";

function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}


export function useTodayStats() {
  const [stats, setStats] = useState<DailyStats>({
    date: getDailyPeriodStart().date,
    checkIn: 0,
    checkOut: 0,
    toolsIn: 0,
    toolsOut: 0,
  });

  useEffect(() => {
    const unsubscribe = subscribeToDailyStats((records) => {
      const { date: periodDate } = getDailyPeriodStart();
      const current = records[periodDate];

      setStats({
        date: periodDate,
        checkIn: current?.checkIn ?? 0,
        checkOut: current?.checkOut ?? 0,
        toolsIn: current?.toolsIn ?? 0,
        toolsOut: current?.toolsOut ?? 0,
      });
    });

    return unsubscribe;
  }, []);

  return stats;
}

export function useLast3DaysStats() {
  const [stats, setStats] = useState<DailyStats[]>([]);

  useEffect(() => {
    const unsubscribe = subscribeToDailyStats((records) => {
      const results: DailyStats[] = [];
      const { date: todayPeriod } = getDailyPeriodStart();
      const baseDate = new Date(`${todayPeriod}T00:00:00`);

      for (let i = 2; i >= 0; i--) {
        const periodDate = new Date(baseDate);
        periodDate.setDate(periodDate.getDate() - i);
        const dateStr = formatLocalDate(periodDate);
        const current = records[dateStr];

        results.push({
          date: dateStr,
          checkIn: current?.checkIn ?? 0,
          checkOut: current?.checkOut ?? 0,
          toolsIn: current?.toolsIn ?? 0,
          toolsOut: current?.toolsOut ?? 0,
        });
      }

      setStats(results);
    });

    return unsubscribe;
  }, []);

  return stats;
}
