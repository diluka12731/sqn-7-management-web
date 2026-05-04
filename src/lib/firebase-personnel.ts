import { ref, set, get, update, remove, onValue } from "firebase/database";
import { realtimeDatabase } from "./firebase";

export interface Personnel {
  svcNo: string;
  rank: string;
  name: string;
  field?: string; 
  photoUrl?: string;
    comLevel?: string;}

export interface PersonnelData {
  [category: string]: Personnel[];
}

const PERSONNEL_PATH = "personnel";


export async function getAllPersonnel(): Promise<PersonnelData> {
  try {
    const personnelRef = ref(realtimeDatabase, PERSONNEL_PATH);
    const snapshot = await get(personnelRef);

    if (snapshot.exists()) {
      return snapshot.val();
    }
    return {};
  } catch (error) {
    console.error("Error fetching personnel:", error);
    return {};
  }
}


export async function getPersonnelByCategory(
  category: string
): Promise<Personnel[]> {
  try {
    const categoryRef = ref(realtimeDatabase, `${PERSONNEL_PATH}/${category}`);
    const snapshot = await get(categoryRef);

    if (snapshot.exists()) {
      return snapshot.val();
    }
    return [];
  } catch (error) {
    console.error("Error fetching personnel by category:", error);
    return [];
  }
}


export async function addPersonnel(
  category: string,
  personnel: Personnel
): Promise<boolean | string> {
  try {
    const cleanedPersonnel: Record<string, unknown> = {};
    Object.entries(personnel).forEach(([key, value]) => {
      if (value !== undefined) {
        cleanedPersonnel[key] = value;
      }
    });

    const personnelRef = ref(
      realtimeDatabase,
      `${PERSONNEL_PATH}/${category}/${personnel.svcNo}`
    );

    await set(personnelRef, cleanedPersonnel);
    return true;
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("❌ Error adding personnel:", errorMessage);
    console.error("Full error object:", error);
    return `Firebase Error: ${errorMessage}`;
  }
}


export async function updatePersonnel(
  category: string,
  svcNo: string,
  updates: Partial<Personnel>
): Promise<boolean> {
  try {
    const personnelRef = ref(
      realtimeDatabase,
      `${PERSONNEL_PATH}/${category}/${svcNo}`
    );
    await update(personnelRef, updates);
    return true;
  } catch (error) {
    console.error("Error updating personnel:", error);
    return false;
  }
}


export async function deletePersonnel(
  category: string,
  svcNo: string
): Promise<boolean> {
  try {
    const personnelRef = ref(
      realtimeDatabase,
      `${PERSONNEL_PATH}/${category}/${svcNo}`
    );
    await remove(personnelRef);
    return true;
  } catch (error) {
    console.error("Error deleting personnel:", error);
    return false;
  }
}


export function subscribeToPersonnel(
  callback: (personnel: PersonnelData) => void,
  errorCallback?: (error: Error) => void
): (() => void) {
  try {
    const personnelRef = ref(realtimeDatabase, PERSONNEL_PATH);

    const unsubscribe = onValue(
      personnelRef,
      (snapshot) => {
        if (snapshot.exists()) {
          callback(snapshot.val());
        } else {
          callback({});
        }
      },
      (error) => {
        console.error("Error subscribing to personnel:", error);
        errorCallback?.(error as Error);
      }
    );

    return () => unsubscribe();
  } catch (error) {
    console.error("Error setting up subscription:", error);
    return () => {};
  }
}

let personnelNameCache: Map<string, { name: string; svcNo: string; field: string; personnel: Personnel }> | null = null;

export async function getPersonnelByName(name: string): Promise<Personnel | undefined> {
  try {
    if (personnelNameCache) {
      const cached = personnelNameCache.get(name.toLowerCase());
      if (cached) {
        return cached.personnel;  }
    }
    
    if (!personnelNameCache) {
      const personnelRef = ref(realtimeDatabase, PERSONNEL_PATH);
      const snapshot = await get(personnelRef);

      if (snapshot.exists()) {
        personnelNameCache = new Map();
        const allData = snapshot.val();
        
        for (const category in allData) {
          const categoryData = allData[category];
          for (const key in categoryData) {
            const person = categoryData[key];
            if (person.name && person.svcNo) {
              personnelNameCache.set(person.name.toLowerCase(), {
                name: person.name,
                svcNo: person.svcNo,
                field: category,
                personnel: { ...person, field: category }
              });
            }
          }
        }
        
        
        const cached = personnelNameCache.get(name.toLowerCase());
        if (cached) {
          return cached.personnel; 
        }
      }
    }
    
    return undefined;
  } catch (error) {
    console.error("Error fetching personnel by name:", error);
    return undefined;
  }
}


export async function preWarmPersonnelCache(): Promise<void> {
  try {
    if (personnelNameCache && personnelNameCache.size > 0) {
      return;
    }

    const personnelRef = ref(realtimeDatabase, PERSONNEL_PATH);
    const snapshot = await get(personnelRef);

    if (snapshot.exists()) {
      personnelNameCache = new Map();
      const allData = snapshot.val();

      for (const category in allData) {
        const categoryData = allData[category];
        for (const key in categoryData) {
          const person = categoryData[key];
          if (person.name && person.svcNo) {
            personnelNameCache.set(person.name.toLowerCase(), {
              name: person.name,
              svcNo: person.svcNo,
              field: category,
              personnel: { ...person, field: category } 
            });
          }
        }
      }
    }
  } catch (error) {
    console.error("Error pre-warming personnel cache:", error);
  }
}

export async function initializePersonnelDatabase(
  personnelData: PersonnelData
): Promise<boolean> {
  try {
    const personnelRef = ref(realtimeDatabase, PERSONNEL_PATH);

    const dataToStore: Record<string, Record<string, Personnel>> = {};
    Object.entries(personnelData).forEach(([category, members]) => {
      const categoryData: Record<string, Personnel> = {};
      members.forEach((member) => {
        categoryData[member.svcNo] = {
          ...member,
          field: category,
        };
      });
      dataToStore[category] = categoryData;
    });

    await set(personnelRef, dataToStore);
    return true;
  } catch (error) {
    console.error("Error initializing personnel database:", error);
    return false;
  }
}
