import { Link } from "react-router-dom";
import {
  Sprout,
  CloudSun,
  TrendingUp,
  ScanLine,
  Bot,
  ShieldCheck,
  Languages,
  ArrowRight,
  MapPin,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { useAuth } from "../context/AuthContext";

export function LandingPage() {
  const { lang, toggleLang, t } = useLanguage();
  const { user } = useAuth();

  const features = [
    {
      icon: CloudSun,
      title: lang === "hi" ? "मौसम और छिड़काव विंडो" : "Weather & Spraying Window",
      desc:
        lang === "hi"
          ? "ओपन-मेटियो लाइव डेटा के साथ जानें दवा छिड़काव का सही समय।"
          : "Hourly wind, rain & temperature check so you never waste spray.",
    },
    {
      icon: TrendingUp,
      title: lang === "hi" ? "ताज़ा मंडी भाव व बिक्री समय" : "Live Mandi & Selling Window",
      desc:
        lang === "hi"
          ? "न्यूनतम, मॉडल और अधिकतम भाव ₹/क्विंटल व 14-दिन का रुझान चार्ट।"
          : "APMC min/modal/max rates with 14-day trend & sell-vs-hold guidance.",
    },
    {
      icon: ScanLine,
      title: lang === "hi" ? "फोटो गुणवत्ता और रोग जांच" : "Leaf Quality & Disease AI",
      desc:
        lang === "hi"
          ? "फोटो की स्पष्टता जांच के बाद जैविक और रासायनिक उपचार पाएं।"
          : "Automated photo quality check + Gemini Vision diagnosis & treatment.",
    },
    {
      icon: Bot,
      title: lang === "hi" ? "आपकी खेती से जुड़ा AI विशेषज्ञ" : "Context-Grounded AI Expert",
      desc:
        lang === "hi"
          ? "आपके खेत, मौसम और मंडी भाव के अनुसार हिंदी और अंग्रेजी में सलाह।"
          : "Bilingual chatbot grounded in your live crop, weather & mandi data.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F4F8F4] text-[#14281D]">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#DCE7DF]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#15422B] to-[#228B4E] flex items-center justify-center text-white">
              <Sprout className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-extrabold text-[#15422B]">{t("app_name")}</span>
              <span className="hidden sm:inline-block ml-2 text-xs font-bold text-[#228B4E] bg-[#EAF5EC] px-2 py-0.5 rounded-full">
                {t("app_tagline")}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EAF5EC] border border-[#C3E5CD] text-[#15422B] text-xs font-bold"
            >
              <Languages className="w-3.5 h-3.5 text-[#1B7440]" />
              <span>{lang === "en" ? "EN / हिंदी" : "हिंदी / EN"}</span>
            </button>

            {user ? (
              <Link
                to="/dashboard"
                className="px-4 py-2 rounded-xl bg-[#15422B] text-white text-xs sm:text-sm font-bold hover:bg-[#0E2D1D] transition"
              >
                {t("nav_dashboard")}
              </Link>
            ) : (
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl bg-[#15422B] text-white text-xs sm:text-sm font-bold hover:bg-[#0E2D1D] transition"
              >
                {t("sign_in")}
              </Link>
            )}
          </div>
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-14">
        <div className="bg-white border border-[#DCE7DF] rounded-3xl p-6 sm:p-10 shadow-sm grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAF5EC] text-[#165C33] text-xs font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>
                {lang === "hi"
                  ? "भारतीय किसानों के लिए मोबाइल-फर्स्ट AI साथी"
                  : "Mobile-First Precision Farming for Indian Growers"}
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-[#15422B] tracking-tight leading-tight">
              {lang === "hi"
                ? "सही समय पर सिंचाई, छिड़काव और मंडी बिक्री का स्मार्ट निर्णय"
                : "Smarter Irrigation, Spraying & Mandi Decisions — Every Day"}
            </h1>

            <p className="text-sm sm:text-base text-[#466352] leading-relaxed">
              {lang === "hi"
                ? "अपने GPS या राज्य/जिला/मंडी से जुड़ें। लाइव मौसम, छिड़काव विंडो, तर्कसंगत कृषि सलाह, फसल रोग पहचान और AI विशेषज्ञ एक ही स्थान पर।"
                : "Connect via GPS or select your State, District & Mandi. Get explainable farm advice, spraying windows, live mandi trends, leaf disease scanning, and a grounded AI Krishi Expert."}
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                to="/dashboard"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#15422B] text-white font-bold text-sm hover:bg-[#0E2D1D] transition shadow-sm"
              >
                <span>{lang === "hi" ? "डैशबोर्ड खोलें" : "Open Farm Dashboard"}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to={user ? "/dashboard/settings" : "/signup"}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#EAF5EC] text-[#15422B] border border-[#C3E5CD] font-bold text-sm hover:bg-[#D8EFE0] transition"
              >
                <MapPin className="w-4 h-4 text-[#1B7440]" />
                <span>{user ? t("nav_profile") : t("sign_up")}</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <div className="bg-[#F4F8F4] border border-[#DCE7DF] rounded-2xl p-4 space-y-1">
              <p className="text-[11px] font-bold uppercase text-[#5A7263]">
                {lang === "hi" ? "छिड़काव विंडो" : "Spraying Window"}
              </p>
              <p className="text-2xl font-black text-[#165C33]">
                {lang === "hi" ? "उत्तम" : "IDEAL"}
              </p>
              <p className="text-xs text-[#466352]">
                {lang === "hi" ? "हवा 7.8 किमी/घंटा • 10% बारिश" : "Wind 7.8 km/h • 10% Rain"}
              </p>
            </div>
            <div className="bg-[#15422B] text-white rounded-2xl p-4 space-y-1">
              <p className="text-[11px] font-bold uppercase text-[#9AD9AE]">
                {lang === "hi" ? "कपास (नागपुर)" : "Cotton (Nagpur)"}
              </p>
              <p className="text-2xl font-black">₹7,280</p>
              <p className="text-xs text-[#C3E5CD]">+4.1% • {lang === "hi" ? "रुकने की सलाह" : "Hold 3-5d"}</p>
            </div>
            <div className="col-span-2 bg-white border border-[#DCE7DF] rounded-2xl p-4 space-y-2">
              <p className="text-xs font-extrabold text-[#15422B]">
                {lang === "hi" ? "तर्कसंगत नियम इंजन उदाहरण" : "Explainable Rule Engine Preview"}
              </p>
              <p className="text-xs text-[#466352]">
                {lang === "hi"
                  ? "नमी 0.28 m³/m³ + अगले 3 दिन 14 मिमी बारिश → सिंचाई 48 घंटे टालें"
                  : "Soil moisture 0.28 + 14mm rain forecast → Pause irrigation 48h"}
              </p>
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="bg-white border border-[#DCE7DF] rounded-2xl p-5 shadow-sm hover:border-[#228B4E] transition"
              >
                <div className="w-10 h-10 rounded-xl bg-[#EAF5EC] text-[#1B7440] flex items-center justify-center mb-3">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-sm text-[#15422B] mb-1">{f.title}</h3>
                <p className="text-xs text-[#466352] leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
