// "use client";
// import React, { useState, useEffect } from "react";
// import { getToolCategories } from "@/lib/tools";
// import { getCheckInRecords } from "@/lib/db";
// import Swal from "sweetalert2";
// import type { ToolRecord } from "@/lib/tools";
// import { Search, Package, Users, ArrowLeft, CheckCircle, AlertTriangle, Shield, Wrench } from "lucide-react";
// import Link from "next/link";

// const names = ["Alice", "Bob", "Charlie", "Diana", "Eve", "Frank"];

// type Tool = {
//   id: string;
//   description: string;
//   size: string;
//   qty: number;
//   subCategory?: string;
// };

// export default function ToolStorePage() {
//   const [selectedName, setSelectedName] = useState("");
//   const [selectedTools, setSelectedTools] = useState<string[]>([]);
//   const [selectedCategory, setSelectedCategory] =
//     useState<string>("Tool Board 1");
//   const [selectedReturnTool, setSelectedReturnTool] = useState("");
//   const [activeTools, setActiveTools] = useState<string[]>([]);
//   const [showActiveTools, setShowActiveTools] = useState(false);

//   // Helper to get active tools for a user in the selected category
//   function getUserActiveTools(name: string, category: string): string[] {
//     const records =
//       typeof window !== "undefined"
//         ? window.localStorage.getItem("toolRecords")
//         : null;
//     if (!records) return [];
//     try {
//       const allRecords = JSON.parse(records);
//       // Filter for this user and only tools in the selected category
//       const categoryTools =
//         getToolCategories().find((c) => c.category === category)?.tools || [];
//       const validToolNames = categoryTools.map(
//         (t) => `${t.description} (${t.size})`
//       );
//       // Find tools currently checked out by this user (takenAt set, returnedAt not set)
//       return allRecords
//         .filter(
//           (r: ToolRecord) =>
//             r.name === name &&
//             r.takenAt &&
//             !r.returnedAt &&
//             validToolNames.includes(r.tool)
//         )
//         .map((r: ToolRecord) => r.tool);
//     } catch {
//       return [];
//     }
//   }

//   useEffect(() => {
//     setActiveTools(
//       selectedName ? getUserActiveTools(selectedName, selectedCategory) : []
//     );
//   }, [selectedName, selectedCategory]);

//   useEffect(() => {
//     if (selectedName) {
//       setShowActiveTools(false);
//       setActiveTools(getUserActiveTools(selectedName, selectedCategory)); // Ensure activeTools updates immediately
//       const timer = setTimeout(() => {
//         setShowActiveTools(true);
//       }, 1500); // Show after 1.5 seconds
//       return () => clearTimeout(timer);
//     } else {
//       setShowActiveTools(false);
//       setActiveTools([]); // Clear activeTools if no name selected
//     }
//   }, [selectedName, selectedCategory]);

//   function isCheckedIn(name: string) {
//     const records = getCheckInRecords();
//     const userRecords = records.filter((r) => r.name === name);
//     if (userRecords.length === 0) return false;
//     const last = userRecords[userRecords.length - 1];
//     return last.type === "checkin";
//   }

//   function handleTake() {
//     if (!selectedName)
//       return Swal.fire({
//         icon: "warning",
//         title: "No Name Selected",
//         text: "Select your name.",
//       });
//     if (!isCheckedIn(selectedName))
//       return Swal.fire({
//         icon: "warning",
//         title: "Not Checked In",
//         text: "You must check in first.",
//       });
//     if (selectedTools.length === 0)
//       return Swal.fire({
//         icon: "warning",
//         title: "No Tool Selected",
//         text: "Select at least one tool.",
//       });
//     const alreadyHave = selectedTools.filter((tool) =>
//       activeTools.includes(tool)
//     );
//     if (alreadyHave.length > 0)
//       return Swal.fire({
//         icon: "info",
//         title: "Already Taken",
//         text: `You already have: ${alreadyHave.join(", ")}`,
//       });

//     // Store taken tools in localStorage
//     const records =
//       typeof window !== "undefined"
//         ? window.localStorage.getItem("toolRecords")
//         : null;
//     let allRecords = [];
//     if (records) {
//       try {
//         allRecords = JSON.parse(records);
//       } catch {
//         allRecords = [];
//       }
//     }
//     const now = new Date().toISOString();
//     selectedTools.forEach((tool) => {
//       allRecords.push({
//         name: selectedName,
//         tool,
//         takenAt: now,
//         returnedAt: undefined,
//       });
//     });
//     window.localStorage.setItem("toolRecords", JSON.stringify(allRecords));

//     setActiveTools(getUserActiveTools(selectedName, selectedCategory));
//     setSelectedTools([]);
//     Swal.fire({
//       icon: "success",
//       title: "Tools Taken",
//       text: `Tools taken: ${selectedTools.join(", ")}`,
//       showClass: { popup: "animate__animated animate__fadeInDown" },
//       hideClass: { popup: "animate__animated animate__fadeOutUp" },
//     });
//   }

//   function handleReturn(tool: string) {
//     if (!selectedName)
//       return Swal.fire({
//         icon: "warning",
//         title: "No Name Selected",
//         text: "Select your name.",
//       });
//     if (!isCheckedIn(selectedName)) {
//       Swal.fire({
//         icon: "warning",
//         title: "Not Checked In",
//         text: "You must check in before returning tools.",
//       });
//       return;
//     }
//     // Mark tool as returned in localStorage
//     const records =
//       typeof window !== "undefined"
//         ? window.localStorage.getItem("toolRecords")
//         : null;
//     let allRecords = [];
//     if (records) {
//       try {
//         allRecords = JSON.parse(records);
//       } catch {
//         allRecords = [];
//       }
//     }
//     const now = new Date().toISOString();
//     allRecords = allRecords.map((r: ToolRecord) =>
//       r.name === selectedName && r.tool === tool && r.takenAt && !r.returnedAt
//         ? { ...r, returnedAt: now }
//         : r
//     );
//     window.localStorage.setItem("toolRecords", JSON.stringify(allRecords));

//     setActiveTools(getUserActiveTools(selectedName, selectedCategory));
//     setSelectedReturnTool("");
//     Swal.fire({
//       icon: "success",
//       title: "Tool Returned",
//       text: `Tool '${tool}' returned.`,
//       showClass: { popup: "animate__animated animate__fadeInDown" },
//       hideClass: { popup: "animate__animated animate__fadeOutUp" },
//     });
//   }

//   function canCheckout(name: string): boolean {
//     // Prevent checkout if user has unreturned tools
//     const records =
//       typeof window !== "undefined"
//         ? window.localStorage.getItem("toolRecords")
//         : null;
//     if (!records) return true;
//     try {
//       const allRecords = JSON.parse(records);
//       const unreturned = allRecords.filter(
//         (r: ToolRecord) => r.name === name && r.takenAt && !r.returnedAt
//       );
//       return unreturned.length === 0;
//     } catch {
//       return true;
//     }
//   }

//   function handleCheckout() {
//     if (!selectedName)
//       return Swal.fire({
//         icon: "warning",
//         title: "No Name Selected",
//         text: "Select your name.",
//       });
//     if (!canCheckout(selectedName)) {
//       return Swal.fire({
//         icon: "error",
//         title: "Unreturned Tools",
//         text: "You must return all taken tools before checking out.",
//       });
//     }
//     // Proceed with checkout logic here
//     Swal.fire({
//       icon: "success",
//       title: "Checked Out",
//       text: "You have successfully checked out.",
//     });
//   }

//   // Tool display section for inventory
//   const selectedCategoryObj = getToolCategories().find(
//     (cat) => cat.category === selectedCategory
//   );
//   const tools = selectedCategoryObj?.tools || [];
//   const hasSubCategory = tools.some((tool) => tool.subCategory);

//   function ToolDropdown({
//     tools,
//     selectedTools,
//     setSelectedTools,
//   }: {
//     tools: Tool[];
//     selectedTools: string[];
//     setSelectedTools: (tools: string[]) => void;
//   }) {
//     const [open, setOpen] = useState(false);
//     const [search, setSearch] = useState("");

//     const filteredTools = tools.filter(
//       (tool) =>
//         !selectedTools.includes(`${tool.description} (${tool.size})`) &&
//         (search === "" ||
//           tool.description.toLowerCase().includes(search.toLowerCase()) ||
//           tool.id.toLowerCase().includes(search.toLowerCase()))
//     );

//     return (
//       <div className="relative w-full">
//         <button
//           type="button"
//           className="border-2 border-blue-300 rounded-xl px-5 py-3 text-lg w-full focus:ring-2 focus:ring-blue-400 appearance-none bg-white text-blue-900 font-semibold shadow-md transition-all mb-2"
//           onClick={() => setOpen((prev) => !prev)}
//         >
//           -- Add Tool --
//         </button>
//         {open && (
//           <div className="absolute z-10 w-full bg-white border border-blue-200 rounded-xl shadow-lg p-4 mt-2">
//             <input
//               type="text"
//               placeholder="Search tool..."
//               value={search}
//               onChange={(e) => setSearch(e.target.value)}
//               className="border-2 border-blue-300 rounded-xl px-5 py-2 text-lg w-full mb-3 focus:ring-2 focus:ring-blue-400 bg-white text-blue-900 font-semibold shadow-md"
//             />
//             <ul className="max-h-60 overflow-y-auto">
//               {filteredTools.length === 0 ? (
//                 <li className="text-black px-3 py-2">No tools found.</li>
//               ) : (
//                 filteredTools.map((tool) => (
//                   <li
//                     key={tool.id}
//                     className="cursor-pointer px-3 py-2 hover:bg-blue-100 rounded text-black"
//                     onClick={() => {
//                       const value = `${tool.description} (${tool.size})`;
//                       if (!selectedTools.includes(value)) {
//                         setSelectedTools([...selectedTools, value]);
//                       }
//                       setOpen(false);
//                       setSearch("");
//                     }}
//                   >
//                     {tool.description} {tool.size && `(${tool.size})`}
//                   </li>
//                 ))
//               )}
//             </ul>
//           </div>
//         )}
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
//       {/* Modern Navigation */}
//       <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-200 shadow-sm">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="flex justify-between items-center h-16">
//             <div className="flex items-center space-x-2">
//               <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
//                 <Shield className="w-5 h-5 text-white" />
//               </div>
//               <Link href="/" className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
//                 WorkFlow
//               </Link>
//             </div>

//             <div className="flex items-center space-x-1">
//               <Link
//                 href="/checkin"
//                 className="flex items-center gap-2 px-4 py-2 rounded-lg text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-all duration-200 font-medium"
//               >
//                 <span>🟦</span>
//                 Check-In
//               </Link>
//               <Link
//                 href="/toolstore"
//                 className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-50 text-green-600 font-semibold"
//               >
//                 <Wrench className="w-4 h-4" />
//                 Tools
//               </Link>
//               <Link
//                 href="/admin"
//                 className="flex items-center gap-2 px-4 py-2 rounded-lg text-gray-700 hover:bg-purple-50 hover:text-purple-600 transition-all duration-200 font-medium"
//               >
//                 <span>📊</span>
//                 Dashboard
//               </Link>
//             </div>
//           </div>
//         </div>
//       </nav>
//       {/* Main Content */}
//       <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//         <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
//           {/* Header */}
//           <div className="bg-gradient-to-r from-green-600 to-emerald-600 px-8 py-6">
//             <div className="flex items-center justify-center space-x-3">
//               <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
//                 <Package className="w-6 h-6 text-white" />
//               </div>
//               <div className="text-center">
//                 <h1 className="text-2xl font-bold text-white">
//                   Tool Management
//                 </h1>
//                 <p className="text-green-100 text-sm">
//                   Take and return tools during your work session
//                 </p>
//               </div>
//             </div>
//           </div>

//           {/* Form Content */}
//           <div className="p-8">
//             {!isCheckedIn(selectedName) && selectedName && (
//               <div className="flex items-center gap-3 p-4 bg-orange-50 border border-orange-200 rounded-lg mb-6">
//                 <AlertTriangle className="w-5 h-5 text-orange-500" />
//                 <div>
//                   <p className="text-orange-700 font-semibold">Check-in Required</p>
//                   <p className="text-orange-600 text-sm">You must check in before managing tools.</p>
//                 </div>
//               </div>
//             )}
//           <div className="mb-8">
//             <label
//               htmlFor="name-select"
//               className="block text-base font-semibold text-blue-700 mb-2"
//             >
//               Select user
//             </label>
//             <select
//               id="name-select"
//               className="border-2 border-blue-300 rounded-xl px-5 py-3 w-full text-lg focus:ring-2 focus:ring-blue-400 bg-white text-blue-900 font-semibold shadow-md transition-all"
//               value={selectedName}
//               onChange={(e) => setSelectedName(e.target.value)}
//             >
//               <option value="" className="text-gray-400">
//                 -- Select User --
//               </option>
//               {names.map((name) => (
//                 <option
//                   key={name}
//                   value={name}
//                   className="bg-blue-50 text-blue-900 font-bold"
//                 >
//                   {name}
//                 </option>
//               ))}
//             </select>
//           </div>
//           {/* Take tools section: flex row, button below */}
//           <div className="mb-8">
//             <label className="block text-base font-semibold text-blue-700 mb-2">
//               Take tools
//             </label>
//             <div className="flex flex-row gap-3 w-full">
//               <div className="flex flex-wrap gap-2 mb-2 flex-1">
//                 {selectedTools.length === 0 ? (
//                   <div className="w-full flex flex-col items-center justify-center py-6 animate-fade-in">
//                     <div className="w-20 h-20 bg-blue-100 border-2 border-blue-200 rounded-xl flex items-center justify-center text-blue-300 text-4xl mb-2 shadow-inner">
//                       🛠️
//                     </div>
//                     <div className="text-blue-400 text-base">
//                       No tools selected. Pick from the list below.
//                     </div>
//                   </div>
//                 ) : (
//                   selectedTools.map((tool) => (
//                     <span
//                       key={tool}
//                       className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-2 border border-blue-300 shadow-md animate-fade-in"
//                     >
//                       {tool}
//                       <button
//                         type="button"
//                         className="ml-1 text-blue-500 hover:text-blue-700 focus:outline-none font-bold text-lg"
//                         onClick={() =>
//                           setSelectedTools(
//                             selectedTools.filter((t) => t !== tool)
//                           )
//                         }
//                       >
//                         ×
//                       </button>
//                     </span>
//                   ))
//                 )}
//               </div>
//               <div className="flex flex-col gap-3 flex-1">
//                 <select
//                   className="border-2 border-blue-300 rounded-xl px-5 py-3 text-lg w-full focus:ring-2 focus:ring-blue-400 appearance-none bg-white text-blue-900 font-semibold shadow-md mb-2 transition-all"
//                   value={selectedCategory}
//                   onChange={(e) => setSelectedCategory(e.target.value)}
//                   title="Select tool board"
//                 >
//                   {getToolCategories().map((cat) => (
//                     <option
//                       key={cat.category}
//                       value={cat.category}
//                       className="font-bold"
//                     >
//                       {cat.category}
//                     </option>
//                   ))}
//                 </select>
//                 <div className="flex flex-col gap-3 flex-1">
//                   {/* Search bar above the tool select dropdown */}
//                   <ToolDropdown
//                     tools={tools}
//                     selectedTools={selectedTools}
//                     setSelectedTools={setSelectedTools}
//                   />
//                 </div>
//               </div>
//             </div>
//             <button
//               className="bg-gradient-to-r from-blue-500 via-green-400 to-blue-600 text-white px-6 py-3 rounded-xl hover:from-blue-600 hover:to-green-500 focus:ring-2 focus:ring-blue-400 transition-all font-bold shadow-lg flex items-center gap-2 text-lg hover:scale-105 animate-fade-in mt-4 w-full"
//               onClick={handleTake}
//             >
//               <span role="img" aria-label="Take">
//                 🛠️
//               </span>{" "}
//               Take Tool(s)
//             </button>
//           </div>
//           {/* Return tools section: below take tools, full width */}
//           <div className="mb-8">
//             <label className="block text-base font-semibold text-green-700 mb-2">
//               Return a tool
//             </label>
//             <div className="flex gap-3">
//               <select
//                 className="border-2 border-green-300 rounded-xl px-5 py-3 text-lg w-full focus:ring-2 focus:ring-green-400 bg-white text-green-900 font-semibold shadow-md transition-all"
//                 value={selectedReturnTool}
//                 onChange={(e) => setSelectedReturnTool(e.target.value)}
//                 title="Select a tool to return"
//               >
//                 <option value="" className="text-gray-400">
//                   -- Select Tool to Return --
//                 </option>
//                 {activeTools
//                   .filter((tool) =>
//                     getToolCategories()
//                       .find((cat) => cat.category === selectedCategory)
//                       ?.tools.some(
//                         (t) => `${t.description} (${t.size})` === tool
//                       )
//                   )
//                   .map((tool) => (
//                     <option
//                       key={tool}
//                       value={tool}
//                       className="bg-blue-50 text-blue-900 font-bold"
//                     >
//                       {tool}
//                     </option>
//                   ))}
//               </select>
//               <button
//                 className="bg-gradient-to-r from-green-500 via-blue-400 to-green-600 text-white px-6 py-3 rounded-xl hover:from-green-600 hover:to-blue-500 focus:ring-2 focus:ring-green-400 transition-all font-bold shadow-lg flex items-center gap-2 text-lg hover:scale-105 animate-fade-in"
//                 onClick={() => {
//                   if (!selectedReturnTool) {
//                     Swal.fire({
//                       icon: "warning",
//                       title: "No Tool Selected",
//                       text: "Select a tool to return",
//                     });
//                     return;
//                   }
//                   handleReturn(selectedReturnTool);
//                 }}
//               >
//                 <span role="img" aria-label="Return">
//                   🔄
//                 </span>{" "}
//                 Return Tool
//               </button>
//             </div>
//           </div>
//           <div className="w-full mb-8">
//             <h2 className="text-xl font-bold mb-3 text-blue-700">
//               Your Active Tools
//             </h2>
//             {showActiveTools ? (
//               activeTools.length === 0 ? (
//                 <div className="text-gray-400 text-base text-center py-4 animate-fade-in">
//                   No tools currently taken.
//                 </div>
//               ) : (
//                 <ul className="list-disc pl-6 space-y-2 animate-fade-in">
//                   {activeTools
//                     .filter((tool) =>
//                       getToolCategories()
//                         .find((cat) => cat.category === selectedCategory)
//                         ?.tools.some(
//                           (t) => `${t.description} (${t.size})` === tool
//                         )
//                     )
//                     .map((tool) => (
//                       <li key={tool} className="flex items-center gap-3">
//                         <span className="bg-blue-50 px-3 py-1 rounded-full text-blue-800 font-semibold shadow-sm">
//                           {tool}
//                         </span>
//                         <button
//                           className="text-sm text-green-700 underline hover:text-green-900 font-bold"
//                           onClick={() => handleReturn(tool)}
//                         >
//                           Return
//                         </button>
//                       </li>
//                     ))}
//                 </ul>
//               )
//             ) : (
//               <div className="text-gray-400 text-base text-center py-4 animate-fade-in">
//                 Loading tools...
//               </div>
//             )}
//           </div>
//           {/* Add the checkout button to the UI, below the return tools section */}
//           <div className="mb-8">
//             <button
//               className="bg-gradient-to-r from-gray-500 via-blue-400 to-green-600 text-white px-6 py-3 rounded-xl hover:from-gray-600 hover:to-blue-500 focus:ring-2 focus:ring-gray-400 transition-all font-bold shadow-lg flex items-center gap-2 text-lg hover:scale-105 animate-fade-in w-full"
//               onClick={handleCheckout}
//             >
//               <span role="img" aria-label="Checkout">🚪</span> Checkout
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }
