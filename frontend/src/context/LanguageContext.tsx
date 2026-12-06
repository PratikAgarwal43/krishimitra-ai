import React, { createContext, useContext, useState } from "react";

export type Lang = "en" | "hi";

const DICT: Record<string, { en: string; hi: string }> = {
  app_name: { en: "KrishiMitra", hi: "कृषिमित्र" },
  app_tagline: { en: "AI Smart Farming", hi: "एआई स्मार्ट खेती" },
  nav_dashboard: { en: "Dashboard", hi: "डैशबोर्ड" },
  nav_weather: { en: "Weather", hi: "मौसम" },
  nav_mandi: { en: "Mandi", hi: "मंडी भाव" },
  nav_disease: { en: "Disease", hi: "रोग जांच" },
  nav_chat: { en: "AI Expert", hi: "एआई सलाह" },
  nav_profile: { en: "Farm Profile", hi: "खेत प्रोफ़ाइल" },
  use_gps: { en: "Use My GPS", hi: "मेरा GPS उपयोग करें" },
  gps_active: { en: "GPS Active", hi: "GPS सक्रिय" },
  state: { en: "State", hi: "राज्य" },
  district: { en: "District", hi: "जिला" },
  mandi: { en: "Mandi", hi: "मंडी" },
  sign_in: { en: "Sign In", hi: "लॉग इन" },
  sign_up: { en: "Create Farm Account", hi: "खाता बनाएं" },
  logout: { en: "Logout", hi: "लॉग आउट" },
  welcome_back: { en: "Welcome back", hi: "स्वागत है" },
  guest_mode: { en: "Guest Explorer", hi: "अतिथि मोड" },
  spraying_window: { en: "Spraying Window", hi: "छिड़काव समय" },
  soil_irrigation: { en: "Soil & Irrigation", hi: "मिट्टी और सिंचाई" },
  explainable_advice: { en: "Explainable Farm Advice", hi: "तर्कसंगत कृषि सलाह" },
  why_this_advice: { en: "Why this advice?", hi: "यह सलाह क्यों?" },
  ideal: { en: "Ideal", hi: "उत्तम" },
  caution: { en: "Caution", hi: "सावधानी" },
  avoid: { en: "Avoid", hi: "टालें" },
  live_mandi_prices: { en: "Live Mandi Prices", hi: "ताज़ा मंडी भाव" },
  selling_window: { en: "Selling-Window Trend", hi: "बिक्री समय रुझान" },
  min_price: { en: "Min", hi: "न्यूनतम" },
  modal_price: { en: "Modal", hi: "मॉडल" },
  max_price: { en: "Max", hi: "अधिकतम" },
  per_quintal: { en: "₹/Qtl", hi: "₹/क्विंटल" },
  upload_leaf: { en: "Upload or Capture Leaf Photo", hi: "पत्ती की फोटो अपलोड या कैप्चर करें" },
  image_quality: { en: "Image Quality Check", hi: "फोटो गुणवत्ता जांच" },
  analyze_crop: { en: "Analyze Crop Health", hi: "फसल स्वास्थ्य जांचें" },
  ask_krishi_expert: { en: "Ask KrishiMitra AI...", hi: "कृषिमित्र AI से पूछें..." },
  save_profile: { en: "Save Farm Profile", hi: "खेत प्रोफ़ाइल सहेजें" },
};

interface LanguageContextType {
  lang: Lang;
  setLang: (l: Lang) => void;
  toggleLang: () => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  lang: "en",
  setLang: () => {},
  toggleLang: () => {},
  t: (k) => k,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const saved = localStorage.getItem("km_lang");
    return saved === "hi" ? "hi" : "en";
  });

  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem("km_lang", l);
  };

  const toggleLang = () => setLang(lang === "en" ? "hi" : "en");

  const t = (key: string) => DICT[key]?.[lang] || key;

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
