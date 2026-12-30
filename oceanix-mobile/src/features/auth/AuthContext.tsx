import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../../shared/firebase/firebase";

export type Role = "CITIZEN" | "VOLUNTEER";

export type Profile = {
  uid: string;
  role: Role;
  fullName?: string;
  email?: string;
  phone?: string;

  // volunteer approval flow (admin-controlled in web)
  verified?: boolean; // true => approved
  volunteerStatus?: "pending" | "approved" | "rejected";
};

export type AppRole = "citizen" | "volunteer";

type AuthCtx = {
  user: User | null;
  profile: Profile | null;

  // Canonical loading flag for auth bootstrap + profile fetch
  authLoading: boolean;

  // Convenience role in lowercase to simplify routing
  role: AppRole | null;

  refreshProfile: () => Promise<void>;
};

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const refreshProfile = async () => {
    const current = auth.currentUser;
    if (!current) {
      setProfile(null);
      return;
    }

    const ref = doc(db, "users", current.uid);
    const snap = await getDoc(ref);

    if (!snap.exists()) {
      // default profile if not found
      setProfile({
        uid: current.uid,
        role: "CITIZEN",
        verified: true,
        volunteerStatus: "approved",
      });
      return;
    }

    setProfile(snap.data() as Profile);
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      try {
        if (u) await refreshProfile();
        else setProfile(null);
      } finally {
        setAuthLoading(false);
      }
    });

    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const role: AppRole | null = useMemo(() => {
    if (!user || !profile?.role) return null;
    return profile.role === "VOLUNTEER" ? "volunteer" : "citizen";
  }, [user, profile?.role]);

  const value = useMemo<AuthCtx>(
    () => ({ user, profile, authLoading, role, refreshProfile }),
    [user, profile, authLoading, role],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth must be used inside AuthProvider");
  return v;
}
