"use client";
import React, { useState, useMemo } from "react";
import { Users, Search } from "lucide-react";
import type { CheckInRecord, VisitorRecord } from "@/lib/firebase-db";
import { getDailyPeriodStart } from "@/lib/statistics";

interface CheckInOutRecordsTableProps {
  checkInRecords: CheckInRecord[];
  visitorRecords?: VisitorRecord[];
}

export function CheckInOutRecordsTable({ checkInRecords, visitorRecords = [] }: CheckInOutRecordsTableProps) {
  const [dashboardSearch, setDashboardSearch] = useState("");

  // Build sessions from check-in records (pair check-ins with check-outs)
  const sessionData = useMemo(() => {
    const sessions: Array<{
      name: string;
      checkInDate: string;
      checkInTime: string;
      checkOutDate?: string;
      checkOutTime?: string;
      dutyNumber?: string;
    }> = [];

    const userSessions = new Map<string, CheckInRecord[]>();
    
    // Group records by user
    checkInRecords.forEach((record) => {
      if (!userSessions.has(record.name)) {
        userSessions.set(record.name, []);
      }
      userSessions.get(record.name)!.push(record);
    });

    // Build sessions for each user
    userSessions.forEach((records, name) => {
      let currentCheckIn: CheckInRecord | null = null;
      
      records.forEach((record) => {
        if (record.type === "checkin") {
          // If there's an existing unclosed check-in, add it as incomplete
          if (currentCheckIn) {
            const checkIn = currentCheckIn as CheckInRecord;
            sessions.push({
              name,
              checkInDate: checkIn.date,
              checkInTime: checkIn.time,
              dutyNumber: checkIn.dutyNumber,
            });
          }
          currentCheckIn = record;
        } else if (record.type === "checkout") {
          if (currentCheckIn) {
            const checkIn = currentCheckIn as CheckInRecord;
            sessions.push({
              name,
              checkInDate: checkIn.date,
              checkInTime: checkIn.time,
              checkOutDate: record.date,
              checkOutTime: record.time,
              dutyNumber: checkIn.dutyNumber,
            });
            currentCheckIn = null;
          }
        }
      });
      
      // Add unclosed session
      if (currentCheckIn) {
        const checkIn = currentCheckIn as CheckInRecord;
        sessions.push({
          name,
          checkInDate: checkIn.date,
          checkInTime: checkIn.time,
          dutyNumber: checkIn.dutyNumber,
        });
      }
    });

    return sessions;
  }, [checkInRecords]);

  // Filter sessions by search term
  const filteredSessions = useMemo(() => {
    const { timestamp: periodStart } = getDailyPeriodStart();
    const rangeStart = periodStart - 2 * 24 * 60 * 60 * 1000;
    const rangeEnd = periodStart + 24 * 60 * 60 * 1000;

    const recentSessions = sessionData.filter((session) => {
      const time = session.checkInTime || "00:00:00";
      const ts = new Date(`${session.checkInDate}T${time}`).getTime();
      return ts >= rangeStart && ts < rangeEnd;
    });

    const sorted = recentSessions.sort((a, b) => {
      const aTime = new Date(`${a.checkOutDate || a.checkInDate}T${a.checkOutTime || a.checkInTime || "00:00:00"}`).getTime();
      const bTime = new Date(`${b.checkOutDate || b.checkInDate}T${b.checkOutTime || b.checkInTime || "00:00:00"}`).getTime();
      return bTime - aTime;
    });

    if (!dashboardSearch) return sorted;
    const search = dashboardSearch.toLowerCase();
    return sorted.filter((session) =>
      session.name.toLowerCase().includes(search)
    );
  }, [sessionData, dashboardSearch]);

  const visitorSessionData = useMemo(() => {
    const sessions: Array<{
      svcNo: string;
      passNumber?: string;
      name: string;
      rank: string;
      trade: string;
      remark: string;
      checkInDate: string;
      checkInTime: string;
      checkOutDate?: string;
      checkOutTime?: string;
    }> = [];

    const grouped = new Map<string, VisitorRecord[]>();

    visitorRecords.forEach((record) => {
      const key = String(record.svcNo);
      if (!grouped.has(key)) {
        grouped.set(key, []);
      }
      grouped.get(key)!.push(record);
    });

    grouped.forEach((records, svcNo) => {
      let currentCheckIn: VisitorRecord | null = null;

      records.forEach((record) => {
        if (record.type === "checkin") {
          if (currentCheckIn) {
            const checkIn = currentCheckIn as VisitorRecord;
            sessions.push({
              svcNo,
              passNumber: checkIn.passNumber,
              name: checkIn.name,
              rank: checkIn.rank,
              trade: checkIn.trade,
              remark: checkIn.remark,
              checkInDate: checkIn.date,
              checkInTime: checkIn.time,
            });
          }
          currentCheckIn = record;
        } else if (record.type === "checkout") {
          if (currentCheckIn) {
            const checkIn = currentCheckIn as VisitorRecord;
            sessions.push({
              svcNo,
              passNumber: checkIn.passNumber,
              name: checkIn.name,
              rank: checkIn.rank,
              trade: checkIn.trade,
              remark: checkIn.remark,
              checkInDate: checkIn.date,
              checkInTime: checkIn.time,
              checkOutDate: record.date,
              checkOutTime: record.time,
            });
            currentCheckIn = null;
          }
        }
      });

      if (currentCheckIn) {
        const checkIn = currentCheckIn as VisitorRecord;
        sessions.push({
          svcNo,
          passNumber: checkIn.passNumber,
          name: checkIn.name,
          rank: checkIn.rank,
          trade: checkIn.trade,
          remark: checkIn.remark,
          checkInDate: checkIn.date,
          checkInTime: checkIn.time,
        });
      }
    });

    return sessions;
  }, [visitorRecords]);

  const filteredVisitorSessions = useMemo(() => {
    const { timestamp: periodStart } = getDailyPeriodStart();
    const rangeStart = periodStart - 2 * 24 * 60 * 60 * 1000;
    const rangeEnd = periodStart + 24 * 60 * 60 * 1000;

    const recentSessions = visitorSessionData.filter((session) => {
      const time = session.checkInTime || "00:00:00";
      const ts = new Date(`${session.checkInDate}T${time}`).getTime();
      return ts >= rangeStart && ts < rangeEnd;
    });

    const sorted = recentSessions.sort((a, b) => {
      const aTime = new Date(`${a.checkOutDate || a.checkInDate}T${a.checkOutTime || a.checkInTime || "00:00:00"}`).getTime();
      const bTime = new Date(`${b.checkOutDate || b.checkInDate}T${b.checkOutTime || b.checkInTime || "00:00:00"}`).getTime();
      return bTime - aTime;
    });

    if (!dashboardSearch) return sorted;
    const search = dashboardSearch.toLowerCase();
    return sorted.filter((session) =>
      session.name.toLowerCase().includes(search) ||
      session.svcNo.toLowerCase().includes(search) ||
      (session.passNumber || "").toLowerCase().includes(search)
    );
  }, [visitorSessionData, dashboardSearch]);

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center">
              <Users className="w-5 h-5 text-white" />
            </div>
            Check-In/Out Records
          </h2>
          <p className="text-gray-600 mt-1">
            Showing records from the last 3 days
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-black w-5 h-5" />
          <input
            type="text"
            placeholder="Search by name..."
            value={dashboardSearch}
            onChange={(e) => setDashboardSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 border placeholder:text-black text-black border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          />
        </div>
      </div>

      {/* Records Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                  Employee
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                  Check-In Time
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                  Check-Out Time
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                  Duty Number
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredSessions.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-12 text-center text-gray-500"
                  >
                    <div className="flex flex-col items-center">
                      <Search className="w-12 h-12 text-gray-300 mb-3" />
                      <p className="text-lg font-medium">
                        {dashboardSearch ? "No matching records found" : "No records available"}
                      </p>
                      <p className="text-sm">
                        {dashboardSearch ? "Try a different search term" : "Records will appear here once employees check in"}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredSessions.map((session, idx) => (
                  <tr
                    key={`${session.name}-${session.checkInDate}-${session.checkInTime}-${idx}`}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center text-white font-semibold text-sm">
                          {session.name.charAt(0)}
                        </div>
                        <div className="ml-3">
                          <p className="text-sm font-semibold text-gray-900">
                            {session.name}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm">
                        <div className="text-gray-900 font-medium">{session.checkInTime}</div>
                        <div className="text-gray-500 text-xs">{session.checkInDate}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm">
                        {session.checkOutTime && session.checkOutDate ? (
                          <>
                            <div className="text-gray-900 font-medium">{session.checkOutTime}</div>
                            <div className="text-gray-500 text-xs">{session.checkOutDate}</div>
                          </>
                        ) : (
                          <span className="inline-flex px-3 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">
                            Still active
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-600">
                        {session.dutyNumber || "-"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Visitor Records Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden mt-8">
        <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-indigo-50 to-blue-50">
          <h3 className="text-lg font-semibold text-gray-900">Visitor Check-In/Out Records</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Visitor</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">SVC No</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Pass No</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Check-In Time</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Check-Out Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredVisitorSessions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                    <div className="flex flex-col items-center">
                      <Search className="w-12 h-12 text-gray-300 mb-3" />
                      <p className="text-lg font-medium">
                        {dashboardSearch ? "No matching visitor records found" : "No visitor records available"}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredVisitorSessions.map((session, idx) => (
                  <tr
                    key={`${session.svcNo}-${session.checkInDate}-${session.checkInTime}-${idx}`}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="text-sm">
                        <div className="text-gray-900 font-medium">{session.rank} {session.name}</div>
                        <div className="text-gray-500 text-xs">{session.trade}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">{session.svcNo}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{session.passNumber || "-"}</td>
                    <td className="px-6 py-4">
                      <div className="text-sm">
                        <div className="text-gray-900 font-medium">{session.checkInTime}</div>
                        <div className="text-gray-500 text-xs">{session.checkInDate}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm">
                        {session.checkOutTime && session.checkOutDate ? (
                          <>
                            <div className="text-gray-900 font-medium">{session.checkOutTime}</div>
                            <div className="text-gray-500 text-xs">{session.checkOutDate}</div>
                          </>
                        ) : (
                          <span className="inline-flex px-3 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">
                            Still active
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
