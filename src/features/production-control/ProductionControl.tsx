"use client";
import React, { useState, useEffect } from "react";
import { CheckInOutGraph } from "@/features/admin/CheckInOutGraph";
import { CheckInOutRecordsTable } from "@/features/checkin/CheckInOutRecordsTable";
import DutyDistributionChart from "@/components/DutyDistributionChart";
import { useCheckInRecords } from "@/lib/realtimeSync";
import { subscribeToToolRecords, type ToolRecordFirebase } from "@/lib/firebase-tools";
import { subscribeToASRSheets, getTodayASRSheets, type ASRSheetFirebase } from "@/lib/firebase-asr";
import {
  Wrench,
  UserCheck,
  Clock,
  LogOut,
  ChevronDown,
  User,
  BarChart3,
  Plus,
  UserPlus,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import LoginModal from "@/components/LoginModal";
import { clearPageSession, getPageSession, clearStaleSessions } from "@/lib/firebase-session";
import { clearSessionBySvcNo } from "@/lib/session";
import { getAllPersonnel } from "@/lib/firebase-personnel";
import { createPersonnelAdditionRequest, createPersonnelDeletionRequest } from "@/lib/firebase-approvals";
import { personnelData as staticPersonnelData } from "@/lib/personnel";
import CalibrationToolTable from "@/components/CalibrationToolTable";
import dynamic from "next/dynamic";
const ASRCrewDetailsTable = dynamic(() => import("@/components/ASRCrewDetailsTable"), { ssr: false });
const ASROrgChartDisplay = dynamic(() => import("./ASROrgChartDisplay"), { ssr: false });
import DutyRosterTab from "./DutyRosterTab";
import Swal from "sweetalert2";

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

export default function ProductionControl() {
  const checkInRecords = useCheckInRecords();
  const todayCheckInRecords = checkInRecords.filter(
    (r) => r.date === new Date().toISOString().slice(0, 10)
  );
  const [toolRecords, setToolRecords] = useState<ToolRecordFirebase[]>([]);
  const [asrSheets, setAsrSheets] = useState<ASRSheetFirebase[]>([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [session, setSessionState] = useState<{
    name: string;
    svcNo: string;
  } | null>(null);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [activeTab, setActiveTab] = useState<string>("Home");
  const tabs = ["Home", "ASR Details", "Calibration Tool Monitoring", "Duty Roster", "Technician Management"];
  
  // ASR Table states
  const [showASRTable, setShowASRTable] = useState(false);

  // Add Personnel Modal states
  const [showAddPersonnelModal, setShowAddPersonnelModal] = useState(false);
  const [availableDepts, setAvailableDepts] = useState<string[]>([]);
  const [addForm, setAddForm] = useState({ dept: "", customDept: "", svcNo: "", rank: "", name: "", remark: "" });
  const [addFormSaving, setAddFormSaving] = useState(false);
  const [addFormError, setAddFormError] = useState("");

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

  // Load available departments from Firebase
  useEffect(() => {
    getAllPersonnel().then((data) => {
      const depts = Object.keys(data).sort();
      setAvailableDepts(depts);
    });
  }, []);

  // Check login status on mount and validate Firebase session
  useEffect(() => {
    async function validateSession() {
      try {
        // First, clear any stale sessions older than 1 hour
        await clearStaleSessions(60 * 60 * 1000);
        
        const currentSession = await getPageSession("production-control");
        
        if (currentSession) {
          // Restrict production control page access to specific users only
          const authorizedUsers = [
            { svcNo: "12731" },
            { svcNo: "04052" },
            { svcNo: "43298" },
            { svcNo: "29404" }
          ];
          
          const isAuthorized = authorizedUsers.some(
            user => user.svcNo === currentSession.svcNo
          );
          
          if (!isAuthorized) {
            // Unauthorized user - clear session
            clearSessionBySvcNo(currentSession.svcNo);
            await clearPageSession("production-control");
            setIsLoggedIn(false);
            setSessionState(null);
            return;
          }
          setIsLoggedIn(true);
          setSessionState(currentSession);
        } else {
          setIsLoggedIn(false);
          setSessionState(null);
        }
      } catch (error) {
        console.error("❌ Error validating session:", error);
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
    const currentSession = await getPageSession("production-control");
    if (currentSession) {
      setIsLoggedIn(true);
      setSessionState(currentSession);
    }
  }

  async function handleLogout() {
    try {
      await clearPageSession("production-control");
      
      const verifySession = await getPageSession("production-control");
      if (verifySession) {
        console.error("⚠️ Warning: Firebase session still exists after clear attempt");
        await clearPageSession("production-control");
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

  function handleAddASR() {
    setShowASRTable(true);
  }

  function handleCloseASRTable() {
    setShowASRTable(false);
  }



  function handleAddNewUser() {
    setAddForm({ dept: "", customDept: "", svcNo: "", rank: "", name: "", remark: "" });
    setAddFormError("");
    setShowAddPersonnelModal(true);
  }

  async function handleSavePersonnel() {
    const dept = addForm.dept === "__new__" ? addForm.customDept.trim() : addForm.dept;
    if (!dept || !addForm.svcNo.trim() || !addForm.rank || !addForm.name.trim() || !addForm.remark.trim()) {
      setAddFormError("Please fill in all fields.");
      return;
    }
    setAddFormError("");
    setAddFormSaving(true);
    try {
      await createPersonnelAdditionRequest({
        requestedBy: session?.name || 'Unknown',
        requestedBySvcNo: session?.svcNo || 'Unknown',
        category: dept,
        svcNo: addForm.svcNo.trim(),
        rank: addForm.rank,
        name: addForm.name.trim(),
        remark: addForm.remark.trim(),
      });
      setShowAddPersonnelModal(false);
      Swal.fire({ icon: 'success', title: 'Request Sent!', text: `Addition request for ${addForm.name} sent to admin for approval.`, confirmButtonColor: "#2563eb" });
    } catch (error) {
      console.error('Error creating request:', error);
      setAddFormError('Failed to send request. Please try again.');
    } finally {
      setAddFormSaving(false);
    }
  }

  async function handleDeletePersonnel() {
    // Close any existing dialogs first
    Swal.close();
    
    // Fetch all personnel from both Firebase and static
    Swal.fire({
      title: 'Loading personnel...',
      text: 'Please wait',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    const firebasePersonnel = await getAllPersonnel();
    const staticPersonnel = staticPersonnelData;
    
    // Merge and flatten personnel into a searchable list
    const personnelList: Array<{ category: string; svcNo: string; rank: string; name: string; source: 'firebase' | 'static' }> = [];
    
    // Add Firebase personnel
    Object.entries(firebasePersonnel).forEach(([category, people]) => {
      if (Array.isArray(people)) {
        people.forEach(person => {
          if (person && person.svcNo) {
            personnelList.push({
              category,
              svcNo: person.svcNo,
              rank: person.rank || '',
              name: person.name || '',
              source: 'firebase'
            });
          }
        });
      } else if (typeof people === 'object') {
        Object.values(people as Record<string, { svcNo: string; rank: string; name: string }>).forEach((person) => {
          if (person && person.svcNo) {
            personnelList.push({
              category,
              svcNo: person.svcNo,
              rank: person.rank || '',
              name: person.name || '',
              source: 'firebase'
            });
          }
        });
      }
    });

    // Add static personnel (if not already in Firebase)
    Object.entries(staticPersonnel).forEach(([category, people]) => {
      if (Array.isArray(people)) {
        people.forEach(person => {
          const exists = personnelList.some(p => p.svcNo === person.svcNo);
          if (!exists && person.svcNo) {
            personnelList.push({
              category,
              svcNo: person.svcNo,
              rank: person.rank || '',
              name: person.name || '',
              source: 'static'
            });
          }
        });
      }
    });

    if (personnelList.length === 0) {
      Swal.fire({
        icon: 'info',
        title: 'No Personnel Found',
        text: 'There are no personnel in the database.',
        confirmButtonColor: "#2563eb",
      });
      return;
    }

    // Sort by name
    personnelList.sort((a, b) => a.name.localeCompare(b.name));

    // Close loading dialog - explicitly hide loading first
    Swal.hideLoading();
    Swal.close();

    // Small delay to ensure Swal is fully closed before opening new dialog
    await new Promise(resolve => setTimeout(resolve, 150));

    // Modern personnel selection UI
    const personnelHtml = `
      <style>
        .search-box { width: 100%; padding: 12px 16px; border: 2px solid #e5e7eb; border-radius: 10px; font-size: 14px; margin-bottom: 16px; transition: all 0.3s; }
        .search-box:focus { outline: none; border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1); }
        .personnel-grid { display: grid; gap: 10px; max-height: 450px; overflow-y: auto; padding: 5px; }
        .personnel-card { padding: 16px 20px; border: 2px solid #e5e7eb; border-radius: 12px; cursor: pointer; transition: all 0.3s; background: white; display: flex; align-items: center; gap: 16px; }
        .personnel-card:hover { border-color: #3b82f6; transform: translateX(4px); box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15); }
        .personnel-card.selected { border-color: #3b82f6; background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%); box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3); }
        .personnel-avatar { width: 48px; height: 48px; border-radius: 50%; background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); display: flex; align-items: center; justify-content: center; color: white; font-weight: 700; font-size: 18px; flex-shrink: 0; }
        .personnel-info { flex: 1; min-width: 0; }
        .personnel-name { font-weight: 600; color: #1f2937; font-size: 15px; margin-bottom: 4px; }
        .personnel-details { display: flex; gap: 12px; flex-wrap: wrap; font-size: 13px; color: #6b7280; }
        .personnel-badge { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; background: #f3f4f6; border-radius: 6px; font-size: 12px; }
      </style>
      <input type="text" class="search-box" placeholder="🔍 Search by name, rank, service number, or category..." id="personnel-search">
      <div class="personnel-grid" id="personnel-container">
        ${personnelList.map((person, idx) => `
          <div class="personnel-card" data-index="${idx}" data-search="${person.name.toLowerCase()} ${person.rank.toLowerCase()} ${person.svcNo.toLowerCase()} ${person.category.toLowerCase()}">
            <div class="personnel-avatar">${person.name.charAt(0).toUpperCase()}</div>
            <div class="personnel-info">
              <div class="personnel-name">${person.rank} ${person.name}</div>
              <div class="personnel-details">
                <span class="personnel-badge">🎖️ ${person.svcNo}</span>
                <span class="personnel-badge">📁 ${person.category}</span>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `;

    const { value: selectedIndex } = await Swal.fire({
      title: '<div style="font-size: 24px; color: #1f2937;">👥 Select Personnel to Delete</div>',
      html: personnelHtml,
      width: '750px',
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Delete Personnel",
      cancelButtonText: "Cancel",
      didOpen: () => {
        // Small delay to ensure DOM is ready
        setTimeout(() => {
          const searchInput = document.getElementById('personnel-search') as HTMLInputElement;
          const personnelCards = document.querySelectorAll('.personnel-card');
          let selected: HTMLElement | null = null;

          searchInput?.addEventListener('input', (e) => {
            const searchTerm = (e.target as HTMLInputElement).value.toLowerCase();
            personnelCards.forEach((card) => {
              const searchData = card.getAttribute('data-search') || '';
              (card as HTMLElement).style.display = searchData.includes(searchTerm) ? 'flex' : 'none';
            });
          });

          personnelCards.forEach((card) => {
            card.addEventListener('click', () => {
              if (selected) selected.classList.remove('selected');
              selected = card as HTMLElement;
              selected.classList.add('selected');
              const confirmBtn = Swal.getConfirmButton();
              if (confirmBtn) {
                confirmBtn.disabled = false;
              }
            });
          });

          // Disable button initially
          const confirmBtn = Swal.getConfirmButton();
          if (confirmBtn) {
            confirmBtn.disabled = true;
          }
        }, 100);
      },
      preConfirm: () => {
        const selected = document.querySelector('.personnel-card.selected');
        if (!selected) {
          Swal.showValidationMessage('Please select a person!');
          return null;
        }
        return selected.getAttribute('data-index');
      }
    });

    if (selectedIndex !== null && selectedIndex !== undefined) {
      const person = personnelList[parseInt(selectedIndex)];
      
      if (person.source === 'static') {
        Swal.fire({
          icon: 'warning',
          title: 'Cannot Delete Static Data',
          text: 'This person is from static data and can only be deleted from Firebase.',
          confirmButtonColor: "#2563eb",
        });
        return;
      }
      
      // Ask for deletion reason
      const { value: deletionReason } = await Swal.fire({
        title: 'Request Personnel Deletion',
        html: `
          <div style="text-align: left; padding: 20px; background: #f9fafb; border-radius: 10px; margin: 10px 0;">
            <div style="font-size: 18px; font-weight: 700; color: #1f2937; margin-bottom: 12px;">
              ${person.rank} ${person.name}
            </div>
            <div style="color: #6b7280; margin-bottom: 8px;">🎖️ Service No: <strong>${person.svcNo}</strong></div>
            <div style="color: #6b7280; margin-bottom: 8px;">📁 Category: <strong>${person.category}</strong></div>
          </div>
          <textarea id="deletion-reason" class="swal2-textarea" placeholder="Deletion reason (required)" required></textarea>
        `,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#dc2626',
        cancelButtonColor: '#6b7280',
        confirmButtonText: 'Send Request',
        cancelButtonText: 'Cancel',
        preConfirm: () => {
          const reason = (document.getElementById('deletion-reason') as HTMLTextAreaElement).value;
          if (!reason || reason.trim() === '') {
            Swal.showValidationMessage('Please provide a deletion reason');
            return null;
          }
          return reason;
        }
      });

      if (deletionReason) {
        Swal.fire({
          title: 'Sending request...',
          text: 'Please wait',
          allowOutsideClick: false,
          didOpen: () => {
            Swal.showLoading();
          }
        });

        try {
          await createPersonnelDeletionRequest({
            requestedBy: session?.name || 'Unknown',
            requestedBySvcNo: session?.svcNo || 'Unknown',
            category: person.category,
            svcNo: person.svcNo,
            rank: person.rank,
            name: person.name,
            reason: deletionReason,
          });

          Swal.fire({
            icon: 'success',
            title: 'Request Sent!',
            text: `Personnel deletion request for ${person.name} has been sent to admin for approval.`,
            confirmButtonColor: "#2563eb",
          });
        } catch (error) {
          console.error('Error creating request:', error);
          Swal.fire({
            icon: 'error',
            title: 'Failed',
            text: 'Failed to send request. Please try again.',
            confirmButtonColor: "#dc2626",
          });
        }
      }
    }
  }

  // Show login modal if not logged in
  if (!isLoggedIn) {
    return <LoginModal page="production-control" onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen production-control-background">
      <div className="production-control-content">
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
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 font-semibold transition-all duration-200"
                  >
                    <User className="w-4 h-4" />
                    <span className="max-w-[150px] truncate">
                      {session?.name || "Production Control"}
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
        <div className="bg-gradient-to-r from-emerald-50 via-white to-green-50 border-b border-emerald-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="py-3">
              <div className="flex gap-2 overflow-x-auto rounded-2xl bg-emerald-100/70 p-2 shadow-inner">
                {tabs.map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-5 py-2.5 text-sm font-semibold whitespace-nowrap rounded-xl transition-all duration-200 ${
                      activeTab === tab
                        ? "bg-white text-emerald-900 shadow-md border border-emerald-200 ring-2 ring-emerald-300"
                        : "text-emerald-700 hover:text-emerald-900 hover:bg-white/70"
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
                <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-4">
                  Production Control Dashboard
                </h1>
                <p className="text-gray-600 text-lg">
                  Monitor attendance and production metrics in real-time
                </p>
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatsCard
                  title="Active Sessions"
                  value={(() => {
                    const activeSessions =
                      todayCheckInRecords.filter((r) => r.type === "checkin").length -
                      todayCheckInRecords.filter((r) => r.type === "checkout").length;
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
                  value={todayCheckInRecords.length}
                  icon={<BarChart3 className="w-6 h-6 text-white" />}
                  gradient="from-purple-500 to-purple-600"
                />

                <RealTimeClock />
              </div>
               <div className="mb-8">
                <DutyDistributionChart />
              </div>

              {/* Daily Attendance Trends Chart */}
              <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 mb-8">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  Daily Attendance Trends
                </h2>
                <CheckInOutGraph />
              </div>

              {/* Duty Distribution Chart */}
             

              {/* Check-In/Out Records Table */}
              <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  Check-In/Out Records
                </h2>
                <CheckInOutRecordsTable checkInRecords={checkInRecords} />
              </div>
            </div>
          )}

          {/* ASR Table Component */}
          <ASRCrewDetailsTable 
            isOpen={showASRTable} 
            onClose={handleCloseASRTable}
          />

          {/* Add Personnel Modal */}
          {showAddPersonnelModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-green-600 to-emerald-600 px-6 py-4 flex items-center justify-between">
                  <div>
                    <h2 className="text-white text-xl font-bold">Request Personnel Addition</h2>
                    <p className="text-green-100 text-sm mt-0.5">Submit request to admin for approval</p>
                  </div>
                  <button onClick={() => setShowAddPersonnelModal(false)} className="text-white/80 hover:text-white transition-colors text-2xl leading-none">&times;</button>
                </div>

                {/* Body */}
                <div className="px-6 py-5 space-y-4">
                  {/* Department */}
                  <div>
                    <label htmlFor="addForm-dept" className="block text-sm font-semibold text-gray-700 mb-1">Department / Category <span className="text-red-500">*</span></label>
                    <select
                      id="addForm-dept"
                      value={addForm.dept}
                      onChange={e => setAddForm(f => ({ ...f, dept: e.target.value }))}
                      className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100 transition-colors placeholder:text-black"
                    >
                      {availableDepts.map(d => <option key={d} value={d}>{d}</option>)}
                      <option value="__new__">+ Add New Department</option>
                    </select>
                    {addForm.dept === "__new__" && (
                      <input
                        type="text"
                        placeholder="Enter new department name"
                        value={addForm.customDept}
                        onChange={e => setAddForm(f => ({ ...f, customDept: e.target.value }))}
                        className="mt-2 w-full border-2 border-green-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 placeholder:text-black"
                      />
                    )}
                  </div>

                  {/* Service Number */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Service Number <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      placeholder="e.g. 12345"
                      value={addForm.svcNo}
                      onChange={e => setAddForm(f => ({ ...f, svcNo: e.target.value }))}
                      className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100 transition-colors placeholder:text-black"
                    />
                  </div>

                  {/* Rank */}
                  <div>
                    <label htmlFor="addForm-rank" className="block text-sm font-semibold text-gray-700 mb-1">Rank <span className="text-red-500">*</span></label>
                    <select
                      id="addForm-rank"
                      value={addForm.rank}
                      onChange={e => setAddForm(f => ({ ...f, rank: e.target.value }))}
                      className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100 transition-colors placeholder:text-black"
                    >
                      <optgroup label="Other Ranks">
                        <option>AC</option>
                        <option>LAC</option>
                        <option>Cpl</option>
                        <option>Sgt</option>
                        <option>Flt Sgt</option>
                        <option>WO</option>
                        <option>MWO</option>
                      </optgroup>
                      <optgroup label="Officers">
                        <option>Plt Off</option>
                        <option>Fg Off</option>
                        <option>Flt Lt</option>
                        <option>Sqn Ldr</option>
                        <option>Wg Cdr</option>
                        <option>Gp Capt</option>
                        <option>Air Cdre</option>
                        <option>AVM</option>
                      </optgroup>
                    </select>
                  </div>

                  {/* Full Name */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Full Name <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      placeholder="e.g. JAYARATHNA DGCD"
                      value={addForm.name}
                      onChange={e => setAddForm(f => ({ ...f, name: e.target.value }))}
                      className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100 transition-colors placeholder:text-black"
                    />
                  </div>

                  {/* Remark */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Request Remark <span className="text-red-500">*</span></label>
                    <textarea
                      rows={3}
                      placeholder="Reason for adding this personnel..."
                      value={addForm.remark}
                      onChange={e => setAddForm(f => ({ ...f, remark: e.target.value }))}
                      className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100 transition-colors resize-none placeholder:text-black"
                    />
                  </div>

                  {/* Error */}
                  {addFormError && (
                    <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-2.5">{addFormError}</div>
                  )}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex gap-3">
                  <button
                    onClick={handleSavePersonnel}
                    disabled={addFormSaving}
                    className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl transition-all duration-200 shadow-md"
                  >
                    {addFormSaving ? 'Sending...' : 'Send Request'}
                  </button>
                  <button
                    onClick={() => setShowAddPersonnelModal(false)}
                    className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-2.5 rounded-xl transition-all duration-200"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === "ASR Details" && (
            <div>
              {/* Header */}
              <div className="text-center mb-8">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-4">
                  ASR Details
                </h1>
                <p className="text-gray-600 text-lg">
                  Aircraft Service Records and documentation
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-center gap-4 mb-8">
                <button 
                  onClick={handleAddASR}
                  className="flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-xl hover:bg-green-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  <Plus className="w-5 h-5" />
                  ADD ASR
                </button>
              </div>

              {/* Today ASR Sheets */}
              {(() => {
                const todaySheets = getTodayASRSheets(asrSheets);
                const latestSheet = todaySheets[0];
                const statusConfig: Record<string, { label: string; color: string }> = {
                  pending_crew_chief:   { label: "Awaiting Crew Chief Review",          color: "bg-yellow-100 text-yellow-800 border-yellow-300" },
                  pending_duty_engineer:{ label: "Awaiting Duty Engineer Approval",     color: "bg-blue-100 text-blue-800 border-blue-300" },
                  approved:             { label: "Approved by Duty Engineer",            color: "bg-green-100 text-green-800 border-green-300" },
                };
                return (
                  <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8">
                    <h2 className="text-3xl font-bold text-center text-gray-900 mb-6">
                      ASR AND OTHER DUTY CREW DETAILS ON {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '.')}
                    </h2>
                    {!latestSheet ? (
                      <div className="text-center py-12">
                        <p className="text-gray-500 text-lg">No ASR sheet submitted yet.</p>
                        <p className="text-gray-400 text-sm mt-2">Click ADD ASR to create one.</p>
                      </div>
                    ) : (
                      <>
                        {/* Status badge */}
                        <div className="flex justify-center mb-6">
                          <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-sm font-semibold ${statusConfig[latestSheet.status]?.color}`}>
                            {latestSheet.status === 'pending_crew_chief' && <span>⏳</span>}
                            {latestSheet.status === 'pending_duty_engineer' && <span>🔄</span>}
                            {latestSheet.status === 'approved' && <span>✅</span>}
                            {statusConfig[latestSheet.status]?.label}
                          </span>
                        </div>
                        {/* Remarks */}
                        {(latestSheet.crewChiefRemarks || latestSheet.dutyEngineerRemarks) && (
                          <div className="mb-6 space-y-2">
                            {latestSheet.crewChiefRemarks && (
                              <div className="bg-yellow-50 border border-yellow-200 rounded-xl px-4 py-3">
                                <span className="font-semibold text-yellow-800 text-sm">Crew Chief Remarks: </span>
                                <span className="text-yellow-700 text-sm">{latestSheet.crewChiefRemarks}</span>
                              </div>
                            )}
                            {latestSheet.dutyEngineerRemarks && (
                              <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3">
                                <span className="font-semibold text-green-800 text-sm">Duty Engineer Remarks: </span>
                                <span className="text-green-700 text-sm">{latestSheet.dutyEngineerRemarks}</span>
                              </div>
                            )}
                          </div>
                        )}
                        {/* Org chart */}
                        <div className="overflow-x-auto pb-8">
                          <ASROrgChartDisplay
                            recordsByDuty={new Map(latestSheet.assignments.map(a => [a.duty, { duty: a.duty, serviceNumber: a.serviceNumber, rank: a.rank, name: a.name }]))}
                          />
                        </div>
                      </>
                    )}
                  </div>
                );
              })()}

              {/* ASR Details Content */}
              {/* <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8">
                <div className="flex flex-col items-center justify-center py-16">
                  <FileText className="w-24 h-24 text-green-400 mb-6" />
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    ASR Details Module
                  </h2>
                  <p className="text-gray-600 text-center max-w-md">
                    Aircraft Service Records, maintenance logs, and documentation tracking features will be available here.
                  </p>
                </div>
              </div> */}
            </div>
          )}

          {activeTab === "Calibration Tool Monitoring" && (
            <div>
              {/* Header */}
              <div className="text-center mb-8">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-4">
                  Calibration Tool Monitoring
                </h1>
                <p className="text-gray-600 text-lg">
                  Track and monitor calibration tool status
                </p>
              </div>

              {/* Calibration Tool Monitoring Content */}
            {activeTab === "Calibration Tool Monitoring" && (
                      <CalibrationToolTable />
                    )}
            </div>
          )}

          {activeTab === "Duty Roster" && (
            <DutyRosterTab />
          )}

          {activeTab === "Technician Management" && (
            <div>
              {/* Header */}
              <div className="text-center mb-8">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-4">
                  Technician Management
                </h1>
                <p className="text-gray-600 text-lg">
                  Manage technician assignments and schedules
                </p>
              </div>

              {/* Personnel Action Buttons */}
              <div className="flex flex-wrap gap-4 mb-8 justify-center">
                <button
                  className="flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-xl hover:bg-green-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
                  onClick={handleAddNewUser}
                >
                  <UserPlus className="w-4 h-4" />
                  Add New Personnel
                </button>
                <button
                  className="flex items-center gap-2 bg-red-600 text-white px-6 py-3 rounded-xl hover:bg-red-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
                  onClick={handleDeletePersonnel}
                >
                  <Trash2 className="w-4 h-4" />
                  Remove Personnel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
