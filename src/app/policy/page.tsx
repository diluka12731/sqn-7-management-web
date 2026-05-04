"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import PageHeader from "@/components/PageHeader";

export default function PolicyPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <PageHeader
        title="NO 07 HELICOPTER SQUADRON"
        variant="compact"
      />

      {/* Back Button */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-blue-700 hover:text-blue-900 font-semibold transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Home
        </Link>
      </div>

      {/* Policy Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-2xl shadow-xl p-8 space-y-10">

          {/* Section Header */}
          <div className="text-center border-b-2 border-blue-200 pb-6">
            <h2 className="text-2xl font-bold text-blue-900 tracking-wide">
              SLAF BASE HINGURAKGODA - TOOL MANAGEMENT STANDING ORDERS
            </h2>
            <p className="text-gray-500 mt-2 text-sm">
              All personnel are required to adhere to the following standing orders.
            </p>
          </div>

          {/* Policy Section 1 */}
          <div>
            <h3 className="text-lg font-bold text-blue-900 mb-4 pb-2 border-b-2 border-blue-200">
              ORDER FOR NCO IC ATTACHMENT
            </h3>
            <div className="space-y-3">
              {[
                { num: "1.", text: "You are totally responsible for the safety of tools during your attachment." },
                { num: "2.", text: "You are to take over the tools previous NCO and to ensure that proper handing/taking over is taken place." },
                { num: "3.", text: "Handing/Taking over certificates should be filled in duplicate, The original to be submitted to the no 07 sqn (DOCM / Officer I/C tool stores) and duplicate to be kept at the attachment. The additional tools (item such as Bambi buckets compressor washing plant, night sun, cargo nets, battery, seats etc.) also to be intimated in this certificate." },
                { num: "4.", text: "You are to ensure that the list of tools is retained in the toolbox/tool board at all times." },
                { num: "5.", text: "You are to ensure that the tools are locked at all times when not used by any Tradesmen." },
                { num: "6.", text: "You are to maintain a tool in/out register which should be kept in safe custody." },
                { num: "7.", text: "Ensure that tool check is carried out daily." },
                { num: "8.", text: "You are to ensure that no tools are taken out of the toolbox/tool board without your Permission." },
                { num: "9.", text: "You are to ensure that no tools are to be used for any other work other aircraft work." },
                { num: "10.", text: "If any tools mission from the toolbox/tool board you are responsible for the deficiency and liable for recovery action." },
                { num: "13.", text: "You are to ensure that all booked out tools during the day, are returning at case of work and sign the tool register. Any discrepancies are to be brought to the notice senior heli pilot / OCM on the same day." },
              ].map((item) => (
                <div key={item.num} className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2.5rem]">{item.num}</span>
                  <p className="text-gray-700">{item.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Policy Section 2 */}
          <div>
            <h3 className="text-lg font-bold text-blue-900 mb-4 pb-2 border-b-2 border-blue-200">
              LOST TOOL PROCEDURE
            </h3>
            <div className="space-y-3">
              {[
                { num: "1.", text: "When a tool is found missing the matter should be informed to the SNCO I/C ASR immediately." },
                { num: "2.", text: "SNCO I/C ASR should make all the efforts to find the tool." },
                { num: "3.", text: "If the tool is lost during a helicopter servicing the helicopter should not clear for flying until the tool is found." },
                { num: "4.", text: "If the tool is not found after a search the matter should be inform to the duty engineer and the OCM." },
                { num: "5.", text: "Only on the OCM's instructions the helicopter should be cleared for further flying." },
                { num: "6.", text: "SNCO I/C tool stores should raise F 664B against the name of the person who has book out the tool from the tool stores giving maximum three days time to find the tool." },
                { num: "7.", text: "SNCO I/C tool stores is to forward the F 664B to the OCM after completion of three days for accounting purpose." },
              ].map((item) => (
                <div key={item.num} className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2.5rem]">{item.num}</span>
                  <p className="text-gray-700">{item.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Policy Section 3 */}
          <div>
            <h3 className="text-lg font-bold text-blue-900 mb-4 pb-2 border-b-2 border-blue-200">
              ORDER FOR NCO IC TOOL
            </h3>
            <div className="space-y-3">
              {[
                { num: "1.", text: "And unusable tools, and is inform the OCM in writing through O I/C tool stores." },
                { num: "2.", text: 'Ensure that the master listing of tools is handed over to the "Tech Control" for safekeeping.' },
                { num: "3.", text: "Ensure that no tools are taken out of the hanger without proper authority of OCM / O I/C tool stores." },
                { num: "4.", text: "You are responsible to keep a track on test equipment & special tools, which are required to be calibrated periodically and inform O I/C of calibration of tools overdue." },
                { num: "5.", text: "You are to maintain a record on tools at all attachments & to ensure that a quarterly check is carried out at attachments by the JNCO I/C Heli Crew according to the record." },
                { num: "6.", text: "You are to totally responsible for the security and proper control of all the tools available in the tool stores." },
                { num: "7.", text: "You are to ensure that a tool store man is detailed every Two weeks by the W/O I/C hanger." },
                { num: "8.", text: "You are to raise F 664B in order to recover the cost of the missing tools from the responsible all personnel." },
                { num: "9.", text: "You are to ensure that all tools on the shadow boards are attached in order to identify the tool member." },
                { num: "10.", text: "You are to ensure that the tool store man isn't been used for any other duty in the hanger during his tour of duty." },
                { num: "11.", text: "You are to carry out surprise check at tool store in every week." },
              ].map((item) => (
                <div key={item.num} className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2.5rem]">{item.num}</span>
                  <p className="text-gray-700">{item.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Policy Section 4 */}
          <div>
            <h3 className="text-lg font-bold text-blue-900 mb-4 pb-2 border-b-2 border-blue-200">
              ORDER FOR THE STOREMAN OF THE TOOL STORES
            </h3>
            <div className="space-y-3">
              {[
                { num: "1.", text: "You are detailed for month on the store man." },
                { num: "2.", text: "You are to take over the tool stores from the previous month's store man." },
                { num: "3.", text: "You are to maintain Tools IN/OUT register and other available documents at the tool store properly." },
                { num: "4.", text: "You are to ensure that tools are not taken/given out of NO 07 Heli Squadron without proper authority from OCM/DOCM." },
                { num: "5.", text: "You are to ensure that the tools store is locked at all times when not used by any tradesmen." },
                { num: "6.", text: "You are to inform OFFICER I/C tool stores of any deficiencies on taking/handing over of the tool stores." },
                { num: "7.", text: "You are to check the tool BOOK IN/OUT register before cease work (that is at 1800 hrs) and report any deficiencies to JNCO I/C duty crew." },
                { num: "8.", text: "After 1800 hrs if any tool is missing from the tools stores, the person who booked out is responsible for the deficiencies and he is liable for recovery action." },
                { num: "9.", text: "If any tool is missing from the stores without having proper entry in BOOK IN/OUT register, store man is responsible for deficiencies and he is liable for recovery action." },
                { num: "10.", text: "If any deficiency is noted and if the item is not found within 24 hrs he is to take necessary action to recover the value of the item." },
                { num: "11.", text: "You are to inform to a responsible person of the duty crew, whenever you are leaving for meals etc and hand over the key to JNCO I/C ASR." },
              ].map((item) => (
                <div key={item.num} className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2.5rem]">{item.num}</span>
                  <p className="text-gray-700">{item.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Policy Section 5 */}
          <div>
            <h3 className="text-lg font-bold text-blue-900 mb-4 pb-2 border-b-2 border-blue-200">
              ORDERS FOR SNCO IC TOOL
            </h3>
            <div className="space-y-3">
              {[
                { num: "1.", text: "You are to totally responsible for the security and proper control of all the tools available in the tool stores." },
                { num: "2.", text: "You are to ensure that a tool store man is detailed every Two weeks by the W/O I/C hanger. The tool store man is detailed should be a minimum of 06 months' hanger experienced Lac. Airman who has not been issued with a competency certificate is not authorized to be employed in tool stores." },
                { num: "3.", text: "You are to raise F 664B in order to recover the cost of the missing tools from the responsible all personnel." },
                { num: "4.", text: "You are to ensure that all tools on the shadow boards are attached in order to identify the tool member." },
                { num: "5.", text: "You are to ensure that the tool store man isn't been used for any other duty in the hanger during his tour of duty." },
                { num: "6.", text: "You are to carry out surprise check at tool store in every two weeks." },
                { num: "7.", text: "You are to hand over the tool stores properly to another SNCO in the hanger when you are on leave or attachment. The handing over is to be conducted so that all tools are physically checked before handing over and tools available at attachments are also checked documentarily." },
              ].map((item) => (
                <div key={item.num} className="flex gap-3">
                  <span className="font-semibold text-gray-700 min-w-[2.5rem]">{item.num}</span>
                  <p className="text-gray-700">{item.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="text-center pt-4 border-t border-gray-200">
            <p className="text-sm text-gray-500">
              NO 07 Helicopter Squadron — SLAF Base Hingurakgoda
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
