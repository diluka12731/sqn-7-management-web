"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { UserCheck, Wrench, Settings, Gauge, ClipboardList, HardHat, Laptop, GraduationCap } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import NavigationTabs from "@/components/NavigationTabs";
import Image from "next/image";
import { squadrons } from "@/data/squadrons";

const navLinks = [
  { label: "POLICY", href: "/policy" },
  { label: "ABOUT US", href: "/about" },
];

function DashboardContent() {
  const searchParams = useSearchParams();
  const moduleId = searchParams.get("module");
  const selectedSquadron = moduleId ? squadrons.find(s => s.id === moduleId) : null;
  const titleText = selectedSquadron ? selectedSquadron.name.toUpperCase() : "WELCOME TO THE NO 07 HELICOPTER SQUADRON SLAF BASE HINGURAKGODA";
  return (
    <div className="min-h-screen bg-black flex flex-col">
      {/* Header Section */}
      <PageHeader variant="default">
        <span className="text-5xl md:text-6xl lg:text-7xl">A</span>ttendance &{" "}
        <span className="text-5xl md:text-6xl lg:text-7xl">T</span>ool{" "}
        <span className="text-5xl md:text-6xl lg:text-5xl">M</span>anagement
      </PageHeader>

      {/* Navigation */}
      <NavigationTabs links={navLinks} variant="minimal" />

      {/* Hero Section with Helicopter Background */}
      <div className="relative flex-1 flex flex-col">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <Image
            src="/helicopter-bg.jpeg"
            alt="Helicopter Background"
            fill
            className="object-cover opacity-80"
            priority={false}
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60"></div>
        </div>

        {/* Welcome Text */}
        <div className="relative z-10 flex-1 flex items-end justify-center pb-5">
          <h2 className="text-2xl md:text-3xl font-bold text-white text-center px-4 tracking-wider">
            {titleText}
          </h2>
        </div>

        {/* Action Icons Section */}
        <div className="relative z-10 bg-black/40  border-t border-white">
          <div className="max-w-full mx-auto px-8">
            {/* Horizontal Scrollable Container */}
            <div className="flex overflow-x-auto gap-8 pb-4 scrollbar-hide snap-x snap-mandatory scroll-smooth">
              <style jsx>{`
                .scrollbar-hide::-webkit-scrollbar {
                  display: none;
                }
                .scrollbar-hide {
                  -ms-overflow-style: none;
                  scrollbar-width: none;
                }
              `}</style>
              
              {/* Check-in Tile */}
              <Link href="/checkin" className="group flex-shrink-0 snap-center">
                <div className="flex flex-col items-center text-center space-y-2 p-4 rounded-lg hover:bg-white/5 transition-all duration-300 w-40">
                  <div className="w-28 h-28 flex items-center justify-center">
                    <div className="relative">
                      <div className="w-20 h-24 bg-cyan-500 rounded-t-full flex items-center justify-center">
                        <UserCheck className="w-12 h-12 text-white" />
                      </div>
                      <div className="w-4 h-4 bg-cyan-500 rounded-full absolute bottom-0 left-1/2 -translate-x-1/2"></div>
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-cyan-400">Check in</h3>
                </div>
              </Link>

              {/* Production Control Tile */}
              <Link href="/production-control" className="group flex-shrink-0 snap-center">
                <div className="flex flex-col items-center text-center space-y-2 p-4 rounded-lg hover:bg-white/5 transition-all duration-300 w-40">
                  <div className="w-28 h-28 flex items-center justify-center">
                    <div className="relative w-20 h-20 bg-green-500 rounded-full flex items-center justify-center">
                      <Gauge className="w-12 h-12 text-white" strokeWidth={2} />
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-green-400">Production Control</h3>
                </div>
              </Link>

               {/* Tool Store Tile */}
              <Link href="/toolstore" className="group flex-shrink-0 snap-center">
                <div className="flex flex-col items-center text-center space-y-2 p-4 rounded-lg hover:bg-white/5 transition-all duration-300 w-40">
                  <div className="w-28 h-28 flex items-center justify-center">
                    <Wrench className="w-24 h-24 text-orange-400" strokeWidth={1.5} />
                  </div>
                  <h3 className="text-xl font-bold text-orange-400">Tool Store</h3>
                </div>
              </Link>

                      {/* Training Tile */}
              <Link href="/training" className="group flex-shrink-0 snap-center">
                <div className="flex flex-col items-center text-center space-y-2 p-4 rounded-lg hover:bg-white/5 transition-all duration-300 w-40">
                  <div className="w-28 h-28 flex items-center justify-center">
                    <GraduationCap className="w-24 h-24 text-teal-400" strokeWidth={1.5} />
                  </div>
                  <h3 className="text-xl font-bold text-teal-400">Training</h3>
                </div>
              </Link>

                       {/* Duty JNCO Desk Tile */}
              <Link href="/duty-desk" className="group flex-shrink-0 snap-center">
                <div className="flex flex-col items-center text-center space-y-2 p-4 rounded-lg hover:bg-white/5 transition-all duration-300 w-40">
                  <div className="w-28 h-28 flex items-center justify-center">
                    <div className="relative">
                      <div className="w-20 h-20 bg-yellow-500 rounded-lg flex items-center justify-center">
                        <ClipboardList className="w-12 h-12 text-white" strokeWidth={2} />
                      </div>
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-yellow-400">Duty JNCO Desk</h3>
                </div>
              </Link>

                {/* Crew Chief Control Tile */}
              <Link href="/crew-chief" className="group flex-shrink-0 snap-center">
                <div className="flex flex-col items-center text-center space-y-2 p-4 rounded-lg hover:bg-white/5 transition-all duration-300 w-40">
                  <div className="w-28 h-28 flex items-center justify-center">
                    <div className="relative w-20 h-20 bg-indigo-500 rounded-full flex items-center justify-center">
                      <HardHat className="w-12 h-12 text-white" strokeWidth={2} />
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-indigo-400">Crew Chief Control</h3>
                </div>
              </Link>

               {/* HWO Dashboard Tile */}
              <Link href="/hwo-dashboard" className="group flex-shrink-0 snap-center">
                <div className="flex flex-col items-center text-center space-y-2 p-4 rounded-lg hover:bg-white/5 transition-all duration-300 w-40">
                  <div className="w-28 h-28 flex items-center justify-center">
                    <div className="relative w-24 h-20 bg-gradient-to-br from-sky-500 to-cyan-600 rounded-lg flex flex-col items-center justify-center p-2">
                      <Settings className="w-14 h-14 text-white" />
                      <div className="absolute bottom-0 left-0 right-0 h-2 bg-purple-400"></div>
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-sky-400">HWO Dashboard</h3>
                </div>
              </Link>

                {/* Duty Engineer Dashboard Tile */}
              <Link href="/duty-engineer" className="group flex-shrink-0 snap-center">
                <div className="flex flex-col items-center text-center space-y-2 p-4 rounded-lg hover:bg-white/5 transition-all duration-300 w-40">
                  <div className="w-28 h-28 flex items-center justify-center">
                    <div className="relative w-24 h-20 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg flex items-center justify-center p-2">
                      <Laptop className="w-14 h-14 text-white" strokeWidth={2} />
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-orange-400">Duty Engineer</h3>
                </div>
              </Link>

              {/* Maintenance Manager Tile */}
              <Link href="/admin" className="group flex-shrink-0 snap-center">
                <div className="flex flex-col items-center text-center space-y-2 p-4 rounded-lg hover:bg-white/5 transition-all duration-300 w-40">
                  <div className="w-28 h-28 flex items-center justify-center">
                    <div className="relative w-24 h-20 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg flex flex-col items-center justify-center p-2">
                      <Settings className="w-14 h-14 text-white" />
                      <div className="absolute bottom-0 left-0 right-0 h-2 bg-cyan-400"></div>
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-purple-400">Maintenance Manager</h3>
                </div>
              </Link>

              {/* Command Dashboard Tile */}
              <Link href="/command-dashboard" className="group flex-shrink-0 snap-center">
                <div className="flex flex-col items-center text-center space-y-2 p-4 rounded-lg hover:bg-white/5 transition-all duration-300 w-40">
                  <div className="w-28 h-28 flex items-center justify-center">
                    <div className="relative w-24 h-20 bg-gradient-to-br from-amber-500 to-orange-600 rounded-lg flex flex-col items-center justify-center p-2">
                      <Settings className="w-14 h-14 text-white" />
                      <div className="absolute bottom-0 left-0 right-0 h-2 bg-emerald-400"></div>
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-amber-400">Command Dashboard</h3>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-black flex items-center justify-center"><div className="text-white">Loading...</div></div>}>
      <DashboardContent />
    </Suspense>
  );
}
