import React, { useEffect, useState } from "react";
import { Save, CheckCircle2, Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { LocationSelectorBar } from "../components/LocationSelectorBar";

export function SettingsPage() {
  const { user, farm, updateProfile } = useAuth();
  const { lang, setLang, t } = useLanguage();

  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [primaryCrop, setPrimaryCrop] = useState(farm.primary_crop);
  const [soilType, setSoilType] = useState(farm.soil_type);
  const [irrigationType, setIrrigationType] = useState(farm.irrigation_type);
  const [farmSize, setFarmSize] = useState(String(farm.farm_size_acres));
  const [sowingStage, setSowingStage] = useState(farm.sowing_stage);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone || "");
    }
    setPrimaryCrop(farm.primary_crop);
    setSoilType(farm.soil_type);
    setIrrigationType(farm.irrigation_type);
    setFarmSize(String(farm.farm_size_acres));
    setSowingStage(farm.sowing_stage);
  }, [user, farm]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(false);
    try {
      await updateProfile({
        ...(user ? { name, phone, preferred_lang: lang } : {}),
        primary_crop: primaryCrop,
        soil_type: soilType,
        irrigation_type: irrigationType,
        farm_size_acres: Number(farmSize) || 3.5,
        sowing_stage: sowingStage,
      });
      setSavedMsg(true);
      setTimeout(() => setSavedMsg(false), 3500);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5 max-w-4xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-[#15422B]">{t("nav_profile")}</h1>
        <p className="text-xs sm:text-sm text-[#5A7263]">
          {lang === "hi"
            ? "अपने खेत, मिट्टी, सिंचाई और स्थान की जानकारी अपडेट करें।"
            : "Update your farm crop, soil, irrigation & GPS/Mandi location."}
        </p>
      </div>

      <LocationSelectorBar />

      <form
        onSubmit={handleSave}
        className="bg-white border border-[#DCE7DF] rounded-2xl p-5 sm:p-6 shadow-sm space-y-4"
      >
        {user && (
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#355241] mb-1">
                {lang === "hi" ? "नाम" : "Farmer Name"}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-[#DCE7DF] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#355241] mb-1">
                {lang === "hi" ? "फ़ोन नंबर" : "Phone"}
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-[#DCE7DF] px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#355241] mb-1">
              {lang === "hi" ? "मुख्य फसल" : "Primary Crop"}
            </label>
            <select
              value={primaryCrop}
              onChange={(e) => setPrimaryCrop(e.target.value)}
              className="w-full rounded-xl border border-[#DCE7DF] bg-[#F8FBF8] px-3 py-2.5 text-sm font-semibold"
            >
              {["Cotton", "Wheat", "Paddy (Basmati)", "Soybean", "Potato", "Onion", "Mustard", "Maize", "Tomato", "Sugarcane"].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#355241] mb-1">
              {lang === "hi" ? "फसल अवस्था" : "Crop Stage"}
            </label>
            <select
              value={sowingStage}
              onChange={(e) => setSowingStage(e.target.value)}
              className="w-full rounded-xl border border-[#DCE7DF] bg-[#F8FBF8] px-3 py-2.5 text-sm font-semibold"
            >
              {["Sowing / Germination", "Vegetative", "Flowering", "Fruiting / Boll Formation", "Harvest Ready"].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#355241] mb-1">
              {lang === "hi" ? "मिट्टी प्रकार" : "Soil Type"}
            </label>
            <select
              value={soilType}
              onChange={(e) => setSoilType(e.target.value)}
              className="w-full rounded-xl border border-[#DCE7DF] bg-[#F8FBF8] px-3 py-2.5 text-sm font-semibold"
            >
              {["Black Cotton (Vertisol)", "Alluvial Loam", "Red Loamy", "Sandy Loam", "Clay Loam"].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#355241] mb-1">
              {lang === "hi" ? "सिंचाई प्रणाली" : "Irrigation Type"}
            </label>
            <select
              value={irrigationType}
              onChange={(e) => setIrrigationType(e.target.value)}
              className="w-full rounded-xl border border-[#DCE7DF] bg-[#F8FBF8] px-3 py-2.5 text-sm font-semibold"
            >
              {["Drip Irrigation", "Sprinkler", "Flood / Canal", "Rainfed"].map((i) => (
                <option key={i} value={i}>
                  {i}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#355241] mb-1">
              {lang === "hi" ? "खेत का आकार (एकड़)" : "Farm Size (Acres)"}
            </label>
            <input
              type="number"
              step="0.5"
              min="0.5"
              value={farmSize}
              onChange={(e) => setFarmSize(e.target.value)}
              className="w-full rounded-xl border border-[#DCE7DF] px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#355241] mb-1">
              {lang === "hi" ? "पसंदीदा भाषा" : "Preferred Language"}
            </label>
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value === "hi" ? "hi" : "en")}
              className="w-full rounded-xl border border-[#DCE7DF] bg-[#F8FBF8] px-3 py-2.5 text-sm font-semibold"
            >
              <option value="en">English</option>
              <option value="hi">हिंदी (Hindi)</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          {savedMsg ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#165C33]">
              <CheckCircle2 className="w-4 h-4" />
              {lang === "hi" ? "प्रोफ़ाइल सहेजी गई!" : "Profile saved successfully!"}
            </span>
          ) : (
            <span />
          )}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#15422B] text-white text-sm font-bold hover:bg-[#0E2D1D] disabled:opacity-60 transition"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{t("save_profile")}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
