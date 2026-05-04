"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  DEFAULT_DUTY_TYPES,
  ensureDefaultDutyTypes,
  setDutyTypes,
  subscribeToDutyTypes,
} from "@/lib/firebase-duty-types";

function normalizeDuty(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

export default function ManageDutyTypesPage() {
  const [duties, setDuties] = useState<string[]>(DEFAULT_DUTY_TYPES);
  const [newDuty, setNewDuty] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingValue, setEditingValue] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const unsubscribe = subscribeToDutyTypes((nextDuties) => {
      setDuties(nextDuties.length > 0 ? nextDuties : DEFAULT_DUTY_TYPES);
    });

    ensureDefaultDutyTypes().catch(() => {
      setMessage("Failed to load duties from backend.");
    });

    return unsubscribe;
  }, []);

  const persistDuties = async (nextDuties: string[]) => {
    const cleaned = nextDuties
      .map((duty) => normalizeDuty(duty))
      .filter((duty) => duty.length > 0);

    const deduped = Array.from(new Set(cleaned.map((duty) => duty.toLowerCase())))
      .map((lowerDuty) => cleaned.find((duty) => duty.toLowerCase() === lowerDuty) as string);

    await setDutyTypes(deduped);
  };

  const handleAdd = async () => {
    const value = normalizeDuty(newDuty);
    if (!value) {
      setMessage("Please enter a duty name.");
      return;
    }

    if (duties.some((duty) => duty.toLowerCase() === value.toLowerCase())) {
      setMessage("That duty already exists.");
      return;
    }

    try {
      await persistDuties([...duties, value]);
      setNewDuty("");
      setMessage("Duty added.");
    } catch {
      setMessage("Failed to add duty.");
    }
  };

  const startEdit = (index: number) => {
    setEditingIndex(index);
    setEditingValue(duties[index]);
    setMessage("");
  };

  const cancelEdit = () => {
    setEditingIndex(null);
    setEditingValue("");
  };

  const saveEdit = async () => {
    if (editingIndex === null) return;

    const value = normalizeDuty(editingValue);
    if (!value) {
      setMessage("Duty name cannot be empty.");
      return;
    }

    const duplicate = duties.some(
      (duty, index) => index !== editingIndex && duty.toLowerCase() === value.toLowerCase()
    );
    if (duplicate) {
      setMessage("That duty already exists.");
      return;
    }

    const updated = [...duties];
    updated[editingIndex] = value;

    try {
      await persistDuties(updated);
      cancelEdit();
      setMessage("Duty updated.");
    } catch {
      setMessage("Failed to update duty.");
    }
  };

  const handleDelete = async (index: number) => {
    const next = duties.filter((_, dutyIndex) => dutyIndex !== index);
    if (next.length === 0) {
      setMessage("At least one duty is required.");
      return;
    }

    try {
      await persistDuties(next);
      if (editingIndex === index) {
        cancelEdit();
      }
      setMessage("Duty deleted.");
    } catch {
      setMessage("Failed to delete duty.");
    }
  };

  const restoreDefaults = async () => {
    try {
      await setDutyTypes(DEFAULT_DUTY_TYPES);
      cancelEdit();
      setMessage("Default duties restored.");
    } catch {
      setMessage("Failed to restore default duties.");
    }
  };

  return (
    <div className="min-h-screen page-logo-bg">
      <div className="page-content px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl rounded-2xl border border-blue-200 bg-white p-6 shadow-xl sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Manage Duty Types</h1>
              <p className="text-sm text-gray-600">
                Add, edit, and remove duty options for Production Control in realtime.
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
            <label className="mb-2 block text-sm font-semibold text-gray-700">Add New Duty</label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={newDuty}
                onChange={(event) => setNewDuty(event.target.value)}
                placeholder="Enter duty name"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={handleAdd}
                className="rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white hover:bg-blue-700"
              >
                Add Duty
              </button>
            </div>
          </div>

          {message && (
            <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm text-blue-800">
              {message}
            </div>
          )}

          <div className="space-y-3">
            {duties.map((duty, index) => (
              <div
                key={`${duty}-${index}`}
                className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                {editingIndex === index ? (
                  <input
                    type="text"
                    value={editingValue}
                    onChange={(event) => setEditingValue(event.target.value)}
                    title="Edit duty name"
                    placeholder="Edit duty name"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                ) : (
                  <span className="font-medium text-gray-900">{duty}</span>
                )}

                <div className="flex gap-2">
                  {editingIndex === index ? (
                    <>
                      <button
                        type="button"
                        onClick={saveEdit}
                        className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={cancelEdit}
                        className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => startEdit(index)}
                        className="rounded-lg border border-blue-300 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(index)}
                        className="rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </>
                  )}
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
