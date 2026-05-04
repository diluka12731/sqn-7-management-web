"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  type AsrOrgNode,
  DEFAULT_ASR_ORG_NODES,
  ensureDefaultAsrOrgNodes,
  setAsrOrgNodes,
  subscribeToAsrOrgNodes,
} from "@/lib/firebase-asr-org-labels";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function removeNodeAndDescendants(nodes: AsrOrgNode[], nodeId: string): AsrOrgNode[] {
  const toRemove = new Set<string>([nodeId]);
  let changed = true;

  while (changed) {
    changed = false;
    nodes.forEach((node) => {
      if (node.parentId && toRemove.has(node.parentId) && !toRemove.has(node.id)) {
        toRemove.add(node.id);
        changed = true;
      }
    });
  }

  return nodes.filter((node) => !toRemove.has(node.id));
}

export default function ManageDutyLabelsPage() {
  const [nodes, setNodes] = useState<AsrOrgNode[]>(DEFAULT_ASR_ORG_NODES);
  const [message, setMessage] = useState("");
  const [newLabel, setNewLabel] = useState("");
  const [newRecordKey, setNewRecordKey] = useState("");
  const [newParentId, setNewParentId] = useState("duty-engineer");

  const sortedNodes = useMemo(() => {
    return [...nodes].sort((a, b) => {
      if (a.parentId === b.parentId) return a.order - b.order;
      if (a.parentId === null) return -1;
      if (b.parentId === null) return 1;
      return String(a.parentId).localeCompare(String(b.parentId));
    });
  }, [nodes]);

  useEffect(() => {
    const unsubscribe = subscribeToAsrOrgNodes((nextNodes) => {
      setNodes(nextNodes.length > 0 ? nextNodes : DEFAULT_ASR_ORG_NODES);
    });

    ensureDefaultAsrOrgNodes().catch(() => {
      setMessage("Failed to load label config from backend.");
    });

    return unsubscribe;
  }, []);

  const persist = async (nextNodes: AsrOrgNode[], successMessage: string) => {
    await setAsrOrgNodes(nextNodes);
    setMessage(successMessage);
  };

  const handleAdd = async () => {
    const label = newLabel.trim().replace(/\s+/g, " ");
    const recordKey = (newRecordKey.trim().replace(/\s+/g, " ") || label);

    if (!label) {
      setMessage("Please enter a label name.");
      return;
    }

    if (!newParentId || !nodes.some((n) => n.id === newParentId)) {
      setMessage("Please select a valid parent label.");
      return;
    }

    const idBase = slugify(label) || `duty-${Date.now()}`;
    let id = idBase;
    let counter = 2;
    while (nodes.some((n) => n.id === id)) {
      id = `${idBase}-${counter}`;
      counter += 1;
    }

    const siblings = nodes.filter((n) => n.parentId === newParentId);
    const nextOrder = siblings.length > 0 ? Math.max(...siblings.map((n) => n.order)) + 1 : 1;

    const nextNode: AsrOrgNode = {
      id,
      label,
      recordKey,
      parentId: newParentId,
      order: nextOrder,
      enabled: true,
    };

    try {
      await persist([...nodes, nextNode], "Label added.");
      setNewLabel("");
      setNewRecordKey("");
    } catch {
      setMessage("Failed to add label.");
    }
  };

  const handleLabelChange = (id: string, value: string) => {
    setNodes((prev) => prev.map((node) => (node.id === id ? { ...node, label: value } : node)));
  };

  const handleRecordKeyChange = (id: string, value: string) => {
    setNodes((prev) => prev.map((node) => (node.id === id ? { ...node, recordKey: value } : node)));
  };

  const handleParentChange = (id: string, parentId: string) => {
    setNodes((prev) => prev.map((node) => (node.id === id ? { ...node, parentId } : node)));
  };

  const handleEnabledChange = (id: string, enabled: boolean) => {
    setNodes((prev) => prev.map((node) => (node.id === id ? { ...node, enabled } : node)));
  };

  const handleSaveNode = async (id: string) => {
    const node = nodes.find((n) => n.id === id);
    if (!node) return;

    const next = nodes.map((n) =>
      n.id === id
        ? {
            ...n,
            label: n.label.trim().replace(/\s+/g, " "),
            recordKey: (n.recordKey || n.label).trim().replace(/\s+/g, " "),
          }
        : n
    );

    if (!node.label.trim()) {
      setMessage("Label cannot be empty.");
      return;
    }

    try {
      await persist(next, "Label updated.");
    } catch {
      setMessage("Failed to update label.");
    }
  };

  const handleDelete = async (id: string) => {
    if (id === "duty-engineer") {
      setMessage("Root label cannot be deleted.");
      return;
    }

    const next = removeNodeAndDescendants(nodes, id);
    try {
      await persist(next, "Label removed.");
    } catch {
      setMessage("Failed to remove label.");
    }
  };

  const restoreDefaults = async () => {
    try {
      await setAsrOrgNodes(DEFAULT_ASR_ORG_NODES);
      setMessage("Default labels restored.");
    } catch {
      setMessage("Failed to restore defaults.");
    }
  };

  return (
    <div className="min-h-screen page-logo-bg">
      <div className="page-content px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl rounded-2xl border border-blue-200 bg-white p-6 shadow-xl sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Manage ASR Duty Labels</h1>
              <p className="text-sm text-gray-600">
                Add, edit, remove, or hide duty labels in the ASR org chart (realtime).
              </p>
            </div>
            <Link
              href="/production-control"
              className="rounded-lg border border-blue-300 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50"
            >
              Back to Production Control
            </Link>
          </div>

          <div className="mb-6 rounded-xl border border-gray-200 bg-gray-50 p-4">
            <p className="mb-3 text-sm font-semibold text-gray-700">Add New Label</p>
            <div className="grid gap-3 sm:grid-cols-3">
              <input
                type="text"
                value={newLabel}
                onChange={(event) => setNewLabel(event.target.value)}
                placeholder="Label text"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
              />
              <input
                type="text"
                value={newRecordKey}
                onChange={(event) => setNewRecordKey(event.target.value)}
                placeholder="Record key (optional)"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
              />
              <select
                value={newParentId}
                onChange={(event) => setNewParentId(event.target.value)}
                title="Select parent label"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
              >
                {nodes.map((node) => (
                  <option key={node.id} value={node.id}>
                    {node.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={handleAdd}
                className="rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white hover:bg-blue-700"
              >
                Add Label
              </button>
            </div>
          </div>

          {message && (
            <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm text-blue-800">
              {message}
            </div>
          )}

          <div className="space-y-3">
            {sortedNodes.map((node) => (
              <div key={node.id} className="rounded-xl border border-gray-200 bg-white p-4">
                <div className="grid gap-3 sm:grid-cols-4">
                  <input
                    type="text"
                    value={node.label}
                    onChange={(event) => handleLabelChange(node.id, event.target.value)}
                    title="Duty label"
                    placeholder="Duty label"
                    className="rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
                  />
                  <input
                    type="text"
                    value={node.recordKey}
                    onChange={(event) => handleRecordKeyChange(node.id, event.target.value)}
                    title="Record key"
                    placeholder="Record key"
                    className="rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
                  />
                  <select
                    value={node.parentId || ""}
                    onChange={(event) => handleParentChange(node.id, event.target.value || "")}
                    title="Select parent node"
                    className="rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
                    disabled={node.id === "duty-engineer"}
                  >
                    <option value="">No parent (root)</option>
                    {nodes
                      .filter((n) => n.id !== node.id)
                      .map((parentNode) => (
                        <option key={parentNode.id} value={parentNode.id}>
                          {parentNode.label}
                        </option>
                      ))}
                  </select>
                  <label className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700">
                    <input
                      type="checkbox"
                      checked={node.enabled}
                      onChange={(event) => handleEnabledChange(node.id, event.target.checked)}
                    />
                    Visible
                  </label>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-gray-500">ID: {node.id}</p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleSaveNode(node.id)}
                      className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(node.id)}
                      className="rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
                      disabled={node.id === "duty-engineer"}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={restoreDefaults}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100"
            >
              Restore Defaults
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
