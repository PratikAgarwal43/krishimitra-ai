import { useEffect, useState } from "react";
import { MapPin, Navigation, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { apiFetch } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

type LocationHierarchy = Record<
  string,
  Record<string, { lat: number; lon: number; mandis: string[] }>
>;

const FALLBACK_LOCATIONS: LocationHierarchy = {
  Maharashtra: {
    Nagpur: { lat: 21.1458, lon: 79.0882, mandis: ["Nagpur APMC", "Kalmeshwar Mandi"] },
    Nashik: { lat: 19.9975, lon: 73.7898, mandis: ["Lasalgaon Mandi", "Pimpalgaon APMC"] },
    Pune: { lat: 18.5204, lon: 73.8567, mandis: ["Pune Gultekdi APMC", "Baramati Mandi"] },
  },
  Rajasthan: {
    Jaipur: { lat: 26.9124, lon: 75.7873, mandis: ["Jaipur Muhana Mandi", "Chomu APMC"] },
    Kota: { lat: 25.2138, lon: 75.8648, mandis: ["Kota Bhama Shah Mandi"] },
    Jodhpur: { lat: 26.2389, lon: 73.0243, mandis: ["Jodhpur Basni Mandi"] },
  },
  "Uttar Pradesh": {
    Agra: { lat: 27.1767, lon: 78.0081, mandis: ["Agra Mandi", "Fatehabad Mandi"] },
    Lucknow: { lat: 26.8467, lon: 80.9462, mandis: ["Lucknow Naveen Mandi"] },
  },
  Punjab: {
    Ludhiana: { lat: 30.901, lon: 75.8573, mandis: ["Khanna Mandi", "Ludhiana Grain Market"] },
  },
};

export function LocationSelectorBar({ compact = false }: { compact?: boolean }) {
  const { farm, setFarmLocation } = useAuth();
  const { lang, t } = useLanguage();
  const [hierarchy, setHierarchy] = useState<LocationHierarchy>(FALLBACK_LOCATIONS);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<{ type: "ok" | "err"; msg: string } | null>(null);

  useEffect(() => {
    apiFetch<{ states: LocationHierarchy }>("/locations/states")
      .then((res) => {
        if (res?.states && Object.keys(res.states).length > 0) {
          setHierarchy(res.states);
        }
      })
      .catch(() => {});
  }, []);

  const baseStates = Object.keys(hierarchy);
  const states =
    farm.state && !baseStates.includes(farm.state) ? [farm.state, ...baseStates] : baseStates;

  const baseDistricts = Object.keys(hierarchy[farm.state] || {});
  const districts =
    farm.district && !baseDistricts.includes(farm.district)
      ? [farm.district, ...baseDistricts]
      : baseDistricts.length > 0
      ? baseDistricts
      : [farm.district || "Nagpur"];

  const currentDistrict = districts.includes(farm.district) ? farm.district : districts[0];
  const presetMandis = hierarchy[farm.state]?.[currentDistrict]?.mandis || [];
  const mandis =
    farm.mandi && !presetMandis.includes(farm.mandi)
      ? [farm.mandi, ...presetMandis]
      : presetMandis.length > 0
      ? presetMandis
      : [`${currentDistrict} APMC`];

  const handleStateChange = (newState: string) => {
    const dists = Object.keys(hierarchy[newState] || {});
    const firstDist = dists[0] || "";
    const info = hierarchy[newState]?.[firstDist];
    setGpsStatus(null);
    setFarmLocation({
      state: newState,
      district: firstDist,
      mandi: info?.mandis?.[0] || `${firstDist || newState} APMC`,
      lat: info?.lat ?? farm.lat,
      lon: info?.lon ?? farm.lon,
    });
  };

  const handleDistrictChange = (newDistrict: string) => {
    const info = hierarchy[farm.state]?.[newDistrict];
    setGpsStatus(null);
    setFarmLocation({
      district: newDistrict,
      mandi: info?.mandis?.[0] || `${newDistrict} APMC`,
      lat: info?.lat ?? farm.lat,
      lon: info?.lon ?? farm.lon,
    });
  };

  const handleMandiChange = (newMandi: string) => {
    setFarmLocation({ mandi: newMandi });
  };

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus({
        type: "err",
        msg: lang === "hi" ? "ब्राउज़र GPS का समर्थन नहीं करता" : "Geolocation not supported",
      });
      return;
    }
    setGpsLoading(true);
    setGpsStatus(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          const rev = await apiFetch<{
            state: string;
            district: string;
            mandi: string;
            source?: string;
          }>(`/locations/reverse?lat=${latitude}&lon=${longitude}`);
          await setFarmLocation({
            lat: Number(latitude.toFixed(4)),
            lon: Number(longitude.toFixed(4)),
            state: rev.state,
            district: rev.district,
            mandi: rev.mandi,
          });
          setGpsStatus({
            type: "ok",
            msg:
              lang === "hi"
                ? `GPS अपडेट: ${rev.district}, ${rev.state}`
                : `GPS synced: ${rev.district}, ${rev.state}`,
          });
        } catch {
          await setFarmLocation({
            lat: Number(latitude.toFixed(4)),
            lon: Number(longitude.toFixed(4)),
          });
          setGpsStatus({
            type: "ok",
            msg: `${latitude.toFixed(4)}°N, ${longitude.toFixed(4)}°E`,
          });
        } finally {
          setGpsLoading(false);
        }
      },
      () => {
        setGpsLoading(false);
        setGpsStatus({
          type: "err",
          msg:
            lang === "hi"
              ? "GPS अनुमति अस्वीकृत — कृपया नीचे से जिला चुनें"
              : "Location denied — select State/District manually",
        });
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  return (
    <div className="bg-white border border-[#DCE7DF] rounded-2xl p-3.5 sm:p-4 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[#15422B]">
            <div className="w-8 h-8 rounded-xl bg-[#EAF5EC] flex items-center justify-center text-[#1B7440]">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#5A7263]">
                {lang === "hi" ? "खेत और मंडी स्थान" : "Farm & Mandi Location"}
              </p>
              <p className="text-xs font-bold text-[#15422B]">
                {farm.district}, {farm.state} • {farm.lat.toFixed(2)}°N, {farm.lon.toFixed(2)}°E
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleUseGps}
            disabled={gpsLoading}
            className="md:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#165C33] text-white text-xs font-semibold hover:bg-[#15422B] disabled:opacity-60 transition"
          >
            {gpsLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Navigation className="w-3.5 h-3.5" />}
            <span>{t("use_gps")}</span>
          </button>
        </div>

        <div className={`grid grid-cols-1 ${compact ? "sm:grid-cols-3" : "sm:grid-cols-3 lg:flex-1"} gap-2.5 flex-1`}>
          <select
            aria-label={t("state")}
            value={farm.state}
            onChange={(e) => handleStateChange(e.target.value)}
            className="w-full rounded-xl border border-[#DCE7DF] bg-[#F8FBF8] px-3 py-2 text-xs font-semibold text-[#14281D] focus:outline-none focus:ring-2 focus:ring-[#228B4E]"
          >
            {states.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            aria-label={t("district")}
            value={currentDistrict}
            onChange={(e) => handleDistrictChange(e.target.value)}
            className="w-full rounded-xl border border-[#DCE7DF] bg-[#F8FBF8] px-3 py-2 text-xs font-semibold text-[#14281D] focus:outline-none focus:ring-2 focus:ring-[#228B4E]"
          >
            {districts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            aria-label={t("mandi")}
            value={mandis.includes(farm.mandi) ? farm.mandi : mandis[0]}
            onChange={(e) => handleMandiChange(e.target.value)}
            className="w-full rounded-xl border border-[#DCE7DF] bg-[#F8FBF8] px-3 py-2 text-xs font-semibold text-[#14281D] focus:outline-none focus:ring-2 focus:ring-[#228B4E]"
          >
            {mandis.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handleUseGps}
          disabled={gpsLoading}
          className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#165C33] text-white text-xs font-semibold hover:bg-[#15422B] disabled:opacity-60 transition shrink-0"
        >
          {gpsLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Navigation className="w-3.5 h-3.5" />}
          <span>{t("use_gps")}</span>
        </button>
      </div>

      {gpsStatus && (
        <div
          className={`mt-2.5 flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg ${
            gpsStatus.type === "ok"
              ? "bg-[#EAF5EC] text-[#165C33]"
              : "bg-amber-50 text-amber-800"
          }`}
        >
          {gpsStatus.type === "ok" ? (
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          )}
          <span>{gpsStatus.msg}</span>
        </div>
      )}
    </div>
  );
}
