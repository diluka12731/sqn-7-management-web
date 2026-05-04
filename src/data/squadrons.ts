export interface Squadron {
  id: string;
  name: string;
  description: string;
  icon: string;
  href: string;
  bgColor: string;
}

export const squadrons: Squadron[] = [
  {
    id: "1",
    name: "No. 1 Flying Training Wing",
    description: "Responsible for the training and development of qualified aviation personnel to meet the requirements of the SLAF.",
    icon: "✈️",
    href: "/dashboard?module=1",
    bgColor: "bg-blue-50"
  },
  {
    id: "2",
    name: "No. 2 Heavy Transport Sqn",
    description: "Handles large-scale logistics and strategic airlift operations using heavy transport aircraft.",
    icon: "✈️",
    href: "/dashboard?module=2",
    bgColor: "bg-blue-100"
  },
  {
    id: "3",
    name: "No. 3 Maritime Sqn",
    description: "Conducts maritime patrol, surveillance, and search & rescue operations over sea.",
    icon: "🚁",
    href: "/dashboard?module=3",
    bgColor: "bg-teal-50"
  },
  {
    id: "4",
    name: "No. 4 VVIP/VIP Helicopter Sqn",
    description: "Provides dedicated helicopter transport services for VVIP and VIP state officials and dignitaries.",
    icon: "🚁",
    href: "/dashboard?module=4",
    bgColor: "bg-purple-50"
  },
  {
    id: "5",
    name: "No. 5 Jet Sqn",
    description: "Operates jet aircraft for high-speed transport, reconnaissance, and support operations.",
    icon: "✈️",
    href: "/dashboard?module=5",
    bgColor: "bg-pink-50"
  },
  {
    id: "6",
    name: "No. 6 Helicopter Sqn",
    description: "Provides general helicopter support including troop transport, utility, and liaison operations.",
    icon: "🚁",
    href: "/dashboard?module=6",
    bgColor: "bg-green-50"
  },
  {
    id: "7",
    name: "No. 7 Helicopter Sqn",
    description: "Specializes in medium-lift helicopter operations including tactical support and special operations.",
    icon: "🚁",
    href: "/dashboard?module=7",
    bgColor: "bg-cyan-50"
  },
  {
    id: "8",
    name: "No. 8 Light Transport Sqn",
    description: "Manages light aircraft operations for short-range transport, courier duties, and liaison missions.",
    icon: "✈️",
    href: "/dashboard?module=8",
    bgColor: "bg-yellow-50"
  },
  {
    id: "9",
    name: "No. 9 Attack Helicopter Sqn",
    description: "Operates armed attack helicopters for ground support, anti-armour, and offensive air operations.",
    icon: "🚁",
    href: "/dashboard?module=9",
    bgColor: "bg-orange-50"
  },
  {
    id: "10",
    name: "No. 10 Fighter Jet Sqn",
    description: "Maintains air superiority through advanced fighter jet operations, interception, and air defense.",
    icon: "✈️",
    href: "/dashboard?module=10",
    bgColor: "bg-rose-50"
  },
];
