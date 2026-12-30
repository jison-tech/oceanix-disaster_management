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
