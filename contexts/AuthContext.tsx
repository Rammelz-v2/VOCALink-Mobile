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
  status: 'STUDENT';
  first_name?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  logout: () => Promise<void>;
  joinAnonymous: (code: string, name: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser]       = useState<User | null>(null);
  const [token, setToken]     = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Global 401 interceptor — if the backend rejects our token (e.g. Render.com
  // redeployed and wiped its SQLite DB), try to silently rejoin the anonymous
  // session so the student never notices the blip.
  useEffect(() => {
    let isRejoining = false;

    const id = axios.interceptors.response.use(
      (res) => res,
      async (err) => {
        const originalConfig = err.config as any;
        if (err?.response?.status === 401 && !isRejoining && !originalConfig?._retried) {
          const storedCode   = await storage.getItem(SESSION_CODE_KEY);
          const storedDevice = await storage.getItem(DEVICE_ID_KEY);
          const storedName   = await storage.getItem(DISPLAY_NAME_KEY);

          if (storedCode && storedDevice) {
            isRejoining = true;
            try {
              const rejoinRes = await axios.post(
                `${API_BASE_URL}/sessions/join-anonymous/`,
                { code: storedCode, name: storedName || 'Student', device_id: storedDevice },
                { timeout: 15000 },
              );
              const { token: newToken, user_id, display_name: newName, session_code } = rejoinRes.data;
              const resolvedName = newName || storedName || 'Student';
              await storage.setItem(TOKEN_KEY, newToken);
              if (session_code) await storage.setItem(SESSION_CODE_KEY, session_code);
              setToken(newToken);
              setUser({ id: user_id, username: resolvedName, email: '', status: 'STUDENT', first_name: resolvedName });
              isRejoining = false;
              const retryConfig = { ...originalConfig, _retried: true };
              retryConfig.headers = { ...retryConfig.headers, Authorization: `Bearer ${newToken}` };
              return axios(retryConfig);
            } catch {
              isRejoining = false;
            }
          }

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

  // On app start, restore token and display name from storage.
  // No network call needed — the interceptor handles stale tokens on first use.
  useEffect(() => {
    const restoreSession = async () => {
      const stored     = await storage.getItem(TOKEN_KEY);
      const storedName = await storage.getItem(DISPLAY_NAME_KEY);
      if (stored) {
        setToken(stored);
        if (storedName) {
          setUser({ id: 0, username: storedName, email: '', status: 'STUDENT', first_name: storedName });
        }
      }
      setIsLoading(false);
    };
    restoreSession();
  }, []);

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
    const resolvedName = display_name || name.trim() || 'Student';
    await storage.setItem(TOKEN_KEY, accessToken);
    await storage.setItem(SESSION_CODE_KEY, session_code);
    await storage.setItem(DISPLAY_NAME_KEY, resolvedName);
    setToken(accessToken);
    setUser({ id: user_id, username: resolvedName, email: '', status: 'STUDENT', first_name: resolvedName });
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, logout, joinAnonymous }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
