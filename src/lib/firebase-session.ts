import {
  ref,
  get,
  set,
  remove,
  onValue,
} from "firebase/database";
import { realtimeDatabase } from "./firebase";

export interface SessionData {
  name: string;
  svcNo: string;
  page: string;
  timestamp: number;
}

const SESSION_BASE_PATH = "page_sessions";


export async function getPageSession(page: string): Promise<SessionData | null> {
  try {
    const sessionRef = ref(realtimeDatabase, `${SESSION_BASE_PATH}/${page}`);
    const snapshot = await get(sessionRef);
    
    if (snapshot.exists()) {
      return snapshot.val() as SessionData;
    }
    return null;
  } catch (error) {
    console.error(`Error getting session for page ${page}:`, error);
    return null;
  }
}


export async function trySetPageSession(
  name: string,
  svcNo: string,
  page: string
): Promise<{ success: boolean; message?: string }> {
  try {
    const sessionRef = ref(realtimeDatabase, `${SESSION_BASE_PATH}/${page}`);
    const currentSessionSnapshot = await get(sessionRef);
    
    if (currentSessionSnapshot.exists()) {
      const existingSession = currentSessionSnapshot.val() as SessionData;
      
      if (existingSession.svcNo === svcNo) {
        const newSession: SessionData = {
          name,
          svcNo,
          page,
          timestamp: Date.now(),
        };
        await set(sessionRef, newSession);
        return { success: true };
      }
      
      return {
        success: false,
        message: `${existingSession.name} is already logged into this page. Please logout first.`,
      };
    }
    
    const newSession: SessionData = {
      name,
      svcNo,
      page,
      timestamp: Date.now(),
    };
    await set(sessionRef, newSession);
    
    const verifySnapshot = await get(sessionRef);
    if (verifySnapshot.exists()) {
    }
    
    return { success: true };
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error(`🔐 Error setting session for page ${page}:`, error);
    
    if (errorMessage.includes("Permission denied") || errorMessage.includes("PERMISSION_DENIED")) {
      return {
        success: false,
        message: "Someone else is already logged into this page. Please try again.",
      };
    }
    
    return {
      success: false,
      message: "Failed to create session. Please try again.",
    };
  }
}


export async function clearPageSession(page: string): Promise<void> {
  try {
    const sessionRef = ref(realtimeDatabase, `${SESSION_BASE_PATH}/${page}`);
    
    const snapshot = await get(sessionRef);
    if (!snapshot.exists()) {
      return;
    }
    
    await remove(sessionRef);
    
    const verifySnapshot = await get(sessionRef);
    if (verifySnapshot.exists()) {
      console.error(`❌ Verification failed: Session still exists for ${page} after deletion`);
      throw new Error(`Failed to delete session for ${page}`);
    }
  } catch (error) {
    console.error(`❌ Error clearing session for page ${page}:`, error);
    throw error;
  }
}


export async function clearAllPageSessions(): Promise<void> {
  try {
    const baseRef = ref(realtimeDatabase, SESSION_BASE_PATH);
    await remove(baseRef);
  } catch (error) {
    console.error("Error clearing all page sessions:", error);
  }
}


let lastStaleClearTime = 0;
const STALE_CLEAR_THROTTLE = 60 * 60 * 1000; 

export async function clearStaleSessions(maxAge: number = 24 * 60 * 60 * 1000): Promise<void> {
  const now = Date.now();
  if (now - lastStaleClearTime < STALE_CLEAR_THROTTLE) {
    return; 
  }
  
  lastStaleClearTime = now;
  
  setTimeout(async () => {
    try {
      const pages = ["checkin", "toolstore", "admin", "duty-desk", "crew-chief", "production-control", "training", "duty-engineer"];
      const now = Date.now();
      
      await Promise.all(
        pages.map(async (page) => {
          try {
            const sessionRef = ref(realtimeDatabase, `${SESSION_BASE_PATH}/${page}`);
            const snapshot = await get(sessionRef);
            
            if (snapshot.exists()) {
              const session = snapshot.val() as SessionData;
              const age = now - session.timestamp;
              
              if (age > maxAge) {
                await remove(sessionRef);
              }
            }
          } catch (pageError) {
            if (pageError instanceof Error && pageError.message.includes("PERMISSION_DENIED")) {
            } else {
              console.warn(`Warning clearing stale session for ${page}:`, pageError);
            }
          }
        })
      );
    } catch (error) {
      console.warn("Background stale session cleanup encountered an error (non-blocking)");
    }
  }, 0); 
}


export async function clearUserSessions(svcNo: string): Promise<void> {
  try {
    const pages = ["checkin", "toolstore", "admin", "duty-desk", "crew-chief", "production-control", "training", "duty-engineer"];
    await Promise.all(
      pages.map(async (page) => {
        const sessionRef = ref(realtimeDatabase, `${SESSION_BASE_PATH}/${page}`);
        const snapshot = await get(sessionRef);
        if (snapshot.exists()) {
          const session = snapshot.val() as SessionData;
          if (session.svcNo === svcNo) {
            await remove(sessionRef);
          }
        }
      })
    );
  } catch (error) {
    console.error(`Error clearing sessions for user ${svcNo}:`, error);
  }
}


export function subscribeToPageSession(
  page: string,
  callback: (session: SessionData | null) => void
): () => void {
  const sessionRef = ref(realtimeDatabase, `${SESSION_BASE_PATH}/${page}`);
  
  const unsubscribe = onValue(sessionRef, (snapshot) => {
    if (snapshot.exists()) {
      callback(snapshot.val() as SessionData);
    } else {
      callback(null);
    }
  });
  
  return unsubscribe;
}


export function subscribeToAllSessions(
  callback: (sessions: Record<string, SessionData | null>) => void
): () => void {
  const sessionsRef = ref(realtimeDatabase, SESSION_BASE_PATH);

  const unsubscribe = onValue(sessionsRef, (snapshot) => {
    if (snapshot.exists()) {
      const sessions = snapshot.val() as Record<string, SessionData | null>;
      callback(sessions);
    } else {
      callback({});
    }
  }, (error) => {
    console.error("❌ Error subscribing to active sessions:", error);
  });
  
  return unsubscribe;
}

export const getGlobalSession = getPageSession;
export const trySetGlobalSession = trySetPageSession;
export const clearGlobalSession = clearUserSessions;
