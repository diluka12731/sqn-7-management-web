"use client";
import React, { useState, useEffect } from "react";
import {
  subscribeToApprovalRequests,
  approveToolRequest,
  rejectToolRequest,
  type ToolApprovalRequest,
} from "@/lib/firebase-approvals";
import { CheckCircle, XCircle, Clock, AlertCircle } from "lucide-react";
import Swal from "sweetalert2";

interface ToolApprovalRequestsProps {
  filterByApprover?: "OCM" | "Duty Engineer";
}

export function ToolApprovalRequests({ filterByApprover = "OCM" }: ToolApprovalRequestsProps = {}) {
  const [approvalRequests, setApprovalRequests] = useState<ToolApprovalRequest[]>([]);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    const unsubscribe = subscribeToApprovalRequests((requests) => {
      // Filter requests based on approver type
      const filteredRequests = requests.filter((r) => r.approverType === filterByApprover);
      setApprovalRequests(filteredRequests);
      setPendingCount(filteredRequests.filter((r) => r.status === "pending").length);
    });

    return unsubscribe;
  }, [filterByApprover]);

  const handleApprove = async (request: ToolApprovalRequest) => {
    const result = await Swal.fire({
      title: "Approve Request?",
      html: `
        <p>Approve tool request for:</p>
        <p class="text-lg font-bold text-blue-600 mt-2">${request.requestedBy}</p>
        <p class="mt-2"><strong>${request.tools.length} tools</strong> from ${request.category}</p>
        <p class="mt-2"><strong>Remarks:</strong> ${request.remark}</p>
      `,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#10b981",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, Approve",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      try {
        await approveToolRequest(request.id!, "Admin");
        Swal.fire({
          icon: "success",
          title: "Approved!",
          text: "The tool request has been approved.",
          timer: 2000,
          showConfirmButton: false,
        });
      } catch (error) {
        console.error("Error approving request:", error);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Failed to approve request. Please try again.",
        });
      }
    }
  };

  const handleReject = async (request: ToolApprovalRequest) => {
    const result = await Swal.fire({
      title: "Reject Request?",
      html: `
        <p>Reject tool request for:</p>
        <p class="text-lg font-bold text-red-600 mt-2">${request.requestedBy}</p>
      `,
      icon: "warning",
      input: "textarea",
      inputLabel: "Rejection Reason",
      inputPlaceholder: "Enter reason for rejection...",
      inputAttributes: {
        "aria-label": "Enter reason for rejection",
      },
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, Reject",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      try {
        await rejectToolRequest(request.id!, "Admin", result.value || "No reason provided");
        Swal.fire({
          icon: "success",
          title: "Rejected!",
          text: "The tool request has been rejected.",
          timer: 2000,
          showConfirmButton: false,
        });
      } catch (error) {
        console.error("Error rejecting request:", error);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Failed to reject request. Please try again.",
        });
      }
    }
  };

  const pendingRequests = approvalRequests.filter((r) => r.status === "pending");
  const processedRequests = approvalRequests.filter((r) => r.status !== "pending");

  return (
    <div className="space-y-6">
      {/* Pending Requests Section */}
      <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Duty Engineer Authority Requests
              </h2>
              <p className="text-sm text-gray-600">
                Approve or reject Duty Engineer tool requests
              </p>
            </div>
          </div>
          {pendingCount > 0 && (
            <div className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-700 rounded-full animate-pulse">
              <span className="w-2 h-2 bg-red-600 rounded-full"></span>
              <span className="font-bold">{pendingCount} Pending</span>
            </div>
          )}
        </div>

        {pendingRequests.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <Clock className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p className="text-lg font-medium">No Pending Requests</p>
            <p className="text-sm">New requests will appear here</p>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingRequests.map((request) => (
              <div
                key={request.id}
                className="p-5 bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-300 rounded-xl"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">
                        {request.requestedBy.charAt(0)}
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">
                          {request.requestedBy}
                        </h3>
                        <p className="text-sm text-gray-600">
                          Service No: {request.requestedBySvcNo}
                        </p>
                      </div>
                    </div>

                    <div className="ml-15 space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="font-semibold text-gray-700">Approver:</span>
                        <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded-full font-medium">
                          {request.approverType}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2 text-sm">
                        <span className="font-semibold text-gray-700">Category:</span>
                        <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-full font-medium">
                          {request.category}
                        </span>
                      </div>
                      
                      <div>
                        <span className="font-semibold text-gray-700 text-sm">
                          Tools ({request.tools.length}):
                        </span>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {request.tools.map((tool, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs border border-blue-200"
                            >
                              {tool}
                            </span>
                          ))}
                        </div>
                      </div>

                      <p className="text-sm text-gray-700">
                        <span className="font-semibold">Remarks:</span> {request.remark}
                      </p>

                      <p className="text-xs text-gray-500">
                        Requested: {new Date(request.requestedAt).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 ml-4">
                    <button
                      onClick={() => handleApprove(request)}
                      className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Approve
                    </button>
                    <button
                      onClick={() => handleReject(request)}
                      className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
                    >
                      <XCircle className="w-4 h-4" />
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Processed Requests History */}
      {processedRequests.length > 0 && (
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            Recent Activity
          </h3>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {processedRequests.slice(0, 10).map((request) => (
              <div
                key={request.id}
                className={`p-4 rounded-lg border-2 ${
                  request.status === "approved"
                    ? "bg-green-50 border-green-200"
                    : "bg-red-50 border-red-200"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-gray-500 to-gray-600 rounded-lg flex items-center justify-center text-white font-bold">
                      {request.requestedBy.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">
                        {request.requestedBy}
                      </p>
                      <p className="text-xs text-gray-600">
                        {request.tools.length} tools from {request.category}
                      </p>
                      <p className="text-xs text-gray-700">
                        <span className="font-semibold">Remarks:</span> {request.remark}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${
                        request.status === "approved"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {request.status === "approved" ? (
                        <>
                          <CheckCircle className="w-4 h-4" />
                          Approved
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4" />
                          Rejected
                        </>
                      )}
                    </span>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(
                        request.approvedAt || request.rejectedAt || ""
                      ).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
