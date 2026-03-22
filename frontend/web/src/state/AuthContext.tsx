import React, { createContext, useContext, useMemo, useState } from "react";
import { createHttpClient } from "../api/http";
import { AUTH_BASE_URL } from "../config";
import axios from "axios";

type Role = "ADMIN" | "CUSTOMER";

type AuthState = {
  token: string | null;
  role: Role | null;
  name: string | null;
  email: string | null;
  userId: number | null;
};

type AuthContextValue = AuthState & {
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, role?: Role) => Promise<void>;
  logout: () => void;
  authHttp: ReturnType<typeof createHttpClient>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const STORAGE_KEY = "eventzen.auth";

function loadInitial(): AuthState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { token: null, role: null, name: null, email: null, userId: null };
    return JSON.parse(raw) as AuthState;
  } catch {
    return { token: null, role: null, name: null, email: null, userId: null };
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>(loadInitial);

  const authHttp = useMemo(() => createHttpClient(() => state.token), [state.token]);

  async function login(email: string, password: string) {
    const res = await axios.post(`${AUTH_BASE_URL}/api/auth/login`, { email, password });
    const next: AuthState = {
      token: res.data.token,
      role: res.data.role,
      name: res.data.name,
      email: res.data.email,
      userId: res.data.userId,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setState(next);
  }

  async function register(name: string, email: string, password: string, role: Role = "CUSTOMER") {
    const res = await axios.post(`${AUTH_BASE_URL}/api/auth/register`, { name, email, password, role });
    const next: AuthState = {
      token: res.data.token,
      role: res.data.role,
      name: res.data.name,
      email: res.data.email,
      userId: res.data.userId,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setState(next);
  }

  function logout() {
    localStorage.removeItem(STORAGE_KEY);
    setState({ token: null, role: null, name: null, email: null, userId: null });
  }

  const value: AuthContextValue = { ...state, login, register, logout, authHttp };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

