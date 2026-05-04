"use client";
import React, { useState, useEffect } from "react";
import {
  subscribeToPersonnelDeletionRequests,
  approvePersonnelDeletionRequest,
  rejectPersonnelDeletionRequest,
  type PersonnelDeletionRequest,
} from "@/lib/firebase-approvals";
import { deletePersonnel } from "@/lib/firebase-personnel";
import { UserMinus, CheckCircle, XCircle, Clock, User } from "lucide-react";
import Swal from "sweetalert2";

export function PersonnelDeletionRequests() {
  const [requests, setRequests] = useState<PersonnelDeletionRequest[]>([]);
  const [activeFilter, setActiveFilter] = useState<"pending" | "processed">("pending");

  useEffect(() => {
    const unsubscribe = subscribeToPersonnelDeletionRequests((reqs) => {
      setRequests(reqs);
    });
    return unsubscribe;
  }, []);

  const pendingRequests = requests.filter((r) => r.status === "pending");
  const processedRequests = requests.filter((r) => r.status !== "pending");

  async function handleApprove(request: PersonnelDeletionRequest) {
    const { value: approvalRemark } = await Swal.fire({
      title: "Approve Personnel Deletion",
      html: `
        <div style="text-align: left; margin-bottom: 16px;">
          <p style="margin-bottom: 8px;"><strong>Name:</strong> ${request.rank} ${request.name}</p>
          <p style="margin-bottom: 8px;"><strong>Service No:</strong> ${request.svcNo}</p>
          <p style="margin-bottom: 8px;"><strong>Category:</strong> ${request.category}</p>
          <p style="margin-bottom: 8px;"><strong>Requested By:</strong> ${request.requestedBy}</p>
          <p style="margin-bottom: 8px;"><strong>Deletion Reason:</strong> ${request.reason}</p>
        </div>
        <textarea id="approval-remark" class="swal2-textarea" placeholder="Add approval remarks (optional)"></textarea>
      `,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Approve & Delete Personnel",
      cancelButtonText: "Cancel",
      preConfirm: () => {
        const remark = (document.getElementById("approval-remark") as HTMLTextAreaElement).value;
        return remark;
      },
    });

    if (approvalRemark !== undefined) {
      try {
        Swal.fire({
          title: "Processing...",
          text: "Approving request and deleting personnel",
          allowOutsideClick: false,
          didOpen: () => {
            Swal.showLoading();
          },
        });

        // First, delete the personnel from Firebase
        const success = await deletePersonnel(request.category, request.svcNo);

        if (!success) {
          throw new Error("Failed to delete personnel.");
        }

        // Then approve the request
        await approvePersonnelDeletionRequest(
          request.id!,
          "Admin",
          approvalRemark
        );

        Swal.fire({
          icon: "success",
          title: "Approved!",
          text: `${request.name} has been removed from ${request.category}`,
          confirmButtonColor: "#10b981",
        });
      } catch (error) {
        console.error("Error approving request:", error);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: error instanceof Error ? error.message : "Failed to approve request",
          confirmButtonColor: "#dc2626",
        });
      }
    }
  }

  async function handleReject(request: PersonnelDeletionRequest) {
    const { value: rejectionReason } = await Swal.fire({
      title: "Reject Personnel Deletion",
      html: `
        <div style="text-align: left; margin-bottom: 16px;">
          <p style="margin-bottom: 8px;"><strong>Name:</strong> ${request.rank} ${request.name}</p>
          <p style="margin-bottom: 8px;"><strong>Service No:</strong> ${request.svcNo}</p>
          <p style="margin-bottom: 8px;"><strong>Category:</strong> ${request.category}</p>
          <p style="margin-bottom: 8px;"><strong>Requested By:</strong> ${request.requestedBy}</p>
          <p style="margin-bottom: 8px;"><strong>Deletion Reason:</strong> ${request.reason}</p>
        </div>
        <textarea id="rejection-reason" class="swal2-textarea" placeholder="Rejection reason (required)" required></textarea>
      `,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Reject Request",
      cancelButtonText: "Cancel",
      preConfirm: () => {
        const reason = (document.getElementById("rejection-reason") as HTMLTextAreaElement).value;
        if (!reason || reason.trim() === "") {
          Swal.showValidationMessage("Please provide a rejection reason");
          return null;
        }
        return reason;
      },
    });

    if (rejectionReason) {
      try {
        Swal.fire({
          title: "Processing...",
          text: "Rejecting request",
          allowOutsideClick: false,
          didOpen: () => {
            Swal.showLoading();
          },
        });

        await rejectPersonnelDeletionRequest(
          request.id!,
          "Admin",
          rejectionReason
        );

        Swal.fire({
          icon: "success",
          title: "Rejected",
          text: "Request has been rejected",
          confirmButtonColor: "#10b981",
        });
      } catch (error) {
        console.error("Error rejecting request:", error);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Failed to reject request",
          confirmButtonColor: "#dc2626",
        });
      }
    }
  }

  const displayedRequests = activeFilter === "pending" ? pendingRequests : processedRequests;

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 mt-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <UserMinus className="w-6 h-6 text-red-600" />
            Personnel Deletion Requests
          </h2>
          <p className="text-gray-600 mt-1">
            Review and approve personnel deletion requests
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setActiveFilter("pending")}
          className={`px-4 py-2 rounded-lg font-medium transition-all ${
            activeFilter === "pending"
              ? "bg-orange-100 text-orange-700 border-2 border-orange-300"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          <span className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            Pending ({pendingRequests.length})
          </span>
        </button>
        <button
          onClick={() => setActiveFilter("processed")}
          className={`px-4 py-2 rounded-lg font-medium transition-all ${
            activeFilter === "processed"
              ? "bg-blue-100 text-blue-700 border-2 border-blue-300"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          <span className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />
            Processed ({processedRequests.length})
          </span>
        </button>
      </div>

      {/* Requests List */}
      {displayedRequests.length === 0 ? (
        <div className="text-center py-12">
          <User className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <p className="text-gray-500 text-lg">
            {activeFilter === "pending"
              ? "No pending personnel deletion requests"
              : "No processed requests yet"}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {displayedRequests.map((request) => (
            <div
              key={request.id}
              className={`border-2 rounded-xl p-6 ${
                request.status === "pending"
                  ? "border-orange-200 bg-orange-50"
                  : request.status === "approved"
                  ? "border-red-200 bg-red-50"
                  : "border-gray-200 bg-gray-50"
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-bold text-gray-900">
                      {request.rank} {request.name}
                    </h3>
                    <span
                      className={`inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full ${
                        request.status === "pending"
                          ? "bg-orange-100 text-orange-800"
                          : request.status === "approved"
                          ? "bg-red-100 text-red-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {request.status.toUpperCase()}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-3">
                    <div>
                      <p className="text-sm text-gray-600">Service Number</p>
                      <p className="font-semibold text-gray-900">{request.svcNo}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Category</p>
                      <p className="font-semibold text-gray-900">{request.category}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Requested By</p>
                      <p className="font-semibold text-gray-900">
                        {request.requestedBy} ({request.requestedBySvcNo})
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Requested At</p>
                      <p className="font-semibold text-gray-900">
                        {new Date(request.requestedAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3">
                    <p className="text-sm text-gray-600">Deletion Reason</p>
                    <p className="font-medium text-gray-900 bg-white px-3 py-2 rounded border border-gray-200 mt-1">
                      {request.reason}
                    </p>
                  </div>
                  {request.status === "approved" && request.approvalRemark && (
                    <div className="mt-3">
                      <p className="text-sm text-red-600">Approval Remark</p>
                      <p className="font-medium text-gray-900 bg-red-50 px-3 py-2 rounded border border-red-200 mt-1">
                        {request.approvalRemark}
                      </p>
                    </div>
                  )}
                  {request.status === "rejected" && request.rejectionReason && (
                    <div className="mt-3">
                      <p className="text-sm text-gray-600">Rejection Reason</p>
                      <p className="font-medium text-gray-900 bg-gray-50 px-3 py-2 rounded border border-gray-200 mt-1">
                        {request.rejectionReason}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {request.status === "pending" && (
                <div className="flex gap-3 mt-4 pt-4 border-t border-gray-200">
                  <button
                    onClick={() => handleApprove(request)}
                    className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Approve & Delete Personnel
                  </button>
                  <button
                    onClick={() => handleReject(request)}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium"
                  >
                    <XCircle className="w-4 h-4" />
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
