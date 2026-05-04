"use client";
import React, { useState, useEffect } from "react";
import {
  subscribeToDeletionRequests,
  approveDeletionRequest,
  rejectDeletionRequest,
  type ToolDeletionRequest,
} from "@/lib/firebase-approvals";
import { deleteTool } from "@/lib/firebase-tools";
import { CheckCircle, XCircle, Clock, Trash2 } from "lucide-react";
import Swal from "sweetalert2";

export function ToolDeletionRequests() {
  const [deletionRequests, setDeletionRequests] = useState<ToolDeletionRequest[]>([]);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    const unsubscribe = subscribeToDeletionRequests((requests) => {
      setDeletionRequests(requests);
      setPendingCount(requests.filter((r) => r.status === "pending").length);
    });

    return unsubscribe;
  }, []);

  const handleApprove = async (request: ToolDeletionRequest) => {
    const result = await Swal.fire({
      title: "Approve Deletion?",
      html: `
        <div style="text-align: left; padding: 20px; background: #fef2f2; border-radius: 10px; margin: 10px 0; border: 2px solid #fca5a5;">
          <div style="font-size: 18px; font-weight: 700; color: #991b1b; margin-bottom: 12px;">
            ${request.toolDescription}
          </div>
          <div style="color: #6b7280; margin-bottom: 8px;">📏 Size: <strong>${request.toolSize}</strong></div>
          <div style="color: #6b7280; margin-bottom: 8px;">🔖 ID: <strong>${request.toolId}</strong></div>
          <div style="color: #6b7280; margin-bottom: 8px;">📦 Category: <strong>${request.category}</strong></div>
          <div style="color: #6b7280; margin-bottom: 8px;">👤 Requested by: <strong>${request.requestedBy}</strong></div>
          <div style="color: #6b7280; margin-bottom: 8px;">📝 Reason: <strong>${request.reason}</strong></div>
        </div>
        <p style="color: #dc2626; font-weight: 600; margin-top: 16px;">This will permanently delete the tool from inventory!</p>
      `,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, Approve Deletion",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      try {
        Swal.fire({
          title: "Processing...",
          text: "Deleting tool from inventory",
          allowOutsideClick: false,
          didOpen: () => Swal.showLoading(),
        });

        // First, delete the tool from inventory
        const deleteResult = await deleteTool(request.category, request.toolId);

        if (deleteResult) {
          // Then approve the request
          await approveDeletionRequest(request.id!, "Admin");
          
          Swal.fire({
            icon: "success",
            title: "Approved!",
            text: "Tool has been deleted from inventory.",
            timer: 2000,
            showConfirmButton: false,
          });
        } else {
          throw new Error("Failed to delete tool");
        }
      } catch (error) {
        console.error("Error approving deletion:", error);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Failed to delete tool. Please try again.",
        });
      }
    }
  };

  const handleReject = async (request: ToolDeletionRequest) => {
    const result = await Swal.fire({
      title: "Reject Deletion?",
      html: `
        <p>Reject tool deletion request for:</p>
        <p class="text-lg font-bold text-red-600 mt-2">${request.toolDescription}</p>
        <p class="text-sm text-gray-600 mt-1">Requested by: ${request.requestedBy}</p>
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
        await rejectDeletionRequest(request.id!, "Admin", result.value || "No reason provided");
        Swal.fire({
          icon: "success",
          title: "Rejected!",
          text: "The deletion request has been rejected.",
          timer: 2000,
          showConfirmButton: false,
        });
      } catch (error) {
        console.error("Error rejecting deletion:", error);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Failed to reject request. Please try again.",
        });
      }
    }
  };

  const pendingRequests = deletionRequests.filter((r) => r.status === "pending");
  const processedRequests = deletionRequests.filter((r) => r.status !== "pending");

  return (
    <div className="space-y-6">
      {/* Pending Deletion Requests Section */}
      <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center">
              <Trash2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Tool Removal Requests (Tool Damaged Form)
              </h2>
              <p className="text-sm text-gray-600">
                Approve or reject tool deletion requests from toolstore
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
            <p className="text-lg font-medium">No Pending Deletion Requests</p>
            <p className="text-sm">New deletion requests will appear here</p>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingRequests.map((request) => (
              <div
                key={request.id}
                className="p-5 bg-gradient-to-r from-red-50 to-orange-50 border-2 border-red-300 rounded-xl"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">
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
                      <div className="bg-white p-4 rounded-lg border-2 border-red-200">
                        <div className="font-bold text-red-700 text-lg mb-2">
                          {request.toolDescription}
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div><span className="font-semibold text-gray-700">Size:</span> {request.toolSize}</div>
                          <div><span className="font-semibold text-gray-700">ID:</span> {request.toolId}</div>
                          <div className="col-span-2">
                            <span className="font-semibold text-gray-700">Category:</span>{" "}
                            <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs">
                              {request.category}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-200">
                        <span className="font-semibold text-gray-700 text-sm">Reason for deletion:</span>
                        <p className="text-gray-800 mt-1">{request.reason}</p>
                      </div>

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

      {/* Processed Deletion Requests History */}
      {processedRequests.length > 0 && (
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            Recent Deletion Activity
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
                        {request.toolDescription}
                      </p>
                      <p className="text-xs text-gray-600">
                        by {request.requestedBy} • {request.category}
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
