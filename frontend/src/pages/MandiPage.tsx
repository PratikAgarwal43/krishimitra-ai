import { useEffect, useState } from "react";
import { Search, TrendingUp, TrendingDown, Minus, BadgeCheck } from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { apiFetch } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { LocationSelectorBar } from "../components/LocationSelectorBar";

export function MandiPage() {
  const { farm } = useAuth();
  const { lang, t } = useLanguage();

  const [stateFilter, setStateFilter] = useState(farm.state || "All");
  const [commodityFilter, setCommodityFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setStateFilter(farm.state || "All");
  }, [farm.state]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (stateFilter && stateFilter !== "All") params.set("state", stateFilter);
    if (commodityFilter && commodityFilter !== "All") params.set("commodity", commodityFilter);
    if (searchQuery.trim()) params.set("q", searchQuery.trim());

    apiFetch(`/mandi?${params.toString()}`)
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [stateFilter, commodityFilter, searchQuery]);

  const selling = data?.selling_window;
  const records = data?.records || [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#15422B]">{t("live_mandi_prices")}</h1>
          <p className="text-xs sm:text-sm text-[#5A7263]">
            {lang === "hi"
              ? "एपीएमसी न्यूनतम, मॉडल और अधिकतम भाव (₹/क्विंटल) और बिक्री समय चार्ट।"
              : "APMC Min / Modal / Max rates (INR/quintal) with selling-window trend insights."}
          </p>
        </div>

        {data && (
          <span
            className={`self-start inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
              data.is_live
                ? "bg-[#EAF5EC] text-[#165C33] border-[#C3E5CD]"
                : "bg-white text-[#355241] border-[#DCE7DF]"
            }`}
          >
            <BadgeCheck className="w-3.5 h-3.5 text-[#228B4E]" />
            <span>
              {data.is_live
                ? lang === "hi"
                  ? "लाइव AGMARKNET"
                  : "Live AGMARKNET"
                : lang === "hi"
                ? "सत्यापित APMC कैश"
                : "Verified APMC Cache"}
            </span>
          </span>
        )}
      </div>

      <LocationSelectorBar compact />

      {/* Filters */}
      <div className="bg-white border border-[#DCE7DF] rounded-2xl p-4 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-3">
        <select
          value={stateFilter}
          onChange={(e) => setStateFilter(e.target.value)}
          className="rounded-xl border border-[#DCE7DF] bg-[#F8FBF8] px-3 py-2.5 text-xs font-semibold"
        >
          <option value="All">{lang === "hi" ? "सभी राज्य" : "All States"}</option>
          {(data?.available_states || [
            "Maharashtra",
            "Uttar Pradesh",
            "Punjab",
            "Madhya Pradesh",
            "Gujarat",
            "Karnataka",
            "Rajasthan",
            "Haryana",
            "Bihar",
            "Telangana",
          ]).map((s: string) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={commodityFilter}
          onChange={(e) => setCommodityFilter(e.target.value)}
          className="rounded-xl border border-[#DCE7DF] bg-[#F8FBF8] px-3 py-2.5 text-xs font-semibold"
        >
          <option value="All">{lang === "hi" ? "सभी फसलें" : "All Commodities"}</option>
          {(data?.available_commodities || []).map((c: string) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <div className="relative">
          <Search className="w-4 h-4 text-[#5A7263] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={lang === "hi" ? "फसल, जिला या मंडी खोजें..." : "Search crop, district or mandi..."}
            className="w-full rounded-xl border border-[#DCE7DF] pl-9 pr-3 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#228B4E]"
          />
        </div>
      </div>

      {/* Selling Window Trend Chart */}
      {data?.trend_series && selling && (
        <div className="bg-white border border-[#DCE7DF] rounded-2xl p-5 shadow-sm grid lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-4 space-y-2.5">
            <span className="inline-block text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-[#EAF5EC] text-[#165C33]">
              {t("selling_window")}
            </span>
            <h2 className="text-xl font-black text-[#15422B]">
              {selling.commodity} — ₹{selling.current_modal.toLocaleString("en-IN")}{" "}
              <span className="text-xs font-semibold text-[#5A7263]">{t("per_quintal")}</span>
            </h2>
            <p className="text-xs font-bold text-[#1B7440]">
              {lang === "hi" ? selling.best_window_hi : selling.best_window_en}
            </p>
            <p className="text-xs text-[#466352] leading-relaxed">
              {lang === "hi" ? selling.reason_hi : selling.reason_en}
            </p>
          </div>

          <div className="lg:col-span-8 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.trend_series} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="mandiGreen" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#228B4E" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#228B4E" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EFE7" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#5A7263" }} />
                <YAxis
                  domain={["auto", "auto"]}
                  tick={{ fontSize: 10, fill: "#5A7263" }}
                  width={52}
                />
                <Tooltip
                  formatter={(value: any) => [`₹${value}/qtl`, "Modal Price"]}
                  contentStyle={{ borderRadius: "12px", borderColor: "#DCE7DF", fontSize: "12px" }}
                />
                <Area
                  type="monotone"
                  dataKey="modal_price"
                  stroke="#165C33"
                  strokeWidth={2.5}
                  fill="url(#mandiGreen)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Records: Mobile Cards + Desktop Table */}
      <div className="bg-white border border-[#DCE7DF] rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#5A7263]">
            {lang === "hi" ? "मंडी भाव लोड हो रहे हैं..." : "Loading mandi rates..."}
          </div>
        ) : records.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#5A7263]">
            {lang === "hi" ? "कोई मंडी रिकॉर्ड नहीं मिला।" : "No matching mandi records found."}
          </div>
        ) : (
          <>
            <div className="divide-y divide-[#EDF3EE] md:hidden">
              {records.map((r: any, idx: number) => (
                <div key={idx} className="p-4 space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-extrabold text-sm text-[#15422B]">
                        {r.commodity} <span className="text-xs font-medium text-[#5A7263]">({r.variety})</span>
                      </p>
                      <p className="text-xs text-[#466352]">
                        {r.market} • {r.district}, {r.state}
                      </p>
                    </div>
                    <TrendPill pct={r.trend_pct} />
                  </div>
                  <div className="grid grid-cols-3 gap-2 bg-[#F4F8F4] rounded-xl p-2.5 text-center text-xs">
                    <div>
                      <p className="text-[10px] text-[#5A7263]">{t("min_price")}</p>
                      <p className="font-bold">₹{r.min_price}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[#1B7440] font-bold">{t("modal_price")}</p>
                      <p className="font-black text-[#15422B]">₹{r.modal_price}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[#5A7263]">{t("max_price")}</p>
                      <p className="font-bold">₹{r.max_price}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F4F8F4] text-[#355241] border-b border-[#DCE7DF]">
                  <tr>
                    <th className="py-3 px-4 font-extrabold">{lang === "hi" ? "फसल / किस्म" : "Commodity"}</th>
                    <th className="py-3 px-4 font-extrabold">{t("mandi")}</th>
                    <th className="py-3 px-4 font-extrabold">{t("min_price")} ({t("per_quintal")})</th>
                    <th className="py-3 px-4 font-extrabold">{t("modal_price")} ({t("per_quintal")})</th>
                    <th className="py-3 px-4 font-extrabold">{t("max_price")} ({t("per_quintal")})</th>
                    <th className="py-3 px-4 font-extrabold">{lang === "hi" ? "रुझान" : "Trend"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF3EE]">
                  {records.map((r: any, idx: number) => (
                    <tr key={idx} className="hover:bg-[#F9FCF9]">
                      <td className="py-3 px-4">
                        <p className="font-bold text-[#15422B]">{r.commodity}</p>
                        <p className="text-[11px] text-[#5A7263]">{r.variety}</p>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-[#14281D]">{r.market}</p>
                        <p className="text-[11px] text-[#5A7263]">
                          {r.district}, {r.state}
                        </p>
                      </td>
                      <td className="py-3 px-4 font-semibold">₹{r.min_price.toLocaleString("en-IN")}</td>
                      <td className="py-3 px-4 font-black text-[#165C33] text-sm">
                        ₹{r.modal_price.toLocaleString("en-IN")}
                      </td>
                      <td className="py-3 px-4 font-semibold">₹{r.max_price.toLocaleString("en-IN")}</td>
                      <td className="py-3 px-4">
                        <TrendPill pct={r.trend_pct} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function TrendPill({ pct }: { pct: number }) {
  if (pct > 0) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EAF5EC] text-[#165C33] font-bold text-[11px]">
        <TrendingUp className="w-3 h-3" />+{pct}%
      </span>
    );
  }
  if (pct < 0) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-50 text-red-700 font-bold text-[11px]">
        <TrendingDown className="w-3 h-3" />
        {pct}%
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold text-[11px]">
      <Minus className="w-3 h-3" />
      0%
    </span>
  );
}
