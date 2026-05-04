"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Shield, Wrench, Users, Award } from "lucide-react";
import PageHeader from "@/components/PageHeader";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <PageHeader
        title="NO 07 HELICOPTER SQUADRON - ABOUT US"
        variant="compact"
      />

      {/* Back Button */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-blue-400 hover:text-blue-300 font-semibold transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Home
        </Link>
      </div>

      {/* Hero Banner */}
      <div className="relative w-full h-72 md:h-96 mt-4 overflow-hidden">
        <Image
          src="/about/about-1.jpeg"
          alt="No. 07 Helicopter Squadron"
          fill
          className="object-cover brightness-60"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-gray-900" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          <h2 className="text-3xl md:text-5xl font-bold tracking-widest text-white drop-shadow-lg">
            NO. 07 HELICOPTER SQUADRON
          </h2>
          <p className="mt-2 text-blue-300 text-lg md:text-xl font-semibold tracking-wider">
            SLAF BASE HINGURAKGODA
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">

        {/* Section 1 — Squadron Overview */}
        <div className="grid md:grid-cols-2 gap-10 items-center">
          <div className="space-y-5">
            <div className="flex items-center gap-3 mb-2">
              <Shield className="w-7 h-7 text-blue-400 flex-shrink-0" />
              <h3 className="text-2xl font-bold text-blue-300 tracking-wide">Squadron Overview</h3>
            </div>
            <p className="text-gray-300 leading-relaxed text-base">
              No. 07 Helicopter Squadron of the Sri Lanka Air Force, based at SLAF Base Hingurakgoda,
              plays a vital role in supporting national air operations through helicopter flying,
              maintenance, rescue missions, and operational training activities.
            </p>
            <p className="text-gray-300 leading-relaxed text-base">
              The squadron operates <span className="text-blue-400 font-semibold">Bell 212</span> and{" "}
              <span className="text-blue-400 font-semibold">Bell 206 Jet Ranger</span> helicopters,
              conducting a wide range of tasks including troop transport, aerial support, training
              flights, reconnaissance, and emergency response operations. The unit maintains a high
              level of operational readiness while ensuring safety, efficiency, and professional
              standards in all aviation activities.
            </p>
          </div>
          <div className="relative w-full h-64 md:h-80 rounded-2xl overflow-hidden shadow-2xl border border-gray-700">
            <Image
              src="/about/about-2.jpeg"
              alt="Helicopter Operations"
              fill
              className="object-cover"
            />
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { icon: Shield, label: "Operational Since", value: "1971", color: "text-blue-400" },
            { icon: Wrench, label: "Aircraft Types", value: "Bell 212 & 206", color: "text-orange-400" },
            { icon: Users, label: "Personnel", value: "Multi-Trade", color: "text-green-400" },
            { icon: Award, label: "Mission Types", value: "5+", color: "text-purple-400" },
          ].map(({ icon: Icon, label, value, color }) => (
            <div
              key={label}
              className="bg-gray-800 rounded-xl p-5 flex flex-col items-center text-center border border-gray-700 hover:border-gray-500 transition-colors"
            >
              <Icon className={`w-8 h-8 ${color} mb-2`} />
              <div className={`text-xl font-bold ${color}`}>{value}</div>
              <div className="text-gray-400 text-sm mt-1">{label}</div>
            </div>
          ))}
        </div>

        {/* Section 2 — Operations & Training */}
        <div className="grid md:grid-cols-2 gap-10 items-center">
          <div className="relative w-full h-64 md:h-80 rounded-2xl overflow-hidden shadow-2xl border border-gray-700 order-2 md:order-1">
            <Image
              src="/about/about-3.jpeg"
              alt="Search and Rescue"
              fill
              className="object-cover"
            />
          </div>
          <div className="space-y-5 order-1 md:order-2">
            <div className="flex items-center gap-3 mb-2">
              <Users className="w-7 h-7 text-green-400 flex-shrink-0" />
              <h3 className="text-2xl font-bold text-green-300 tracking-wide">Operations & Training</h3>
            </div>
            <p className="text-gray-300 leading-relaxed text-base">
              The squadron is actively involved in search and rescue missions, humanitarian assistance,
              and operational flying duties across the country. Significant emphasis is placed on
              technical training, daily maintenance activities, and skill development of aircrew and
              engineering personnel.
            </p>
            <p className="text-gray-300 leading-relaxed text-base">
              Training duties include aircraft handling, maintenance procedures, safety compliance,
              and operational preparedness to meet evolving mission requirements.
            </p>
          </div>
        </div>

        {/* Image Gallery */}
        <div>
          <h3 className="text-xl font-bold text-gray-300 mb-6 text-center tracking-widest uppercase border-b border-gray-700 pb-3">
            Squadron Gallery
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="relative w-full h-52 rounded-xl overflow-hidden shadow-xl border border-gray-700">
              <Image
                src="/about/about-4.jpeg"
                alt="Hangar Operations"
                fill
                className="object-cover hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="relative w-full h-52 rounded-xl overflow-hidden shadow-xl border border-gray-700">
              <Image
                src="/about/about-5.jpeg"
                alt="Maintenance Activities"
                fill
                className="object-cover hover:scale-105 transition-transform duration-500"
              />
            </div>
          </div>
        </div>

        {/* Section 3 — ATM System */}
        <div className="bg-gray-800 rounded-2xl p-8 border border-gray-700 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <Wrench className="w-7 h-7 text-orange-400 flex-shrink-0" />
            <h3 className="text-2xl font-bold text-orange-300 tracking-wide">
              Attendance & Tool Management System
            </h3>
          </div>
          <p className="text-gray-300 leading-relaxed text-base mb-4">
            To support these demanding activities, the{" "}
            <span className="text-orange-400 font-semibold">
              Attendance &amp; Tool Management (ATM) System
            </span>{" "}
            was introduced as a digital solution to improve accountability, efficiency, and real-time
            monitoring within hangar operations.
          </p>
          <p className="text-gray-300 leading-relaxed text-base mb-4">
            The system integrates technician attendance, tool issue and return tracking, production
            control, and management oversight into a centralized platform.
          </p>
          <p className="text-gray-300 leading-relaxed text-base">
            By transforming traditional manual processes into a structured digital workflow, the ATM
            system enhances operational transparency, reduces delays, and supports safe and effective
            helicopter operations within No. 07 Helicopter Squadron.
          </p>
        </div>

        {/* Footer */}
        <div className="text-center pt-4 border-t border-gray-800">
          <p className="text-sm text-gray-500">
            NO 07 Helicopter Squadron - SLAF Base Hingurakgoda &copy; {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </div>
  );
}
