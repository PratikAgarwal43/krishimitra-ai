import React, { useEffect, useRef, useState } from "react";
import { Bot, Send, Loader2, Sparkles, User as UserIcon } from "lucide-react";
import { apiFetch, getAuthToken } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export function ChatPage() {
  const { farm } = useAuth();
  const { lang, t } = useLanguage();

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (getAuthToken()) {
      apiFetch<{ messages: Message[] }>("/chat/history")
        .then((res) => {
          if (res?.messages?.length) {
            setMessages(res.messages);
          }
        })
        .catch(() => {});
    }
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const quickPrompts =
    lang === "hi"
      ? [
          `क्या आज ${farm.primary_crop} में छिड़काव करना सुरक्षित है?`,
          `${farm.district} मंडी में अभी बेचना चाहिए या रुकना चाहिए?`,
          `${farm.soil_type} मिट्टी के लिए सिंचाई सलाह दें।`,
        ]
      : [
          `Is today safe for spraying ${farm.primary_crop}?`,
          `Should I sell or hold based on ${farm.district} mandi prices?`,
          `Best fertilizer & irrigation plan for ${farm.farm_size_acres} acres of ${farm.primary_crop} in ${farm.soil_type}?`,
        ];

  const sendMessage = async (textToSend?: string) => {
    const text = (textToSend ?? input).trim();
    if (!text || sending) return;

    const priorHistory = messages.slice(-12);
    const nextHistory = [...messages, { role: "user" as const, content: text }];
    setMessages(nextHistory);
    if (!textToSend) setInput("");
    setSending(true);

    try {
      const res = await apiFetch<{ reply: string }>("/chat", {
        method: "POST",
        body: JSON.stringify({
          message: text,
          lang,
          lat: farm.lat,
          lon: farm.lon,
          state: farm.state,
          district: farm.district,
          mandi: farm.mandi,
          crop: farm.primary_crop,
          soil_type: farm.soil_type,
          irrigation_type: farm.irrigation_type,
          farm_size_acres: farm.farm_size_acres,
          sowing_stage: farm.sowing_stage,
          history: priorHistory,
        }),
      });
      setMessages((prev) => [...prev, { role: "assistant", content: res.reply }]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            lang === "hi"
              ? `त्रुटि: ${err?.message || "Gemini AI से संपर्क नहीं हो सका"}`
              : `Error: ${err?.message || "Could not reach Gemini AI Expert."}`,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <div className="flex flex-col h-[calc(100vh-11rem)] lg:h-[calc(100vh-6rem)] space-y-3">
      <div>
        <h1 className="text-2xl font-black text-[#15422B]">
          {lang === "hi" ? "AI कृषि विशेषज्ञ चैटबॉट" : "AI Krishi Expert Chatbot"}
        </h1>
        <div className="flex flex-wrap gap-1.5 mt-1.5">
          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#EAF5EC] text-[#165C33]">
            {farm.district}, {farm.state}
          </span>
          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white border border-[#DCE7DF] text-[#355241]">
            {farm.primary_crop} • {farm.farm_size_acres} {lang === "hi" ? "एकड़" : "Acres"}
          </span>
          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white border border-[#DCE7DF] text-[#355241]">
            {farm.soil_type}
          </span>
          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white border border-[#DCE7DF] text-[#355241]">
            {farm.mandi}
          </span>
        </div>
      </div>

      {/* Chat Thread */}
      <div className="flex-1 bg-white border border-[#DCE7DF] rounded-2xl p-4 overflow-y-auto space-y-3 shadow-sm">
        {messages.length === 0 && (
          <div className="py-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#EAF5EC] text-[#1B7440] flex items-center justify-center mx-auto">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <p className="font-extrabold text-[#15422B] text-sm">
                {lang === "hi"
                  ? "आपके खेत, मौसम और मंडी से जुड़ा लाइव Gemini AI सलाहकार"
                  : "Live Gemini AI grounded in your farm, weather & mandi context"}
              </p>
              <p className="text-xs text-[#5A7263] mt-1">
                {lang === "hi"
                  ? "नीचे दिए गए त्वरित प्रश्नों पर टैप करें या अपना प्रश्न लिखें:"
                  : "Tap a quick prompt or ask your own question:"}
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {quickPrompts.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="text-left text-xs font-semibold px-3 py-2 rounded-xl bg-[#F4F8F4] border border-[#DCE7DF] hover:bg-[#EAF5EC] text-[#15422B] transition"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex items-start gap-2.5 ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            {m.role === "assistant" && (
              <div className="w-7 h-7 rounded-lg bg-[#15422B] text-white flex items-center justify-center shrink-0 mt-0.5">
                <Bot className="w-4 h-4" />
              </div>
            )}
            <div
              className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm whitespace-pre-wrap leading-relaxed ${
                m.role === "user"
                  ? "bg-[#15422B] text-white rounded-br-sm"
                  : "bg-[#F4F8F4] border border-[#DCE7DF] text-[#14281D] rounded-bl-sm"
              }`}
            >
              {m.content}
            </div>
            {m.role === "user" && (
              <div className="w-7 h-7 rounded-lg bg-[#EAF5EC] text-[#15422B] flex items-center justify-center shrink-0 mt-0.5">
                <UserIcon className="w-4 h-4" />
              </div>
            )}
          </div>
        ))}

        {sending && (
          <div className="flex items-center gap-2 text-xs text-[#5A7263]">
            <Loader2 className="w-4 h-4 animate-spin text-[#1B7440]" />
            <span>{lang === "hi" ? "कृषिमित्र Gemini AI सोच रहा है..." : "KrishiMitra Gemini AI is thinking..."}</span>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Input Bar */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t("ask_krishi_expert")}
          className="flex-1 rounded-2xl border border-[#DCE7DF] bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#228B4E]"
        />
        <button
          type="submit"
          disabled={!input.trim() || sending}
          className="px-4 sm:px-5 rounded-2xl bg-[#15422B] text-white font-bold text-sm hover:bg-[#0E2D1D] disabled:opacity-50 transition inline-flex items-center gap-1.5"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">{lang === "hi" ? "भेजें" : "Send"}</span>
        </button>
      </form>
    </div>
  );
}
