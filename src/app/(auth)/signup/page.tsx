"use client";

import { useState } from "react";
import Link from "next/link";
import { Sprout, Mail, Lock, User, UserCircle2, Loader2, ArrowRight, MapPin, Wheat } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

export default function SignupPage() {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "Farmer",
    state: "Maharashtra",
    primaryCrop: "Cotton & Soybean"
  });
  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      login({ 
        name: formData.name, 
        email: formData.email, 
        role: formData.role as any,
        state: formData.state,
        primaryCrop: formData.primaryCrop,
        location: `${formData.state}, India`
      });
      localStorage.setItem("userState", formData.state);
      setLoading(false);
      router.push("/dashboard");
    }, 600);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#F7F5EC] relative overflow-hidden">
      {/* Decorative ambient gradients */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#78B96A]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#2F7D46]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-lg bg-white p-8 md:p-10 rounded-3xl shadow-xl border border-[#E7E4D8] relative z-10 space-y-6">
        
        {/* Brand Header */}
        <div className="text-center space-y-3">
          <Link href="/" className="inline-flex items-center gap-2.5 group">
            <div className="w-10 h-10 bg-gradient-to-br from-[#173F2A] to-[#2F7D46] rounded-xl flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <Sprout className="text-[#F7F5EC] w-5 h-5" />
            </div>
            <span className="text-2xl font-black text-[#173F2A] tracking-tight">KrishiMitra AI</span>
          </Link>
          <div>
            <h1 className="text-2xl font-black text-[#173F2A]">Join the Smart Farming Revolution</h1>
            <p className="text-xs font-semibold text-[#68746B] mt-1">
              Connect your farm with AI-driven weather, mandi intelligence & agronomy.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[11px] font-black uppercase tracking-wider text-[#68746B]">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#68746B]" />
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Ramesh Patel"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full bg-[#F7F5EC] border border-[#E7E4D8] rounded-2xl py-3 pl-10 pr-3 text-xs font-bold text-[#173F2A] focus:outline-none focus:border-[#2F7D46]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-black uppercase tracking-wider text-[#68746B]">
                Role
              </label>
              <div className="relative">
                <UserCircle2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#68746B] pointer-events-none" />
                <select 
                  value={formData.role}
                  onChange={(e) => setFormData({...formData, role: e.target.value})}
                  className="w-full bg-[#F7F5EC] border border-[#E7E4D8] rounded-2xl py-3 pl-10 pr-3 text-xs font-bold text-[#173F2A] focus:outline-none focus:border-[#2F7D46]"
                >
                  <option value="Farmer">Farmer</option>
                  <option value="FPO Member">FPO Member</option>
                  <option value="Agri-expert">Agri-expert</option>
                  <option value="Buyer">Buyer / Trader</option>
                  <option value="Researcher">Researcher</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[11px] font-black uppercase tracking-wider text-[#68746B]">
                Agricultural State
              </label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#68746B] pointer-events-none" />
                <select 
                  value={formData.state}
                  onChange={(e) => setFormData({...formData, state: e.target.value})}
                  className="w-full bg-[#F7F5EC] border border-[#E7E4D8] rounded-2xl py-3 pl-10 pr-3 text-xs font-bold text-[#173F2A] focus:outline-none focus:border-[#2F7D46]"
                >
                  <option value="Maharashtra">Maharashtra</option>
                  <option value="Uttar Pradesh">Uttar Pradesh</option>
                  <option value="Punjab">Punjab</option>
                  <option value="Madhya Pradesh">Madhya Pradesh</option>
                  <option value="Gujarat">Gujarat</option>
                  <option value="Karnataka">Karnataka</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-black uppercase tracking-wider text-[#68746B]">
                Primary Crop
              </label>
              <div className="relative">
                <Wheat className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#68746B]" />
                <input 
                  type="text"
                  placeholder="e.g. Potato, Wheat"
                  value={formData.primaryCrop}
                  onChange={(e) => setFormData({...formData, primaryCrop: e.target.value})}
                  className="w-full bg-[#F7F5EC] border border-[#E7E4D8] rounded-2xl py-3 pl-10 pr-3 text-xs font-bold text-[#173F2A] focus:outline-none focus:border-[#2F7D46]"
                />
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-black uppercase tracking-wider text-[#68746B]">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#68746B]" />
              <input 
                type="email" 
                required
                placeholder="ramesh@example.com"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full bg-[#F7F5EC] border border-[#E7E4D8] rounded-2xl py-3 pl-11 pr-4 text-xs font-bold text-[#173F2A] focus:outline-none focus:border-[#2F7D46]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-black uppercase tracking-wider text-[#68746B]">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#68746B]" />
              <input 
                type="password" 
                required
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                className="w-full bg-[#F7F5EC] border border-[#E7E4D8] rounded-2xl py-3 pl-11 pr-4 text-xs font-bold text-[#173F2A] focus:outline-none focus:border-[#2F7D46]"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full btn-primary py-3.5 flex items-center justify-center gap-2 text-xs md:text-sm shadow-md mt-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Create Account & Enter Portal <ArrowRight className="w-4 h-4" /></>}
          </button>
        </form>

        <div className="text-center text-xs text-[#68746B]">
          Already have an account?{" "}
          <Link href="/login" className="text-[#2F7D46] font-bold hover:underline">
            Sign In Here
          </Link>
        </div>
      </div>
    </div>
  );
}
