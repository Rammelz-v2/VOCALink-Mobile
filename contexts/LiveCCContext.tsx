import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import axios from "axios";
import { useAuth } from "./AuthContext";
import { API_BASE_URL } from "../constants/api";

const POLL_MS = 1500;

type Speaker = "teacher" | "student" | "event";

export interface CCLine {
  id:         string;
  text:       string;
  time:       string;
  speaker:    Speaker;
  name:       string;
  failed?:    boolean;
  eventKind?: "join" | "leave" | "start" | "end";
}

interface LiveCCContextValue {
  lines:              CCLine[];
  connected:          boolean;
  teacherName:        string;
  updateSessionCode:  (code: string | null) => void;
}

const LiveCCContext = createContext<LiveCCContextValue | null>(null);

export const useLiveCC = (): LiveCCContextValue => {
  const ctx = useContext(LiveCCContext);
  if (!ctx) throw new Error("useLiveCC must be inside <LiveCCProvider>");
  return ctx;
};

export const LiveCCProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token, user } = useAuth();

  const [sessionCode,  setSessionCode]  = useState<string | null>(null);
  const [lines,        setLines]        = useState<CCLine[]>([]);
  const [connected,    setConnected]    = useState(false);
  const [teacherName,  setTeacherName]  = useState("Teacher");

  const studentName = (user as any)?.full_name ?? (user as any)?.username ?? "You";

  // Refs for values that pollCaptions needs to read without being re-created.
  // Changing any of these does NOT restart the polling interval.
  const tokenRef        = useRef(token);
  const teacherNameRef  = useRef(teacherName);
  const studentNameRef  = useRef(studentName);
  const sessionCodeRef  = useRef(sessionCode);
  const connectedRef    = useRef(false);
  const lastTsRef       = useRef<string>("");
  const joinedOnceRef   = useRef(false);

  useEffect(() => { tokenRef.current       = token;       }, [token]);
  useEffect(() => { teacherNameRef.current = teacherName; }, [teacherName]);
  useEffect(() => { studentNameRef.current = studentName; }, [studentName]);
  useEffect(() => { sessionCodeRef.current = sessionCode; }, [sessionCode]);

  // Reset when session ends or changes
  useEffect(() => {
    if (!sessionCode) {
      setLines([]);
      setConnected(false);
      setTeacherName("Teacher");
      lastTsRef.current     = "";
      joinedOnceRef.current = false;
      connectedRef.current  = false;
    }
  }, [sessionCode]);

  // Stable poll function — reads all volatile values through refs so it
  // never needs to be recreated, which prevents the interval from restarting.
  const pollCaptions = useCallback(async () => {
    const currentToken = tokenRef.current;
    const currentCode  = sessionCodeRef.current;
    if (!currentToken || !currentCode) return;

    try {
      const res = await axios.get(
        `${API_BASE_URL}/cc/messages/?since=${encodeURIComponent(lastTsRef.current)}&session_code=${currentCode}`,
        { headers: { Authorization: `Bearer ${currentToken}` } },
      );
      const msgs: any[] = res.data;
      if (msgs.length > 0) {
        const formatted: CCLine[] = msgs.map((m) => ({
          id:      m.id,
          text:    m.text,
          time:    m.sent_at
            ? new Date(m.sent_at.endsWith("Z") ? m.sent_at : m.sent_at + "Z")
                .toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
            : new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          speaker: m.speaker === "student" ? "student" : "teacher",
          name:    m.sender_name ?? (m.speaker === "student" ? studentNameRef.current : teacherNameRef.current),
        }));

        const firstTeacher = formatted.find(f => f.speaker === "teacher" && f.name);
        if (firstTeacher) setTeacherName(firstTeacher.name);

        setLines((prev) => {
          const confirmed    = new Set(formatted.map((f) => `${f.name}:${f.text}`));
          const withoutDupes = prev.filter(
            (l) => !(l.id.startsWith("local-") && confirmed.has(`${l.name}:${l.text}`)),
          );
          const existingIds = new Set(withoutDupes.map((l) => l.id));
          const newOnly     = formatted.filter((f) => !existingIds.has(f.id));
          return [...withoutDupes, ...newOnly];
        });
        lastTsRef.current = msgs[msgs.length - 1].sent_at;
      }

      if (!connectedRef.current) {
        connectedRef.current = true;
        setConnected(true);
      }

      if (!joinedOnceRef.current) {
        joinedOnceRef.current = true;
        const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        setLines(prev => [
          { id: "event-join-self", text: "You joined the session", speaker: "event", name: "System", time, eventKind: "join" },
          ...prev,
        ]);
      }
    } catch {
      // Only flip to disconnected if we were previously connected.
      // Don't make extra API calls here — useSessionManager handles session status.
      if (connectedRef.current) {
        connectedRef.current = false;
        setConnected(false);
      }
    }
  }, []); // ← no deps: all volatile values are read through refs

  // Ref to always hold the latest pollCaptions so the interval stays stable
  // even if the callback is ever replaced.
  const pollCaptionsRef = useRef(pollCaptions);
  useEffect(() => { pollCaptionsRef.current = pollCaptions; }, [pollCaptions]);

  // Start/stop the polling interval when the session changes.
  // Token changes are handled transparently via tokenRef — no restart needed.
  useEffect(() => {
    if (!sessionCode) return;
    const tick = () => pollCaptionsRef.current();
    tick();
    const iv = setInterval(tick, POLL_MS);
    return () => clearInterval(iv);
  }, [sessionCode]);

  const updateSessionCode = useCallback((code: string | null) => {
    setSessionCode(code);
  }, []);

  return (
    <LiveCCContext.Provider value={{ lines, connected, teacherName, updateSessionCode }}>
      {children}
    </LiveCCContext.Provider>
  );
};
