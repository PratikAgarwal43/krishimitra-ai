import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CloudSun,
  Droplets,
  Wind,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Sprout,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  XCircle,
} from "lucide-react";
import { apiFetch } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { LocationSelectorBar } from "../components/LocationSelectorBar";

export function DashboardPage() {
  const { farm } = useAuth();
  const { lang, t } = useLanguage();
  const [weather, setWeather] = useState<any>(null);
  const [advisory, setAdvisory] = useState<any>(null);
  const [mandi, setMandi] = useState<any>(null);
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const qs = new URLSearchParams({
      lat: String(farm.lat),
      lon: String(farm.lon),
      state: farm.state,
      district: farm.district,
      mandi: farm.mandi,
      crop: farm.primary_crop,
      soil_type: farm.soil_type,
      irrigation_type: farm.irrigation_type,
      sowing_stage: farm.sowing_stage,
    }).toString();

    Promise.all([
      apiFetch(`/weather?${qs}`),
      apiFetch(`/advisory?${qs}`),
      apiFetch(`/mandi?state=${encodeURIComponent(farm.state)}&commodity=${encodeURIComponent(farm.primary_crop)}`),
    ])
      .then(([w, a, m]) => {
        setWeather(w);
        setAdvisory(a);
        setMandi(m);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [farm.lat, farm.lon, farm.state, farm.district, farm.mandi, farm.primary_crop, farm.soil_type, farm.irrigation_type, farm.sowing_stage]);

  const sprayStatus = weather?.spraying_window?.current_status || "ideal";
  const sprayBadge =
    sprayStatus === "ideal"
      ? { bg: "bg-[#EAF5EC] text-[#165C33] border-[#C3E5CD]", icon: CheckCircle2, label: t("ideal") }
      : sprayStatus === "caution"
      ? { bg: "bg-amber-50 text-amber-800 border-amber-200", icon: AlertTriangle, label: t("caution") }
      : { bg: "bg-red-50 text-red-700 border-red-200", icon: XCircle, label: t("avoid") };
  const SprayIcon = sprayBadge.icon;

  const topMandi = mandi?.records?.[0];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#15422B]">
            {lang === "hi" ? "एकीकृत कृषि डैशबोर्ड" : "Unified Farm Dashboard"}
          </h1>
          <p className="text-xs sm:text-sm text-[#5A7263]">
            {farm.primary_crop} • {farm.soil_type} • {farm.irrigation_type} ({farm.farm_size_acres}{" "}
            {lang === "hi" ? "एकड़" : "Acres"})
          </p>
        </div>
        <Link
          to="/dashboard/settings"
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#DCE7DF] text-xs font-bold text-[#15422B] hover:bg-[#EAF5EC] transition"
        >
          <Sprout className="w-3.5 h-3.5 text-[#228B4E]" />
          <span>{lang === "hi" ? "फसल व मिट्टी बदलें" : "Edit Crop & Soil"}</span>
        </Link>
      </div>

      <LocationSelectorBar />

      {/* Top 3 KPI Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Weather & Spraying Window */}
        <div className="bg-white border border-[#DCE7DF] rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#5A7263]">
                {t("nav_weather")} & {t("spraying_window")}
              </p>
              <p className="text-3xl font-black text-[#15422B] mt-1">
                {weather ? `${weather.current.temp_c}°C` : loading ? "..." : "--"}
              </p>
              <p className="text-xs font-semibold text-[#466352]">
                {weather ? (lang === "hi" ? weather.current.condition_hi : weather.current.condition_en) : ""}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#EAF5EC] text-[#1B7440] flex items-center justify-center">
              <CloudSun className="w-5 h-5" />
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#EDF3EE] space-y-2">
            <div className="flex items-center justify-between text-xs text-[#466352]">
              <span className="inline-flex items-center gap-1">
                <Droplets className="w-3.5 h-3.5 text-[#228B4E]" />
                {weather?.current?.humidity ?? "--"}% RH
              </span>
              <span className="inline-flex items-center gap-1">
                <Wind className="w-3.5 h-3.5 text-[#228B4E]" />
                {weather?.current?.wind_kmh ?? "--"} km/h
              </span>
            </div>
            <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-bold ${sprayBadge.bg}`}>
              <SprayIcon className="w-3.5 h-3.5" />
              <span>
                {t("spraying_window")}: {sprayBadge.label}
              </span>
            </div>
            <Link
              to="/dashboard/weather"
              className="block text-xs font-bold text-[#1B7440] hover:underline pt-1"
            >
              {lang === "hi" ? "24 घंटे का छिड़काव चार्ट देखें →" : "View 24h Spraying Slots →"}
            </Link>
          </div>
        </div>

        {/* Soil & Irrigation Snapshot */}
        <div className="bg-white border border-[#DCE7DF] rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#5A7263]">
              {t("soil_irrigation")}
            </p>
            <p className="text-2xl font-black text-[#15422B] mt-1">
              {advisory
                ? lang === "hi"
                  ? advisory.soil_snapshot.moisture_status_hi
                  : advisory.soil_snapshot.moisture_status_en
                : loading
                ? "..."
                : "--"}
            </p>
            <p className="text-xs text-[#466352] mt-0.5">{farm.soil_type}</p>
          </div>

          <div className="mt-4 pt-3 border-t border-[#EDF3EE] space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#5A7263]">{lang === "hi" ? "मिट्टी नमी सूचकांक" : "Soil Moisture"}</span>
              <span className="font-bold text-[#15422B]">
                {advisory?.soil_snapshot?.moisture_index ?? "--"} m³/m³
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5A7263]">{lang === "hi" ? "दैनिक वाष्पीकरण (ET0)" : "Evapotranspiration"}</span>
              <span className="font-bold text-[#15422B]">
                {advisory?.soil_snapshot?.evapotranspiration_mm ?? "--"} mm/day
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5A7263]">{lang === "hi" ? "सिंचाई प्रणाली" : "Method"}</span>
              <span className="font-bold text-[#1B7440]">{farm.irrigation_type}</span>
            </div>
          </div>
        </div>

        {/* Mandi Snapshot */}
        <div className="bg-[#15422B] text-white rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#9AD9AE]">
                {t("live_mandi_prices")}
              </p>
              <p className="text-3xl font-black mt-1">
                {topMandi ? `₹${topMandi.modal_price.toLocaleString("en-IN")}` : loading ? "..." : "--"}
              </p>
              <p className="text-xs text-[#C3E5CD]">
                {topMandi ? `${topMandi.commodity} • ${topMandi.market}` : farm.mandi}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-[#9AD9AE]" />
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/15 space-y-2">
            {topMandi && (
              <div className="flex items-center justify-between text-xs text-[#D8EFE0]">
                <span>
                  {t("min_price")}: ₹{topMandi.min_price} | {t("max_price")}: ₹{topMandi.max_price}
                </span>
                <span className="font-bold text-[#9AD9AE]">
                  {topMandi.trend_pct >= 0 ? `+${topMandi.trend_pct}%` : `${topMandi.trend_pct}%`}
                </span>
              </div>
            )}
            <Link
              to="/dashboard/market"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#9AD9AE] hover:underline"
            >
              <span>{lang === "hi" ? "मंडी रुझान और बिक्री विंडो देखें" : "Open Mandi Trends & Selling Window"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Explainable Advice Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#1B7440]" />
            <h2 className="text-lg font-extrabold text-[#15422B]">{t("explainable_advice")}</h2>
          </div>
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#EAF5EC] text-[#165C33]">
            {lang === "hi" ? "नियम-आधारित पारदर्शी सलाह" : "Transparent Rule Engine"}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(advisory?.cards || []).map((card: any) => {
            const isOpen = expandedCard === card.id;
            const priorityStyle =
              card.priority === "high"
                ? "bg-amber-50 text-amber-800 border-amber-200"
                : card.priority === "medium"
                ? "bg-[#EAF5EC] text-[#165C33] border-[#C3E5CD]"
                : "bg-slate-100 text-slate-700 border-slate-200";

            return (
              <div
                key={card.id}
                className="bg-white border border-[#DCE7DF] rounded-2xl p-5 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${priorityStyle}`}>
                      {card.category.replace("_", " ")} • {card.priority}
                    </span>
                  </div>
                  <h3 className="font-extrabold text-base text-[#15422B]">
                    {lang === "hi" ? card.title_hi : card.title_en}
                  </h3>
                  <p className="text-sm text-[#2A4737] mt-1.5 leading-relaxed">
                    {lang === "hi" ? card.action_hi : card.action_en}
                  </p>
                  <p className="text-xs text-[#5A7263] mt-2">
                    {lang === "hi" ? card.explanation_hi : card.explanation_en}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#EDF3EE]">
                  <button
                    type="button"
                    onClick={() => setExpandedCard(isOpen ? null : card.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B7440] hover:underline"
                  >
                    <span>{t("why_this_advice")}</span>
                    {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>

                  {isOpen && (
                    <ul className="mt-2.5 space-y-1 bg-[#F4F8F4] rounded-xl p-3 border border-[#DCE7DF]">
                      {card.triggered_rules.map((rule: string, idx: number) => (
                        <li key={idx} className="text-[11px] font-mono text-[#15422B]">
                          • {rule}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
