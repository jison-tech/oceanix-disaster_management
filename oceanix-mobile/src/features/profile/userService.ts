import { supabase } from "../../shared/supabase/client";
import type { SavedCity, UserProfileDoc } from "./types";

export type { SavedCity, UserProfileDoc, UserRole, VolunteerStatus } from "./types";

export async function getUserProfile(uid: string): Promise<UserProfileDoc | null> {
  const { data, error } = await supabase.from("profiles").select("*").eq("id", uid).maybeSingle();
  if (error) throw error;
  if (!data) return null;

  const profile: UserProfileDoc = {
    uid: data.id,
    role: data.role === "volunteer" ? "VOLUNTEER" : "CITIZEN",
    fullName: data.full_name,
    email: data.email,
    phone: data.phone,
    location: { city: data.city, district: data.district, state: data.state },
    savedCities: data.saved_cities,
    createdAt: data.created_at,
  };

  if (profile.role === "VOLUNTEER") {
    const request = await supabase
      .from("volunteer_requests")
      .select("status")
      .eq("user_id", uid)
      .maybeSingle();
    if (request.error) throw request.error;
    profile.volunteerStatus = request.data?.status ?? "pending";
    profile.verified = profile.volunteerStatus === "approved";
  }

  return profile;
}

export async function getSavedCities(uid: string): Promise<SavedCity[]> {
  const profile = await getUserProfile(uid);
  return profile?.savedCities ?? [];
}

async function updateSavedCities(uid: string, change: (cities: SavedCity[]) => SavedCity[]) {
  const cities = await getSavedCities(uid);
  const { error } = await supabase
    .from("profiles")
    .update({ saved_cities: change(cities) })
    .eq("id", uid);
  if (error) throw error;
}

const isSameCity = (a: SavedCity, b: SavedCity) =>
  a.name === b.name && a.latitude === b.latitude && a.longitude === b.longitude;

export async function addSavedCity(uid: string, city: SavedCity) {
  await updateSavedCities(uid, (cities) => [...cities.filter((c) => !isSameCity(c, city)), city]);
}

export async function removeSavedCity(uid: string, city: SavedCity) {
  await updateSavedCities(uid, (cities) => cities.filter((c) => !isSameCity(c, city)));
}
