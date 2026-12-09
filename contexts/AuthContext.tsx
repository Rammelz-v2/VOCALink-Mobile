import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { storage } from '../utils/storage';
import { API_BASE_URL } from '../constants/api';

const TOKEN_KEY        = 'auth_token';
const SESSION_CODE_KEY = 'session_code';
const DEVICE_ID_KEY    = 'device_id';
const DISPLAY_NAME_KEY = 'anon_display_name';

async function getOrCreateDeviceId(): Promise<string> {
  let id = await storage.getItem(DEVICE_ID_KEY);
  if (!id) {
    id = Array.from({ length: 16 }, () => Math.floor(Math.random() * 36).toString(36)).join('');
    await storage.setItem(DEVICE_ID_KEY, id);
  }
  return id;
}

export interface User {
  id: number;
  username: string;
  email: string;
  status: "STUDENT" | "TEACHER"; 
  first_name?: string;
  last_name?: string;
  bio?: string;
  
  // Student Specific
  grade_level?: string;
  disability_type?: string;
  teacher_name?: string;
  teacher_id?: number;

  // Teacher Specific
  display_name?: string;
  contact_number?: string;
  room_section?: string;
  department?: string;
  grade_handled?: string;
  organization?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  signup: (username: string, email: string, password: string, fullName?: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  deleteAccount: () => Promise<void>;
  joinAnonymous: (code: string, name: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Global 401 interceptor — if the backend rejects our token (e.g. Render.com
  // redeployed and wiped its SQLite DB), try to silently rejoin the anonymous
  // session so the student never notices the blip. Only fall back to /join if
  // the session itself no longer exists or we have no credentials to rejoin with.
  useEffect(() => {
    let isRejoining = false;

    const id = axios.interceptors.response.use(
      (res) => res,
      async (err) => {
        const originalConfig = err.config as any;
        // Skip if already retried or currently in a rejoin (prevents infinite loops)
        if (err?.response?.status === 401 && !isRejoining && !originalConfig?._retried) {
          const storedCode   = await storage.getItem(SESSION_CODE_KEY);
          const storedDevice = await storage.getItem(DEVICE_ID_KEY);
          const storedName   = await storage.getItem(DISPLAY_NAME_KEY);

          if (storedCode && storedDevice) {
            isRejoining = true;
            try {
              const rejoinRes = await axios.post(
                `${API_BASE_URL}/sessions/join-anonymous/`,
                { code: storedCode, name: storedName || "Student", device_id: storedDevice },
                { timeout: 15000 },
              );
              const { token: newToken, user_id, display_name: newName, session_code } = rejoinRes.data;
              const resolvedName = newName || storedName || "Student";
              await storage.setItem(TOKEN_KEY, newToken);
              if (session_code) await storage.setItem(SESSION_CODE_KEY, session_code);
              setToken(newToken);
              setUser({ id: user_id, username: resolvedName, email: "", status: "STUDENT", first_name: resolvedName });
              isRejoining = false;
              // Replay the original request with the fresh token — the board send
              // succeeds on the first tap without showing an error toast.
              const retryConfig = { ...originalConfig, _retried: true };
              retryConfig.headers = { ...retryConfig.headers, Authorization: `Bearer ${newToken}` };
              return axios(retryConfig);
            } catch {
              isRejoining = false;
              // Session gone or network error — fall through to full logout
            }
          }

          // No session to rejoin, or rejoin failed: clear everything and let
          // route guards redirect to /join.
          await storage.deleteItem(TOKEN_KEY);
          await storage.deleteItem(SESSION_CODE_KEY);
          setToken(null);
          setUser(null);
        }
        return Promise.reject(err);
      },
    );
    return () => axios.interceptors.response.eject(id);
  }, []);

  // On app start, restore saved token and fetch user profile
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const stored = await storage.getItem(TOKEN_KEY);
        if (stored) {
          const res = await axios.get(`${API_BASE_URL}/profile/me`, {
            headers: { Authorization: `Bearer ${stored}` },
          });
          if (res.data.status === "TEACHER") {
            await storage.deleteItem(TOKEN_KEY);
          } else {
            // The interceptor may have swapped in a refreshed token during the request —
            // read back from storage so we don't overwrite the new token with the old one.
            const liveToken = (await storage.getItem(TOKEN_KEY)) ?? stored;
            setToken(liveToken);
            setUser(res.data);
          }
        }
      } catch (error: any) {
        const status = error?.response?.status;
        if (status === 401) {
          // Token invalid (e.g. Render.com redeployed and wiped SQLite).
          // Try to auto-rejoin the last anonymous session before giving up.
          const storedCode   = await storage.getItem(SESSION_CODE_KEY);
          const storedDevice = await storage.getItem(DEVICE_ID_KEY);
          const storedName   = await storage.getItem(DISPLAY_NAME_KEY);
          if (storedCode && storedDevice) {
            try {
              const rejoinRes = await axios.post(
                `${API_BASE_URL}/sessions/join-anonymous/`,
                { code: storedCode, name: storedName || "Student", device_id: storedDevice },
                { timeout: 15000 },
              );
              const { token: newToken, user_id, display_name: newName, session_code } = rejoinRes.data;
              const resolvedName = newName || storedName || "Student";
              await storage.setItem(TOKEN_KEY, newToken);
              if (session_code) await storage.setItem(SESSION_CODE_KEY, session_code);
              setToken(newToken);
              setUser({ id: user_id, username: resolvedName, email: "", status: "STUDENT", first_name: resolvedName });
            } catch {
              // Session gone — clear and let route guard send to /join
              await storage.deleteItem(TOKEN_KEY);
              await storage.deleteItem(SESSION_CODE_KEY);
              setToken(null);
              setUser(null);
            }
          } else {
            await storage.deleteItem(TOKEN_KEY);
            setToken(null);
            setUser(null);
          }
        }
        // Network error (Render sleeping, no internet) — keep the token,
        // the user stays logged in and the app will retry on next action
      } finally {
        setIsLoading(false);
      }
    };
    restoreSession();
  }, []);

  const login = async (identifier: string, password: string) => {
    const response = await axios.post(`${API_BASE_URL}/auth/login/`, { identifier, password });
    const accessToken: string = response.data.access_token;

    const profileRes = await axios.get(`${API_BASE_URL}/profile/me`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (profileRes.data.status === "TEACHER") {
      throw new Error("Teacher accounts are not supported on the mobile app. Please use the VocaLink web dashboard.");
    }

    await storage.setItem(TOKEN_KEY, accessToken);
    setToken(accessToken);
    setUser(profileRes.data);
  };

  const signup = async (username: string, email: string, password: string, fullName?: string) => {
    const [first_name, ...rest] = (fullName ?? '').trim().split(' ');
    const last_name = rest.join(' ');

    const res = await axios.post(`${API_BASE_URL}/auth/register/`, {
      username,
      email,
      password,
      status: 'STUDENT',
      ...(first_name && { first_name }),
      ...(last_name && { last_name }),
    });

    // Return the response data so signup screen can check auto_verified
    return res.data;
  };

  const updateProfile = async (profileData: Partial<User>) => {
    await axios.put(`${API_BASE_URL}/profile/me`, profileData, {
      headers: { Authorization: `Bearer ${token}` },
    });
    setUser((prev) => (prev ? { ...prev, ...profileData } : null));
  };

  const deleteAccount = async () => {
    await axios.delete(`${API_BASE_URL}/profile/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    await logout();
  };

  const logout = async () => {
    await storage.deleteItem(TOKEN_KEY);
    await storage.deleteItem(SESSION_CODE_KEY);
    setToken(null);
    setUser(null);
  };

  const joinAnonymous = async (code: string, name: string) => {
    const deviceId = await getOrCreateDeviceId();
    const res = await axios.post(
      `${API_BASE_URL}/sessions/join-anonymous/`,
      { code, name: name.trim(), device_id: deviceId },
      { timeout: 90000 },
    );
    const { token: accessToken, user_id, display_name, session_code } = res.data;
    const resolvedName = display_name || name.trim() || "Student";
    await storage.setItem(TOKEN_KEY, accessToken);
    await storage.setItem(SESSION_CODE_KEY, session_code);  // persist so board unlocks instantly
    await storage.setItem(DISPLAY_NAME_KEY, resolvedName);  // persist for auto-rejoin
    setToken(accessToken);
    setUser({ id: user_id, username: resolvedName, email: "", status: "STUDENT", first_name: resolvedName });
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, signup, logout, updateProfile, deleteAccount, joinAnonymous }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
