import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Sprout, Loader2, AlertCircle, Languages } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { apiFetch } from "../lib/api";

type LocationHierarchy = Record<
  string,
  Record<string, { lat: number; lon: number; mandis: string[] }>
>;

export function AuthPage({ mode }: { mode: "login" | "signup" }) {
  const { login, signup } = useAuth();
  const { lang, toggleLang, t } = useLanguage();
  const navigate = useNavigate();

  const [hierarchy, setHierarchy] = useState<LocationHierarchy>({});
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [state, setState] = useState("Maharashtra");
  const [district, setDistrict] = useState("Nagpur");
  const [primaryCrop, setPrimaryCrop] = useState("Cotton");
  const [soilType, setSoilType] = useState("Black Cotton (Vertisol)");
  const [irrigationType, setIrrigationType] = useState("Drip Irrigation");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (mode === "signup") {
      apiFetch<{ states: LocationHierarchy }>("/locations/states")
        .then((res) => {
          if (res?.states) setHierarchy(res.states);
        })
        .catch(() => {});
    }
  }, [mode]);

  const statesList =
    Object.keys(hierarchy).length > 0
      ? Object.keys(hierarchy)
      : ["Maharashtra", "Uttar Pradesh", "Punjab", "Madhya Pradesh", "Gujarat", "Karnataka", "Rajasthan", "Haryana", "Bihar", "Telangana"];

  const districtsList = Object.keys(hierarchy[state] || {});

  const handleStateSelect = (newState: string) => {
    setState(newState);
    const dists = Object.keys(hierarchy[newState] || {});
    if (dists.length > 0) setDistrict(dists[0]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        const info = hierarchy[state]?.[district];
        await signup({
          name,
          email,
          password,
          phone: phone || undefined,
          preferred_lang: lang,
          farm_profile: {
            state,
            district,
            mandi: info?.mandis?.[0] || `${district} APMC`,
            lat: info?.lat ?? 21.1458,
            lon: info?.lon ?? 79.0882,
            primary_crop: primaryCrop,
            soil_type: soilType,
            irrigation_type: irrigationType,
          },
        });
      }
      navigate("/dashboard");
    } catch (err: any) {
      setError(err?.message || "Authentication failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F8F4] flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md bg-white border border-[#DCE7DF] rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-[#15422B] text-white flex items-center justify-center">
              <Sprout className="w-5 h-5" />
            </div>
            <span className="text-xl font-extrabold text-[#15422B]">{t("app_name")}</span>
          </Link>
          <button
            type="button"
            onClick={toggleLang}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EAF5EC] text-[#15422B] text-xs font-bold"
          >
            <Languages className="w-3.5 h-3.5" />
            <span>{lang === "en" ? "हिंदी" : "EN"}</span>
          </button>
        </div>

        <h1 className="text-2xl font-black text-[#15422B]">
          {mode === "login"
            ? lang === "hi"
              ? "किसान लॉग इन"
              : "Farmer Sign In"
            : lang === "hi"
            ? "नया खेत खाता बनाएं"
            : "Create Farm Account"}
        </h1>
        <p className="text-xs text-[#5A7263] mt-1 mb-5">
          {mode === "login"
            ? lang === "hi"
              ? "अपने खेत की सलाह, मंडी और चैट इतिहास देखें।"
              : "Access your saved farm profile, advisories & scan history."
            : lang === "hi"
            ? "अपने फसल और स्थान के अनुसार व्यक्तिगत सलाह पाएं।"
            : "Personalize weather, mandi & disease alerts for your farm."}
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === "signup" && (
            <div>
              <label className="block text-xs font-bold text-[#355241] mb-1">
                {lang === "hi" ? "पूरा नाम" : "Full Name"}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Rajesh Patel"
                className="w-full rounded-xl border border-[#DCE7DF] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#228B4E]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#355241] mb-1">
              {lang === "hi" ? "ईमेल" : "Email"}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="farmer@example.com"
              className="w-full rounded-xl border border-[#DCE7DF] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#228B4E]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#355241] mb-1">
              {lang === "hi" ? "पासवर्ड" : "Password"}
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-[#DCE7DF] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#228B4E]"
            />
          </div>

          {mode === "signup" && (
            <>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-[#355241] mb-1">
                    {t("state")}
                  </label>
                  <select
                    value={state}
                    onChange={(e) => handleStateSelect(e.target.value)}
                    className="w-full rounded-xl border border-[#DCE7DF] bg-[#F8FBF8] px-3 py-2 text-xs font-semibold"
                  >
                    {statesList.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#355241] mb-1">
                    {lang === "hi" ? "मुख्य फसल" : "Primary Crop"}
                  </label>
                  <select
                    value={primaryCrop}
                    onChange={(e) => setPrimaryCrop(e.target.value)}
                    className="w-full rounded-xl border border-[#DCE7DF] bg-[#F8FBF8] px-3 py-2 text-xs font-semibold"
                  >
                    {["Cotton", "Wheat", "Paddy (Basmati)", "Soybean", "Potato", "Onion", "Mustard", "Maize", "Tomato", "Sugarcane"].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-[#355241] mb-1">
                    {lang === "hi" ? "मिट्टी प्रकार" : "Soil Type"}
                  </label>
                  <select
                    value={soilType}
                    onChange={(e) => setSoilType(e.target.value)}
                    className="w-full rounded-xl border border-[#DCE7DF] bg-[#F8FBF8] px-3 py-2 text-xs font-semibold"
                  >
                    {["Black Cotton (Vertisol)", "Alluvial Loam", "Red Loamy", "Sandy Loam", "Clay Loam"].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#355241] mb-1">
                    {lang === "hi" ? "सिंचाई" : "Irrigation"}
                  </label>
                  <select
                    value={irrigationType}
                    onChange={(e) => setIrrigationType(e.target.value)}
                    className="w-full rounded-xl border border-[#DCE7DF] bg-[#F8FBF8] px-3 py-2 text-xs font-semibold"
                  >
                    {["Drip Irrigation", "Sprinkler", "Flood / Canal", "Rainfed"].map((i) => (
                      <option key={i} value={i}>{i}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#355241] mb-1">
                  {t("district")}
                </label>
                {districtsList.length > 0 ? (
                  <select
                    value={districtsList.includes(district) ? district : districtsList[0]}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full rounded-xl border border-[#DCE7DF] bg-[#F8FBF8] px-3 py-2 text-xs font-semibold"
                  >
                    {districtsList.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full rounded-xl border border-[#DCE7DF] px-3 py-2 text-xs"
                  />
                )}
              </div>
              <div>
                <label className="block text-xs font-bold text-[#355241] mb-1">
                  {lang === "hi" ? "फ़ोन (वैकल्पिक)" : "Phone (optional)"}
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-xl border border-[#DCE7DF] px-3 py-2 text-xs"
                />
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-[#15422B] text-white font-bold text-sm hover:bg-[#0E2D1D] transition flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{mode === "login" ? t("sign_in") : t("sign_up")}</span>
          </button>
        </form>

        <div className="mt-5 text-center text-xs text-[#5A7263] space-y-2">
          {mode === "login" ? (
            <p>
              {lang === "hi" ? "नए किसान हैं? " : "New to KrishiMitra? "}
              <Link to="/signup" className="font-bold text-[#1B7440] underline">
                {t("sign_up")}
              </Link>
            </p>
          ) : (
            <p>
              {lang === "hi" ? "पहले से खाता है? " : "Already have an account? "}
              <Link to="/login" className="font-bold text-[#1B7440] underline">
                {t("sign_in")}
              </Link>
            </p>
          )}
          <p>
            <Link to="/dashboard" className="font-semibold text-[#355241] hover:underline">
              {lang === "hi" ? "अतिथि के रूप में डैशबोर्ड देखें →" : "Continue to Dashboard as Guest →"}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
