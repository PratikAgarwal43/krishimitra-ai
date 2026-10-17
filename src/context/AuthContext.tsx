"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export interface User {
  name: string;
  email: string;
  role: "Farmer" | "Buyer" | "Researcher" | "FPO Member" | "Agri-expert";
  phone?: string;
  location?: string;
  state?: string;
  farmSize?: string;
  primaryCrop?: string;
  language?: string;
}

interface AuthContextType {
  user: User | null;
  login: (userData: User) => void;
  logout: () => void;
  updateProfile: (updates: Partial<User>) => void;
  isLoading: boolean;
}

const DEFAULT_USER: User = {
  name: "Rajesh Kumar",
  email: "rajesh.kumar@krishimitra.ai",
  role: "Farmer",
  phone: "+91 98765 43210",
  location: "Barauli, Uttar Pradesh",
  state: "Uttar Pradesh",
  farmSize: "4.5 Acres",
  primaryCrop: "Potato & Mustard",
  language: "Hindi",
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem("user");
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      } else {
        // Initialize with default farmer profile for seamless initial experience
        setUser(DEFAULT_USER);
        localStorage.setItem("user", JSON.stringify(DEFAULT_USER));
      }
    } catch (e) {
      console.error("Failed to load user session", e);
      setUser(DEFAULT_USER);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = (userData: User) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  const updateProfile = (updates: Partial<User>) => {
    setUser((prev) => {
      const updated = prev ? { ...prev, ...updates } : { ...DEFAULT_USER, ...updates };
      localStorage.setItem("user", JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, updateProfile, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
