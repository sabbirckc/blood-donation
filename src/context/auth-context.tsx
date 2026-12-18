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
  loginWithGoogle: (callbackURL?: string) => Promise<void>;
  register: (input: RegisterInput) => Promise<UserProfile>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<UserProfile | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const syncTokenAndLoadProfile = useCallback(async (): Promise<UserProfile | null> => {
    const sessionRes = await authClient.getSession();
    if (!sessionRes.data?.user) {
      clearStoredToken();
      setUser(null);
      return null;
    }

    const tokenRes = await authClient.token();
    const jwtToken = tokenRes.data?.token;
    if (jwtToken) {
      setStoredToken(jwtToken);
    }

    try {
      const backendData = await apiFetch<{ user: UserProfile }>("/api/users/me", {
        cache: "no-store",
      });
      setUser(backendData.user);
      return backendData.user;
    } catch {
      // Fallback to BetterAuth session user if Express is temporarily unreachable
      const su = sessionRes.data.user as {
        id: string;
        name: string;
        email: string;
        image?: string | null;
        role?: string;
        status?: string;
        bloodGroup?: string;
        district?: string;
        upazila?: string;
      };
      const fallbackUser: UserProfile = {
        id: su.id,
        name: su.name || "",
        email: su.email || "",
        avatar: su.image || "",
        role: (su.role as UserProfile["role"]) || "donor",
        status: (su.status as UserProfile["status"]) || "active",
        bloodGroup: su.bloodGroup || "",
        district: su.district || "",
        upazila: su.upazila || "",
      };
      setUser(fallbackUser);
      return fallbackUser;
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      return await syncTokenAndLoadProfile();
    } catch {
      clearStoredToken();
      setUser(null);
      return null;
    }
  }, [syncTokenAndLoadProfile]);

  useEffect(() => {
    let active = true;

    async function bootstrapSession() {
      try {
        await syncTokenAndLoadProfile();
      } catch {
        if (!active) return;
        clearStoredToken();
        setUser(null);
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void bootstrapSession();

    return () => {
      active = false;
    };
  }, [syncTokenAndLoadProfile]);

  const login = useCallback(
    async (email: string, password: string) => {
      const result = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (result.error) {
        throw new Error(result.error.message || "Invalid email or password");
      }

      const profile = await syncTokenAndLoadProfile();
      if (!profile) {
        throw new Error("Could not establish authenticated session");
      }
      return profile;
    },
    [syncTokenAndLoadProfile]
  );

  const register = useCallback(
    async (input: RegisterInput) => {
      const result = await authClient.signUp.email({
        email: input.email.trim(),
        password: input.password,
        name: input.name.trim(),
        image: input.avatar,
        bloodGroup: input.bloodGroup,
        district: input.district,
        upazila: input.upazila,
      });

      if (result.error) {
        throw new Error(result.error.message || "Registration failed");
      }

      const profile = await syncTokenAndLoadProfile();
      if (!profile) {
        throw new Error("Account created, but session could not be loaded");
      }
      return profile;
    },
    [syncTokenAndLoadProfile]
  );

  const loginWithGoogle = useCallback(async (callbackURL = "/dashboard") => {
    const result = await authClient.signIn.social({
      provider: "google",
      callbackURL,
    });
    if (result?.error) {
      throw new Error(result.error.message || "Google sign-in failed");
    }
  }, []);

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
      value={{
        user,
        isLoading,
        login,
        loginWithGoogle,
        register,
        logout,
        refreshUser,
      }}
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
