import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { supabase } from "../../shared/supabase/client";
import { getUserProfile, UserProfileDoc } from "../profile/userService";

export type Role = UserProfileDoc["role"];
export type Profile = UserProfileDoc;
export type AppRole = "citizen" | "volunteer";

export type AuthUser = { uid: string; email: string | null; displayName: string | null };

type AuthCtx = {
  user: AuthUser | null;
  profile: Profile | null;

  // True until the stored session and the signed-in user's profile are loaded
  authLoading: boolean;

  // Convenience role in lowercase to simplify routing
  role: AppRole | null;

  refreshProfile: () => Promise<void>;
};

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // undefined = stored session not read yet
  const [user, setUser] = useState<AuthUser | null | undefined>(undefined);
  const [loaded, setLoaded] = useState<{ uid: string; profile: Profile | null } | null>(null);
  const uid = user?.uid;

  useEffect(() => {
    // Keep this callback synchronous: calling Supabase inside it can deadlock.
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const next = session?.user;
      setUser((prev) => {
        if (!next) return null;
        if (prev?.uid === next.id) return prev;
        return { uid: next.id, email: next.email ?? null, displayName: null };
      });
      if (!next) setLoaded(null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const loadProfile = (id: string, isCurrent: () => boolean = () => true) =>
    getUserProfile(id)
      .then((profile) => {
        if (isCurrent()) setLoaded({ uid: id, profile });
      })
      .catch((e: any) => {
        console.log("Failed to load profile:", e?.message ?? e);
        // Keep the profile we already have for this user
        if (isCurrent()) {
          setLoaded((prev) => (prev?.uid === id ? prev : { uid: id, profile: null }));
        }
      });

  useEffect(() => {
    if (!uid) return;
    let active = true;
    loadProfile(uid, () => active);
    return () => {
      active = false;
    };
  }, [uid]);

  const profile = uid && loaded?.uid === uid ? loaded.profile : null;
  const authLoading = user === undefined || (!!uid && loaded?.uid !== uid);

  const role: AppRole | null = useMemo(() => {
    if (!profile) return null;
    return profile.role === "VOLUNTEER" ? "volunteer" : "citizen";
  }, [profile]);

  const value = useMemo<AuthCtx>(
    () => ({
      user: user ?? null,
      profile,
      authLoading,
      role,
      refreshProfile: async () => {
        if (uid) await loadProfile(uid);
      },
    }),
    [user, profile, authLoading, role, uid],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth must be used inside AuthProvider");
  return v;
}
