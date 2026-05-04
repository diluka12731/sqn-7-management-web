"use client";

import { useEffect, useState } from "react";
import { getCheckInRecords, addCheckInRecord } from "@/lib/firebase-db";
import { initializeCheckInRealtimeListener } from "@/lib/realtimeSync";
import type { CheckInRecord } from "@/lib/firebase-db";

export default function TestPage() {
  const [records, setRecords] = useState<CheckInRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [firebaseStatus, setFirebaseStatus] = useState("Checking...");

  useEffect(() => {
    // Check Firebase connection
    try {
      initializeCheckInRealtimeListener();
      setFirebaseStatus("✅ Firebase Connected");
    } catch (error) {
      console.error("Firebase initialization error:", error);
      setFirebaseStatus("❌ Firebase Connection Failed");
    }
    
    loadRecords();
  }, []);

  const loadRecords = async () => {
    try {
      const data = await getCheckInRecords();
      setRecords(data);
    } catch (error) {
      console.error("✗ Error loading records:", error);
      setMessage(`Error loading records: ${error}`);
    }
  };

  const testCheckIn = async () => {
    setLoading(true);
    setMessage("");
    try {
      // First, let's verify Firebase is accessible
      const { realtimeDatabase } = await import("@/lib/firebase");
      
      const testRecord = {
        name: "Test User",
        date: new Date().toISOString().slice(0, 10),
        type: "checkin" as const,
        dutyNumber: "TEST123",
      };
      
      const success = await addCheckInRecord(testRecord);
      
      if (success) {
        setMessage("✓ Check-in successful! Check Firebase Console to verify data was saved.");
      } else {
        setMessage("✗ Check-in returned false - This might mean user is already checked in or there was an error");
      }

      // Reload records after a delay
      setTimeout(() => {
        loadRecords();
      }, 2000);
    } catch (error) {
      console.error("CRITICAL ERROR:", error);
      setMessage(`✗ Critical Error: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Firebase Connection Test</h1>

      <div className="mb-4 p-4 rounded border border-gray-300">
        <p className="font-semibold">Firebase Status: {firebaseStatus}</p>
      </div>

      <div className="space-y-4">
        <button
          onClick={loadRecords}
          disabled={loading}
          className="px-4 py-2 bg-blue-500 text-white rounded disabled:opacity-50"
        >
          Load Records
        </button>

        <button
          onClick={testCheckIn}
          disabled={loading}
          className="px-4 py-2 bg-green-500 text-white rounded disabled:opacity-50"
        >
          Test Check-In
        </button>

        {message && (
          <div
            className={`p-4 rounded ${
              message.includes("successful")
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            {message}
          </div>
        )}

        <div className="border rounded p-4">
          <h2 className="font-bold mb-2">Records ({records.length}):</h2>
          <pre className="bg-gray-100 p-2 rounded text-sm overflow-auto max-h-64">
            {JSON.stringify(records, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
}
