"use client";

import "./globals.css";
import { useEffect } from "react";
import { initializeCheckInRealtimeListener, initializeVisitorRealtimeListener, initializeDutyRosterRealtimeListener } from "@/lib/realtimeSync";

// Note: metadata export is not available in client components
// Consider using a separate server component if needed
// export const metadata: Metadata = {
//   title: "WorkFlow - Attendance & Tool Management",
//   description:
//     "Modern workforce management platform for tracking attendance and managing tools efficiently.",
// };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  useEffect(() => {
    // Initialize Firebase real-time listeners with staggered timing to avoid overwhelming Firebase
    // Start check-in listener immediately (critical)
    initializeCheckInRealtimeListener();
    
    // Stagger other listeners to reduce concurrent Firebase requests
    const visitorTimer = setTimeout(() => {
      initializeVisitorRealtimeListener();
    }, 100);
    
    const dutyTimer = setTimeout(() => {
      initializeDutyRosterRealtimeListener();
    }, 200);
    
    // Pre-warm personnel cache ONLY on login pages (deferred from startup)
    // This is now called on-demand when CheckInPage mounts, not here
    
    return () => {
      clearTimeout(visitorTimer);
      clearTimeout(dutyTimer);
    };
  }, []);

  return (
    <html lang="en">
      <body
        className="antialiased"
      >
        <div className="min-h-screen site-background">
          <div className="site-content">{children}</div>
        </div>
      </body>
    </html>
  );
}
