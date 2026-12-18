"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  apiFetch,
  clearStoredToken,
  getStoredToken,
  setStoredToken,
} from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import type { UserProfile } from "@/lib/types";

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  avatar: string;
  bloodGroup: string;
  district: string;
  upazila: string;
}

interface AuthContextValue {
  user: UserProfile | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<UserProfile>;
  register: (input: RegisterInput) => Promise<UserProfile>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<UserProfile | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const exchangeSessionForJwt = useCallback(async () => {
    const data = await apiFetch<{ token: string; user: UserProfile }>(
      "/api/jwt/issue",
      { method: "POST" }
    );
    setStoredToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const data = await apiFetch<{ user: UserProfile; token?: string }>(
        "/api/jwt/me",
        { cache: "no-store" }
      );
      if (data.token) {
        setStoredToken(data.token);
      }
      setUser(data.user);
      return data.user;
    } catch {
      clearStoredToken();
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function bootstrapSession() {
      try {
        const token = getStoredToken();
        if (token) {
          const data = await apiFetch<{ user: UserProfile; token?: string }>(
            "/api/jwt/me",
            { cache: "no-store" }
          );
          if (!active) return;
          if (data.token) setStoredToken(data.token);
          setUser(data.user);
          return;
        }

        // Fall back to BetterAuth session cookie if no JWT in storage
        const issued = await apiFetch<{ token: string; user: UserProfile }>(
          "/api/jwt/issue",
          { method: "POST" }
        );
        if (!active) return;
        setStoredToken(issued.token);
        setUser(issued.user);
      } catch {
        if (!active) return;
        clearStoredToken();
        setUser(null);
      } finally {
        if (active) setIsLoading(false);
      }
    }

    bootstrapSession();

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const result = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (result.error) {
        throw new Error(result.error.message || "Invalid email or password");
      }

      return await exchangeSessionForJwt();
    },
    [exchangeSessionForJwt]
  );

  const register = useCallback(
    async (input: RegisterInput) => {
      const signUpPayload = {
        email: input.email.trim(),
        password: input.password,
        name: input.name.trim(),
        image: input.avatar,
        bloodGroup: input.bloodGroup,
        district: input.district,
        upazila: input.upazila,
      };

      const result = await authClient.signUp.email(
        signUpPayload as Parameters<typeof authClient.signUp.email>[0]
      );

      if (result.error) {
        throw new Error(result.error.message || "Registration failed");
      }

      return await exchangeSessionForJwt();
    },
    [exchangeSessionForJwt]
  );

  const logout = useCallback(async () => {
    try {
      await authClient.signOut();
    } catch {
      // continue clearing local state even if network fails
    } finally {
      clearStoredToken();
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, isLoading, login, register, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
