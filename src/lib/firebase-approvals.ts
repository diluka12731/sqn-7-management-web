import {
  ref,
  set,
  push,
  onValue,
  update,
  get,
} from "firebase/database";
import { realtimeDatabase } from "./firebase";

export interface ToolApprovalRequest {
  id?: string;
  requestedBy: string;
  requestedBySvcNo: string;
  tools: string[];
  category: string;
  approverType: "OCM" | "Duty Engineer";
  remark: string;
  requestedAt: string;
  status: "pending" | "approved" | "rejected";
  approvedBy?: string;
  approvedAt?: string;
  rejectedBy?: string;
  rejectedAt?: string;
  rejectionReason?: string;
}

export interface ToolDeletionRequest {
  id?: string;
  requestedBy: string;
  requestedBySvcNo: string;
  toolId: string;
  toolDescription: string;
  toolSize: string;
  category: string;
  reason: string;
  requestedAt: string;
  status: "pending" | "approved" | "rejected";
  approvedBy?: string;
  approvedAt?: string;
  rejectedBy?: string;
  rejectedAt?: string;
  rejectionReason?: string;
}

export interface TrainingDeletionRequest {
  id?: string;
  requestedBy: string;
  requestedBySvcNo: string;
  trainingRecordId: string;
  traineeName: string;
  traineeRank: string;
  traineeServiceNumber: string;
  reason: string;
  requestedAt: string;
  status: "pending" | "approved" | "rejected";
  approvedBy?: string;
  approvedAt?: string;
  rejectedBy?: string;
  rejectedAt?: string;
  rejectionReason?: string;
}

export interface PersonnelAdditionRequest {
  id?: string;
  requestedBy: string;
  requestedBySvcNo: string;
  category: string;
  svcNo: string;
  rank: string;
  name: string;
  remark: string;
  requestedAt: string;
  status: "pending" | "approved" | "rejected";
  approvedBy?: string;
  approvedAt?: string;
  approvalRemark?: string;
  rejectedBy?: string;
  rejectedAt?: string;
  rejectionReason?: string;
}

export interface PersonnelDeletionRequest {
  id?: string;
  requestedBy: string;
  requestedBySvcNo: string;
  category: string;
  svcNo: string;
  rank: string;
  name: string;
  reason: string;
  requestedAt: string;
  status: "pending" | "approved" | "rejected";
  approvedBy?: string;
  approvedAt?: string;
  approvalRemark?: string;
  rejectedBy?: string;
  rejectedAt?: string;
  rejectionReason?: string;
}

export interface ToolAdditionRequest {
  id?: string;
  requestedBy: string;
  requestedBySvcNo: string;
  category: string;
  description: string;
  size: string;
  qty: number;
  reason: string;
  requestedAt: string;
  status: "pending" | "approved" | "rejected";
  approvedBy?: string;
  approvedAt?: string;
  approvalRemark?: string;
  rejectedBy?: string;
  rejectedAt?: string;
  rejectionReason?: string;
}

const APPROVALS_PATH = "tool_approvals";
const DELETION_REQUESTS_PATH = "tool_deletion_requests";
const TRAINING_DELETION_REQUESTS_PATH = "training_deletion_requests";
const PERSONNEL_ADDITION_REQUESTS_PATH = "personnel_addition_requests";
const PERSONNEL_DELETION_REQUESTS_PATH = "personnel_deletion_requests";
const TOOL_ADDITION_REQUESTS_PATH = "tool_addition_requests";

/**
 * Create a new tool approval request
 */
export async function createApprovalRequest(
  request: Omit<ToolApprovalRequest, "id" | "status" | "requestedAt">
): Promise<string> {
  try {
    const approvalsRef = ref(realtimeDatabase, APPROVALS_PATH);
    const newRequestRef = push(approvalsRef);
    
    const approvalRequest: ToolApprovalRequest = {
      ...request,
      status: "pending",
      requestedAt: new Date().toISOString(),
    };

    await set(newRequestRef, approvalRequest);
    return newRequestRef.key || "";
  } catch (error) {
    console.error("Error creating approval request:", error);
    throw error;
  }
}

/**
 * Subscribe to all approval requests
 */
export function subscribeToApprovalRequests(
  callback: (requests: ToolApprovalRequest[]) => void
): () => void {
  const approvalsRef = ref(realtimeDatabase, APPROVALS_PATH);

  const unsubscribe = onValue(approvalsRef, (snapshot) => {
    const data = snapshot.val();
    if (data) {
      const requests: ToolApprovalRequest[] = Object.entries(data).map(
        ([id, request]) => ({
          id,
          ...(request as Omit<ToolApprovalRequest, "id">),
          remark: (request as ToolApprovalRequest).remark ?? "",
        })
      );
      callback(requests);
    } else {
      callback([]);
    }
  });

  return unsubscribe;
}

/**
 * Subscribe to pending approval requests count
 */
export function subscribeToPendingApprovalsCount(
  callback: (count: number) => void
): () => void {
  const approvalsRef = ref(realtimeDatabase, APPROVALS_PATH);

  const unsubscribe = onValue(approvalsRef, (snapshot) => {
    const data = snapshot.val();
    if (data) {
      const pendingCount = Object.values(data).filter(
        (request) => (request as ToolApprovalRequest).status === "pending"
      ).length;
      callback(pendingCount);
    } else {
      callback(0);
    }
  });

  return unsubscribe;
}

/**
 * Approve a tool request
 */
export async function approveToolRequest(
  requestId: string,
  approvedBy: string
): Promise<void> {
  try {
    const requestRef = ref(realtimeDatabase, `${APPROVALS_PATH}/${requestId}`);
    await update(requestRef, {
      status: "approved",
      approvedBy,
      approvedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error approving request:", error);
    throw error;
  }
}

/**
 * Reject a tool request
 */
export async function rejectToolRequest(
  requestId: string,
  rejectedBy: string,
  reason?: string
): Promise<void> {
  try {
    const requestRef = ref(realtimeDatabase, `${APPROVALS_PATH}/${requestId}`);
    await update(requestRef, {
      status: "rejected",
      rejectedBy,
      rejectedAt: new Date().toISOString(),
      rejectionReason: reason || "No reason provided",
    });
  } catch (error) {
    console.error("Error rejecting request:", error);
    throw error;
  }
}

/**
 * Get approval request by ID
 */
export async function getApprovalRequest(
  requestId: string
): Promise<ToolApprovalRequest | null> {
  try {
    const requestRef = ref(realtimeDatabase, `${APPROVALS_PATH}/${requestId}`);
    const snapshot = await get(requestRef);
    
    if (snapshot.exists()) {
      return {
        id: requestId,
        ...snapshot.val(),
      };
    }
    return null;
  } catch (error) {
    console.error("Error getting approval request:", error);
    throw error;
  }
}

/**
 * Create a new tool deletion request (for Form 668)
 */
export async function createDeletionRequest(
  request: Omit<ToolDeletionRequest, "id" | "status" | "requestedAt">
): Promise<string> {
  try {
    const deletionRef = ref(realtimeDatabase, DELETION_REQUESTS_PATH);
    const newRequestRef = push(deletionRef);
    
    const deletionRequest: ToolDeletionRequest = {
      ...request,
      status: "pending",
      requestedAt: new Date().toISOString(),
    };

    await set(newRequestRef, deletionRequest);
    return newRequestRef.key || "";
  } catch (error) {
    console.error("Error creating deletion request:", error);
    throw error;
  }
}

/**
 * Subscribe to all tool deletion requests
 */
export function subscribeToDeletionRequests(
  callback: (requests: ToolDeletionRequest[]) => void
): () => void {
  const deletionRef = ref(realtimeDatabase, DELETION_REQUESTS_PATH);

  const unsubscribe = onValue(deletionRef, (snapshot) => {
    const data = snapshot.val();
    if (data) {
      const requests: ToolDeletionRequest[] = Object.entries(data).map(
        ([id, request]) => ({
          id,
          ...(request as Omit<ToolDeletionRequest, "id">),
        })
      );
      callback(requests);
    } else {
      callback([]);
    }
  });

  return unsubscribe;
}

/**
 * Approve a tool deletion request
 */
export async function approveDeletionRequest(
  requestId: string,
  approvedBy: string
): Promise<void> {
  try {
    const requestRef = ref(realtimeDatabase, `${DELETION_REQUESTS_PATH}/${requestId}`);
    await update(requestRef, {
      status: "approved",
      approvedBy,
      approvedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error approving deletion request:", error);
    throw error;
  }
}

/**
 * Reject a tool deletion request
 */
export async function rejectDeletionRequest(
  requestId: string,
  rejectedBy: string,
  reason?: string
): Promise<void> {
  try {
    const requestRef = ref(realtimeDatabase, `${DELETION_REQUESTS_PATH}/${requestId}`);
    await update(requestRef, {
      status: "rejected",
      rejectedBy,
      rejectedAt: new Date().toISOString(),
      rejectionReason: reason || "No reason provided",
    });
  } catch (error) {
    console.error("Error rejecting deletion request:", error);
    throw error;
  }
}

/**
 * Create a new training deletion request
 */
export async function createTrainingDeletionRequest(
  request: Omit<TrainingDeletionRequest, "id" | "status" | "requestedAt">
): Promise<string> {
  try {
    const deletionRef = ref(realtimeDatabase, TRAINING_DELETION_REQUESTS_PATH);
    const newRequestRef = push(deletionRef);
    
    const deletionRequest: TrainingDeletionRequest = {
      ...request,
      status: "pending",
      requestedAt: new Date().toISOString(),
    };

    await set(newRequestRef, deletionRequest);
    return newRequestRef.key || "";
  } catch (error) {
    console.error("Error creating training deletion request:", error);
    throw error;
  }
}

/**
 * Subscribe to all training deletion requests
 */
export function subscribeToTrainingDeletionRequests(
  callback: (requests: TrainingDeletionRequest[]) => void
): () => void {
  const deletionRef = ref(realtimeDatabase, TRAINING_DELETION_REQUESTS_PATH);

  const unsubscribe = onValue(deletionRef, (snapshot) => {
    const data = snapshot.val();
    if (data) {
      const requests: TrainingDeletionRequest[] = Object.entries(data).map(
        ([id, request]) => ({
          id,
          ...(request as Omit<TrainingDeletionRequest, "id">),
        })
      );
      requests.sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime());
      callback(requests);
    } else {
      callback([]);
    }
  });

  return unsubscribe;
}


export async function approveTrainingDeletionRequest(
  requestId: string,
  approvedBy: string
): Promise<void> {
  try {
    const requestRef = ref(realtimeDatabase, `${TRAINING_DELETION_REQUESTS_PATH}/${requestId}`);
    await update(requestRef, {
      status: "approved",
      approvedBy,
      approvedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error approving training deletion request:", error);
    throw error;
  }
}

/**
 * Reject a training deletion request
 */
export async function rejectTrainingDeletionRequest(
  requestId: string,
  rejectedBy: string,
  reason?: string
): Promise<void> {
  try {
    const requestRef = ref(realtimeDatabase, `${TRAINING_DELETION_REQUESTS_PATH}/${requestId}`);
    await update(requestRef, {
      status: "rejected",
      rejectedBy,
      rejectedAt: new Date().toISOString(),
      rejectionReason: reason || "No reason provided",
    });
  } catch (error) {
    console.error("Error rejecting training deletion request:", error);
    throw error;
  }
}

/**
 * Create a new personnel addition request
 */
export async function createPersonnelAdditionRequest(
  request: Omit<PersonnelAdditionRequest, "id" | "status" | "requestedAt">
): Promise<string> {
  try {
    const requestsRef = ref(realtimeDatabase, PERSONNEL_ADDITION_REQUESTS_PATH);
    const newRequestRef = push(requestsRef);
    
    const additionRequest: PersonnelAdditionRequest = {
      ...request,
      status: "pending",
      requestedAt: new Date().toISOString(),
    };

    await set(newRequestRef, additionRequest);
    return newRequestRef.key as string;
  } catch (error) {
    console.error("❌ Error creating personnel addition request:", error);
    throw error;
  }
}

/**
 * Subscribe to personnel addition requests
 */
export function subscribeToPersonnelAdditionRequests(
  callback: (requests: PersonnelAdditionRequest[]) => void
): () => void {
  const requestsRef = ref(realtimeDatabase, PERSONNEL_ADDITION_REQUESTS_PATH);
  
  const unsubscribe = onValue(requestsRef, (snapshot) => {
    const requests: PersonnelAdditionRequest[] = [];
    
    if (snapshot.exists()) {
      const data = snapshot.val();
      Object.keys(data).forEach((key) => {
        requests.push({
          id: key,
          ...data[key],
        });
      });
    }
    
    callback(requests);
  });
  
  return unsubscribe;
}

/**
 * Approve a personnel addition request
 */
export async function approvePersonnelAdditionRequest(
  requestId: string,
  approvedBy: string,
  approvalRemark?: string
): Promise<void> {
  try {
    const requestRef = ref(realtimeDatabase, `${PERSONNEL_ADDITION_REQUESTS_PATH}/${requestId}`);
    await update(requestRef, {
      status: "approved",
      approvedBy,
      approvedAt: new Date().toISOString(),
      approvalRemark: approvalRemark || "",
    });
  } catch (error) {
    console.error("Error approving personnel addition request:", error);
    throw error;
  }
}

/**
 * Reject a personnel addition request
 */
export async function rejectPersonnelAdditionRequest(
  requestId: string,
  rejectedBy: string,
  reason?: string
): Promise<void> {
  try {
    const requestRef = ref(realtimeDatabase, `${PERSONNEL_ADDITION_REQUESTS_PATH}/${requestId}`);
    await update(requestRef, {
      status: "rejected",
      rejectedBy,
      rejectedAt: new Date().toISOString(),
      rejectionReason: reason || "No reason provided",
    });
  } catch (error) {
    console.error("Error rejecting personnel addition request:", error);
    throw error;
  }
}

/**
 * Create a new personnel deletion request
 */
export async function createPersonnelDeletionRequest(
  request: Omit<PersonnelDeletionRequest, "id" | "status" | "requestedAt">
): Promise<string> {
  try {
    const requestsRef = ref(realtimeDatabase, PERSONNEL_DELETION_REQUESTS_PATH);
    const newRequestRef = push(requestsRef);
    
    const deletionRequest: PersonnelDeletionRequest = {
      ...request,
      status: "pending",
      requestedAt: new Date().toISOString(),
    };

    await set(newRequestRef, deletionRequest);
    return newRequestRef.key as string;
  } catch (error) {
    console.error("❌ Error creating personnel deletion request:", error);
    throw error;
  }
}

/**
 * Subscribe to personnel deletion requests
 */
export function subscribeToPersonnelDeletionRequests(
  callback: (requests: PersonnelDeletionRequest[]) => void
): () => void {
  const requestsRef = ref(realtimeDatabase, PERSONNEL_DELETION_REQUESTS_PATH);
  
  const unsubscribe = onValue(requestsRef, (snapshot) => {
    const requests: PersonnelDeletionRequest[] = [];
    
    if (snapshot.exists()) {
      const data = snapshot.val();
      Object.keys(data).forEach((key) => {
        requests.push({
          id: key,
          ...data[key],
        });
      });
    }
    
    callback(requests);
  });
  
  return unsubscribe;
}

/**
 * Approve a personnel deletion request
 */
export async function approvePersonnelDeletionRequest(
  requestId: string,
  approvedBy: string,
  approvalRemark?: string
): Promise<void> {
  try {
    const requestRef = ref(realtimeDatabase, `${PERSONNEL_DELETION_REQUESTS_PATH}/${requestId}`);
    await update(requestRef, {
      status: "approved",
      approvedBy,
      approvedAt: new Date().toISOString(),
      approvalRemark: approvalRemark || "",
    });
  } catch (error) {
    console.error("Error approving personnel deletion request:", error);
    throw error;
  }
}

/**
 * Reject a personnel deletion request
 */
export async function rejectPersonnelDeletionRequest(
  requestId: string,
  rejectedBy: string,
  reason?: string
): Promise<void> {
  try {
    const requestRef = ref(realtimeDatabase, `${PERSONNEL_DELETION_REQUESTS_PATH}/${requestId}`);
    await update(requestRef, {
      status: "rejected",
      rejectedBy,
      rejectedAt: new Date().toISOString(),
      rejectionReason: reason || "No reason provided",
    });
  } catch (error) {
    console.error("Error rejecting personnel deletion request:", error);
    throw error;
  }
}

/**
 * Create a new tool addition request
 */
export async function createToolAdditionRequest(
  request: Omit<ToolAdditionRequest, "id" | "status" | "requestedAt">
): Promise<string> {
  try {
    const requestsRef = ref(realtimeDatabase, TOOL_ADDITION_REQUESTS_PATH);
    const newRequestRef = push(requestsRef);

    const additionRequest: ToolAdditionRequest = {
      ...request,
      status: "pending",
      requestedAt: new Date().toISOString(),
    };

    await set(newRequestRef, additionRequest);
    return newRequestRef.key as string;
  } catch (error) {
    console.error("❌ Error creating tool addition request:", error);
    throw error;
  }
}

/**
 * Subscribe to tool addition requests
 */
export function subscribeToToolAdditionRequests(
  callback: (requests: ToolAdditionRequest[]) => void
): () => void {
  const requestsRef = ref(realtimeDatabase, TOOL_ADDITION_REQUESTS_PATH);

  const unsubscribe = onValue(requestsRef, (snapshot) => {
    const requests: ToolAdditionRequest[] = [];
    if (snapshot.exists()) {
      const data = snapshot.val();
      Object.keys(data).forEach((key) => {
        requests.push({ id: key, ...data[key] });
      });
      requests.sort(
        (a, b) =>
          new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime()
      );
    }
    callback(requests);
  });

  return unsubscribe;
}

/**
 * Approve a tool addition request (adds the tool to Firebase inventory)
 */
export async function approveToolAdditionRequest(
  requestId: string,
  approvedBy: string,
  approvalRemark?: string
): Promise<void> {
  try {
    const requestRef = ref(realtimeDatabase, `${TOOL_ADDITION_REQUESTS_PATH}/${requestId}`);
    await update(requestRef, {
      status: "approved",
      approvedBy,
      approvedAt: new Date().toISOString(),
      approvalRemark: approvalRemark || "",
    });
  } catch (error) {
    console.error("Error approving tool addition request:", error);
    throw error;
  }
}

/**
 * Reject a tool addition request
 */
export async function rejectToolAdditionRequest(
  requestId: string,
  rejectedBy: string,
  reason?: string
): Promise<void> {
  try {
    const requestRef = ref(realtimeDatabase, `${TOOL_ADDITION_REQUESTS_PATH}/${requestId}`);
    await update(requestRef, {
      status: "rejected",
      rejectedBy,
      rejectedAt: new Date().toISOString(),
      rejectionReason: reason || "No reason provided",
    });
  } catch (error) {
    console.error("Error rejecting tool addition request:", error);
    throw error;
  }
}


export interface DailyToolCheckRequest {
  id?: string;
  name: string;
  serviceNumber: string;
  rank: string;
  remark: string;
  requestedBy: string;
  requestedBySvcNo: string;
  requestedAt: string;
  status: "pending" | "approved";
  approvedBy?: string;
  approvedAt?: string;
  approvalRemark?: string;
}

const DAILY_TOOL_CHECK_REQUESTS_PATH = "daily_tool_check_requests";

export async function createDailyToolCheckRequest(
  request: Omit<DailyToolCheckRequest, "id" | "status" | "requestedAt">
): Promise<string> {
  try {
    const requestsRef = ref(realtimeDatabase, DAILY_TOOL_CHECK_REQUESTS_PATH);
    const newRequestRef = push(requestsRef);
    const full: DailyToolCheckRequest = {
      ...request,
      status: "pending",
      requestedAt: new Date().toISOString(),
    };
    await set(newRequestRef, full);
    return newRequestRef.key || "";
  } catch (error) {
    console.error("Error creating daily tool check request:", error);
    throw error;
  }
}

export function subscribeToDailyToolCheckRequests(
  callback: (requests: DailyToolCheckRequest[]) => void
): () => void {
  const requestsRef = ref(realtimeDatabase, DAILY_TOOL_CHECK_REQUESTS_PATH);
  return onValue(requestsRef, (snapshot) => {
    if (!snapshot.exists()) {
      callback([]);
      return;
    }
    const data = snapshot.val() as Record<string, Omit<DailyToolCheckRequest, "id">>;
    const requests = Object.entries(data).map(([id, val]) => ({ id, ...val }));
    requests.sort((a, b) => b.requestedAt.localeCompare(a.requestedAt));
    callback(requests);
  });
}

export async function approveDailyToolCheckRequest(
  requestId: string,
  approvedBy: string,
  approvalRemark?: string
): Promise<void> {
  try {
    const requestRef = ref(realtimeDatabase, `${DAILY_TOOL_CHECK_REQUESTS_PATH}/${requestId}`);
    await update(requestRef, {
      status: "approved",
      approvedBy,
      approvedAt: new Date().toISOString(),
      approvalRemark: approvalRemark || "",
    });
  } catch (error) {
    console.error("Error approving daily tool check request:", error);
    throw error;
  }
}


export interface CorrosionCheckRequest {
  id?: string;
  name: string;
  serviceNumber: string;
  rank: string;
  category: string;
  remark: string;
  requestedBy: string;
  requestedBySvcNo: string;
  requestedAt: string;
  status: "pending" | "approved" | "rejected";
  approvedBy?: string;
  approvedAt?: string;
  approvalRemark?: string;
  rejectedBy?: string;
  rejectedAt?: string;
  rejectionReason?: string;
}

const CORROSION_CHECK_REQUESTS_PATH = "corrosion_check_requests";

/**
 * Create a new corrosion check approval request
 */
export async function createCorrosionCheckRequest(
  request: Omit<CorrosionCheckRequest, "id" | "status" | "requestedAt">
): Promise<string> {
  try {
    const requestsRef = ref(realtimeDatabase, CORROSION_CHECK_REQUESTS_PATH);
    const newRequestRef = push(requestsRef);
    const full: CorrosionCheckRequest = {
      ...request,
      status: "pending",
      requestedAt: new Date().toISOString(),
    };
    await set(newRequestRef, full);
    return newRequestRef.key || "";
  } catch (error) {
    console.error("Error creating corrosion check request:", error);
    throw error;
  }
}

/**
 * Subscribe to all corrosion check requests
 */
export function subscribeToCorrosionCheckRequests(
  callback: (requests: CorrosionCheckRequest[]) => void
): () => void {
  const requestsRef = ref(realtimeDatabase, CORROSION_CHECK_REQUESTS_PATH);
  return onValue(requestsRef, (snapshot) => {
    if (!snapshot.exists()) {
      callback([]);
      return;
    }
    const data = snapshot.val() as Record<string, Omit<CorrosionCheckRequest, "id">>;
    const requests = Object.entries(data).map(([id, val]) => ({ id, ...val }));
    requests.sort((a, b) => b.requestedAt.localeCompare(a.requestedAt));
    callback(requests);
  });
}

/**
 * Approve a corrosion check request
 */
export async function approveCorrosionCheckRequest(
  requestId: string,
  approvedBy: string,
  approvalRemark?: string
): Promise<void> {
  try {
    const requestRef = ref(realtimeDatabase, `${CORROSION_CHECK_REQUESTS_PATH}/${requestId}`);
    await update(requestRef, {
      status: "approved",
      approvedBy,
      approvedAt: new Date().toISOString(),
      approvalRemark: approvalRemark || "",
    });
  } catch (error) {
    console.error("Error approving corrosion check request:", error);
    throw error;
  }
}

/**
 * Reject a corrosion check request
 */
export async function rejectCorrosionCheckRequest(
  requestId: string,
  rejectedBy: string,
  reason?: string
): Promise<void> {
  try {
    const requestRef = ref(realtimeDatabase, `${CORROSION_CHECK_REQUESTS_PATH}/${requestId}`);
    await update(requestRef, {
      status: "rejected",
      rejectedBy,
      rejectedAt: new Date().toISOString(),
      rejectionReason: reason || "No reason provided",
    });
  } catch (error) {
    console.error("Error rejecting corrosion check request:", error);
    throw error;
  }
}
