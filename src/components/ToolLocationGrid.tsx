"use client";
import React from "react";
import Image from "next/image";

interface LocationStats {
  location: string;
  issued: number;
  returned: number;
  total: number;
}

interface ToolLocationGridProps {
  toolRecords: Array<{
    name: string;
    tool: string;
    location?: string;
    takenAt?: string;
    returnedAt?: string;
    category?: string;
  }>;
}

export function ToolLocationGrid({ toolRecords }: ToolLocationGridProps) {
  // Calculate stats by location
  const locationStats: Record<string, LocationStats> = {};

  toolRecords.forEach((record) => {
    // Skip records without location
    if (!record.location || record.location.trim() === "") {
      return;
    }
    
    const location = record.location;
    
    if (!locationStats[location]) {
      locationStats[location] = {
        location,
        issued: 0,
        returned: 0,
        total: 0,
      };
    }

    locationStats[location].total++;

    if (record.returnedAt) {
      locationStats[location].returned++;
    } else {
      locationStats[location].issued++;
    }
  });

  const locations = Object.values(locationStats).sort((a, b) =>
    a.location.localeCompare(b.location)
  );

  if (locations.length === 0) {
    return null;
  }

  // Map location names to images
  const getHelicopterImage = (location: string) => {
    if (location.toLowerCase().includes("sht")) {
      return { src: "/SHT.jpeg", alt: "SHT - Bell 206" };
    }
    if (location.toLowerCase().includes("line team hut")) {
      return { src: "/Line-team-hut.jpeg", alt: "Line Team Hut" };
    }
    if (location.toLowerCase() === "other") {
      return { src: "/others.jpeg", alt: "Other" };
    }
    return { src: "/SUH.jpeg", alt: "Bell 212" };
  };

  return (
    <div className="mb-8">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Tool Distribution by Location</h3>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {locations.map((stat) => {
          const helicopter = getHelicopterImage(stat.location);
          return (
            <div
              key={stat.location}
              className="bg-white rounded-xl shadow-lg border border-gray-200 p-4 hover:shadow-xl transition-shadow"
            >
              {/* Helicopter Image */}
              <div className="relative w-full h-24 mb-3 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg flex items-center justify-center">
                <div className="relative w-full h-full flex items-center justify-center p-2">
                  <Image
                    src={helicopter.src}
                    alt={helicopter.alt}
                    width={100}
                    height={80}
                    className="object-contain"
                    onError={(e) => {
                      // Fallback if image doesn't exist
                      e.currentTarget.style.display = "none";
                    }}
                  />
                </div>
              </div>

              {/* Location Name */}
              <h4 className="text-center font-bold text-gray-900 mb-3 text-sm line-clamp-2">
                {stat.location}
              </h4>

              {/* Stats */}
              <div className="space-y-2">
                <div className="flex justify-between items-center p-2 bg-green-50 rounded-lg border border-green-200">
                  <span className="text-xs font-medium text-green-700">Issued</span>
                  <span className="text-lg font-bold text-green-700">{stat.issued}</span>
                </div>
                <div className="flex justify-between items-center p-2 bg-blue-50 rounded-lg border border-blue-200">
                  <span className="text-xs font-medium text-blue-700">Returned</span>
                  <span className="text-lg font-bold text-blue-700">{stat.returned}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
