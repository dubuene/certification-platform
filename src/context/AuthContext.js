import React, { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "../config/firebaseConfig";
import {
  signOut,
  onAuthStateChanged
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Start by checking if there's already a session
    setLoading(true);

    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      try {
        if (authUser) {
          setUser(authUser);
          try {
            const profileDoc = await getDoc(doc(db, "users", authUser.uid));
            if (profileDoc.exists()) {
              setUserProfile(profileDoc.data());
            } else {
              const newProfile = {
                uid: authUser.uid,
                email: authUser.email,
                displayName: authUser.displayName || "",
                photoURL: authUser.photoURL || "",
                bio: "",
                certificationCount: 0,
                title: "",
                createdAt: new Date(),
                certifications: []
              };
              await setDoc(doc(db, "users", authUser.uid), newProfile);
              setUserProfile(newProfile);
            }
          } catch (err) {
            console.error("Profile error:", err);
            setError(err.message);
          }
        } else {
          setUser(null);
          setUserProfile(null);
        }
      } finally {
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setUserProfile(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const updateProfile = async (updates) => {
    if (!user) return;
    try {
      await setDoc(doc(db, "users", user.uid), updates, { merge: true });
      setUserProfile({ ...userProfile, ...updates });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <AuthContext.Provider value={{ user, userProfile, loading, error, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
