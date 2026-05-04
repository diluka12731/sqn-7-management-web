"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { useDutyRoster } from "@/lib/realtimeSync";
import { addDutyAssignment, clearDutyAssignmentsNotForDate } from "@/lib/firebase-duty-roster";
import { subscribeToPersonnel, type PersonnelData, type Personnel } from "@/lib/firebase-personnel";
import Swal from "sweetalert2";
import { Users, Search, Plus, PieChart } from "lucide-react";
import { Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  ChartOptions,
} from "chart.js";
import Link from "next/link";

// Register Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend);

const DUTY_TYPES = [
  "ASR Duty",
  "Other duty",
  "Base duty",
  "Training",
  "Attachment",
  "Leave",
  "Tech Control",
  "Production control",
  "Reporting sick",
  "AWOL",
  "Off",
  "Servicing",
  "On Parade",
  "Other Duty",
];

const DUTIES_REQUIRING_REMARKS = ["Other duty", "Attachment", "Other Duty"];

export default function DutyRosterTab() {
  const dutyAssignments = useDutyRoster();
  const [personnelData, setPersonnelData] = useState<PersonnelData>({});
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  });
  const [selectedDuty, setSelectedDuty] = useState("");
  const [remark, setRemark] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMembers, setSelectedMembers] = useState<Personnel[]>([]);
  // Only use Firebase data - NO localStorage for assignments
  // This ensures real-time sync across all devices
  const [pendingAssignments, setPendingAssignments] = useState<Map<string, string>>(new Map());
  const [assignmentLoading, setAssignmentLoading] = useState(false);
  const [showAssignments, setShowAssignments] = useState(false);
  const lastCleanupDateRef = useRef<string | null>(null);

  // Subscribe to personnel data
  useEffect(() => {
    const unsubscribe = subscribeToPersonnel((data) => {
      // Convert Firebase nested object structure to array structure
      const processedData: PersonnelData = {};
      Object.entries(data).forEach(([category, categoryData]) => {
        if (typeof categoryData === "object" && categoryData !== null) {
          // Convert object of personnel to array
          const personnelArray = Object.values(categoryData) as Personnel[];
          processedData[category] = personnelArray;
        }
      });
      
      setPersonnelData(processedData);
    });

    return () => unsubscribe();
  }, []);

  // Get all personnel as flat array
  const allPersonnel = useMemo(() => {
    const personnel = getAllPersonnelFlat(personnelData);
    return personnel;
  }, [personnelData]);

  // Filter to show only today's assignments
  const todayAssignments = useMemo(() => {
    return dutyAssignments.filter((a) => a.date === selectedDate);
  }, [dutyAssignments, selectedDate]);

  // Clear old assignments so duty ends at the end of each day
  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    if (selectedDate !== today) {
      return;
    }

    if (lastCleanupDateRef.current === selectedDate) {
      return;
    }

    lastCleanupDateRef.current = selectedDate;
    clearDutyAssignmentsNotForDate(selectedDate)
      .catch((error) => {
        console.error("Error clearing old duty assignments:", error);
      });
  }, [selectedDate]);

  // Clear pending assignments when they appear in Firebase
  useEffect(() => {
    if (pendingAssignments.size > 0) {
      const firebaseSvcNos = new Set(todayAssignments.map(a => a.svcNo));
      let hasChanges = false;
      const updated = new Map(pendingAssignments);
      
      pendingAssignments.forEach((duty, svcNo) => {
        if (firebaseSvcNos.has(svcNo)) {
          updated.delete(svcNo);
          hasChanges = true;
        }
      });
      
      if (hasChanges) {
        setPendingAssignments(updated);
      }
    }
  }, [todayAssignments, pendingAssignments]);

  // Get existing assignments for the selected date (Firebase only)
  const personnelAssignments = useMemo(() => {
    const assignments = new Map<string, string>();
    // Check duty assignments for the current date only
    todayAssignments.forEach((assignment) => {
      assignments.set(assignment.svcNo, assignment.duty);
    });
    // Add pending assignments
    pendingAssignments.forEach((duty, svcNo) => {
      if (!assignments.has(svcNo)) {
        assignments.set(svcNo, duty);
      }
    });
    return assignments;
  }, [todayAssignments, pendingAssignments]);

  // Filter personnel by search term
  const filteredPersonnel = useMemo(() => {
    if (!searchTerm.trim()) return allPersonnel;
    const term = searchTerm.toLowerCase();
    return allPersonnel.filter(
      (p) =>
        (p.name?.toLowerCase() || "").includes(term) ||
        (p.svcNo?.toLowerCase() || "").includes(term) ||
        (p.rank?.toLowerCase() || "").includes(term)
    );
  }, [searchTerm, allPersonnel]);

  // Calculate duty statistics for pie chart (use todayAssignments which filters by date/viewMode)
  const dutyStats = useMemo(() => {
    const counts: Record<string, number> = {};
    
    // Count assignments from filtered view
    todayAssignments.forEach((assignment) => {
      counts[assignment.duty] = (counts[assignment.duty] || 0) + 1;
    });
    
    // Add pending assignments
    pendingAssignments.forEach((duty, svcNo) => {
      counts[duty] = (counts[duty] || 0) + 1;
    });
    return counts;
  }, [todayAssignments, pendingAssignments]);

  const chartData = useMemo(() => {
    const labels = Object.keys(dutyStats);
    const data = Object.values(dutyStats);

    return {
      labels,
      datasets: [
        {
          label: "Personnel Count",
          data,
          backgroundColor: [
            "rgba(59, 130, 246, 0.8)",
            "rgba(16, 185, 129, 0.8)",
            "rgba(251, 146, 60, 0.8)",
            "rgba(139, 92, 246, 0.8)",
            "rgba(236, 72, 153, 0.8)",
            "rgba(34, 197, 94, 0.8)",
            "rgba(234, 179, 8, 0.8)",
            "rgba(239, 68, 68, 0.8)",
            "rgba(20, 184, 166, 0.8)",
            "rgba(168, 85, 247, 0.8)",
            "rgba(132, 204, 22, 0.8)",
            "rgba(249, 115, 22, 0.8)",
            "rgba(99, 102, 241, 0.8)",
            "rgba(244, 63, 94, 0.8)",
          ],
          borderColor: [
            "rgb(59, 130, 246)",
            "rgb(16, 185, 129)",
            "rgb(251, 146, 60)",
            "rgb(139, 92, 246)",
            "rgb(236, 72, 153)",
            "rgb(34, 197, 94)",
            "rgb(234, 179, 8)",
            "rgb(239, 68, 68)",
            "rgb(20, 184, 166)",
            "rgb(168, 85, 247)",
            "rgb(132, 204, 22)",
            "rgb(249, 115, 22)",
            "rgb(99, 102, 241)",
            "rgb(244, 63, 94)",
          ],
          borderWidth: 2,
        },
      ],
    };
  }, [dutyStats]);

  const chartOptions: ChartOptions<"pie"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "right",
        labels: {
          padding: 15,
          font: {
            size: 12,
          },
        },
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            const label = context.label || "";
            const value = context.parsed;
            const total = context.dataset.data.reduce(
              (a: number, b: number) => a + b,
              0
            );
            const percentage = ((value / total) * 100).toFixed(1);
            return `${label}: ${value} (${percentage}%)`;
          },
        },
      },
    },
  };

  const handleAddMember = (member: Personnel) => {
    // Check if person is already assigned to ANY duty (across all devices and dates)
    const existingDuty = personnelAssignments.get(member.svcNo);
    if (existingDuty) {
      Swal.fire({
        icon: "warning",
        title: "⚠️ Already Assigned",
        text: `${member.name} is already assigned to: ${existingDuty}\n\nCannot assign to multiple duties across devices.`,
        confirmButtonText: "OK"
      });
      return;
    }
    
    if (!selectedMembers.find((m) => m.svcNo === member.svcNo)) {
      setSelectedMembers([...selectedMembers, member]);
    }
  };

  const handleRemoveMember = (svcNo: string) => {
    setSelectedMembers(selectedMembers.filter((m) => m.svcNo !== svcNo));
  };

  const handleSaveAssignments = async () => {
    if (!selectedDuty) {
      Swal.fire({
        icon: "warning",
        title: "Select Duty",
        text: "Please select a duty type",
      });
      return;
    }

    if (
      DUTIES_REQUIRING_REMARKS.includes(selectedDuty) &&
      !remark.trim()
    ) {
      Swal.fire({
        icon: "warning",
        title: "Remark Required",
        text: `Please provide a remark for ${selectedDuty}`,
      });
      return;
    }

    if (selectedMembers.length === 0) {
      Swal.fire({
        icon: "warning",
        title: "No Members Selected",
        text: "Please select at least one member to assign duty",
      });
      return;
    }

    try {
      setAssignmentLoading(true);
      
      // Save all assignments to Firebase
      const promises = selectedMembers.map((member) => {
        // Build assignment object without undefined values (Firebase doesn't allow them)
        const assignment: {
          date: string;
          duty: string;
          svcNo: string;
          rank: string;
          name: string;
          remark?: string;
        } = {
          date: selectedDate,
          duty: selectedDuty,
          svcNo: member.svcNo,
          rank: member.rank,
          name: member.name,
        };
        
        // Only add remark if it exists (avoid undefined)
        if (DUTIES_REQUIRING_REMARKS.includes(selectedDuty) && remark.trim()) {
          assignment.remark = remark;
        }
        
        return addDutyAssignment(assignment);
      });

      await Promise.all(promises);

      // Track pending assignments while Firebase confirms
      const newPendingAssignments = new Map(pendingAssignments);
      selectedMembers.forEach((member) => {
        newPendingAssignments.set(member.svcNo, selectedDuty);
      });
      setPendingAssignments(newPendingAssignments);
      setAssignmentLoading(false);

      Swal.fire({
        icon: "success",
        title: "✅ Assignments Saved",
        text: `${selectedMembers.length} member(s) assigned to ${selectedDuty}\n🔄 Updating on all devices...`,
        timer: 2500,
        showConfirmButton: false,
      });

      // Reset form
      setSelectedMembers([]);
      setRemark("");
      setSearchTerm("");
    } catch (error) {
      setAssignmentLoading(false);
      console.error("Error saving assignments:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to save duty assignments",
      });
    }
  };

  const requiresRemark = DUTIES_REQUIRING_REMARKS.includes(selectedDuty);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-4">
          Duty Roster Management
        </h1>
        <p className="text-gray-600 text-lg">
          Assign duties and track personnel assignments
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column - Duty Assignment Form */}
        <div className="space-y-6">
          {/* Duty Selection */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <Users className="w-5 h-5 text-blue-600 mr-2" />
                <h2 className="text-xl font-bold text-gray-900">Select Duty</h2>
              </div>
              <Link
                href="/production-control/add-duty"
                className="text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                Manage Duties
              </Link>
            </div>
            <select
              value={selectedDuty}
              onChange={(e) => setSelectedDuty(e.target.value)}
              aria-label="Select duty type"
              className="w-full px-4 py-2 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">-- Select Duty Type --</option>
              {DUTY_TYPES.map((duty) => (
                <option key={duty} value={duty}>
                  {duty}
                </option>
              ))}
            </select>

            {requiresRemark && (
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Remark *
                </label>
                <input
                  type="text"
                  value={remark}
                  onChange={(e) => setRemark(e.target.value)}
                  placeholder="Enter remark..."
                  className="w-full px-4 py-2 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            )}
          </div>

          {/* Member Search */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <Search className="w-5 h-5 text-blue-600 mr-2" />
                <h2 className="text-xl font-bold text-gray-900">Search Members</h2>
              </div>
              <span className="text-sm text-gray-600">
                {filteredPersonnel.length} / {allPersonnel.length} members
              </span>
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, SVC No, or rank..."
              className="w-full px-4 py-2 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-4"
            />

            <div className="max-h-64 overflow-y-auto space-y-2">
              {allPersonnel.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500 font-medium">No personnel data loaded</p>
                  <p className="text-gray-400 text-sm mt-2">Please check Firebase connection</p>
                </div>
              ) : filteredPersonnel.length === 0 ? (
                <p className="text-center py-4 text-gray-500">No personnel match your search</p>
              ) : (
                filteredPersonnel.map((person, index) => {
                  const existingDuty = personnelAssignments.get(person.svcNo);
                  const alreadySelected = selectedMembers.some((m) => m.svcNo === person.svcNo);
                  const isDisabled = !!existingDuty || alreadySelected;
                  
                  return (
                    <div
                      key={person.svcNo || `person-${index}`}
                      className={`flex items-center justify-between p-3 rounded-lg transition-colors border ${
                        existingDuty
                          ? "bg-orange-50 border-orange-200 opacity-75"
                          : "bg-gray-50 border-gray-200 hover:bg-gray-100"
                      }`}
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-gray-900 text-base">
                            {person.name || "Unknown Name"}
                          </p>
                          {existingDuty && (
                            <span className="px-2 py-0.5 bg-orange-500 text-white text-xs rounded-full font-medium">
                              {existingDuty}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-700 mt-1">
                          {person.rank || "N/A"} • {person.svcNo || "N/A"}
                        </p>
                      </div>
                      <button
                        onClick={() => handleAddMember(person)}
                        disabled={isDisabled}
                        aria-label={`Add ${person.name || "member"} to duty roster`}
                        className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors flex-shrink-0 ml-3 ${
                          isDisabled
                            ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                            : "bg-blue-600 text-white hover:bg-blue-700"
                        }`}
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Selected Members */}
          {selectedMembers.length > 0 && (
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Selected Members ({selectedMembers.length})
              </h2>
              <div className="space-y-2 mb-4">
                {selectedMembers.map((member) => (
                  <div
                    key={member.svcNo}
                    className="flex items-center justify-between p-3 bg-blue-50 rounded-lg"
                  >
                    <div>
                      <p className="font-semibold text-gray-900">{member.name}</p>
                      <p className="text-sm text-gray-600">
                        {member.rank} • {member.svcNo}
                      </p>
                    </div>
                    <button
                      onClick={() => handleRemoveMember(member.svcNo)}
                      className="px-3 py-1 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
              <button
                onClick={handleSaveAssignments}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all"
              >
                Save Assignments
              </button>
            </div>
          )}
        </div>

        {/* Right Column - Visualizations */}
        <div className="space-y-6">
          {/* Duty Distribution Chart */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <PieChart className="w-5 h-5 text-blue-600 mr-2" />
                <h2 className="text-xl font-bold text-gray-900">
                  Duty Distribution
                </h2>
              </div>
              <p className="text-sm text-gray-500 italic">Click chart to view details</p>
            </div>
            {Object.keys(dutyStats).length > 0 ? (
              <div 
                className="h-[400px] cursor-pointer hover:opacity-90 transition-opacity"
                onClick={() => setShowAssignments(!showAssignments)}
              >
                <Pie data={chartData} options={chartOptions} />
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                <PieChart className="w-16 h-16 mb-4" />
                <p className="text-center">
                  No duty assignments for {selectedDate}
                </p>
              </div>
            )}
          </div>

          {/* Today's Assignments Table */}
          {showAssignments && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Today&apos;s Distributions ({todayAssignments.length})
            </h2>
            <div className="overflow-x-auto max-h-96">
              <table className="min-w-full">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                      Duty
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                      Rank
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                      Name
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                      Remark
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {todayAssignments.map((assignment) => (
                    <tr key={assignment.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">
                        {assignment.duty}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {assignment.rank}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900">
                        {assignment.name}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {assignment.remark || "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {todayAssignments.length === 0 && (
                <div className="text-center py-8 text-gray-400">
                  No assignments found for {selectedDate}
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
function getAllPersonnelFlat(personnelData: PersonnelData): Personnel[] {
    const allPersonnel: Personnel[] = [];
    
    Object.values(personnelData).forEach((category) => {
        if (Array.isArray(category)) {
            allPersonnel.push(...category);
        }
    });
    
    return allPersonnel;
}

