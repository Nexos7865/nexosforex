"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  fullName: string;
  avatarUrl: string;
  role: "user" | "admin";
  invitationCodeUsed?: string;
  myReferralCode: string;
  usdtBalance: number;
  lockedMargin: number;
  phone: string;
  country: string;
  kycStatus: "not_submitted" | "pending" | "verified" | "rejected";
  twoFactorEnabled: boolean;
  status: string;
}

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  login: (credentials: { identifier: string; password?: string }) => Promise<{ success: boolean; error?: string }>;
  register: (data: { username: string; email: string; password: string; invitationCode: string; fullName?: string }) => Promise<{ success: boolean; error?: string }>;
  quickDemoLogin: (role: "user" | "admin") => Promise<void>;
  logout: () => void;
  refreshUserData: () => Promise<void>;
  updateBalanceLocally: (usdtChange: number, marginChange?: number) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function readStoredUserId() {
  if (typeof window === "undefined") return null;

  const cookieValue = document.cookie
    .split("; ")
    .find((item) => item.startsWith("nexos_user_id="))
    ?.split("=")
    .slice(1)
    .join("=");

  return (
    cookieValue ||
    localStorage.getItem("nexos_user_id") ||
    sessionStorage.getItem("nexos_user_id") ||
    null
  );
}

function readStoredUserProfile(): UserProfile | null {
  if (typeof window === "undefined") return null;

  try {
    const storedProfile = localStorage.getItem("nexos_user_profile");
    if (!storedProfile) return null;
    return JSON.parse(storedProfile) as UserProfile;
  } catch {
    return null;
  }
}

function persistUserSession(userId: string, userProfile?: UserProfile | null) {
  if (typeof window === "undefined") return;

  localStorage.setItem("nexos_user_id", userId);
  sessionStorage.setItem("nexos_user_id", userId);
  document.cookie = `nexos_user_id=${userId}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;

  if (userProfile) {
    localStorage.setItem("nexos_user_profile", JSON.stringify(userProfile));
  } else {
    localStorage.removeItem("nexos_user_profile");
  }
}

function clearUserSession() {
  if (typeof window === "undefined") return;

  localStorage.removeItem("nexos_user_id");
  localStorage.removeItem("nexos_user_profile");
  sessionStorage.removeItem("nexos_user_id");
  document.cookie = "nexos_user_id=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(() => readStoredUserProfile());
  const [isLoading, setIsLoading] = useState(() => !readStoredUserProfile());

  // Load user on start from persistent storage or API
  useEffect(() => {
    async function initUser() {
      try {
        const storedId = readStoredUserId();

        if (storedId) {
          const storedProfile = readStoredUserProfile();
          if (storedProfile) {
            setUser(storedProfile);
          }

          const res = await fetch(`/api/auth/me?userId=${storedId}`);
          if (res.ok) {
            const data = await res.json();
            if (data.user) {
              setUser(data.user);
              persistUserSession(data.user.id, data.user);
            } else {
              clearUserSession();
              setUser(null);
            }
          }
        } else {
          clearUserSession();
          setUser(null);
        }
      } catch (err) {
        console.error("Auth init error:", err);
      } finally {
        setIsLoading(false);
      }
    }
    initUser();

    const handleWindowFocus = () => {
      void initUser();
    };

    window.addEventListener("focus", handleWindowFocus);
    window.addEventListener("storage", handleWindowFocus);

    return () => {
      window.removeEventListener("focus", handleWindowFocus);
      window.removeEventListener("storage", handleWindowFocus);
    };
  }, []);

  const refreshUserData = async () => {
    if (!user?.id) return;
    try {
      const res = await fetch(`/api/auth/me?userId=${user.id}`);
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          setUser(data.user);
          persistUserSession(data.user.id, data.user);
        }
      }
    } catch (err) {
      console.error("Error refreshing user:", err);
    }
  };

  const updateBalanceLocally = (usdtChange: number, marginChange: number = 0) => {
    if (!user) return;
    setUser(prev => {
      if (!prev) return null;
      return {
        ...prev,
        usdtBalance: Math.max(0, Number(prev.usdtBalance) + usdtChange),
        lockedMargin: Math.max(0, Number(prev.lockedMargin) + marginChange),
      };
    });
  };

  const login = async (credentials: { identifier: string; password?: string }) => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });

      const data = await res.json();
      if (res.ok && data.user) {
        setUser(data.user);
        persistUserSession(data.user.id);
        return { success: true };
      } else {
        return { success: false, error: data.error || "Invalid login credentials." };
      }
    } catch (err: any) {
      return { success: false, error: err.message || "Failed to login. Please try again." };
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (formData: { username: string; email: string; password: string; invitationCode: string; fullName?: string }) => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (res.ok && data.user) {
        setUser(data.user);
        persistUserSession(data.user.id);
        return { success: true };
      } else {
        return { success: false, error: data.error || "Registration failed." };
      }
    } catch (err: any) {
      return { success: false, error: err.message || "Failed to register. Please check your details." };
    } finally {
      setIsLoading(false);
    }
  };

  const quickDemoLogin = async (role: "user" | "admin") => {
    setIsLoading(true);
    const identifier = role === "admin" ? "admin@nexosforex.com" : "trader@nexosforex.com";
    const password = role === "admin" ? "admin123" : "trader123";
    await login({ identifier, password });
    setIsLoading(false);
  };

  const logout = () => {
    setUser(null);
    clearUserSession();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        register,
        quickDemoLogin,
        logout,
        refreshUserData,
        updateBalanceLocally,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
