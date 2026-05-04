"use client";
import React, { useMemo } from "react";
import { useCheckInRecords } from "@/lib/realtimeSync";
import { CheckInOutRecordsTable } from "@/features/checkin/CheckInOutRecordsTable";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

export function CheckInOutGraph() {
  const checkInRecords = useCheckInRecords();

  // Calculate daily statistics from real-time Firebase data
  const dailyData = useMemo(() => {
    const dailyStats = new Map<string, { checkIn: number; checkOut: number }>();

    checkInRecords.forEach((record) => {
      const date = record.date;
      if (!dailyStats.has(date)) {
        dailyStats.set(date, { checkIn: 0, checkOut: 0 });
      }
      const stats = dailyStats.get(date)!;
      if (record.type === "checkin") {
        stats.checkIn++;
      } else if (record.type === "checkout") {
        stats.checkOut++;
      }
    });

    // Convert to array and filter to today only
    const today = new Date().toISOString().slice(0, 10);
    return Array.from(dailyStats.entries())
      .map(([date, stats]) => ({
        date,
        checkIn: stats.checkIn,
        checkOut: stats.checkOut,
      }))
      .filter((entry) => entry.date === today);
  }, [checkInRecords]);

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
              <svg
                className="w-5 h-5 text-white"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 3v18h18"
                />
              </svg>
            </div>
            Daily Attendance
          </h2>
          <p className="text-gray-600 mt-1">
            Track daily check-in / check-out and tools in / out patterns
          </p>
        </div>
      </div>

      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6">
        <ResponsiveContainer width="100%" height={350}>
          <BarChart
            data={dailyData}
            margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
            barCategoryGap="20%"
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis
              dataKey="date"
              stroke="#64748b"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              allowDecimals={false}
              stroke="#64748b"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "black",
                border: "none",
                borderRadius: "8px",
                boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
              }}
            />
            <Legend wrapperStyle={{ paddingTop: "20px", color: "#000000" }} />
            <Bar
              dataKey="checkIn"
              fill="url(#blueGradient)"
              name="Check In"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="checkOut"
              fill="url(#greenGradient)"
              name="Check Out"
              radius={[4, 4, 0, 0]}
            />
            <defs>
              <linearGradient id="blueGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#1e40af" />
              </linearGradient>
              <linearGradient id="greenGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="100%" stopColor="#047857" />
              </linearGradient>
            </defs>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function CheckInOutTable() {
  const checkInRecords = useCheckInRecords();

  return (
    <CheckInOutRecordsTable checkInRecords={checkInRecords} />
  );
}
