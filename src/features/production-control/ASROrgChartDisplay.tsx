"use client";
import React from "react";
import { Tree, TreeNode } from "react-organizational-chart";

interface DutyRecord {
  duty: string;
  serviceNumber: string;
  rank: string;
  name: string;
  otherDuties?: string;
}

interface ASROrgChartDisplayProps {
  recordsByDuty: Map<string, DutyRecord>;
}

const OrgBox = ({ duty, record }: { duty: string; record?: DutyRecord }) => (
  <div className="inline-block min-w-[130px] max-w-[170px] mx-1">
    <div className="rounded-lg shadow border border-gray-200 bg-white overflow-hidden">
      <div className="bg-blue-600 px-2 py-1.5">
        <div className="text-white text-center font-bold text-[10px] uppercase tracking-wide leading-tight">{duty}</div>
      </div>
      <div className="px-2 py-1.5 text-center min-h-[28px] flex items-center justify-center">
        {record ? (
          <>
            <div>
              <div className="text-gray-800 font-semibold text-[11px]">{record.name}</div>
              <div className="text-gray-400 text-[9px]">{record.rank}</div>
            </div>
          </>
        ) : (
          <div className="text-gray-300 text-[9px] italic">Unassigned</div>
        )}
      </div>
    </div>
  </div>
);

export default function ASROrgChartDisplay({ recordsByDuty }: ASROrgChartDisplayProps) {
  return (
    <div className="p-4 overflow-auto bg-gray-50 rounded-xl">
      <Tree
        lineWidth="2px"
        lineColor="#93c5fd"
        lineBorderRadius="4px"
        label={<OrgBox duty="Duty Engineer" record={recordsByDuty.get("Duty Engineer")} />}
      >
        <TreeNode label={<OrgBox duty="IQAI" record={recordsByDuty.get("IQAI")} />} />
        <TreeNode label={<OrgBox duty="Crew Chief" record={recordsByDuty.get("Crew Chief")} />}>
          <TreeNode label={<OrgBox duty="Tech Control" record={recordsByDuty.get("Tech Control")} />} />
          <TreeNode label={<OrgBox duty="Production Control" record={recordsByDuty.get("Production Control")} />} />
          <TreeNode label={<OrgBox duty="FSS" record={recordsByDuty.get("FSS")} />} />
          <TreeNode label={<OrgBox duty="O/Room" record={recordsByDuty.get("O/Room")} />} />
          <TreeNode label={<OrgBox duty="Line Team SNCO" record={recordsByDuty.get("Line Team SNCO")} />}>
            <TreeNode label={<OrgBox duty="AF Supervisor" record={recordsByDuty.get("AF Supervisor")} />}>
              <TreeNode label={<OrgBox duty="AF Technician" record={recordsByDuty.get("AF Technician")} />} />
            </TreeNode>
            <TreeNode label={<OrgBox duty="Eng Supervisor" record={recordsByDuty.get("Eng Supervisor")} />}>
              <TreeNode label={<OrgBox duty="Eng Technician" record={recordsByDuty.get("Eng Technician")} />} />
            </TreeNode>
            <TreeNode label={<OrgBox duty="ELT Supervisor" record={recordsByDuty.get("ELT Supervisor")} />}>
              <TreeNode label={<OrgBox duty="ELT Technician" record={recordsByDuty.get("ELT Technician")} />} />
            </TreeNode>
            <TreeNode label={<OrgBox duty="Radio" record={recordsByDuty.get("Radio")} />} />
            <TreeNode label={<OrgBox duty="Armament" record={recordsByDuty.get("Armament")} />} />
            <TreeNode label={<OrgBox duty="Safety Equipment" record={recordsByDuty.get("Safety Equipment")} />} />
            <TreeNode label={<OrgBox duty="Gen Mech" record={recordsByDuty.get("Gen Mech")} />} />
            <TreeNode label={<OrgBox duty="Air Gunner SNCO" record={recordsByDuty.get("Air Gunner SNCO")} />}>
              <TreeNode label={<OrgBox duty="Air Gunner 01" record={recordsByDuty.get("Air Gunner 01")} />} />
              <TreeNode label={<OrgBox duty="Air Gunner 02" record={recordsByDuty.get("Air Gunner 02")} />} />
              <TreeNode label={<OrgBox duty="Air Gunner 03" record={recordsByDuty.get("Air Gunner 03")} />} />
            </TreeNode>
            <TreeNode label={<OrgBox duty="Towing" record={recordsByDuty.get("Towing")} />} />
            <TreeNode label={<OrgBox duty="Fire SNCO" record={recordsByDuty.get("Fire SNCO")} />}>
              <TreeNode label={<OrgBox duty="Fire Man 01" record={recordsByDuty.get("Fire Man 01")} />} />
              <TreeNode label={<OrgBox duty="Fire Man 02" record={recordsByDuty.get("Fire Man 02")} />} />
              <TreeNode label={<OrgBox duty="Fire Man 03" record={recordsByDuty.get("Fire Man 03")} />} />
            </TreeNode>
          </TreeNode>
          <TreeNode label={<OrgBox duty="Duty JNCO" record={recordsByDuty.get("Duty JNCO")} />}>
            <TreeNode label={<OrgBox duty="Tool Duty" record={recordsByDuty.get("Tool Duty")} />} />
                    <TreeNode label={<OrgBox duty="Tech Library" record={recordsByDuty.get("Tech Library")} />} />
                    <TreeNode label={<OrgBox duty="Duty OMT" record={recordsByDuty.get("Duty OMT")} />} />
          </TreeNode>
        </TreeNode>
      </Tree>
    </div>
  );
}
