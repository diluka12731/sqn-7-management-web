import { get, onValue, ref, set } from "firebase/database";
import { realtimeDatabase } from "./firebase";

const TOOLSTORE_LOCATIONS_PATH = "toolstore_locations";

export const DEFAULT_TOOL_OUT_LOCATIONS = [
  "SUH 548",
  "SUH 563",
  "SUH 537",
  "SHT 557",
  "Line team hut",
  "Other",
];

function normalizeLocation(value: string): string {
  return String(value).trim().replace(/\s+/g, " ");
}

function sanitizeLocations(locations: string[]): string[] {
  const unique = new Set<string>();
  const normalized: string[] = [];

  locations.forEach((location) => {
    const cleaned = normalizeLocation(location);
    if (!cleaned) return;

    const key = cleaned.toLowerCase();
    if (unique.has(key)) return;

    unique.add(key);
    normalized.push(cleaned);
  });

  return normalized;
}

export async function getToolstoreLocations(): Promise<string[]> {
  try {
    const locationsRef = ref(realtimeDatabase, TOOLSTORE_LOCATIONS_PATH);
    const snapshot = await get(locationsRef);

    if (!snapshot.exists()) {
      return [];
    }

    const value = snapshot.val();
    const locations = Array.isArray(value)
      ? value
      : Object.values(value || {});

    return sanitizeLocations(locations as string[]);
  } catch (error) {
    console.error("Error reading Tool Store locations:", error);
    return [];
  }
}

export async function setToolstoreLocations(locations: string[]): Promise<void> {
  const cleaned = sanitizeLocations(locations);
  const locationsRef = ref(realtimeDatabase, TOOLSTORE_LOCATIONS_PATH);
  await set(locationsRef, cleaned);
}

export async function ensureDefaultToolstoreLocations(): Promise<void> {
  const current = await getToolstoreLocations();
  if (current.length > 0) {
    return;
  }

  await setToolstoreLocations(DEFAULT_TOOL_OUT_LOCATIONS);
}

export function subscribeToToolstoreLocations(
  callback: (locations: string[]) => void
): () => void {
  const locationsRef = ref(realtimeDatabase, TOOLSTORE_LOCATIONS_PATH);

  const unsubscribe = onValue(
    locationsRef,
    (snapshot) => {
      if (!snapshot.exists()) {
        callback([]);
        return;
      }

      const value = snapshot.val();
      const locations = Array.isArray(value)
        ? value
        : Object.values(value || {});

      callback(sanitizeLocations(locations as string[]));
    },
    (error) => {
      console.error("Error subscribing to Tool Store locations:", error);
      callback([]);
    }
  );

  return () => unsubscribe();
}
