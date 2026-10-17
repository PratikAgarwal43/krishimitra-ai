"use client";

import React, { useState } from "react";
import { 
  LayoutDashboard, CloudSun, TrendingUp, MessageSquare, 
  Settings, LogOut, Bell, Search, User, Menu, X, Sprout,
  CheckCircle2, Sparkles, ChevronRight
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [mobileMenu, setMobileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: <LayoutDashboard className="w-5 h-5" /> },
    { href: "/dashboard/weather", label: "Weather Radar", icon: <CloudSun className="w-5 h-5" /> },
    { href: "/dashboard/market", label: "Mandi Intelligence", icon: <TrendingUp className="w-5 h-5" /> },
    { href: "/dashboard/chat", label: "AI Krishi Expert", icon: <MessageSquare className="w-5 h-5" /> },
    { href: "/dashboard/settings", label: "Farm Settings", icon: <Settings className="w-5 h-5" /> },
  ];

  const notifications = [
    { id: 1, title: "Optimal Spray Window Today", desc: "Wind < 10 km/h until 11:30 AM. Favorable for pest control.", time: "10m ago", unread: true },
    { id: 2, title: "Cotton Mandi Spike (+4.1%)", desc: "Modal prices rose to ₹7,250/qtl in Nagpur APMC.", time: "1h ago", unread: true },
    { id: 3, title: "Weather Forecast Update", desc: "Scattered cloud cover with no rain expected next 48h.", time: "3h ago", unread: false },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    const q = searchQuery.toLowerCase();
    if (q.includes("weather") || q.includes("rain") || q.includes("temp")) {
      router.push("/dashboard/weather");
    } else if (q.includes("mandi") || q.includes("price") || q.includes("rate") || q.includes("cotton") || q.includes("wheat")) {
      router.push("/dashboard/market");
    } else if (q.includes("pest") || q.includes("fertilizer") || q.includes("disease") || q.includes("ai")) {
      router.push("/dashboard/chat");
    } else {
      router.push("/dashboard/chat");
    }
    setSearchQuery("");
  };

  return (
    <div className="min-h-screen bg-[#F7F5EC] text-[#202B24] flex">
      {/* Sidebar Desktop */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-white border-r border-[#E7E4D8] hidden lg:flex flex-col z-40 shadow-sm">
        <div className="p-6 border-b border-[#E7E4D8]">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-gradient-to-br from-[#173F2A] to-[#2F7D46] rounded-xl flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
              <Sprout className="w-6 h-6 text-[#F7F5EC]" />
            </div>
            <div>
              <span className="font-black text-xl text-[#173F2A] tracking-tight block">KrishiMitra</span>
              <span className="text-[10px] font-bold text-[#78B96A] tracking-wider uppercase block">Smart Farming</span>
            </div>
          </Link>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link 
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3.5 px-4 py-3 rounded-2xl font-bold text-sm transition-all duration-200 ${
                  isActive 
                    ? "bg-[#173F2A] text-white shadow-md shadow-emerald-950/10" 
                    : "text-[#68746B] hover:bg-[#F7F5EC] hover:text-[#173F2A]"
                }`}
              >
                <span className={isActive ? "text-[#78B96A]" : "text-[#68746B]"}>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Farmer Info & Sign Out Footer */}
        <div className="p-4 border-t border-[#E7E4D8] space-y-2">
          <div className="p-3 bg-[#F7F5EC] rounded-2xl flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#2F7D46] text-white flex items-center justify-center font-black text-sm">
              {user?.name ? user.name[0] : "R"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-[#173F2A] truncate">{user?.name || "Rajesh Kumar"}</p>
              <p className="text-[10px] font-semibold text-[#68746B] truncate">{user?.location || "Uttar Pradesh"}</p>
            </div>
          </div>

          <button 
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-red-600 hover:bg-red-50 rounded-xl transition-all font-bold text-xs"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out Session</span>
          </button>
        </div>
      </aside>

      {/* Mobile Menu Drawer */}
      {mobileMenu && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setMobileMenu(false)} />
          <div className="relative w-72 max-w-[85%] bg-white h-full flex flex-col z-50 p-6 border-r border-[#E7E4D8] shadow-2xl">
            <div className="flex items-center justify-between pb-6 border-b border-[#E7E4D8]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 bg-[#173F2A] rounded-xl flex items-center justify-center text-white">
                  <Sprout className="w-5 h-5" />
                </div>
                <span className="font-black text-lg text-[#173F2A]">KrishiMitra</span>
              </div>
              <button onClick={() => setMobileMenu(false)} className="p-2 text-gray-500 hover:bg-gray-100 rounded-xl">
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 py-6 space-y-2 overflow-y-auto">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenu(false)}
                    className={`flex items-center gap-3.5 px-4 py-3 rounded-2xl font-bold text-sm ${
                      isActive ? "bg-[#173F2A] text-white" : "text-[#68746B] hover:bg-[#F7F5EC]"
                    }`}
                  >
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="pt-4 border-t border-[#E7E4D8]">
              <button 
                onClick={logout}
                className="w-full flex items-center gap-3 px-4 py-3 text-red-600 bg-red-50 rounded-2xl font-bold text-sm"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        {/* Top Header */}
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-[#E7E4D8] flex items-center justify-between px-6 lg:px-10 sticky top-0 z-30">
          {/* Quick Search */}
          <form onSubmit={handleSearch} className="relative w-80 max-w-full hidden md:block">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#68746B]" />
            <input 
              type="text" 
              placeholder="Search weather, mandi rates, pests..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#F7F5EC] border border-[#E7E4D8] rounded-full py-2.5 pl-11 pr-4 text-xs font-semibold text-[#173F2A] focus:outline-none focus:border-[#2F7D46] transition-colors"
            />
          </form>

          {/* Right Header Controls */}
          <div className="flex items-center gap-4 ml-auto">
            {/* Notification Bell */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2.5 bg-[#F7F5EC] hover:bg-[#EAF5E8] border border-[#E7E4D8] rounded-2xl transition-colors"
                title="Agricultural Alerts"
              >
                <Bell className="w-5 h-5 text-[#173F2A]" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-[#2F7D46] rounded-full ring-2 ring-white" />
              </button>

              {/* Notifications Dropdown */}
              {showNotifications && (
                <div className="absolute right-0 mt-3 w-80 bg-white rounded-3xl border border-[#E7E4D8] shadow-2xl p-4 z-50 animate-in fade-in slide-in-from-top-2">
                  <div className="flex items-center justify-between pb-3 border-b border-[#E7E4D8] mb-3">
                    <p className="text-xs font-black uppercase text-[#173F2A]">Field Alerts & Updates</p>
                    <span className="text-[10px] bg-[#EAF5E8] text-[#2F7D46] font-bold px-2 py-0.5 rounded-full">3 New</span>
                  </div>
                  <div className="space-y-2.5 max-h-72 overflow-y-auto">
                    {notifications.map((n) => (
                      <div key={n.id} className="p-3 bg-[#F7F5EC] rounded-2xl text-xs space-y-1">
                        <div className="flex items-center justify-between">
                          <p className="font-bold text-[#173F2A]">{n.title}</p>
                          <span className="text-[9px] text-[#68746B]">{n.time}</span>
                        </div>
                        <p className="text-[#68746B] text-[11px] leading-relaxed">{n.desc}</p>
                      </div>
                    ))}
                  </div>
                  <div className="pt-3 border-t border-[#E7E4D8] text-center">
                    <button 
                      onClick={() => setShowNotifications(false)}
                      className="text-[11px] font-bold text-[#2F7D46] hover:underline"
                    >
                      Close Alerts
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Profile Avatar & Info */}
            <Link href="/dashboard/settings" className="flex items-center gap-3 pl-2 sm:pl-4 border-l border-[#E7E4D8] group">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-black text-[#173F2A] group-hover:text-[#2F7D46] transition-colors">{user?.name || "Rajesh Kumar"}</p>
                <p className="text-[10px] font-bold uppercase text-[#78B96A] tracking-wider">{user?.role || "Farmer"}</p>
              </div>
              <div className="w-10 h-10 bg-gradient-to-br from-[#173F2A] to-[#2F7D46] rounded-2xl flex items-center justify-center text-white font-black text-sm shadow-sm group-hover:scale-105 transition-transform">
                {user?.name ? user.name[0] : "R"}
              </div>
            </Link>

            {/* Mobile Hamburger Button */}
            <button 
              className="lg:hidden p-2.5 bg-[#F7F5EC] border border-[#E7E4D8] rounded-2xl text-[#173F2A]"
              onClick={() => setMobileMenu(true)}
              aria-label="Open Mobile Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Page Children */}
        <main className="p-6 md:p-10 flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}
