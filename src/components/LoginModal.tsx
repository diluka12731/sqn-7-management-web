import React, { useState } from "react";
import Image from "next/image";
import Swal from "sweetalert2";
import { Lock, User, X } from "lucide-react";
import { getPersonnelByName } from "@/lib/firebase-personnel";
import { trySetSession } from "@/lib/session";
import { trySetPageSession, clearPageSession } from "@/lib/firebase-session";
import { useRouter } from "next/navigation";

interface LoginModalProps {
  page: "checkin" | "toolstore" | "admin" | "duty-desk" | "crew-chief" | "production-control" | "training" | "duty-engineer" | "command-dashboard" | "hwo-dashboard";
  onLoginSuccess: () => void;
}

export default function LoginModal({ page, onLoginSuccess }: LoginModalProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  function handleClose() {
    router.push("/");
  }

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

    // Try to set session for this page
    const pageSessionResult = await trySetPageSession(
      personnel.name,
      personnel.svcNo,
      page
    );

    if (!pageSessionResult.success) {
      Swal.fire({
        icon: "warning",
        title: "Page Already In Use",
        text: pageSessionResult.message || "Someone else is already logged into this page.",
        confirmButtonColor: "#dc2626",
      });
      setLoading(false);
      return;
    }

    // Set local session for tracking
    const tryResult = trySetSession(personnel.name, personnel.svcNo, page);
    if (!tryResult.success) {
      console.warn("Local session warning:", tryResult.message);
    }

    // For admin page, check authorization before showing success message
    if (page === "admin") {
      // Only HGD CHATHUMAL (12731) and DMCD DISSANAYKE (03398) are authorized for Maintenance Manager
      const authorizedUsers = [
        { svcNo: "12731", name: "HGD CHATHUMAL" },
        { svcNo: "03398", name: "DMCD DISSANAYKE" }
      ];
      const normalizedSvcNo = String(personnel.svcNo).trim().padStart(5, "0");
      const isAuthorized = authorizedUsers.some(
        user => String(user.svcNo).padStart(5, "0") === normalizedSvcNo
      );
      
      if (!isAuthorized) {
        // Unauthorized - clear sessions and show error
        await clearPageSession("admin");
        if (tryResult.success) {
          // Clear local session if it was set
          const { clearSessionBySvcNo } = await import("@/lib/session");
          clearSessionBySvcNo(personnel.svcNo);
        }
        Swal.fire({
          icon: "error",
          title: "Access Denied",
          text: "You do not have permission to access the Maintenance Manager Dashboard.",
          confirmButtonColor: "#dc2626",
        });
        setLoading(false);
        return;
      }
    }

    // For duty-engineer page, check authorization before showing success message
    if (page === "duty-engineer") {
      const authorizedSvcNos = ["12731", "12559", "04052"];
      // Normalize svcNo: convert to string and pad with zeros if needed
      const normalizedSvcNo = String(personnel.svcNo).trim().padStart(5, "0");
      if (!authorizedSvcNos.includes(normalizedSvcNo)) {
        // Unauthorized - clear sessions and show error
        await clearPageSession("duty-engineer");
        if (tryResult.success) {
          // Clear local session if it was set
          const { clearSessionBySvcNo } = await import("@/lib/session");
          clearSessionBySvcNo(personnel.svcNo);
        }
        Swal.fire({
          icon: "error",
          title: "Access Denied",
          text: "You do not have permission to access the Duty Engineer Dashboard.",
          confirmButtonColor: "#dc2626",
        });
        setLoading(false);
        return;
      }
    }

    // For training page, check authorization before showing success message
    if (page === "training") {
      // Only users 12731 and 41689 are authorized for Training page
      const authorizedUsers = [
        { svcNo: "12731" },
        { svcNo: "41689" }
      ];
      const normalizedSvcNo = String(personnel.svcNo).trim().padStart(5, "0");
      const isAuthorized = authorizedUsers.some(
        user => String(user.svcNo).padStart(5, "0") === normalizedSvcNo
      );
      
      if (!isAuthorized) {
        // Unauthorized - clear sessions and show error
        await clearPageSession("training");
        if (tryResult.success) {
          // Clear local session if it was set
          const { clearSessionBySvcNo } = await import("@/lib/session");
          clearSessionBySvcNo(personnel.svcNo);
        }
        Swal.fire({
          icon: "error",
          title: "Access Denied",
          text: "You do not have permission to access the Training page.",
          confirmButtonColor: "#dc2626",
        });
        setLoading(false);
        return;
      }
    }

    // For production-control page, check authorization before showing success message
    if (page === "production-control") {
      // Only users 12731, 04052, 43298, and 29404 are authorized for Production Control
      const authorizedUsers = [
        { svcNo: "12731" },
        { svcNo: "04052" },
        { svcNo: "43298" },
        { svcNo: "29404" }
      ];
      const normalizedSvcNo = String(personnel.svcNo).trim().padStart(5, "0");
      const isAuthorized = authorizedUsers.some(
        user => String(user.svcNo).padStart(5, "0") === normalizedSvcNo
      );
      
      if (!isAuthorized) {
        // Unauthorized - clear sessions and show error
        await clearPageSession("production-control");
        if (tryResult.success) {
          // Clear local session if it was set
          const { clearSessionBySvcNo } = await import("@/lib/session");
          clearSessionBySvcNo(personnel.svcNo);
        }
        Swal.fire({
          icon: "error",
          title: "Access Denied",
          text: "You do not have permission to access the Production Control page.",
          confirmButtonColor: "#dc2626",
        });
        setLoading(false);
        return;
      }
    }

    // For command-dashboard page, check authorization before showing success message
    if (page === "command-dashboard") {
      // Only users 12731, 03398 and 02523 are authorized for Command Dashboard
      const normalizedSvcNo = String(personnel.svcNo).trim().padStart(5, "0");
      const authorizedUsers = [
        { svcNo: "12731" },
        { svcNo: "03398" },
        { svcNo: "02523" }
      ];
      
      const isAuthorized = authorizedUsers.some(
        user => String(user.svcNo).padStart(5, "0") === normalizedSvcNo
      );
      
      if (!isAuthorized) {
        // Unauthorized - clear sessions and show error
        await clearPageSession("command-dashboard");
        if (tryResult.success) {
          // Clear local session if it was set
          const { clearSessionBySvcNo } = await import("@/lib/session");
          clearSessionBySvcNo(personnel.svcNo);
        }
        Swal.fire({
          icon: "error",
          title: "Access Denied",
          text: "You do not have permission to access the Command Dashboard.",
          confirmButtonColor: "#dc2626",
        });
        setLoading(false);
        return;
      }
    }

    // Login successful
    Swal.fire({
      icon: "success",
      title: "Login Successful",
      text: `Welcome, ${personnel.name}!`,
      confirmButtonColor: "#2563eb",
      timer: 1500,
      showConfirmButton: false,
    }).then(() => {
      onLoginSuccess();
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-md mx-4 animate-slideUp">
        <div className="bg-white rounded-2xl shadow-2xl p-8 border border-gray-100">
          {/* Close Button */}
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors p-1 hover:bg-gray-100 rounded-full"
            aria-label="Close login modal"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Logo with glow effect */}
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-blue-500/20 blur-xl rounded-full"></div>
              <Image
                src="/logo.jpeg"
                alt="Logo"
                width={80}
                height={80}
                className="rounded-xl object-cover relative z-10 shadow-lg"
                priority={true}
              />
            </div>
          </div>

          {/* Title with gradient */}
          <h1 className="text-3xl font-bold text-center bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
            {page === "admin"
              ? "Maintenance Manager"
              : page === "checkin"
              ? "Check-In"
              : page === "duty-desk"
              ? "Duty JNCO Desk"
              : page === "crew-chief"
              ? "Crew Chief Control"
              : page === "production-control"
              ? "Production Control"
              : page === "training"
              ? "Training"
              : page === "duty-engineer"
              ? "Duty Engineer"
              : page === "command-dashboard"
              ? "Command Dashboard"
              : page === "hwo-dashboard"
              ? "HWO Dashboard"
              : "Tool Store"}
          </h1>
          <p className="text-center text-gray-500 mb-8 text-sm">
            Enter your credentials to continue
          </p>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-5">
            {/* Username Field */}
            <div className="group">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Username
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 transition-all"
                  disabled={loading}
                  autoFocus
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="group">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                <input
                  type="password"
                  placeholder="Enter your service number"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 transition-all"
                  disabled={loading}
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed mt-6 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg
                    className="animate-spin h-5 w-5"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Logging in...
                </span>
              ) : (
                "Login"
              )}
            </button>
          </form>

          {/* Help Text */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-center text-gray-500 text-xs">
              🔒 Use your full name as username and service number as password
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
