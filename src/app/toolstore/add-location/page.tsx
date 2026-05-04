"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  DEFAULT_TOOL_OUT_LOCATIONS,
  ensureDefaultToolstoreLocations,
  setToolstoreLocations,
  subscribeToToolstoreLocations,
} from "@/lib/firebase-tool-locations";

function normalizeLocation(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

export default function AddLocationPage() {
  const [locations, setLocations] = useState<string[]>(DEFAULT_TOOL_OUT_LOCATIONS);
  const [newLocation, setNewLocation] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingValue, setEditingValue] = useState("");
  const [message, setMessage] = useState<string>("");

  useEffect(() => {
    const unsubscribe = subscribeToToolstoreLocations((nextLocations: string[]) => {
      setLocations(nextLocations.length > 0 ? nextLocations : DEFAULT_TOOL_OUT_LOCATIONS);
    });

    ensureDefaultToolstoreLocations().catch(() => {
      setMessage("Failed to load locations from backend.");
    });

    return unsubscribe;
  }, []);

  const persistLocations = async (nextLocations: string[]) => {
    const cleaned = nextLocations
      .map((location) => normalizeLocation(location))
      .filter((location) => location.length > 0);

    const deduped = Array.from(new Set(cleaned));
    await setToolstoreLocations(deduped);
  };

  const handleAdd = async () => {
    const value = normalizeLocation(newLocation);

    if (!value) {
      setMessage("Please enter a location name.");
      return;
    }

    if (locations.some((location) => location.toLowerCase() === value.toLowerCase())) {
      setMessage("That location already exists.");
      return;
    }

    try {
      await persistLocations([...locations, value]);
      setNewLocation("");
      setMessage("Location added.");
    } catch {
      setMessage("Failed to add location.");
    }
  };

  const startEdit = (index: number) => {
    setEditingIndex(index);
    setEditingValue(locations[index]);
    setMessage("");
  };

  const cancelEdit = () => {
    setEditingIndex(null);
    setEditingValue("");
  };

  const saveEdit = async () => {
    if (editingIndex === null) return;

    const value = normalizeLocation(editingValue);

    if (!value) {
      setMessage("Location name cannot be empty.");
      return;
    }

    const duplicate = locations.some(
      (location, index) =>
        index !== editingIndex && location.toLowerCase() === value.toLowerCase()
    );

    if (duplicate) {
      setMessage("That location already exists.");
      return;
    }

    const updated = [...locations];
    updated[editingIndex] = value;
    try {
      await persistLocations(updated);
      cancelEdit();
      setMessage("Location updated.");
    } catch {
      setMessage("Failed to update location.");
    }
  };

  const handleDelete = async (index: number) => {
    const next = locations.filter((_, locationIndex) => locationIndex !== index);

    if (next.length === 0) {
      setMessage("At least one location is required.");
      return;
    }

    try {
      await persistLocations(next);
      if (editingIndex === index) {
        cancelEdit();
      }
      setMessage("Location deleted.");
    } catch {
      setMessage("Failed to delete location.");
    }
  };

  const restoreDefaults = async () => {
    try {
      await persistLocations(DEFAULT_TOOL_OUT_LOCATIONS);
      cancelEdit();
      setMessage("Default locations restored.");
    } catch {
      setMessage("Failed to restore default locations.");
    }
  };

  return (
    <div className="min-h-screen page-logo-bg">
      <div className="page-content px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl rounded-2xl border border-blue-200 bg-white p-6 shadow-xl sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Tool Out Locations (UAT)</h1>
              <p className="text-sm text-gray-600">
                Add, edit, and delete locations for Tool Store testing.
              </p>
            </div>
            <Link
              href="/toolstore"
              className="rounded-lg border border-blue-300 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50"
            >
              Back to Tool Store
            </Link>
          </div>

          <div className="mb-6 rounded-xl border border-gray-200 bg-gray-50 p-4">
            <label className="mb-2 block text-sm font-semibold text-gray-700">Add New Location</label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={newLocation}
                onChange={(event) => setNewLocation(event.target.value)}
                placeholder="Enter location name"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={handleAdd}
                className="rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white hover:bg-blue-700"
              >
                Add Location
              </button>
            </div>
          </div>

          {message && (
            <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm text-blue-800">
              {message}
            </div>
          )}

          <div className="space-y-3">
            {locations.map((location, index) => (
              <div
                key={`${location}-${index}`}
                className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                {editingIndex === index ? (
                  <input
                    type="text"
                    value={editingValue}
                    onChange={(event) => setEditingValue(event.target.value)}
                    title="Edit location name"
                    placeholder="Edit location name"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                ) : (
                  <span className="font-medium text-gray-900">{location}</span>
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
                        className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-600"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(index)}
                        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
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
