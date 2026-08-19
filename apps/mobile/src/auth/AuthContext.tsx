import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import * as SecureStore from "expo-secure-store";
import { api, ApiError } from "../api/client";
import { AuthResponse } from "../api/types";

const TOKEN_KEY = "footyiq_token";

type AuthUser = AuthResponse["user"];

interface AuthContextValue {
  token: string | null;
  user: AuthUser | null;
  isLoading: boolean; // true only while restoring a stored session on app launch
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, displayName?: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Restore a previously stored session so the person doesn't have to
  // log in again every time they reopen the app.
  useEffect(() => {
    (async () => {
      try {
        const stored = await SecureStore.getItemAsync(TOKEN_KEY);
        if (stored) {
          setToken(stored);
          const me = await api.get<{ userId: string; email: string }>("/auth/me", stored);
          setUser({ id: me.userId, email: me.email, displayName: null });
        }
      } catch {
        // Stored token is invalid/expired — fall through to logged-out state
        await SecureStore.deleteItemAsync(TOKEN_KEY);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  async function handleAuthSuccess(res: AuthResponse) {
    await SecureStore.setItemAsync(TOKEN_KEY, res.accessToken);
    setToken(res.accessToken);
    setUser(res.user);
  }

  async function login(email: string, password: string) {
    setError(null);
    try {
      const res = await api.post<AuthResponse>("/auth/login", { email, password });
      await handleAuthSuccess(res);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Couldn't reach the server. Check your connection.");
      throw e;
    }
  }

  async function register(email: string, password: string, displayName?: string) {
    setError(null);
    try {
      const res = await api.post<AuthResponse>("/auth/register", { email, password, displayName });
      await handleAuthSuccess(res);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Couldn't reach the server. Check your connection.");
      throw e;
    }
  }

  async function logout() {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ token, user, isLoading, error, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
