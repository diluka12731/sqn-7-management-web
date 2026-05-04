"use client";
import React, { useState, useEffect } from "react";
import { CheckInOutTable } from "./CheckInOutGraph";
import { DailyCharts, HistoryCharts } from "@/components/DailyCharts";
import DutyDistributionChart from "@/components/DutyDistributionChart";
import { useCheckInRecords, useVisitorRecords } from "@/lib/realtimeSync";
import { subscribeToToolRecords, type ToolRecordFirebase, deleteTool, getToolCategories } from "@/lib/firebase-tools";
import { subscribeToASRSheets, getTodayASRSheets, type ASRSheetFirebase } from "@/lib/firebase-asr";
import dynamic from "next/dynamic";
const ASROrgChartDisplay = dynamic(() => import("@/features/production-control/ASROrgChartDisplay"), { ssr: false });
import { ToolApprovalRequests } from "./ToolApprovalRequests";
import { ToolDeletionRequests } from "./ToolDeletionRequests";
import { ToolAdditionRequests } from "./ToolAdditionRequests";
import { TrainingDeletionRequests } from "./TrainingDeletionRequests";
import { PersonnelAdditionRequests } from "./PersonnelAdditionRequests";
import { PersonnelDeletionRequests } from "./PersonnelDeletionRequests";
import { subscribeToTrainingRecords, type TrainingRecordFirebase } from "@/lib/firebase-training";
import { ToolActivityTable } from "@/features/toolstore/ToolIssueReturnGraph";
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
import { addPersonnel, deletePersonnel, getAllPersonnel, subscribeToPersonnel, type PersonnelData, type Personnel } from "@/lib/firebase-personnel";
import { getToolCategories as getStaticToolCategories } from "@/lib/tools";
import { personnelData as staticPersonnelData } from "@/lib/personnel";
import { getDailyPeriodStart } from "@/lib/statistics";
import Swal from "sweetalert2";

// Type for normalized tool items
interface NormalizedToolItem {
  id: string;
  description?: string;
  size?: string;
  qty?: number;
  subCategory?: string;
}

// Union type for tool categories from both sources
type ToolCategoryData =
  | { category: string; tools: Record<string, { id: string; size?: string; qty?: number }> }
  | { category: string; tools: NormalizedToolItem[] };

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

function ActiveSessionsDisplay({ sessions, personnelData }: { sessions: Record<string, SessionData | null>, personnelData: PersonnelData }) {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    let allPersonnel: Personnel[] = [];
    for (const category in personnelData) {
      const categoryPersonnel = personnelData[category];
      if (Array.isArray(categoryPersonnel)) {
        allPersonnel = allPersonnel.concat(categoryPersonnel);
      }
    }
  }, [personnelData]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Helper function to get user rank by svcNo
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

  // Helper function to get user photo by svcNo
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

  const getPageIcon = (page: string) => {
    if (page === 'checkin') return '✅';
    if (page === 'toolstore') return '🔧';
    if (page === 'admin') return '⚙️';
    if (page === 'duty-desk') return '🎖️';
    if (page === 'crew-chief') return '👨‍✈️';
    if (page === 'production-control') return '📊';
    if (page === 'training') return '📚';
    if (page === 'duty-engineer') return '🔧';
    if (page === 'command-dashboard') return '📈';
    return '📄';
  };

  const getPageName = (page: string) => {
    if (page === 'checkin') return 'Check-In';
    if (page === 'toolstore') return 'Tool Store';
    if (page === 'admin') return 'Admin Dashboard';
    if (page === 'duty-desk') return 'Duty JNCO Desk';
    if (page === 'crew-chief') return 'Crew Chief Control';
    if (page === 'production-control') return 'Production Control';
    if (page === 'training') return 'Training';
    if (page === 'duty-engineer') return 'Duty Engineer';
    if (page === 'command-dashboard') return 'Command Dashboard';
    return page.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const formatDuration = (timestamp: number) => {
    const diff = currentTime.getTime() - timestamp;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    
    if (hours > 0) return `${hours}h ${minutes}m ${seconds}s`;
    if (minutes > 0) return `${minutes}m ${seconds}s`;
    return `${seconds}s`;
  };

  const activeSessionsList = Object.entries(sessions)
    .filter(([, session]) => session !== null)
    .map(([pageName, session]) => ({ page: pageName,svcNo: session!.svcNo, name: session!.name,  timestamp: session!.timestamp }));

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 mb-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <span className="text-2xl">👤</span> Active Sessions
        </h2>
        <span className="text-sm text-gray-500">
          {activeSessionsList.length} active {activeSessionsList.length === 1 ? 'user' : 'users'}
        </span>
      </div>
      
      {activeSessionsList.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <div className="text-5xl mb-4">😴</div>
          <p className="text-lg font-medium">No active sessions</p>
          <p className="text-sm">Users will appear here when they log in</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeSessionsList.map(({ page, name, svcNo, timestamp }) => (
            <div
              key={page}
              className="border-2 border-gray-200 rounded-xl p-4 hover:border-blue-400 transition-all duration-200 hover:shadow-md"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{getPageIcon(page)}</span>
                  <div>
                    <h3 className="font-semibold text-gray-900 text-sm">
                      {getPageName(page)}
                    </h3>
                  </div>
                </div>
                <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                  Active
                </span>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  {(() => {
                    const photoUrl = getUserPhoto(svcNo);
                    if (photoUrl) {
                      return (
                        <div className="w-16 h-16 rounded-full overflow-hidden shadow-lg border-2 border-blue-400">
                          <img
                            src={photoUrl}
                            alt={name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      );
                    }
                    return (
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-2xl shadow-lg">
                        {name.charAt(0).toUpperCase()}
                      </div>
                    );
                  })()}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-400 font-mono">{svcNo}</p>
                    <p className="text-sm text-blue-600 font-semibold">{getUserRank(svcNo)}</p>
                    <p className="font-medium text-gray-900 truncate text-base">{name}</p>
                  </div>
                </div>
                
                <div className="pt-2 border-t border-gray-100">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-500">Login Time:</span>
                    <span className="font-medium text-gray-700">
                      {new Date(timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs mt-1">
                    <span className="text-gray-500">Duration:</span>
                    <span className="font-medium text-blue-600">
                      {formatDuration(timestamp)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Helper function to safely flatten personnel data
function getAllPersonnelFlat(personnelData: PersonnelData): Personnel[] {
  try {
    return Object.values(personnelData)
      .filter(Array.isArray)
      .flat();
  } catch (error) {
    console.error('Error flattening personnel data:', error);
    return [];
  }
}

export default function AdminDashboard() {
  // Authentication state
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [session, setSessionState] = useState<{
    name: string;
    svcNo: string;
  } | null>(null);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [personnelData, setPersonnelData] = useState<PersonnelData>(staticPersonnelData);

  // Real-time data from Firebase
  const checkInRecords = useCheckInRecords();
  const visitorRecords = useVisitorRecords();
  const [toolRecords, setToolRecords] = useState<ToolRecordFirebase[]>([]);
  const [trainingRecords, setTrainingRecords] = useState<TrainingRecordFirebase[]>([]);
  const [asrSheets, setAsrSheets] = useState<ASRSheetFirebase[]>([]);
  
  // Active sessions state
  const [activeSessions, setActiveSessions] = useState<Record<string, SessionData | null>>({});
  
  // Tab navigation state
  const [activeTab, setActiveTab] = useState<string>("Home");
  const tabs = ["Home", "Training Details", "Authority Request", "Technician Management", "Tool Inventory Management", "ASR Details"];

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

  // Check login status on mount and validate Firebase session
  useEffect(() => {
    async function validateSession() {
      try {
        // First, clear any stale sessions older than 1 hour
        await clearStaleSessions(60 * 60 * 1000);
        
        // Check localStorage session
        const userSession = getSessionForPage("admin");
        
        if (userSession) {
          // Restrict admin dashboard (Maintenance Manager) access to specific users only
          // Only HGD CHATHUMAL (12731) and DMCD DISSANAYKE (03398) are authorized
          const authorizedUsers = [
            { svcNo: "12731", name: "HGD CHATHUMAL" },
            { svcNo: "03398", name: "DMCD DISSANAYKE" }
          ];
          
          const isAuthorized = authorizedUsers.some(
            user => user.svcNo === userSession.svcNo
          );
          
          if (!isAuthorized) {
            // Unauthorized user - clear session
            clearSessionBySvcNo(userSession.svcNo);
            await clearPageSession("admin");
            setIsLoggedIn(false);
            setSessionState(null);
            return;
          }
          
          // Verify that Firebase also has this session
          const firebaseSession = await getPageSession("admin");
          
          if (firebaseSession && firebaseSession.svcNo === userSession.svcNo) {
            // Both localStorage and Firebase match - session is valid
            setIsLoggedIn(true);
            setSessionState({ name: userSession.name, svcNo: userSession.svcNo });
          } else {
            // Firebase session doesn't match or doesn't exist, clear local session
            clearSessionBySvcNo(userSession.svcNo);
            setIsLoggedIn(false);
            setSessionState(null);
          }
        } else {
          // No local session found - check if there's an orphaned Firebase session
          const firebaseSession = await getPageSession("admin");
          if (firebaseSession) {
            await clearPageSession("admin");
          }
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

  // Subscribe to Firebase tool records
  useEffect(() => {
    const unsubscribe = subscribeToToolRecords((records) => {
      setToolRecords(records);
    });
    return unsubscribe;
  }, []);

  // Subscribe to Firebase training records
  useEffect(() => {
    const unsubscribe = subscribeToTrainingRecords((records) => {
      setTrainingRecords(records);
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

  // Subscribe to Firebase personnel data for photos
  useEffect(() => {
    const unsubscribe = subscribeToPersonnel((data) => {
      setPersonnelData(data);
    });
    return unsubscribe;
  }, []);

  // Subscribe to all active sessions
  useEffect(() => {
    const unsubscribe = subscribeToAllSessions((sessions) => {
      setActiveSessions(sessions);
    });
    return () => {
      unsubscribe();
    };
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (showUserDropdown && !target.closest(".user-dropdown-container")) {
        setShowUserDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showUserDropdown]);

  function handleLoginSuccess() {
    const userSession = getSessionForPage("admin");
    if (userSession) {
      setIsLoggedIn(true);
      setSessionState({ name: userSession.name, svcNo: userSession.svcNo });
    }
  }

  async function handleLogout() {
    const result = await Swal.fire({
      title: "Confirm Logout",
      text: "Are you sure you want to logout?",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, logout",
    });

    if (result.isConfirmed) {
      try {
        // Step 1: Clear Firebase session first (most important)
        await clearPageSession("admin");
        
        // Step 2: Verify Firebase session is actually cleared
        const verifySession = await getPageSession("admin");
        if (verifySession) {
          console.error("⚠️ Warning: Firebase session still exists after clear attempt");
          // Try clearing again
          await clearPageSession("admin");
        }
        
        // Step 3: Clear local storage session
        if (session?.svcNo) {
          clearSessionBySvcNo(session.svcNo);
        }
        
        // Step 4: Update component state
        setIsLoggedIn(false);
        setSessionState(null);

        // Show success message
        await Swal.fire({
          icon: "success",
          title: "Logged Out",
          text: "You have been successfully logged out.",
          timer: 1500,
          showConfirmButton: false,
        });
      } catch (error) {
        console.error("❌ Error during logout:", error);
        Swal.fire({
          icon: "error",
          title: "Logout Error",
          text: "There was an error logging out. Please try again.",
          confirmButtonColor: "#dc2626",
        });
      }
    }
  }

  async function handleAddNewUser() {
    const { value: formValues } = await Swal.fire({
      title: 'Add New Personnel',
      html:
        '<input id="swal-category" class="swal2-input" placeholder="Department/Category">' +
        '<input id="swal-svcno" class="swal2-input" placeholder="Service Number">' +
        '<input id="swal-rank" class="swal2-input" placeholder="Rank">' +
        '<input id="swal-name" class="swal2-input" placeholder="Full Name">',
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonColor: "#2563eb",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Add Personnel",
      preConfirm: () => {
        const category = (document.getElementById('swal-category') as HTMLInputElement).value;
        const svcNo = (document.getElementById('swal-svcno') as HTMLInputElement).value;
        const rank = (document.getElementById('swal-rank') as HTMLInputElement).value;
        const name = (document.getElementById('swal-name') as HTMLInputElement).value;
        
        if (!category || !svcNo || !rank || !name) {
          Swal.showValidationMessage('Please fill all fields');
          return null;
        }
        
        return { category, svcNo, rank, name };
      }
    });

    if (formValues) {
      Swal.fire({
        title: 'Adding personnel...',
        text: 'Please wait',
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        }
      });

      const success = await addPersonnel(formValues.category, {
        svcNo: formValues.svcNo,
        rank: formValues.rank,
        name: formValues.name,
        field: formValues.category,
      });

      if (success) {
        Swal.fire({
          icon: 'success',
          title: 'Personnel Added!',
          text: `${formValues.name} has been added to ${formValues.category}`,
          confirmButtonColor: "#2563eb",
        });
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Failed',
          text: 'Failed to add personnel. Service number may already exist.',
          confirmButtonColor: "#dc2626",
        });
      }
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
      
      // Confirmation before deletion
      const confirmResult = await Swal.fire({
        title: '⚠️ Confirm Deletion',
        html: `
          <div style="text-align: left; padding: 20px; background: #f9fafb; border-radius: 10px; margin: 10px 0;">
            <div style="font-size: 18px; font-weight: 700; color: #1f2937; margin-bottom: 12px;">
              ${person.rank} ${person.name}
            </div>
            <div style="color: #6b7280; margin-bottom: 8px;">🎖️ Service No: <strong>${person.svcNo}</strong></div>
            <div style="color: #6b7280; margin-bottom: 8px;">📁 Category: <strong>${person.category}</strong></div>
          </div>
          <div style="color: #dc2626; font-weight: 600; margin-top: 16px;">This action cannot be undone!</div>
        `,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#dc2626',
        cancelButtonColor: '#6b7280',
        confirmButtonText: '🗑️ Yes, Delete',
        cancelButtonText: 'Cancel'
      });

      if (confirmResult.isConfirmed) {
        Swal.fire({
          title: 'Deleting personnel...',
          text: 'Please wait',
          allowOutsideClick: false,
          didOpen: () => {
            Swal.showLoading();
          }
        });

        const success = await deletePersonnel(person.category, person.svcNo);

        if (success) {
          await Swal.fire({
            icon: 'success',
            title: '✅ Deleted Successfully!',
            text: `${person.name} has been removed from ${person.category}`,
            confirmButtonColor: "#10b981",
          });
        } else {
          await Swal.fire({
            icon: 'error',
            title: '❌ Failed',
            text: 'Failed to delete personnel.',
            confirmButtonColor: "#dc2626",
          });
        }
      }
    }
  }

  async function handleDeleteTool() {
    // Step 1: Select Category
    Swal.fire({
      title: 'Loading categories...',
      text: 'Please wait',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    const firebaseCategories = await getToolCategories();
    const staticCategories = getStaticToolCategories();
    
    // Merge categories with normalized tools array format
    const allCategories = new Map<string, { category: string; tools: NormalizedToolItem[] }>();
    
    (firebaseCategories as ToolCategoryData[]).concat(staticCategories as ToolCategoryData[]).forEach((cat: ToolCategoryData) => {
      if (!allCategories.has(cat.category)) {
        const normalized: { category: string; tools: NormalizedToolItem[] } = {
          category: cat.category,
          tools: Array.isArray(cat.tools) ? cat.tools : Object.values(cat.tools || {}).map((tool) => ({
            id: (tool as Record<string, unknown>).id as string,
            size: (tool as Record<string, unknown>).size as string | undefined,
            qty: (tool as Record<string, unknown>).qty as number | undefined,
          }))
        };
        allCategories.set(cat.category, normalized);
      } else {
        const existing = allCategories.get(cat.category);
        if (existing) {
          const existingToolsArray = existing.tools;
          const newToolsArray = Array.isArray(cat.tools) ? cat.tools : Object.values(cat.tools || {}).map((tool) => ({
            id: (tool as Record<string, unknown>).id as string,
            size: (tool as Record<string, unknown>).size as string | undefined,
            qty: (tool as Record<string, unknown>).qty as number | undefined,
          }));
          const mergedTools: NormalizedToolItem[] = [...existingToolsArray];
          newToolsArray.forEach((tool: NormalizedToolItem) => {
            if (!mergedTools.some((t: NormalizedToolItem) => t.id === tool.id)) {
              mergedTools.push(tool);
            }
          });
          allCategories.set(cat.category, { category: existing.category, tools: mergedTools });
        }
      }
    });

    const categories = Array.from(allCategories.values()).sort((a: { category: string; tools: NormalizedToolItem[] }, b: { category: string; tools: NormalizedToolItem[] }) => a.category.localeCompare(b.category));

    if (categories.length === 0) {
      Swal.fire({
        icon: 'info',
        title: 'No Categories Found',
        text: 'There are no tool categories available.',
        confirmButtonColor: "#2563eb",
      });
      return;
    }

    // Modern category selection UI
    const categoryHtml = `
      <style>
        .category-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 12px; padding: 10px; max-height: 450px; overflow-y: auto; }
        .category-card { padding: 20px; border: 2px solid #e5e7eb; border-radius: 12px; cursor: pointer; transition: all 0.3s; background: linear-gradient(135deg, #ffffff 0%, #f9fafb 100%); text-align: center; }
        .category-card:hover { border-color: #3b82f6; transform: translateY(-4px); box-shadow: 0 8px 16px rgba(59, 130, 246, 0.15); }
        .category-card.selected { border-color: #3b82f6; background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%); box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3); }
        .category-icon { font-size: 32px; margin-bottom: 8px; }
        .category-name { font-weight: 600; color: #1f2937; font-size: 14px; margin-bottom: 4px; }
        .category-count { font-size: 12px; color: #6b7280; }
      </style>
      <div class="category-grid">
        ${categories.map((cat, idx) => {
          let toolCount = 0;
          if (Array.isArray(cat.tools)) {
            toolCount = cat.tools.length;
          } else if (typeof cat.tools === 'object' && cat.tools !== null) {
            toolCount = Object.keys(cat.tools).length;
          }
          return `
            <div class="category-card" data-index="${idx}">
              <div class="category-icon">🔧</div>
              <div class="category-name">${cat.category}</div>
              <div class="category-count">${toolCount} tools</div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    const { value: categoryIndex } = await Swal.fire({
      title: '<div style="font-size: 24px; color: #1f2937;">🗂️ Select Tool Category</div>',
      html: categoryHtml,
      width: '800px',
      showCancelButton: true,
      confirmButtonColor: "#3b82f6",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Next →",
      cancelButtonText: "Cancel",
      didOpen: () => {
        const cards = document.querySelectorAll('.category-card');
        let selected: HTMLElement | null = null;

        cards.forEach((card) => {
          card.addEventListener('click', () => {
            if (selected) selected.classList.remove('selected');
            selected = card as HTMLElement;
            selected.classList.add('selected');
            const confirmBtn = Swal.getConfirmButton() as HTMLButtonElement;
            if (confirmBtn) confirmBtn.disabled = false;
          });
        });

        const confirmBtn = Swal.getConfirmButton() as HTMLButtonElement;
        if (confirmBtn) confirmBtn.disabled = true;
      },
      preConfirm: () => {
        const selected = document.querySelector('.category-card.selected');
        if (!selected) {
          Swal.showValidationMessage('Please select a category!');
          return null;
        }
        return selected.getAttribute('data-index');
      }
    });

    if (!categoryIndex) return;

    // Step 2: Select Tool from Category
    const selectedCategory = categories[parseInt(categoryIndex)];
    
    // Ensure tools is an array
    let tools = selectedCategory.tools;
    if (!Array.isArray(tools)) {
      if (typeof tools === 'object' && tools !== null) {
        tools = Object.values(tools);
      } else {
        tools = [];
      }
    }

    if (tools.length === 0) {
      Swal.fire({
        icon: 'info',
        title: 'No Tools Found',
        text: `There are no tools in ${selectedCategory.category}`,
        confirmButtonColor: "#2563eb",
      });
      return;
    }

    const toolsHtml = `
      <style>
        .search-box { width: 100%; padding: 12px 16px; border: 2px solid #e5e7eb; border-radius: 10px; font-size: 14px; margin-bottom: 16px; transition: all 0.3s; }
        .search-box:focus { outline: none; border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1); }
        .tools-grid { display: grid; gap: 10px; max-height: 400px; overflow-y: auto; padding: 5px; }
        .tool-card { padding: 16px; border: 2px solid #e5e7eb; border-radius: 10px; cursor: pointer; transition: all 0.3s; background: white; }
        .tool-card:hover { border-color: #10b981; transform: translateX(4px); box-shadow: 0 4px 12px rgba(16, 185, 129, 0.15); }
        .tool-card.selected { border-color: #3b82f6; background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%); box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3); }
        .tool-title { font-weight: 600; color: #1f2937; font-size: 15px; margin-bottom: 8px; }
        .tool-details { display: flex; gap: 16px; flex-wrap: wrap; font-size: 13px; color: #6b7280; }
        .tool-detail { display: flex; align-items: center; gap: 4px; }
      </style>
      <input type="text" class="search-box" placeholder="🔍 Search tools by description, size, or ID..." id="tool-search">
      <div class="tools-grid" id="tools-container">
        ${(tools as NormalizedToolItem[]).map((tool: NormalizedToolItem, idx: number) => `
          <div class="tool-card" data-index="${idx}" data-search="${tool.description?.toLowerCase() || ''} ${tool.size?.toLowerCase() || ''} ${tool.id?.toLowerCase() || ''}">
            <div class="tool-title">${tool.description || 'Unknown Tool'}</div>
            <div class="tool-details">
              <span class="tool-detail">📏 Size: <strong>${tool.size || '-'}</strong></span>
              <span class="tool-detail">📦 Qty: <strong>${tool.qty || 1}</strong></span>
            </div>
          </div>
        `).join('')}
      </div>
    `;

    const { value: toolIndex, isDismissed, dismiss } = await Swal.fire({
      title: `<div style="font-size: 24px; color: #1f2937;">🔧 Select Tool from ${selectedCategory.category}</div>`,
      html: toolsHtml,
      width: '700px',
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Delete Tool",
      cancelButtonText: "← Back",
      didOpen: () => {
        const searchInput = document.getElementById('tool-search') as HTMLInputElement;
        const toolCards = document.querySelectorAll('.tool-card');
        let selected: HTMLElement | null = null;

        searchInput?.addEventListener('input', (e) => {
          const searchTerm = (e.target as HTMLInputElement).value.toLowerCase();
          toolCards.forEach((card) => {
            const searchData = card.getAttribute('data-search') || '';
            (card as HTMLElement).style.display = searchData.includes(searchTerm) ? 'block' : 'none';
          });
        });

        toolCards.forEach((card) => {
          card.addEventListener('click', () => {
            if (selected) selected.classList.remove('selected');
            selected = card as HTMLElement;
            selected.classList.add('selected');
            const confirmBtn = Swal.getConfirmButton() as HTMLButtonElement;
            if (confirmBtn) confirmBtn.disabled = false;
          });
        });

        const confirmBtn = Swal.getConfirmButton() as HTMLButtonElement;
        if (confirmBtn) confirmBtn.disabled = true;
      },
      preConfirm: () => {
        const selected = document.querySelector('.tool-card.selected');
        if (!selected) {
          Swal.showValidationMessage('Please select a tool!');
          return null;
        }
        return selected.getAttribute('data-index');
      }
    });

    // If user clicked back button, restart the process
    if (isDismissed && dismiss === Swal.DismissReason.cancel) {
      return handleDeleteTool(); // Restart from category selection
    }

    if (toolIndex === null || toolIndex === undefined) return;

    const selectedTool = tools[parseInt(toolIndex)];

    // Confirmation
    const confirmResult = await Swal.fire({
      title: '⚠️ Confirm Deletion',
      html: `
        <div style="text-align: left; padding: 20px; background: #f9fafb; border-radius: 10px; margin: 10px 0;">
          <div style="font-size: 18px; font-weight: 700; color: #1f2937; margin-bottom: 12px;">
            ${selectedTool.description}
          </div>
          <div style="color: #6b7280; margin-bottom: 8px;">📏 Size: <strong>${selectedTool.size}</strong></div>
          <div style="color: #6b7280; margin-bottom: 8px;">🔖 ID: <strong>${selectedTool.id}</strong></div>
          <div style="color: #6b7280; margin-bottom: 8px;">📦 Category: <strong>${selectedCategory.category}</strong></div>
        </div>
        <div style="color: #dc2626; font-weight: 600; margin-top: 16px;">This action cannot be undone!</div>
      `,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6b7280',
      confirmButtonText: '🗑️ Yes, Delete',
      cancelButtonText: 'Cancel'
    });

    if (confirmResult.isConfirmed) {
      Swal.fire({
        title: 'Deleting tool...',
        text: 'Please wait',
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading()
      });

      const result = await deleteTool(selectedCategory.category, selectedTool.id);

      if (result.success) {
        await Swal.fire({
          icon: 'success',
          title: '✅ Deleted Successfully!',
          text: `${selectedTool.description} has been removed`,
          confirmButtonColor: "#10b981",
        });
      } else {
        await Swal.fire({
          icon: 'error',
          title: '❌ Failed',
          text: result.message || 'Failed to delete tool',
          confirmButtonColor: "#dc2626",
        });
      }
    }
  }

  // Show login modal if not logged in
  if (!isLoggedIn) {
    return <LoginModal page="admin" onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen admin-background">
      <div className="admin-content">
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
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-50 text-purple-600 hover:bg-purple-100 font-semibold transition-all duration-200"
                  >
                    {(() => {
                      const allPersonnel = getAllPersonnelFlat(personnelData) as Array<{ svcNo: string; photoUrl?: string; name?: string }>;
                      const currentUser = allPersonnel.find(p => p.svcNo === session?.svcNo);
                      return currentUser?.photoUrl ? (
                        <div className="w-6 h-6 rounded-full overflow-hidden ring-2 ring-purple-300">
                          <Image
                            src={currentUser.photoUrl}
                            alt={session?.name || "User"}
                            width={24}
                            height={24}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : (
                        <User className="w-4 h-4" />
                      );
                    })()}
                    <span className="max-w-[150px] truncate">
                      {session?.name || "Admin"}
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
                        <div className="flex items-center gap-3 mb-2">
                              {(() => {
                                    const allPersonnel = getAllPersonnelFlat(personnelData) as Array<{ svcNo: string; photoUrl?: string; name?: string }>;
                                    const currentUser = allPersonnel.find((p: { svcNo: string; photoUrl?: string; name?: string }) => p.svcNo === session?.svcNo);
                            return currentUser?.photoUrl ? (
                              <div className="w-12 h-12 rounded-full overflow-hidden ring-2 ring-purple-200">
                                <Image
                                  src={currentUser.photoUrl}
                                  alt={session?.name || "User"}
                                  width={48}
                                  height={48}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            ) : (
                              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                                {session?.name?.charAt(0) || "?"}
                              </div>
                            );
                          })()}
                          <div>
                            <p className="text-sm font-semibold text-gray-900">
                              {session?.name}
                            </p>
                            <p className="text-xs text-gray-500">
                              {session?.svcNo}
                            </p>
                          </div>
                        </div>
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
        <div className="bg-gradient-to-r from-slate-50 via-white to-slate-50 border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="py-3">
              <div className="flex gap-2 overflow-x-auto rounded-2xl bg-slate-100/80 p-2 shadow-inner">
                {tabs.map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-5 py-2.5 text-sm font-semibold whitespace-nowrap rounded-xl transition-all duration-200 ${
                      activeTab === tab
                        ? "bg-white text-slate-900 shadow-md border border-slate-200 ring-2 ring-sky-300"
                        : "text-slate-600 hover:text-slate-900 hover:bg-white/70"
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
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-4">
              Analytics Dashboard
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

          {/* Duty Distribution Chart */}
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

          {/* Debug Section - Tool Records */}
          {/* <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Debug: All Tool Records
          </h2>
          <div className="text-sm">
            {(() => {
              if (typeof window !== "undefined") {
                try {
                  const records = JSON.parse(
                    localStorage.getItem("attendance_tool_records") || "[]"
                  );
                  return (
                    <pre className="bg-gray-50 p-4 rounded overflow-auto">
                      {JSON.stringify(records, null, 2)}
                    </pre>
                  );
                } catch {
                  return (
                    <p className="text-red-500">Error reading tool records</p>
                  );
                }
              }
              return <p>Not available (server-side)</p>;
            })()}
          </div>
        </div> */}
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

          {activeTab === "Training Details" && (
            <div>
              {/* Header */}
              <div className="text-center mb-8">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent mb-4">
                  Training Details
                </h1>
                <p className="text-gray-600 text-lg">
                  View all training records and competency tracking
                </p>
              </div>

              {/* Training Records Display */}
              <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  All Training Records
                </h2>
                
                {trainingRecords.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-gray-500 text-lg">No training records found.</p>
                    <p className="text-gray-400 text-sm mt-2">Training records will appear here when submitted.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {trainingRecords.map((record) => (
                      <div 
                        key={record.id}
                        className="bg-gradient-to-r from-teal-50 to-cyan-50 rounded-xl p-6 border border-teal-200 hover:shadow-md transition-all duration-200"
                      >
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                          <div>
                            <p className="text-sm font-semibold text-gray-600 mb-1">Service Number</p>
                            <p className="text-lg font-bold text-gray-900">{record.serviceNumber}</p>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-600 mb-1">Rank</p>
                            <p className="text-lg font-bold text-gray-900">{record.rank}</p>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-600 mb-1">Name</p>
                            <p className="text-lg font-bold text-teal-700">{record.name}</p>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-600 mb-1">Syllabus No</p>
                            <p className="text-lg font-bold text-gray-900">{record.syllabusNo}</p>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-600 mb-1">Required Type Competency</p>
                            <p className="text-lg font-bold text-gray-900">{record.requiredTypeCompetency}</p>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-600 mb-1">Posted Date</p>
                            <p className="text-lg font-bold text-gray-900">{record.postedDate}</p>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-600 mb-1">Initial / Renewal</p>
                            <p className="text-lg font-bold text-gray-900">{record.initialRenewal}</p>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-600 mb-1">Last Competency Date &amp; Authority</p>
                            <p className="text-lg font-bold text-gray-900">{record.lastCompetencyDateAuthority}</p>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-600 mb-1">Instructors</p>
                            <p className="text-lg font-bold text-gray-900">{record.instructors}</p>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-600 mb-1">Duration</p>
                            <p className="text-lg font-bold text-gray-900">{record.duration}</p>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-600 mb-1">Submitted</p>
                            <p className="text-base text-gray-700">{new Date(record.timestamp).toLocaleString()}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Training Deletion Requests Section */}
              <div className="mt-8">
                <TrainingDeletionRequests />
              </div>
            </div>
          )}

          {activeTab === "Authority Request" && (
            <div>
              {/* Header */}
              <div className="text-center mb-8">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-4">
                  Authority Request
                </h1>
                <p className="text-gray-600 text-lg">
                  Manage authority requests and approvals
                </p>
              </div>
              
              {/* Tool Approval Requests */}
              <ToolApprovalRequests />
            </div>
          )}

          {activeTab === "Technician Management" && (
            <div>
              {/* Header */}
              <div className="text-center mb-8">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-4">
                  Technician Management
                </h1>
                <p className="text-gray-600 text-lg">
                  Manage technician assignments and schedules
                </p>
              </div>

              {/* Personnel Addition Requests */}
              <PersonnelAdditionRequests />

              {/* Personnel Deletion Requests */}
              <PersonnelDeletionRequests />
            </div>
          )}

          {activeTab === "Tool Inventory Management" && (
            <div>
              {/* Header */}
              <div className="text-center mb-8">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-4">
                  Tool Inventory Management
                </h1>
                <p className="text-gray-600 text-lg">
                  Manage tool inventory and tracking
                </p>
              </div>

              {/* Tool Addition Requests Section */}
              <div className="mb-8">
                <ToolAdditionRequests />
              </div>

              {/* Tool Deletion Requests Section */}
              <div className="mb-8">
                <ToolDeletionRequests />
              </div>
            </div>
          )}

          {activeTab === "ASR Details" && (
            <div>
              {/* Header */}
              <div className="text-center mb-8">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent mb-4">
                  ASR Details
                </h1>
                <p className="text-gray-600 text-lg">View ASR and Other Duty Crew Details</p>
              </div>
              {(() => {
                const sheet = getTodayASRSheets(asrSheets)[0];
                const statusConfig: Record<string, { label: string; color: string }> = {
                  pending_crew_chief:    { label: "Awaiting Crew Chief Review",       color: "bg-yellow-100 text-yellow-800 border-yellow-300" },
                  pending_duty_engineer: { label: "Awaiting Duty Engineer Approval",  color: "bg-blue-100 text-blue-800 border-blue-300" },
                  approved:              { label: "Approved by Duty Engineer",         color: "bg-green-100 text-green-800 border-green-300" },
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
                        <div className="flex justify-center mb-6">
                          <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-sm font-semibold ${statusConfig[sheet.status]?.color}`}>
                            {sheet.status === 'pending_crew_chief'    && <span>⏳</span>}
                            {sheet.status === 'pending_duty_engineer' && <span>🔄</span>}
                            {sheet.status === 'approved'              && <span>✅</span>}
                            {statusConfig[sheet.status]?.label}
                          </span>
                        </div>
                       
                        <div className="overflow-x-auto pb-8">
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
          )}
        </div>
      </div>
    </div>
  );
}
