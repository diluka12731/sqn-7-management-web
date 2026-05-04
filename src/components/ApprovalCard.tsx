"use client";

import React from "react";

interface ApprovealCardProps {
  id: string;
  type: "personnel" | "tool" | "training";
  title: string;
  description?: string;
  details: Array<{ label: string; value: string }>;
  status?: "pending" | "approved" | "rejected";
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  loading?: boolean;
  className?: string;
}

export default function ApprovalCard({
  id,
  type,
  title,
  description,
  details,
  status = "pending",
  onApprove,
  onReject,
  loading = false,
  className = "",
}: ApprovealCardProps) {
  const icons = {
    personnel: "👤",
    tool: "🔧",
    training: "📚",
  };

  const statusColors = {
    pending: "bg-yellow-100 text-yellow-800",
    approved: "bg-green-100 text-green-800",
    rejected: "bg-red-100 text-red-800",
  };

  return (
    <div
      className={`
        border-2 border-gray-200 rounded-lg p-6 hover:border-blue-400 transition-all
        ${className}
      `}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-3">
          <span className="text-3xl">{icons[type]}</span>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-gray-900">{title}</h3>
            {description && (
              <p className="text-sm text-gray-600 mt-1">{description}</p>
            )}
          </div>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[status]}`}>
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
      </div>

      {/* Details */}
      {details.length > 0 && (
        <div className="bg-gray-50 rounded-lg p-4 mb-6 space-y-2">
          {details.map((detail, idx) => (
            <div key={idx} className="flex justify-between items-center text-sm">
              <span className="text-gray-600">{detail.label}:</span>
              <span className="font-medium text-gray-900">{detail.value}</span>
            </div>
          ))}
        </div>
      )}

      {/* Actions */}
      {status === "pending" && (
        <div className="flex gap-3">
          <button
            onClick={() => onApprove(id)}
            disabled={loading}
            className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition-colors disabled:opacity-60"
          >
            {loading ? "Processing..." : "Approve"}
          </button>
          <button
            onClick={() => onReject(id)}
            disabled={loading}
            className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium transition-colors disabled:opacity-60"
          >
            {loading ? "Processing..." : "Reject"}
          </button>
        </div>
      )}
    </div>
  );
}
