import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  UserCredential,
} from "firebase/auth";
import { auth } from "../../shared/firebase/firebase";

export async function signInWithEmail(email: string, password: string): Promise<UserCredential> {
  if (!email || !password) throw new Error("Email and password are required.");
  return await signInWithEmailAndPassword(auth, email, password);
}

export async function signUpWithEmail(email: string, password: string): Promise<UserCredential> {
  if (!email || !password) throw new Error("Email and password are required.");
  if (password.length < 6) throw new Error("Password must be at least 6 characters.");
  return await createUserWithEmailAndPassword(auth, email, password);
}

export async function signOutApp(): Promise<void> {
  await signOut(auth);
}
