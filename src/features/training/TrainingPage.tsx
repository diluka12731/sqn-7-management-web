"use client";
import React, { useState, useEffect } from "react";
import { subscribeToTrainingRecords, addTrainingRecord, deleteTrainingRecord, type TrainingRecordFirebase } from "@/lib/firebase-training";
import { createTrainingDeletionRequest, subscribeToTrainingDeletionRequests, type TrainingDeletionRequest } from "@/lib/firebase-approvals";
import Swal from "sweetalert2";
import {
  X,
  GraduationCap,
  User,
  ChevronDown,
  LogOut,
  Trash2,
  Clock,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import LoginModal from "@/components/LoginModal";
import { clearPageSession, getPageSession, clearStaleSessions } from "@/lib/firebase-session";
import { clearSessionBySvcNo } from "@/lib/session";
import { personnelData as staticPersonnelData } from "@/lib/personnel";
import { subscribeToPersonnel, type PersonnelData, type Personnel } from "@/lib/firebase-personnel";

// Helper function to safely flatten personnel data
function getAllPersonnelFlat(personnelData: PersonnelData): Personnel[] {
  try {
    return Object.values(personnelData)
      .flatMap((category) =>
        Array.isArray(category)
          ? category
          : Object.values(category as Record<string, Personnel>)
      )
      .filter((p): p is Personnel => !!p && typeof p === "object" && "svcNo" in p);
  } catch (error) {
    console.error('Error flattening personnel data:', error);
    return [];
  }
}

export default function TrainingPage() {
  const [trainingRecords, setTrainingRecords] = useState<TrainingRecordFirebase[]>([]);
  const [deletionRequests, setDeletionRequests] = useState<TrainingDeletionRequest[]>([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [session, setSessionState] = useState<{
    name: string;
    svcNo: string;
  } | null>(null);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [personnelData, setPersonnelData] = useState<typeof staticPersonnelData>(staticPersonnelData);
  
  // Training Form states
  const [showTrainingForm, setShowTrainingForm] = useState(false);
  const [serviceNumber, setServiceNumber] = useState("");
  const [rank, setRank] = useState("");
  const [name, setName] = useState("");
  const [currentCompetencyLevel] = useState("");
  const [syllabusNo, setSyllabusNo] = useState("");
  const [requiredTypeCompetency, setRequiredTypeCompetency] = useState("");
  const [postedDate, setPostedDate] = useState("");
  const [initialRenewal, setInitialRenewal] = useState("");
  const [lastCompetencyDateAuthority, setLastCompetencyDateAuthority] = useState("");
  const [instructors, setInstructors] = useState("");
  const [duration, setDuration] = useState("");
  const [showTrainingRecords, setShowTrainingRecords] = useState(false);
  const [showRejectedRecords, setShowRejectedRecords] = useState(false);

  // SVC No search states
  const [svcSearch, setSvcSearch] = useState("");
  const [svcResults, setSvcResults] = useState<{ svcNo: string; rank: string; name: string }[]>([]);
  const [svcDropdownOpen, setSvcDropdownOpen] = useState(false);

  // Subscribe to Firebase training records
  useEffect(() => {
    const unsubscribe = subscribeToTrainingRecords((records) => {
      setTrainingRecords(records);
    });
    return unsubscribe;
  }, []);

  // Subscribe to training deletion requests
  useEffect(() => {
    const unsubscribe = subscribeToTrainingDeletionRequests((requests) => {
      setDeletionRequests(requests);
      
      // Auto-delete if approved
      requests.forEach(async (request) => {
        if (request.status === "approved" && request.trainingRecordId) {
          try {
            await deleteTrainingRecord(request.trainingRecordId);
          } catch (error) {
            console.error("Failed to delete approved training record:", error);
          }
        }
      });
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

  // Check login status on mount and validate Firebase session
  useEffect(() => {
    async function validateSession() {
      try {
        await clearStaleSessions(60 * 60 * 1000);
        
        const currentSession = await getPageSession("training");
        
        if (currentSession) {
          // Restrict training page access to specific users only
          // Only users 12731 and 41689 are authorized
          const authorizedSvcNos = ["12731", "41689"];
          
          if (!authorizedSvcNos.includes(currentSession.svcNo)) {
            // Unauthorized user - clear session
            clearSessionBySvcNo(currentSession.svcNo);
            await clearPageSession("training");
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
    
    const interval = setInterval(validateSession, 30000);
    return () => clearInterval(interval);
  }, []);

  async function handleLoginSuccess() {
    const currentSession = await getPageSession("training");
    if (currentSession) {
      setIsLoggedIn(true);
      setSessionState(currentSession);
    }
  }

  async function handleLogout() {
    try {
      // Clear Firebase session
      await clearPageSession("training");
      
      // Verify Firebase session is cleared
      const verifySession = await getPageSession("training");
      if (verifySession) {
        console.error("⚠️ Warning: Firebase session still exists after clear attempt");
        await clearPageSession("training");
      }
      
      // Clear local session
      if (session?.svcNo) {
        clearSessionBySvcNo(session.svcNo);
      }
      
      setIsLoggedIn(false);
      setSessionState(null);
    } catch (error) {
      console.error("❌ Error during logout:", error);
    }
  }

  function handleAddTraining() {
    setShowTrainingForm(true);
    setShowTrainingRecords(false);
    setShowRejectedRecords(false);
  }

  function handleCloseTrainingForm() {
    setShowTrainingForm(false);
    setServiceNumber("");
    setRank("");
    setName("");
    setSvcSearch("");
    setSvcResults([]);
    setSvcDropdownOpen(false);
    setSyllabusNo("");
    setRequiredTypeCompetency("");
    setPostedDate("");
    setInitialRenewal("");
    setLastCompetencyDateAuthority("");
    setInstructors("");
    setDuration("");
  }

  function handleSubmitTraining(e: React.FormEvent) {
    e.preventDefault();
    addTrainingRecord({
      serviceNumber,
      rank,
      name,
      currentCompetencyLevel,
      syllabusNo,
      requiredTypeCompetency,
      postedDate,
      initialRenewal,
      lastCompetencyDateAuthority,
      instructors,
      duration,
    });
    handleCloseTrainingForm();
    
    // Auto-open records after submission
    setShowTrainingRecords(true);
    
    Swal.fire({
      icon: "success",
      title: "Success!",
      text: "Training record added successfully!",
      toast: true,
      position: "top-end",
      showConfirmButton: false,
      timer: 2000,
      timerProgressBar: true,
    });
  }

  async function handleDeleteTraining(id: string, record: TrainingRecordFirebase) {
    // Check if there's already a pending request for this record
    const existingRequest = deletionRequests.find(
      req => req.trainingRecordId === id && req.status === "pending"
    );

    if (existingRequest) {
      Swal.fire({
        icon: "info",
        title: "Request Already Pending",
        text: "A deletion request for this training record is already awaiting admin approval.",
        confirmButtonColor: "#0d9488",
      });
      return;
    }

    const { value: reason } = await Swal.fire({
      title: "Request Training Record Deletion",
      html: `
        <div style="text-align: left; padding: 10px;">
          <p style="margin-bottom: 15px;">You are requesting to delete the training record for:</p>
          <div style="background: #f0fdfa; border: 2px solid #14b8a6; border-radius: 8px; padding: 15px; margin-bottom: 15px;">
            <p style="margin: 5px 0;"><strong>Name:</strong> ${record.name}</p>
            <p style="margin: 5px 0;"><strong>Rank:</strong> ${record.rank}</p>
            <p style="margin: 5px 0;"><strong>Service No:</strong> ${record.serviceNumber}</p>
            <p style="margin: 5px 0;"><strong>Syllabus No:</strong> ${record.syllabusNo}</p>
          </div>
          <p style="color: #dc2626; font-weight: 600;">This request will be sent to admin for approval.</p>
        </div>
      `,
      input: "textarea",
      inputLabel: "Reason for Deletion",
      inputPlaceholder: "Enter the reason for deleting this training record...",
      inputAttributes: {
        "aria-label": "Reason for deletion",
        "rows": "4"
      },
      showCancelButton: true,
      confirmButtonColor: "#0d9488",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Submit Request",
      cancelButtonText: "Cancel",
      inputValidator: (value) => {
        if (!value || value.trim() === "") {
          return "Please provide a reason for deletion!";
        }
        return null;
      }
    });

    if (!reason) return;

    try {
      await createTrainingDeletionRequest({
        requestedBy: session?.name || "Unknown",
        requestedBySvcNo: session?.svcNo || "Unknown",
        trainingRecordId: id,
        traineeName: record.name,
        traineeRank: record.rank,
        traineeServiceNumber: record.serviceNumber,
        reason: reason.trim(),
      });

      Swal.fire({
        icon: "success",
        title: "Request Submitted!",
        html: "Your deletion request has been sent to admin for approval.<br/>You will be notified once it's processed.",
        confirmButtonColor: "#0d9488",
      });
    } catch (error) {
      console.error("Failed to create deletion request", error);
      Swal.fire({
        icon: "error",
        title: "Request Failed",
        text: "Could not submit the deletion request. Please try again.",
        confirmButtonColor: "#dc2626",
      });
    }
  }

  function handleOpenTraining() {
    setShowTrainingRecords(true);
    setShowTrainingForm(false);
    setShowRejectedRecords(false);
  }

  function handleOpenRejected() {
    setShowRejectedRecords(true);
    setShowTrainingForm(false);
    setShowTrainingRecords(false);
  }

  // Show login modal if not logged in
  if (!isLoggedIn) {
    return <LoginModal page="training" onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-cyan-50 to-blue-50">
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
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-50 text-teal-600 hover:bg-teal-100 font-semibold transition-all duration-200"
                >
                  {(() => {
                    const allPersonnel = getAllPersonnelFlat(personnelData);
                    const currentUser = allPersonnel.find(p => p.svcNo === session?.svcNo);
                    return currentUser?.photoUrl ? (
                      <div className="w-6 h-6 rounded-full overflow-hidden ring-2 ring-teal-300">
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
                    {session?.name || "Training"}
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
                          const allPersonnel = getAllPersonnelFlat(personnelData);
                          const currentUser = allPersonnel.find(p => p.svcNo === session?.svcNo);
                          return currentUser?.photoUrl ? (
                            <div className="w-12 h-12 rounded-full overflow-hidden ring-2 ring-teal-200">
                              <Image
                                src={currentUser.photoUrl}
                                alt={session?.name || "User"}
                                width={48}
                                height={48}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          ) : (
                            <div className="w-12 h-12 bg-gradient-to-br from-teal-500 to-teal-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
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

      {/* Training Form Modal */}
      {showTrainingForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-2xl mx-4 animate-slideUp">
            <div className="bg-white rounded-2xl shadow-2xl p-8 border border-gray-100 max-h-[90vh] overflow-y-auto">
              {/* Close Button */}
              <button
                onClick={handleCloseTrainingForm}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors p-1 hover:bg-gray-100 rounded-full"
                aria-label="Close form"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Form Header */}
              <div className="mb-6">
                <h2 className="text-3xl font-bold text-black mb-2">
                  Add Training Record
                </h2>
                <p className="text-black">Fill in the training details</p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmitTraining} className="space-y-5">
                {/* SVC No Search Field */}
                <div>
                  <label className="block text-sm font-semibold text-black mb-2">
                    SVC No <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={svcSearch}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSvcSearch(val);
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
                          setSvcResults(results);
                          setSvcDropdownOpen(true);
                        } else {
                          setSvcResults([]);
                          setSvcDropdownOpen(false);
                          setServiceNumber("");
                          setRank("");
                          setName("");
                        }
                      }}
                      placeholder="Search by SVC No, name or rank..."
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all text-black placeholder:text-black"
                      autoComplete="off"
                    />
                    {svcDropdownOpen && svcResults.length > 0 && (
                      <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-teal-200 rounded-xl shadow-2xl z-50 max-h-56 overflow-y-auto">
                        {svcResults.map((p, i) => (
                          <button
                            key={i}
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              setServiceNumber(p.svcNo);
                              setRank(p.rank);
                              setName(p.name);
                              setSvcSearch(`${p.svcNo} — ${p.rank} ${p.name}`);
                              setSvcDropdownOpen(false);
                            }}
                            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-teal-50 border-b border-gray-100 last:border-0 text-left transition-colors"
                          >
                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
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
                  {/* Auto-filled info */}
                  {serviceNumber && (
                    <div className="mt-2 flex gap-4 px-3 py-2 bg-teal-50 border border-teal-200 rounded-lg text-sm">
                      <span className="text-teal-700 font-semibold">{rank}</span>
                      <span className="text-teal-900 font-bold">{name}</span>
                      <span className="text-teal-600 font-mono">{serviceNumber}</span>
                    </div>
                  )}
                </div>

                {/* Following Program Field */}
                <div>
                  <label htmlFor="syllabus-no" className="block text-sm font-semibold text-black mb-2">
                    Syllabus No
                  </label>
                  <input
                    id="syllabus-no"
                    type="text"
                    value={syllabusNo}
                    onChange={(e) => setSyllabusNo(e.target.value)}
                    placeholder="Enter syllabus number"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all text-black placeholder:text-black"
                  />
                </div>

                {/* Required Type Competency */}
                <div>
                  <label htmlFor="required-type-competency" className="block text-sm font-semibold text-black mb-2">
                    Required Type Competency
                  </label>
                  <input
                    id="required-type-competency"
                    type="text"
                    value={requiredTypeCompetency}
                    onChange={(e) => setRequiredTypeCompetency(e.target.value)}
                    placeholder="Enter required type competency"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all text-black placeholder:text-black"
                  />
                </div>

                {/* Posted Date */}
                <div>
                  <label htmlFor="posted-date" className="block text-sm font-semibold text-black mb-2">
                    Posted Date
                  </label>
                  <input
                    id="posted-date"
                    type="date"
                    value={postedDate}
                    onChange={(e) => setPostedDate(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all text-black"
                  />
                </div>

                {/* Initial / Renewal */}
                <div>
                  <label htmlFor="initial-renewal" className="block text-sm font-semibold text-black mb-2">
                    Initial / Renewal
                  </label>
                  <select
                    id="initial-renewal"
                    value={initialRenewal}
                    onChange={(e) => setInitialRenewal(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all text-black"
                  >
                    <option value="">-- Select --</option>
                    <option value="Initial">Initial</option>
                    <option value="Renewal">Renewal</option>
                  </select>
                </div>

                {/* Last Competency Date & Authority */}
                <div>
                  <label htmlFor="last-competency" className="block text-sm font-semibold text-black mb-2">
                    Last Competency Date &amp; Authority
                  </label>
                  <input
                    id="last-competency"
                    type="text"
                    value={lastCompetencyDateAuthority}
                    onChange={(e) => setLastCompetencyDateAuthority(e.target.value)}
                    placeholder="e.g. 2024-01-15 / CO SLAF Katunayake"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all text-black placeholder:text-black"
                  />
                </div>

                {/* Instructors */}
                <div>
                  <label htmlFor="instructors" className="block text-sm font-semibold text-black mb-2">
                    Instructors
                  </label>
                  <input
                    id="instructors"
                    type="text"
                    value={instructors}
                    onChange={(e) => setInstructors(e.target.value)}
                    placeholder="Enter instructor name(s)"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all text-black placeholder:text-black"
                  />
                </div>

                {/* Duration */}
                <div>
                  <label htmlFor="duration" className="block text-sm font-semibold text-black mb-2">
                    Duration
                  </label>
                  <input
                    id="duration"
                    type="text"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="e.g. 2 weeks / 40 hours"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all text-black placeholder:text-black"
                  />
                </div>

                {/* Hidden input to enforce person selection via native form validation */}
                <input
                  type="text"
                  value={serviceNumber}
                  required
                  readOnly
                  className="sr-only"
                  tabIndex={-1}
                  aria-hidden="true"
                  placeholder="svc-required"
                />

                {/* Form Buttons */}
                <div className="flex gap-4 pt-4">
                  <button
                    type="submit"
                    disabled={!serviceNumber}
                    className="flex-1 bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white font-semibold py-3 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Submit
                  </button>
                  <button
                    type="button"
                    onClick={handleCloseTrainingForm}
                    className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-3 rounded-lg transition-all duration-200"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

        {/* Tabs Bar */}
        <div className="bg-gradient-to-r from-slate-50 via-white to-slate-50 border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="py-3">
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-3 rounded-2xl bg-slate-100/80 border border-slate-200 px-3 py-2 shadow-sm">
                  <button
                    onClick={handleAddTraining}
                    className={`flex items-center px-5 py-2.5 rounded-xl font-semibold transition-all duration-200 ${
                      showTrainingForm
                        ? "bg-white text-gray-900 border-2 border-blue-300 shadow ring-2 ring-blue-100"
                        : "text-gray-700 hover:text-gray-900 hover:bg-white/70"
                    }`}
                  >
                    ADD
                  </button>
                  <button
                    onClick={handleOpenTraining}
                    className={`flex items-center px-5 py-2.5 rounded-xl font-semibold transition-all duration-200 ${
                      showTrainingRecords
                        ? "bg-white text-gray-900 border-2 border-blue-300 shadow ring-2 ring-blue-100"
                        : "text-gray-700 hover:text-gray-900 hover:bg-white/70"
                    }`}
                  >
                    OPEN
                  </button>
                  <button
                    onClick={handleOpenRejected}
                    className={`flex items-center px-5 py-2.5 rounded-xl font-semibold transition-all duration-200 ${
                      showRejectedRecords
                        ? "bg-white text-gray-900 border-2 border-blue-300 shadow ring-2 ring-blue-100"
                        : "text-gray-700 hover:text-gray-900 hover:bg-white/70"
                    }`}
                  >
                    REJECTED
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <GraduationCap className="w-12 h-12 text-teal-600" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">
              Training Management
            </h1>
          </div>
          <p className="text-gray-600 text-lg">
            Manage training records and competency tracking
          </p>
        </div>

        {/* Training Records */}
        {(showTrainingRecords || showRejectedRecords) && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                {showRejectedRecords ? "Rejected Training Records" : "Training Records"}
              </h2>
              <span className="px-4 py-2 bg-teal-100 text-teal-700 rounded-full font-semibold text-sm">
                {(showRejectedRecords
                  ? trainingRecords.filter((record) =>
                      deletionRequests.some(
                        (req) =>
                          req.trainingRecordId === record.id &&
                          req.status === "rejected"
                      )
                    ).length
                  : trainingRecords.filter(
                      (record) =>
                        !deletionRequests.some(
                          (req) =>
                            req.trainingRecordId === record.id &&
                            req.status === "rejected"
                        )
                    ).length)}
                {showRejectedRecords ? " Rejected" : " Total Records"}
              </span>
            </div>
            
            {(() => {
              const filteredRecords = showRejectedRecords
                ? trainingRecords.filter((record) =>
                    deletionRequests.some(
                      (req) =>
                        req.trainingRecordId === record.id &&
                        req.status === "rejected"
                    )
                  )
                : trainingRecords.filter(
                    (record) =>
                      !deletionRequests.some(
                        (req) =>
                          req.trainingRecordId === record.id &&
                          req.status === "rejected"
                      )
                  );

              if (filteredRecords.length === 0) {
                return (
                  <div className="text-center py-12">
                    <GraduationCap className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 text-lg">
                      {showRejectedRecords
                        ? "No rejected training records found."
                        : "No training records found."}
                    </p>
                    <p className="text-gray-400 text-sm mt-2">
                      {showRejectedRecords
                        ? "Rejected deletion requests will appear here."
                        : "Click ADD to create a new training record."}
                    </p>
                  </div>
                );
              }

              return (
                <div className="space-y-4">
                  {filteredRecords.map((record) => {
                    // Check if this record has a pending deletion request
                    const pendingRequest = deletionRequests.find(
                      req => req.trainingRecordId === record.id && req.status === "pending"
                    );
                    const rejectedRequest = deletionRequests.find(
                      req => req.trainingRecordId === record.id && req.status === "rejected"
                    );

                    return (
                      <div 
                        key={record.id}
                        className={`rounded-xl p-6 border hover:shadow-md transition-all duration-200 ${
                          pendingRequest 
                            ? "bg-gradient-to-r from-orange-50 to-red-50 border-orange-300" 
                            : "bg-gradient-to-r from-teal-50 to-cyan-50 border-teal-200"
                        }`}
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                              {record.name?.charAt(0) || "?"}
                            </div>
                            <div>
                              <p className="text-lg font-bold text-teal-700">{record.name}</p>
                              <p className="text-sm text-gray-500">
                                {new Date(record.timestamp).toLocaleDateString("en-US", {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {pendingRequest && (
                              <div className="inline-flex items-center gap-2 px-3 py-2 bg-orange-100 text-orange-700 rounded-lg text-xs font-semibold border border-orange-300">
                                <Clock className="w-4 h-4 animate-pulse" />
                                Deletion Pending
                              </div>
                            )}
                            {rejectedRequest && (
                              <div className="inline-flex items-center gap-2 px-3 py-2 bg-red-100 text-red-700 rounded-lg text-xs font-semibold border border-red-300">
                                <X className="w-4 h-4" />
                                Rejected
                              </div>
                            )}
                            <button
                              onClick={() => handleDeleteTraining(record.id, record)}
                              disabled={!!pendingRequest}
                              className={`inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-lg transition-all duration-200 ${
                                pendingRequest
                                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                                  : "text-red-600 hover:text-white hover:bg-red-600"
                              }`}
                            >
                              <Trash2 className="w-4 h-4" />
                              Delete
                            </button>
                          </div>
                        </div>

                        {rejectedRequest?.rejectionReason && (
                          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3">
                            <p className="text-sm font-semibold text-red-700 mb-1">
                              Rejection Remark
                            </p>
                            <p className="text-sm text-red-900">
                              {rejectedRequest.rejectionReason}
                            </p>
                          </div>
                        )}
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          <div>
                            <p className="text-sm font-semibold text-gray-600 mb-1">Service Number</p>
                            <p className="text-base font-bold text-gray-900">{record.serviceNumber}</p>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-600 mb-1">Rank</p>
                            <p className="text-base font-bold text-gray-900">{record.rank}</p>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-600 mb-1">Syllabus No</p>
                            <p className="text-base font-bold text-gray-900">{record.syllabusNo}</p>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-600 mb-1">Required Type Competency</p>
                            <p className="text-base font-bold text-gray-900">{record.requiredTypeCompetency}</p>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-600 mb-1">Posted Date</p>
                            <p className="text-base font-bold text-gray-900">{record.postedDate}</p>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-600 mb-1">Initial / Renewal</p>
                            <p className="text-base font-bold text-gray-900">{record.initialRenewal}</p>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-600 mb-1">Last Competency Date &amp; Authority</p>
                            <p className="text-base font-bold text-gray-900">{record.lastCompetencyDateAuthority}</p>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-600 mb-1">Instructors</p>
                            <p className="text-base font-bold text-gray-900">{record.instructors}</p>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-600 mb-1">Duration</p>
                            <p className="text-base font-bold text-gray-900">{record.duration}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        )}
      </div>
    </div>
  );
}
