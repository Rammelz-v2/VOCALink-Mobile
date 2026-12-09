import { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";
import { useAuth } from "../contexts/AuthContext";
import { useLiveCC } from "../contexts/LiveCCContext";
import { API_BASE_URL } from "../constants/api";
import { storage } from "../utils/storage";

const SESSION_CODE_KEY = "session_code";

export function useSessionManager() {
  const { token, user }        = useAuth();
  const { updateSessionCode }  = useLiveCC();

  const [sessionCode,    setSessionCode]    = useState<string | null>(null);
  const [joining,        setJoining]        = useState(false);
  const [joinError,      setJoinError]      = useState<string | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);

  const prevTokenRef = useRef<string | null>(null);
  useEffect(() => {
    if (token) prevTokenRef.current = token;
  }, [token]);

  // Restore session code from storage immediately — no network wait.
  // sessionLoading stays true until this resolves so the UI can show a splash.
  useEffect(() => {
    storage.getItem(SESSION_CODE_KEY).then(code => {
      if (code) setSessionCode(code);
      setSessionLoading(false);
    });
  }, []);

  // Keep LiveCCContext in sync
  useEffect(() => {
    updateSessionCode(sessionCode);
  }, [sessionCode]);

  // Presence heartbeat every 30s
  useEffect(() => {
    if (!token) return;
    const ping = () =>
      axios.post(`${API_BASE_URL}/presence/`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    ping();
    const interval = setInterval(ping, 30000);
    return () => clearInterval(interval);
  }, [token]);

  // Auto-restore session on login / app start
  useEffect(() => {
    if (!token) return;
    axios
      .get(`${API_BASE_URL}/sessions/student/current`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then(res => {
        if (res.data?.session_code) setSessionCode(res.data.session_code);
      })
      .catch(() => {});
  }, [token]);

  // Auto-leave session when user signs out
  useEffect(() => {
    if (!user && sessionCode && prevTokenRef.current) {
      axios
        .post(`${API_BASE_URL}/sessions/leave/`, {}, {
          headers: { Authorization: `Bearer ${prevTokenRef.current}` },
        })
        .catch(() => {});
      setSessionCode(null);
      prevTokenRef.current = null;
    }
  }, [user]);

  // Poll to detect when session ends (backend inactivity auto-end).
  // Runs immediately on mount so a stale stored code is cleared right away.
  useEffect(() => {
    if (!token || !sessionCode) return;
    const check = async () => {
      try {
        const res = await axios.get(
          `${API_BASE_URL}/sessions/student?session_code=${sessionCode}`,
          { headers: { Authorization: `Bearer ${token}` }, timeout: 8000 },
        );
        if (!res.data.active) {
          storage.deleteItem(SESSION_CODE_KEY);
          setSessionCode(null);
        }
      } catch {}
    };
    check();
    const interval = setInterval(check, 3000);
    return () => clearInterval(interval);
  }, [token, sessionCode]);

  const joinSession = useCallback(
    async (code: string): Promise<{ ok: boolean; error?: string }> => {
      if (!token) return { ok: false, error: "Not authenticated." };
      setJoining(true);
      setJoinError(null);
      try {
        const res = await axios.post(
          `${API_BASE_URL}/sessions/join/`,
          { code: code.trim().toUpperCase() },
          { headers: { Authorization: `Bearer ${token}` } },
        );
        if (res.data.active || res.data.session_code) {
          setSessionCode(res.data.session_code ?? code.trim().toUpperCase());
          return { ok: true };
        }
        const err = "Session not found. Check the code and try again.";
        setJoinError(err);
        return { ok: false, error: err };
      } catch (e: any) {
        const status = e?.response?.status;
        const err =
          status === 404 || status === 400
            ? "Invalid code. Ask your teacher for the correct code."
            : "Could not connect. Check your internet and try again.";
        setJoinError(err);
        return { ok: false, error: err };
      } finally {
        setJoining(false);
      }
    },
    [token],
  );

  const leaveSession = useCallback(() => {
    if (token) {
      axios
        .post(`${API_BASE_URL}/sessions/leave/`, {}, {
          headers: { Authorization: `Bearer ${token}` },
        })
        .catch(() => {});
    }
    storage.deleteItem(SESSION_CODE_KEY);
    setSessionCode(null);
    setJoinError(null);
  }, [token]);

  return { sessionCode, joining, joinError, joinSession, leaveSession, sessionLoading };
}
