"use client";
import React, { useState, useEffect } from "react";
import {
  addCheckInRecord as addCheckInRecordFirebase,
  addVisitorRecord,
  type VisitorRecord,
} from "@/lib/firebase-db";
import { useCheckInRecords, useVisitorRecords } from "@/lib/realtimeSync";
import { subscribeToToolRecords, type ToolRecordFirebase } from "@/lib/firebase-tools";
import { subscribeToPersonnel, type PersonnelData, type Personnel, preWarmPersonnelCache } from "@/lib/firebase-personnel";
import { subscribeToSpecialAuthorityRecords, type SpecialAuthorityToolRecord } from "@/lib/firebase-special-authority-tools";
import { onToolStateChange } from "@/lib/toolStateChange";
import {
  UserCheck,
  LogIn,
  LogOut,
  AlertCircle,
  Users,
  Clock,
  Search,
  ChevronDown,
  User,
} from "lucide-react";
import { CheckInOutGraph } from "@/features/admin/CheckInOutGraph";
import { CheckInOutRecordsTable } from "@/features/checkin/CheckInOutRecordsTable";
import Link from "next/link";
import Swal from "sweetalert2";
import Image from "next/image";
import LoginModal from "@/components/LoginModal";
import { getSessionForPage, clearSessionBySvcNo } from "@/lib/session";
import { clearPageSession, getPageSession, clearStaleSessions } from "@/lib/firebase-session";
import { getDailyPeriodStart } from "@/lib/statistics";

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

export default function CheckInPage() {
  // Use real-time check-in records from Firebase
  const checkInRecords = useCheckInRecords();

  // Authentication state
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [session, setSessionState] = useState<{
    name: string;
    svcNo: string;
  } | null>(null);

  // Removed department selection – we now show a unified list of all personnel
  const [selectedPerson, setSelectedPerson] = useState("");
  const [selectedPersonPhoto, setSelectedPersonPhoto] = useState<string | null>(null);
  const [isVisitorMode, setIsVisitorMode] = useState(false);
  const [dutyNumber, setDutyNumber] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  // Trigger re-evaluation when tools are returned
  const [toolStateUpdated, setToolStateUpdated] = useState(false);
  // Force refresh counter
  const [refreshCounter, setRefreshCounter] = useState(0);
  // Firebase tool records (shared across clients)
  const [toolRecords, setToolRecords] = useState<ToolRecordFirebase[]>([]);
  // Special authority tool records
  const [specialAuthorityRecords, setSpecialAuthorityRecords] = useState<SpecialAuthorityToolRecord[]>([]);
  // Visitor records (shared across clients)
  const visitorRecords = useVisitorRecords();
  // Personnel data - loaded from Firebase only
  const [personnelData, setPersonnelData] = useState<PersonnelData>({});
  // Current time for display (client-side only)
  const [currentTime, setCurrentTime] = useState<string>("");
  
  // Tab navigation state
  const [activeTab, setActiveTab] = useState<string>("Home");
  const tabs = ["Home", "Dashboard"];

  // Check login status on mount and validate Firebase session
  useEffect(() => {
    async function validateSession() {
      try {
        // First, clear any stale sessions older than 1 hour
        await clearStaleSessions(60 * 60 * 1000);
        
        // Check localStorage session
        const userSession = getSessionForPage("checkin");
        
        if (userSession) {
          // Verify that Firebase also has this session
          const firebaseSession = await getPageSession("checkin");
          
          if (firebaseSession && firebaseSession.svcNo === userSession.svcNo) {
            // Both localStorage and Firebase match - session is valid
            setIsLoggedIn(true);
            setSessionState({ name: userSession.name, svcNo: userSession.svcNo });
            setSelectedPerson(userSession.name);
          } else {
            // Firebase session doesn't match or doesn't exist, clear local session
            clearSessionBySvcNo(userSession.svcNo);
            setIsLoggedIn(false);
            setSessionState(null);
          }
        } else {
          // No local session found - check if there's an orphaned Firebase session
          const firebaseSession = await getPageSession("checkin");
          if (firebaseSession) {
            await clearPageSession("checkin");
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

  // Subscribe to Firebase tool records (real-time)
  useEffect(() => {
    const unsubscribe = subscribeToToolRecords((records) => {
      setToolRecords(records);
    });
    return unsubscribe;
  }, []);

  // Subscribe to special authority tool records (real-time)
  useEffect(() => {
    const unsubscribe = subscribeToSpecialAuthorityRecords((records) => {
      setSpecialAuthorityRecords(records);
    });
    return unsubscribe;
  }, []);

  // Subscribe to Firebase personnel updates (for newly added members)
  useEffect(() => {
    const unsubscribe = subscribeToPersonnel((firebaseData) => {
      if (firebaseData && Object.keys(firebaseData).length > 0) {
        // Use only Firebase data
        const mergedData: PersonnelData = {};
        
        // Convert Firebase object format to array format
        Object.entries(firebaseData).forEach(([category, categoryData]) => {
          if (typeof categoryData === 'object' && !Array.isArray(categoryData)) {
            // Firebase format: { svcNo: personnel }
            const personnelArray = Object.values(categoryData) as Personnel[];
            mergedData[category] = personnelArray;
          }
        });
        
        setPersonnelData(mergedData);
      } else {
        // No data in Firebase, show empty
        setPersonnelData({});
      }
    });
    return unsubscribe;
  }, []);

  // Update current time on client side only to avoid hydration mismatch
  useEffect(() => {
    setCurrentTime(new Date().toLocaleTimeString());
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Pre-warm personnel cache in background so login is fast
  useEffect(() => {
    preWarmPersonnelCache();
  }, []);

  // Force refresh when page becomes visible (handles same-tab navigation)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        setRefreshCounter((prev) => prev + 1);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  // Listen for tool state changes from other pages
  useEffect(() => {
    const cleanup = onToolStateChange((payload) => {
      // Trigger a re-render to update canCheckOut availability
      // Force a re-render
      setToolStateUpdated((prev) => !prev);
    });

    return cleanup;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Listen for localStorage changes from other tabs/pages
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "attendance_tool_records") {
        setToolStateUpdated((prev) => !prev);
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const normalizeText = React.useCallback((value: string | undefined | null) => {
    return (value || "").trim().toLowerCase().replace(/\s+/g, " ");
  }, []);

  const getSvcNoForName = React.useCallback((name: string) => {
    const normalizedName = normalizeText(name);
    const allPersonnel = getAllPersonnelFlat(personnelData);
    const person = allPersonnel.find((p) => normalizeText(p.name) === normalizedName);
    return person?.svcNo || "";
  }, [normalizeText, personnelData]);

  const getUnreturnedToolsForPerson = React.useCallback((name: string) => {
    const normalizedName = normalizeText(name);
    return toolRecords.filter(
      (r) => normalizeText(r.name) === normalizedName && r.takenAt && !r.returnedAt
    );
  }, [normalizeText, toolRecords]);

  const isToolUnderActiveSpecialAuthority = React.useCallback((name: string, toolName: string) => {
    const normalizedName = normalizeText(name);
    const normalizedToolName = normalizeText(toolName);
    const svcNo = getSvcNoForName(name);
    const normalizedSvcNo = normalizeText(svcNo);

    return specialAuthorityRecords.some((record) => {
      if (record.returnedAt) return false;

      const recordMatchesBySvcNo = !!normalizedSvcNo && normalizeText(record.svcNo) === normalizedSvcNo;
      const recordMatchesByName = normalizeText(record.name) === normalizedName;
      if (!recordMatchesBySvcNo && !recordMatchesByName) return false;

      const tools = Array.isArray(record.tools) ? record.tools : [];
      const returnedTools = Array.isArray(record.returnedTools) ? record.returnedTools : [];

      const hasTool = tools.some((tool) => normalizeText(tool) === normalizedToolName);
      if (!hasTool) return false;

      const alreadyReturned = returnedTools.some((tool) => normalizeText(tool) === normalizedToolName);
      return !alreadyReturned;
    });
  }, [getSvcNoForName, normalizeText, specialAuthorityRecords]);

  // Memoized canCheckOut that re-evaluates when tools are updated or records change
  const canCheckOutNow = React.useMemo(() => {
    if (!selectedPerson) {
      return false;
    }
    
    // CRITICAL: Check for unreturned tools using Firebase shared records
    const unreturnedTools = getUnreturnedToolsForPerson(selectedPerson);
    
    if (unreturnedTools.length > 0) {
      // Check if ALL unreturned tools are part of a special authority record
      const allAreSpecialAuthority = unreturnedTools.every((tool) => {
        return isToolUnderActiveSpecialAuthority(selectedPerson, tool.tool);
      });
      
      // If all unreturned tools are special authority, allow checkout
      if (!allAreSpecialAuthority) {
        return false;
      }
    }
    
    const userRecords = checkInRecords.filter((r) => r.name === selectedPerson);
    if (userRecords.length === 0) {
      return false;
    }
    const last = userRecords[userRecords.length - 1];
    const canCheckout = last.type === "checkin";
    return canCheckout;
    // refreshCounter and toolStateUpdated are intentionally included to force re-evaluation
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPerson, toolStateUpdated, checkInRecords, refreshCounter, toolRecords, specialAuthorityRecords, getUnreturnedToolsForPerson, isToolUnderActiveSpecialAuthority, normalizeText]);

  // Memoized current status that re-evaluates when check-in records change
  const currentStatus = React.useMemo((): "checked_out" | "checked_in" | "no_records" => {
    if (!selectedPerson) return "no_records";
    const userRecords = checkInRecords.filter((r) => r.name === selectedPerson);
    if (userRecords.length === 0) return "no_records";
    const last = userRecords[userRecords.length - 1];
    return last.type === "checkin" ? "checked_in" : "checked_out";
  }, [selectedPerson, checkInRecords]);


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
    const userSession = getSessionForPage("checkin");
    if (userSession) {
      setIsLoggedIn(true);
      setSessionState({ name: userSession.name, svcNo: userSession.svcNo });
      // Auto-select the logged-in user
      setSelectedPerson(userSession.name);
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
        try {
          await clearPageSession("checkin");
        } catch (firebaseError) {
          console.error("⚠️ Firebase session clear failed:", firebaseError);
          // Continue with local cleanup even if Firebase fails
        }
        
        // Step 2: Verify Firebase session is actually cleared
        const verifySession = await getPageSession("checkin");
        if (verifySession) {
          console.error("⚠️ Warning: Firebase session still exists after clear attempt");
          // Try clearing again with force
          try {
            await clearPageSession("checkin");
          } catch (retryError) {
            console.error("⚠️ Retry failed:", retryError);
          }
        }
        
        // Step 3: Clear local storage session
        if (session?.svcNo) {
          clearSessionBySvcNo(session.svcNo);
        }
        
        // Step 4: Update component state
        setIsLoggedIn(false);
        setSessionState(null);
        setSelectedPerson("");
        setDutyNumber("");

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
        // Show error but still log out locally
        Swal.fire({
          icon: "warning",
          title: "Partial Logout",
          text: "Logged out locally. If you see issues, please refresh the page.",
          confirmButtonColor: "#f59e0b",
        });
        
        // Force local logout even on error
        if (session?.svcNo) clearSessionBySvcNo(session.svcNo);
        setIsLoggedIn(false);
        setSessionState(null);
        setSelectedPerson("");
        setDutyNumber("");
      }
    }
  }

  // Check if the user has any tools taken that are not yet returned.
  // Uses Firebase shared tool records
  // Allows checkout if unreturned tools are special authority tools
  function hasUnreturnedTools(name: string): boolean {
    if (!name) return false;
    const unreturned = getUnreturnedToolsForPerson(name);
    
    if (unreturned.length === 0) return false;
    
    // Check if ALL unreturned tools are part of a special authority record
    const allAreSpecialAuthority = unreturned.every((tool) => {
      return isToolUnderActiveSpecialAuthority(name, tool.tool);
    });
    
    // If all unreturned tools are special authority, allow checkout (don't show warning)
    if (allAreSpecialAuthority) {
      return false;
    }
    
    // Otherwise, block checkout
    return true;
  }

  // Flatten all personnel across every department and apply search filtering
  function getFilteredPersonnel() {
    const allPersonnel = getAllPersonnelFlat(personnelData)
      .filter(person => person && person.name && person.rank && person.svcNo);
    
    if (!searchTerm) return allPersonnel;
    return allPersonnel.filter(
      (person) =>
        person.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        person.rank.toLowerCase().includes(searchTerm.toLowerCase()) ||
        person.svcNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (person.field &&
          person.field.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }

  const activeVisitors = React.useMemo(() => {
    const sorted = [...visitorRecords].sort(
      (a, b) => (a.timestamp || 0) - (b.timestamp || 0)
    );
    const latestBySvcNo = new Map<string, VisitorRecord>();

    sorted.forEach((record) => {
      latestBySvcNo.set(record.svcNo, record);
    });

    return Array.from(latestBySvcNo.values()).filter(
      (record) => record.type === "checkin"
    );
  }, [visitorRecords]);

  async function promptVisitorDetails() {
    const result = await Swal.fire({
      title: "Visitor Details",
      html: `
        <div class="text-left space-y-3">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">SVC Number</label>
            <input id="visitor-svcno" class="swal2-input" placeholder="Enter SVC number" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Pass Number</label>
            <input id="visitor-pass-number" class="swal2-input" placeholder="Enter pass number" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Rank</label>
            <input id="visitor-rank" class="swal2-input" placeholder="Enter rank" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <input id="visitor-name" class="swal2-input" placeholder="Enter name" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Trade</label>
            <input id="visitor-trade" class="swal2-input" placeholder="Enter trade" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Remark</label>
            <input id="visitor-remark" class="swal2-input" placeholder="Enter remark" />
          </div>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: "Save Visitor",
      confirmButtonColor: "#2563eb",
      preConfirm: () => {
        const svcNo = (document.getElementById("visitor-svcno") as HTMLInputElement)
          ?.value.trim();
        const passNumber = (document.getElementById("visitor-pass-number") as HTMLInputElement)
          ?.value.trim();
        const rank = (document.getElementById("visitor-rank") as HTMLInputElement)
          ?.value.trim();
        const name = (document.getElementById("visitor-name") as HTMLInputElement)
          ?.value.trim();
        const trade = (document.getElementById("visitor-trade") as HTMLInputElement)
          ?.value.trim();
        const remark = (document.getElementById("visitor-remark") as HTMLInputElement)
          ?.value.trim();

        if (!svcNo || !passNumber || !rank || !name || !trade || !remark) {
          Swal.showValidationMessage("Please fill in all fields.");
          return null;
        }

        return { svcNo, passNumber, rank, name, trade, remark };
      },
    });

    if (!result.isConfirmed || !result.value) {
      return null;
    }

    return result.value as {
      svcNo: string;
      passNumber: string;
      rank: string;
      name: string;
      trade: string;
      remark: string;
    };
  }

  const canCheckInAction = isVisitorMode
    ? true
    : Boolean(selectedPerson && currentStatus !== "checked_in");

  const canCheckOutAction = isVisitorMode
    ? activeVisitors.length > 0
    : Boolean(selectedPerson && canCheckOutNow);

  async function handleCheck(type: "checkin" | "checkout") {
    try {
      const { date: periodDate } = getDailyPeriodStart();

      if (isVisitorMode) {
        if (type === "checkin") {
          const details = await promptVisitorDetails();
          if (!details) return;

          const success = await addVisitorRecord({
            ...details,
            date: periodDate,
            type: "checkin",
          });

          if (!success) {
            Swal.fire({
              icon: "error",
              title: "Visitor Check-In Failed",
              text: "Failed to record visitor check-in. Please try again.",
            });
            return;
          }

          Swal.fire({
            icon: "success",
            title: "Visitor Checked In",
            text: `${details.name} has been checked in successfully.`,
            confirmButtonColor: "#2563eb",
          });
          return;
        }

        if (activeVisitors.length === 0) {
          Swal.fire({
            icon: "warning",
            title: "No Active Visitors",
            text: "There are no visitors currently checked in.",
          });
          return;
        }

        const options = activeVisitors.reduce<Record<string, string>>(
          (acc, visitor) => {
            acc[visitor.svcNo] = `${visitor.name} (${visitor.svcNo})`;
            return acc;
          },
          {}
        );

        const selection = await Swal.fire({
          title: "Select Visitor",
          input: "select",
          inputOptions: options,
          inputPlaceholder: "Choose a visitor",
          showCancelButton: true,
          confirmButtonText: "Check Out",
          confirmButtonColor: "#16a34a",
          preConfirm: (value) => {
            if (!value) {
              Swal.showValidationMessage("Please select a visitor.");
            }
            return value;
          },
        });

        if (!selection.isConfirmed || !selection.value) return;

        const selected = activeVisitors.find(
          (visitor) => visitor.svcNo === selection.value
        );

        if (!selected) {
          Swal.fire({
            icon: "error",
            title: "Visitor Not Found",
            text: "Unable to find the selected visitor.",
          });
          return;
        }

        const success = await addVisitorRecord({
          svcNo: selected.svcNo,
          passNumber: selected.passNumber,
          rank: selected.rank,
          name: selected.name,
          trade: selected.trade,
          remark: selected.remark,
          date: periodDate,
          type: "checkout",
        });

        if (!success) {
          Swal.fire({
            icon: "error",
            title: "Visitor Check-Out Failed",
            text: "Failed to record visitor check-out. Please try again.",
          });
          return;
        }

        Swal.fire({
          icon: "success",
          title: "Visitor Checked Out",
          text: `${selected.name} has been checked out successfully.`,
          confirmButtonColor: "#16a34a",
        });
        return;
      }
      
      if (!selectedPerson) {
        Swal.fire({
          icon: "warning",
          title: "No Personnel Selected",
          text: "Please select a category and personnel.",
        });
        return;
      }
      
      // IMMEDIATE CHECK: Block checkout if unreturned tools exist (unless special authority)
      if (type === "checkout") {
        const unreturnedTools = getUnreturnedToolsForPerson(selectedPerson);
        
        if (unreturnedTools.length > 0) {
          // Check if ALL unreturned tools are part of a special authority record
          const allAreSpecialAuthority = unreturnedTools.every((tool) => {
            return isToolUnderActiveSpecialAuthority(selectedPerson, tool.tool);
          });
          
          // If all unreturned tools are special authority, allow checkout
          if (allAreSpecialAuthority) {
          } else {
            const toolList = unreturnedTools.map(t => t.tool).join(", ");
            console.error("❌❌❌ CHECKOUT BLOCKED - UNRETURNED TOOLS:", toolList);
            
            Swal.fire({
              icon: "error",
              title: "Cannot Check Out",
              html: `<strong>${selectedPerson}</strong> has ${unreturnedTools.length} unreturned tool(s):<br/><br/><strong>${toolList}</strong><br/><br/>Please return all tools before checking out.`,
              confirmButtonColor: "#dc2626",
            });
            return;
          }
        }
      }
      if (type === "checkin" && dutyNumber.trim() === "") {
        Swal.fire({
          icon: "warning",
          title: "No Number Provided",
          text: "Enter a pass number before checking in.",
        });
        return;
      }
      if (
        type === "checkin" &&
        currentStatus === "checked_in"
      ) {
        Swal.fire({
          icon: "warning",
          title: "Already Checked In",
          text: `${selectedPerson} is already checked in. Please check out first before checking in again.`,
        });
        return;
      }
      if (type === "checkout" && !canCheckOutNow) {
        const hasTools = hasUnreturnedTools(selectedPerson);
        const isCheckedIn = currentStatus === "checked_in";
        
        let errorMessage = "";
        if (hasTools && !isCheckedIn) {
          errorMessage = "You must check in and return all tools before checking out.";
        } else if (hasTools) {
          errorMessage = "You must return all borrowed tools before checking out.";
        } else if (!isCheckedIn) {
          errorMessage = "You must be checked in before checking out.";
        } else {
          errorMessage = "Cannot check out at this time.";
        }
        
        Swal.fire({
          icon: "warning",
          title: "Cannot Check Out",
          text: errorMessage,
        });
        return;
      }
      
      // DOUBLE-CHECK: Prevent checkout if unreturned tools exist (unless special authority)
      if (type === "checkout") {
        const unreturnedTools = getUnreturnedToolsForPerson(selectedPerson);
        
        if (unreturnedTools.length > 0) {
          // Check if ALL unreturned tools are part of a special authority record
          const allAreSpecialAuthority = unreturnedTools.every((tool) => {
            return isToolUnderActiveSpecialAuthority(selectedPerson, tool.tool);
          });
          
          // If all unreturned tools are special authority, allow checkout
          if (allAreSpecialAuthority) {
          } else {
            const toolList = unreturnedTools.map(t => t.tool).join(", ");
            Swal.fire({
              icon: "error",
              title: "Checkout Blocked",
              html: `<strong>${selectedPerson}</strong> has unreturned tools:<br/><br/><strong>${toolList}</strong><br/><br/>Please return all tools before checking out.`,
            });
            return;
          }
        }
      }
      
      // Add record to Firebase
      const success = await addCheckInRecordFirebase({
        name: selectedPerson,
        date: periodDate,
        type,
        dutyNumber: type === "checkin" ? dutyNumber.trim() : undefined,
      });

      if (!success) {
        Swal.fire({
          icon: "error",
          title: "Check-In Failed",
          text: "Failed to record check-in. Please try again.",
        });
        return;
      }
      Swal.fire({
        icon: "success",
        title:
          type === "checkin" ? "Check-In Successful" : "Check-Out Successful",
        text: `${selectedPerson} has been ${
          type === "checkin" ? "checked in" : "checked out"
        } successfully.`,
        confirmButtonColor: "#2563eb",
      });
      if (type === "checkout") {
        // Reset duty number after session ends
        setDutyNumber("");
      }
    } catch (error) {
      console.error("❌ CheckInPage: Error during check-in/out:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "An error occurred. Please try again.",
      });
    }
  }

  return (
    <div className="min-h-screen page-logo-bg">
      {/* Login Modal */}
      {!isLoggedIn && (
        <LoginModal page="checkin" onLoginSuccess={handleLoginSuccess} />
      )}
      <div className="page-content">
        {/* Modern Navigation */}
        <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-200 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center space-x-2">
                <Image
                  src="/logo.jpeg"
                  alt="Logo"
                  width={500}
                  height={500}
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
                    {(() => {
                      const allPersonnel = getAllPersonnelFlat(personnelData);
                      const currentUser = allPersonnel.find(p => p.svcNo === session?.svcNo);
                      return currentUser?.photoUrl ? (
                        <div className="w-6 h-6 rounded-full overflow-hidden ring-2 ring-blue-300">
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
                      {session?.name || "User"}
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
                            const allPersonnel = getAllPersonnelFlat(personnelData);
                            const currentUser = allPersonnel.find(p => p.svcNo === session?.svcNo);
                            return currentUser?.photoUrl ? (
                              <div className="w-12 h-12 rounded-full overflow-hidden ring-2 ring-blue-200">
                                <Image
                                  src={currentUser.photoUrl}
                                  alt={session?.name || "User"}
                                  width={48}
                                  height={48}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            ) : (
                              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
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
        <div className="bg-gradient-to-r from-blue-50 via-white to-indigo-50 border-b border-blue-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="py-3">
              <div className="flex gap-2 overflow-x-auto rounded-2xl bg-blue-100/70 p-2 shadow-inner">
                {tabs.map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-5 py-2.5 text-sm font-semibold whitespace-nowrap rounded-xl transition-all duration-200 ${
                      activeTab === tab
                        ? "bg-white text-blue-900 shadow-md border border-blue-200 ring-2 ring-blue-300"
                        : "text-blue-700 hover:text-blue-900 hover:bg-white/70"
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
        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-6">
              <div className="flex items-center justify-center space-x-3">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <UserCheck className="w-6 h-6 text-white" />
                </div>
                <div className="text-center">
                  <h1 className="text-2xl font-bold text-white">
                    Attendance Management
                  </h1>
                  <p className="text-blue-100 text-sm">
                    Check in or out to track your work hours
                  </p>
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="p-8">
              {/* Unified Personnel Selection */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Select Personnel
                </label>

                <div className="mb-4 flex items-center gap-3">
                  <input
                    id="visitor-mode"
                    type="checkbox"
                    checked={isVisitorMode}
                    onChange={(e) => {
                      const enabled = e.target.checked;
                      setIsVisitorMode(enabled);
                      
                      if (enabled) {
                        // Clear personnel selection when entering visitor mode
                        setSelectedPerson("");
                        setSelectedPersonPhoto(null);
                        setDutyNumber("");
                      }
                    }}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <label htmlFor="visitor-mode" className="text-sm font-semibold text-gray-700">
                    Visitor Mode (check in/out visitors)
                  </label>
                </div>

                  <div className={`border border-gray-300 rounded-lg bg-white overflow-hidden ${
                    isVisitorMode ? "opacity-50 pointer-events-none" : ""
                  }`}>
                  {/* Search Input Header */}
                  <div className="relative border-b border-gray-200">
                    <input
                      type="text"
                      placeholder="Search by name, rank, or service number..."
                      className="w-full px-4 py-3 pl-10 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      disabled={isVisitorMode}
                    />
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  </div>

                  {/* Results Count */}
                  <div className="px-4 py-2 bg-gray-50 border-b border-gray-200">
                    <span className="text-sm text-gray-600">
                      {getFilteredPersonnel().length} matching personnel
                    </span>
                  </div>

                  {/* Personnel List */}
                  <div className="max-h-[400px] overflow-y-auto">
                    {getFilteredPersonnel().length > 0 ? (
                      <div className="divide-y divide-gray-100">
                        {getFilteredPersonnel().map((person) => (
                          <div className="flex justify-between w-full" key={`${person.svcNo}-${person.name}`}>
                            {/* Person Row */}
                            <div
                              className={`flex items-center p-4 w-full hover:bg-blue-50 cursor-pointer transition-colors ${
                                selectedPerson === person.name
                                  ? "bg-blue-50 border-l-4 border-blue-500"
                                  : ""
                              }`}
                              onClick={() => {
                                setSelectedPerson(person.name);
                                setSelectedPersonPhoto(person.photoUrl || null);
                                // Get the last check-in record for this person to retrieve their pass number
                                const userRecords = checkInRecords.filter((r) => r.name === person.name);
                                if (userRecords.length > 0) {
                                  const lastRecord = userRecords[userRecords.length - 1];
                                  // If they're currently checked in, show their pass number
                                  if (lastRecord.type === "checkin" && lastRecord.dutyNumber) {
                                    setDutyNumber(lastRecord.dutyNumber);
                                  } else {
                                    setDutyNumber("");
                                  }
                                } else {
                                  setDutyNumber("");
                                }
                              }}
                            >
                              {person.photoUrl ? (
                                <div className="w-12 h-12 rounded-lg overflow-hidden mr-4 ring-2 ring-blue-200">
                                  <Image
                                    src={person.photoUrl}
                                    alt={person.name}
                                    width={48}
                                    height={48}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                              ) : (
                                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-lg mr-4">
                                  {person.name?.charAt(0) || "?"}
                                </div>
                              )}
                              <div className="flex-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="inline-flex px-2 py-1 text-xs font-semibold bg-gray-100 text-gray-800 rounded-full">
                                    {person.rank}
                                  </span>
                                  <span className="text-sm text-gray-500">
                                    {person.svcNo}
                                  </span>
                                  {person.comLevel && (
                                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                      person.comLevel === "N/A" 
                                        ? "bg-red-100 text-red-800" 
                                        : "bg-green-100 text-green-800"
                                    }`}>
                                      {person.comLevel}
                                    </span>
                                  )}
                                </div>
                                <p className="font-semibold text-gray-900 mt-1">
                                  {person.name}
                                </p>
                                {person.field && (
                                  <p className="text-xs text-gray-500 mt-0.5">
                                    {person.field}
                                  </p>
                                )}
                              </div>
                              {selectedPerson === person.name && (
                                <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                                  <div className="w-2 h-2 bg-white rounded-full"></div>
                                </div>
                              )}
                            </div>

                            {/* Expanded Details for Selected Person */}
                            {selectedPerson === person.name && (
                              <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 border-l-4 border-blue-500">
                                <div className="flex items-center gap-6">
                                  {selectedPersonPhoto ? (
                                    <div className="w-50 h-50 rounded-xl overflow-hidden ring-4 ring-blue-300 shadow-lg">
                                      <Image
                                        src={selectedPersonPhoto}
                                        alt={selectedPerson}
                                        width={120}
                                        height={120}
                                        className="w-full h-full object-cover"
                                      />
                                    </div>
                                  ) : (
                                    <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl flex items-center justify-center text-white font-bold text-4xl ring-4 ring-blue-300 shadow-lg">
                                      {selectedPerson?.charAt(0) || "?"}
                                    </div>
                                  )}
                                  <div className="flex-1 space-y-3">
                                    {/* Name - Primary Info */}
                                    <div>
                                      <h2 className="text-3xl font-bold text-gray-900 mb-1">
                                        {selectedPerson}
                                      </h2>
                                      {/* p className="text-sm text-blue-600 font-medium">✓ Selected Personnel</p> */}
                                    </div>

                                    {/* Service Details Grid */}
                                    <div className="grid grid-cols-2 gap-3">
                                      {/* Service Number */}
                                      <div className="bg-white rounded-lg p-3 border border-gray-200">
                                        <p className="text-xs text-gray-500 font-medium mb-1">Service Number</p>
                                        <p className="text-base font-bold text-gray-900">{person.svcNo}</p>
                                      </div>

                                      {/* Rank */}
                                      <div className="bg-white rounded-lg p-3 border border-gray-200">
                                        <p className="text-xs text-gray-500 font-medium mb-1">Rank</p>
                                        <p className="text-base font-bold text-gray-900">{person.rank}</p>
                                      </div>

                                      {/* Field */}
                                      <div className="bg-white rounded-lg p-3 border border-gray-200">
                                        <p className="text-xs text-gray-500 font-medium mb-1">Trade</p>
                                        <p className="text-base font-bold text-gray-900">{person.field || "Not specified"}</p>
                                      </div>

                                      {/* COM Level */}
                                      <div className={`rounded-lg p-3 border-2 ${
                                        person.comLevel === "N/A" 
                                          ? "bg-red-50 border-red-300" 
                                          : "bg-green-50 border-green-300"
                                      }`}>
                                        <p className={`text-xs font-medium mb-1 ${
                                          person.comLevel === "N/A"
                                            ? "text-red-700"
                                            : "text-green-700"
                                        }`}>
                                          COM Level
                                        </p>
                                        <p className={`text-base font-bold ${
                                          person.comLevel === 'N/A' 
                                            ? 'text-red-900' 
                                            : 'text-green-900'
                                        }`}>
                                          {person.comLevel && person.comLevel !== "N/A" ? person.comLevel : "Not Available"}
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-8 text-center text-gray-500">
                        <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                        <p>No personnel found matching your search</p>
                        <p className="text-sm">Try different search terms</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Pass Number Input */}
              {selectedPerson && (
                <div className="mb-6">
                  <label
                    htmlFor="duty-number"
                    className="block text-sm font-semibold text-gray-700 mb-2"
                  >
                    Pass Number
                  </label>
                  <input
                    id="duty-number"
                    type="text"
                    placeholder="Enter number (e.g. 120 or JOB-45)"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 font-medium"
                    value={dutyNumber}
                    onChange={(e) => setDutyNumber(e.target.value)}
                    disabled={currentStatus === "checked_in"}
                  />
                  {currentStatus === "checked_in" && (
                    <p className="text-xs text-gray-500 mt-1">
                      Pass number locked for this active session.
                    </p>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <button
                  className={`flex items-center justify-center gap-3 px-6 py-4 rounded-xl font-semibold text-lg transition-all duration-200 ${
                    canCheckInAction
                      ? "bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 shadow-lg hover:shadow-xl transform hover:scale-105"
                      : "bg-gray-100 text-gray-400 cursor-not-allowed"
                  }`}
                  onClick={() => handleCheck("checkin")}
                  disabled={!canCheckInAction}
                >
                  <LogIn className="w-5 h-5" />
                  <span>{isVisitorMode ? "Visitor Check In" : "Check In"}</span>
                </button>
                <button
                  className={`flex items-center justify-center gap-3 px-6 py-4 rounded-xl font-semibold text-lg transition-all duration-200 ${
                    canCheckOutAction
                      ? "bg-gradient-to-r from-green-600 to-green-700 text-white hover:from-green-700 hover:to-green-800 shadow-lg hover:shadow-xl transform hover:scale-105"
                      : "bg-gray-100 text-gray-400 cursor-not-allowed"
                  }`}
                  onClick={() => handleCheck("checkout")}
                  disabled={!canCheckOutAction}
                >
                  <LogOut className="w-5 h-5" />
                  <span>{isVisitorMode ? "Visitor Check Out" : "Check Out"}</span>
                </button>
              </div>

              {/* Status Messages */}
              {selectedPerson &&
                currentStatus === "checked_in" && (
                  <div className="flex items-center gap-3 p-4 bg-yellow-50 border border-yellow-200 rounded-lg mb-4">
                    <AlertCircle className="w-5 h-5 text-yellow-500" />
                    <div>
                      <p className="text-yellow-700 font-semibold">
                        Already Checked In
                      </p>
                      <p className="text-yellow-600 text-sm">
                        This personnel is currently checked in. They must check
                        out before checking in again.
                      </p>
                    </div>
                  </div>
                )}

              {selectedPerson && hasUnreturnedTools(selectedPerson) && (
                <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg mb-4">
                  <AlertCircle className="w-5 h-5 text-red-500" />
                  <div>
                    <p className="text-red-700 font-semibold">
                      Unreturned Tools
                    </p>
                    <p className="text-red-600 text-sm">
                      You must return all tools before checking out.
                    </p>
                  </div>
                </div>
              )}

              {/* Current Time Display */}
              <div className="flex items-center justify-center gap-2 text-gray-500 text-sm mt-6">
                <Clock className="w-4 h-4" />
                <span>Current time: {currentTime}</span>
              </div>
            </div>
          </div>
        </div>
        )}

        {/* Dashboard Tab */}
        {activeTab === "Dashboard" && (
          <div className="space-y-8">
            {/* Graph Section */}
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <CheckInOutGraph />
            </div>

            {/* Table Section */}
            <CheckInOutRecordsTable
              checkInRecords={checkInRecords}
              visitorRecords={visitorRecords}
            />
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
