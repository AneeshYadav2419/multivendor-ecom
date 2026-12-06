import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "CUSTOMER" | "VENDOR" | "ADMIN";
  createdAt: string;
}

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;

  setUser: (user: AuthUser | null) => void;
  setAccessToken: (token: string | null) => void;
  logout: () => void;
}

function syncSessionCookie(token: string | null) {
  if (typeof window === "undefined") return;
  const isHttps = window.location.protocol === "https:";
  const secureFlag = isHttps ? "; Secure" : "";
  if (token) {
    document.cookie = `auramarket-session=${token}; path=/; max-age=86400; SameSite=Lax${secureFlag}`;
  } else {
    document.cookie = `auramarket-session=; path=/; max-age=0; SameSite=Lax${secureFlag}`;
  }
}

/**
 * AUTH STORE (Single Source of Truth)
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,

      setUser: (user) => set({ user }),

      setAccessToken: (accessToken) => {
        set({ accessToken });
        syncSessionCookie(accessToken);
      },

      logout: () => {
        set({
          user: null,
          accessToken: null,
        });
        syncSessionCookie(null);
      },
    }),
    {
      name: "auramarket-auth",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
      }),
    }
  )
);
