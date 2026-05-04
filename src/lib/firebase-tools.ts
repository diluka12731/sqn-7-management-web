import {
  ref,
  set,
  get,
  update,
  onValue,
  push,
  remove,
} from "firebase/database";
import { realtimeDatabase } from "./firebase";
import { incrementDailyStats } from "./firebase-daily-stats";
import { getShiftDateFromTimestamp } from "./statistics";

export interface ToolItem {
  id: string;
  description: string;
  size: string;
  qty: number;
  photoUrl?: string;
  checkedOut?: boolean;
  checkedOutBy?: string;
  checkOutTime?: string;
  checkOutDate?: string;
}

export interface ToolCategory {
  category: string;
  tools: Record<string, ToolItem>;
}

export interface ToolRecordFirebase {
  name: string;
  tool: string;
  takenAt: string;
  returnedAt?: string;
  category?: string;
  location?: string;
}

const TOOLS_PATH = "tools";
const TOOL_RECORDS_PATH = "tool_records";


export async function getToolCategories(): Promise<ToolCategory[]> {
  try {
    const toolsRef = ref(realtimeDatabase, TOOLS_PATH);
    const snapshot = await get(toolsRef);

    if (snapshot.exists()) {
      const data = snapshot.val() as Record<string, ToolCategory>;
      return Object.entries(data).map(([, category]) => category);
    }
    return [];
  } catch (error) {
    console.error("Error fetching tool categories:", error);
    return [];
  }
}


export async function checkOutTool(
  categoryName: string,
  toolId: string,
  checkedOutBy: string
): Promise<boolean> {
  try {
    const now = new Date();
    const time = now.toTimeString().slice(0, 8);
    const date = now.toISOString().split("T")[0];

    const toolRef = ref(
      realtimeDatabase,
      `${TOOLS_PATH}/${categoryName}/tools/${toolId}`
    );

    await update(toolRef, {
      checkedOut: true,
      checkedOutBy,
      checkOutTime: time,
      checkOutDate: date,
    });

    return true;
  } catch (error) {
    console.error("Error checking out tool:", error);
    return false;
  }
}

export async function checkInTool(
  categoryName: string,
  toolId: string
): Promise<boolean> {
  try {
    const toolRef = ref(
      realtimeDatabase,
      `${TOOLS_PATH}/${categoryName}/tools/${toolId}`
    );

    await update(toolRef, {
      checkedOut: false,
      checkedOutBy: null,
      checkOutTime: null,
      checkOutDate: null,
    });

    return true;
  } catch (error) {
    console.error("Error checking in tool:", error);
    return false;
  }
}


export function subscribeToToolCategories(
  callback: (categories: ToolCategory[]) => void,
  errorCallback?: (error: Error) => void
): (() => void) {
  try {
    const toolsRef = ref(realtimeDatabase, TOOLS_PATH);

    const unsubscribe = onValue(
      toolsRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.val() as Record<string, ToolCategory>;
          const categories = Object.entries(data).map(
            ([, category]) => category
          );
          callback(categories);
        } else {
          callback([]);
        }
      },
      (error) => {
        console.error("Error subscribing to tool categories:", error);
        errorCallback?.(error as Error);
      }
    );

    return () => unsubscribe();
  } catch (error) {
    console.error("Error setting up subscription:", error);
    return () => {};
  }
}


export async function initializeToolsDatabase(
  categories: ToolCategory[]
): Promise<boolean> {
  try {
    const toolsRef = ref(realtimeDatabase, TOOLS_PATH);

    const toolsData: Record<string, { category: string; tools: Record<string, ToolItem & { checkedOut: boolean }> }> = {};
    categories.forEach((category) => {
      const toolsObj: Record<string, ToolItem & { checkedOut: boolean }> = {};
      Object.values(category.tools).forEach((tool) => {
        toolsObj[tool.id] = {
          ...tool,
          checkedOut: tool.checkedOut || false,
        };
      });
      toolsData[category.category] = {
        category: category.category,
        tools: toolsObj,
      };
    });

    await set(toolsRef, toolsData);
    return true;
  } catch (error) {
    console.error("Error initializing tools database:", error);
    return false;
  }
}

export async function addToolCheckOutHistory(record: {
  toolId: string;
  category: string;
  checkedOutBy: string;
  checkOutTime: string;
  checkOutDate: string;
  checkedInBy?: string;
  checkInTime?: string;
  checkInDate?: string;
}): Promise<boolean> {
  try {
    const historyRef = ref(realtimeDatabase, "tool_checkout_history");
    const newRecord = push(historyRef);
    await set(newRecord, {
      ...record,
      timestamp: new Date().getTime(),
    });
    return true;
  } catch (error) {
    console.error("Error adding tool history:", error);
    return false;
  }
}


export async function addToolRecordFirebase(record: ToolRecordFirebase): Promise<boolean> {
  try {
    const userRef = ref(
      realtimeDatabase,
      `${TOOL_RECORDS_PATH}/${encodeURIComponent(record.name)}`
    );
    const newRecordRef = push(userRef);
    await set(newRecordRef, record);

    const takenTime = new Date(record.takenAt).getTime();
    const shiftDate = getShiftDateFromTimestamp(
      Number.isNaN(takenTime) ? Date.now() : takenTime
    );
    await incrementDailyStats(shiftDate, { toolsOut: 1 });

    return true;
  } catch (error) {
    console.error("Error adding tool record to Firebase:", error);
    return false;
  }
}


export async function updateToolRecordFirebase(
  name: string,
  tool: string,
  returnedAt: string
): Promise<boolean> {
  try {
    const userRef = ref(
      realtimeDatabase,
      `${TOOL_RECORDS_PATH}/${encodeURIComponent(name)}`
    );
    const snapshot = await get(userRef);
    if (!snapshot.exists()) return false;

    const data = snapshot.val() as Record<string, ToolRecordFirebase>;
    const entry = Object.entries(data).find(([, rec]) => rec.tool === tool && rec.takenAt && !rec.returnedAt);
    if (!entry) return false;

    const [key] = entry;
    const recRef = ref(
      realtimeDatabase,
      `${TOOL_RECORDS_PATH}/${encodeURIComponent(name)}/${key}`
    );
    await update(recRef, { returnedAt });

    const returnTime = new Date(returnedAt).getTime();
    const shiftDate = getShiftDateFromTimestamp(
      Number.isNaN(returnTime) ? Date.now() : returnTime
    );
    await incrementDailyStats(shiftDate, { toolsIn: 1 });

    return true;
  } catch (error) {
    console.error("Error updating tool record in Firebase:", error);
    return false;
  }
}


export function subscribeToToolRecords(
  callback: (records: ToolRecordFirebase[]) => void,
  errorCallback?: (error: Error) => void
): () => void {
  try {
    const recRef = ref(realtimeDatabase, TOOL_RECORDS_PATH);
    const unsubscribe = onValue(
      recRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.val() as Record<string, Record<string, ToolRecordFirebase>>;
          const records: ToolRecordFirebase[] = [];
          Object.values(data).forEach((perUser) => {
            Object.values(perUser).forEach((rec) => records.push(rec));
          });
          callback(records);
        } else {
          callback([]);
        }
      },
      (error) => {
        console.error("Error subscribing to tool records:", error);
        errorCallback?.(error as Error);
      }
    );
    return () => unsubscribe();
  } catch (error) {
    console.error("Error setting up tool record subscription:", error);
    return () => {};
  }
}


export async function addNewToolToCategory(
  categoryName: string,
  tool: Omit<ToolItem, 'id'>
): Promise<{ success: boolean; id?: string; message?: string }> {
  try {
    const categoryRef = ref(realtimeDatabase, `${TOOLS_PATH}/${categoryName}`);
    const categorySnapshot = await get(categoryRef);
    
    if (!categorySnapshot.exists()) {
      await set(categoryRef, {
        category: categoryName,
        tools: {}
      });
    }

    const toolsRef = ref(realtimeDatabase, `${TOOLS_PATH}/${categoryName}/tools`);
    const newToolRef = push(toolsRef);
    const newToolId = newToolRef.key;

    if (!newToolId) {
      return { success: false, message: "Failed to generate tool ID" };
    }

    const newTool: ToolItem = {
      id: newToolId,
      description: tool.description,
      size: tool.size,
      qty: tool.qty,
      checkedOut: false,
    };

    if (tool.photoUrl) {
      newTool.photoUrl = tool.photoUrl;
    }

    await set(newToolRef, newTool);
    return { success: true, id: newToolId };
  } catch (error) {
    console.error("Error adding new tool:", error);
    const errorMessage = error instanceof Error ? error.message : "Failed to add tool";
    return { success: false, message: `Failed to add tool: ${errorMessage}` };
  }
}


export async function addNewToolCategory(
  categoryName: string,
  initialTools: Omit<ToolItem, 'id'>[] = []
): Promise<{ success: boolean; message?: string }> {
  try {
    const categoryRef = ref(realtimeDatabase, `${TOOLS_PATH}/${categoryName}`);
    const snapshot = await get(categoryRef);

    if (snapshot.exists()) {
      return { success: false, message: "Category already exists" };
    }

    const tools: Record<string, ToolItem> = {};
    initialTools.forEach((tool) => {
      const toolRef = push(ref(realtimeDatabase, `${TOOLS_PATH}/${categoryName}/tools`));
      const toolId = toolRef.key!;
      tools[toolId] = {
        ...tool,
        id: toolId,
        checkedOut: false,
      };
    });

    await set(categoryRef, {
      category: categoryName,
      tools,
    });

    return { success: true };
  } catch (error) {
    console.error("Error adding new category:", error);
    return { success: false, message: "Failed to add category" };
  }
}


export async function deleteTool(
  categoryName: string,
  toolId: string
): Promise<{ success: boolean; message?: string }> {
  try {
    const toolRef = ref(realtimeDatabase, `${TOOLS_PATH}/${categoryName}/tools/${toolId}`);
    const snapshot = await get(toolRef);

    if (!snapshot.exists()) {
      return { success: false, message: "Tool does not exist" };
    }

    await remove(toolRef);
    return { success: true };
  } catch (error) {
    console.error("Error deleting tool:", error);
    return { success: false, message: "Failed to delete tool" };
  }
}

export async function deleteToolCategory(
  categoryName: string
): Promise<{ success: boolean; message?: string }> {
  try {
    const categoryRef = ref(realtimeDatabase, `${TOOLS_PATH}/${categoryName}`);
    const snapshot = await get(categoryRef);

    if (!snapshot.exists()) {
      return { success: false, message: "Category does not exist" };
    }

    await remove(categoryRef);
    return { success: true };
  } catch (error) {
    console.error("Error deleting category:", error);
    return { success: false, message: "Failed to delete category" };
  }
}


export async function clearAllTools(): Promise<{ success: boolean; message?: string }> {
  try {
    const toolsRef = ref(realtimeDatabase, TOOLS_PATH);
    await remove(toolsRef);
    return { success: true };
  } catch (error) {
    console.error("Error clearing all tools:", error);
    return { success: false, message: "Failed to clear tools" };
  }
}
