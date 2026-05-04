"use client";
import React, { useState } from "react";
import { getDailyPeriodStart } from "@/lib/statistics";
import { useTodayStats, useLast3DaysStats } from "@/lib/useAttendanceData";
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
import { Calendar, TrendingUp } from "lucide-react";

export function CommandDailyAttendance() {
  const todayStats = useTodayStats();

  // Get the actual date string for today's period (not current date)
  const { date: periodDate } = getDailyPeriodStart();

  // Safely format the date string
  if (!periodDate || typeof periodDate !== 'string') {
    return null;
  }

  const parts = periodDate.split("-");
  if (parts.length !== 3) {
    return null;
  }

  const [year, month, day] = parts;
  const displayDate = `${month}/${day}/${year}`;

  const attendanceData = [
    {
      name: displayDate,
      "Check In": todayStats?.checkIn ?? 0,
      "Check Out": todayStats?.checkOut ?? 0,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            Daily Attendance
          </h2>
          <p className="text-gray-600 mt-1">
            Track daily check-in / check-out patterns
          </p>
        </div>
      </div>

      {/* Attendance Chart */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 shadow-lg">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Attendance Statistics
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart
            data={attendanceData}
            margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis
              dataKey="name"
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
                backgroundColor: "white",
                border: "1px solid #e2e8f0",
                borderRadius: "8px",
                boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
              }}
            />
            <Legend wrapperStyle={{ paddingTop: "20px" }} />
            <Bar
              dataKey="Check In"
              fill="#1e3a8a"
              radius={[8, 8, 0, 0]}
              name="Check In"
            />
            <Bar
              dataKey="Check Out"
              fill="#10b981"
              radius={[8, 8, 0, 0]}
              name="Check Out"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function CommandAttendanceHistory() {
  const historyStats = useLast3DaysStats();
  const [selectedDaysAgo, setSelectedDaysAgo] = useState(0);

  if (!historyStats || historyStats.length === 0) return null;

  // historyStats is in chronological order (oldest first)
  // Index 0 = 2 days ago, Index 1 = yesterday, Index 2 = today
  const getDayLabel = (index: number) => {
    if (index === 2) return "Today";
    if (index === 1) return "Yesterday";
    // Format the date string directly (YYYY-MM-DD to MM/DD/YYYY)
    const dateStr = historyStats[index]?.date;
    if (!dateStr || typeof dateStr !== 'string') return "Unknown";
    const parts = dateStr.split("-");
    if (parts.length !== 3) return "Unknown";
    const [year, month, day] = parts;
    return `${month}/${day}/${year}`;
  };

  const selectedStats = historyStats[selectedDaysAgo];
  
  if (!selectedStats || !selectedStats.date) return null;

  // Format the selected date for display (YYYY-MM-DD to MM/DD/YYYY)
  const selectedDateDisplay = (() => {
    const parts = selectedStats.date.split("-");
    if (parts.length !== 3) return selectedStats.date;
    const [year, month, day] = parts;
    return `${month}/${day}/${year}`;
  })();

  const attendanceData = [
    {
      name: selectedDateDisplay,
      "Check In": selectedStats.checkIn ?? 0,
      "Check Out": selectedStats.checkOut ?? 0,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            3-Day Attendance History
          </h2>
          <p className="text-gray-600 mt-1">
            View attendance statistics for the past 3 days
          </p>
        </div>
      </div>

      {/* Day Selection Tabs */}
      <div className="flex gap-3 flex-wrap">
        {historyStats.map((stat, index) => (
          <button
            key={index}
            onClick={() => setSelectedDaysAgo(index)}
            className={`px-6 py-2 rounded-lg font-semibold transition-all duration-200 ${
              selectedDaysAgo === index
                ? "bg-gradient-to-r from-purple-600 to-purple-700 text-white shadow-lg"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {getDayLabel(index)}
          </button>
        ))}
      </div>

      {/* Attendance History Chart */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 shadow-lg">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Attendance - {getDayLabel(selectedDaysAgo)}
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart
            data={attendanceData}
            margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis
              dataKey="name"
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
                backgroundColor: "white",
                border: "1px solid #e2e8f0",
                borderRadius: "8px",
                boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
              }}
            />
            <Legend wrapperStyle={{ paddingTop: "20px" }} />
            <Bar
              dataKey="Check In"
              fill="#1e3a8a"
              radius={[8, 8, 0, 0]}
              name="Check In"
            />
            <Bar
              dataKey="Check Out"
              fill="#10b981"
              radius={[8, 8, 0, 0]}
              name="Check Out"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
