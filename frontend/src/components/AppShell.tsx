import { NavLink, Outlet, Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  CloudSun,
  TrendingUp,
  ScanLine,
  Bot,
  Settings,
  Sprout,
  Languages,
  LogOut,
  LogIn,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { useAuth } from "../context/AuthContext";

export function AppShell() {
  const { lang, toggleLang, t } = useLanguage();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { to: "/dashboard", label: t("nav_dashboard"), icon: LayoutDashboard, end: true },
    { to: "/dashboard/weather", label: t("nav_weather"), icon: CloudSun },
    { to: "/dashboard/market", label: t("nav_mandi"), icon: TrendingUp },
    { to: "/dashboard/disease", label: t("nav_disease"), icon: ScanLine },
    { to: "/dashboard/chat", label: t("nav_chat"), icon: Bot },
    { to: "/dashboard/settings", label: t("nav_profile"), icon: Settings },
  ];

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-[#F4F8F4] text-[#14281D] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-[#DCE7DF]">
        <div className="h-16 px-5 flex items-center gap-3 border-b border-[#DCE7DF]">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#15422B] to-[#228B4E] flex items-center justify-center text-white shadow-sm">
              <Sprout className="w-5 h-5" />
            </div>
            <div>
              <p className="text-lg font-extrabold text-[#15422B] leading-none">{t("app_name")}</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#228B4E] mt-0.5">
                {t("app_tagline")}
              </p>
            </div>
          </Link>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                    isActive
                      ? "bg-[#15422B] text-white shadow-sm"
                      : "text-[#355241] hover:bg-[#EAF5EC] hover:text-[#15422B]"
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#DCE7DF] space-y-3">
          <div className="bg-[#F4F8F4] rounded-xl p-3 border border-[#DCE7DF]">
            <p className="text-xs font-bold text-[#15422B] truncate">
              {user ? user.name : t("guest_mode")}
            </p>
            <p className="text-[11px] text-[#5A7263] truncate">
              {user ? user.email : lang === "hi" ? "सेव करने के लिए लॉगिन करें" : "Sign in to sync farm data"}
            </p>
          </div>
          {user ? (
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-[#DCE7DF] text-xs font-bold text-[#355241] hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t("logout")}</span>
            </button>
          ) : (
            <Link
              to="/login"
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[#228B4E] text-white text-xs font-bold hover:bg-[#165C33] transition"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{t("sign_in")}</span>
            </Link>
          )}
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        {/* Top Header */}
        <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur border-b border-[#DCE7DF] px-4 sm:px-6 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 lg:hidden">
            <div className="w-8 h-8 rounded-lg bg-[#15422B] flex items-center justify-center text-white">
              <Sprout className="w-4 h-4" />
            </div>
            <span className="font-extrabold text-[#15422B] text-base">{t("app_name")}</span>
          </Link>

          <div className="hidden lg:block text-xs font-semibold text-[#5A7263]">
            {user
              ? `${t("welcome_back")}, ${user.name}`
              : lang === "hi"
              ? "स्मार्ट कृषि डैशबोर्ड"
              : "Precision Advisory • Live Weather & APMC Mandi"}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EAF5EC] border border-[#C3E5CD] text-[#15422B] text-xs font-bold hover:bg-[#D8EFE0] transition"
            >
              <Languages className="w-3.5 h-3.5 text-[#1B7440]" />
              <span>{lang === "en" ? "EN / हिंदी" : "हिंदी / EN"}</span>
            </button>

            <div className="lg:hidden">
              {user ? (
                <button
                  onClick={handleLogout}
                  aria-label={t("logout")}
                  className="p-2 rounded-full border border-[#DCE7DF] text-[#355241]"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              ) : (
                <Link
                  to="/login"
                  className="px-3 py-1.5 rounded-full bg-[#15422B] text-white text-xs font-bold"
                >
                  {t("sign_in")}
                </Link>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 pb-24 lg:pb-8 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#DCE7DF] px-1 py-1.5 grid grid-cols-6 gap-0.5 shadow-lg">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-bold transition ${
                  isActive ? "text-[#15422B] bg-[#EAF5EC]" : "text-[#5A7263]"
                }`
              }
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span className="truncate max-w-full px-0.5">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
