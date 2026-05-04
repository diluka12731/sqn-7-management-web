"use client";
import { useEffect, useState } from "react";
import { clearAllPageSessions } from "@/lib/firebase-session";
import Link from "next/link";

export default function ClearSessionsPage() {
  const [clearing, setClearing] = useState(false);
  const [cleared, setCleared] = useState(false);

  const handleClear = async () => {
    setClearing(true);
    try {
      await clearAllPageSessions();
      setCleared(true);
    } catch (error) {
      console.error("❌ Error clearing sessions:", error);
    } finally {
      setClearing(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full">
        <h1 className="text-2xl font-bold mb-4 text-gray-900">
          Clear All Sessions
        </h1>
        <p className="text-gray-600 mb-6">
          This will clear all logged-in users from CheckIn, ToolStore, and Admin
          pages. Use this to reset stuck sessions.
        </p>
        
        {cleared ? (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
            ✅ All sessions cleared successfully!
          </div>
        ) : (
          <button
            onClick={handleClear}
            disabled={clearing}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-4 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {clearing ? "Clearing..." : "Clear All Sessions"}
          </button>
        )}
        
        <Link
          href="/"
          className="block text-center mt-4 text-blue-600 hover:text-blue-800"
        >
          ← Back to Home
        </Link>
      </div>
    </div>
  );
}
