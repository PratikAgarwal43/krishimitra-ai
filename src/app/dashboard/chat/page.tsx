"use client";

import React, { useState, useEffect, useRef } from "react";
import { 
  Send, Mic, MicOff, Volume2, VolumeX, 
  Trash2, Globe, Sparkles, Bot, Loader2,
  CheckCircle2, AlertCircle, ArrowRight, User
} from "lucide-react";

interface Message {
  role: "user" | "bot";
  content: string;
  timestamp: string;
  source?: string;
}

export default function ChatPage() {
  const [input, setInput] = useState("");
  const [language, setLanguage] = useState<"Hindi" | "English">("English");
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speakingIdx, setSpeakingIdx] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([
    { 
      role: "bot", 
      content: "Namaste! I am your AI Krishi Expert. I can assist you with pest management, soil health, fertilizer dosage, irrigation planning, and mandi price strategies. How can I help you today?", 
      timestamp: "09:00 AM",
      source: "agronomy_expert_engine"
    }
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Initialize Speech Recognition if supported by browser
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = language === "Hindi" ? "hi-IN" : "en-IN";

        recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInput(transcript);
          setIsListening(false);
        };

        recognition.onerror = () => {
          setIsListening(false);
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recognition;
      }
    }
  }, [language]);

  const toggleVoiceInput = () => {
    if (!recognitionRef.current) {
      alert("Voice input is not supported in this browser. Please use Google Chrome or Edge.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.lang = language === "Hindi" ? "hi-IN" : "en-IN";
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.warn("Speech recognition error:", err);
      }
    }
  };

  // Text to Speech playback
  const handleSpeak = (text: string, idx: number) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      alert("Audio playback is not supported on this device.");
      return;
    }

    if (speakingIdx === idx) {
      window.speechSynthesis.cancel();
      setSpeakingIdx(null);
      return;
    }

    window.speechSynthesis.cancel();
    const cleanText = text.replace(/[*_#`]/g, ""); // strip markdown tokens
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = language === "Hindi" ? "hi-IN" : "en-IN";
    utterance.onend = () => setSpeakingIdx(null);
    utterance.onerror = () => setSpeakingIdx(null);

    setSpeakingIdx(idx);
    window.speechSynthesis.speak(utterance);
  };

  const handleSend = async (customMessage?: string) => {
    const textToSend = customMessage || input;
    if (!textToSend.trim()) return;

    const userMsg: Message = {
      role: "user",
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!customMessage) setInput("");
    setIsTyping(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          message: textToSend,
          history: messages,
          language
        })
      });

      const data = await response.json();
      
      const botMsg: Message = {
        role: "bot",
        content: data.reply || "I am analyzing your crop data. Please formulate your question with specific crop details.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        source: data.source
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      const errorMsg: Message = {
        role: "bot",
        content: "I am ready to assist with your farm questions. Please ask about pest control, fertilizers, or mandi marketing strategies.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        source: "fallback"
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const quickQuestions = [
    "How do I control Tomato blight and leaf curling?",
    "What is the recommended fertilizer schedule for Wheat?",
    "When is the best time to spray pesticide based on wind?",
    "How can I test soil moisture without costly sensors?",
    "What are organic neem oil solutions for sucking pests?"
  ];

  return (
    <div className="max-w-5xl mx-auto h-[calc(100vh-140px)] flex flex-col space-y-4 animate-in fade-in duration-500">
      
      {/* Chat Header */}
      <div className="bg-white rounded-3xl border border-[#E7E4D8] p-5 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 bg-gradient-to-br from-[#173F2A] to-[#2F7D46] rounded-2xl flex items-center justify-center text-white shadow-sm">
            <Bot className="w-6 h-6 text-[#F7F5EC]" />
          </div>
          <div>
            <h2 className="text-base font-black text-[#173F2A] flex items-center gap-2">
              <span>AI Krishi Agronomist</span>
              <span className="text-[10px] font-bold bg-[#EAF5E8] text-[#2F7D46] px-2 py-0.5 rounded-full uppercase">
                Active
              </span>
            </h2>
            <p className="text-xs text-[#68746B] font-medium">
              Agricultural Advisory • Scientific Crop & Pest Care
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Language Switcher */}
          <div className="flex items-center gap-2 bg-[#F7F5EC] border border-[#E7E4D8] rounded-2xl px-3 py-1.5">
            <Globe className="w-4 h-4 text-[#2F7D46]" />
            <select 
              value={language}
              onChange={(e) => setLanguage(e.target.value as "Hindi" | "English")}
              className="bg-transparent text-xs font-bold text-[#173F2A] outline-none cursor-pointer"
            >
              <option value="English">English</option>
              <option value="Hindi">हिन्दी (Hindi)</option>
            </select>
          </div>

          {/* Clear Chat */}
          <button 
            onClick={() => {
              if (confirm("Reset conversation history?")) {
                setMessages([messages[0]]);
              }
            }}
            className="p-2.5 text-[#68746B] hover:text-red-600 hover:bg-red-50 rounded-2xl transition-colors"
            title="Clear Chat History"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages Stream Container */}
      <div className="flex-1 bg-white rounded-3xl border border-[#E7E4D8] p-6 md:p-8 overflow-y-auto space-y-6 shadow-sm">
        {messages.map((msg, i) => (
          <div key={i} className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"} gap-2`}>
            <div className="flex items-center gap-2 px-1">
              {msg.role === "bot" ? (
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#2F7D46]">
                  <Bot className="w-3.5 h-3.5" />
                  <span>Krishi Expert</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#68746B]">
                  <User className="w-3.5 h-3.5" />
                  <span>You</span>
                </div>
              )}
              <span className="text-[10px] text-[#68746B]">• {msg.timestamp}</span>
            </div>

            <div className={`p-5 rounded-3xl max-w-2xl text-sm leading-relaxed shadow-sm ${
              msg.role === "user" 
                ? "bg-[#173F2A] text-white rounded-tr-none font-medium" 
                : "bg-[#F7F5EC] text-[#202B24] border border-[#E7E4D8] rounded-tl-none font-normal"
            }`}>
              <div className="whitespace-pre-wrap">{msg.content}</div>

              {msg.role === "bot" && (
                <div className="flex items-center justify-between pt-3 mt-3 border-t border-[#E7E4D8]/80 text-[11px]">
                  <span className="text-[10px] font-bold text-[#68746B]">
                    {msg.source === "gemini_1.5_flash" ? "Powered by Google Gemini AI" : "Verified Agronomic Knowledge Engine"}
                  </span>
                  
                  {/* Text to Speech button */}
                  <button 
                    onClick={() => handleSpeak(msg.content, i)}
                    className="flex items-center gap-1 text-[#2F7D46] hover:text-[#173F2A] font-bold"
                  >
                    {speakingIdx === i ? (
                      <>
                        <VolumeX className="w-3.5 h-3.5 text-red-600 animate-pulse" />
                        <span className="text-red-600">Stop Voice</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Listen</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex items-center gap-3 text-xs font-bold text-[#2F7D46] animate-pulse">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Consulting agricultural knowledge base...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Suggestion Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs no-scrollbar">
        <span className="text-[10px] font-black uppercase text-[#68746B] whitespace-nowrap pl-1">
          Quick Topics:
        </span>
        {quickQuestions.map((q, idx) => (
          <button 
            key={idx}
            onClick={() => handleSend(q)}
            className="whitespace-nowrap px-3.5 py-1.5 rounded-full bg-white hover:bg-[#EAF5E8] border border-[#E7E4D8] text-[#173F2A] text-xs font-medium hover:border-[#2F7D46]/40 transition-colors shrink-0 shadow-sm"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Message Input Form */}
      <div className="bg-white rounded-3xl border border-[#E7E4D8] p-3 md:p-4 shadow-sm">
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          className="flex items-center gap-3"
        >
          {/* Voice Input Mic Button */}
          <button 
            type="button" 
            onClick={toggleVoiceInput}
            className={`p-3 rounded-2xl transition-all ${
              isListening 
                ? "bg-red-500 text-white animate-pulse" 
                : "bg-[#F7F5EC] text-[#2F7D46] hover:bg-[#EAF5E8]"
            }`}
            title={isListening ? "Listening... click to stop" : "Speak question in Hindi or English"}
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          <input 
            type="text" 
            placeholder={
              language === "Hindi" 
                ? "अपनी फसल, बीमारी, खाद या मंडी का सवाल यहाँ लिखें या बोलें..." 
                : "Ask about crop diseases, NPK fertilizers, weather spray timing..."
            }
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 bg-transparent border-none py-3 text-sm font-semibold text-[#173F2A] placeholder:text-[#68746B]/70 focus:outline-none"
          />

          <button 
            type="submit"
            disabled={!input.trim() || isTyping}
            className="bg-[#2F7D46] hover:bg-[#173F2A] text-white p-3.5 rounded-2xl transition-all shadow-md disabled:opacity-40 disabled:cursor-not-allowed"
            title="Send query"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>

    </div>
  );
}
