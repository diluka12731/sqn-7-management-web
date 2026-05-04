"use client";
import React, { useState, useEffect } from "react";
import { X, Search } from "lucide-react";
import { Tree, TreeNode } from "react-organizational-chart";
import { saveASRSheet, updateASRSheetAssignments, type ASRSheetFirebase } from "@/lib/firebase-asr";
import { subscribeToPersonnel, type PersonnelData } from "@/lib/firebase-personnel";
import { personnelData as staticPersonnelData } from "@/lib/personnel";

interface ASRTableRow {
  dutyType: string;
  svcNo: string;
  rank: string;
  name: string;
  photoUrl?: string;
}

interface ASRCrewDetailsTableProps {
  isOpen: boolean;
  onClose: () => void;
  /** When provided, the table opens in edit mode pre-filled with this sheet's assignments */
  editSheet?: ASRSheetFirebase;
}

interface PersonnelRecord {
  svcNo: string;
  rank: string;
  name: string;
  field?: string;
  photoUrl?: string;
}

interface OrgBoxProps {
  duty: string;
  assignment?: ASRTableRow;
  searchTerm: string;
  filteredResults: PersonnelRecord[];
  onSearchChange: (duty: string, value: string) => void;
  onSelectPerson: (duty: string, person: PersonnelRecord) => void;
  onClearDuty: (duty: string) => void;
}

const OrgBox = ({ duty, assignment, searchTerm, filteredResults, onSearchChange, onSelectPerson, onClearDuty }: OrgBoxProps) => {
  const showDropdown = searchTerm.length > 0 && filteredResults.length > 0;

  const avatar = (photoUrl: string | undefined, size: 'lg' | 'sm') => {
    const dim = size === 'lg' ? 'w-14 h-14' : 'w-8 h-8';
    const iconSize = size === 'lg' ? 28 : 16;
    return (
      <div className={`${dim} rounded-full overflow-hidden border-2 ${size === 'lg' ? 'border-blue-200' : 'border-blue-100'} bg-gray-100 flex-shrink-0 flex items-center justify-center shadow-sm`}>
        {photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoUrl} alt="photo" className="w-full h-full object-cover" />
        ) : (
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="8" r="4" fill="#94a3b8" />
            <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" fill="#94a3b8" />
          </svg>
        )}
      </div>
    );
  };

  return (
    <div className="inline-block w-[200px] mx-1">
      <div className="rounded-xl shadow-md border border-gray-200 bg-white overflow-visible">
        {/* Header */}
        <div className="bg-blue-600 rounded-t-xl px-3 py-2">
          <div className="text-white text-center font-bold text-[11px] uppercase tracking-wider leading-tight">{duty}</div>
        </div>
        {/* Body */}
        <div className="px-3 py-3">
          {assignment ? (
            <div className="flex flex-col items-center gap-2">
              {/* Avatar */}
              {avatar(assignment.photoUrl, 'lg')}
              <div className="text-center">
                <div className="text-gray-800 font-semibold text-xs leading-tight">{assignment.name}</div>
                <div className="text-blue-500 text-[10px] font-medium mt-0.5">{assignment.rank}</div>
                <div className="text-gray-400 text-[9px]">{assignment.svcNo}</div>
              </div>
              <button
                onClick={() => onClearDuty(duty)}
                className="text-[10px] text-red-400 hover:text-red-600 font-medium border border-red-200 hover:border-red-400 rounded px-2 py-0.5 transition-colors"
              >
                × Remove
              </button>
            </div>
          ) : (
            <div className="relative">
              <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-lg px-2 py-1.5 focus-within:ring-2 focus-within:ring-blue-400 focus-within:border-blue-400">
                <Search className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => onSearchChange(duty, e.target.value)}
                  placeholder="Search name / rank..."
                  autoComplete="off"
                  className="flex-1 bg-transparent text-[11px] text-gray-700 focus:outline-none placeholder:text-gray-400"
                />
              </div>
              {showDropdown && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-blue-200 rounded-xl shadow-2xl z-50 max-h-52 overflow-y-auto">
                  {filteredResults.map((person, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        onSelectPerson(duty, person);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-blue-50 border-b border-gray-100 last:border-0 transition-colors"
                    >
                      {avatar(person.photoUrl, 'sm')}
                      <div className="text-left min-w-0">
                        <div className="text-gray-800 font-semibold text-[11px] truncate">{person.name}</div>
                        <div className="text-gray-400 text-[9px]">{person.rank} · {person.svcNo}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default function ASRCrewDetailsTable({ isOpen, onClose, editSheet }: ASRCrewDetailsTableProps) {
  const [allPersonnel, setAllPersonnel] = useState<PersonnelRecord[]>([]);
  const [dutyAssignments, setDutyAssignments] = useState<Record<string, ASRTableRow>>({});
  const [searchTerms, setSearchTerms] = useState<Record<string, string>>({});
  const [otherDuty, setOtherDuty] = useState("");
  const [mounted, setMounted] = useState(false);

  const isEditMode = !!editSheet;

  useEffect(() => {
    setMounted(true);
  }, []);

  // Pre-fill assignments when opening in edit mode
  useEffect(() => {
    if (isOpen && editSheet) {
      const prefilled: Record<string, ASRTableRow> = {};
      editSheet.assignments.forEach(a => {
        prefilled[a.duty] = { dutyType: a.duty, svcNo: a.serviceNumber, rank: a.rank, name: a.name };
      });
      setDutyAssignments(prefilled);
      setOtherDuty(editSheet.otherDuties || "");
    } else if (isOpen && !editSheet) {
      setDutyAssignments({});
      setOtherDuty("");
    }
  }, [isOpen, editSheet]);

  const handleSearchChange = (duty: string, value: string) => {
    setSearchTerms(prev => ({ ...prev, [duty]: value }));
  };

  const handleSelectPerson = (duty: string, person: PersonnelRecord) => {
    setDutyAssignments(prev => ({
      ...prev,
      [duty]: { dutyType: duty, svcNo: person.svcNo, rank: person.rank, name: person.name, photoUrl: person.photoUrl }
    }));
    setSearchTerms(prev => ({ ...prev, [duty]: '' }));
  };

  const handleClearDuty = (duty: string) => {
    setDutyAssignments(prev => {
      const next = { ...prev };
      delete next[duty];
      return next;
    });
  };

  const box = (duty: string) => (
    <OrgBox
      duty={duty}
      assignment={dutyAssignments[duty]}
      searchTerm={searchTerms[duty] || ''}
      filteredResults={
        (searchTerms[duty] || '').length === 0 ? [] :
        allPersonnel.filter(p =>
          p.name.toLowerCase().includes((searchTerms[duty] || '').toLowerCase()) ||
          p.rank.toLowerCase().includes((searchTerms[duty] || '').toLowerCase()) ||
          p.svcNo.toLowerCase().includes((searchTerms[duty] || '').toLowerCase())
        ).slice(0, 5)
      }
      onSearchChange={handleSearchChange}
      onSelectPerson={handleSelectPerson}
      onClearDuty={handleClearDuty}
    />
  );

  // Subscribe to Firebase personnel data
  useEffect(() => {
    const unsubscribe = subscribeToPersonnel((firebaseData: PersonnelData) => {
      const personnelList: PersonnelRecord[] = [];
      
      // Add Firebase personnel
      Object.entries(firebaseData).forEach(([category, people]) => {
        if (Array.isArray(people)) {
          people.forEach(person => {
            if (person && person.svcNo) {
              personnelList.push({
                svcNo: person.svcNo,
                rank: person.rank || '',
                name: person.name || '',
                field: category,
                photoUrl: person.photoUrl || ''
              });
            }
          });
        } else if (typeof people === 'object') {
          Object.values(people as Record<string, { svcNo: string; rank: string; name: string; photoUrl?: string }>).forEach((person) => {
            if (person && person.svcNo) {
              personnelList.push({
                svcNo: person.svcNo,
                rank: person.rank || '',
                name: person.name || '',
                field: category,
                photoUrl: person.photoUrl || ''
              });
            }
          });
        }
      });
      
      // Add static personnel if not already in Firebase
      Object.entries(staticPersonnelData).forEach(([category, people]) => {
        if (Array.isArray(people)) {
          people.forEach(person => {
            const exists = personnelList.some(p => p.svcNo === person.svcNo);
            if (!exists && person.svcNo) {
              personnelList.push({
                svcNo: person.svcNo,
                rank: person.rank || '',
                name: person.name || '',
                field: category
              });
            }
          });
        }
      });
      
      setAllPersonnel(personnelList);
    });
    
    return unsubscribe;
  }, []);

  async function handleSaveASRTable() {
    const assignments = Object.values(dutyAssignments)
      .filter(a => a.name.trim())
      .map(a => ({ duty: a.dutyType, name: a.name, serviceNumber: a.svcNo, rank: a.rank }));

    if (isEditMode && editSheet) {
      await updateASRSheetAssignments(editSheet.id, assignments);
    } else {
      await saveASRSheet(assignments, otherDuty);
    }
    
    setDutyAssignments({});
    setSearchTerms({});
    setOtherDuty("");
    onClose();
  }

  function handleCancel() {
    // Reset
    setDutyAssignments({});
    setSearchTerms({});
    setOtherDuty("");
    onClose();
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-[95vw] mx-4 animate-slideUp">
        <div className="bg-white rounded-2xl shadow-2xl p-8 border border-gray-100 max-h-[90vh] overflow-y-auto">
          {/* Close Button */}
          <button
            onClick={handleCancel}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors p-1 hover:bg-gray-100 rounded-full z-10"
            aria-label="Close table"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Header */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-center text-black mb-2">
              {isEditMode ? "EDIT" : "ASR AND OTHER DUTY CREW DETAILS ON"} {isEditMode ? `ASR SHEET — ${editSheet?.shiftDate}` : new Date().toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '.')}
            </h2>
            <p className="text-center text-gray-600 text-sm">{isEditMode ? "Modify duty assignments then save" : "Search and assign personnel to each duty position"}</p>
          </div>

          {/* Organizational Chart */}
          <div className="overflow-auto rounded-xl bg-gray-50 border border-gray-200 p-6 max-h-[60vh]">
            {mounted && (
              <Tree
                lineWidth="2px"
                lineColor="#93c5fd"
                lineBorderRadius="4px"
                label={box("Duty Engineer")}
              >
                <TreeNode label={box("IQAI")} />
                <TreeNode label={box("Crew Chief")}>
                  <TreeNode label={box("Tech Control")} />
                  <TreeNode label={box("Production Control")} />
                  <TreeNode label={box("FSS")} />
                  <TreeNode label={box("O/Room")} />
                  <TreeNode label={box("Line Team SNCO")}>
                    <TreeNode label={box("AF Supervisor")}>
                      <TreeNode label={box("AF Technician")} />
                    </TreeNode>
                    <TreeNode label={box("Eng Supervisor")}>
                      <TreeNode label={box("Eng Technician")} />
                    </TreeNode>
                    <TreeNode label={box("ELT Supervisor")}>
                      <TreeNode label={box("ELT Technician")} />
                    </TreeNode>
                    <TreeNode label={box("Radio")} />
                    <TreeNode label={box("Armament")} />
                    <TreeNode label={box("Safety Equipment")} />
                    <TreeNode label={box("Gen Mech")} />
                    <TreeNode label={box("Air Gunner SNCO")}>
                      <TreeNode label={box("Air Gunner 01")} />
                      <TreeNode label={box("Air Gunner 02")} />
                      <TreeNode label={box("Air Gunner 03")} />
                    </TreeNode>
                    <TreeNode label={box("Towing")} />
                    <TreeNode label={box("Fire SNCO")}>
                      <TreeNode label={box("Fire Man 01")} />
                      <TreeNode label={box("Fire Man 02")} />
                      <TreeNode label={box("Fire Man 03")} />
                    </TreeNode>
                  </TreeNode>
                  <TreeNode label={box("Duty JNCO")}>
                    <TreeNode label={box("Tool Duty")} />
                    <TreeNode label={box("Tech Library")} />
                    <TreeNode label={box("Duty OMT")} />
                  </TreeNode>
                </TreeNode>
              </Tree>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 mt-6">
            <button
              onClick={handleSaveASRTable}
              className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold py-3 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              {isEditMode ? "Save Changes" : "Save Assignments"}
            </button>
            <button
              onClick={handleCancel}
              className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-3 rounded-lg transition-all duration-200"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
