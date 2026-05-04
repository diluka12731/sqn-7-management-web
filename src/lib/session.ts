export interface SessionData {
  name: string;
  svcNo: string;
  page: string;
  timestamp: number;
}

const SESSIONS_STORAGE_KEY = "attendance_user_sessions";

function readSessions(): SessionData[] {
  if (typeof window === "undefined") return [];
  try {
    const legacy = localStorage.getItem("attendance_user_session");
    if (legacy) {
      try {
        const s = JSON.parse(legacy) as SessionData;
        const arr = [s];
        localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(arr));
        localStorage.removeItem("attendance_user_session");
        return arr;
      } catch {
      }
    }

    const raw = localStorage.getItem(SESSIONS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeSessions(sessions: SessionData[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions));
  } catch {
  }
}

export function getSessions(): SessionData[] {
  return readSessions();
}

export function getSessionForPage(page: string): SessionData | null {
  const sessions = readSessions();
  return sessions.find((s) => s.page === page) || null;
}

export function isPageOccupied(page: string): boolean {
  return getSessionForPage(page) !== null;
}

export function getSessionBySvcNo(svcNo: string): SessionData | null {
  const sessions = readSessions();
  return sessions.find((s) => s.svcNo === svcNo) || null;
}

export function isUserLoggedElsewhere(svcNo: string, page?: string): boolean {
  const sessions = readSessions();
  return sessions.some(
    (s) => s.svcNo === svcNo && (page ? s.page !== page : true)
  );
}


export function trySetSession(
  name: string,
  svcNo: string,
  page: string
): { success: boolean; message?: string } {
  if (typeof window === "undefined")
    return { success: false, message: "Not in browser" };

  const sessions = readSessions();

  const existingForPage = sessions.find((s) => s.page === page);
  if (existingForPage && existingForPage.svcNo !== svcNo) {
    return {
      success: false,
      message: `${existingForPage.name} is already logged into this page. Please logout first.`,
    };
  }

  const newSession: SessionData = { name, svcNo, page, timestamp: Date.now() };
  
  const filtered = sessions.filter((s) => s.page !== page);
  filtered.push(newSession);
  writeSessions(filtered);
  
  try {
    localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(filtered));
  } catch {}

  return { success: true };
}

export function clearSessionByPage(page: string): void {
  if (typeof window === "undefined") return;
  const sessions = readSessions().filter((s) => s.page !== page);
  writeSessions(sessions);
  
  try {
    localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions));
  } catch {}
}

export function clearSessionBySvcNo(svcNo: string): void {
  if (typeof window === "undefined") return;
  const sessions = readSessions().filter((s) => s.svcNo !== svcNo);
  writeSessions(sessions);
  
  try {
    localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions));
  } catch {}
}

export function getSession(): SessionData | null {
  const sessions = readSessions();
  return sessions.length > 0 ? sessions[0] : null;
}

export function setSession(name: string, svcNo: string, page: string): void {
  trySetSession(name, svcNo, page);
}

export function clearSession(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(SESSIONS_STORAGE_KEY);
    localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify([]));
  } catch {}
}

export function isSessionActiveForPage(page: string): boolean {
  return isPageOccupied(page);
}

export function isAnotherUserLoggedIn(page: string): boolean {
  const sessions = readSessions();
  return sessions.some((s) => s.page !== page);
}

export function getCurrentSession(): SessionData | null {
  return getSession();
}
