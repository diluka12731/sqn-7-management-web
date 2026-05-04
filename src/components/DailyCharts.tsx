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

export function DailyCharts() {
  const todayStats = useTodayStats();

  // Get the actual date string for today's period (not current date)
  const { date: periodDate } = getDailyPeriodStart();

  // Format the date string directly without timezone conversion
  const [year, month, day] = periodDate.split("-");
  const displayDate = `${month}/${day}/${year}`;

  const attendanceData = [
    {
      name: displayDate,
      "Check In": todayStats.checkIn,
      "Check Out": todayStats.checkOut,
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
            Daily Attendance & Tools Trends
          </h2>
          <p className="text-gray-600 mt-1">
            Track daily check-in / check-out and tools in / out patterns
          </p>
        </div>
      </div>

      {/* Charts Container */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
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
                fill="#10b981"
                radius={[8, 8, 0, 0]}
                name="Check In"
              />
              <Bar
                dataKey="Check Out"
                fill="#1e3a8a"
                radius={[8, 8, 0, 0]}
                name="Check Out"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Tools Chart */}
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Tools Issued/Returned Statistics
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={[
                {
                  name: displayDate,
                  Returned: todayStats.toolsIn,
                  Issued: todayStats.toolsOut,
                },
              ]}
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
                dataKey="Issued"
                fill="#10b981"
                radius={[8, 8, 0, 0]}
                name="Tools Issued"
              />
              <Bar
                dataKey="Returned"
                fill="#1e3a8a"
                radius={[8, 8, 0, 0]}
                name="Tools Returned"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export function HistoryCharts() {
  const historyStats = useLast3DaysStats();
  const [selectedDaysAgo, setSelectedDaysAgo] = useState(0);

  if (historyStats.length === 0) return null;

  // historyStats is in chronological order (oldest first)
  // Index 0 = 2 days ago, Index 1 = yesterday, Index 2 = today
  const getDayLabel = (index: number) => {
    if (index === 2) return "Today";
    if (index === 1) return "Yesterday";
    // Format the date string directly (YYYY-MM-DD to MM/DD/YYYY)
    const dateStr = historyStats[index].date;
    const [year, month, day] = dateStr.split("-");
    return `${month}/${day}/${year}`;
  };

  const selectedStats = historyStats[selectedDaysAgo];

  // Format the selected date for display (YYYY-MM-DD to MM/DD/YYYY)
  const selectedDateDisplay = (() => {
    const [year, month, day] = selectedStats.date.split("-");
    return `${month}/${day}/${year}`;
  })();

  const attendanceData = [
    {
      name: selectedDateDisplay,
      "Check In": selectedStats.checkIn,
      "Check Out": selectedStats.checkOut,
    },
  ];

  return (
    <div className="space-y-8 mt-12">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            3-Day History
          </h2>
          <p className="text-gray-600 mt-1">
            View attendance and tool statistics for the past 3 days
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

      {/* History Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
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
                fill="#10b981"
                radius={[8, 8, 0, 0]}
                name="Check In"
              />
              <Bar
                dataKey="Check Out"
                fill="#1e3a8a"
                radius={[8, 8, 0, 0]}
                name="Check Out"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Tools History Chart */}
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Tools Issued/Returned - {getDayLabel(selectedDaysAgo)}
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={[
                {
                  name: selectedDateDisplay,
                  Returned: selectedStats.toolsIn,
                  Issued: selectedStats.toolsOut,
                },
              ]}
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
                dataKey="Issued"
                fill="#10b981"
                radius={[8, 8, 0, 0]}
                name="Tools Issued"
              />
              <Bar
                dataKey="Returned"
                fill="#1e3a8a"
                radius={[8, 8, 0, 0]}
                name="Tools Returned"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
