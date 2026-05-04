import React from "react";

export default function CalibrationToolTable() {
  return (
    <div className="bg-white rounded-2xl shadow-xl p-8">
      <h2 className="text-3xl font-bold text-center text-gray-900 mb-6 pb-4 border-b-2 border-gray-300">
        TOOL CALIBRATION MONITORING CHART
      </h2>
      
      {/* Scrollable Table Container */}
      <div className="overflow-x-auto shadow-md rounded-lg border border-gray-300">
        <table className="w-full border-collapse bg-white text-sm">
          <thead>
            <tr className="bg-gray-800 text-white">
              <th className="border border-gray-400 px-3 py-3 text-center font-bold whitespace-nowrap">S/No</th>
              <th className="border border-gray-400 px-4 py-3 text-center font-bold whitespace-nowrap">Description</th>
              <th className="border border-gray-400 px-4 py-3 text-center font-bold whitespace-nowrap">Part No</th>
              <th className="border border-gray-400 px-4 py-3 text-center font-bold whitespace-nowrap">Serial No</th>
              <th className="border border-gray-400 px-4 py-3 text-center font-bold whitespace-nowrap">Present Location</th>
              <th className="border border-gray-400 px-20 py-3 text-center font-bold" colSpan={12}>2026</th>
              <th className="border border-gray-400 px-6 py-3 text-center font-bold whitespace-nowrap">Remark</th>
            </tr>
            <tr className="bg-gray-700 text-white">
              <th className="border border-gray-400 px-3 py-2"></th>
              <th className="border border-gray-400 px-4 py-2"></th>
              <th className="border border-gray-400 px-4 py-2"></th>
              <th className="border border-gray-400 px-4 py-2"></th>
              <th className="border border-gray-400 px-4 py-2"></th>
              <th className="border border-gray-400 px-3 py-2 text-center font-semibold">JAN</th>
              <th className="border border-gray-400 px-3 py-2 text-center font-semibold">FEB</th>
              <th className="border border-gray-400 px-3 py-2 text-center font-semibold">MAR</th>
              <th className="border border-gray-400 px-3 py-2 text-center font-semibold">APR</th>
              <th className="border border-gray-400 px-3 py-2 text-center font-semibold">MAY</th>
              <th className="border border-gray-400 px-3 py-2 text-center font-semibold">JUN</th>
              <th className="border border-gray-400 px-3 py-2 text-center font-semibold">JUL</th>
              <th className="border border-gray-400 px-3 py-2 text-center font-semibold">AUG</th>
              <th className="border border-gray-400 px-3 py-2 text-center font-semibold">SEP</th>
              <th className="border border-gray-400 px-3 py-2 text-center font-semibold">OCT</th>
              <th className="border border-gray-400 px-3 py-2 text-center font-semibold">NOV</th>
              <th className="border border-gray-400 px-3 py-2 text-center font-semibold">DEC</th>
              <th className="border border-gray-400 px-6 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {/* Row 1 */}
            <tr className="hover:bg-gray-50 text-black">
              <td className="border border-gray-300 px-3 py-2 text-center font-medium">01</td>
              <td className="border border-gray-300 px-4 py-2">Torque Wrench</td>
              <td className="border border-gray-300 px-4 py-2">AVT300a</td>
              <td className="border border-gray-300 px-4 py-2">AF/TW/4</td>
              <td className="border border-gray-300 px-4 py-2 text-center font-semibold">TOOL</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center font-bold text-blue-600">20</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-6 py-2"></td>
            </tr>
            
            {/* Row 2 */}
            <tr className="hover:bg-gray-50 text-black">
              <td className="border border-gray-300 px-3 py-2 text-center font-medium">02</td>
              <td className="border border-gray-300 px-4 py-2">Torque Wrench</td>
              <td className="border border-gray-300 px-4 py-2">AVT100A</td>
              <td className="border border-gray-300 px-4 py-2">AF/TW/6</td>
              <td className="border border-gray-300 px-4 py-2 text-center font-semibold">TOOL</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center font-bold text-blue-600">20</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-6 py-2"></td>
            </tr>

            {/* Row 3 */}
            <tr className="hover:bg-gray-50 text-black">
              <td className="border border-gray-300 px-3 py-2 text-center font-medium">03</td>
              <td className="border border-gray-300 px-4 py-2">Torque Wrench</td>
              <td className="border border-gray-300 px-4 py-2">TE803</td>
              <td className="border border-gray-300 px-4 py-2">1505</td>
              <td className="border border-gray-300 px-4 py-2 text-center font-semibold">TOOL</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center font-bold text-blue-600">20</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-6 py-2"></td>
            </tr>

            {/* Row 4 */}
            <tr className="hover:bg-gray-50 text-black">
              <td className="border border-gray-300 px-3 py-2 text-center font-medium">04</td>
              <td className="border border-gray-300 px-4 py-2">Torque Wrench</td>
              <td className="border border-gray-300 px-4 py-2">4924220</td>
              <td className="border border-gray-300 px-4 py-2">600401662</td>
              <td className="border border-gray-300 px-4 py-2 text-center font-semibold">TOOL</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center font-bold text-blue-600">24</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-6 py-2"></td>
            </tr>

            {/* Row 5 */}
            <tr className="hover:bg-gray-50 text-black">
              <td className="border border-gray-300 px-3 py-2 text-center font-medium">05</td>
              <td className="border border-gray-300 px-4 py-2">Torque Wrench</td>
              <td className="border border-gray-300 px-4 py-2">AVT300A</td>
              <td className="border border-gray-300 px-4 py-2">AF/TW/7</td>
              <td className="border border-gray-300 px-4 py-2 text-center font-semibold">KKS</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center font-bold text-blue-600">20</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-6 py-2"></td>
            </tr>

            {/* Row 6 */}
            <tr className="hover:bg-gray-50 text-black">
              <td className="border border-gray-300 px-3 py-2 text-center font-medium">06</td>
              <td className="border border-gray-300 px-4 py-2">Torque Wrench</td>
              <td className="border border-gray-300 px-4 py-2">AVT100A</td>
              <td className="border border-gray-300 px-4 py-2">AF/TW/8</td>
              <td className="border border-gray-300 px-4 py-2 text-center font-semibold">US</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-6 py-2"></td>
            </tr>

            {/* Row 7 */}
            <tr className="hover:bg-gray-50 text-black">
              <td className="border border-gray-300 px-3 py-2 text-center font-medium">07</td>
              <td className="border border-gray-300 px-4 py-2">Torque Wrench</td>
              <td className="border border-gray-300 px-4 py-2">TEC10003FU</td>
              <td className="border border-gray-300 px-4 py-2">1656</td>
              <td className="border border-gray-300 px-4 py-2 text-center font-semibold">TOOL</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center font-bold text-blue-600">06</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-6 py-2"></td>
            </tr>

            {/* Row 8 */}
            <tr className="hover:bg-gray-50 text-black">
              <td className="border border-gray-300 px-3 py-2 text-center font-medium">08</td>
              <td className="border border-gray-300 px-4 py-2">Torque Wrench</td>
              <td className="border border-gray-300 px-4 py-2">TE6A</td>
              <td className="border border-gray-300 px-4 py-2">21403</td>
              <td className="border border-gray-300 px-4 py-2 text-center font-semibold">TOOL</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center font-bold text-blue-600">10</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-6 py-2"></td>
            </tr>

            {/* Row 9 */}
            <tr className="hover:bg-gray-50 text-black">
              <td className="border border-gray-300 px-3 py-2 text-center font-medium">09</td>
              <td className="border border-gray-300 px-4 py-2">212 Engine Sling</td>
              <td className="border border-gray-300 px-4 py-2">SWE1383</td>
              <td className="border border-gray-300 px-4 py-2">38704</td>
              <td className="border border-gray-300 px-4 py-2 text-center font-semibold">TOOL</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center font-bold text-blue-600">18</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-6 py-2"></td>
            </tr>

            {/* Row 10 */}
            <tr className="hover:bg-gray-50 text-black">
              <td className="border border-gray-300 px-3 py-2 text-center font-medium">10</td>
              <td className="border border-gray-300 px-4 py-2">212 Hub Sling</td>
              <td className="border border-gray-300 px-4 py-2"></td>
              <td className="border border-gray-300 px-4 py-2">38703</td>
              <td className="border border-gray-300 px-4 py-2 text-center font-semibold">TOOL</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center font-bold text-blue-600">28</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-6 py-2"></td>
            </tr>

            {/* Row 11 */}
            <tr className="hover:bg-gray-50 text-black">
              <td className="border border-gray-300 px-3 py-2 text-center font-medium">11</td>
              <td className="border border-gray-300 px-4 py-2">212 Hub Sling</td>
              <td className="border border-gray-300 px-4 py-2"></td>
              <td className="border border-gray-300 px-4 py-2">38809</td>
              <td className="border border-gray-300 px-4 py-2 text-center font-semibold">TOOL</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center font-bold text-blue-600">01</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-6 py-2"></td>
            </tr>

            {/* Row 12 */}
            <tr className="hover:bg-gray-50 text-black">
              <td className="border border-gray-300 px-3 py-2 text-center font-medium">12</td>
              <td className="border border-gray-300 px-4 py-2">212 C Box Sling</td>
              <td className="border border-gray-300 px-4 py-2"></td>
              <td className="border border-gray-300 px-4 py-2">70249</td>
              <td className="border border-gray-300 px-4 py-2 text-center font-semibold">TOOL</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center font-bold text-blue-600">18</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-6 py-2"></td>
            </tr>

            {/* Row 13 */}
            <tr className="hover:bg-gray-50 text-black">
              <td className="border border-gray-300 px-3 py-2 text-center font-medium">13</td>
              <td className="border border-gray-300 px-4 py-2">Vernier Caliper</td>
              <td className="border border-gray-300 px-4 py-2"></td>
              <td className="border border-gray-300 px-4 py-2">3085332</td>
              <td className="border border-gray-300 px-4 py-2 text-center font-semibold">KKS</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center font-bold text-blue-600">21</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-6 py-2"></td>
            </tr>

            {/* Row 14 */}
            <tr className="hover:bg-gray-50 text-black">
              <td className="border border-gray-300 px-3 py-2 text-center font-medium">14</td>
              <td className="border border-gray-300 px-4 py-2">Vernier Caliper</td>
              <td className="border border-gray-300 px-4 py-2"></td>
              <td className="border border-gray-300 px-4 py-2">3085364</td>
              <td className="border border-gray-300 px-4 py-2 text-center font-semibold">TOOL</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center font-bold text-blue-600">13</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-6 py-2"></td>
            </tr>

            {/* Row 15 */}
            <tr className="hover:bg-gray-50 text-black">
              <td className="border border-gray-300 px-3 py-2 text-center font-medium">15</td>
              <td className="border border-gray-300 px-4 py-2">Spring Balancer</td>
              <td className="border border-gray-300 px-4 py-2"></td>
              <td className="border border-gray-300 px-4 py-2">39360</td>
              <td className="border border-gray-300 px-4 py-2 text-center font-semibold">TOOL</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center font-bold text-blue-600">07</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-6 py-2"></td>
            </tr>

            {/* Row 16 */}
            <tr className="hover:bg-gray-50 text-black">
              <td className="border border-gray-300 px-3 py-2 text-center font-medium">16</td>
              <td className="border border-gray-300 px-4 py-2">Dial Test Indicator</td>
              <td className="border border-gray-300 px-4 py-2"></td>
              <td className="border border-gray-300 px-4 py-2">H1339</td>
              <td className="border border-gray-300 px-4 py-2 text-center font-semibold">TOOL</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center font-bold text-blue-600">21</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-6 py-2"></td>
            </tr>

            {/* Row 17 */}
            <tr className="hover:bg-gray-50 text-black">
              <td className="border border-gray-300 px-3 py-2 text-center font-medium">17</td>
              <td className="border border-gray-300 px-4 py-2">B Pressure Gauge</td>
              <td className="border border-gray-300 px-4 py-2"></td>
              <td className="border border-gray-300 px-4 py-2">BB 5072</td>
              <td className="border border-gray-300 px-4 py-2 text-center font-semibold">COM BAY</td>
              <td className="border border-gray-300 px-3 py-2 text-center font-bold text-blue-600">30</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-6 py-2 text-sm ">Sent to AEW</td>
            </tr>

            {/* Row 18 */}
            <tr className="hover:bg-gray-50 text-black">
              <td className="border border-gray-300 px-3 py-2 text-center font-medium">18</td>
              <td className="border border-gray-300 px-4 py-2">Hyd Pressure Gauge</td>
              <td className="border border-gray-300 px-4 py-2"></td>
              <td className="border border-gray-300 px-4 py-2">212-001</td>
              <td className="border border-gray-300 px-4 py-2 text-center font-semibold">TOOL</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center font-bold text-blue-600">01</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-6 py-2"></td>
            </tr>

            {/* Row 19 */}
            <tr className="hover:bg-gray-50 text-black">
              <td className="border border-gray-300 px-3 py-2 text-center font-medium">19</td>
              <td className="border border-gray-300 px-4 py-2">Digital Protector Gauge</td>
              <td className="border border-gray-300 px-4 py-2">304/00007</td>
              <td className="border border-gray-300 px-4 py-2">8710801010</td>
              <td className="border border-gray-300 px-4 py-2 text-center font-semibold">COM BAY</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center font-bold text-blue-600">20</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-6 py-2"></td>
            </tr>

            {/* Row 20 */}
            <tr className="hover:bg-gray-50 text-black">
              <td className="border border-gray-300 px-3 py-2 text-center font-medium">20</td>
              <td className="border border-gray-300 px-4 py-2">M L Compass</td>
              <td className="border border-gray-300 px-4 py-2">REF/6D/O34</td>
              <td className="border border-gray-300 px-4 py-2">640H</td>
              <td className="border border-gray-300 px-4 py-2 text-center font-semibold">COM BAY</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center font-bold text-blue-600">12</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-6 py-2"></td>
            </tr>

            {/* Row 21 */}
            <tr className="hover:bg-gray-50 text-black">
              <td className="border border-gray-300 px-3 py-2 text-center font-medium">21</td>
              <td className="border border-gray-300 px-4 py-2">ASI</td>
              <td className="border border-gray-300 px-4 py-2">336-00006</td>
              <td className="border border-gray-300 px-4 py-2">4451</td>
              <td className="border border-gray-300 px-4 py-2 text-center font-semibold">US</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-6 py-2"></td>
            </tr>

            {/* Row 22 */}
            <tr className="hover:bg-gray-50 text-black">
              <td className="border border-gray-300 px-3 py-2 text-center font-medium">22</td>
              <td className="border border-gray-300 px-4 py-2">VSI</td>
              <td className="border border-gray-300 px-4 py-2">337-00005</td>
              <td className="border border-gray-300 px-4 py-2">334575</td>
              <td className="border border-gray-300 px-4 py-2 text-center font-semibold">COM BAY</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center font-bold text-blue-600">21</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-6 py-2"></td>
            </tr>

            {/* Row 23 */}
            <tr className="hover:bg-gray-50 text-black">
              <td className="border border-gray-300 px-3 py-2 text-center font-medium">23</td>
              <td className="border border-gray-300 px-4 py-2">ALT</td>
              <td className="border border-gray-300 px-4 py-2">124-0005</td>
              <td className="border border-gray-300 px-4 py-2">40802</td>
              <td className="border border-gray-300 px-4 py-2 text-center font-semibold">COM BAY</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center font-bold text-blue-600">02</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-6 py-2"></td>
            </tr>

            {/* Row 24 */}
            <tr className="hover:bg-gray-50 text-black">
              <td className="border border-gray-300 px-3 py-2 text-center font-medium">24</td>
              <td className="border border-gray-300 px-4 py-2">Electrical Balancer</td>
              <td className="border border-gray-300 px-4 py-2"></td>
              <td className="border border-gray-300 px-4 py-2">B 2090</td>
              <td className="border border-gray-300 px-4 py-2 text-center font-semibold">TOOL</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center font-bold text-blue-600">18</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-6 py-2"></td>
            </tr>

            {/* Row 25 */}
            <tr className="hover:bg-gray-50 text-black">
              <td className="border border-gray-300 px-3 py-2 text-center font-medium">25</td>
              <td className="border border-gray-300 px-4 py-2">ITT Test Set</td>
              <td className="border border-gray-300 px-4 py-2"></td>
              <td className="border border-gray-300 px-4 py-2">5475</td>
              <td className="border border-gray-300 px-4 py-2 text-center font-semibold">COM BAY</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center font-bold text-blue-600">06</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-6 py-2"></td>
            </tr>

            {/* Row 26 */}
            <tr className="hover:bg-gray-50 text-black">
              <td className="border border-gray-300 px-3 py-2 text-center font-medium">26</td>
              <td className="border border-gray-300 px-4 py-2">DIGI Bar Gauge</td>
              <td className="border border-gray-300 px-4 py-2">304-00007</td>
              <td className="border border-gray-300 px-4 py-2">5000804001010</td>
              <td className="border border-gray-300 px-4 py-2 text-center font-semibold">COM BAY</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center font-bold text-blue-600">30</td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-3 py-2 text-center"></td>
              <td className="border border-gray-300 px-6 py-2"></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
