"use client";

import { useState, useEffect } from "react";
import { 
  Sprout, CloudSun, TrendingUp, MessageSquare, 
  ArrowUpRight, AlertCircle, Droplets, Wind,
  MapPin, Calendar, ChevronRight, CheckCircle2,
  Clock, ShieldAlert, Sparkles, RefreshCw, Loader2
} from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function DashboardOverview() {
  const { user } = useAuth();
  const [weatherData, setWeatherData] = useState<any>(null);
  const [marketItems, setMarketItems] = useState<any[]>([]);
  const [loadingWeather, setLoadingWeather] = useState(true);
  const [loadingMarket, setLoadingMarket] = useState(true);
  const [tasks, setTasks] = useState([
    { id: 1, title: "Drip Irrigation Cycle - Block A", time: "Today, 04:30 PM", completed: false },
    { id: 2, title: "Check Foliar Spray Window for Potato", time: "Tomorrow, 07:00 AM", completed: true },
    { id: 3, title: "Mandi Price Check for Cotton & Soybean", time: "Friday, 09:00 AM", completed: false },
  ]);

  useEffect(() => {
    // 1. Fetch live weather
    const lat = localStorage.getItem("userLat") || "20.5937";
    const lon = localStorage.getItem("userLon") || "78.9629";

    fetch(`/api/weather?lat=${lat}&lon=${lon}`)
      .then(res => res.json())
      .then(data => {
        setWeatherData(data);
        setLoadingWeather(false);
      })
      .catch(() => setLoadingWeather(false));

    // 2. Fetch live mandi prices
    const state = user?.state || localStorage.getItem("userState") || "Maharashtra";
    fetch(`/api/market?state=${encodeURIComponent(state)}`)
      .then(res => res.json())
      .then(data => {
        setMarketItems(data.records?.slice(0, 4) || []);
        setLoadingMarket(false);
      })
      .catch(() => setLoadingMarket(false));
  }, [user]);

  const toggleTask = (id: number) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const farmerName = user?.name?.split(" ")[0] || "Kisan";
  const farmerLocation = user?.location || "Central India Region";

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Welcome & Farm Context Banner */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-[#E7E4D8] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAF5E8] text-[#2F7D46] text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Farm Intelligence Center</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-black text-[#173F2A] tracking-tight">
            Namaste, {farmerName}!
          </h1>
          <p className="text-sm font-medium text-[#68746B] flex items-center gap-1.5 mt-1">
            <MapPin className="w-4 h-4 text-[#2F7D46]" />
            <span>Your farm in {farmerLocation} is active.</span>
            {user?.farmSize && <span className="font-bold text-[#173F2A]">({user.farmSize})</span>}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link 
            href="/dashboard/chat" 
            className="btn-primary flex items-center gap-2 text-xs md:text-sm"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Consult AI Expert</span>
          </Link>
          <Link 
            href="/dashboard/weather" 
            className="px-5 py-3 rounded-2xl border border-[#E7E4D8] hover:bg-[#F7F5EC] text-xs md:text-sm font-bold text-[#173F2A] transition-colors flex items-center gap-2"
          >
            <CloudSun className="w-4 h-4 text-[#2F7D46]" />
            <span>Live Radar</span>
          </Link>
        </div>
      </div>

      {/* Primary Analytics Grid: AI Priority Card + Live Weather Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: AI Priority Recommendation Card */}
        <div className="lg:col-span-8 bg-gradient-to-br from-[#173F2A] to-[#2F7D46] p-8 md:p-10 rounded-3xl text-white shadow-xl relative overflow-hidden flex flex-col justify-between">
          <div className="relative z-10 space-y-4">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 px-3.5 py-1.5 rounded-full text-xs font-bold text-[#78B96A]">
                <AlertCircle className="w-4 h-4 text-[#78B96A]" />
                <span>AI Priority Agronomy Advisory</span>
              </div>
              <span className="text-xs text-white/70 font-semibold bg-white/10 px-3 py-1 rounded-xl">
                High Priority
              </span>
            </div>

            <h2 className="text-2xl md:text-3xl font-black leading-tight max-w-xl">
              Apply Potassium-rich foliar nutrient before the dry spell ends.
            </h2>
            <p className="text-white/80 text-sm md:text-base leading-relaxed max-w-xl">
              Current humidity ({weatherData?.main?.humidity || 52}%) and ambient temperature are in the optimal assimilation range. Potassium application will strengthen cell walls and boost fruit quality.
            </p>
          </div>

          <div className="relative z-10 pt-8 mt-6 border-t border-white/15 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-6 text-xs text-white/75 font-medium">
              <span>Spray Window: <strong>Next 36 Hours</strong></span>
              <span>Crop: <strong>{user?.primaryCrop || "Tuber / Vegetables"}</strong></span>
            </div>
            <Link 
              href="/dashboard/chat" 
              className="bg-white hover:bg-[#F7F5EC] text-[#173F2A] px-6 py-3 rounded-2xl font-bold text-xs md:text-sm inline-flex items-center gap-2 transition-all shadow-md"
            >
              <span>Ask AI Expert for Dosage</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Decorative glow */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-[#78B96A]/15 rounded-full blur-3xl pointer-events-none" />
        </div>

        {/* Right: Real-time Weather Mini-Widget */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 md:p-8 border border-[#E7E4D8] shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#68746B]">Field Weather</p>
                <p className="text-xs font-semibold text-[#173F2A] truncate">{weatherData?.name || farmerLocation}</p>
              </div>
              <Link href="/dashboard/weather" className="text-xs font-bold text-[#2F7D46] hover:underline flex items-center gap-1">
                Full Radar <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {loadingWeather ? (
              <div className="py-8 flex flex-col items-center justify-center gap-2">
                <Loader2 className="w-6 h-6 animate-spin text-[#2F7D46]" />
                <p className="text-xs text-[#68746B]">Loading climate feeds...</p>
              </div>
            ) : (
              <div>
                <div className="flex items-baseline gap-3 my-2">
                  <span className="text-6xl font-black text-[#173F2A]">{Math.round(weatherData?.main?.temp ?? 31)}°</span>
                  <span className="text-base font-bold text-[#68746B] capitalize">
                    {weatherData?.weather?.[0]?.main || "Clear"}
                  </span>
                </div>
                <p className="text-xs text-[#2F7D46] font-semibold bg-[#EAF5E8] px-3 py-1.5 rounded-xl inline-block mb-6">
                  {weatherData?.agriculturalInsights?.spraySuitability || "Optimal"} Spraying Condition
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-[#F7F5EC] rounded-2xl">
                    <div className="flex items-center gap-1.5 text-xs text-[#68746B] mb-1">
                      <Droplets className="w-3.5 h-3.5 text-blue-600" />
                      <span>Humidity</span>
                    </div>
                    <p className="text-lg font-black text-[#173F2A]">{weatherData?.main?.humidity ?? 52}%</p>
                  </div>

                  <div className="p-3 bg-[#F7F5EC] rounded-2xl">
                    <div className="flex items-center gap-1.5 text-xs text-[#68746B] mb-1">
                      <Wind className="w-3.5 h-3.5 text-amber-600" />
                      <span>Wind</span>
                    </div>
                    <p className="text-lg font-black text-[#173F2A]">{weatherData?.windKmH ?? 11} km/h</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-[#E7E4D8]">
            <p className="text-[11px] text-[#68746B] leading-tight">
              {weatherData?.agriculturalInsights?.irrigationAdvice || "Standard irrigation cycle recommended today."}
            </p>
          </div>
        </div>
      </div>

      {/* Secondary Pulse Grid: Live Mandi Intelligence + Field Tasks + Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Mandi Price Pulse */}
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-[#E7E4D8] shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-[#2F7D46] flex items-center justify-center">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-[#173F2A] uppercase tracking-wider">Mandi Pulse</h3>
                  <p className="text-[11px] text-[#68746B]">{user?.state || "Maharashtra"} APMCs</p>
                </div>
              </div>
              <Link href="/dashboard/market" className="text-xs font-bold text-[#2F7D46] hover:underline flex items-center gap-1">
                View All <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {loadingMarket ? (
              <div className="py-6 flex flex-col items-center justify-center">
                <Loader2 className="w-5 h-5 animate-spin text-[#2F7D46]" />
              </div>
            ) : (
              <div className="space-y-2.5">
                {marketItems.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-[#F7F5EC] rounded-2xl text-xs">
                    <div>
                      <p className="font-bold text-[#173F2A]">{item.commodity}</p>
                      <p className="text-[10px] text-[#68746B]">{item.market}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-black text-[#173F2A]">₹{item.modal_price}</p>
                      <span className={`text-[10px] font-bold ${item.trend.includes("+") ? "text-emerald-600" : item.trend.includes("-") ? "text-red-500" : "text-gray-500"}`}>
                        {item.trend}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <p className="text-[10px] text-[#68746B] text-center pt-4 border-t border-[#E7E4D8] mt-4">
            Benchmark rates from APMC market records.
          </p>
        </div>

        {/* Interactive Field Action Checklist */}
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-[#E7E4D8] shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-[#173F2A] uppercase tracking-wider">Field Tasks</h3>
                  <p className="text-[11px] text-[#68746B]">Interactive Farming Checklist</p>
                </div>
              </div>
              <span className="text-xs font-bold text-[#2F7D46]">
                {tasks.filter(t => t.completed).length}/{tasks.length} Done
              </span>
            </div>

            <div className="space-y-2.5">
              {tasks.map((task) => (
                <div 
                  key={task.id}
                  onClick={() => toggleTask(task.id)}
                  className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 ${
                    task.completed 
                      ? "bg-[#EAF5E8]/60 border-[#78B96A]/30 text-[#68746B]" 
                      : "bg-[#F7F5EC] border-[#E7E4D8] text-[#173F2A] hover:border-[#2F7D46]/40"
                  }`}
                >
                  <div className={`w-5 h-5 rounded-lg flex items-center justify-center shrink-0 border ${
                    task.completed ? "bg-[#2F7D46] border-[#2F7D46] text-white" : "border-[#68746B]/40 bg-white"
                  }`}>
                    {task.completed && <CheckCircle2 className="w-3.5 h-3.5" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={`text-xs font-bold truncate ${task.completed ? "line-through opacity-70" : ""}`}>
                      {task.title}
                    </p>
                    <p className="text-[10px] text-[#68746B]">{task.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-[#E7E4D8] mt-4 flex items-center justify-between text-xs">
            <span className="text-[#68746B]">Tap to toggle status</span>
            <Link href="/dashboard/settings" className="font-bold text-[#2F7D46] hover:underline">
              Manage Farm
            </Link>
          </div>
        </div>

        {/* Agricultural Diagnostics & System Health */}
        <div className="bg-[#173F2A] text-white rounded-3xl p-6 md:p-8 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#78B96A] animate-pulse" />
              <h3 className="text-xs font-black uppercase tracking-widest text-[#78B96A]">Intelligence Health</h3>
            </div>
            
            <h4 className="text-xl font-bold leading-snug">
              Krishi Engine Synchronized
            </h4>
            <p className="text-xs text-white/80 leading-relaxed">
              OpenWeather feeds, APMC mandi rates, and Gemini agricultural reasoning are calibrated for your farm coordinates.
            </p>

            <div className="p-3 bg-white/10 rounded-2xl space-y-2 text-xs">
              <div className="flex items-center justify-between text-white/90">
                <span>Weather Data Feed</span>
                <span className="font-bold text-[#78B96A]">Connected</span>
              </div>
              <div className="flex items-center justify-between text-white/90">
                <span>Mandi Benchmark Cache</span>
                <span className="font-bold text-[#78B96A]">Synchronized</span>
              </div>
              <div className="flex items-center justify-between text-white/90">
                <span>AI Agronomy Model</span>
                <span className="font-bold text-[#78B96A]">Active</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 mt-4">
            <Link 
              href="/dashboard/chat" 
              className="text-xs font-bold text-[#78B96A] hover:underline flex items-center gap-1.5"
            >
              <span>Ask a question to AI Assistant</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
