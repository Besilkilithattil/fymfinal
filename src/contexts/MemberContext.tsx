import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import { supabase } from "@/lib/supabase";

interface MemberUser {
  id: string;
  name: string;
  email: string;
  mobile: string;
  photo?: string;
  memberId: string;
  plan: string;
  status: string;
}

interface MemberContextType {
  user: MemberUser | null;
  isAuthenticated: boolean;
  login: (user: MemberUser) => void;
  logout: () => void;
  loginMethod: "password" | "otp";
  setLoginMethod: (method: "password" | "otp") => void;
  unreadNotifications: number;
  markAllRead: () => void;
}

const MemberContext = createContext<MemberContextType | undefined>(undefined);

export function MemberProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<MemberUser | null>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("syngh-member-user");
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          return null;
        }
      }
    }
    return null;
  });

  const [loginMethod, setLoginMethod] = useState<"password" | "otp">("password");
  const [unreadNotifications, setUnreadNotifications] = useState(4);

  const login = useCallback((userData: MemberUser) => {
    setUser(userData);
    localStorage.setItem("syngh-member-user", JSON.stringify(userData));
  }, []);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    localStorage.clear();
  }, []);

  const markAllRead = useCallback(() => {
    setUnreadNotifications(0);
  }, []);

  return (
    <MemberContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        logout,
        loginMethod,
        setLoginMethod,
        unreadNotifications,
        markAllRead,
      }}
    >
      {children}
    </MemberContext.Provider>
  );
}

export function useMember() {
  const context = useContext(MemberContext);
  if (!context) {
    throw new Error("useMember must be used within a MemberProvider");
  }
  return context;
}