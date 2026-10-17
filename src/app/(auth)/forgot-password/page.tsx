"use client";

import { useState } from "react";
import Link from "next/link";
import { Sprout, Mail, ArrowLeft, Loader2, CheckCircle2 } from "lucide-react";

export default function ForgotPasswordPage() {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [email, setEmail] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setSent(true);
      setLoading(false);
    }, 800);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#F7F5EC] relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#78B96A]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-white p-8 md:p-10 rounded-3xl shadow-xl border border-[#E7E4D8] relative z-10 space-y-6">
        <div className="text-center space-y-3">
          <Link href="/" className="inline-flex items-center gap-2.5 group">
            <div className="w-10 h-10 bg-gradient-to-br from-[#173F2A] to-[#2F7D46] rounded-xl flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <Sprout className="text-[#F7F5EC] w-5 h-5" />
            </div>
            <span className="text-2xl font-black text-[#173F2A] tracking-tight">KrishiMitra</span>
          </Link>
          
          {!sent ? (
            <div>
              <h1 className="text-2xl font-black text-[#173F2A]">Reset Your Password</h1>
              <p className="text-xs font-semibold text-[#68746B] mt-1">
                Enter your registered email address to receive password recovery instructions.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="w-14 h-14 bg-[#EAF5E8] rounded-full flex items-center justify-center mx-auto text-[#2F7D46]">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h1 className="text-2xl font-black text-[#173F2A]">Recovery Link Sent</h1>
              <p className="text-xs font-semibold text-[#68746B]">
                Password recovery instructions have been dispatched to <span className="font-bold text-[#173F2A]">{email}</span>.
              </p>
            </div>
          )}
        </div>

        {!sent ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[11px] font-black uppercase tracking-wider text-[#68746B]">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#68746B]" />
                <input 
                  type="email" 
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#F7F5EC] border border-[#E7E4D8] rounded-2xl py-3 pl-11 pr-4 text-xs font-bold text-[#173F2A] focus:outline-none focus:border-[#2F7D46]"
                  placeholder="farmer@example.com"
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full btn-primary py-3.5 flex items-center justify-center gap-2 text-xs md:text-sm shadow-md"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Send Recovery Instructions"}
            </button>
          </form>
        ) : (
          <button 
            onClick={() => setSent(false)}
            className="w-full py-3 bg-[#F7F5EC] hover:bg-[#EAF5E8] border border-[#E7E4D8] rounded-2xl text-xs font-bold text-[#173F2A] transition-colors"
          >
            Resend Email
          </button>
        )}

        <div className="text-center">
          <Link href="/login" className="inline-flex items-center gap-2 text-xs text-[#2F7D46] font-bold hover:underline">
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
