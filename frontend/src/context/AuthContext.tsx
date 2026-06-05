"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { auth, db } from "@/lib/firebase";
import {
    onAuthStateChanged,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    User as FirebaseUser,
} from "firebase/auth";
import { doc, getDoc, setDoc, collection, query, where, getDocs, serverTimestamp, Timestamp } from "firebase/firestore";

interface User {
    uid: string;
    name: string;
    email: string;
    role: "admin" | "user";
    lastLogin?: Timestamp;
    createdAt?: Timestamp;
}

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (username: string, password: string) => Promise<void>;
    register: (name: string, email: string, password: string, role?: "admin" | "user") => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
    children,
}) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        console.log("AuthProvider MOUNTED");
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                // Fetch user data from Firestore
                const userDocRef = doc(db, "users", firebaseUser.uid);
                const userDoc = await getDoc(userDocRef);
                if (userDoc.exists()) {
                    const userData = userDoc.data() as User;
                    // Update lastLogin and potentially heal missing role
                    const updateData: { role?: "admin" | "user", lastLogin: any } = {
                        lastLogin: serverTimestamp()
                    };
                    if (!userData.role) {
                        console.log("Healing profile: Missing role field");
                        updateData.role = "user";
                    }
                    await setDoc(userDocRef, updateData, { merge: true });

                    // Re-fetch or update local state with the new lastLogin and potentially healed role
                    const updatedUserData = {
                        ...userData,
                        role: userData.role || "user", // Ensure role is set for local state
                        lastLogin: Timestamp.now() // Use client-side timestamp for immediate local state update
                    };
                    setUser({ ...updatedUserData, uid: firebaseUser.uid });
                } else {
                    // Fallback: If firestore doc doesn't exist (e.g., deleted or registration error), create it now.
                    // This is "healing" the profile.
                    const newUserData: User = {
                        uid: firebaseUser.uid,
                        email: firebaseUser.email || "",
                        name: firebaseUser.displayName || "User",
                        role: "user",
                        lastLogin: Timestamp.now() // Use client-side timestamp for immediate local state update
                    };

                    // Allow setDoc to run in background or await it if critical.
                    // We'll await to ensure state is consistent.
                    try {
                        await setDoc(userDocRef, {
                            name: newUserData.name,
                            email: newUserData.email,
                            role: newUserData.role,
                            lastLogin: serverTimestamp() // Use serverTimestamp for Firestore
                        });
                        setUser(newUserData);
                    } catch (err) {
                        console.error("Failed to auto-create user profile:", err);
                        // Still set local state so app works minimally
                        setUser(newUserData);
                    }
                }
            } else {
                setUser(null);
            }
            setLoading(false);
        });

        return () => {
            console.log("AuthProvider UNMOUNTING");
            unsubscribe();
        };
    }, []);

    const login = async (usernameOrEmail: string, password: string) => {
        try {
            let email = usernameOrEmail;

            // If input is NOT an email (no @), look it up by username
            if (!usernameOrEmail.includes("@")) {
                const usersRef = collection(db, "users");
                const q = query(usersRef, where("name", "==", usernameOrEmail));
                const querySnapshot = await getDocs(q);

                if (querySnapshot.empty) {
                    throw new Error("Username not found. Try logging in with your Email.");
                }

                const userDoc = querySnapshot.docs[0];
                email = userDoc.data().email;
            }

            // Login with the resolved email
            await signInWithEmailAndPassword(auth, email, password);
            router.push("/");
        } catch (error) {
            console.error("Login Error:", error);
            throw error; // Re-throw to be handled by the UI
        }
    };

    const register = async (name: string, email: string, password: string, role: "admin" | "user" = "user") => {
        // Direct creation to avoid query issues
        const userCredential = await createUserWithEmailAndPassword(
            auth,
            email,
            password
        );
        const firebaseUser = userCredential.user;

        // Create user document in Firestore
        const newUser: Omit<User, "uid"> = {
            name,
            email,
            role, // Use passed role
            createdAt: serverTimestamp() as Timestamp,
        };

        await setDoc(doc(db, "users", firebaseUser.uid), newUser);
        setUser({ ...newUser, uid: firebaseUser.uid });
        router.push("/");
    };

    const logout = async () => {
        await signOut(auth);
        router.push("/login");
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, logout, register }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};
