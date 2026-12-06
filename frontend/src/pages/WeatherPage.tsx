import { useEffect, useState } from "react";
import { CloudSun, Wind, Droplets, Thermometer, CloudRain, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import { apiFetch } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { LocationSelectorBar } from "../components/LocationSelectorBar";

export function WeatherPage() {
  const { farm } = useAuth();
  const { lang, t } = useLanguage();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const qs = new URLSearchParams({
      lat: String(farm.lat),
      lon: String(farm.lon),
      state: farm.state,
      district: farm.district,
    }).toString();

    apiFetch(`/weather?${qs}`)
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [farm.lat, farm.lon, farm.state, farm.district]);

  const spray = data?.spraying_window;
  const cur = data?.current;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-[#15422B]">
          {lang === "hi" ? "मौसम और छिड़काव विंडो" : "Weather & Spraying Window"}
        </h1>
        <p className="text-xs sm:text-sm text-[#5A7263]">
          {lang === "hi"
            ? "ओपन-मेटियो लाइव हाइपर-लोकल मौसम और सुरक्षित कीटनाशक छिड़काव समय।"
            : "Live Open-Meteo hyper-local weather & 24-hour safe spraying schedule."}
        </p>
      </div>

      <LocationSelectorBar compact />

      {loading && !data ? (
        <div className="bg-white border border-[#DCE7DF] rounded-2xl p-8 text-center text-sm text-[#5A7263]">
          {lang === "hi" ? "लाइव मौसम लोड हो रहा है..." : "Loading live weather..."}
        </div>
      ) : (
        data && (
          <>
            {/* Current Hero */}
            <div className="bg-white border border-[#DCE7DF] rounded-2xl p-5 sm:p-6 shadow-sm grid md:grid-cols-12 gap-5 items-center">
              <div className="md:col-span-5 flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#EAF5EC] text-[#1B7440] flex items-center justify-center shrink-0">
                  <CloudSun className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase text-[#5A7263]">
                    {data.location.district}, {data.location.state}
                  </p>
                  <p className="text-4xl font-black text-[#15422B]">{cur.temp_c}°C</p>
                  <p className="text-sm font-semibold text-[#355241]">
                    {lang === "hi" ? cur.condition_hi : cur.condition_en}
                  </p>
                </div>
              </div>

              <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-[#F4F8F4] rounded-xl p-3 border border-[#DCE7DF]">
                  <div className="flex items-center gap-1 text-[11px] font-bold text-[#5A7263]">
                    <Droplets className="w-3.5 h-3.5 text-[#228B4E]" />
                    <span>{lang === "hi" ? "नमी" : "Humidity"}</span>
                  </div>
                  <p className="text-lg font-extrabold text-[#15422B] mt-1">{cur.humidity}%</p>
                </div>
                <div className="bg-[#F4F8F4] rounded-xl p-3 border border-[#DCE7DF]">
                  <div className="flex items-center gap-1 text-[11px] font-bold text-[#5A7263]">
                    <Wind className="w-3.5 h-3.5 text-[#228B4E]" />
                    <span>{lang === "hi" ? "हवा" : "Wind"}</span>
                  </div>
                  <p className="text-lg font-extrabold text-[#15422B] mt-1">{cur.wind_kmh} km/h</p>
                </div>
                <div className="bg-[#F4F8F4] rounded-xl p-3 border border-[#DCE7DF]">
                  <div className="flex items-center gap-1 text-[11px] font-bold text-[#5A7263]">
                    <CloudRain className="w-3.5 h-3.5 text-[#228B4E]" />
                    <span>{lang === "hi" ? "बारिश संभावना" : "Rain Prob"}</span>
                  </div>
                  <p className="text-lg font-extrabold text-[#15422B] mt-1">{cur.rain_prob}%</p>
                </div>
                <div className="bg-[#F4F8F4] rounded-xl p-3 border border-[#DCE7DF]">
                  <div className="flex items-center gap-1 text-[11px] font-bold text-[#5A7263]">
                    <Thermometer className="w-3.5 h-3.5 text-[#228B4E]" />
                    <span>{lang === "hi" ? "अनुभव" : "Feels Like"}</span>
                  </div>
                  <p className="text-lg font-extrabold text-[#15422B] mt-1">{cur.feels_like_c}°C</p>
                </div>
              </div>
            </div>

            {/* Spraying Window Banner & 24h Hourly Grid */}
            <div className="bg-white border border-[#DCE7DF] rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-extrabold text-[#15422B]">{t("spraying_window")} (24h)</h2>
                  <p className="text-xs text-[#466352] mt-0.5">
                    {lang === "hi" ? spray.summary_hi : spray.summary_en}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-[11px] font-bold">
                  <span className="px-2.5 py-1 rounded-full bg-[#EAF5EC] text-[#165C33]">{t("ideal")}</span>
                  <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800">{t("caution")}</span>
                  <span className="px-2.5 py-1 rounded-full bg-red-50 text-red-700">{t("avoid")}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
                {(spray.hourly || []).map((slot: any) => {
                  const style =
                    slot.spray_status === "ideal"
                      ? "bg-[#EAF5EC] border-[#C3E5CD] text-[#15422B]"
                      : slot.spray_status === "caution"
                      ? "bg-amber-50 border-amber-200 text-amber-900"
                      : "bg-red-50 border-red-200 text-red-900";
                  const Icon =
                    slot.spray_status === "ideal"
                      ? CheckCircle2
                      : slot.spray_status === "caution"
                      ? AlertTriangle
                      : XCircle;

                  return (
                    <div
                      key={slot.time}
                      title={lang === "hi" ? slot.spray_reason_hi : slot.spray_reason_en}
                      className={`rounded-xl border p-2.5 text-xs ${style}`}
                    >
                      <div className="flex items-center justify-between font-extrabold">
                        <span>{slot.time}</span>
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <p className="text-[11px] mt-1 font-semibold">
                        {slot.temp_c}°C • {slot.wind_kmh} km/h
                      </p>
                      <p className="text-[10px] opacity-80">
                        {lang === "hi" ? "बारिश" : "Rain"} {slot.rain_prob}%
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 7-Day Forecast */}
            <div className="bg-white border border-[#DCE7DF] rounded-2xl p-5 shadow-sm space-y-3">
              <h2 className="text-lg font-extrabold text-[#15422B]">
                {lang === "hi" ? "7-दिन का पूर्वानुमान" : "7-Day Forecast"}
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
                {(data.daily || []).map((d: any) => (
                  <div
                    key={d.date}
                    className="bg-[#F4F8F4] border border-[#DCE7DF] rounded-xl p-3 text-center space-y-1"
                  >
                    <p className="text-xs font-extrabold text-[#15422B]">{d.date}</p>
                    <p className="text-[11px] text-[#5A7263]">
                      {lang === "hi" ? d.condition_hi : d.condition_en}
                    </p>
                    <p className="text-sm font-black text-[#165C33]">
                      {d.temp_max}° / {d.temp_min}°
                    </p>
                    <p className="text-[11px] text-[#466352]">
                      {d.rain_prob}% ({d.precip_mm} mm)
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </>
        )
      )}
    </div>
  );
}
