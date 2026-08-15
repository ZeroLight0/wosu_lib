import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api, setToken, getToken } from "../api/client";
import type { PublicUser } from "../api/types";

interface AuthContextValue {
  user: PublicUser | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<PublicUser>;
  register: (input: { fullName: string; email: string; username: string; password: string; phone?: string }) => Promise<PublicUser>;
  logout: () => void;
  refreshUser: (user: PublicUser) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const USER_KEY = "wosu_lib_user";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getToken();
    const stored = localStorage.getItem(USER_KEY);
    if (token && stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        setToken(null);
      }
    }
    setLoading(false);
  }, []);

  function persist(u: PublicUser | null) {
    setUser(u);
    if (u) localStorage.setItem(USER_KEY, JSON.stringify(u));
    else localStorage.removeItem(USER_KEY);
  }

  async function login(username: string, password: string) {
    const res = await api.post<{ user: PublicUser; token: string }>("/auth/login", { username, password });
    setToken(res.token);
    persist(res.user);
    return res.user;
  }

  async function register(input: { fullName: string; email: string; username: string; password: string; phone?: string }) {
    const res = await api.post<{ user: PublicUser; token: string }>("/auth/register", input);
    setToken(res.token);
    persist(res.user);
    return res.user;
  }

  function logout() {
    setToken(null);
    persist(null);
    api.post("/auth/logout").catch(() => undefined);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser: persist }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
