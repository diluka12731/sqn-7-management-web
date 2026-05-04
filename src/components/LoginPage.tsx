"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import Swal from "sweetalert2";
import { Lock, User } from "lucide-react";
import { getPersonnelByName } from "@/lib/firebase-personnel";
import { trySetSession, isAnotherUserLoggedIn } from "@/lib/session";

interface LoginPageProps {
  page: "checkin" | "toolstore";
  onLoginSuccess: () => void;
}

export default function LoginPage({ page, onLoginSuccess }: LoginPageProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [anotherUserLoggedIn, setAnotherUserLoggedIn] = useState(false);

  useEffect(() => {
    // Check if another user is logged in on a different page
    if (isAnotherUserLoggedIn(page)) {
      setAnotherUserLoggedIn(true);
    }
  }, [page]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    if (!username.trim() || !password.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Missing Information",
        text: "Please enter both username and password.",
      });
      setLoading(false);
      return;
    }

    // Verify username and svcNo from Firebase
    const personnel = await getPersonnelByName(username.trim());
    if (!personnel || personnel.svcNo !== password.trim()) {
      Swal.fire({
        icon: "error",
        title: "Login Failed",
        text: "Invalid username or password. Please try again.",
        confirmButtonColor: "#dc2626",
      });
      setUsername("");
      setPassword("");
      setLoading(false);
      return;
    }

    // Try to create session now that credentials are verified
    const tryResult = trySetSession(personnel.name, personnel.svcNo, page);
    if (!tryResult.success) {
      Swal.fire({
        icon: "error",
        title: "Access Denied",
        text: tryResult.message || "Cannot login",
        confirmButtonColor: "#dc2626",
      });
      setLoading(false);
      return;
    }

    // Login successful (session already created via trySetSession)
    Swal.fire({
      icon: "success",
      title: "Login Successful",
      text: `Welcome, ${personnel.name}!`,
      confirmButtonColor: "#2563eb",
    }).then(() => {
      onLoginSuccess();
    });
  }

  return (
    <div className="min-h-screen page-logo-bg flex items-center justify-center">
      <div className="page-content flex items-center justify-center">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-lg shadow-xl p-8">
            {/* Logo */}
            <div className="flex justify-center mb-6">
              <Image
                src="/logo.jpeg"
                alt="Logo"
                width={80}
                height={80}
                className="rounded-lg object-cover"
              />
            </div>

            {/* Title */}
            <h1 className="text-2xl font-bold text-center text-gray-900 mb-2">
              {page === "checkin" ? "Check-In" : "Tool Store"}
            </h1>
            <p className="text-center text-gray-600 mb-8">
              Login with your details
            </p>

            {/* Error Message */}
            {anotherUserLoggedIn && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-700 text-sm font-semibold">
                  ⚠️ Another user is logged in on a different page.
                </p>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleLogin} className="space-y-4">
              {/* Username Field */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Username (Full Name)
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Enter your full name"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Password (Service Number)
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="password"
                    placeholder="Enter your service number"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-2 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed mt-6"
              >
                {loading ? "Logging in..." : "Login"}
              </button>
            </form>

            {/* Help Text */}
            <p className="text-center text-gray-500 text-xs mt-6">
              Use your full name as username and service number as password
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
