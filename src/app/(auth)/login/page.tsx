"use client";

import { useState } from "react";
import Link from "next/link";
import { Sprout, Mail, Lock, Eye, EyeOff, Loader2, ArrowRight, ShieldCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!formData.email.includes("@")) {
      setError("Please provide a valid email address.");
      return;
    }

    setLoading(true);
    setTimeout(() => {
      // Derive a polite farmer name or retain existing
      const namePart = formData.email.split("@")[0].replace(/[^a-zA-Z]/g, " ");
      const formattedName = namePart ? namePart.charAt(0).toUpperCase() + namePart.slice(1) : "Rajesh Kumar";
      
      login({
        name: formattedName.length > 2 ? formattedName : "Rajesh Kumar",
        email: formData.email,
        role: "Farmer"
      });
      setLoading(false);
      router.push("/dashboard");
    }, 600);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#F7F5EC] relative overflow-hidden">
      {/* Decorative ambient gradients */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#78B96A]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#2F7D46]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-white p-8 md:p-10 rounded-3xl shadow-xl border border-[#E7E4D8] relative z-10 space-y-6">
        
        {/* Brand Header */}
        <div className="text-center space-y-3">
          <Link href="/" className="inline-flex items-center gap-2.5 group">
            <div className="w-10 h-10 bg-gradient-to-br from-[#173F2A] to-[#2F7D46] rounded-xl flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <Sprout className="text-[#F7F5EC] w-5 h-5" />
            </div>
            <span className="text-2xl font-black text-[#173F2A] tracking-tight">KrishiMitra AI</span>
          </Link>
          <div>
            <h1 className="text-2xl font-black text-[#173F2A]">Sign In to Farmer Portal</h1>
            <p className="text-xs font-semibold text-[#68746B] mt-1">
              Access real-time weather radar, APMC mandi rates & AI agronomist.
            </p>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-2xl bg-red-50 text-red-600 text-xs font-bold border border-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[11px] font-black uppercase tracking-wider text-[#68746B]">
              Registered Email
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#68746B]" />
              <input 
                type="email" 
                required
                className="w-full bg-[#F7F5EC] border border-[#E7E4D8] rounded-2xl py-3 pl-11 pr-4 text-xs font-bold text-[#173F2A] focus:outline-none focus:border-[#2F7D46]"
                placeholder="farmer@krishimitra.ai"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-black uppercase tracking-wider text-[#68746B]">
                Password
              </label>
              <Link href="/forgot-password" className="font-bold text-[#2F7D46] hover:underline text-[11px]">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#68746B]" />
              <input 
                type={showPassword ? "text" : "password"} 
                required
                className="w-full bg-[#F7F5EC] border border-[#E7E4D8] rounded-2xl py-3 pl-11 pr-11 text-xs font-bold text-[#173F2A] focus:outline-none focus:border-[#2F7D46]"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
              />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)} 
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#68746B]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full btn-primary py-3.5 flex items-center justify-center gap-2 text-xs md:text-sm shadow-md"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Sign In to Dashboard <ArrowRight className="w-4 h-4" /></>}
          </button>
        </form>

        <div className="p-3 bg-[#EAF5E8] rounded-2xl border border-[#78B96A]/30 flex items-center gap-2.5 text-[11px] font-semibold text-[#173F2A]">
          <ShieldCheck className="w-4 h-4 text-[#2F7D46] shrink-0" />
          <span>Demo Session: Any email/password will activate your farmer workspace.</span>
        </div>

        <div className="text-center text-xs text-[#68746B]">
          New to KrishiMitra?{" "}
          <Link href="/signup" className="text-[#2F7D46] font-bold hover:underline">
            Create an Account
          </Link>
        </div>
      </div>
    </div>
  );
}
