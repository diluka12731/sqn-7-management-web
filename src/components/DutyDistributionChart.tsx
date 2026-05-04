"use client";

import React, { useMemo, useState } from "react";
import { useDutyRoster } from "@/lib/realtimeSync";
import { PieChart as PieChartIcon } from "lucide-react";
import { Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  ChartOptions,
} from "chart.js";

// Register Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend);

interface DutyDistributionChartProps {
  onChartClick?: () => void;
  showTitle?: boolean;
  height?: string;
}

export default function DutyDistributionChart({ 
  onChartClick, 
  showTitle = true,
  height = "h-[400px]" 
}: DutyDistributionChartProps) {
  // Always call hooks at top level - avoid conditional hook calls
  const dutyAssignments = useDutyRoster();
  
  const [selectedDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  });
  const [showDetails, setShowDetails] = useState(false);
  const [selectedDuty, setSelectedDuty] = useState<string>("All");

  // Filter today's assignments
  const todayAssignments = useMemo(() => {
    return dutyAssignments.filter((a) => a.date === selectedDate);
  }, [dutyAssignments, selectedDate]);

  // Calculate duty statistics for pie chart (Firebase only)
  const dutyStats = useMemo(() => {
    const counts: Record<string, number> = {};

    // Count Firebase assignments
    todayAssignments.forEach((assignment) => {
      counts[assignment.duty] = (counts[assignment.duty] || 0) + 1;
    });

    return counts;
  }, [todayAssignments]);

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

  const dutyTabs = useMemo(() => {
    const uniqueDuties = Array.from(
      new Set(todayAssignments.map((assignment) => assignment.duty))
    ).sort();
    return ["All", ...uniqueDuties];
  }, [todayAssignments]);

  const filteredAssignments = useMemo(() => {
    if (selectedDuty === "All") return todayAssignments;
    return todayAssignments.filter(
      (assignment) => assignment.duty === selectedDuty
    );
  }, [todayAssignments, selectedDuty]);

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

  return (
    <>
    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <PieChartIcon className="w-5 h-5 text-blue-600 mr-2" />
          {showTitle && (
            <h2 className="text-xl font-bold text-gray-900">
              Duty Distribution
            </h2>
          )}
        </div>
        <p className="text-sm text-gray-500 italic">Click chart to view details</p>
      </div>
      {Object.keys(dutyStats).length > 0 ? (
        <div 
          className={`${height} cursor-pointer hover:opacity-90 transition-opacity`}
          onClick={() => {
            setShowDetails(!showDetails);
            onChartClick?.();
          }}
        >
          <Pie data={chartData} options={chartOptions} />
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-gray-400">
          <PieChartIcon className="w-16 h-16 mb-4" />
          <p className="text-center">
            No duty assignments for today
          </p>
        </div>
      )}
    </div>
    
    {/* Today's Distributions Table */}
    {showDetails && todayAssignments.length > 0 && (
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 mt-4">
        <div className="flex flex-col gap-4 mb-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">
              Today&apos;s Distributions ({filteredAssignments.length})
            </h2>
            <span className="text-sm text-gray-500">
              {selectedDuty === "All" ? "All Duties" : selectedDuty}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {dutyTabs.map((duty) => (
              <button
                key={duty}
                onClick={() => setSelectedDuty(duty)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  selectedDuty === duty
                    ? "bg-white text-slate-900 border-2 border-blue-300 shadow ring-2 ring-blue-100"
                    : "bg-slate-100 text-slate-700 border border-slate-200 hover:bg-white"
                }`}
              >
                {duty}
              </button>
            ))}
          </div>
        </div>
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
              {filteredAssignments.map((assignment) => (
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
        </div>
      </div>
    )}
    </>
  );
}
