"use client";
import React, { useState, useEffect } from "react";
import { CheckInOutTable } from "@/features/admin/CheckInOutGraph";
import { DailyCharts, HistoryCharts } from "@/components/DailyCharts";
import DutyDistributionChart from "@/components/DutyDistributionChart";
import { useCheckInRecords, useVisitorRecords } from "@/lib/realtimeSync";
import { subscribeToToolRecords, type ToolRecordFirebase } from "@/lib/firebase-tools";
import { subscribeToASRSheets, dutyEngineerApproveSheet, getTodayASRSheets, type ASRSheetFirebase } from "@/lib/firebase-asr";
import dynamic from "next/dynamic";
const ASROrgChartDisplay = dynamic(() => import("@/features/production-control/ASROrgChartDisplay"), { ssr: false });
const ASRCrewDetailsTable = dynamic(() => import("@/components/ASRCrewDetailsTable"), { ssr: false });
import { subscribeToPersonnel, type PersonnelData } from "@/lib/firebase-personnel";
import { ToolActivityTable } from "@/features/toolstore/ToolIssueReturnGraph";
import { ToolApprovalRequests } from "@/features/admin/ToolApprovalRequests";
import {
  BarChart3,
  UserCheck,
  Wrench,
  Clock,
  LogOut,
  ChevronDown,
  User,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import LoginModal from "@/components/LoginModal";
import { getSessionForPage, clearSessionBySvcNo } from "@/lib/session";
import { clearPageSession, getPageSession, clearStaleSessions, subscribeToAllSessions, type SessionData } from "@/lib/firebase-session";
import { getDailyPeriodStart } from "@/lib/statistics";

interface StatsCardProps {
  title: string;
  value: number;
  icon: React.ReactNode;
  gradient: string;
}

function StatsCard({ title, value, icon, gradient }: StatsCardProps) {
  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 transform hover:scale-105 transition-all duration-200">
      <div className="flex items-center">
        <div
          className={`w-12 h-12 bg-gradient-to-br ${gradient} rounded-xl flex items-center justify-center`}
        >
          {icon}
        </div>
        <div className="ml-4">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
      </div>
    </div>
  );
}

function RealTimeClock() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
      <div className="flex items-center">
        <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center">
          <Clock className="w-6 h-6 text-white" />
        </div>
        <div className="ml-4">
          <p className="text-sm font-medium text-gray-600">Current Time</p>
          <p className="text-2xl font-bold text-gray-900 font-mono">
            {time.toLocaleTimeString()}
          </p>
          <p className="text-xs text-gray-500">{time.toLocaleDateString()}</p>
        </div>
      </div>
    </div>
  );
}

function ActiveSessionsDisplay({ sessions, personnelData }: { sessions: Record<string, SessionData | null>, personnelData: PersonnelData }) {
  const getUserRank = (svcNo: string): string => {
    for (const category in personnelData) {
      const categoryPersonnel = personnelData[category];
      const personnelList: Array<{ svcNo?: string; rank?: string }> = Array.isArray(categoryPersonnel)
        ? categoryPersonnel
        : categoryPersonnel && typeof categoryPersonnel === "object"
          ? Object.values(categoryPersonnel)
          : [];
      const person = personnelList.find((p) => p?.svcNo === svcNo);
      if (person?.rank) return person.rank;
    }
    return "";
  };

  const getUserPhoto = (svcNo: string): string | null => {
    for (const category in personnelData) {
      const categoryPersonnel = personnelData[category];
      const personnelList: Array<{ svcNo?: string; photoUrl?: string }> = Array.isArray(categoryPersonnel)
        ? categoryPersonnel
        : categoryPersonnel && typeof categoryPersonnel === "object"
          ? Object.values(categoryPersonnel)
          : [];

      const person = personnelList.find((p) => p?.svcNo === svcNo);
      if (person?.photoUrl) {
        return person.photoUrl;
      }
    }
    return null;
  };

  const sessionList = Object.values(sessions)
    .filter((data) => data !== null)
    .map((data) => data!);

  if (sessionList.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 mb-8">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Active Sessions</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sessionList.map(({ page, name, svcNo, timestamp }) => (
          <div
            key={page}
            className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-4 border border-green-200"
          >
            <div className="flex items-center gap-3 mb-2">
              {(() => {
                const photoUrl = getUserPhoto(svcNo);
                if (photoUrl) {
                  return (
                    <div className="w-16 h-16 rounded-lg overflow-hidden shadow-lg border-2 border-green-400">
                      <img
                        src={photoUrl}
                        alt={name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  );
                }
                return (
                  <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center text-white font-bold text-2xl shadow-lg">
                    {name.charAt(0).toUpperCase()}
                  </div>
                );
              })()}
              <div className="flex-1">
                <p className="text-sm text-gray-400 font-mono">{svcNo}</p>
                <p className="text-sm text-blue-600 font-semibold">{getUserRank(svcNo)}</p>
                <p className="font-semibold text-gray-900 text-base">{name}</p>
              </div>
            </div>
            <div className="text-sm text-gray-500 mt-2">
              <p className="capitalize">Page: {page.replace("-", " ")}</p>
              <p>Active since: {new Date(timestamp).toLocaleTimeString()}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DutyEngineerDashboard() {
  // Authentication state
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [session, setSessionState] = useState<{
    name: string;
    svcNo: string;
  } | null>(null);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  // Real-time data from Firebase
  const checkInRecords = useCheckInRecords();
  const visitorRecords = useVisitorRecords();
  const [toolRecords, setToolRecords] = useState<ToolRecordFirebase[]>([]);
  const [asrSheets, setAsrSheets] = useState<ASRSheetFirebase[]>([]);
  const [dutyEngineerRemarks, setDutyEngineerRemarks] = useState("");
  const [approvingAsr, setApprovingAsr] = useState(false);
  const [editingSheet, setEditingSheet] = useState<ASRSheetFirebase | undefined>(undefined);
  const [showEditModal, setShowEditModal] = useState(false);
  const [personnelData, setPersonnelData] = useState<PersonnelData>({});
  
  // Active sessions state
  const [activeSessions, setActiveSessions] = useState<Record<string, SessionData | null>>({});
  
  // Tab navigation state
  const [activeTab, setActiveTab] = useState<string>("Home");
  const tabs = ["Home", "Authority Request", "ASR Details"];

  const todayVisitorRecords = React.useMemo(() => {
    const { date: today } = getDailyPeriodStart();
    return [...visitorRecords]
      .filter((record) => record.date === today)
      .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  }, [visitorRecords]);

  const activeVisitorsCount = React.useMemo(() => {
    const latestBySvcNo = new Map<string, typeof visitorRecords[number]>();
    [...visitorRecords]
      .sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0))
      .forEach((record) => latestBySvcNo.set(record.svcNo, record));
    return Array.from(latestBySvcNo.values()).filter((r) => r.type === "checkin").length;
  }, [visitorRecords]);

  // Check login status on mount (no auto logout)
  useEffect(() => {
    async function validateSession() {
      try {
        // Check localStorage session
        const userSession = getSessionForPage("duty-engineer");
        
        if (userSession) {
          setIsLoggedIn(true);
          setSessionState({ name: userSession.name, svcNo: userSession.svcNo });
        } else {
          setIsLoggedIn(false);
          setSessionState(null);
        }
      } catch (error) {
        console.error("❌ Error validating session:", error);
        // On error, clear everything and show login
        setIsLoggedIn(false);
        setSessionState(null);
      }
    }

    validateSession();
  }, []);

  // Subscribe to all active sessions
  useEffect(() => {
    const unsubscribe = subscribeToAllSessions((sessions) => {
      setActiveSessions(sessions);
    });
    return unsubscribe;
  }, []);

  // Subscribe to Firebase tool records
  useEffect(() => {
    const unsubscribe = subscribeToToolRecords((records) => {
      setToolRecords(records);
    });
    return unsubscribe;
  }, []);

  // Subscribe to Firebase ASR sheets
  useEffect(() => {
    const unsubscribe = subscribeToASRSheets((sheets) => {
      setAsrSheets(sheets);
    });
    return unsubscribe;
  }, []);

  // Subscribe to personnel data
  useEffect(() => {
    const unsubscribe = subscribeToPersonnel((data) => {
      setPersonnelData(data);
    });
    return unsubscribe;
  }, []);

  async function handleLoginSuccess() {
    const userSession = await getPageSession("duty-engineer");
    if (userSession) {
      setIsLoggedIn(true);
      setSessionState(userSession);
    }
  }

  async function handleLogout() {
    try {
      await clearPageSession("duty-engineer");
      
      const verifySession = await getPageSession("duty-engineer");
      if (verifySession) {
        console.error("⚠️ Warning: Firebase session still exists after clear attempt");
        await clearPageSession("duty-engineer");
      }
      
      if (session?.svcNo) {
        clearSessionBySvcNo(session.svcNo);
      }
      
      setIsLoggedIn(false);
      setSessionState(null);
    } catch (error) {
      console.error("❌ Error during logout:", error);
    }
  }

  // Show login modal if not logged in
  if (!isLoggedIn) {
    return <LoginModal page="duty-engineer" onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen duty-engineer-background">
      <div className="duty-engineer-content">
        {/* Modern Navigation */}
        <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-200 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center space-x-2">
                <Image
                  src="/logo.jpeg"
                  alt="Logo"
                  height={500}
                  width={500}
                  className="w-8 h-8 rounded-lg object-cover"
                />
                <Link
                  href="/"
                  className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent"
                >
                  ATM
                </Link>
              </div>

              <div className="flex items-center space-x-1">
                <div className="relative user-dropdown-container">
                  <button
                    onClick={() => setShowUserDropdown(!showUserDropdown)}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-orange-50 text-orange-600 hover:bg-orange-100 font-semibold transition-all duration-200"
                  >
                    <User className="w-4 h-4" />
                    <span className="max-w-[150px] truncate">
                      {session?.name || "Duty Engineer"}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        showUserDropdown ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {/* User Dropdown Menu */}
                  {showUserDropdown && (
                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-50 animate-slideDown">
                      <div className="px-4 py-3 border-b border-gray-100">
                        <p className="text-sm font-semibold text-gray-900">
                          {session?.name}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Service No: {session?.svcNo}
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          setShowUserDropdown(false);
                          handleLogout();
                        }}
                        className="w-full flex items-center gap-2 px-4 py-2 text-left text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        <span className="font-medium">Logout</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </nav>
        {/* Tab Navigation */}
        <div className="bg-gradient-to-r from-amber-50 via-white to-orange-50 border-b border-amber-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="py-3">
              <div className="flex gap-2 overflow-x-auto rounded-2xl bg-amber-100/70 p-2 shadow-inner">
                {tabs.map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-5 py-2.5 text-sm font-semibold whitespace-nowrap rounded-xl transition-all duration-200 ${
                      activeTab === tab
                        ? "bg-white text-amber-900 shadow-md border border-amber-200 ring-2 ring-amber-300"
                        : "text-amber-700 hover:text-amber-900 hover:bg-white/70"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {activeTab === "Home" && (
            <div>
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent mb-4">
              Duty Engineer Dashboard
            </h1>
            <p className="text-gray-600 text-lg">
              Monitor attendance patterns and tool usage across your workforce
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatsCard
              title="Active Sessions"
              value={(() => {
                const activeSessions =
                  checkInRecords.filter((r) => r.type === "checkin").length -
                  checkInRecords.filter((r) => r.type === "checkout").length;
                return Math.max(0, activeSessions);
              })()}
              icon={<UserCheck className="w-6 h-6 text-white" />}
              gradient="from-blue-500 to-blue-600"
            />

            <StatsCard
              title="Tools In Use"
              value={toolRecords.filter((r) => r.takenAt && !r.returnedAt).length}
              icon={<Wrench className="w-6 h-6 text-white" />}
              gradient="from-green-500 to-green-600"
            />

            <StatsCard
              title="Total Records"
              value={checkInRecords.length}
              icon={<BarChart3 className="w-6 h-6 text-white" />}
              gradient="from-purple-500 to-purple-600"
            />

            <RealTimeClock />
          </div>
           <div className="mb-8">
            <DutyDistributionChart />
          </div>

          {/* Active Sessions Section */}
          <ActiveSessionsDisplay sessions={activeSessions} personnelData={personnelData} />

          {/* Charts Section */}
          <div className="space-y-8 mb-8">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8">
              <DailyCharts />
            </div>
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8">
              <HistoryCharts />
            </div>
          </div>

          {/* Duty Distribution Chart */}
         
           {/* Visitor Records Section */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Visitor Records</h2>
              <div className="text-sm text-gray-500">
                Today: {todayVisitorRecords.length} | Active: {activeVisitorsCount}
              </div>
            </div>

            {todayVisitorRecords.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No visitor records for today.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b">
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Time</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Type</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Name</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">SVC No</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Rank</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Trade</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Remark</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {todayVisitorRecords.map((record) => (
                      <tr key={record.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm text-gray-700">
                          {record.time || "-"}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            record.type === "checkin"
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-700"
                          }`}>
                            {record.type}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{record.name}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{record.svcNo}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{record.rank}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{record.trade}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{record.remark}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Tool Activity Section */}
          <div className="mb-8">
            <ToolActivityTable />
          </div>

          {/* Table Section */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 mb-8 transform hover:shadow-xl transition-all duration-300">
            <CheckInOutTable />
          </div>

         
            </div>
          )}

          {activeTab === "Authority Request" && (
            <div>
              {/* Header */}
              <div className="text-center mb-8">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent mb-4">
                  Authority Request
                </h1>
                <p className="text-gray-600 text-lg">
                  Manage tool access authority requests and approvals
                </p>
              </div>
              
              {/* Tool Approval Requests - Filtered for Duty Engineer */}
              <ToolApprovalRequests filterByApprover="Duty Engineer" />
            </div>
          )}

          {activeTab === "ASR Details" && (
            <div>
              {/* Header */}
              <div className="text-center mb-8">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent mb-4">
                  ASR Details
                </h1>
                <p className="text-gray-600 text-lg">Review, edit and approve the ASR crew sheet</p>
              </div>

              {/* Edit modal */}
              <ASRCrewDetailsTable
                isOpen={showEditModal}
                onClose={() => { setShowEditModal(false); setEditingSheet(undefined); }}
                editSheet={editingSheet}
              />

              {/* Today ASR Sheet — Duty Engineer workflow */}
              {(() => {
                const todaySheets = getTodayASRSheets(asrSheets);
                const sheet = todaySheets[0];
                const statusConfig: Record<string, { label: string; color: string }> = {
                  pending_crew_chief:    { label: "Awaiting Crew Chief Review",          color: "bg-yellow-100 text-yellow-800 border-yellow-300" },
                  pending_duty_engineer: { label: "Awaiting Your Approval",              color: "bg-blue-100 text-blue-800 border-blue-300" },
                  approved:              { label: "Approved",                             color: "bg-green-100 text-green-800 border-green-300" },
                };
                return (
                  <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8">
                    <h2 className="text-3xl font-bold text-center text-gray-900 mb-6">
                      ASR AND OTHER DUTY CREW DETAILS ON {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '.')}
                    </h2>

                    {!sheet ? (
                      <div className="text-center py-12">
                        <p className="text-gray-500 text-lg">No ASR sheet submitted yet.</p>
                      </div>
                    ) : (
                      <>
                        {/* Status badge + Edit button */}
                        <div className="flex items-center justify-between mb-6">
                          <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-sm font-semibold ${statusConfig[sheet.status]?.color}`}>
                            {sheet.status === 'pending_crew_chief'    && <span>⏳</span>}
                            {sheet.status === 'pending_duty_engineer' && <span>🔄</span>}
                            {sheet.status === 'approved'              && <span>✅</span>}
                            {statusConfig[sheet.status]?.label}
                          </span>
                          {sheet.status !== "approved" && (
                            <button
                              onClick={() => { setEditingSheet(sheet); setShowEditModal(true); }}
                              className="flex items-center gap-2 bg-gray-700 hover:bg-gray-900 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
                            >
                              ✏️ Edit Assignments
                            </button>
                          )}
                        </div>

                        {/* Crew Chief remarks if present */}
                        

                        {/* Org chart */}
                        <div className="overflow-x-auto mb-6">
                          <ASROrgChartDisplay
                            recordsByDuty={new Map(sheet.assignments.map(a => [a.duty, { duty: a.duty, serviceNumber: a.serviceNumber, rank: a.rank, name: a.name }]))}
                          />
                        </div>
                        {sheet.crewChiefRemarks && (
                          <div className="bg-yellow-50 border border-yellow-200 rounded-xl px-4 py-3 mb-4">
                            <span className="font-semibold text-yellow-800 text-sm">Crew Chief Remarks: </span>
                            <span className="text-yellow-700 text-sm">{sheet.crewChiefRemarks}</span>
                          </div>
                        )}

                        {/* Duty Engineer action — only when pending approval */}
                        {sheet.status === "pending_duty_engineer" && (
                          <div className="pt-6space-y-4">
                            <h3 className="text-lg font-bold text-gray-800">Duty Engineer Approval</h3>
                            <div>
                              <label className="block text-sm font-semibold text-gray-700 mb-1">Remarks (optional)</label>
                              <textarea
                                value={dutyEngineerRemarks}
                                onChange={e => setDutyEngineerRemarks(e.target.value)}
                                placeholder="Enter any remarks before approving…"
                                rows={3}
                                className="w-full border border-gray-300 rounded-xl px-4 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-400 resize-none"
                              />
                            </div>
                            <button
                              disabled={approvingAsr}
                              onClick={async () => {
                                setApprovingAsr(true);
                                await dutyEngineerApproveSheet(sheet.id, dutyEngineerRemarks);
                                setDutyEngineerRemarks("");
                                setApprovingAsr(false);
                              }}
                              className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-all duration-200 shadow-md"
                            >
                              {approvingAsr ? "Approving…" : "✅ Approve ASR Sheet"}
                            </button>
                          </div>
                        )}

                        {/* Show DE remarks if already approved */}
                        {sheet.status === "approved" && sheet.dutyEngineerRemarks && (
                          <div className="border-t border-gray-200 pt-4 mt-4">
                            <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3">
                              <span className="font-semibold text-green-800 text-sm">Your Remarks: </span>
                              <span className="text-green-700 text-sm">{sheet.dutyEngineerRemarks}</span>
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      </div>

      <style jsx global>{`
        .duty-engineer-background {
          background: linear-gradient(
            135deg,
            #fff5f0 0%,
            #ffe8dc 25%,
            #fff 50%,
            #ffe8dc 75%,
            #fff5f0 100%
          );
          background-size: 400% 400%;
          animation: gradientShift 20s ease infinite;
        }

        .duty-engineer-content {
          min-height: 100vh;
        }

        @keyframes gradientShift {
          0%,
          100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }

        .user-dropdown-container {
          position: relative;
        }

        .animate-slideDown {
          animation: slideDown 0.2s ease-out;
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
