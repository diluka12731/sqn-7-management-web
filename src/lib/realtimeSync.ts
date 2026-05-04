"use client";

import { useEffect, useState, useRef } from "react";
import { subscribeToCheckInRecords, subscribeToVisitorRecords } from "./firebase-db";
import type { CheckInRecord, VisitorRecord } from "./firebase-db";
import { subscribeToDutyRoster } from "./firebase-duty-roster";
import type { DutyAssignment } from "./firebase-duty-roster";

let globalCheckInRecords: CheckInRecord[] = [];
let unsubscribe: (() => void) | null = null;
const subscribers = new Set<(records: CheckInRecord[]) => void>();

let globalVisitorRecords: VisitorRecord[] = [];
let unsubscribeVisitors: (() => void) | null = null;
const visitorSubscribers = new Set<(records: VisitorRecord[]) => void>();

let globalDutyAssignments: DutyAssignment[] = [];
let unsubscribeDutyRoster: (() => void) | null = null;
const dutyRosterSubscribers = new Set<(assignments: DutyAssignment[]) => void>();


export function initializeCheckInRealtimeListener() {
  if (unsubscribe) {
    return; 
  }

  unsubscribe = subscribeToCheckInRecords(
    (records) => {
      globalCheckInRecords = records;
      subscribers.forEach((callback) => callback(records));
      window.dispatchEvent(
        new CustomEvent("checkInRecordsUpdated", { detail: records })
      );
    },
    (error) => {
      console.error("Error in real-time listener:", error);
    }
  );
}


export function initializeVisitorRealtimeListener() {
  if (unsubscribeVisitors) {
    return;
  }

  unsubscribeVisitors = subscribeToVisitorRecords(
    (records) => {
      globalVisitorRecords = records;
      visitorSubscribers.forEach((callback) => callback(records));
      window.dispatchEvent(
        new CustomEvent("visitorRecordsUpdated", { detail: records })
      );
    },
    (error) => {
      console.error("Error in visitor real-time listener:", error);
    }
  );
}


export function initializeDutyRosterRealtimeListener() {
  if (unsubscribeDutyRoster) {
    return;
  }

  unsubscribeDutyRoster = subscribeToDutyRoster(
    (assignments) => {
      globalDutyAssignments = assignments;
      dutyRosterSubscribers.forEach((callback) => {
        callback(assignments);
      });
      
      window.dispatchEvent(
        new CustomEvent("dutyRosterUpdated", { detail: assignments })
      );
    },
    (error) => {
      console.error("❌ [RealTimeSync] Error in duty roster real-time listener:", error);
    }
  );
}


export function getCheckInRecords(): CheckInRecord[] {
  return globalCheckInRecords;
}


export function onCheckInRecordsChange(
  callback: (records: CheckInRecord[]) => void
): () => void {
  subscribers.add(callback);
  callback(globalCheckInRecords);

  return () => {
    subscribers.delete(callback);
  };
}


export function onVisitorRecordsChange(
  callback: (records: VisitorRecord[]) => void
): () => void {
  visitorSubscribers.add(callback);
  callback(globalVisitorRecords);

  return () => {
    visitorSubscribers.delete(callback);
  };
}


export function onDutyRosterChange(
  callback: (assignments: DutyAssignment[]) => void
): () => void {
  dutyRosterSubscribers.add(callback);
  callback(globalDutyAssignments);

  return () => {
    dutyRosterSubscribers.delete(callback);
  };
}


export function useCheckInRecords() {
  const [records, setRecords] = useState<CheckInRecord[]>(globalCheckInRecords);

  useEffect(() => {
    return onCheckInRecordsChange((newRecords) => {
      setRecords(newRecords);
    });
  }, []);

  return records;
}


export function useVisitorRecords() {
  const [records, setRecords] = useState<VisitorRecord[]>(globalVisitorRecords);

  useEffect(() => {
    return onVisitorRecordsChange((newRecords) => {
      setRecords(newRecords);
    });
  }, []);

  return records;
}


export function useDutyRoster() {
  const [assignments, setAssignments] = useState<DutyAssignment[]>(globalDutyAssignments);

  useEffect(() => {
    return onDutyRosterChange((newAssignments) => {
      setAssignments(newAssignments);
    });
  }, []);

  return assignments;
}


export function usePersonCheckInStatus(personName: string | null) {
  const records = useCheckInRecords();

  return {
    isCheckedIn: (() => {
      if (!personName) return false;
      const userRecords = records.filter((r) => r.name === personName);
      if (userRecords.length === 0) return false;
      return userRecords[userRecords.length - 1].type === "checkin";
    })(),
    lastRecord:
      personName && records.filter((r) => r.name === personName).pop(),
    allRecords: personName ? records.filter((r) => r.name === personName) : [],
  };
}
