"use client";

import React, { useState, useEffect } from "react";
import { 
  User, Bell, Globe, MapPin, 
  Shield, Save, Map, Loader2, 
  CheckCircle2, AlertCircle, Sprout,
  Smartphone, Mail, Building, Tractor
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function SettingsPage() {
  const { user, updateProfile } = useAuth();
  
  const [activeTab, setActiveTab] = useState<"profile" | "location" | "notifications" | "preferences">("profile");

  // Form states
  const [name, setName] = useState(user?.name || "Rajesh Kumar");
  const [email, setEmail] = useState(user?.email || "rajesh.kumar@krishimitra.ai");
  const [phone, setPhone] = useState(user?.phone || "+91 98765 43210");
  const [role, setRole] = useState(user?.role || "Farmer");
  const [farmSize, setFarmSize] = useState(user?.farmSize || "4.5 Acres");
  const [primaryCrop, setPrimaryCrop] = useState(user?.primaryCrop || "Potato & Mustard");
  const [state, setState] = useState(user?.state || "Uttar Pradesh");
  const [locationName, setLocationName] = useState(user?.location || "Barauli, Uttar Pradesh");
  const [preferredLang, setPreferredLang] = useState(user?.language || "Hindi");

  const [isFetchingGeo, setIsFetchingGeo] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error" | null; message: string }>({ type: null, message: "" });

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setEmail(user.email || "");
      setPhone(user.phone || "+91 98765 43210");
      setRole(user.role || "Farmer");
      setFarmSize(user.farmSize || "4.5 Acres");
      setPrimaryCrop(user.primaryCrop || "Potato & Mustard");
      setState(user.state || "Uttar Pradesh");
      setLocationName(user.location || "Barauli, Uttar Pradesh");
      setPreferredLang(user.language || "Hindi");
    }
  }, [user]);

  // Geolocation fetch
  const fetchLiveLocation = () => {
    setIsFetchingGeo(true);
    setStatusMessage({ type: null, message: "" });

    if (!navigator.geolocation) {
      setStatusMessage({ type: "error", message: "Geolocation is not supported by your browser." });
      setIsFetchingGeo(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const coordsStr = `${latitude.toFixed(4)}°N, ${longitude.toFixed(4)}°E`;
        
        localStorage.setItem("userLat", latitude.toString());
        localStorage.setItem("userLon", longitude.toString());
        localStorage.setItem("userAddress", coordsStr);

        setLocationName(`GPS Field: ${coordsStr}`);
        setStatusMessage({ type: "success", message: `Live coordinates captured (${coordsStr}). Weather radar updated!` });
        setIsFetchingGeo(false);
      },
      (error) => {
        console.warn("Geolocation access denied", error);
        setStatusMessage({ type: "error", message: "Location permission denied. You can manually enter your village/district." });
        setIsFetchingGeo(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSaveAll = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name,
      email,
      phone,
      role: role as any,
      farmSize,
      primaryCrop,
      state,
      location: locationName,
      language: preferredLang
    });

    localStorage.setItem("userState", state);
    setStatusMessage({ type: "success", message: "Farm profile & settings saved successfully!" });

    setTimeout(() => {
      setStatusMessage({ type: null, message: "" });
    }, 4000);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500 pb-16">
      {/* Page Header */}
      <div className="bg-white p-6 md:p-8 rounded-3xl border border-[#E7E4D8] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAF5E8] text-[#2F7D46] text-xs font-bold mb-2">
            <Sprout className="w-3.5 h-3.5" />
            <span>Farm & Account Management</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-black text-[#173F2A]">Farm Profile & Settings</h1>
          <p className="text-sm font-semibold text-[#68746B] mt-1">
            Personalize your agricultural alerts, primary crops, and regional mandi preferences.
          </p>
        </div>

        {statusMessage.type && (
          <div className={`p-4 rounded-2xl flex items-center gap-3 text-xs font-bold ${
            statusMessage.type === "success" 
              ? "bg-[#EAF5E8] text-[#2F7D46] border border-[#78B96A]/40" 
              : "bg-red-50 text-red-600 border border-red-200"
          }`}>
            {statusMessage.type === "success" ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
            <span>{statusMessage.message}</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Navigation Tabs Column */}
        <div className="md:col-span-4 space-y-2">
          <TabButton 
            icon={<User className="w-4 h-4" />} 
            label="Farmer Profile" 
            active={activeTab === "profile"} 
            onClick={() => setActiveTab("profile")} 
          />
          <TabButton 
            icon={<MapPin className="w-4 h-4" />} 
            label="Land & GPS Coordinates" 
            active={activeTab === "location"} 
            onClick={() => setActiveTab("location")} 
          />
          <TabButton 
            icon={<Tractor className="w-4 h-4" />} 
            label="Crops & Farm Size" 
            active={activeTab === "preferences"} 
            onClick={() => setActiveTab("preferences")} 
          />
          <TabButton 
            icon={<Bell className="w-4 h-4" />} 
            label="Alert Preferences" 
            active={activeTab === "notifications"} 
            onClick={() => setActiveTab("notifications")} 
          />
        </div>

        {/* Form Container Column */}
        <div className="md:col-span-8">
          <form onSubmit={handleSaveAll} className="space-y-6">
            
            {/* Tab 1: Farmer Profile */}
            {activeTab === "profile" && (
              <div className="bg-white rounded-3xl border border-[#E7E4D8] p-6 md:p-8 shadow-sm space-y-6">
                <h3 className="text-lg font-bold text-[#173F2A] border-b border-[#E7E4D8] pb-4">
                  Personal Information
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-black uppercase tracking-wider text-[#68746B]">
                      Full Name
                    </label>
                    <input 
                      type="text" 
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      className="w-full bg-[#F7F5EC] border border-[#E7E4D8] rounded-2xl py-3 px-4 text-xs font-bold text-[#173F2A] focus:outline-none focus:border-[#2F7D46]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-black uppercase tracking-wider text-[#68746B]">
                      Mobile Number
                    </label>
                    <input 
                      type="text" 
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-[#F7F5EC] border border-[#E7E4D8] rounded-2xl py-3 px-4 text-xs font-bold text-[#173F2A] focus:outline-none focus:border-[#2F7D46]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-black uppercase tracking-wider text-[#68746B]">
                    Email Address
                  </label>
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#F7F5EC] border border-[#E7E4D8] rounded-2xl py-3 px-4 text-xs font-bold text-[#173F2A] focus:outline-none focus:border-[#2F7D46]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-black uppercase tracking-wider text-[#68746B]">
                    Role in Agriculture
                  </label>
                  <select 
                    value={role}
                    onChange={(e) => setRole(e.target.value as any)}
                    className="w-full bg-[#F7F5EC] border border-[#E7E4D8] rounded-2xl py-3 px-4 text-xs font-bold text-[#173F2A] focus:outline-none focus:border-[#2F7D46]"
                  >
                    <option value="Farmer">Farmer (Individual Producer)</option>
                    <option value="FPO Member">FPO Member / Cooperative</option>
                    <option value="Agri-expert">Agri-expert / Agronomist</option>
                    <option value="Buyer">Commodity Buyer / Trader</option>
                    <option value="Researcher">Agricultural Researcher</option>
                  </select>
                </div>
              </div>
            )}

            {/* Tab 2: Land & Location */}
            {activeTab === "location" && (
              <div className="bg-white rounded-3xl border border-[#E7E4D8] p-6 md:p-8 shadow-sm space-y-6">
                <div className="flex items-center justify-between border-b border-[#E7E4D8] pb-4">
                  <div>
                    <h3 className="text-lg font-bold text-[#173F2A]">Farm Coordinates & State</h3>
                    <p className="text-xs text-[#68746B]">Controls live weather radar and local mandi price matching.</p>
                  </div>
                  <button 
                    type="button"
                    onClick={fetchLiveLocation}
                    disabled={isFetchingGeo}
                    className="flex items-center gap-2 px-4 py-2 bg-[#2F7D46] hover:bg-[#173F2A] text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50"
                  >
                    {isFetchingGeo ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Map className="w-3.5 h-3.5" />}
                    <span>{isFetchingGeo ? "Detecting..." : "Detect Live GPS"}</span>
                  </button>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-black uppercase tracking-wider text-[#68746B]">
                    Home Agricultural State
                  </label>
                  <select 
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full bg-[#F7F5EC] border border-[#E7E4D8] rounded-2xl py-3 px-4 text-xs font-bold text-[#173F2A] focus:outline-none focus:border-[#2F7D46]"
                  >
                    <option value="Maharashtra">Maharashtra (Nagpur, Latur, Nashik APMCs)</option>
                    <option value="Uttar Pradesh">Uttar Pradesh (Agra, Kanpur, Aligarh Mandis)</option>
                    <option value="Punjab">Punjab (Khanna, Amritsar, Bathinda Mandis)</option>
                    <option value="Madhya Pradesh">Madhya Pradesh (Indore, Sehore, Ujjain Mandis)</option>
                    <option value="Gujarat">Gujarat (Rajkot, Junagadh, Unjha APMCs)</option>
                    <option value="Karnataka">Karnataka (Chikmagalur, Shimoga APMCs)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-black uppercase tracking-wider text-[#68746B]">
                    Village / Farm Location Name
                  </label>
                  <input 
                    type="text" 
                    value={locationName}
                    onChange={(e) => setLocationName(e.target.value)}
                    placeholder="e.g. Barauli Village, District Hathras"
                    className="w-full bg-[#F7F5EC] border border-[#E7E4D8] rounded-2xl py-3 px-4 text-xs font-bold text-[#173F2A] focus:outline-none focus:border-[#2F7D46]"
                  />
                </div>
              </div>
            )}

            {/* Tab 3: Crop Details */}
            {activeTab === "preferences" && (
              <div className="bg-white rounded-3xl border border-[#E7E4D8] p-6 md:p-8 shadow-sm space-y-6">
                <h3 className="text-lg font-bold text-[#173F2A] border-b border-[#E7E4D8] pb-4">
                  Crops & Field Specifications
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-black uppercase tracking-wider text-[#68746B]">
                      Primary Crops Grown
                    </label>
                    <input 
                      type="text" 
                      value={primaryCrop}
                      onChange={(e) => setPrimaryCrop(e.target.value)}
                      placeholder="e.g. Potato, Wheat, Cotton, Soybean"
                      className="w-full bg-[#F7F5EC] border border-[#E7E4D8] rounded-2xl py-3 px-4 text-xs font-bold text-[#173F2A] focus:outline-none focus:border-[#2F7D46]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-black uppercase tracking-wider text-[#68746B]">
                      Total Farm Area
                    </label>
                    <input 
                      type="text" 
                      value={farmSize}
                      onChange={(e) => setFarmSize(e.target.value)}
                      placeholder="e.g. 5 Acres, 2 Hectares"
                      className="w-full bg-[#F7F5EC] border border-[#E7E4D8] rounded-2xl py-3 px-4 text-xs font-bold text-[#173F2A] focus:outline-none focus:border-[#2F7D46]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-black uppercase tracking-wider text-[#68746B]">
                    Preferred Advisory Language
                  </label>
                  <select 
                    value={preferredLang}
                    onChange={(e) => setPreferredLang(e.target.value)}
                    className="w-full bg-[#F7F5EC] border border-[#E7E4D8] rounded-2xl py-3 px-4 text-xs font-bold text-[#173F2A] focus:outline-none focus:border-[#2F7D46]"
                  >
                    <option value="Hindi">हिन्दी (Hindi)</option>
                    <option value="English">English</option>
                  </select>
                </div>
              </div>
            )}

            {/* Tab 4: Alert Preferences */}
            {activeTab === "notifications" && (
              <div className="bg-white rounded-3xl border border-[#E7E4D8] p-6 md:p-8 shadow-sm space-y-4">
                <h3 className="text-lg font-bold text-[#173F2A] border-b border-[#E7E4D8] pb-4">
                  Agricultural Notification Preferences
                </h3>

                <div className="space-y-3">
                  <label className="flex items-center gap-3 p-3 bg-[#F7F5EC] rounded-2xl cursor-pointer">
                    <input type="checkbox" defaultChecked className="w-4 h-4 accent-[#2F7D46]" />
                    <div>
                      <p className="text-xs font-bold text-[#173F2A]">Spraying Window Alerts</p>
                      <p className="text-[10px] text-[#68746B]">Notify when wind speed drops under 12 km/h during morning hours.</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3 bg-[#F7F5EC] rounded-2xl cursor-pointer">
                    <input type="checkbox" defaultChecked className="w-4 h-4 accent-[#2F7D46]" />
                    <div>
                      <p className="text-xs font-bold text-[#173F2A]">Mandi Price Surge Alerts</p>
                      <p className="text-[10px] text-[#68746B]">Notify when your primary crop modal price gains more than 3% in regional APMCs.</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3 bg-[#F7F5EC] rounded-2xl cursor-pointer">
                    <input type="checkbox" defaultChecked className="w-4 h-4 accent-[#2F7D46]" />
                    <div>
                      <p className="text-xs font-bold text-[#173F2A]">Rain & Frost Advisory</p>
                      <p className="text-[10px] text-[#68746B]">Early warning 24 hours prior to adverse weather patterns.</p>
                    </div>
                  </label>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <div className="flex justify-end pt-2">
              <button 
                type="submit"
                className="btn-primary flex items-center gap-2.5 text-xs md:text-sm px-8"
              >
                <Save className="w-4 h-4" />
                <span>Save All Changes</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function TabButton({ icon, label, active, onClick }: { icon: React.ReactNode; label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full flex items-center gap-3.5 px-5 py-3.5 rounded-2xl font-bold text-xs transition-all ${
        active 
          ? "bg-[#173F2A] text-white shadow-md shadow-emerald-950/10" 
          : "bg-white text-[#68746B] hover:bg-[#EAF5E8] hover:text-[#173F2A] border border-[#E7E4D8]"
      }`}
    >
      <span className={active ? "text-[#78B96A]" : "text-[#68746B]"}>{icon}</span>
      <span>{label}</span>
    </button>
  );
}
