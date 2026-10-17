"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { 
  Sprout, CloudSun, TrendingUp, Bot, ShieldCheck, 
  ArrowRight, CheckCircle2, ChevronRight, Phone, 
  Leaf, Droplets, MapPin, Sparkles, Compass, BarChart3,
  Calendar, Award, HeartHandshake, Eye
} from "lucide-react";

export default function LandingPage() {
  const [stats, setStats] = useState({
    weather: { temp: 31, condition: "Partly Cloudy", location: "Central India" },
    topCrop: { name: "Cotton", price: "₹7,250", trend: "+4.1%" }
  });

  useEffect(() => {
    // Fetch live sample data for the hero showcase
    fetch("/api/weather?lat=20.5937&lon=78.9629")
      .then(res => res.json())
      .then(data => {
        if (data.main) {
          setStats(prev => ({
            ...prev,
            weather: {
              temp: Math.round(data.main.temp),
              condition: data.weather?.[0]?.description || "Pleasant",
              location: data.name || "Nagpur Region"
            }
          }));
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-[#F7F5EC] text-[#202B24] selection:bg-[#78B96A]/20">
      {/* Top Banner */}
      <div className="bg-[#173F2A] text-white py-2 px-4 text-xs font-medium text-center flex items-center justify-center gap-3">
        <span className="bg-[#78B96A] text-[#173F2A] text-[10px] font-black uppercase px-2 py-0.5 rounded-full">New</span>
        <span>Empowering Indian Farmers with Google Gemini AI, live Mandi rates & precision weather.</span>
        <span className="hidden md:inline text-white/60">|</span>
        <span className="hidden md:inline-flex items-center gap-1 text-white/80">
          <Phone className="w-3 h-3 text-[#78B96A]" /> Kisan Helpline: 1800-180-1551
        </span>
      </div>

      {/* Navigation Bar */}
      <nav className="sticky top-0 z-50 bg-[#F7F5EC]/90 backdrop-blur-md border-b border-[#E7E4D8]">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-11 h-11 bg-gradient-to-br from-[#173F2A] to-[#2F7D46] rounded-2xl flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
              <Sprout className="text-[#F7F5EC] w-6 h-6" />
            </div>
            <div>
              <span className="text-2xl font-black text-[#173F2A] tracking-tight">KrishiMitra</span>
              <span className="text-xs font-bold text-[#78B96A] block -mt-1 tracking-wider uppercase">AI Smart Farming</span>
            </div>
          </Link>
          
          <div className="hidden lg:flex items-center gap-8 text-sm font-semibold text-[#68746B]">
            <a href="#features" className="hover:text-[#2F7D46] transition-colors">Platform Features</a>
            <a href="#live-preview" className="hover:text-[#2F7D46] transition-colors">Live Intelligence</a>
            <a href="#workflow" className="hover:text-[#2F7D46] transition-colors">How It Works</a>
            <a href="#faq" className="hover:text-[#2F7D46] transition-colors">Farmer FAQ</a>
          </div>

          <div className="flex items-center gap-4">
            <Link 
              href="/login" 
              className="text-sm font-bold text-[#173F2A] hover:text-[#2F7D46] px-4 py-2 transition-colors"
            >
              Sign In
            </Link>
            <Link 
              href="/dashboard" 
              className="bg-[#2F7D46] hover:bg-[#173F2A] text-white px-6 py-2.5 rounded-full font-bold text-sm transition-all duration-200 shadow-md hover:shadow-lg flex items-center gap-2"
            >
              <span>Farmer Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-16 pb-24 px-6 overflow-hidden agri-gradient-hero">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Headline & Action */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#EAF5E8] border border-[#78B96A]/30 text-[#173F2A] text-xs font-bold shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-[#2F7D46]" />
              <span>Next-Generation Agricultural AI for Bharat</span>
              <span className="bg-[#2F7D46] text-white text-[9px] px-1.5 py-0.5 rounded font-black">2026</span>
            </div>

            <h1 className="text-5xl md:text-6xl xl:text-7xl font-black text-[#173F2A] tracking-tight leading-[1.08]">
              Smart Agriculture Starts with <br />
              <span className="text-[#2F7D46] bg-gradient-to-r from-[#2F7D46] via-[#78B96A] to-[#2F7D46] bg-clip-text text-transparent">
                Hyper-Local Intelligence
              </span>
            </h1>

            <p className="text-lg md:text-xl text-[#68746B] font-medium max-w-2xl leading-relaxed">
              Equipping Indian farmers with real-time APMC Mandi price discovery, micro-climate weather forecasts, and conversational AI agronomy in Hindi & English.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
              <Link 
                href="/dashboard" 
                className="bg-[#2F7D46] hover:bg-[#173F2A] text-white px-8 py-4 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all duration-200 shadow-lg hover:shadow-xl hover:-translate-y-0.5"
              >
                <span>Launch Farmer Hub</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link 
                href="/dashboard/chat" 
                className="bg-white hover:bg-[#EAF5E8] text-[#173F2A] border border-[#E7E4D8] px-8 py-4 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all shadow-sm"
              >
                <Bot className="w-5 h-5 text-[#2F7D46]" />
                <span>Consult AI Expert</span>
              </Link>
            </div>

            {/* Trust Badges */}
            <div className="pt-6 border-t border-[#E7E4D8]/80 flex flex-wrap items-center gap-6 text-xs font-semibold text-[#68746B]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#2F7D46]" />
                <span>2,800+ APMC Mandis</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#2F7D46]" />
                <span>Hyper-local Weather Radar</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#2F7D46]" />
                <span>Hindi & English Voice Advisory</span>
              </div>
            </div>
          </div>

          {/* Right Column: Dynamic Live Agricultural Cards */}
          <div className="lg:col-span-5 relative">
            <div className="relative z-10 space-y-4">
              {/* Card 1: Live Weather Highlight */}
              <div className="bg-white rounded-3xl p-6 border border-[#E7E4D8] shadow-card hover:shadow-hover transition-all">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#EAF5E8] flex items-center justify-center text-[#2F7D46]">
                      <CloudSun className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#173F2A]">Field Micro-Climate</p>
                      <p className="text-[11px] text-[#68746B] font-medium">{stats.weather.location}</p>
                    </div>
                  </div>
                  <span className="bg-[#EAF5E8] text-[#2F7D46] text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                    Live OpenWeather
                  </span>
                </div>
                <div className="flex items-baseline justify-between pt-2">
                  <div>
                    <span className="text-5xl font-black text-[#173F2A]">{stats.weather.temp}°C</span>
                    <p className="text-xs font-semibold text-[#68746B] capitalize mt-1">{stats.weather.condition}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-[#2F7D46] bg-[#EAF5E8] px-3 py-1.5 rounded-xl block">
                      Optimal Spraying Window
                    </span>
                    <span className="text-[10px] text-[#68746B] font-medium mt-1 block">Wind: 9 km/h • Humidity: 54%</span>
                  </div>
                </div>
              </div>

              {/* Card 2: AI Priority Recommendation */}
              <div className="bg-gradient-to-br from-[#173F2A] to-[#2F7D46] rounded-3xl p-6 text-white shadow-card">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2 h-2 rounded-full bg-[#78B96A] animate-ping" />
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#78B96A]">AI Agronomy Recommendation</span>
                </div>
                <h3 className="text-lg font-bold leading-snug mb-2">
                  Apply Potassium-rich fertilizer to Potato crop within 48 hours.
                </h3>
                <p className="text-xs text-white/80 leading-relaxed mb-4">
                  Upcoming dry spell and current tuber bulk phase makes this the optimal application period for 15% yield gain.
                </p>
                <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
                  <span className="text-white/60">Confidence Score: 94%</span>
                  <Link href="/dashboard/chat" className="text-[#78B96A] font-bold hover:underline flex items-center gap-1">
                    Ask Details <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Card 3: Live Mandi Intelligence Snippet */}
              <div className="bg-white rounded-3xl p-6 border border-[#E7E4D8] shadow-card">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center text-amber-700">
                      <TrendingUp className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#173F2A]">APMC Mandi Rate Tracker</p>
                      <p className="text-[11px] text-[#68746B] font-medium">Maharashtra & UP Benchmarks</p>
                    </div>
                  </div>
                  <span className="text-xs font-black text-[#2F7D46]">{stats.topCrop.trend}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-[#F7F5EC] rounded-2xl">
                  <div>
                    <p className="font-bold text-sm text-[#173F2A]">{stats.topCrop.name}</p>
                    <p className="text-[11px] text-[#68746B]">Nagpur APMC Mandi</p>
                  </div>
                  <div className="text-right">
                    <p className="text-base font-black text-[#173F2A]">{stats.topCrop.price}</p>
                    <p className="text-[10px] text-[#68746B] font-semibold">Per Quintal</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Decorative background blur */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-[#78B96A]/20 rounded-full blur-3xl pointer-events-none" />
          </div>
        </div>
      </section>

      {/* Core Features Grid */}
      <section id="features" className="py-24 px-6 bg-white border-y border-[#E7E4D8]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <span className="text-xs font-black uppercase tracking-widest text-[#2F7D46] bg-[#EAF5E8] px-3.5 py-1.5 rounded-full">
              Full Spectrum Smart Agriculture
            </span>
            <h2 className="text-4xl md:text-5xl font-black text-[#173F2A] tracking-tight">
              Engineered for Every Acre, Every Season
            </h2>
            <p className="text-[#68746B] text-base md:text-lg">
              Designed specifically for smallholder and commercial farmers in India, combining satellite data, government mandi feeds, and generative AI.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <FeatureCard 
              icon={<CloudSun className="w-6 h-6 text-[#2F7D46]" />}
              title="Hyper-Local Weather & Spray Radar"
              description="Get hour-by-hour temperature, humidity, wind drift indicators, and agricultural spraying suitability windows to prevent pesticide waste."
              link="/dashboard/weather"
              badge="OpenWeather"
            />

            {/* Feature 2 */}
            <FeatureCard 
              icon={<TrendingUp className="w-6 h-6 text-[#2F7D46]" />}
              title="Live Mandi Price Intelligence"
              description="Track daily modal prices across Maharashtra, UP, Punjab, MP, and Gujarat mandis with AI-powered trend analysis for optimal selling timing."
              link="/dashboard/market"
              badge="APMC & OGD"
            />

            {/* Feature 3 */}
            <FeatureCard 
              icon={<Bot className="w-6 h-6 text-[#2F7D46]" />}
              title="Multilingual AI Krishi Expert"
              description="Ask in Hindi or English using voice or text. Receive scientific diagnoses for pest outbreaks, blights, nutrient deficiencies, and organic remedies."
              link="/dashboard/chat"
              badge="Gemini AI"
            />

            {/* Feature 4 */}
            <FeatureCard 
              icon={<Droplets className="w-6 h-6 text-[#2F7D46]" />}
              title="Precision Irrigation Guidance"
              description="Calculate soil moisture retention and receive daily recommendations on whether to irrigate or conserve water based on rainfall forecasts."
              link="/dashboard/weather"
              badge="Smart Water"
            />

            {/* Feature 5 */}
            <FeatureCard 
              icon={<Leaf className="w-6 h-6 text-[#2F7D46]" />}
              title="Crop Nutrition & NPK Dosages"
              description="Customized fertilizer application schedules for basal and top-dressing phases, tailored to your primary crop and acreage."
              link="/dashboard"
              badge="Agronomy"
            />

            {/* Feature 6 */}
            <FeatureCard 
              icon={<ShieldCheck className="w-6 h-6 text-[#2F7D46]" />}
              title="Farmer Profiles & Farm Geolocation"
              description="Lock in your farm coordinates to sync climate alerts and local mandi benchmarks automatically across all dashboard tabs."
              link="/dashboard/settings"
              badge="GPS Sync"
            />
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section id="workflow" className="py-24 px-6 bg-[#F7F5EC]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
            <span className="text-xs font-black uppercase tracking-widest text-[#2F7D46] bg-[#EAF5E8] px-3.5 py-1.5 rounded-full">
              Seamless Farmer Workflow
            </span>
            <h2 className="text-3xl md:text-4xl font-black text-[#173F2A]">
              Three Steps to Smarter Harvests
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            <WorkflowStep 
              number="01"
              title="Detect Your Farm Location"
              description="Use GPS or select your district to automatically calibrate micro-climate alerts and map nearest APMC market yards."
            />
            <WorkflowStep 
              number="02"
              title="Monitor Climate & Mandis"
              description="Receive proactive alerts on rain forecasts, optimal pesticide spraying hours, and price spikes before heading to market."
            />
            <WorkflowStep 
              number="03"
              title="Consult AI Agronomist"
              description="Upload crop symptoms or type your farming questions in your preferred language for instant scientific advice."
            />
          </div>
        </div>
      </section>

      {/* Impact Stats Banner */}
      <section className="py-16 bg-[#173F2A] text-white px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <p className="text-4xl md:text-5xl font-black text-[#78B96A]">2,800+</p>
            <p className="text-xs md:text-sm font-semibold text-white/70 mt-1 uppercase tracking-wider">APMC Mandis Covered</p>
          </div>
          <div>
            <p className="text-4xl md:text-5xl font-black text-[#78B96A]">10+</p>
            <p className="text-xs md:text-sm font-semibold text-white/70 mt-1 uppercase tracking-wider">Agricultural States</p>
          </div>
          <div>
            <p className="text-4xl md:text-5xl font-black text-[#78B96A]">24/7</p>
            <p className="text-xs md:text-sm font-semibold text-white/70 mt-1 uppercase tracking-wider">AI Voice & Chat Advisory</p>
          </div>
          <div>
            <p className="text-4xl md:text-5xl font-black text-[#78B96A]">100%</p>
            <p className="text-xs md:text-sm font-semibold text-white/70 mt-1 uppercase tracking-wider">Farmer-Centric Platform</p>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-24 px-6 bg-white border-t border-[#E7E4D8]">
        <div className="max-w-4xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-3xl md:text-4xl font-black text-[#173F2A]">Frequently Asked Questions</h2>
            <p className="text-[#68746B]">Common queries about KrishiMitra AI platform.</p>
          </div>

          <div className="space-y-4">
            <FaqItem 
              question="How accurate are the APMC Mandi prices?"
              answer="Mandi prices are aggregated directly through live Government of India Open Government Data (data.gov.in) feeds and verified APMC daily bulletins across major states including Maharashtra, Uttar Pradesh, Punjab, Madhya Pradesh, and Gujarat."
            />
            <FaqItem 
              question="Can I use KrishiMitra AI in Hindi or regional languages?"
              answer="Yes! Our AI Krishi Expert supports both Hindi and English with full text and speech recognition, allowing farmers to ask questions verbally and listen to audio answers."
            />
            <FaqItem 
              question="Is KrishiMitra AI free for farmers?"
              answer="Yes, the core weather alerts, APMC market price discovery, and agricultural recommendations are freely accessible to help farming communities make informed decisions."
            />
            <FaqItem 
              question="How does the Weather Spray Advisor work?"
              answer="Our algorithm evaluates live wind velocity (must be <15 km/h to prevent spray drift), relative humidity (50-70%), and rain probability within the next 24 hours to advise whether pesticide spraying will be effective."
            />
          </div>
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="py-20 px-6 bg-[#F7F5EC]">
        <div className="max-w-5xl mx-auto bg-gradient-to-br from-[#173F2A] to-[#2F7D46] rounded-[2.5rem] p-10 md:p-16 text-white text-center shadow-2xl relative overflow-hidden">
          <div className="relative z-10 space-y-6 max-w-2xl mx-auto">
            <h2 className="text-3xl md:text-5xl font-black leading-tight">
              Ready to Upgrade Your Farm with Smart Intelligence?
            </h2>
            <p className="text-white/80 text-base md:text-lg">
              Access hyper-local weather advisory, live mandi rates, and instant agricultural guidance customized to your land.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link 
                href="/dashboard" 
                className="w-full sm:w-auto bg-[#78B96A] hover:bg-[#68a75a] text-[#173F2A] px-10 py-4 rounded-2xl font-black text-base transition-all shadow-lg hover:shadow-xl"
              >
                Go to Farmer Dashboard
              </Link>
              <Link 
                href="/signup" 
                className="w-full sm:w-auto bg-white/10 hover:bg-white/20 text-white border border-white/20 px-8 py-4 rounded-2xl font-bold text-base transition-all"
              >
                Create Account
              </Link>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-96 h-96 bg-[#78B96A]/10 rounded-full blur-3xl pointer-events-none" />
        </div>
      </section>

      {/* Modern Footer */}
      <footer className="bg-[#173F2A] text-white pt-16 pb-12 px-6 border-t border-[#215338]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#78B96A] rounded-xl flex items-center justify-center">
                <Sprout className="text-[#173F2A] w-6 h-6" />
              </div>
              <span className="text-xl font-black tracking-tight">KrishiMitra AI</span>
            </div>
            <p className="text-white/70 text-xs leading-relaxed">
              Empowering farmers across Bharat with artificial intelligence, live APMC market data, and precise meteorological tracking.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-black uppercase tracking-widest text-[#78B96A] mb-4">Platform Modules</h4>
            <ul className="space-y-2.5 text-xs text-white/70 font-medium">
              <li><Link href="/dashboard" className="hover:text-white transition-colors">Farmer Hub</Link></li>
              <li><Link href="/dashboard/weather" className="hover:text-white transition-colors">Weather Radar</Link></li>
              <li><Link href="/dashboard/market" className="hover:text-white transition-colors">Mandi Prices</Link></li>
              <li><Link href="/dashboard/chat" className="hover:text-white transition-colors">AI Krishi Expert</Link></li>
              <li><Link href="/dashboard/settings" className="hover:text-white transition-colors">Farm Location & Profile</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-black uppercase tracking-widest text-[#78B96A] mb-4">Data Partners</h4>
            <ul className="space-y-2.5 text-xs text-white/70 font-medium">
              <li>OpenWeatherMap API</li>
              <li>Data.gov.in (OGD India)</li>
              <li>Google Gemini AI 1.5</li>
              <li>Ministry of Agriculture & Farmers Welfare</li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-black uppercase tracking-widest text-[#78B96A] mb-4">Kisan Support</h4>
            <div className="space-y-3 text-xs text-white/70">
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#78B96A]" />
                <span className="font-bold text-white">1800-180-1551 (Toll Free)</span>
              </p>
              <p>National Kisan Call Center, 6 AM to 10 PM, all 7 days.</p>
              <p className="text-[11px] text-white/50 pt-2">
                KrishiMitra AI Advisory is an auxiliary guidance tool. Always corroborate with local Krishi Vigyan Kendra (KVK).
              </p>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-white/60 gap-4">
          <p>© 2026 KrishiMitra AI. Built for the future of Indian Agriculture.</p>
          <div className="flex gap-6">
            <Link href="/dashboard/settings" className="hover:text-white">Privacy & Terms</Link>
            <a href="https://data.gov.in" target="_blank" rel="noreferrer" className="hover:text-white">OGD Compliance</a>
            <Link href="/dashboard" className="hover:text-white">Access Portal</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description, link, badge }: { icon: React.ReactNode; title: string; description: string; link: string; badge: string }) {
  return (
    <Link href={link} className="group bg-[#F7F5EC] hover:bg-white p-8 rounded-3xl border border-[#E7E4D8] hover:border-[#2F7D46]/40 transition-all duration-200 shadow-sm hover:shadow-card flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-6">
          <div className="w-12 h-12 rounded-2xl bg-white group-hover:bg-[#EAF5E8] border border-[#E7E4D8] flex items-center justify-center transition-colors">
            {icon}
          </div>
          <span className="text-[10px] font-black uppercase tracking-wider text-[#2F7D46] bg-white border border-[#E7E4D8] px-2.5 py-1 rounded-full">
            {badge}
          </span>
        </div>
        <h3 className="text-xl font-bold text-[#173F2A] mb-3 group-hover:text-[#2F7D46] transition-colors">{title}</h3>
        <p className="text-sm text-[#68746B] leading-relaxed">{description}</p>
      </div>
      <div className="pt-6 flex items-center gap-2 text-xs font-bold text-[#2F7D46] group-hover:translate-x-1 transition-transform">
        <span>Explore Feature</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </div>
    </Link>
  );
}

function WorkflowStep({ number, title, description }: { number: string; title: string; description: string }) {
  return (
    <div className="bg-white p-8 rounded-3xl border border-[#E7E4D8] shadow-sm space-y-4">
      <span className="text-3xl font-black text-[#78B96A] block">{number}</span>
      <h3 className="text-xl font-bold text-[#173F2A]">{title}</h3>
      <p className="text-sm text-[#68746B] leading-relaxed">{description}</p>
    </div>
  );
}

function FaqItem({ question, answer }: { question: string; answer: string }) {
  return (
    <div className="p-6 bg-[#F7F5EC] rounded-2xl border border-[#E7E4D8] space-y-2">
      <h4 className="font-bold text-base text-[#173F2A]">{question}</h4>
      <p className="text-sm text-[#68746B] leading-relaxed">{answer}</p>
    </div>
  );
}
