"use client";
import React, { useEffect, useState } from "react";
import { getToolRecords } from "@/lib/tools";
import type { ToolRecord } from "@/lib/tools";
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
import { Package, Wrench, Search } from "lucide-react";
import { subscribeToToolRecords, type ToolRecordFirebase } from "@/lib/firebase-tools";
import { getDailyPeriodStart } from "@/lib/statistics";
import { ToolLocationGrid } from "@/components/ToolLocationGrid";

interface DailyToolStats {
  date: string;
  issued: number;
  returned: number;
}

/**
 * Get tool statistics for today only from merged records
 */
function getToolStats(localRecords: ToolRecord[], firebaseRecords: ToolRecordFirebase[]): DailyToolStats[] {
  // Merge localStorage and Firebase records
  const mergedRecords = new Map<string, ToolRecord | ToolRecordFirebase>();

  // Add all Firebase records first
  firebaseRecords.forEach((record) => {
    const key = `${record.name}-${record.tool}-${record.takenAt}`;
    mergedRecords.set(key, record);
  });

  // Override with localStorage records (more up-to-date)
  localRecords.forEach((record) => {
    const key = `${record.name}-${record.tool}-${record.takenAt}`;
    mergedRecords.set(key, record);
  });

  const allRecords = Array.from(mergedRecords.values());
  const stats = new Map<string, { issued: number; returned: number }>();

  // Get today only
  const today = new Date();
  const dateStr = today.toISOString().split("T")[0];
  stats.set(dateStr, { issued: 0, returned: 0 });

  // Count tool issues and returns by date
  allRecords.forEach((record) => {
    if (record.takenAt) {
      const takenDate = new Date(record.takenAt).toISOString().split("T")[0];
      if (stats.has(takenDate)) {
        stats.get(takenDate)!.issued++;
      }
    }

    if (record.returnedAt) {
      const returnedDate = new Date(record.returnedAt)
        .toISOString()
        .split("T")[0];
      if (stats.has(returnedDate)) {
        stats.get(returnedDate)!.returned++;
      }
    }
  });

  // Convert to array for chart
  return Array.from(stats.entries())
    .map(([date, counts]) => ({
      date: new Date(date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      issued: counts.issued,
      returned: counts.returned,
    }))
    .sort((a, b) => {
      const dateA = new Date(a.date);
      const dateB = new Date(b.date);
      return dateA.getTime() - dateB.getTime();
    });
}

export function ToolIssueReturnGraph() {
  const [statsData, setStatsData] = useState<DailyToolStats[]>([]);
  const [firebaseToolRecords, setFirebaseToolRecords] = useState<ToolRecordFirebase[]>([]);
  const [localToolRecords, setLocalToolRecords] = useState<ToolRecord[]>([]);

  // Subscribe to Firebase tool records for real-time updates
  useEffect(() => {
    const unsubscribe = subscribeToToolRecords((records) => {
      setFirebaseToolRecords(records);
    });
    return unsubscribe;
  }, []);

  // Also check localStorage for updates
  useEffect(() => {
    const updateLocalRecords = () => {
      setLocalToolRecords(getToolRecords());
    };

    // Initial load
    updateLocalRecords();

    // Listen for custom tool state change events
    window.addEventListener('toolStateChanged', updateLocalRecords);

    // Poll every 2 seconds to catch any updates
    const interval = setInterval(updateLocalRecords, 2000);

    return () => {
      window.removeEventListener('toolStateChanged', updateLocalRecords);
      clearInterval(interval);
    };
  }, []);

  // Update stats whenever records change
  useEffect(() => {
    setStatsData(getToolStats(localToolRecords, firebaseToolRecords));
  }, [localToolRecords, firebaseToolRecords]);

  return (
    <div className="w-full bg-white rounded-2xl shadow-xl border border-gray-200 p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center">
          <Package className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            Tool Activity Trends
          </h2>
          <p className="text-sm text-gray-600">Today&apos;s Activity</p>
        </div>
      </div>

      <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart
            data={statsData}
            margin={{ top: 10, right: 10, left: -20, bottom: 10 }}
            barCategoryGap="15%"
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis
              dataKey="date"
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              allowDecimals={false}
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "black",
                border: "none",
                borderRadius: "8px",
                boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
                fontSize: "12px",
              }}
            />
            <Legend wrapperStyle={{ paddingTop: "10px", fontSize: "12px", color: "#000000" }} />
            <Bar
              dataKey="issued"
              fill="url(#greenGradient)"
              name="Tools Issued"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="returned"
              fill="url(#blueGradient)"
              name="Tools Returned"
              radius={[4, 4, 0, 0]}
            />
            <defs>
              <linearGradient id="greenGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="100%" stopColor="#047857" />
              </linearGradient>
              <linearGradient id="blueGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#1e40af" />
              </linearGradient>
            </defs>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Quick Stats */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="bg-green-50 rounded-lg p-3 border border-green-200">
          <p className="text-xs text-green-600 font-medium ">Today Issued</p>
          <p className="text-2xl font-bold text-green-700">
            {statsData.length > 0
              ? statsData[statsData.length - 1]?.issued || 0
              : 0}
          </p>
        </div>
        <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
          <p className="text-xs text-blue-600 font-medium">Today Returned</p>
          <p className="text-2xl font-bold text-blue-700">
            {statsData.length > 0
              ? statsData[statsData.length - 1]?.returned || 0
              : 0}
          </p>
        </div>
      </div>
    </div>
  );
}

export function ToolActivityTable() {
  const [filteredRecords, setFilteredRecords] = useState<ToolRecordFirebase[]>([]);
  const [query, setQuery] = useState("");
  const [toolRecords, setToolRecords] = useState<ToolRecordFirebase[]>([]);
  const [localRecords, setLocalRecords] = useState<ToolRecord[]>([]);

  // Subscribe to Firebase tool records
  useEffect(() => {
    const unsubscribe = subscribeToToolRecords((records) => {
      setToolRecords(records);
    });
    return unsubscribe;
  }, []);

  // Also check localStorage for updates (sync with main form)
  useEffect(() => {
    const updateLocalRecords = () => {
      setLocalRecords(getToolRecords());
    };

    // Initial load
    updateLocalRecords();

    // Listen for custom tool state change events
    window.addEventListener('toolStateChanged', updateLocalRecords);

    // Poll every 2 seconds to catch any updates
    const interval = setInterval(updateLocalRecords, 2000);

    return () => {
      window.removeEventListener('toolStateChanged', updateLocalRecords);
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    // Merge Firebase and localStorage records, preferring localStorage for more recent updates
    const mergedRecords = new Map<string, ToolRecordFirebase>();

    // Add all Firebase records first
    toolRecords.forEach((record) => {
      const key = `${record.name}-${record.tool}-${record.takenAt}`;
      mergedRecords.set(key, record);
    });

    // Override with localStorage records (more up-to-date)
    localRecords.forEach((record) => {
      const key = `${record.name}-${record.tool}-${record.takenAt}`;
      mergedRecords.set(key, record as ToolRecordFirebase);
    });

    const allRecords = Array.from(mergedRecords.values());

    // Limit to last 3 daily periods (7:30 AM -> next day 7:30 AM)
    const { date: periodDate } = getDailyPeriodStart();
    const periodStart = new Date(`${periodDate}T07:30:00`).getTime();
    const rangeStart = periodStart - 2 * 24 * 60 * 60 * 1000;
    const rangeEnd = periodStart + 24 * 60 * 60 * 1000;

    const filteredByPeriod = allRecords.filter((r) => {
      if (!r.takenAt) return false;
      const t = new Date(r.takenAt).getTime();
      return t >= rangeStart && t < rangeEnd;
    });

    // Group records by category (for tool boxes taken as complete sets)
    const groupedRecords = new Map<string, ToolRecordFirebase>();
    const individualRecords: ToolRecordFirebase[] = [];

    filteredByPeriod.forEach((record) => {
      if (record.category) {
        // This tool was taken as part of a box
        const groupKey = `${record.name}-${record.category}-${new Date(record.takenAt).toISOString().slice(0, 16)}`; // Group by name, category, and time (minute precision)
        
        if (!groupedRecords.has(groupKey)) {
          // Create a consolidated entry for the tool box
          groupedRecords.set(groupKey, {
            name: record.name,
            tool: record.category, // Use category name as the tool name
            takenAt: record.takenAt,
            returnedAt: record.returnedAt,
            category: record.category,
          });
        } else {
          // Update returnedAt if this is a later return time
          const existing = groupedRecords.get(groupKey)!;
          if (record.returnedAt && (!existing.returnedAt || new Date(record.returnedAt) > new Date(existing.returnedAt))) {
            existing.returnedAt = record.returnedAt;
          }
          // If any tool in the box is not returned, mark the whole box as not returned
          if (!record.returnedAt) {
            existing.returnedAt = undefined;
          }
        }
      } else {
        // Individual tool, not part of a box
        individualRecords.push(record);
      }
    });

    // Combine grouped and individual records
    const consolidatedRecords = [...Array.from(groupedRecords.values()), ...individualRecords];

    // Apply search filter (tool name or user name)
    const q = query.trim().toLowerCase();
    const final = q
      ? consolidatedRecords.filter(
          (rec) =>
            rec.tool.toLowerCase().includes(q) ||
            rec.name.toLowerCase().includes(q) ||
            (rec.location && rec.location.toLowerCase().includes(q))
        )
      : consolidatedRecords;

    // Sort by most recent first
    final.sort((a, b) => {
      const aTime = a.takenAt ? new Date(a.takenAt).getTime() : 0;
      const bTime = b.takenAt ? new Date(b.takenAt).getTime() : 0;
      return bTime - aTime;
    });

    setFilteredRecords(final);
  }, [query, toolRecords, localRecords]);

  return (
    <div className="w-full bg-white rounded-2xl shadow-xl border border-gray-200 p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
          <Wrench className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            Tool Activity Log
          </h2>
          <p className="text-sm text-gray-600">Last 3 days of tool transactions</p>
        </div>
      </div>

      {/* Tool Location Grid - show only current daily period records */}
      <div className="mb-8">
        {(() => {
          const { timestamp: todayStart } = getDailyPeriodStart();
          const todayEnd = todayStart + 24 * 60 * 60 * 1000;
          const todayRecords = filteredRecords.filter((r) => {
            if (!r.takenAt) return false;
            const t = new Date(r.takenAt).getTime();
            return t >= todayStart && t < todayEnd;
          });
          return <ToolLocationGrid toolRecords={todayRecords} />;
        })()}
      </div>

      {/* Search Input */}
      <div className="mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-black" />
          <input
            type="text"
            placeholder="Search tool, user name or location..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border text-black placeholder:text-black border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          />
        </div>
      </div>

      {/* Table */}
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <div className="max-h-[600px] overflow-y-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50 sticky top-0 z-10">
              <tr>
                <th className="px-3 py-3 text-left text-xs font-semibold text-gray-700">
                  User
                </th>
                <th className="px-3 py-3 text-left text-xs font-semibold text-gray-700">
                  Tool
                </th>
                <th className="px-3 py-3 text-left text-xs font-semibold text-gray-700">
                  Location
                </th>
                <th className="px-3 py-3 text-left text-xs font-semibold text-gray-700">
                  Issued
                </th>
                <th className="px-3 py-3 text-left text-xs font-semibold text-gray-700">
                  Returned
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-3 py-8 text-center">
                    <Wrench className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                    <p className="text-sm text-gray-500">
                      {query ? "No matching tool activity" : "No tool activity recorded yet"}
                    </p>
                    {!query && (
                      <p className="text-xs text-gray-400">
                        Tools will appear here when taken or returned
                      </p>
                    )}
                  </td>
                </tr>
              ) : (
                filteredRecords.map((record, index) => (
                  <tr
                    key={`${record.name}-${record.tool}-${record.takenAt}-${index}`}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center text-white font-semibold text-xs">
                          {record.name.charAt(0)}
                        </div>
                        <span className="text-sm font-medium text-gray-900 truncate max-w-[100px]">
                          {record.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <div className="space-y-1">
                        {record.category ? (
                          // This is a consolidated tool box entry
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-purple-700">
                              📦 {record.tool}
                            </span>
                          </div>
                        ) : (
                          // Individual tool
                          <span className="text-sm text-gray-700 line-clamp-2">
                            {record.tool}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                        {record.location || "N/A"}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <div className="text-xs text-gray-600">
                        <div className="font-medium">
                          {new Date(record.takenAt).toLocaleDateString()}
                        </div>
                        <div className="text-gray-500">
                          {new Date(record.takenAt).toLocaleTimeString()}
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      {record.returnedAt ? (
                        <div className="text-xs text-gray-600">
                          <div className="font-medium text-green-700">
                            {new Date(record.returnedAt).toLocaleDateString()}
                          </div>
                          <div className="text-green-600">
                            {new Date(record.returnedAt).toLocaleTimeString()}
                          </div>
                        </div>
                      ) : (
                        <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full">
                          Not Returned
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Summary */}
      {filteredRecords.length > 0 && (
        <div className="mt-4 flex items-center justify-between text-xs text-gray-500">
          <span>
            Showing {filteredRecords.length} transaction{filteredRecords.length !== 1 ? 's' : ''}
          </span>
          <span>
            {filteredRecords.filter(r => !r.returnedAt).length} tool{filteredRecords.filter(r => !r.returnedAt).length !== 1 ? 's' : ''} not returned
          </span>
        </div>
      )}
    </div>
  );
}
