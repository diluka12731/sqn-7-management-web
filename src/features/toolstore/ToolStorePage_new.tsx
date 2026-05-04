"use client";
import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import BrandImage from "@/components/BrandImage";
import {
  getToolRecords,
  addToolRecord,
  updateToolRecord,
} from "@/lib/tools";
import {
  addToolRecordFirebase,
  updateToolRecordFirebase,
  subscribeToToolCategories,
  subscribeToToolRecords,
  getToolCategories,
  addNewToolCategory,
  type ToolItem,
  type ToolRecordFirebase,
} from "@/lib/firebase-tools";
import {
  createApprovalRequest,
  subscribeToApprovalRequests,
  createDeletionRequest,
  createToolAdditionRequest,
  createCorrosionCheckRequest,
  createDailyToolCheckRequest,
  getApprovalRequest,
} from "@/lib/firebase-approvals";
import { subscribeToPersonnel, type PersonnelData, type Personnel } from "@/lib/firebase-personnel";
import { personnelData as staticPersonnelData } from "@/lib/personnel";
import { getToolCategories as getStaticToolCategories } from "@/lib/tools";
import { useCheckInRecords } from "@/lib/realtimeSync";
import { dispatchToolStateChange } from "@/lib/toolStateChange";
import Swal from "sweetalert2";
import type { ToolRecord } from "@/lib/tools";
import {
  Search,
  Package,
  Users,
  CheckCircle,
  AlertTriangle,
  AlertCircle,
  LogOut,
  ChevronDown,
  User,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import LoginModal from "@/components/LoginModal";
import { getSessionForPage, clearSessionBySvcNo } from "@/lib/session";
import { clearPageSession, getPageSession, clearStaleSessions, subscribeToAllSessions, type SessionData } from "@/lib/firebase-session";
import { ToolIssueReturnGraph, ToolActivityTable } from "./ToolIssueReturnGraph";
import CalibrationToolTable from "@/components/CalibrationToolTable";
import {
  addIndependentCheck,
  deleteIndependentCheck,
  subscribeToIndependentChecks,
  type IndependentCheckEntry,
} from "@/lib/firebase-independent-check";
import {
  deleteCorrosionCheck,
  subscribeToCorrosionChecks,
  type CorrosionCheckEntry,
} from "@/lib/firebase-corrosion-check";
import {
  subscribeToDailyToolChecks,
  deleteDailyToolCheck,
  type DailyToolCheckEntry,
} from "@/lib/firebase-daily-tool-check";
import {
  subscribeToSpecialAuthorityRecords,
  enableToolReturnForPerson,
  updateSpecialAuthorityRecordReturn,
  deleteSpecialAuthorityRecord,
  type SpecialAuthorityToolRecord,
} from "@/lib/firebase-special-authority-tools";
import {
  DEFAULT_TOOL_OUT_LOCATIONS,
  ensureDefaultToolstoreLocations,
  subscribeToToolstoreLocations,
} from "@/lib/firebase-tool-locations";

interface PersonnelDisplay {
  name: string;
  rank: string;
  svcNo: string;
  photoUrl?: string;
  field?: string;
  comLevel?: string;
}

export default function ToolStorePage() {
  const checkInRecords = useCheckInRecords();

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [session, setSessionState] = useState<{
    name: string;
    svcNo: string;
  } | null>(null);

  const [selectedName, setSelectedName] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTools, setSelectedTools] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] =
    useState<string>("Tool Board 1");
  const [selectedReturnTool, setSelectedReturnTool] = useState("");
  const [activeTools, setActiveTools] = useState<string[]>([]);
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);
  const [previewToolName, setPreviewToolName] = useState<string | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<string>("SUH 548");
  const [toolOutLocations, setToolOutLocations] = useState<string[]>(
    DEFAULT_TOOL_OUT_LOCATIONS
  );
  const [showReturnConfirm, setShowReturnConfirm] = useState(false);
  const [toolToReturn, setToolToReturn] = useState<{
    name: string;
    imageUrl: string | null;
  } | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [showActiveTools, setShowActiveTools] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [personnelData, setPersonnelData] = useState<PersonnelData>(staticPersonnelData);
  interface ToolCategory {
    category: string;
    tools: ToolItem[];
  }

  const [toolCategories, setToolCategories] = useState<ToolCategory[]>(() => {
    const cats = getStaticToolCategories();
    return cats.map(c => ({ category: c.category, tools: Array.isArray(c.tools) ? c.tools : Object.values(c.tools || {}) }));
  });
  const [firebaseToolRecords, setFirebaseToolRecords] = useState<ToolRecordFirebase[]>([]);
  const [specialAuthorityMode, setSpecialAuthorityMode] = useState(false);
  const [pendingApproval, setPendingApproval] = useState<string | null>(null);
  const [approvalStatus, setApprovalStatus] = useState<"none" | "pending" | "approved" | "rejected">("none");
  const [selectedApprover, setSelectedApprover] = useState<"OCM" | "Duty Engineer">("OCM");
  const [approvalRemark, setApprovalRemark] = useState<string>("");
  const approvalActionInProgressRef = React.useRef<string | null>(null);
  
  const [selectedInspector, setSelectedInspector] = useState<string>("JNCO I/C");
  const [inspectorRemark, setInspectorRemark] = useState<string>("");
  const [savedRemarks, setSavedRemarks] = useState<IndependentCheckEntry[]>([]);

  const [corrosionSvcSearch, setCorrosionSvcSearch] = useState<string>("");
  const [corrosionSvcResults, setCorrosionSvcResults] = useState<{ svcNo: string; rank: string; name: string }[]>([]);
  const [corrosionSvcDropdownOpen, setCorrosionSvcDropdownOpen] = useState<boolean>(false);
  const [corrosionSelectedPerson, setCorrosionSelectedPerson] = useState<{ svcNo: string; rank: string; name: string } | null>(null);
  const [corrosionServiceNumber, setCorrosionServiceNumber] = useState<string>("");
  const [corrosionCategory, setCorrosionCategory] = useState<string[]>([]);
  const [corrosionCategorySearch, setCorrosionCategorySearch] = useState<string>("");
  const [corrosionRemark, setCorrosionRemark] = useState<string>("");
  const [savedCorrosionChecks, setSavedCorrosionChecks] = useState<CorrosionCheckEntry[]>([]);

  const [dailyToolSvcSearch, setDailyToolSvcSearch] = useState<string>("");
  const [dailyToolSvcResults, setDailyToolSvcResults] = useState<{ svcNo: string; rank: string; name: string }[]>([]);
  const [dailyToolSvcDropdownOpen, setDailyToolSvcDropdownOpen] = useState<boolean>(false);
  const [dailyToolSelectedPerson, setDailyToolSelectedPerson] = useState<{ svcNo: string; rank: string; name: string } | null>(null);
  const [dailyToolRemark, setDailyToolRemark] = useState<string>("");
  const [savedDailyToolChecks, setSavedDailyToolChecks] = useState<DailyToolCheckEntry[]>([]);

  const [specialAuthorityRecords, setSpecialAuthorityRecords] = useState<SpecialAuthorityToolRecord[]>([]);

  const [, setActiveSessions] = useState<Record<string, SessionData | null>>({});

  useEffect(() => {
    const unsubscribe = subscribeToToolstoreLocations((locations: string[]) => {
      setToolOutLocations(
        locations.length > 0 ? locations : DEFAULT_TOOL_OUT_LOCATIONS
      );
    });

    ensureDefaultToolstoreLocations().catch((error: unknown) => {
      console.error("Failed to initialize Tool Store locations:", error);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!toolOutLocations.includes(selectedLocation) && toolOutLocations.length > 0) {
      setSelectedLocation(toolOutLocations[0]);
    }
  }, [selectedLocation, toolOutLocations]);
  
  const handleSubmitRemark = async () => {
    if (!inspectorRemark.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Missing Remark",
        text: "Please enter a remark before submitting.",
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
      });
      return;
    }

    try {
      await addIndependentCheck({
        inspector: selectedInspector,
        remark: inspectorRemark.trim(),
        date: new Date().toISOString(),
        createdByName: session?.name || "",
        createdBySvcNo: session?.svcNo || "",
      });

      setInspectorRemark("");

      Swal.fire({
        icon: "success",
        title: "Success!",
        text: "Remark submitted successfully!",
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true,
      });
    } catch (error) {
      console.error("Failed to save independent check", error);
      Swal.fire({
        icon: "error",
        title: "Save Failed",
        text: "Could not save the remark. Please try again.",
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
      });
    }
  };

  const handleDeleteRemark = async (id: string) => {
    const result = await Swal.fire({
      title: "Delete Remark?",
      text: "This will permanently remove the selected remark.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Delete",
    });

    if (!result.isConfirmed) return;

    try {
      await deleteIndependentCheck(id);
      Swal.fire({
        icon: "success",
        title: "Deleted",
        text: "Remark deleted successfully.",
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true,
      });
    } catch (error) {
      console.error("Failed to delete independent check", error);
      Swal.fire({
        icon: "error",
        title: "Delete Failed",
        text: "Could not delete the remark. Please try again.",
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
      });
    }
  };

  const handleSubmitCorrosionCheck = async () => {
    if (!corrosionSelectedPerson || !corrosionServiceNumber.trim() || corrosionCategory.length === 0 || !corrosionRemark.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Missing Information",
        text: "Please select a person and fill in all fields before submitting.",
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
      });
      return;
    }

    try {
      await createCorrosionCheckRequest({
        name: corrosionSelectedPerson.name,
        serviceNumber: corrosionServiceNumber.trim(),
        rank: corrosionSelectedPerson.rank,
        category: corrosionCategory.join(', '),
        remark: corrosionRemark.trim(),
        requestedBy: session?.name || "",
        requestedBySvcNo: session?.svcNo || "",
      });

      setCorrosionSvcSearch("");
      setCorrosionSvcResults([]);
      setCorrosionSvcDropdownOpen(false);
      setCorrosionSelectedPerson(null);
      setCorrosionServiceNumber("");
      setCorrosionCategory([]);
      setCorrosionRemark("");

      Swal.fire({
        icon: "success",
        title: "Request Sent!",
        text: "Corrosion check request sent to Crew Chief for approval.",
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
      });
    } catch (error) {
      console.error("Failed to submit corrosion check request", error);
      Swal.fire({
        icon: "error",
        title: "Submit Failed",
        text: "Could not submit the corrosion check request. Please try again.",
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
      });
    }
  };

  const handleDeleteCorrosionCheck = async (id: string) => {
    const result = await Swal.fire({
      title: "Delete Corrosion Check?",
      text: "This will permanently remove the selected record.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Delete",
    });

    if (!result.isConfirmed) return;

    try {
      await deleteCorrosionCheck(id);
      Swal.fire({
        icon: "success",
        title: "Deleted",
        text: "Corrosion check deleted successfully.",
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true,
      });
    } catch (error) {
      console.error("Failed to delete corrosion check", error);
      Swal.fire({
        icon: "error",
        title: "Delete Failed",
        text: "Could not delete the corrosion check. Please try again.",
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
      });
    }
  };

  const handleDeleteDailyToolCheck = async (id: string) => {
    const result = await Swal.fire({
      title: "Delete Daily Tool Check?",
      text: "This will permanently remove the selected record.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Delete",
    });
    if (!result.isConfirmed) return;
    try {
      await deleteDailyToolCheck(id);
      Swal.fire({ icon: "success", title: "Deleted", text: "Daily tool check deleted successfully.", toast: true, position: "top-end", showConfirmButton: false, timer: 2000, timerProgressBar: true });
    } catch (error) {
      console.error("Failed to delete daily tool check", error);
      Swal.fire({ icon: "error", title: "Delete Failed", text: "Could not delete the record. Please try again.", toast: true, position: "top-end", showConfirmButton: false, timer: 3000, timerProgressBar: true });
    }
  };

  const handleSubmitDailyToolCheck = async () => {
    if (!dailyToolSelectedPerson || !dailyToolRemark.trim()) {
      Swal.fire({ icon: "warning", title: "Missing Information", text: "Please select a person and enter a remark.", toast: true, position: "top-end", showConfirmButton: false, timer: 3000, timerProgressBar: true });
      return;
    }
    try {
      await createDailyToolCheckRequest({
        name: dailyToolSelectedPerson.name,
        serviceNumber: dailyToolSelectedPerson.svcNo,
        rank: dailyToolSelectedPerson.rank,
        remark: dailyToolRemark.trim(),
        requestedBy: session?.name || "",
        requestedBySvcNo: session?.svcNo || "",
      });
      setDailyToolSvcSearch("");
      setDailyToolSvcResults([]);
      setDailyToolSvcDropdownOpen(false);
      setDailyToolSelectedPerson(null);
      setDailyToolRemark("");
      Swal.fire({ icon: "success", title: "Request Sent!", text: "Daily tool check request sent to Crew Chief for approval.", toast: true, position: "top-end", showConfirmButton: false, timer: 3000, timerProgressBar: true });
    } catch (error) {
      console.error("Failed to submit daily tool check request", error);
      Swal.fire({ icon: "error", title: "Submit Failed", text: "Could not submit the request. Please try again.", toast: true, position: "top-end", showConfirmButton: false, timer: 3000, timerProgressBar: true });
    }
  };

  const [activeTab, setActiveTab] = useState<string>("Home");
  
  const tabs = [
    "Home",
    "Dashboard",
    "Special Authority Tools",
    "Policy",
    "Daily Tool Check",
    "Corrosion Check Monitoring",
    "Tool Inventory Management",
    "Calibration Tool Monitoring",
    "Independent Check"
  ];

  useEffect(() => {
    async function validateSession() {
      await clearStaleSessions(60 * 60 * 1000);
      
      const userSession = getSessionForPage("toolstore");
      if (userSession) {
        const firebaseSession = await getPageSession("toolstore");
        
        if (firebaseSession && firebaseSession.svcNo === userSession.svcNo) {
          setIsLoggedIn(true);
          setSessionState({ name: userSession.name, svcNo: userSession.svcNo });
        } else {
          clearSessionBySvcNo(userSession.svcNo);
          setIsLoggedIn(false);
          setSessionState(null);
        }
      }
    }
    validateSession();
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToAllSessions((sessions) => {
      setActiveSessions(sessions);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToPersonnel((firebaseData) => {
      if (firebaseData && Object.keys(firebaseData).length > 0) {
        const mergedData = { ...staticPersonnelData };
        
        Object.entries(firebaseData).forEach(([category, categoryData]) => {
          if (typeof categoryData === 'object' && !Array.isArray(categoryData)) {
            const personnelArray = Object.values(categoryData) as Personnel[];
            
            if (mergedData[category]) {
              const existing = mergedData[category];
              const existingSvcNos = new Set(existing.map(p => p.svcNo));
              personnelArray.forEach((person: Personnel) => {
                if (!existingSvcNos.has(person.svcNo)) {
                  existing.push(person);
                }
              });
            } else {
              mergedData[category] = personnelArray;
            }
          }
        });
        
        setPersonnelData(mergedData);
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToToolCategories((firebaseCategories) => {
      if (firebaseCategories && firebaseCategories.length > 0) {
        type NormalizedCategory = {
          category: string;
          tools: ToolItem[];
        };
        
        const normalized: NormalizedCategory[] = firebaseCategories.map((fc) => ({
          category: fc.category,
          tools: Array.isArray(fc.tools) ? fc.tools : Object.values(fc.tools || {}) as ToolItem[],
        }));

        setToolCategories(normalized);

        const exists = normalized.find((c: NormalizedCategory) => c.category === selectedCategory);
        if (!exists) {
          setSelectedCategory(normalized[0].category);
        }
      } else {
        const staticCategories = getStaticToolCategories().map(c => ({
          category: c.category,
          tools: Array.isArray(c.tools) ? c.tools : Object.values(c.tools || {}) as ToolItem[],
        }));
        setToolCategories(staticCategories);
      }
    });
    return unsubscribe;
  }, [selectedCategory]);

  useEffect(() => {
    if (toolCategories && toolCategories.length > 0) {
      const exists = toolCategories.find((c: { category: string; tools: ToolItem[] | Record<string, ToolItem> }) => c.category === selectedCategory);
      if (!exists) {
        setSelectedCategory(toolCategories[0].category);
      }
    }
  }, [toolCategories, selectedCategory]);

  const getToolObjByDisplayName = useCallback((displayName: string): ToolItem | null => {
    for (const cat of toolCategories) {
      const toolsArray = Array.isArray(cat.tools) ? cat.tools : Object.values(cat.tools || {});
      for (const t of toolsArray as ToolItem[]) {
        const name = `${t.description} (${t.size})`;
        if (name === displayName) return t as ToolItem;
      }
    }
    return null;
  }, [toolCategories]);

  useEffect(() => {
    if (selectedTools.length === 0) {
      setPreviewImageUrl(null);
      setPreviewToolName(null);
      return;
    }

    const last = selectedTools[selectedTools.length - 1];
    let foundTool: ToolItem | null = null;
    for (const cat of toolCategories) {
      const toolsArray = Array.isArray(cat.tools) ? cat.tools : Object.values(cat.tools || {});
      for (const t of toolsArray as ToolItem[]) {
        const name = `${t.description} (${t.size})`;
        if (name === last) {
          foundTool = t as ToolItem;
          break;
        }
      }
      if (foundTool) break;
    }
    const toolWithImages = foundTool as (ToolItem & { photoUrl?: string; imageUrl?: string; image?: string }) | null;
    const img = toolWithImages ? (toolWithImages.photoUrl || toolWithImages.imageUrl || toolWithImages.image) : null;
    setPreviewImageUrl(img || "NO_IMAGE");
    setPreviewToolName(last);
  }, [selectedTools, toolCategories]);

  useEffect(() => {
    const unsubscribe = subscribeToToolRecords((records) => {
      setFirebaseToolRecords(records);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToIndependentChecks((entries) => {
      setSavedRemarks(entries);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToCorrosionChecks((entries) => {
      setSavedCorrosionChecks(entries);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToDailyToolChecks((entries) => {
      setSavedDailyToolChecks(entries);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToSpecialAuthorityRecords((records) => {
      setSpecialAuthorityRecords(records);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!session?.svcNo) return;

    const unsubscribe = subscribeToApprovalRequests((requests) => {
      if (!pendingApproval) {
        return;
      }

      const trackedRequest = requests.find((req) => req.id === pendingApproval);
      if (!trackedRequest) {
        return;
      }

      if (trackedRequest.status === "pending") {
        if (approvalStatus !== "pending") {
          setApprovalStatus("pending");
        }
        return;
      }

      if (trackedRequest.status === "approved") {
        if (approvalActionInProgressRef.current === trackedRequest.id) {
          return;
        }
        approvalActionInProgressRef.current = trackedRequest.id || null;
        setApprovalStatus("approved");
        setPendingApproval(null);

        Swal.fire({
          icon: "success",
          title: "Request Approved!",
          text: "Your special authority tool request has been approved. Issuing tools now...",
          confirmButtonColor: "#10b981",
          timer: 2000,
          timerProgressBar: true,
        }).then(async () => {
          try {
            const approvalData = await getApprovalRequest(trackedRequest.id || "");
            if (approvalData && approvalData.tools && approvalData.tools.length > 0) {
              approvalData.tools.forEach((toolName) => {
                const record = {
                  name: approvalData.requestedBy,
                  tool: toolName,
                  takenAt: new Date().toISOString(),
                  location: "Special Authority",
                };
                addToolRecord(record);
                addToolRecordFirebase(record);
                dispatchToolStateChange({
                  type: "tool-taken",
                  name: approvalData.requestedBy,
                  tool: toolName,
                  timestamp: new Date().toISOString(),
                });
              });
            } else {
              console.error(`❌ No approval data or tools found`);
            }
          } catch (error) {
            console.error(`❌ Error processing approved request:`, error);
          }
          
          setApprovalStatus("none");
          setSpecialAuthorityMode(false);
          approvalActionInProgressRef.current = null;
        });
        return;
      }

      if (trackedRequest.status === "rejected") {
        if (approvalActionInProgressRef.current === trackedRequest.id) {
          return;
        }
        approvalActionInProgressRef.current = trackedRequest.id || null;
        setApprovalStatus("rejected");
        setPendingApproval(null);

        Swal.fire({
          icon: "error",
          title: "Request Rejected",
          text: trackedRequest.rejectionReason || "Your request was rejected by the admin.",
          confirmButtonColor: "#dc2626",
        }).then(() => {
          setApprovalStatus("none");
          setSpecialAuthorityMode(false);
          setSelectedTools([]);
          approvalActionInProgressRef.current = null;
        });
      }
    });

    return unsubscribe;
  }, [session?.svcNo, pendingApproval, approvalStatus]);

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

  const tools =
    toolCategories.find((cat) => cat.category === selectedCategory)
      ?.tools || [];

  const getUserActiveTools = React.useCallback((name: string): string[] => {
    try {
      const localRecords = getToolRecords();
      const mergedRecords = new Map<string, ToolRecord>();

      localRecords.forEach((record: ToolRecord) => {
        const key = `${record.name}-${record.tool}-${record.takenAt}`;
        mergedRecords.set(key, record);
      });

      firebaseToolRecords.forEach((record) => {
        const key = `${record.name}-${record.tool}-${record.takenAt}`;
        if (!mergedRecords.has(key)) {
          mergedRecords.set(key, record as ToolRecord);
        }
      });

      const allRecords = Array.from(mergedRecords.values());
      
      const unreturnedTools = allRecords
        .filter(
          (r: ToolRecord) =>
            r.name === name &&
            r.takenAt &&
            !r.returnedAt
        )
        .map((r: ToolRecord) => r.tool);
      return unreturnedTools;
    } catch (error) {
      console.error("Error getting active tools:", error);
      return [];
    }
  }, [firebaseToolRecords]);

  function isCheckedIn(name: string): boolean {
    if (!name) {
      return false;
    }
    const userRecords = checkInRecords.filter((r) => r.name === name);
    if (userRecords.length === 0) return false;
    return userRecords[userRecords.length - 1].type === "checkin";
  }

  useEffect(() => {
    setActiveTools(
      selectedName ? getUserActiveTools(selectedName) : []
    );
  }, [selectedName, getUserActiveTools]);

  useEffect(() => {
    if (selectedName) {
      setShowActiveTools(false);
      setActiveTools(getUserActiveTools(selectedName));
      const timer = setTimeout(() => {
        setShowActiveTools(true);
      }, 1500);
      return () => clearTimeout(timer);
    } else {
      setShowActiveTools(false);
      setActiveTools([]);
    }
  }, [selectedName, getUserActiveTools]);

  function handleLoginSuccess() {
    const userSession = getSessionForPage("toolstore");
    if (userSession) {
      setIsLoggedIn(true);
      setSessionState({ name: userSession.name, svcNo: userSession.svcNo });
      
      enableToolReturnForPerson(userSession.svcNo).catch((error: unknown) => {
        console.error("Error enabling tool return:", error);
      });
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
        await clearPageSession("toolstore");
        
        const verifySession = await getPageSession("toolstore");
        if (verifySession) {
          console.error("⚠️ Warning: Firebase session still exists after clear attempt");
          await clearPageSession("toolstore");
        }
        
        if (session?.svcNo) {
          clearSessionBySvcNo(session.svcNo);
        }
        
        setIsLoggedIn(false);
        setSessionState(null);
        setSelectedName("");
        setSearchTerm("");
        setSelectedTools([]);
        setSelectedReturnTool("");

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

  function handleTake() {
    if (!selectedName) {
      return Swal.fire({
        icon: "warning",
        title: "No Name Selected",
        text: "Select your name.",
      });
    }
    
    const selectedPerson = getAllPersonnelFlat(personnelData)
      .find(person => person.name === selectedName);
    
    if (selectedPerson && selectedPerson.comLevel === "N/A") {
      return Swal.fire({
        icon: "error",
        title: "Cannot Take Tools",
        html: `<strong>${selectedName}</strong> has COM LEVEL: <strong>N/A</strong><br/><br/>Only personnel with COM LEVEL 02ND LINE or 03RD LINE can take tools.<br/><br/>You can still check-in for attendance.`,
        confirmButtonColor: "#dc2626",
      });
    }
    
    if (!isCheckedIn(selectedName) && !(specialAuthorityMode && approvalStatus === "approved")) {
      return Swal.fire({
        icon: "warning",
        title: "Not Checked In",
        text: "You must check in first, unless this is approved special authority checkout.",
      });
    }
    if (selectedTools.length === 0) {
      return Swal.fire({
        icon: "warning",
        title: "No Tools Selected",
        text: "Select at least one tool to take.",
      });
    }

    const allRecords = getToolRecords();
    let toTake = selectedTools;

    if (approvalStatus !== "approved") {
      toTake = selectedTools.filter((tool) => {
        const takenGlobally = allRecords.some(
          (r) => r.tool === tool && r.takenAt && !r.returnedAt
        );
        const takenByUser = activeTools.includes(tool);
        return !takenGlobally && !takenByUser;
      });

      if (toTake.length === 0) {
        return Swal.fire({
          icon: "warning",
          title: "No Available Tools",
          text: "Selected tool(s) are already taken and cannot be issued again.",
        });
      }
    }

    toTake.forEach((tool) => {
      const record = {
        name: selectedName,
        tool: tool,
        takenAt: new Date().toISOString(),
        location: selectedLocation,
      };
      addToolRecord(record);
      addToolRecordFirebase(record);

      dispatchToolStateChange({
        type: "tool-taken",
        name: selectedName,
        tool: tool,
        timestamp: new Date().toISOString(),
      });
    });

    Swal.fire({
      icon: "success",
      title: "Tools Taken Successfully",
      text: `${toTake.length} tool(s) taken by ${selectedName}.`,
    });

    setSelectedTools([]);
    setActiveTools(getUserActiveTools(selectedName));
  }

  function handleReturnClick(toolName: string) {
    const toolObj = getToolObjByDisplayName(toolName);
    const toolObjWithImages = toolObj as ToolItem & { photoUrl?: string; imageUrl?: string; image?: string };
    const imageUrl = toolObjWithImages?.photoUrl || toolObjWithImages?.imageUrl || toolObjWithImages?.image || null;
    
    setToolToReturn({
      name: toolName,
      imageUrl: imageUrl,
    });
    setShowReturnConfirm(true);
  }

  function executeToolReturn(toolName: string) {
    try {
      const returnedAt = new Date().toISOString();
      updateToolRecord(selectedName, toolName, returnedAt);
      updateToolRecordFirebase(selectedName, toolName, returnedAt);

      const specialAuthorityRecord = specialAuthorityRecords.find(
        (record) => 
          record.name === selectedName && 
          !record.returnedAt && 
          record.tools.includes(toolName)
      );
      
      if (specialAuthorityRecord && specialAuthorityRecord.id) {
        const returnedTools = (specialAuthorityRecord.returnedTools || []).concat(toolName);
        const returnedAtValue = returnedTools.length === specialAuthorityRecord.tools.length 
          ? returnedAt  // All tools returned
          : undefined;  // Some tools still outstanding
        
        updateSpecialAuthorityRecordReturn(
          specialAuthorityRecord.id,
          returnedTools,
          returnedAtValue || ""
        ).catch((error) => {
          console.error("Error updating special authority record:", error);
        });
      }

      const payload = {
        type: "tool-returned" as const,
        name: selectedName,
        tool: toolName,
        timestamp: new Date().toISOString(),
      };
      dispatchToolStateChange(payload);

      setActiveTools(getUserActiveTools(selectedName));
      setSelectedReturnTool("");
      return true;
    } catch (error) {
      console.error("Error returning tool:", error);
      return false;
    }
  }

  function confirmToolReturn() {
    if (!toolToReturn) return;
    
    const userCheckInRecords = checkInRecords.filter((r) => r.name === selectedName);
    const currentStatus = userCheckInRecords.length === 0 
      ? "no_records" 
      : userCheckInRecords[userCheckInRecords.length - 1].type === "checkin" 
        ? "checked_in" 
        : "checked_out";
    
    if (currentStatus !== "checked_in") {
      Swal.fire({
        icon: "error",
        title: "Cannot Return Tool",
        text: `${selectedName} must be checked in before returning tools. Please check in first.`,
        confirmButtonColor: "#dc2626",
      });
      setShowReturnConfirm(false);
      setToolToReturn(null);
      return;
    }
    
    const success = executeToolReturn(toolToReturn.name);
    
    if (success) {
      Swal.fire({
        icon: "success",
        title: "Tool Returned",
        text: `${toolToReturn.name} returned successfully.`,
      });
    } else {
      Swal.fire({
        icon: "error",
        title: "Return Failed",
        text: "Failed to return tool. Please try again.",
      });
    }
    
    setShowReturnConfirm(false);
    setToolToReturn(null);
  }

  function rejectToolReturn() {
    Swal.fire({
      icon: "warning",
      title: "Return Cancelled",
      text: "Tool return has been cancelled. Please verify the correct tool.",
    });
    setShowReturnConfirm(false);
    setToolToReturn(null);
  }

  function ToolSelector() {
    const [searchTerm, setSearchTerm] = useState("");
    const [isOpen, setIsOpen] = useState(false);

    const toolsArray = Array.isArray(tools) ? tools : Object.values(tools || {});
    const filteredTools = (toolsArray as ToolItem[]).filter((tool: ToolItem) => {
      if (!tool.description || tool.size == null || !tool.id) return false;
      
      const toolName = `${tool.description} (${tool.size})`;
      
      const selectedCount = selectedTools.filter(t => t === toolName).length;
      
      const availableCount = (toolsArray as ToolItem[]).filter((t: ToolItem) => 
        t.description && t.size != null && `${t.description} (${t.size})` === toolName
      ).length;
      
      const isFullySelected = selectedCount >= availableCount;
      
      const matchesSearch = 
        tool.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tool.id.toLowerCase().includes(searchTerm.toLowerCase());
      
      return !isFullySelected && matchesSearch;
    });

    return (
      <div className="space-y-4">
        <div className="relative">
          <button
            type="button"
            className="w-full px-4 py-3 text-left bg-white border-2 border-blue-300 rounded-xl hover:border-blue-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
            onClick={() => setIsOpen(!isOpen)}
          >
            <span className="text-blue-700 font-medium">
              {isOpen ? "Close Tool Selection" : "Add Tools"}
            </span>
          </button>

          {isOpen && (
            <div className="absolute left-0 z-50 w-full mt-2 bg-white border border-gray-300 rounded-xl shadow-lg">
              <div className="p-4">
                <div className="relative mb-3">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search tools..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full text-black pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div className="max-h-60 overflow-y-auto bg-white">
                  {filteredTools.length === 0 ? (
                    <div className="text-gray-500 text-center py-4">
                      No tools available
                    </div>
                    ) : (
                    filteredTools.map((tool: ToolItem) => {
                      const toolName = `${tool.description} (${tool.size})`;
                      const alreadyTaken = activeTools.includes(toolName);
                      return alreadyTaken ? (
                        <div
                          key={tool.id}
                          className="w-full text-left px-3 py-2 rounded-lg text-gray-400 bg-gray-50 border border-gray-100"
                        >
                          <div className="font-medium text-gray-500">
                            {tool.description}
                          </div>
                          <div className="text-sm text-gray-400 flex items-center justify-between">
                            <span>
                              {tool.size && `Size: ${tool.size}`} • Qty:{" "}
                              {tool.qty}
                            </span>
                            <span className="ml-2 inline-flex items-center px-2 py-0.5 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">
                              Already taken
                            </span>
                          </div>
                        </div>
                      ) : (
                        <button
                          key={tool.id}
                          type="button"
                          className="w-full text-left px-3 py-2 rounded-lg hover:bg-blue-50 transition-colors"
                          onClick={() => {
                            const toolNameInner = `${tool.description} (${tool.size})`;
                            setSelectedTools([...selectedTools, toolNameInner]);
                            const img = (tool as ToolItem & { photoUrl?: string; imageUrl?: string; image?: string }).photoUrl || (tool as ToolItem & { photoUrl?: string; imageUrl?: string; image?: string }).imageUrl || (tool as ToolItem & { photoUrl?: string; imageUrl?: string; image?: string }).image || null;
                            if (img) {
                              setPreviewImageUrl(img);
                              setPreviewToolName(toolNameInner);
                            } else {
                              setPreviewImageUrl(null);
                              setPreviewToolName(null);
                            }
                            setIsOpen(false);
                            setSearchTerm("");
                          }}
                        >
                          <div className="font-medium text-gray-900">
                            {tool.description}
                          </div>
                          <div className="text-sm text-gray-600">
                            {tool.size && `Size: ${tool.size}`} • Qty:{" "}
                            {tool.qty}
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen page-logo-bg">
      
      {!isLoggedIn && (
        <LoginModal page="toolstore" onLoginSuccess={handleLoginSuccess} />
      )}
      <div className="page-content">
        
        <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-200 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center space-x-2">
                <BrandImage kind="logo" width={64} height={64} className="w-8 h-8 rounded-lg object-cover" loading="lazy" />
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
                    {(() => {
                      const allPersonnel = Object.values(personnelData).flat();
                      const currentUser = allPersonnel.find(p => p.svcNo === session?.svcNo);
                      return currentUser?.photoUrl ? (
                        <div className="w-6 h-6 rounded-full overflow-hidden ring-2 ring-green-300">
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

                  
                  {showUserDropdown && (
                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-50 animate-slideDown">
                      <div className="px-4 py-3 border-b border-gray-100">
                        <div className="flex items-center gap-3 mb-2">
                          {(() => {
                            const allPersonnel = Object.values(personnelData).flat();
                            const currentUser = allPersonnel.find(p => p.svcNo === session?.svcNo);
                            return currentUser?.photoUrl ? (
                              <div className="w-12 h-12 rounded-full overflow-hidden ring-2 ring-green-200">
                                <Image
                                  src={currentUser.photoUrl}
                                  alt={session?.name || "User"}
                                  width={48}
                                  height={48}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            ) : (
                              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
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

        
        <div className="bg-gradient-to-r from-emerald-50 via-white to-green-50 border-b border-emerald-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="py-3">
              <div className="scrollbar-hide flex gap-2 overflow-x-auto rounded-2xl bg-emerald-100/70 p-2 shadow-inner">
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

        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === "Home" && (
          <div>
            
            <div>
              <div className="bg-white rounded-2xl shadow-xl overflow-visible">
                
                <div className="bg-gradient-to-r rounded-t-2xl from-green-600 to-emerald-600 px-8 py-6">
                  <div className="flex items-center justify-center space-x-3">
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                      <Package className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-center">
                      <h1 className="text-2xl font-bold text-white">
                        Tool Management
                      </h1>
                      <p className="text-green-100 text-sm">
                        Take and return tools during your work session
                      </p>
                    </div>
                  </div>
                </div>

            
            <div className="p-8 space-y-8">
              
              {!isCheckedIn(selectedName) && selectedName && (
                <div className="flex items-center gap-3 p-4 bg-orange-50 border border-orange-200 rounded-lg">
                  <AlertTriangle className="w-5 h-5 text-orange-500" />
                  <div>
                    <p className="text-orange-700 font-semibold">
                      Check-in Required
                    </p>
                    <p className="text-orange-600 text-sm">
                      You must check in before managing tools.
                    </p>
                  </div>
                </div>
              )}

              
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Select Personnel
                </label>

                <div className="border border-gray-300 rounded-lg bg-white overflow-hidden">
                  
                  <div className="relative border-b border-gray-200">
                    <input
                      type="text"
                      placeholder="Search by name, rank, or service number..."
                      className="w-full px-4 py-3 pl-10 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  </div>

                  
                  <div className="px-4 py-2 bg-gray-50 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">
                        {getFilteredPersonnel().length} matching personnel
                      </span>
                      {selectedName && (
                        <span className="text-sm text-green-600 font-medium">
                          Selected: {selectedName}
                        </span>
                      )}
                    </div>
                  </div>

                  
                  <div className="max-h-96 overflow-y-auto">
                    {getFilteredPersonnel().length > 0 ? (
                      <div className="divide-y divide-gray-100">
                        {getFilteredPersonnel().map((person: PersonnelDisplay) => (
                          <div className="flex w-full" key={`${person.svcNo}-${person.name}`}>
                            
                            <div
                              className={`flex w-full items-center p-4 hover:bg-green-50 cursor-pointer transition-colors ${
                                selectedName === person.name
                                  ? "bg-green-50 border-l-4 border-green-500"
                                  : ""
                              }`}
                              onClick={() => setSelectedName(person.name)}
                            >
                              {person.photoUrl ? (
                                <div className="w-12 h-12 rounded-lg overflow-hidden mr-4 ring-2 ring-green-200">
                                  <Image
                                    src={person.photoUrl}
                                    alt={person.name}
                                    width={48}
                                    height={48}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                              ) : (
                                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center text-white font-bold text-lg mr-4">
                                  {person.name?.charAt(0) || "?"}
                                </div>
                              )}
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="inline-flex px-2 py-1 text-xs font-semibold bg-gray-100 text-gray-800 rounded-full">
                                    {person.rank}
                                  </span>
                                  <span className="text-sm text-gray-500">
                                    {person.svcNo}
                                  </span>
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
                              {selectedName === person.name && (
                                <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                                  <div className="w-2 h-2 bg-white rounded-full"></div>
                                </div>
                              )}
                            </div>

                            
                            {selectedName === person.name && (
                              <div className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 border-l-4 border-green-500">
                                <div className="flex items-center gap-6">
                                  {person.photoUrl ? (
                                    <div className="w-50 h-50 rounded-xl overflow-hidden ring-4 ring-green-300 shadow-lg">
                                      <Image
                                        src={person.photoUrl}
                                        alt={person.name}
                                        width={120}
                                        height={120}
                                        className="w-full h-full object-cover"
                                      />
                                    </div>
                                  ) : (
                                    <div className="w-24 h-24 bg-gradient-to-br from-green-500 to-green-700 rounded-xl flex items-center justify-center text-white font-bold text-4xl ring-4 ring-green-300 shadow-lg">
                                      {person.name?.charAt(0) || "?"}
                                    </div>
                                  )}
                                  <div className="flex-1 space-y-3">
                                    
                                    <div>
                                      <h2 className="text-3xl font-bold text-gray-900 mb-1">
                                        {person.name}
                                      </h2>
                                      
                                    </div>

                                    
                                    <div className="grid grid-cols-2 gap-3">
                                      
                                      <div className="bg-white rounded-lg p-3 border border-gray-200">
                                        <p className="text-xs text-gray-500 font-medium mb-1">Service Number</p>
                                        <p className="text-base font-bold text-gray-900">{person.svcNo}</p>
                                      </div>

                                      
                                      <div className="bg-white rounded-lg p-3 border border-gray-200">
                                        <p className="text-xs text-gray-500 font-medium mb-1">Rank</p>
                                        <p className="text-base font-bold text-gray-900">{person.rank}</p>
                                      </div>

                                      
                                      {person.field && (
                                        <div className="bg-white rounded-lg p-3 border border-gray-200">
                                          <p className="text-xs text-gray-500 font-medium mb-1">Field</p>
                                          <p className="text-base font-bold text-gray-900">{person.field}</p>
                                        </div>
                                      )}
                                      <div className={`rounded-lg p-3 border-2 ${
                                        person.comLevel === "N/A" 
                                          ? "bg-red-50 border-red-300" 
                                          : "bg-green-50 border-green-300"
                                      }`}>
                                        <p className={`text-xs text-black font-medium mb-1 ${
                                          person.comLevel === 'N/A' 
                                            ? 'text-red-700' 
                                            : 'text-green-700'
                                        }`}>COM Level</p>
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

              {selectedName && isCheckedIn(selectedName) && (
                <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="text-sm text-green-700">
                    <span className="font-semibold">✓ Checked in and ready to take tools</span>
                  </div>
                </div>
              )}

              {selectedName && !isCheckedIn(selectedName) && (
                <div className="mb-4 p-4 bg-orange-50 border border-orange-200 rounded-lg">
                  <div className="flex items-center gap-2 text-sm text-orange-700">
                    <AlertCircle className="w-5 h-5" />
                    <span className="font-semibold">Check-in Required</span>
                  </div>
                  <p className="text-xs text-orange-600 mt-1">
                    You must check in before managing tools.
                  </p>
                </div>
              )}

              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 ">
                <div className="space-y-3">
                  <div>
                <label
                  htmlFor="category-select"
                  className="block text-sm font-semibold text-gray-700 mb-3"
                >
                  Tool Category
                </label>
                <select
                  id="category-select"
                  title="Select tool category"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 font-medium appearance-none"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  {toolCategories.map((cat) => (
                    <option key={cat.category} value={cat.category}>
                      {cat.category}
                    </option>
                  ))}
                </select>
              </div>

              
              <div>
                <div className="mb-3 flex items-center justify-between gap-3">
                  <label
                    htmlFor="location-select"
                    className="block text-sm font-semibold text-gray-700"
                  >
                    Tool Out Location
                  </label>
                 
                </div>
                <select
                  id="location-select"
                  title="Select tool out location"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 font-medium appearance-none"
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value)}
                >
                  {toolOutLocations.map((location) => (
                    <option key={location} value={location}>
                      {location}
                    </option>
                  ))}
                </select>
              </div>
                  </div>
                  
              <div className="row-span-2 ">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Add Tools
                </label>
                <ToolSelector />
                
              {selectedTools.length > 0 && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Selected Tools
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {selectedTools.map((tool, index) => {
                      return (
                        <span
                          key={index}
                          className="inline-flex items-center gap-2 px-3 py-2 bg-blue-50 text-blue-700 rounded-lg border border-blue-200"
                        >
                          {tool}
                          <button
                            type="button"
                            className="text-blue-500 hover:text-blue-700 font-bold text-lg leading-none"
                            onClick={() =>
                              setSelectedTools(
                                selectedTools.filter((_, i) => i !== index)
                              )
                            }
                          >
                            ×
                          </button>
                        </span>
                      );
                    })}
                  </div>
                  {previewImageUrl && (
                    <div className="mt-4 p-3 bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-300 rounded-lg shadow-sm">
                      
                      <div className="text-sm font-medium text-gray-800 mb-3">{previewToolName}</div>
                      {previewImageUrl === "NO_IMAGE" ? (
                        <div className="bg-gray-100 rounded-lg p-8 border border-gray-300 flex flex-col items-center justify-center min-h-[12rem]">
                          <Package className="w-16 h-16 text-gray-400 mb-3" />
                          <p className="text-sm font-medium text-gray-600">No image available</p>
                          <p className="text-xs text-gray-500 mt-1">This tool doesn&apos;t have a photo yet</p>
                        </div>
                      ) : (
                        <div className="bg-white rounded-lg p-2 border border-blue-200">
                          <Image 
                            src={previewImageUrl} 
                            alt={previewToolName || 'Tool image'} 
                            width={192}
                            height={192}
                            className="w-full h-auto object-contain max-h-48" 
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
              </div>
              </div>

              
              {(selectedCategory === "Line Team Tool Box" ||
                selectedCategory === "Structure Repair Tool Box" ||
                selectedCategory === "Long Attachment Tool Box") && (
                <div className="p-4 bg-gradient-to-r from-purple-50 to-indigo-50 border-2 border-purple-200 rounded-xl">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h4 className="font-semibold text-purple-900 flex items-center gap-2">
                        <Package className="w-5 h-5" />
                        Issue Entire Tool Box
                      </h4>
                      <p className="text-sm text-purple-600 mt-1">
                        Take all {(Array.isArray(tools) ? tools : Object.values(tools || {})).length} tools from this box at once
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-semibold transition-all duration-200 ${
                      selectedName && isCheckedIn(selectedName)
                        ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-700 hover:to-indigo-700 shadow-md hover:shadow-lg"
                        : "bg-gray-100 text-gray-400 cursor-not-allowed"
                    }`}
                    onClick={() => {
                      if (!selectedName || !isCheckedIn(selectedName)) {
                        return Swal.fire({
                          icon: "warning",
                          title: "Cannot Issue Tool Box",
                          text: "Please select a name and ensure they are checked in.",
                        });
                      }

                      const toolsArray = Array.isArray(tools) ? tools : Object.values(tools || {});
                      const allToolsInBox = (toolsArray as ToolItem[])
                        .filter((tool: ToolItem) => {
                          const toolName = `${tool.description} (${tool.size})`;
                          return !activeTools.includes(toolName);
                        })
                        .map((tool: ToolItem) => `${tool.description} (${tool.size})`);

                      if (allToolsInBox.length === 0) {
                        return Swal.fire({
                          icon: "info",
                          title: "No Available Tools",
                          text: "All tools in this box are already taken.",
                        });
                      }

                      Swal.fire({
                        title: "Issue Entire Tool Box?",
                        html: `
                          <p>You are about to issue <strong>${allToolsInBox.length} tools</strong> from:</p>
                          <p class="text-lg font-bold text-purple-600 mt-2">${selectedCategory}</p>
                          <p class="mt-2">to <strong>${selectedName}</strong></p>
                        `,
                        icon: "question",
                        showCancelButton: true,
                        confirmButtonColor: "#7c3aed",
                        cancelButtonColor: "#6b7280",
                        confirmButtonText: "Yes, Issue All Tools",
                        cancelButtonText: "Cancel",
                      }).then((result) => {
                        if (result.isConfirmed) {
                            interface ToolRecord {
                            name: string;
                            tool: string;
                            takenAt: string;
                            category: string;
                            location: string;
                            }

                            allToolsInBox.forEach((tool: string) => {
                            const record: ToolRecord = {
                              name: selectedName,
                              tool: tool,
                              takenAt: new Date().toISOString(),
                              category: selectedCategory,
                              location: selectedLocation,
                            };
                            addToolRecord(record);
                            addToolRecordFirebase(record);
                            dispatchToolStateChange({
                              type: "tool-taken",
                              name: selectedName,
                              tool: tool,
                              timestamp: new Date().toISOString(),
                            });
                            });

                          Swal.fire({
                            icon: "success",
                            title: "Tool Box Issued!",
                            text: `${allToolsInBox.length} tools from ${selectedCategory} issued to ${selectedName}`,
                          });

                          setActiveTools(getUserActiveTools(selectedName));
                        }
                      });
                    }}
                    disabled={!selectedName || !isCheckedIn(selectedName)}
                  >
                    <Package className="w-5 h-5" />
                    Issue Complete {selectedCategory}
                  </button>
                </div>
              )}

              

              
              <div className="p-4 bg-amber-50 border-2 border-amber-200 rounded-xl">
                <label className="flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={specialAuthorityMode}
                    onChange={(e) => {
                      setSpecialAuthorityMode(e.target.checked);
                      if (!e.target.checked) {
                        setPendingApproval(null);
                        setApprovalStatus("none");
                        setApprovalRemark("");
                      }
                    }}
                    className="w-5 h-5 text-amber-600 border-amber-300 rounded focus:ring-amber-500"
                  />
                  <span className="ml-3 text-sm font-semibold text-amber-900">
                    🔐 Special Authority Tools (Requires Admin Approval)
                  </span>
                </label>
                {specialAuthorityMode && (
                  <div className="mt-3 space-y-3">
                    <p className="text-xs text-amber-700">
                      Tools selected will require admin approval before issuing.
                    </p>
                    <div className="space-y-2">
                      <p className="text-sm font-semibold text-amber-900">
                        Select Approver:
                      </p>
                      <div className="flex gap-4">
                        <label className="flex items-center cursor-pointer">
                          <input
                            type="radio"
                            name="approver"
                            value="OCM"
                            checked={selectedApprover === "OCM"}
                            onChange={(e) => setSelectedApprover(e.target.value as "OCM" | "Duty Engineer")}
                            className="w-4 h-4 text-amber-600 border-amber-300 focus:ring-amber-500"
                          />
                          <span className="ml-2 text-sm text-amber-900">OCM</span>
                        </label>
                        <label className="flex items-center cursor-pointer">
                          <input
                            type="radio"
                            name="approver"
                            value="Duty Engineer"
                            checked={selectedApprover === "Duty Engineer"}
                            onChange={(e) => setSelectedApprover(e.target.value as "OCM" | "Duty Engineer")}
                            className="w-4 h-4 text-amber-600 border-amber-300 focus:ring-amber-500"
                          />
                          <span className="ml-2 text-sm text-amber-900">Duty Engineer</span>
                        </label>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-amber-900">
                        Remarks:
                      </label>
                      <textarea
                        placeholder="Add any remarks or special instructions..."
                        className="w-full px-3 py-2 border-2 border-amber-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-600 focus:border-amber-600 bg-white text-amber-950 text-sm"
                        value={approvalRemark}
                        onChange={(e) => setApprovalRemark(e.target.value)}
                        rows={3}
                        required
                      />
                    </div>
                  </div>
                )}
              </div>

              
              {approvalStatus === "pending" && (
                <div className="p-4 bg-yellow-50 border-2 border-yellow-300 rounded-xl">
                  <div className="flex items-center gap-2">
                    <div className="animate-spin w-5 h-5 border-2 border-yellow-600 border-t-transparent rounded-full"></div>
                    <span className="font-semibold text-yellow-900">
                      Waiting for Admin Approval...
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-yellow-700">
                    Your request has been sent to the admin. You will be notified once it&apos;s approved.
                  </p>
                </div>
              )}

              

              
              {specialAuthorityMode && approvalStatus !== "pending" ? (
                <button
                  className={`w-full flex items-center justify-center gap-3 px-6 py-4 rounded-xl font-semibold text-lg transition-all duration-200 ${
                    selectedName &&
                    selectedTools.length > 0 &&
                    (isCheckedIn(selectedName) || (specialAuthorityMode && approvalStatus === "approved"))
                      ? "bg-gradient-to-r from-amber-600 to-orange-600 text-white hover:from-amber-700 hover:to-orange-700 shadow-lg hover:shadow-xl transform hover:scale-105"
                      : "bg-gray-100 text-gray-400 cursor-not-allowed"
                  }`}
                  onClick={async () => {
                    if (!selectedName || !isCheckedIn(selectedName)) {
                      return Swal.fire({
                        icon: "warning",
                        title: "Cannot Send Request",
                        text: "Please select a name and ensure they are checked in.",
                      });
                    }

                    if (selectedTools.length === 0) {
                      return Swal.fire({
                        icon: "warning",
                        title: "No Tools Selected",
                        text: "Select at least one tool to request approval.",
                      });
                    }

                    if (!approvalRemark.trim()) {
                      return Swal.fire({
                        icon: "warning",
                        title: "Missing Remarks",
                        text: "Please enter remarks before sending the request.",
                      });
                    }

                    const selectedPerson = getAllPersonnelFlat(personnelData).find(
                      (person) => person.name === selectedName
                    );
                    const requesterSvcNo = selectedPerson?.svcNo || session?.svcNo || "";

                    if (!requesterSvcNo.trim()) {
                      return Swal.fire({
                        icon: "error",
                        title: "Missing Service Number",
                        text: "Unable to submit approval request because service number is missing.",
                      });
                    }

                    try {
                      const requestId = await createApprovalRequest({
                        requestedBy: selectedName,
                        requestedBySvcNo: requesterSvcNo,
                        tools: selectedTools,
                        category: selectedCategory,
                        approverType: selectedApprover,
                        remark: approvalRemark.trim(),
                      });

                      setPendingApproval(requestId);
                      setApprovalStatus("pending");
                      setApprovalRemark("");

                      Swal.fire({
                        icon: "info",
                        title: "Approval Request Sent",
                        text: `Your request has been sent to the ${selectedApprover}. You will be notified once it's approved.`,
                        confirmButtonColor: "#f59e0b",
                      });
                    } catch (error) {
                      console.error("Error sending approval:", error);
                      Swal.fire({
                        icon: "error",
                        title: "Request Failed",
                        text: "Failed to send approval request. Please try again.",
                      });
                    }
                  }}
                  disabled={
                    !selectedName ||
                    selectedTools.length === 0 ||
                    (!isCheckedIn(selectedName) && !(specialAuthorityMode && approvalStatus === "approved"))
                  }
                >
                  <AlertCircle className="w-5 h-5" />
                  Send Approval Request
                </button>
              ) : (
                <button
                  className={`w-full flex items-center justify-center gap-3 px-6 py-4 rounded-xl font-semibold text-lg transition-all duration-200 ${
                    selectedName &&
                    selectedTools.length > 0 &&
                    (isCheckedIn(selectedName) || (specialAuthorityMode && approvalStatus === "approved")) &&
                    !pendingApproval
                      ? "bg-gradient-to-r from-green-600 to-green-700 text-white hover:from-green-700 hover:to-green-800 shadow-lg hover:shadow-xl transform hover:scale-105"
                      : "bg-gray-100 text-gray-400 cursor-not-allowed"
                  }`}
                  onClick={handleTake}
                  disabled={
                    !selectedName ||
                    selectedTools.length === 0 ||
                    !!pendingApproval ||
                    (!isCheckedIn(selectedName) && !(specialAuthorityMode && approvalStatus === "approved"))
                  }
                >
                  <Package className="w-5 h-5" />
                  Take Selected Tools
                </button>
              )}

              
              {activeTools.length > 0 && (
                <div className="border-t pt-8">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Return Tools
                  </h3>

                  
                  {(() => {
                    const toolBoxCategories = [
                      "Line Team Tool Box",
                      "Structure Repair Tool Box",
                      "Long Attachment Tool Box"
                    ];

                    const allLocalRecords = getToolRecords();
                    const allRecords = [...firebaseToolRecords, ...allLocalRecords];

                    const activeToolBoxes = toolBoxCategories.filter(boxName => {
                      const boxCategory = toolCategories.find(cat => cat.category === boxName);
                      if (!boxCategory) return false;

                      const toolsWithCategoryTag = allRecords.filter(record => 
                        record.name === selectedName &&
                        record.category === boxName &&
                        !record.returnedAt
                      );

                      if (toolsWithCategoryTag.length >= 3) {
                        return true;
                      }

                      const boxToolsArray = Array.isArray(boxCategory.tools) ? boxCategory.tools : Object.values(boxCategory.tools || {});
                      const toolsFromThisBox = activeTools.filter((activeTool: string) => {
                        return (boxToolsArray as ToolItem[]).some((tool: ToolItem) => 
                          activeTool === `${tool.description} (${tool.size})`
                        );
                      });

                      const percentageThreshold = 0.8; // 80% of box
                      return toolsFromThisBox.length >= (boxToolsArray.length * percentageThreshold);
                    });

                    return activeToolBoxes.length > 0 && (
                      <div className="mb-4 p-4 bg-gradient-to-r from-orange-50 to-red-50 border-2 border-orange-200 rounded-xl">
                        <h4 className="font-semibold text-orange-900 flex items-center gap-2 mb-3">
                          <Package className="w-5 h-5" />
                          Return Entire Tool Box
                        </h4>
                        <div className="space-y-2">
                          {activeToolBoxes.map(boxName => {
                            const boxCategory = toolCategories.find(cat => cat.category === boxName);
                            if (!boxCategory) return null;

                            const boxToolsArray = Array.isArray(boxCategory.tools) ? boxCategory.tools : Object.values(boxCategory.tools || {});
                            const toolsFromThisBox = activeTools.filter((activeTool: string) => {
                              return (boxToolsArray as ToolItem[]).some((tool: ToolItem) => 
                                activeTool === `${tool.description} (${tool.size})`
                              );
                            });

                            if (toolsFromThisBox.length === 0) return null;

                            return (
                              <button
                                key={boxName}
                                type="button"
                                className="w-full flex items-center justify-between px-4 py-3 bg-white border-2 border-orange-300 rounded-lg hover:bg-orange-50 hover:border-orange-400 transition-all"
                                onClick={() => {
                                  Swal.fire({
                                    title: "Return Entire Tool Box?",
                                    html: `
                                      <p>You are about to return <strong>${toolsFromThisBox.length} tools</strong> from:</p>
                                      <p class="text-lg font-bold text-orange-600 mt-2">${boxName}</p>
                                    `,
                                    icon: "question",
                                    showCancelButton: true,
                                    confirmButtonColor: "#ea580c",
                                    cancelButtonColor: "#6b7280",
                                    confirmButtonText: "Yes, Return All",
                                    cancelButtonText: "Cancel",
                                  }).then((result) => {
                                    if (result.isConfirmed) {
                                      const userCheckInRecords = checkInRecords.filter((r) => r.name === selectedName);
                                      const currentStatus = userCheckInRecords.length === 0 ? "no_records" : userCheckInRecords[userCheckInRecords.length - 1].type === "checkin" ? "checked_in" : "checked_out";
                                      
                                      if (currentStatus !== "checked_in") {
                                        Swal.fire({
                                          icon: "error",
                                          title: "Cannot Return Tools",
                                          text: `${selectedName} must be checked in before returning tools. Please check in first.`,
                                          confirmButtonColor: "#dc2626",
                                        });
                                        return;
                                      }
                                      
                                      let returnedCount = 0;
                                      toolsFromThisBox.forEach((tool) => {
                                        try {
                                          executeToolReturn(tool);
                                          returnedCount++;
                                        } catch (error) {
                                          console.error("Error returning tool:", tool, error);
                                        }
                                      });

                                      Swal.fire({
                                        icon: "success",
                                        title: "Tool Box Returned!",
                                        text: `${returnedCount} tools from ${boxName} returned successfully`,
                                      });
                                    }
                                  });
                                }}
                              >
                                <div className="text-left">
                                  <p className="font-semibold text-gray-900">{boxName}</p>
                                  <p className="text-sm text-gray-600">{toolsFromThisBox.length} tools to return</p>
                                </div>
                                <CheckCircle className="w-5 h-5 text-orange-600" />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}

                  <div className="space-y-4">
                    <select
                      id="return-tool-select"
                      title="Select tool to return"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 bg-white text-gray-900 font-medium"
                      value={selectedReturnTool}
                      onChange={(e) => setSelectedReturnTool(e.target.value)}
                    >
                      <option value="">-- Select Tool to Return --</option>
                      {activeTools.map((tool) => (
                        <option key={tool} value={tool}>
                          {tool}
                        </option>
                      ))}
                    </select>
                    <button
                      className={`w-full flex items-center justify-center gap-3 px-6 py-4 rounded-xl font-semibold text-lg transition-all duration-200 ${
                        selectedReturnTool
                          ? "bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 shadow-lg hover:shadow-xl transform hover:scale-105"
                          : "bg-gray-100 text-gray-400 cursor-not-allowed"
                      }`}
                      onClick={() => {
                        if (!selectedReturnTool) {
                          Swal.fire({
                            icon: "warning",
                            title: "No Tool Selected",
                            text: "Select a tool to return",
                          });
                          return;
                        }
                        handleReturnClick(selectedReturnTool);
                      }}
                      disabled={!selectedReturnTool}
                    >
                      <CheckCircle className="w-5 h-5" />
                      Return Tool
                    </button>
                  </div>

                  
                  <div className="mt-6">
                    <h4 className="font-medium text-gray-700 mb-3">
                      Your Active Tools:
                    </h4>
                    <div className="space-y-2">
                      {activeTools.map((tool) => (
                        <div
                          key={tool}
                          className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                        >
                          <span className="font-medium text-gray-900">
                            {tool}
                          </span>
                          <button
                            className="text-blue-600 hover:text-blue-700 font-medium text-sm"
                            onClick={() => handleReturnClick(tool)}
                          >
                            Return
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
        )}

        
        {activeTab === "Dashboard" && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Tool Activity Dashboard</h2>
              <div className="space-y-6">
                <ToolIssueReturnGraph />
                <ToolActivityTable />
              </div>
            </div>
          </div>
        )}

        
        {activeTab === "Special Authority Tools" && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Special Authority Tools Records</h2>
              
              {specialAuthorityRecords.length === 0 ? (
                <div className="text-center py-12">
                  <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 text-lg">No special authority tool records yet.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-gray-100 border-b-2 border-gray-300">
                        <th className="px-6 py-4 text-left font-semibold text-gray-800">Name</th>
                        <th className="px-6 py-4 text-left font-semibold text-gray-800">Service No</th>
                        <th className="px-6 py-4 text-left font-semibold text-gray-800">Rank</th>
                        <th className="px-6 py-4 text-left font-semibold text-gray-800">Tools Taken</th>
                        <th className="px-6 py-4 text-left font-semibold text-gray-800">Approver</th>
                        <th className="px-6 py-4 text-left font-semibold text-gray-800">Issued Date</th>
                        <th className="px-6 py-4 text-left font-semibold text-gray-800">Can Return</th>
                        <th className="px-6 py-4 text-left font-semibold text-gray-800">Returned Tools</th>
                        <th className="px-6 py-4 text-left font-semibold text-gray-800">Status</th>
                        <th className="px-6 py-4 text-left font-semibold text-gray-800">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {specialAuthorityRecords.map((record, index) => (
                        <tr key={index} className="border-b border-gray-200 hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 text-gray-900 font-medium">{record.name}</td>
                          <td className="px-6 py-4 text-gray-700">{record.svcNo}</td>
                          <td className="px-6 py-4 text-gray-700">{record.rank}</td>
                          <td className="px-6 py-4 text-gray-700">
                            <div className="text-sm">
                              {record.tools.map((tool, i) => (
                                <div key={i} className="inline-block bg-blue-100 text-blue-800 px-2 py-1 rounded mr-1 mb-1">
                                  {tool}
                                </div>
                              ))}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-gray-700">{record.approver}</td>
                          <td className="px-6 py-4 text-gray-700 text-sm">
                            {new Date(record.issuedAt).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 text-center">
                            {record.canReturn ? (
                              <CheckCircle className="w-5 h-5 text-green-600 mx-auto" />
                            ) : (
                              <AlertTriangle className="w-5 h-5 text-orange-600 mx-auto" />
                            )}
                          </td>
                          <td className="px-6 py-4 text-gray-700 text-sm">
                            {record.returnedTools && record.returnedTools.length > 0 ? (
                              <div>
                                {record.returnedTools.map((tool, i) => (
                                  <div key={i} className="inline-block bg-green-100 text-green-800 px-2 py-1 rounded mr-1 mb-1 text-xs">
                                    {tool} ✓
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <span className="text-gray-400">-</span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-center">
                            {record.returnedAt ? (
                              <span className="inline-block bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold">
                                Completed
                              </span>
                            ) : (
                              <span className="inline-block bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-semibold">
                                Outstanding
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-center">
                            {!record.returnedAt && (
                              <button
                                onClick={() => {
                                  if (record.id) {
                                    deleteSpecialAuthorityRecord(record.id).catch((error) => {
                                      console.error("Error deleting record:", error);
                                      Swal.fire({
                                        icon: "error",
                                        title: "Delete Failed",
                                        text: "Could not delete the record. Please try again.",
                                      });
                                    });
                                  }
                                }}
                                className="text-red-600 hover:text-red-800 transition-colors"
                                aria-label={`Delete special authority record for ${record.name}`}
                                title={`Delete special authority record for ${record.name}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        
        {activeTab === "Policy" && (
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Tool Store Policies</h2>
            
            
            <div className="mb-8">
              <h3 className="text-lg font-bold text-blue-900 mb-4 pb-2 border-b-2 border-blue-200">
                ORDER FOR NCO IC ATTACHMENT
              </h3>
              <div className="space-y-3">
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">1.</span>
                  <p className="text-gray-700">You are totally responsible for the safety of tools during your attachment.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">2.</span>
                  <p className="text-gray-700">You are to take over the tools previous NCO and to ensure that proper handing/taking over is taken place.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">3.</span>
                  <p className="text-gray-700">Handing/Taking over certificates should be filled in duplicate, The original to be submitted to the no 07 sqn (DOCM / Officer I/C tool stores) and duplicate to be kept at the attachment. The additional tools (item such as Bambi buckets compressor washing plant, night sun, cargo nets, battery, seats etc.) also to be intimated in this certificate.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">4.</span>
                  <p className="text-gray-700">You are to ensure that the list of tools is retained in the toolbox/tool board at all times.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">5.</span>
                  <p className="text-gray-700">You are to ensure that the tools are locked at all times when not used by any Tradesmen.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">6.</span>
                  <p className="text-gray-700">You are to maintain a tool in/out register which should be kept in safe custody.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">7.</span>
                  <p className="text-gray-700">Ensure that tool check is carried out daily.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">8.</span>
                  <p className="text-gray-700">You are to ensure that no tools are taken out of the toolbox/tool board without your Permission.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">9.</span>
                  <p className="text-gray-700">You are to ensure that no tools are to be used for any other work other aircraft work.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">10.</span>
                  <p className="text-gray-700">If any tools mission from the toolbox/tool board you are responsible for the deficiency and liable for recovery action.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">13.</span>
                  <p className="text-gray-700">You are to ensure that all booked out tools during the day, are returning at case of work and sign the tool register. Any discrepancies are to be brought to the notice senior heli pilot / OCM on the same day.</p>
                </div>
              </div>
            </div>

            
            <div className="mb-8">
              <h3 className="text-lg font-bold text-blue-900 mb-4 pb-2 border-b-2 border-blue-200">
                LOST TOOL PROCEDURE
              </h3>
              <div className="space-y-3">
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">1.</span>
                  <p className="text-gray-700">When a tool is found missing the matter should be informed to the SNCO I/C ASR immediately.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">2.</span>
                  <p className="text-gray-700">SNCO I/C ASR should make all the efforts to find the tool.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">3.</span>
                  <p className="text-gray-700">If the tool is lost during a helicopter servicing the helicopter should not clear for flying until the tool is found.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">4.</span>
                  <p className="text-gray-700">If the tool is not found after a search the matter should be inform to the duty engineer and the OCM.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">5.</span>
                  <p className="text-gray-700">Only on the OCM&apos;s instructions the helicopter should be cleared for further flying.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">6.</span>
                  <p className="text-gray-700">SNCO I/C tool stores should raise F 664B against the name of the person who has book out the tool from the tool stores giving maximum three days time to find the tool.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">7.</span>
                  <p className="text-gray-700">SNCO I/C tool stores is to forward the F 664B to the OCM after completion of three days for accounting purpose.</p>
                </div>
              </div>
            </div>

            
            <div className="mb-8">
              <h3 className="text-lg font-bold text-blue-900 mb-4 pb-2 border-b-2 border-blue-200">
                ORDER FOR NCO IC TOOL
              </h3>
              <div className="space-y-3">
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">1.</span>
                  <p className="text-gray-700">And unusable tools, and is inform the OCM in writing through O I/C tool stores.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">2.</span>
                  <p className="text-gray-700">Ensure that the master listing of tools is handed over to the &quot;Tech Control&quot; for safekeeping.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">3.</span>
                  <p className="text-gray-700">Ensure that no tools are taken out of the hanger without proper authority of OCM / O I/C tool stores.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">4.</span>
                  <p className="text-gray-700">You are responsible to keep a track on test equipment & special tools, which are required to be calibrated periodically and inform O I/C of calibration of tools overdue.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">5.</span>
                  <p className="text-gray-700">You are to maintain a record on tools at all attachments & to ensure that a quarterly check is carried out at attachments by the JNCO I/C Heli Crew according to the record.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">6.</span>
                  <p className="text-gray-700">You are to totally responsible for the security and proper control of all the tools available in the tool stores.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">7.</span>
                  <p className="text-gray-700">You are to ensure that a tool store man is detailed every Two weeks by the W/O I/C hanger.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">8.</span>
                  <p className="text-gray-700">You are to raise F 664B in order to recover the cost of the missing tools from the responsible all personnel.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">9.</span>
                  <p className="text-gray-700">You are to ensure that all tools on the shadow boards are attached in order to identify the tool member.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">10.</span>
                  <p className="text-gray-700">You are to ensure that the tool store man isn&apos;t been used for any other duty in the hanger during his tour of duty.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">11.</span>
                  <p className="text-gray-700">You are to carry out surprise check at tool store in every week.</p>
                </div>
              </div>
            </div>

            
            <div className="mb-8">
              <h3 className="text-lg font-bold text-blue-900 mb-4 pb-2 border-b-2 border-blue-200">
                ORDER FOR THE STOREMAN OF THE TOOL STORES
              </h3>
              <div className="space-y-3">
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">1.</span>
                  <p className="text-gray-700">You are detailed for month on the store man.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">2.</span>
                  <p className="text-gray-700">You are to take over the tool stores from the previous month&apos;s store man.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">3.</span>
                  <p className="text-gray-700">You are to maintain Tools IN/OUT register and other available documents at the tool store properly.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">4.</span>
                  <p className="text-gray-700">You are to ensure that tools are not taken/given out of NO 07 Heli Squadron without proper authority from OCM/DOCM.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">5.</span>
                  <p className="text-gray-700">You are to ensure that the tools store is locked at all times when not used by any tradesmen.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">6.</span>
                  <p className="text-gray-700">You are to inform OFFICER I/C tool stores of any deficiencies on taking/handing over of the tool stores.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">7.</span>
                  <p className="text-gray-700">You are to check the tool BOOK IN/OUT register before cease work (that is at 1800 hrs) and report any deficiencies to JNCO I/C duty crew.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">8.</span>
                  <p className="text-gray-700">After 1800 hrs if any tool is missing from the tools stores, the person who booked out is responsible for the deficiencies and he is liable for recovery action.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">9.</span>
                  <p className="text-gray-700">If any tool is missing from the stores without having proper entry in BOOK IN/OUT register, store man is responsible for deficiencies and he is liable for recovery action.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">10.</span>
                  <p className="text-gray-700">If any deficiency is noted and if the item is not found within 24 hrs he is to take necessary action to recover the value of the item.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">11.</span>
                  <p className="text-gray-700">You are to inform to a responsible person of the duty crew, whenever you are leaving for meals etc and hand over the key to JNCO I/C ASR.</p>
                </div>
              </div>
            </div>

            
            <div className="mb-8">
              <h3 className="text-lg font-bold text-blue-900 mb-4 pb-2 border-b-2 border-blue-200">
                ORDERS FOR SNCO IC TOOL
              </h3>
              <div className="space-y-3">
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">1.</span>
                  <p className="text-gray-700">You are to totally responsible for the security and proper control of all the tools available in the tool stores.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">2.</span>
                  <p className="text-gray-700">You are to ensure that a tool store man is detailed every Two weeks by the W/O I/C hanger. The tool store man is detailed should be a minimum of 06 months&apos; hanger experienced Lac. Airman who has not been issued with a competency certificate is not authorized to be employed in tool stores.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">3.</span>
                  <p className="text-gray-700">You are to raise F 664B in order to recover the cost of the missing tools from the responsible all personnel.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">4.</span>
                  <p className="text-gray-700">You are to ensure that all tools on the shadow boards are attached in order to identify the tool member.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">5.</span>
                  <p className="text-gray-700">You are to ensure that the tool store man isn&apos;t been used for any other duty in the hanger during his tour of duty.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">6.</span>
                  <p className="text-gray-700">You are to carry out surprise check at tool store in every two weeks.</p>
                </div>
                
                <div className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2rem]">7.</span>
                  <p className="text-gray-700">You are to hand over the tool stores properly to another SNCO in the hanger when you are on leave or attachment. The handing over is to be conducted so that all tools are physically checked before handing over and tools available at attachments are also checked documentarily.</p>
                </div>
              </div>
            </div>
          </div>
        )}

       

        
        {activeTab === "Corrosion Check Monitoring" && (
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Corrosion Check Monitoring</h2>
            <p className="text-gray-600 mb-6">Record corrosion check inspections for tools.</p>
            
            <div className="max-w-2xl">
             
             

              
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Service Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={corrosionSvcSearch}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCorrosionSvcSearch(val);
                      if (val.length > 0) {
                        const all = getAllPersonnelFlat(personnelData);
                        const results = all
                          .filter(p =>
                            p.svcNo?.toLowerCase().includes(val.toLowerCase()) ||
                            p.name?.toLowerCase().includes(val.toLowerCase()) ||
                            p.rank?.toLowerCase().includes(val.toLowerCase())
                          )
                          .slice(0, 8)
                          .map(p => ({ svcNo: p.svcNo || "", rank: p.rank || "", name: p.name || "" }));
                        setCorrosionSvcResults(results);
                        setCorrosionSvcDropdownOpen(true);
                      } else {
                        setCorrosionSvcResults([]);
                        setCorrosionSvcDropdownOpen(false);
                        setCorrosionSelectedPerson(null);
                        setCorrosionServiceNumber("");
                      }
                    }}
                    placeholder="Search by service number, name or rank..."
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900"
                    autoComplete="off"
                  />
                  {corrosionSvcDropdownOpen && corrosionSvcResults.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-blue-200 rounded-xl shadow-2xl z-50 max-h-56 overflow-y-auto">
                      {corrosionSvcResults.map((p, i) => (
                        <button
                          key={i}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            setCorrosionSelectedPerson(p);
                            setCorrosionServiceNumber(p.svcNo);
                            setCorrosionSvcSearch(`${p.svcNo} — ${p.rank} ${p.name}`);
                            setCorrosionSvcDropdownOpen(false);
                          }}
                          className="w-full flex items-center gap-3 px-4 py-3 hover:bg-blue-50 border-b border-gray-100 last:border-0 text-left transition-colors"
                        >
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                            {p.name.charAt(0)}
                          </div>
                          <div>
                            <div className="font-semibold text-gray-900 text-sm">{p.name}</div>
                            <div className="text-xs text-gray-500">{p.rank} · {p.svcNo}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                
                {corrosionSelectedPerson && (
                  <div className="mt-2 flex gap-4 px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg text-sm">
                    <span className="text-blue-700 font-semibold">{corrosionSelectedPerson.rank}</span>
                    <span className="text-blue-900 font-bold">{corrosionSelectedPerson.name}</span>
                    <span className="text-blue-600 font-mono">{corrosionSelectedPerson.svcNo}</span>
                  </div>
                )}
              </div>

              
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Tool Category
                </label>
                <div className="w-full border-2 border-gray-300 rounded-xl bg-white">
                  
                  <div className="p-3 border-b border-gray-200">
                    <input
                      type="text"
                      value={corrosionCategorySearch}
                      onChange={(e) => setCorrosionCategorySearch(e.target.value)}
                      placeholder="🔍 Search categories..."
                      className="w-full px-3 py-2 border placeholder:text-black text-black border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                    />
                  </div>
                  
                  <div className="px-4 py-3 max-h-60 overflow-y-auto">
                    {toolCategories
                      .filter((cat) => cat.category.toLowerCase().includes(corrosionCategorySearch.toLowerCase()))
                      .map((cat) => (
                    <label key={cat.category} className="flex items-center gap-3 py-2 px-3 hover:bg-blue-50 rounded-lg cursor-pointer transition-colors">
                      <input
                        type="checkbox"
                        checked={corrosionCategory.includes(cat.category)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setCorrosionCategory([...corrosionCategory, cat.category]);
                          } else {
                            setCorrosionCategory(corrosionCategory.filter((c) => c !== cat.category));
                          }
                        }}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                      />
                      <span className="text-sm text-gray-700 font-medium">{cat.category}</span>
                    </label>
                  ))}
                    {toolCategories.filter((cat) => cat.category.toLowerCase().includes(corrosionCategorySearch.toLowerCase())).length === 0 && (
                      <p className="text-sm text-gray-500 text-center py-4">No categories found</p>
                    )}
                  </div>
                </div>
                {corrosionCategory.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {corrosionCategory.map((cat) => (
                      <span key={cat} className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 text-xs font-semibold rounded-full">
                        {cat}
                        <button
                          type="button"
                          onClick={() => setCorrosionCategory(corrosionCategory.filter((c) => c !== cat))}
                          className="hover:text-blue-900"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              
              <div className="mb-4">
                <label htmlFor="corrosion-remark" className="block text-sm font-semibold text-gray-700 mb-2">
                  Remark
                </label>
                <textarea
                  id="corrosion-remark"
                  value={corrosionRemark}
                  onChange={(e) => setCorrosionRemark(e.target.value)}
                  placeholder="Enter corrosion check remarks..."
                  rows={4}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 resize-none"
                />
              </div>

              
              <button
                onClick={handleSubmitCorrosionCheck}
                className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold py-3 px-6 rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                Submit Corrosion Check
              </button>
            </div>

            
            {savedCorrosionChecks.length > 0 && (
              <div className="mt-8">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Saved Corrosion Checks</h3>
                <div className="space-y-4">
                  {savedCorrosionChecks.map((check) => (
                    <div
                      key={check.id}
                      className="bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-3 py-1 bg-blue-500 text-white text-xs font-semibold rounded-full">
                            {check.serviceNumber}
                          </span>
                          <span className="px-3 py-1 bg-indigo-100 text-indigo-700 text-xs font-semibold rounded-full">
                            {check.rank}
                          </span>
                          {check.category.split(', ').map((cat, idx) => (
                            <span key={idx} className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-semibold rounded-full">
                              {cat}
                            </span>
                          ))}
                          <span className="text-sm text-gray-500">
                            {new Date(check.date).toLocaleDateString("en-US", {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteCorrosionCheck(check.id)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-3 h-3" />
                          Delete
                        </button>
                      </div>
                      <p className="text-gray-800 font-semibold mb-2">{check.name}</p>
                      <p className="text-gray-800 leading-relaxed">{check.remark}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        
        {activeTab === "Tool Inventory Management" && (
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Tool Inventory Management</h2>
            <p className="text-gray-600 mb-6">Add new tools or remove damaged / lost tools from the inventory.</p>
            
            <div className="flex flex-wrap justify-start gap-3">

              
              <button
                className="flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-xl hover:bg-green-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
                onClick={async () => {
                  Swal.fire({ title: 'Loading categories...', text: 'Please wait', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

                  const firebaseCategories = await getToolCategories();
                  const staticCategories = getStaticToolCategories();

                  type AddToolCategory = { category: string; tools: ToolItem[] | Record<string, ToolItem> };
                  const catMap = new Map<string, AddToolCategory>();
                  [...firebaseCategories, ...staticCategories].forEach((cat: AddToolCategory) => {
                    if (!catMap.has(cat.category)) catMap.set(cat.category, cat);
                  });
                  const sortedCats = Array.from(catMap.values()).sort((a, b) => a.category.localeCompare(b.category));

                  Swal.close();
                  await new Promise(r => setTimeout(r, 100));

                  const addCatHtml = `
                    <style>
                      .ac-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:12px;padding:10px;max-height:420px;overflow-y:auto;}
                      .ac-card{padding:18px;border:2px solid #e5e7eb;border-radius:12px;cursor:pointer;transition:all .25s;background:#fff;text-align:center;}
                      .ac-card:hover{border-color:#16a34a;transform:translateY(-3px);box-shadow:0 8px 16px rgba(22,163,74,.15);}
                      .ac-card.selected{border-color:#16a34a;background:linear-gradient(135deg,#f0fdf4,#dcfce7);box-shadow:0 4px 12px rgba(22,163,74,.3);}
                      .ac-new{border:2px dashed #16a34a!important;background:#f0fdf4!important;}
                      .ac-icon{font-size:26px;margin-bottom:6px;}
                      .ac-name{font-weight:600;color:#1f2937;font-size:13px;}
                    </style>
                    <div class="ac-grid">
                      <div class="ac-card ac-new" data-cat="__new__"><div class="ac-icon">➕</div><div class="ac-name">New Category</div></div>
                      ${sortedCats.map(c => `<div class="ac-card" data-cat="${c.category}"><div class="ac-icon">🗂️</div><div class="ac-name">${c.category}</div></div>`).join('')}
                    </div>
                  `;

                  const catResult = await Swal.fire({
                    title: '<div style="font-size:22px;color:#1f2937;">🗂️ Select Category</div>',
                    html: addCatHtml, width: '720px',
                    showCancelButton: true,
                    confirmButtonColor: '#16a34a', cancelButtonColor: '#6b7280',
                    confirmButtonText: 'Next →', cancelButtonText: 'Cancel',
                    didOpen: () => {
                      let sel: HTMLElement | null = null;
                      document.querySelectorAll('.ac-card').forEach(card => {
                        card.addEventListener('click', () => {
                          if (sel) sel.classList.remove('selected');
                          sel = card as HTMLElement; sel.classList.add('selected');
                          const btn = Swal.getConfirmButton() as HTMLButtonElement;
                          if (btn) { btn.disabled = false; btn.style.opacity = '1'; btn.style.cursor = 'pointer'; }
                        });
                      });
                      const btn = Swal.getConfirmButton() as HTMLButtonElement;
                      if (btn) { btn.disabled = true; btn.style.opacity = '0.5'; btn.style.cursor = 'not-allowed'; }
                    },
                    preConfirm: () => {
                      const s = document.querySelector('.ac-card.selected');
                      if (!s) { Swal.showValidationMessage('Please select a category!'); return null; }
                      return s.getAttribute('data-cat');
                    }
                  });

                  if (!catResult.isConfirmed || !catResult.value) return;

                  let finalCategory = catResult.value as string;

                  if (finalCategory === '__new__') {
                    const newCatResult = await Swal.fire({
                      title: '➕ New Category Name', input: 'text',
                      inputPlaceholder: 'e.g., Hand Tools, Power Tools',
                      showCancelButton: true,
                      confirmButtonColor: '#16a34a', cancelButtonColor: '#6b7280',
                      confirmButtonText: 'Create & Continue →',
                      inputValidator: (v) => (!v?.trim() ? 'Please enter a category name!' : null)
                    });
                    if (!newCatResult.isConfirmed || !newCatResult.value) return;
                    Swal.fire({ title: 'Creating category...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
                    await addNewToolCategory(newCatResult.value.trim());
                    Swal.close();
                    finalCategory = newCatResult.value.trim();
                  }

                  const detailsHtml = `
                    <style>
                      .at-form{display:flex;flex-direction:column;gap:14px;padding:6px 2px;text-align:left;}
                      .at-form label{font-weight:600;font-size:13px;color:#374151;margin-bottom:3px;display:block;}
                      .at-form input,.at-form textarea{width:100%;padding:10px 14px;border:2px solid #d1fae5;border-radius:10px;font-size:14px;color:#111827;box-sizing:border-box;transition:all .2s;}
                      .at-form input:focus,.at-form textarea:focus{outline:none;border-color:#16a34a;box-shadow:0 0 0 3px rgba(22,163,74,.12);}
                      .at-badge{display:inline-block;background:#dcfce7;color:#15803d;padding:4px 14px;border-radius:99px;font-size:13px;font-weight:600;}
                      .at-note{font-size:12px;color:#6b7280;padding:8px 12px;background:#f9fafb;border-radius:8px;border:1px solid #e5e7eb;margin-top:4px;}
                    </style>
                    <div class="at-form">
                      <div><span class="at-badge">Category: ${finalCategory}</span></div>
                      <div><label for="at-desc">Tool Description <span style="color:red">*</span></label><input id="at-desc" type="text" placeholder="e.g., Phillips Head Screwdriver" /></div>
                      <div><label for="at-size">Size <span style="color:red">*</span></label><input id="at-size" type="text" placeholder="e.g., Medium, #2, 10mm" /></div>
                      <div><label for="at-qty">Quantity <span style="color:red">*</span></label><input id="at-qty" type="number" min="1" placeholder="e.g., 5" /></div>
                      <div><label for="at-reason">Reason / Remark (optional)</label><textarea id="at-reason" rows="2" placeholder="e.g., Stock depleted, new requirement..."></textarea></div>
                      <div class="at-note">This request will be sent to admin for approval before the tool is added to inventory.</div>
                    </div>
                  `;

                  const detailsResult = await Swal.fire<{ desc: string; size: string; qty: number; reason: string }>({
                    title: '<div style="font-size:22px;color:#1f2937;">Add Tool Request</div>',
                    html: detailsHtml, width: '500px',
                    showCancelButton: true,
                    confirmButtonColor: '#16a34a', cancelButtonColor: '#6b7280',
                    confirmButtonText: 'Submit for Approval', cancelButtonText: 'Cancel',
                    preConfirm: () => {
                      const desc = (document.getElementById('at-desc') as HTMLInputElement)?.value.trim();
                      const size = (document.getElementById('at-size') as HTMLInputElement)?.value.trim();
                      const qty = parseInt((document.getElementById('at-qty') as HTMLInputElement)?.value);
                      const reason = (document.getElementById('at-reason') as HTMLTextAreaElement)?.value.trim();
                      if (!desc) { Swal.showValidationMessage('Description is required!'); return null; }
                      if (!size) { Swal.showValidationMessage('Size is required!'); return null; }
                      if (!qty || qty < 1) { Swal.showValidationMessage('Quantity must be at least 1!'); return null; }
                      return { desc, size, qty, reason: reason || '' };
                    }
                  });

                  if (!detailsResult.isConfirmed || !detailsResult.value) return;

                  const { desc, size, qty, reason } = detailsResult.value;

                  Swal.fire({ title: 'Submitting request...', text: 'Please wait', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

                  try {
                    await createToolAdditionRequest({
                      requestedBy: session?.name || 'Unknown',
                      requestedBySvcNo: session?.svcNo || 'Unknown',
                      category: finalCategory,
                      description: desc,
                      size,
                      qty,
                      reason,
                    });

                    await Swal.fire({
                      icon: 'success',
                      title: 'Request Submitted!',
                      html: '<p>Your request to add <strong>' + desc + '</strong> (' + size + ' x ' + qty + ') to <strong>' + finalCategory + '</strong> has been sent to admin for approval.</p>',
                      confirmButtonColor: '#16a34a',
                    });
                  } catch (err) {
                    console.error(err);
                    await Swal.fire({
                      icon: 'error', title: 'Failed',
                      text: 'Failed to submit request. Please try again.',
                      confirmButtonColor: '#dc2626',
                    });
                  }
                }}
              >
                <span className="text-lg font-bold">+</span>
                Add Tool
              </button>

              <Link
                href="/toolstore/add-location"
                className="flex items-center gap-2 bg-slate-800 text-white px-6 py-3 rounded-xl hover:bg-slate-900 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <span className="text-lg font-bold">+</span>
                Manage Locations
              </Link>

              
              <button
                className="flex items-center gap-2 bg-red-600 text-white px-6 py-3 rounded-xl hover:bg-red-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
                onClick={async () => {
                  Swal.fire({
                    title: 'Loading categories...',
                    text: 'Please wait',
                    allowOutsideClick: false,
                    didOpen: () => { Swal.showLoading(); }
                  });

                  const firebaseCategories = await getToolCategories();
                  const staticCategories = getStaticToolCategories();
                  
                  type ToolCategory = { category: string; tools: ToolItem[] | Record<string, ToolItem> };
                  const allCategories = new Map<string, ToolCategory>();
                  
                  [...firebaseCategories, ...staticCategories].forEach((cat: ToolCategory) => {
                    if (!allCategories.has(cat.category)) {
                      const normalized = {
                        ...cat,
                        tools: Array.isArray(cat.tools) ? cat.tools : Object.values(cat.tools || {})
                      };
                      allCategories.set(cat.category, normalized);
                    } else {
                      const existing = allCategories.get(cat.category)!;
                      const existingToolsArray = Array.isArray(existing.tools) ? existing.tools : Object.values(existing.tools || {});
                      const newToolsArray = Array.isArray(cat.tools) ? cat.tools : Object.values(cat.tools || {});
                      const mergedTools = [...existingToolsArray];
                      (newToolsArray as ToolItem[]).forEach((tool: ToolItem) => {
                        if (!mergedTools.some((t: ToolItem) => t.id === tool.id)) {
                          mergedTools.push(tool);
                        }
                      });
                      allCategories.set(cat.category, { ...existing, tools: mergedTools });
                    }
                  });

                  const categories = Array.from(allCategories.values()).sort((a: ToolCategory, b: ToolCategory) => a.category.localeCompare(b.category));

                  Swal.close();
                  await new Promise(resolve => setTimeout(resolve, 100));

                  if (categories.length === 0) {
                    Swal.fire({ icon: 'info', title: 'No Categories Found', text: 'There are no tool categories available.', confirmButtonColor: "#6b7280" });
                    return;
                  }

                  const categoryHtml = `
                    <style>
                      .category-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 12px; padding: 10px; max-height: 450px; overflow-y: auto; }
                      .category-card { padding: 20px; border: 2px solid #e5e7eb; border-radius: 12px; cursor: pointer; transition: all 0.3s; background: linear-gradient(135deg, #ffffff 0%, #f9fafb 100%); text-align: center; }
                      .category-card:hover { border-color: #dc2626; transform: translateY(-4px); box-shadow: 0 8px 16px rgba(220, 38, 38, 0.15); }
                      .category-card.selected { border-color: #dc2626; background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%); box-shadow: 0 4px 12px rgba(220, 38, 38, 0.3); }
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

                  const { value: categoryIndex, isDismissed } = await Swal.fire({
                    title: '<div style="font-size: 24px; color: #1f2937;">🗂️ Select Tool Category</div>',
                    html: categoryHtml, width: '800px',
                    showCancelButton: true,
                    confirmButtonColor: "#dc2626", cancelButtonColor: "#6b7280",
                    confirmButtonText: "Next →", cancelButtonText: "Cancel",
                    didOpen: () => {
                      const cards = document.querySelectorAll('.category-card');
                      let selected: HTMLElement | null = null;
                      cards.forEach((card) => {
                        card.addEventListener('click', () => {
                          if (selected) selected.classList.remove('selected');
                          selected = card as HTMLElement; selected.classList.add('selected');
                          const confirmBtn = Swal.getConfirmButton() as HTMLButtonElement;
                          if (confirmBtn) { confirmBtn.disabled = false; confirmBtn.style.opacity = '1'; confirmBtn.style.cursor = 'pointer'; }
                        });
                      });
                      const confirmBtn = Swal.getConfirmButton() as HTMLButtonElement;
                      if (confirmBtn) { confirmBtn.disabled = true; confirmBtn.style.opacity = '0.5'; confirmBtn.style.cursor = 'not-allowed'; }
                    },
                    preConfirm: () => {
                      const selected = document.querySelector('.category-card.selected');
                      if (!selected) { Swal.showValidationMessage('Please select a category!'); return null; }
                      return selected.getAttribute('data-index');
                    }
                  });

                  if (isDismissed || categoryIndex === null || categoryIndex === undefined) return;

                  const selectedCategory = categories[parseInt(categoryIndex)];

                  let tools: ToolItem[] = [];
                  if (Array.isArray(selectedCategory.tools)) {
                    tools = selectedCategory.tools;
                  } else if (typeof selectedCategory.tools === 'object' && selectedCategory.tools !== null) {
                    tools = Object.values(selectedCategory.tools);
                  }

                  if (tools.length === 0) {
                    Swal.fire({ icon: 'info', title: 'No Tools Found', text: `Category "${selectedCategory.category}" has no tools.`, confirmButtonColor: "#6b7280" });
                    return;
                  }

                  const toolsHtml = `
                    <style>
                      .search-box { width: 100%; padding: 12px 16px; border: 2px solid #e5e7eb; border-radius: 10px; font-size: 14px; margin-bottom: 16px; transition: all 0.3s; }
                      .search-box:focus { outline: none; border-color: #dc2626; box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.1); }
                      .tools-grid { display: grid; gap: 10px; max-height: 400px; overflow-y: auto; padding: 5px; }
                      .tool-card { padding: 16px; border: 2px solid #e5e7eb; border-radius: 10px; cursor: pointer; transition: all 0.3s; background: white; }
                      .tool-card:hover { border-color: #dc2626; transform: translateX(4px); box-shadow: 0 4px 12px rgba(220, 38, 38, 0.15); }
                      .tool-card.selected { border-color: #dc2626; background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%); box-shadow: 0 4px 12px rgba(220, 38, 38, 0.3); }
                      .tool-title { font-weight: 600; color: #1f2937; font-size: 15px; margin-bottom: 8px; }
                      .tool-details { display: flex; gap: 16px; flex-wrap: wrap; font-size: 13px; color: #6b7280; }
                      .tool-detail { display: flex; align-items: center; gap: 4px; }
                    </style>
                    <input type="text" class="search-box" placeholder="🔍 Search tools..." id="tool-search">
                    <div class="tools-grid" id="tools-container">
                      ${tools.map((tool, idx) => `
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

                  const { value: toolIndex, isDismissed: toolDismissed, dismiss } = await Swal.fire({
                    title: `<div style="font-size: 24px; color: #1f2937;">🔧 Select Tool from ${selectedCategory.category}</div>`,
                    html: toolsHtml, width: '700px',
                    showCancelButton: true,
                    confirmButtonColor: "#dc2626", cancelButtonColor: "#6b7280",
                    confirmButtonText: "Delete Tool", cancelButtonText: "← Back",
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
                          selected = card as HTMLElement; selected.classList.add('selected');
                          const confirmBtn = Swal.getConfirmButton() as HTMLButtonElement;
                          if (confirmBtn) { confirmBtn.disabled = false; confirmBtn.style.opacity = '1'; confirmBtn.style.cursor = 'pointer'; }
                        });
                      });
                      const confirmBtn = Swal.getConfirmButton() as HTMLButtonElement;
                      if (confirmBtn) { confirmBtn.disabled = true; confirmBtn.style.opacity = '0.5'; confirmBtn.style.cursor = 'not-allowed'; }
                    },
                    preConfirm: () => {
                      const selected = document.querySelector('.tool-card.selected');
                      if (!selected) { Swal.showValidationMessage('Please select a tool!'); return null; }
                      return selected.getAttribute('data-index');
                    }
                  });

                  if (toolDismissed && dismiss === Swal.DismissReason.cancel) {
                    const button = document.querySelector('.bg-red-600') as HTMLButtonElement;
                    button?.click();
                    return;
                  }

                  if (toolIndex === null || toolIndex === undefined) return;

                  const selectedTool = tools[parseInt(toolIndex)];

                  const reasonResult = await Swal.fire({
                    title: '📝 Reason for Deletion',
                    html: `
                      <div style="text-align: left; padding: 20px; background: #fef2f2; border-radius: 10px; margin: 10px 0; border: 2px solid #fca5a5;">
                        <div style="font-size: 18px; font-weight: 700; color: #991b1b; margin-bottom: 12px;">${selectedTool.description}</div>
                        <div style="color: #6b7280; margin-bottom: 8px;">📏 Size: <strong>${selectedTool.size}</strong></div>
                        <div style="color: #6b7280; margin-bottom: 8px;">🔖 ID: <strong>${selectedTool.id}</strong></div>
                        <div style="color: #6b7280; margin-bottom: 8px;">📦 Category: <strong>${selectedCategory.category}</strong></div>
                      </div>
                    `,
                    input: 'textarea',
                    inputLabel: 'Please provide a reason for removing this tool',
                    inputPlaceholder: 'Enter reason (e.g., damaged, lost, obsolete)...',
                    inputAttributes: { 'aria-label': 'Reason for deletion', 'rows': '4' },
                    showCancelButton: true,
                    confirmButtonColor: '#dc2626', cancelButtonColor: '#6b7280',
                    confirmButtonText: 'Submit Request', cancelButtonText: 'Cancel',
                    inputValidator: (value) => {
                      if (!value || value.trim() === '') return 'Please provide a reason for deletion!';
                      return null;
                    }
                  });

                  if (reasonResult.isConfirmed && reasonResult.value) {
                    Swal.fire({ title: 'Submitting request...', text: 'Please wait', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
                    try {
                      const currentSession = await getPageSession('toolstore');
                      await createDeletionRequest({
                        requestedBy: currentSession?.name || 'Unknown',
                        requestedBySvcNo: currentSession?.svcNo || 'Unknown',
                        toolId: selectedTool.id,
                        toolDescription: selectedTool.description,
                        toolSize: selectedTool.size,
                        category: selectedCategory.category,
                        reason: reasonResult.value
                      });
                      await Swal.fire({
                        icon: 'success', title: '✅ Request Submitted!',
                        html: `<p>Your tool removal request has been sent to admin for approval.</p><p class="text-sm text-gray-600 mt-2">Tool: <strong>${selectedTool.description}</strong></p>`,
                        confirmButtonColor: "#10b981",
                      });
                    } catch (error) {
                      console.error('Error creating deletion request:', error);
                      await Swal.fire({ icon: 'error', title: '❌ Failed', text: 'Failed to submit deletion request. Please try again.', confirmButtonColor: "#dc2626" });
                    }
                  }
                }}
              >
                <Trash2 className="w-4 h-4" />
                Remove Tool
              </button>
            </div>
          </div>
        )}

        
        {activeTab === "Calibration Tool Monitoring" && (
          <CalibrationToolTable />
        )}

        
        {activeTab === "Independent Check" && (
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Independent Check</h2>
            <p className="text-gray-600 mb-6">Select the inspector for independent tool verification.</p>
            
            <div className="max-w-md">
              <label htmlFor="inspector-select" className="block text-sm font-semibold text-gray-700 mb-3">
                Select Inspector
              </label>
              <div className="relative">
                <select
                  id="inspector-select"
                  value={selectedInspector}
                  onChange={(e) => setSelectedInspector(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 font-medium cursor-pointer transition-all duration-200 hover:border-gray-400"
                >
                  <option value="JWCO I/C">JNCO I/C</option>
                  <option value="SNCO I/C">SNCO I/C</option>
                  <option value="OFF I/C">OFF I/C</option>
                  <option value="OCM">OCM</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-700">
                  
                </div>
              </div>
              
              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                <p className="text-sm text-blue-800">
                  <strong>Selected Inspector:</strong> {selectedInspector}
                </p>
              </div>

              
              <div className="mt-6">
                <label htmlFor="inspector-remark" className="block text-sm font-semibold text-gray-700 mb-3">
                  Remark
                </label>
                <textarea
                  id="inspector-remark"
                  value={inspectorRemark}
                  onChange={(e) => setInspectorRemark(e.target.value)}
                  placeholder="Enter your remark here..."
                  rows={4}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 resize-none"
                />
              </div>

              
              <button
                onClick={handleSubmitRemark}
                className="mt-4 w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold py-3 px-6 rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                Submit Remark
              </button>
            </div>

            
            {savedRemarks.length > 0 && (
              <div className="mt-8">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Saved Remarks</h3>
                <div className="space-y-4">
                  {savedRemarks.map((item) => (
                    <div
                      key={item.id}
                      className="bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <span className="px-3 py-1 bg-blue-500 text-white text-xs font-semibold rounded-full">
                            {item.inspector}
                          </span>
                          <span className="text-sm text-gray-500">
                            {new Date(item.date).toLocaleDateString("en-US", {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteRemark(item.id)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-3 h-3" />
                          Delete
                        </button>
                      </div>
                      <p className="text-gray-800 leading-relaxed">{item.remark}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

         
        {activeTab === "Daily Tool Check" && (
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Daily Tool Check</h2>
            <p className="text-gray-600 mb-6">Submit a daily tool check request for Crew Chief approval.</p>

            <div className="max-w-2xl">
              
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Service Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={dailyToolSvcSearch}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDailyToolSvcSearch(val);
                      if (val.length > 0) {
                        const all = getAllPersonnelFlat(personnelData);
                        const results = all
                          .filter(p =>
                            p.svcNo?.toLowerCase().includes(val.toLowerCase()) ||
                            p.name?.toLowerCase().includes(val.toLowerCase()) ||
                            p.rank?.toLowerCase().includes(val.toLowerCase())
                          )
                          .slice(0, 8)
                          .map(p => ({ svcNo: p.svcNo || "", rank: p.rank || "", name: p.name || "" }));
                        setDailyToolSvcResults(results);
                        setDailyToolSvcDropdownOpen(true);
                      } else {
                        setDailyToolSvcResults([]);
                        setDailyToolSvcDropdownOpen(false);
                        setDailyToolSelectedPerson(null);
                      }
                    }}
                    placeholder="Search by service number, name or rank..."
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white text-gray-900"
                    autoComplete="off"
                  />
                  {dailyToolSvcDropdownOpen && dailyToolSvcResults.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-indigo-200 rounded-xl shadow-2xl z-50 max-h-56 overflow-y-auto">
                      {dailyToolSvcResults.map((p, i) => (
                        <button
                          key={i}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            setDailyToolSelectedPerson(p);
                            setDailyToolSvcSearch(`${p.svcNo} — ${p.rank} ${p.name}`);
                            setDailyToolSvcDropdownOpen(false);
                          }}
                          className="w-full flex items-center gap-3 px-4 py-3 hover:bg-indigo-50 border-b border-gray-100 last:border-0 text-left transition-colors"
                        >
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                            {p.name.charAt(0)}
                          </div>
                          <div>
                            <div className="font-semibold text-gray-900 text-sm">{p.name}</div>
                            <div className="text-xs text-gray-500">{p.rank} · {p.svcNo}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {dailyToolSelectedPerson && (
                  <div className="mt-2 flex gap-4 px-3 py-2 bg-indigo-50 border border-indigo-200 rounded-lg text-sm">
                    <span className="text-indigo-700 font-semibold">{dailyToolSelectedPerson.rank}</span>
                    <span className="text-indigo-900 font-bold">{dailyToolSelectedPerson.name}</span>
                    <span className="text-indigo-600 font-mono">{dailyToolSelectedPerson.svcNo}</span>
                  </div>
                )}
              </div>

              
              <div className="mb-4">
                <label htmlFor="daily-tool-remark" className="block text-sm font-semibold text-gray-700 mb-2">
                  Remark <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="daily-tool-remark"
                  value={dailyToolRemark}
                  onChange={(e) => setDailyToolRemark(e.target.value)}
                  placeholder="Enter daily tool check remarks..."
                  rows={4}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white text-gray-900 resize-none"
                />
              </div>

              <button
                onClick={handleSubmitDailyToolCheck}
                className="w-full bg-gradient-to-r from-indigo-500 to-indigo-600 text-white font-semibold py-3 px-6 rounded-xl hover:from-indigo-600 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                Submit to Crew Chief
              </button>
            </div>

            
            {savedDailyToolChecks.length > 0 && (
              <div className="mt-10">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Accepted Daily Tool Checks</h3>
                <div className="space-y-4">
                  {savedDailyToolChecks.map((check) => (
                    <div key={check.id} className="bg-gradient-to-br from-indigo-50 to-indigo-100 border border-indigo-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-3 py-1 bg-indigo-600 text-white text-xs font-semibold rounded-full">{check.serviceNumber}</span>
                          <span className="px-3 py-1 bg-indigo-100 text-indigo-700 text-xs font-semibold rounded-full">{check.rank}</span>
                          <span className="text-sm text-gray-500">
                            {new Date(check.date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                          </span>
                        </div>
                        <button
                          onClick={() => handleDeleteDailyToolCheck(check.id)}
                          className="p-1.5 rounded-lg text-red-400 hover:text-red-600 hover:bg-red-100 transition-colors"
                          title="Delete record"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-gray-800 font-semibold mb-1">{check.name}</p>
                      <p className="text-gray-700"><span className="font-medium text-gray-500 text-xs uppercase tracking-wide">Remark:</span> {check.remark}</p>
                      {check.crewChiefRemark && (
                        <p className="text-indigo-700 mt-1 text-sm italic"><span className="font-semibold not-italic">Crew Chief:</span> {check.crewChiefRemark}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
        </div>
      </div>

      
      {showReturnConfirm && toolToReturn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-md mx-4 animate-slideUp">
            <div className="bg-white rounded-2xl shadow-2xl p-8 border border-gray-100">
              
              <button
                onClick={() => {
                  setShowReturnConfirm(false);
                  setToolToReturn(null);
                }}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors p-1 hover:bg-gray-100 rounded-full"
                aria-label="Close dialog"
              >
                <X className="w-5 h-5" />
              </button>

              
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  Confirm Tool Return
                </h2>
                <p className="text-gray-600">
                  Please verify this is the correct tool you want to return
                </p>
              </div>

              
              <div className="mb-6 bg-gray-50 rounded-xl p-6 border-2 border-gray-200">
                {toolToReturn.imageUrl ? (
                  <div className="flex justify-center">
                    <Image
                      src={toolToReturn.imageUrl}
                      alt={toolToReturn.name}
                      width={200}
                      height={200}
                      className="object-contain rounded-lg"
                    />
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-8">
                    <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mb-3">
                      <Package className="w-12 h-12 text-gray-400" />
                    </div>
                    <p className="text-gray-500 text-sm">No image available</p>
                  </div>
                )}
              </div>

              
              <div className="mb-6 text-center">
                <p className="text-sm font-semibold text-gray-600 mb-1">Tool Name</p>
                <p className="text-lg font-bold text-gray-900">{toolToReturn.name}</p>
              </div>

              
              <div className="flex gap-3">
                <button
                  onClick={confirmToolReturn}
                  className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold py-3 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-5 h-5" />
                  Approve & Return
                </button>
                <button
                  onClick={rejectToolReturn}
                  className="flex-1 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-semibold py-3 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                >
                  <X className="w-5 h-5" />
                  Reject
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
function getAllPersonnelFlat(personnelData: PersonnelData): Personnel[] {
  const allPersonnel: Personnel[] = [];
  
  Object.values(personnelData).forEach((categoryPersonnel) => {
    if (Array.isArray(categoryPersonnel)) {
      allPersonnel.push(...categoryPersonnel);
    }
  });
  
  return allPersonnel;
}

