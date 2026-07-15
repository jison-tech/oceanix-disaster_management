import {
  arrayRemove,
  arrayUnion,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { db } from "./firebase/firebase";

export type UserRole = "CITIZEN" | "VOLUNTEER";
export type VolunteerStatus = "pending" | "approved" | "rejected";

export type SavedCity = {
  name: string;
  latitude: number;
  longitude: number;
};

export type UserProfileDoc = {
  uid: string;
  role: UserRole;
  fullName: string;
  email: string;
  phone: string;
  location: { city: string; district: string; state: string };
  volunteerStatus?: VolunteerStatus;
  verified?: boolean;
  savedCities?: SavedCity[];
  createdAt?: any;
};

export async function createCitizenUser(
  uid: string,
  payload: {
    fullName: string;
    email: string;
    phone: string;
    location: { city: string; district: string; state: string };
  }
) {
  const ref = doc(db, "users", uid);
  const data: UserProfileDoc = {
    uid,
    role: "CITIZEN",
    fullName: payload.fullName,
    email: payload.email,
    phone: payload.phone,
    location: payload.location,
    savedCities: [],
    createdAt: serverTimestamp(),
  };
  await setDoc(ref, data, { merge: true });
}

export async function createVolunteerUserAndRequest(
  uid: string,
  payload: {
    fullName: string;
    email: string;
    phone: string;
    location: { city: string; district: string; state: string };
    volunteer: {
      skills: string[];
      availability: string;
      emergencyContact: { name: string; phone: string };
      consent: boolean;
    };
  }
) {
  // Profile for routing + status
  const userRef = doc(db, "users", uid);
  const userData: UserProfileDoc = {
    uid,
    role: "VOLUNTEER",
    fullName: payload.fullName,
    email: payload.email,
    phone: payload.phone,
    location: payload.location,
    volunteerStatus: "pending",
    verified: false,
    savedCities: [],
    createdAt: serverTimestamp(),
  };
  await setDoc(userRef, userData, { merge: true });

  // Request doc for admin approval (use uid as request id)
  const reqRef = doc(db, "volunteerRequests", uid);
  await setDoc(
    reqRef,
    {
      uid,
      fullName: payload.fullName,
      email: payload.email,
      phone: payload.phone,
      location: payload.location,
      skills: payload.volunteer.skills,
      availability: payload.volunteer.availability,
      emergencyContact: payload.volunteer.emergencyContact,
      consent: payload.volunteer.consent,
      status: "pending",
      reviewedBy: null,
      reviewedAt: null,
      createdAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function getUserProfile(uid: string): Promise<UserProfileDoc | null> {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return snap.data() as UserProfileDoc;
}

export async function getSavedCities(uid: string): Promise<SavedCity[]> {
  const prof = await getUserProfile(uid);
  return prof?.savedCities ?? [];
}

export async function addSavedCity(uid: string, city: SavedCity) {
  const ref = doc(db, "users", uid);
  await updateDoc(ref, { savedCities: arrayUnion(city) });
}

export async function removeSavedCity(uid: string, city: SavedCity) {
  const ref = doc(db, "users", uid);
  await updateDoc(ref, { savedCities: arrayRemove(city) });
}