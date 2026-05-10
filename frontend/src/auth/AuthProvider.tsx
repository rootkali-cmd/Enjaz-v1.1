import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "../api/client";
import type { AdminUser } from "../types";

interface AuthContextValue {
  token: string | null;
  user: AdminUser | null;
  login: (email: string, password: string) => Promise<void>;
  bootstrap: (payload: {
    email: string;
    password: string;
    full_name: string;
    clinic_name: string;
    specialty: string;
    timezone: string;
  }) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const STORAGE_KEY = "clinic-booking-token";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(STORAGE_KEY));
  const [user, setUser] = useState<AdminUser | null>(null);

  useEffect(() => {
    if (!token) {
      setUser(null);
      return;
    }
    api
      .me(token)
      .then(setUser)
      .catch(() => {
        localStorage.removeItem(STORAGE_KEY);
        setToken(null);
      });
  }, [token]);

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      user,
      login: async (email, password) => {
        const response = await api.login(email, password);
        localStorage.setItem(STORAGE_KEY, response.access_token);
        setToken(response.access_token);
      },
      bootstrap: async (payload) => {
        const response = await api.bootstrap(payload);
        localStorage.setItem(STORAGE_KEY, response.access_token);
        setToken(response.access_token);
      },
      logout: () => {
        localStorage.removeItem(STORAGE_KEY);
        setToken(null);
        setUser(null);
      }
    }),
    [token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
