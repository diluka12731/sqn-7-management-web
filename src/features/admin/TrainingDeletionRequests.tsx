"use client";
import React, { useState, useEffect } from "react";
import {
  subscribeToTrainingDeletionRequests,
  approveTrainingDeletionRequest,
  rejectTrainingDeletionRequest,
  type TrainingDeletionRequest,
} from "@/lib/firebase-approvals";
import { deleteTrainingRecord } from "@/lib/firebase-training";
import { CheckCircle, XCircle, Clock, GraduationCap } from "lucide-react";
import Swal from "sweetalert2";

export function TrainingDeletionRequests() {
  const [deletionRequests, setDeletionRequests] = useState<TrainingDeletionRequest[]>([]);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    const unsubscribe = subscribeToTrainingDeletionRequests((requests) => {
      setDeletionRequests(requests);
      setPendingCount(requests.filter((r) => r.status === "pending").length);
    });

    return unsubscribe;
  }, []);

  const handleApprove = async (request: TrainingDeletionRequest) => {
    const result = await Swal.fire({
      title: "Approve Deletion?",
      html: `
        <div style="text-align: left; padding: 20px; background: #f0fdfa; border-radius: 10px; margin: 10px 0; border: 2px solid #5eead4;">
          <div style="font-size: 18px; font-weight: 700; color: #0f766e; margin-bottom: 12px;">
            ${request.traineeName}
          </div>
          <div style="color: #6b7280; margin-bottom: 8px;">🎖️ Rank: <strong>${request.traineeRank}</strong></div>
          <div style="color: #6b7280; margin-bottom: 8px;">🔖 Service No: <strong>${request.traineeServiceNumber}</strong></div>
          <div style="color: #6b7280; margin-bottom: 8px;">👤 Requested by: <strong>${request.requestedBy}</strong></div>
          <div style="color: #6b7280; margin-bottom: 8px;">📝 Reason: <strong>${request.reason}</strong></div>
        </div>
        <p style="color: #dc2626; font-weight: 600; margin-top: 16px;">This will permanently delete the training record!</p>
      `,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#0d9488",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, Approve Deletion",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      try {
        Swal.fire({
          title: "Processing...",
          text: "Deleting training record",
          allowOutsideClick: false,
          didOpen: () => Swal.showLoading(),
        });

        // First, delete the training record
        await deleteTrainingRecord(request.trainingRecordId);

        // Then approve the request
        await approveTrainingDeletionRequest(request.id!, "Admin");
        
        Swal.fire({
          icon: "success",
          title: "Approved!",
          text: "Training record has been deleted.",
          timer: 2000,
          showConfirmButton: false,
        });
      } catch (error) {
        console.error("Error approving deletion:", error);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Failed to delete training record. Please try again.",
        });
      }
    }
  };

  const handleReject = async (request: TrainingDeletionRequest) => {
    const result = await Swal.fire({
      title: "Reject Deletion?",
      html: `
        <p>Reject training record deletion request for:</p>
        <p class="text-lg font-bold text-teal-600 mt-2">${request.traineeName}</p>
        <p class="text-sm text-gray-600 mt-1">Requested by: ${request.requestedBy}</p>
      `,
      icon: "warning",
      input: "textarea",
      inputLabel: "Rejection Reason",
      inputPlaceholder: "Enter reason for rejection...",
      inputAttributes: {
        "aria-label": "Enter reason for rejection",
      },
      inputValidator: (value) => {
        if (!value || !value.trim()) {
          return "Please provide a rejection reason.";
        }
        return null;
      },
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, Reject",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      try {
        await rejectTrainingDeletionRequest(
          request.id!,
          "Admin",
          result.value.trim()
        );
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
            <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-xl flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Training Record Deletion Requests
              </h2>
              <p className="text-sm text-gray-600">
                Approve or reject training record deletion requests
              </p>
            </div>
          </div>
          {pendingCount > 0 && (
            <div className="flex items-center gap-2 px-4 py-2 bg-teal-100 text-teal-700 rounded-full animate-pulse">
              <span className="w-2 h-2 bg-teal-600 rounded-full"></span>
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
                className="p-5 bg-gradient-to-r from-teal-50 to-cyan-50 border-2 border-teal-300 rounded-xl"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">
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
                      <div className="bg-white p-4 rounded-lg border-2 border-teal-200">
                        <div className="font-bold text-teal-700 text-lg mb-2">
                          {request.traineeName}
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div><span className="font-semibold text-gray-700">Rank:</span> {request.traineeRank}</div>
                          <div><span className="font-semibold text-gray-700">Service No:</span> {request.traineeServiceNumber}</div>
                        </div>
                      </div>

                      <div className="bg-orange-50 p-3 rounded-lg border border-orange-200">
                        <p className="text-sm font-semibold text-gray-700 mb-1">
                          Deletion Reason:
                        </p>
                        <p className="text-sm text-gray-800">{request.reason}</p>
                      </div>

                      <div className="text-xs text-gray-500">
                        Requested on:{" "}
                        {new Date(request.requestedAt).toLocaleString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 ml-4">
                    <button
                      onClick={() => handleApprove(request)}
                      className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white rounded-lg transition-all duration-200 shadow-md hover:shadow-lg"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Approve
                    </button>
                    <button
                      onClick={() => handleReject(request)}
                      className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white rounded-lg transition-all duration-200 shadow-md hover:shadow-lg"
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

      {/* Processed Requests Section */}
      {processedRequests.length > 0 && (
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            Processed Requests
          </h3>
          <div className="space-y-3">
            {processedRequests.map((request) => (
              <div
                key={request.id}
                className={`p-4 rounded-lg border ${
                  request.status === "approved"
                    ? "bg-green-50 border-green-200"
                    : "bg-red-50 border-red-200"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-gray-900">
                      {request.traineeName} ({request.traineeRank})
                    </p>
                    <p className="text-sm text-gray-600">
                      Requested by: {request.requestedBy}
                    </p>
                  </div>
                  <div className="text-right">
                    <div
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold ${
                        request.status === "approved"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {request.status === "approved" ? (
                        <CheckCircle className="w-4 h-4" />
                      ) : (
                        <XCircle className="w-4 h-4" />
                      )}
                      {request.status === "approved" ? "Approved" : "Rejected"}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {request.status === "approved"
                        ? `by ${request.approvedBy} on ${new Date(
                            request.approvedAt!
                          ).toLocaleDateString()}`
                        : `by ${request.rejectedBy} on ${new Date(
                            request.rejectedAt!
                          ).toLocaleDateString()}`}
                    </p>
                    {request.status === "rejected" && request.rejectionReason && (
                      <p className="text-xs text-red-600 mt-1">
                        Reason: {request.rejectionReason}
                      </p>
                    )}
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
