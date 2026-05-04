import { ref, set, get, onValue } from "firebase/database";
import { realtimeDatabase } from "./firebase";

export type AsrOrgNode = {
  id: string;
  label: string;
  recordKey: string;
  parentId: string | null;
  order: number;
  enabled: boolean;
};

const ASR_ORG_LABELS_PATH = "asr_org_labels";

export const DEFAULT_ASR_ORG_NODES: AsrOrgNode[] = [
  { id: "duty-engineer", label: "Duty Engineer", recordKey: "Duty Engineer", parentId: null, order: 1, enabled: true },
  { id: "iqai", label: "IQAI", recordKey: "IQAI", parentId: "duty-engineer", order: 1, enabled: true },
  { id: "crew-chief", label: "Crew Chief", recordKey: "Crew Chief", parentId: "duty-engineer", order: 2, enabled: true },
  { id: "tech-control", label: "Tech Control", recordKey: "Tech Control", parentId: "crew-chief", order: 1, enabled: true },
  { id: "production-control", label: "Production Control", recordKey: "Production Control", parentId: "crew-chief", order: 2, enabled: true },
  { id: "fss", label: "FSS", recordKey: "FSS", parentId: "crew-chief", order: 3, enabled: true },
  { id: "o-room", label: "O/Room", recordKey: "O/Room", parentId: "crew-chief", order: 4, enabled: true },
  { id: "line-team-snco", label: "Line Team SNCO", recordKey: "Line Team SNCO", parentId: "crew-chief", order: 5, enabled: true },
  { id: "af-supervisor", label: "AF Supervisor", recordKey: "AF Supervisor", parentId: "line-team-snco", order: 1, enabled: true },
  { id: "af-technician", label: "AF Technician", recordKey: "AF Technician", parentId: "af-supervisor", order: 1, enabled: true },
  { id: "eng-supervisor", label: "Eng Supervisor", recordKey: "Eng Supervisor", parentId: "line-team-snco", order: 2, enabled: true },
  { id: "eng-technician", label: "Eng Technician", recordKey: "Eng Technician", parentId: "eng-supervisor", order: 1, enabled: true },
  { id: "elt-supervisor", label: "ELT Supervisor", recordKey: "ELT Supervisor", parentId: "line-team-snco", order: 3, enabled: true },
  { id: "elt-technician", label: "ELT Technician", recordKey: "ELT Technician", parentId: "elt-supervisor", order: 1, enabled: true },
  { id: "radio", label: "Radio", recordKey: "Radio", parentId: "line-team-snco", order: 4, enabled: true },
  { id: "armament", label: "Armament", recordKey: "Armament", parentId: "line-team-snco", order: 5, enabled: true },
  { id: "safety-equipment", label: "Safety Equipment", recordKey: "Safety Equipment", parentId: "line-team-snco", order: 6, enabled: true },
  { id: "gen-mech", label: "Gen Mech", recordKey: "Gen Mech", parentId: "line-team-snco", order: 7, enabled: true },
  { id: "air-gunner-snco", label: "Air Gunner SNCO", recordKey: "Air Gunner SNCO", parentId: "line-team-snco", order: 8, enabled: true },
  { id: "air-gunner-01", label: "Air Gunner 01", recordKey: "Air Gunner 01", parentId: "air-gunner-snco", order: 1, enabled: true },
  { id: "air-gunner-02", label: "Air Gunner 02", recordKey: "Air Gunner 02", parentId: "air-gunner-snco", order: 2, enabled: true },
  { id: "air-gunner-03", label: "Air Gunner 03", recordKey: "Air Gunner 03", parentId: "air-gunner-snco", order: 3, enabled: true },
  { id: "towing", label: "Towing", recordKey: "Towing", parentId: "line-team-snco", order: 9, enabled: true },
  { id: "fire-snco", label: "Fire SNCO", recordKey: "Fire SNCO", parentId: "line-team-snco", order: 10, enabled: true },
  { id: "fire-man-01", label: "Fire Man 01", recordKey: "Fire Man 01", parentId: "fire-snco", order: 1, enabled: true },
  { id: "fire-man-02", label: "Fire Man 02", recordKey: "Fire Man 02", parentId: "fire-snco", order: 2, enabled: true },
  { id: "fire-man-03", label: "Fire Man 03", recordKey: "Fire Man 03", parentId: "fire-snco", order: 3, enabled: true },
  { id: "duty-jnco", label: "Duty JNCO", recordKey: "Duty JNCO", parentId: "crew-chief", order: 6, enabled: true },
  { id: "tool-duty", label: "Tool Duty", recordKey: "Tool Duty", parentId: "duty-jnco", order: 1, enabled: true },
  { id: "tech-library", label: "Tech Library", recordKey: "Tech Library", parentId: "duty-jnco", order: 2, enabled: true },
  { id: "duty-omt", label: "Duty OMT", recordKey: "Duty OMT", parentId: "duty-jnco", order: 3, enabled: true },
];

function sanitize(nodes: AsrOrgNode[]): AsrOrgNode[] {
  const unique = new Map<string, AsrOrgNode>();

  nodes.forEach((node, index) => {
    const id = (node.id || "").trim();
    const label = (node.label || "").trim();
    const recordKey = (node.recordKey || node.label || "").trim();

    if (!id || !label) return;

    unique.set(id, {
      id,
      label,
      recordKey: recordKey || label,
      parentId: node.parentId ? String(node.parentId).trim() : null,
      order: Number.isFinite(node.order) ? node.order : index + 1,
      enabled: node.enabled !== false,
    });
  });

  const result = Array.from(unique.values());
  const idSet = new Set(result.map((n) => n.id));

  return result.map((node) => ({
    ...node,
    parentId: node.parentId && idSet.has(node.parentId) ? node.parentId : node.parentId === null ? null : null,
  }));
}

export async function setAsrOrgNodes(nodes: AsrOrgNode[]): Promise<void> {
  await set(ref(realtimeDatabase, ASR_ORG_LABELS_PATH), sanitize(nodes));
}

export async function ensureDefaultAsrOrgNodes(): Promise<void> {
  const orgRef = ref(realtimeDatabase, ASR_ORG_LABELS_PATH);
  const snapshot = await get(orgRef);
  if (!snapshot.exists()) {
    await set(orgRef, DEFAULT_ASR_ORG_NODES);
    return;
  }

  const value = snapshot.val();
  if (!Array.isArray(value) || value.length === 0) {
    await set(orgRef, DEFAULT_ASR_ORG_NODES);
  }
}

export function subscribeToAsrOrgNodes(callback: (nodes: AsrOrgNode[]) => void): () => void {
  const orgRef = ref(realtimeDatabase, ASR_ORG_LABELS_PATH);
  const unsubscribe = onValue(orgRef, (snapshot) => {
    const value = snapshot.val();
    if (Array.isArray(value)) {
      callback(sanitize(value));
      return;
    }
    callback([]);
  });

  return unsubscribe;
}
