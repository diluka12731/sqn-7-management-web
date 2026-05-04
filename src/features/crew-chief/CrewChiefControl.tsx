"use client";
import React, { useState, useEffect } from "react";
import { ToolIssueReturnGraph, ToolActivityTable } from "@/features/toolstore/ToolIssueReturnGraph";
import { useCheckInRecords } from "@/lib/realtimeSync";
import { subscribeToToolRecords, type ToolRecordFirebase } from "@/lib/firebase-tools";
import { subscribeToASRSheets, crewChiefForwardSheet, getTodayASRSheets, type ASRSheetFirebase } from "@/lib/firebase-asr";
import {
  Wrench,
  UserCheck,
  Clock,
  LogOut,
  ChevronDown,
  User,
  BarChart3,
  ClipboardCheck,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import LoginModal from "@/components/LoginModal";
import { clearPageSession, getPageSession, clearStaleSessions } from "@/lib/firebase-session";
import { clearSessionBySvcNo } from "@/lib/session";
import {
  subscribeToCorrosionCheckRequests,
  approveCorrosionCheckRequest,
  type CorrosionCheckRequest,
  subscribeToDailyToolCheckRequests,
  approveDailyToolCheckRequest,
  type DailyToolCheckRequest,
} from "@/lib/firebase-approvals";
import { addCorrosionCheck } from "@/lib/firebase-corrosion-check";
import { addDailyToolCheck, subscribeToDailyToolChecks, type DailyToolCheckEntry } from "@/lib/firebase-daily-tool-check";
import Swal from "sweetalert2";
import dynamic from "next/dynamic";
const ASROrgChartDisplay = dynamic(() => import("@/features/production-control/ASROrgChartDisplay"), { ssr: false });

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
        <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl flex items-center justify-center">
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

export default function CrewChiefControl() {
  const checkInRecords = useCheckInRecords();
  const [toolRecords, setToolRecords] = useState<ToolRecordFirebase[]>([]);
  const [asrSheets, setAsrSheets] = useState<ASRSheetFirebase[]>([]);
  const [crewChiefRemarks, setCrewChiefRemarks] = useState("");
  const [forwardingAsr, setForwardingAsr] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [session, setSessionState] = useState<{
    name: string;
    svcNo: string;
  } | null>(null);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [activeTab, setActiveTab] = useState<string>("Home");
  const tabs = ["Home", "Daily Checks"];
  const [selectedCheckType, setSelectedCheckType] = useState<string>("Tool Check");
  const [corrosionCheckRequests, setCorrosionCheckRequests] = useState<CorrosionCheckRequest[]>([]);
  const [dailyToolCheckRequests, setDailyToolCheckRequests] = useState<DailyToolCheckRequest[]>([]);
  const [savedDailyToolChecks, setSavedDailyToolChecks] = useState<DailyToolCheckEntry[]>([]);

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

  // Subscribe to corrosion check requests
  useEffect(() => {
    const unsubscribe = subscribeToCorrosionCheckRequests((requests) => {
      setCorrosionCheckRequests(requests);
    });
    return unsubscribe;
  }, []);

  // Subscribe to daily tool check requests
  useEffect(() => {
    const unsubscribe = subscribeToDailyToolCheckRequests((requests) => {
      setDailyToolCheckRequests(requests);
    });
    return unsubscribe;
  }, []);

  // Subscribe to accepted daily tool check entries
  useEffect(() => {
    const unsubscribe = subscribeToDailyToolChecks((entries) => {
      setSavedDailyToolChecks(entries);
    });
    return unsubscribe;
  }, []);

  // Check login status on mount and validate Firebase session
  useEffect(() => {
    async function validateSession() {
      // First, clear any stale sessions older than 1 hour
      await clearStaleSessions(60 * 60 * 1000);
      
      const currentSession = await getPageSession("crew-chief");
      if (currentSession) {
        setIsLoggedIn(true);
        setSessionState(currentSession);
      } else {
        setIsLoggedIn(false);
        setSessionState(null);
      }
    }
    
    validateSession();
    
    // Periodically check session validity
    const interval = setInterval(validateSession, 30000);
    return () => clearInterval(interval);
  }, []);

  async function handleLoginSuccess() {
    const currentSession = await getPageSession("crew-chief");
    if (currentSession) {
      setIsLoggedIn(true);
      setSessionState(currentSession);
    }
  }

  async function handleLogout() {
    try {
      await clearPageSession("crew-chief");
      
      const verifySession = await getPageSession("crew-chief");
      if (verifySession) {
        console.error("⚠️ Warning: Firebase session still exists after clear attempt");
        await clearPageSession("crew-chief");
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
    return <LoginModal page="crew-chief" onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen crew-chief-background">
      <div className="crew-chief-content">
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
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 font-semibold transition-all duration-200"
                  >
                    <User className="w-4 h-4" />
                    <span className="max-w-[150px] truncate">
                      {session?.name || "Crew Chief"}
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
        <div className="bg-gradient-to-r from-indigo-50 via-white to-purple-50 border-b border-indigo-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="py-3">
              <div className="flex gap-2 overflow-x-auto rounded-2xl bg-indigo-100/70 p-2 shadow-inner">
                {tabs.map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-5 py-2.5 text-sm font-semibold whitespace-nowrap rounded-xl transition-all duration-200 ${
                      activeTab === tab
                        ? "bg-white text-indigo-900 shadow-md border border-indigo-200 ring-2 ring-indigo-300"
                        : "text-indigo-700 hover:text-indigo-900 hover:bg-white/70"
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
                <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-4">
                  Crew Chief Control
                </h1>
                <p className="text-gray-600 text-lg">
                  Monitor tool activity and attendance in real-time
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
                  title="Total Tool Records"
                  value={toolRecords.length}
                  icon={<BarChart3 className="w-6 h-6 text-white" />}
                  gradient="from-purple-500 to-purple-600"
                />

                <RealTimeClock />
              </div>

              {/* Tool Activity Trends Chart */}
              <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 mb-8">
                <ToolIssueReturnGraph />
              </div>

              {/* Tool Activity Log Table */}
              <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8">
                <ToolActivityTable />
              </div>

              {/* Today ASR Crew Details — Workflow */}
              {(() => {
                const todaySheets = getTodayASRSheets(asrSheets);
                const sheet = todaySheets[0];
                const statusConfig: Record<string, { label: string; color: string }> = {
                  pending_crew_chief:    { label: "Awaiting Your Review",              color: "bg-yellow-100 text-yellow-800 border-yellow-300" },
                  pending_duty_engineer: { label: "Forwarded to Duty Engineer",        color: "bg-blue-100 text-blue-800 border-blue-300" },
                  approved:              { label: "Approved by Duty Engineer",          color: "bg-green-100 text-green-800 border-green-300" },
                };
                return (
                  <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 mt-8">
                    <h2 className="text-3xl font-bold text-center text-gray-900 mb-6">
                      ASR AND OTHER DUTY CREW DETAILS ON {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '.')}
                    </h2>

                    {!sheet ? (
                      <div className="text-center py-12">
                        <p className="text-gray-500 text-lg">No ASR sheet submitted yet.</p>
                        <p className="text-gray-400 text-sm mt-2">Production Control will submit it shortly.</p>
                      </div>
                    ) : (
                      <>
                        {/* Status badge */}
                        <div className="flex justify-center mb-6">
                          <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-sm font-semibold ${statusConfig[sheet.status]?.color}`}>
                            {sheet.status === 'pending_crew_chief'    && <span>⏳</span>}
                            {sheet.status === 'pending_duty_engineer' && <span>🔄</span>}
                            {sheet.status === 'approved'              && <span>✅</span>}
                            {statusConfig[sheet.status]?.label}
                          </span>
                        </div>

                        {/* Org Chart (read-only display) */}
                        <div className="overflow-x-auto mb-6">
                          <ASROrgChartDisplay
                            recordsByDuty={new Map(sheet.assignments.map(a => [a.duty, { duty: a.duty, serviceNumber: a.serviceNumber, rank: a.rank, name: a.name }]))}
                          />
                        </div>

                        {/* Crew Chief action area — only when pending */}
                        {sheet.status === "pending_crew_chief" && (
                          <div className="border-t border-gray-200 pt-6 mt-4 space-y-4">
                            <h3 className="text-lg font-bold text-gray-800">Crew Chief Review</h3>
                            <div>
                              <label className="block text-sm font-semibold text-gray-700 mb-1">Remarks (optional)</label>
                              <textarea
                                value={crewChiefRemarks}
                                onChange={e => setCrewChiefRemarks(e.target.value)}
                                placeholder="Enter any remarks before forwarding…"
                                rows={3}
                                className="w-full border border-gray-300 rounded-xl px-4 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
                              />
                            </div>
                            <button
                              disabled={forwardingAsr}
                              onClick={async () => {
                                setForwardingAsr(true);
                                await crewChiefForwardSheet(sheet.id, crewChiefRemarks);
                                setCrewChiefRemarks("");
                                setForwardingAsr(false);
                              }}
                              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-all duration-200 shadow-md"
                            >
                              {forwardingAsr ? "Forwarding…" : "✈ Forward to Duty Engineer"}
                            </button>
                          </div>
                        )}

                        {/* Show existing remarks if already forwarded */}
                        {sheet.status !== "pending_crew_chief" && sheet.crewChiefRemarks && (
                          <div className="border-t border-gray-200 pt-4 mt-4">
                            <div className="bg-yellow-50 border border-yellow-200 rounded-xl px-4 py-3">
                              <span className="font-semibold text-yellow-800 text-sm">Your Remarks: </span>
                              <span className="text-yellow-700 text-sm">{sheet.crewChiefRemarks}</span>
                            </div>
                          </div>
                        )}
                        {sheet.dutyEngineerRemarks && (
                          <div className="mt-3">
                            <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3">
                              <span className="font-semibold text-green-800 text-sm">Duty Engineer Remarks: </span>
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

          {activeTab === "Daily Checks" && (
            <div>
              {/* Header */}
              <div className="text-center mb-8">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-4">
                  Daily Checks
                </h1>
                <p className="text-gray-600 text-lg">
                  Daily inspection and maintenance checks
                </p>
              </div>

              {/* Check Type Dropdown */}
              <div className="mb-8 max-w-md mx-auto">
                <label htmlFor="check-type-select" className="block text-sm font-semibold text-gray-700 mb-2">
                  Select Check Type
                </label>
                <div className="relative">
                  <select
                    id="check-type-select"
                    value={selectedCheckType}
                    onChange={(e) => setSelectedCheckType(e.target.value)}
                    className="w-full px-4 py-3 pr-10 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all appearance-none bg-white text-gray-900 font-medium cursor-pointer"
                  >
                    <option value="Tool Check">Tool Check</option>
                    <option value="Tool corrosion control check">Tool corrosion control check</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                </div>
              </div>

              {/* Daily Checks Content */}
              <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                      <ClipboardCheck className="w-5 h-5 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">
                      {selectedCheckType}
                    </h2>
                  </div>
                </div>

                {selectedCheckType !== "Tool corrosion control check" ? (
                  <div>
                    {/* Pending badge */}
                    {dailyToolCheckRequests.filter(r => r.status === "pending").length > 0 && (
                      <div className="mb-4 flex items-center gap-2">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-700 border border-amber-300">
                          {dailyToolCheckRequests.filter(r => r.status === "pending").length} Pending Approval{dailyToolCheckRequests.filter(r => r.status === "pending").length > 1 ? "s" : ""}
                        </span>
                      </div>
                    )}

                    {dailyToolCheckRequests.length === 0 && savedDailyToolChecks.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-16">
                        <ClipboardCheck className="w-20 h-20 text-indigo-300 mb-4" />
                        <h3 className="text-lg font-bold text-gray-700 mb-1">No Requests Yet</h3>
                        <p className="text-gray-500 text-sm">Daily tool check requests from Tool Store will appear here.</p>
                      </div>
                    ) : (
                      <>
                        {dailyToolCheckRequests.length > 0 && (
                          <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                              <thead>
                                <tr className="bg-gray-50 border-b border-gray-200">
                                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Svc No</th>
                                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Rank</th>
                                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Name</th>
                                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Remark</th>
                                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Submitted By</th>
                                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Date</th>
                                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Status</th>
                                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Actions</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-gray-100">
                                {dailyToolCheckRequests.map((req) => (
                                  <tr key={req.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-4 py-3 font-mono text-gray-800">{req.serviceNumber}</td>
                                    <td className="px-4 py-3 text-gray-700">{req.rank}</td>
                                    <td className="px-4 py-3 font-medium text-gray-900">{req.name}</td>
                                    <td className="px-4 py-3 text-gray-600 max-w-xs truncate" title={req.remark}>{req.remark}</td>
                                    <td className="px-4 py-3 text-gray-600">
                                      <div>{req.requestedBy}</div>
                                      <div className="text-xs text-gray-400 font-mono">{req.requestedBySvcNo}</div>
                                    </td>
                                    <td className="px-4 py-3 text-gray-500 text-xs whitespace-nowrap">
                                      {new Date(req.requestedAt).toLocaleDateString()}<br />
                                      {new Date(req.requestedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                    </td>
                                    <td className="px-4 py-3">
                                      {req.status === "pending" && (
                                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700 border border-amber-200">Pending</span>
                                      )}
                                      {req.status === "approved" && (
                                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 border border-green-200">Accepted</span>
                                      )}
                                    </td>
                                    <td className="px-4 py-3">
                                      {req.status === "pending" && (
                                        <button
                                          onClick={async () => {
                                            const { value: crewChiefRemark } = await Swal.fire({
                                              title: "Accept Tool Check",
                                              input: "textarea",
                                              inputLabel: "Crew Chief Remark",
                                              inputPlaceholder: "Enter your remark...",
                                              showCancelButton: true,
                                              confirmButtonColor: "#16a34a",
                                              cancelButtonColor: "#6b7280",
                                              confirmButtonText: "Accept check",
                                              inputValidator: (v) => !v?.trim() ? "Please enter a remark." : null,
                                            });
                                            if (!crewChiefRemark) return;
                                            try {
                                              await addDailyToolCheck({
                                                name: req.name,
                                                serviceNumber: req.serviceNumber,
                                                rank: req.rank,
                                                remark: req.remark,
                                                crewChiefRemark: crewChiefRemark.trim(),
                                                date: new Date().toISOString(),
                                                createdByName: session?.name || "",
                                                createdBySvcNo: session?.svcNo || "",
                                              });
                                              await approveDailyToolCheckRequest(req.id!, session?.name || "", crewChiefRemark.trim());
                                              Swal.fire({ icon: "success", title: "Check Accepted!", text: `Daily tool check for ${req.name} accepted and recorded.`, toast: true, position: "top-end", showConfirmButton: false, timer: 2500, timerProgressBar: true });
                                            } catch {
                                              Swal.fire({ icon: "error", title: "Failed", text: "Could not accept request. Please try again.", toast: true, position: "top-end", showConfirmButton: false, timer: 3000, timerProgressBar: true });
                                            }
                                          }}
                                          className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold rounded-lg transition-colors"
                                        >
                                          Accept check
                                        </button>
                                      )}
                                      {req.status === "approved" && (
                                        <div>
                                          <span className="text-xs text-gray-400">by {req.approvedBy}</span>
                                          {req.approvalRemark && <div className="text-xs text-green-700 mt-0.5 italic">&ldquo;{req.approvalRemark}&rdquo;</div>}
                                        </div>
                                      )}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}

                        {/* Accepted records */}
                        {savedDailyToolChecks.length > 0 && (
                          <div className="mt-8 border-t border-gray-200 pt-6">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Accepted Daily Tool Checks</h3>
                            <div className="space-y-3">
                              {savedDailyToolChecks.map((check) => (
                                <div key={check.id} className="bg-indigo-50 border border-indigo-200 rounded-xl px-5 py-4">
                                  <div className="flex flex-wrap items-center gap-2 mb-2">
                                    <span className="px-2 py-0.5 bg-indigo-600 text-white text-xs font-semibold rounded-full">{check.serviceNumber}</span>
                                    <span className="font-semibold text-gray-900">{check.rank} {check.name}</span>
                                    <span className="text-xs text-gray-500">{new Date(check.date).toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
                                  </div>
                                  <p className="text-sm text-gray-700"><span className="font-medium">Remark:</span> {check.remark}</p>
                                  {check.crewChiefRemark && <p className="text-sm text-indigo-700 mt-0.5 italic"><span className="font-semibold not-italic">Crew Chief:</span> {check.crewChiefRemark}</p>}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                ) : (
                  <div>
                    {/* Pending badge */}
                    {corrosionCheckRequests.filter(r => r.status === "pending").length > 0 && (
                      <div className="mb-4 flex items-center gap-2">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-700 border border-amber-300">
                          {corrosionCheckRequests.filter(r => r.status === "pending").length} Pending Approval{corrosionCheckRequests.filter(r => r.status === "pending").length > 1 ? "s" : ""}
                        </span>
                      </div>
                    )}

                    {corrosionCheckRequests.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-16">
                        <ClipboardCheck className="w-20 h-20 text-indigo-300 mb-4" />
                        <h3 className="text-lg font-bold text-gray-700 mb-1">No Requests Yet</h3>
                        <p className="text-gray-500 text-sm">Corrosion check requests from Tool Store will appear here.</p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="bg-gray-50 border-b border-gray-200">
                              <th className="text-left px-4 py-3 font-semibold text-gray-600">Svc No</th>
                              <th className="text-left px-4 py-3 font-semibold text-gray-600">Rank</th>
                              <th className="text-left px-4 py-3 font-semibold text-gray-600">Name</th>
                              <th className="text-left px-4 py-3 font-semibold text-gray-600">Category</th>
                              <th className="text-left px-4 py-3 font-semibold text-gray-600">Remark</th>
                              <th className="text-left px-4 py-3 font-semibold text-gray-600">Requested By</th>
                              <th className="text-left px-4 py-3 font-semibold text-gray-600">Date</th>
                              <th className="text-left px-4 py-3 font-semibold text-gray-600">Status</th>
                              <th className="text-left px-4 py-3 font-semibold text-gray-600">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {corrosionCheckRequests.map((req) => (
                              <tr key={req.id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-4 py-3 font-mono text-gray-800">{req.serviceNumber}</td>
                                <td className="px-4 py-3 text-gray-700">{req.rank}</td>
                                <td className="px-4 py-3 font-medium text-gray-900">{req.name}</td>
                                <td className="px-4 py-3 text-gray-700">{req.category}</td>
                                <td className="px-4 py-3 text-gray-600 max-w-xs truncate" title={req.remark}>{req.remark}</td>
                                <td className="px-4 py-3 text-gray-600">
                                  <div>{req.requestedBy}</div>
                                  <div className="text-xs text-gray-400 font-mono">{req.requestedBySvcNo}</div>
                                </td>
                                <td className="px-4 py-3 text-gray-500 text-xs whitespace-nowrap">
                                  {new Date(req.requestedAt).toLocaleDateString()}<br />
                                  {new Date(req.requestedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                </td>
                                <td className="px-4 py-3">
                                  {req.status === "pending" && (
                                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700 border border-amber-200">Pending</span>
                                  )}
                                  {req.status === "approved" && (
                                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 border border-green-200">Approved</span>
                                  )}
                                  {req.status === "rejected" && (
                                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700 border border-red-200" title={req.rejectionReason}>Rejected</span>
                                  )}
                                </td>
                                <td className="px-4 py-3">
                                  {req.status === "pending" && (
                                    <button
                                      onClick={async () => {
                                        const { value: crewChiefRemark } = await Swal.fire({
                                          title: "Accept Corrosion Check",
                                          input: "textarea",
                                          inputLabel: "Crew Chief Remark",
                                          inputPlaceholder: "Enter your remark...",
                                          showCancelButton: true,
                                          confirmButtonColor: "#16a34a",
                                          cancelButtonColor: "#6b7280",
                                          confirmButtonText: "Accept check",
                                          inputValidator: (v) => !v?.trim() ? "Please enter a remark." : null,
                                        });
                                        if (!crewChiefRemark) return;
                                        try {
                                          await addCorrosionCheck({
                                            name: req.name,
                                            serviceNumber: req.serviceNumber,
                                            rank: req.rank,
                                            category: req.category,
                                            remark: req.remark,
                                            crewChiefRemark: crewChiefRemark.trim(),
                                            date: new Date().toISOString(),
                                            createdByName: session?.name || "",
                                            createdBySvcNo: session?.svcNo || "",
                                          });
                                          await approveCorrosionCheckRequest(req.id!, session?.name || "", crewChiefRemark.trim());
                                          Swal.fire({ icon: "success", title: "Check Accepted!", text: `Corrosion check for ${req.name} accepted and recorded.`, toast: true, position: "top-end", showConfirmButton: false, timer: 2500, timerProgressBar: true });
                                        } catch {
                                          Swal.fire({ icon: "error", title: "Failed", text: "Could not accept request. Please try again.", toast: true, position: "top-end", showConfirmButton: false, timer: 3000, timerProgressBar: true });
                                        }
                                      }}
                                      className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold rounded-lg transition-colors"
                                    >
                                      Accept check
                                    </button>
                                  )}
                                  {req.status === "approved" && (
                                    <div>
                                      <span className="text-xs text-gray-400">by {req.approvedBy}</span>
                                      {req.approvalRemark && <div className="text-xs text-green-700 mt-0.5 italic">&ldquo;{req.approvalRemark}&rdquo;</div>}
                                    </div>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
