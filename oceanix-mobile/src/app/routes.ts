export const ROUTES = {
  Intro: "Intro",
  About: "About",
  SignIn: "SignIn",
  SignUp: "SignUp",

  CitizenTabs: "CitizenTabs",
  CitizenStack: "CitizenStack",
  VolunteerStack: "VolunteerStack",
  VolunteerPending: "VolunteerPending",

  // Citizen screens
  Home: "Home",
  Alerts: "Alerts",
  Reports: "Reports",
  Search: "Search",
  Shelters: "Shelters",
  Essentials: "Essentials",
  MissingPeople: "MissingPeople",
  EmergencyContact: "EmergencyContact",
  Help: "Help",
  Profile: "Profile",
} as const;

export type RouteName = (typeof ROUTES)[keyof typeof ROUTES];
