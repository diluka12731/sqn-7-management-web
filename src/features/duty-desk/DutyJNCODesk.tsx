"use client";
import React, { useState, useEffect } from "react";
import { ToolIssueReturnGraph, ToolActivityTable } from "@/features/toolstore/ToolIssueReturnGraph";
import { useCheckInRecords } from "@/lib/realtimeSync";
import { subscribeToToolRecords, type ToolRecordFirebase } from "@/lib/firebase-tools";
import { subscribeToASRSheets, getTodayASRSheets, type ASRSheetFirebase } from "@/lib/firebase-asr";
import dynamic from "next/dynamic";
const ASROrgChartDisplay = dynamic(() => import("@/features/production-control/ASROrgChartDisplay"), { ssr: false });
import {
  Wrench,
  UserCheck,
  Clock,
  LogOut,
  ChevronDown,
  User,
  BarChart3,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import LoginModal from "@/components/LoginModal";
import { clearPageSession, getPageSession, clearStaleSessions } from "@/lib/firebase-session";
import { clearSessionBySvcNo } from "@/lib/session";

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

export default function DutyJNCODesk() {
  const checkInRecords = useCheckInRecords();
  const [toolRecords, setToolRecords] = useState<ToolRecordFirebase[]>([]);
  const [asrSheets, setAsrSheets] = useState<ASRSheetFirebase[]>([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [session, setSessionState] = useState<{
    name: string;
    svcNo: string;
  } | null>(null);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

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

  // Check login status on mount and validate Firebase session
  useEffect(() => {
    async function validateSession() {
      // First, clear any stale sessions older than 1 hour
      await clearStaleSessions(60 * 60 * 1000);
      
      const currentSession = await getPageSession("duty-desk");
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
    const currentSession = await getPageSession("duty-desk");
    if (currentSession) {
      setIsLoggedIn(true);
      setSessionState(currentSession);
    }
  }

  async function handleLogout() {
    try {
      await clearPageSession("duty-desk");
      
      const verifySession = await getPageSession("duty-desk");
      if (verifySession) {
        console.error("⚠️ Warning: Firebase session still exists after clear attempt");
        await clearPageSession("duty-desk");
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
    return <LoginModal page="duty-desk" onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen duty-desk-background">
      <div className="duty-desk-content">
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
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 font-semibold transition-all duration-200"
                  >
                    <User className="w-4 h-4" />
                    <span className="max-w-[150px] truncate">
                      {session?.name || "Duty JNCO"}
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

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-4">
              Duty JNCO Desk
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

          {/* Today ASR Crew Details */}
          {(() => {
            const sheet = getTodayASRSheets(asrSheets)[0];
            const statusConfig: Record<string, { label: string; color: string }> = {
              pending_crew_chief:    { label: "Awaiting Crew Chief Review",       color: "bg-yellow-100 text-yellow-800 border-yellow-300" },
              pending_duty_engineer: { label: "Awaiting Duty Engineer Approval",  color: "bg-blue-100 text-blue-800 border-blue-300" },
              approved:              { label: "Approved by Duty Engineer",         color: "bg-green-100 text-green-800 border-green-300" },
            };
            return (
              <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 mt-8">
                <h2 className="text-3xl font-bold text-center text-gray-900 mb-6">
                  ASR AND OTHER DUTY CREW DETAILS ON {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '.')}
                </h2>
                {!sheet ? (
                  <div className="text-center py-12">
                    <p className="text-gray-500 text-lg">No ASR sheet submitted yet.</p>
                    <p className="text-gray-400 text-sm mt-2">Records submitted via Production Control will appear here.</p>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-center mb-6">
                      <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-sm font-semibold ${statusConfig[sheet.status]?.color}`}>
                        {sheet.status === 'pending_crew_chief'    && <span>⏳</span>}
                        {sheet.status === 'pending_duty_engineer' && <span>🔄</span>}
                        {sheet.status === 'approved'              && <span>✅</span>}
                        {statusConfig[sheet.status]?.label}
                      </span>
                    </div>
                    
                    <div className="overflow-x-auto pb-4">
                      <ASROrgChartDisplay
                        recordsByDuty={new Map(sheet.assignments.map(a => [a.duty, { duty: a.duty, serviceNumber: a.serviceNumber, rank: a.rank, name: a.name }]))}
                      />
                    </div>
                    {(sheet.crewChiefRemarks || sheet.dutyEngineerRemarks) && (
                      <div className="mb-6 space-y-2">
                        {sheet.crewChiefRemarks && (
                          <div className="bg-yellow-50 border border-yellow-200 rounded-xl px-4 py-3">
                            <span className="font-semibold text-yellow-800 text-sm">Crew Chief Remarks: </span>
                            <span className="text-yellow-700 text-sm">{sheet.crewChiefRemarks}</span>
                          </div>
                        )}
                        {sheet.dutyEngineerRemarks && (
                          <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3">
                            <span className="font-semibold text-green-800 text-sm">Duty Engineer Remarks: </span>
                            <span className="text-green-700 text-sm">{sheet.dutyEngineerRemarks}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
}
