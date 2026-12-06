"use client";

import React, { useEffect } from "react";
import { useAuthStore } from "@/store/useAuthStore";

interface AuthHydrationProviderProps {
  children: React.ReactNode;
}

/**
 * Ensures persisted auth state is rehydrated and syncs the middleware session cookie
 * without blocking SSR HTML rendering.
 */
export const AuthHydrationProvider: React.FC<AuthHydrationProviderProps> = ({
  children,
}) => {
  useEffect(() => {
    const token = useAuthStore.getState().accessToken;
    if (token && typeof window !== "undefined") {
      const isHttps = window.location.protocol === "https:";
      const secureFlag = isHttps ? "; Secure" : "";
      document.cookie = `auramarket-session=${token}; path=/; max-age=86400; SameSite=Lax${secureFlag}`;
    }
  }, []);

  return <>{children}</>;
};
