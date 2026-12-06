import React, { createContext, useContext, useEffect, useState } from "react";
import { apiFetch, getAuthToken, setAuthToken } from "../lib/api";

export interface FarmProfile {
  id?: number;
  state: string;
  district: string;
  mandi: string;
  lat: number;
  lon: number;
  primary_crop: string;
  soil_type: string;
  irrigation_type: string;
  farm_size_acres: number;
  sowing_stage: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  preferred_lang: string;
  farm_profile: FarmProfile;
}

const DEFAULT_FARM: FarmProfile = {
  state: "Maharashtra",
  district: "Nagpur",
  mandi: "Nagpur APMC",
  lat: 21.1458,
  lon: 79.0882,
  primary_crop: "Cotton",
  soil_type: "Black Cotton (Vertisol)",
  irrigation_type: "Drip Irrigation",
  farm_size_acres: 3.5,
  sowing_stage: "Vegetative",
};

interface AuthContextType {
  user: User | null;
  loading: boolean;
  farm: FarmProfile;
  setFarmLocation: (patch: Partial<FarmProfile>) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  signup: (payload: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    preferred_lang: string;
    farm_profile?: Partial<FarmProfile>;
  }) => Promise<void>;
  updateProfile: (patch: Record<string, any>) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [farm, setFarm] = useState<FarmProfile>(() => {
    try {
      const saved = localStorage.getItem("km_farm");
      return saved ? { ...DEFAULT_FARM, ...JSON.parse(saved) } : DEFAULT_FARM;
    } catch {
      return DEFAULT_FARM;
    }
  });

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      setLoading(false);
      return;
    }
    apiFetch<User>("/auth/me")
      .then((u) => {
        setUser(u);
        if (u.farm_profile) {
          setFarm(u.farm_profile);
          localStorage.setItem("km_farm", JSON.stringify(u.farm_profile));
        }
      })
      .catch(() => {
        setAuthToken(null);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const setFarmLocation = async (patch: Partial<FarmProfile>) => {
    const updated = { ...farm, ...patch };
    setFarm(updated);
    localStorage.setItem("km_farm", JSON.stringify(updated));
    if (getAuthToken() && user) {
      try {
        const res = await apiFetch<User>("/auth/profile", {
          method: "PUT",
          body: JSON.stringify(patch),
        });
        setUser(res);
      } catch {
        // Keep local update responsive even if offline
      }
    }
  };

  const login = async (email: string, password: string) => {
    const res = await apiFetch<{ access_token: string; user: User }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setAuthToken(res.access_token);
    setUser(res.user);
    if (res.user.farm_profile) {
      setFarm(res.user.farm_profile);
      localStorage.setItem("km_farm", JSON.stringify(res.user.farm_profile));
    }
  };

  const signup = async (payload: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    preferred_lang: string;
    farm_profile?: Partial<FarmProfile>;
  }) => {
    const res = await apiFetch<{ access_token: string; user: User }>("/auth/signup", {
      method: "POST",
      body: JSON.stringify({
        ...payload,
        farm_profile: { ...farm, ...(payload.farm_profile || {}) },
      }),
    });
    setAuthToken(res.access_token);
    setUser(res.user);
    if (res.user.farm_profile) {
      setFarm(res.user.farm_profile);
      localStorage.setItem("km_farm", JSON.stringify(res.user.farm_profile));
    }
  };

  const updateProfile = async (patch: Record<string, any>) => {
    if (!getAuthToken()) {
      const updated = { ...farm, ...patch };
      setFarm(updated);
      localStorage.setItem("km_farm", JSON.stringify(updated));
      return;
    }
    const res = await apiFetch<User>("/auth/profile", {
      method: "PUT",
      body: JSON.stringify(patch),
    });
    setUser(res);
    if (res.farm_profile) {
      setFarm(res.farm_profile);
      localStorage.setItem("km_farm", JSON.stringify(res.farm_profile));
    }
  };

  const logout = () => {
    setAuthToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, farm, setFarmLocation, login, signup, updateProfile, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
