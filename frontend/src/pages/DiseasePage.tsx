import React, { useState } from "react";
import { UploadCloud, ScanLine, CheckCircle2, AlertTriangle, Loader2, ShieldAlert, Leaf, Sparkles } from "lucide-react";
import { apiFetch } from "../lib/api";
import { useLanguage } from "../context/LanguageContext";

export function DiseasePage() {
  const { lang, t } = useLanguage();

  const [cropName, setCropName] = useState("auto");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    setResult(null);
    setError(null);
    setPreviewUrl(URL.createObjectURL(selected));
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setAnalyzing(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      if (cropName !== "auto") {
        formData.append("crop_name", cropName);
      }

      const res = await apiFetch("/disease/predict", {
        method: "POST",
        body: formData,
      });
      setResult(res);
    } catch (err: any) {
      setError(err?.message || "Failed to analyze crop image with Gemini Vision.");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-[#15422B]">
          {lang === "hi" ? "फसल रोग पहचान व उपचार" : "Crop Disease Detection"}
        </h1>
        <p className="text-xs sm:text-sm text-[#5A7263]">
          {lang === "hi"
            ? "पत्ती की फोटो अपलोड करें — स्वचालित गुणवत्ता जांच के साथ Gemini Vision से सटीक पहचान व उपचार पाएं।"
            : "Upload a leaf photo for automated image quality check and live Gemini Vision diagnosis & treatment."}
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        {/* Upload Card */}
        <div className="lg:col-span-5 bg-white border border-[#DCE7DF] rounded-2xl p-5 shadow-sm space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#355241] mb-1">
              {lang === "hi" ? "फसल चुनें" : "Select Crop"}
            </label>
            <select
              value={cropName}
              onChange={(e) => setCropName(e.target.value)}
              className="w-full rounded-xl border border-[#DCE7DF] bg-[#F8FBF8] px-3 py-2.5 text-xs font-semibold"
            >
              <option value="auto">
                {lang === "hi" ? "फोटो से फसल स्वतः पहचानें (Auto-Detect)" : "Auto-Detect Crop from Image"}
              </option>
              {["Cotton", "Wheat", "Paddy (Rice)", "Tomato", "Potato", "Soybean", "Maize", "Mustard", "Onion", "Chilli"].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <label className="block border-2 border-dashed border-[#B7D7C1] bg-[#F4F8F4] hover:bg-[#EAF5EC] rounded-2xl p-5 text-center cursor-pointer transition">
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Leaf preview"
                className="max-h-56 mx-auto rounded-xl object-contain"
              />
            ) : (
              <div className="py-6 space-y-2">
                <UploadCloud className="w-10 h-10 text-[#1B7440] mx-auto" />
                <p className="text-sm font-bold text-[#15422B]">{t("upload_leaf")}</p>
                <p className="text-[11px] text-[#5A7263]">
                  {lang === "hi" ? "साफ़ दिन की रोशनी में JPG/PNG अपलोड करें" : "JPG/PNG in natural daylight works best"}
                </p>
              </div>
            )}
          </label>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
              {error}
            </div>
          )}

          <button
            type="button"
            disabled={!file || analyzing}
            onClick={handleAnalyze}
            className="w-full py-3 rounded-xl bg-[#15422B] text-white font-bold text-sm hover:bg-[#0E2D1D] disabled:opacity-50 transition flex items-center justify-center gap-2"
          >
            {analyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <ScanLine className="w-4 h-4" />}
            <span>{analyzing ? (lang === "hi" ? "Gemini Vision जांच कर रहा है..." : "Analyzing with Gemini Vision...") : t("analyze_crop")}</span>
          </button>
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-7 space-y-4">
          {!result ? (
            <div className="bg-white border border-[#DCE7DF] rounded-2xl p-8 text-center text-sm text-[#5A7263] h-full flex flex-col items-center justify-center">
              <Leaf className="w-10 h-10 text-[#228B4E] mb-3 opacity-60" />
              <p className="font-semibold text-[#15422B]">
                {lang === "hi"
                  ? "फोटो अपलोड करके 'फसल स्वास्थ्य जांचें' दबाएं।"
                  : "Upload a leaf photo and tap Analyze Crop Health to view Gemini Vision diagnosis & treatment."}
              </p>
            </div>
          ) : (
            <>
              {/* Quality Check Card */}
              <div className="bg-white border border-[#DCE7DF] rounded-2xl p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-extrabold text-sm text-[#15422B]">{t("image_quality")}</h2>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      result.quality.passed
                        ? "bg-[#EAF5EC] text-[#165C33]"
                        : "bg-amber-50 text-amber-800"
                    }`}
                  >
                    {result.quality.passed ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5" />
                    )}
                    {result.quality.score}/100
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <div className="bg-[#F4F8F4] rounded-xl p-2.5">
                    <p className="text-[10px] text-[#5A7263]">{lang === "hi" ? "रिज़ॉल्यूशन" : "Resolution"}</p>
                    <p className="font-bold">
                      {result.quality.width}×{result.quality.height}
                    </p>
                  </div>
                  <div className="bg-[#F4F8F4] rounded-xl p-2.5">
                    <p className="text-[10px] text-[#5A7263]">{lang === "hi" ? "रोशनी" : "Brightness"}</p>
                    <p className="font-bold">{result.quality.brightness}</p>
                  </div>
                  <div className="bg-[#F4F8F4] rounded-xl p-2.5">
                    <p className="text-[10px] text-[#5A7263]">{lang === "hi" ? "तीक्ष्णता" : "Sharpness"}</p>
                    <p className="font-bold">{result.quality.sharpness}</p>
                  </div>
                  <div className="bg-[#F4F8F4] rounded-xl p-2.5">
                    <p className="text-[10px] text-[#5A7263]">{lang === "hi" ? "पत्ती क्षेत्र" : "Leaf Area"}</p>
                    <p className="font-bold">{result.quality.plant_coverage_pct}%</p>
                  </div>
                </div>

                {(lang === "hi" ? result.quality.issues_hi : result.quality.issues_en)?.length > 0 && (
                  <ul className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900 space-y-1">
                    {(lang === "hi" ? result.quality.issues_hi : result.quality.issues_en).map(
                      (iss: string, i: number) => (
                        <li key={i}>• {iss}</li>
                      )
                    )}
                  </ul>
                )}
              </div>

              {/* Diagnosis & Treatment */}
              <div className="bg-white border border-[#DCE7DF] rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-[#15422B] text-white">
                        <Sparkles className="w-3 h-3 text-[#9AD9AE]" />
                        {result.source === "gemini_vision" ? "GEMINI VISION AI" : "LEAF COLOR ANALYSIS"}
                      </span>
                      {(result.identified_crop || result.identified_crop_hi) && (
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#EAF5EC] text-[#165C33]">
                          {lang === "hi" ? "पहचानी गई फसल: " : "Detected Crop: "}
                          {lang === "hi"
                            ? result.identified_crop_hi || result.identified_crop
                            : result.identified_crop}
                        </span>
                      )}
                    </div>
                    <h3 className="text-xl font-black text-[#15422B] mt-2">
                      {lang === "hi" ? result.diagnosis_hi : result.diagnosis_en}
                    </h3>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-[#165C33]">
                      {Math.round((result.confidence || 0) * 100)}% {lang === "hi" ? "विश्वास" : "Confidence"}
                    </p>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800">
                      <ShieldAlert className="w-3 h-3" /> {result.severity}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-[#355241] leading-relaxed">
                  {lang === "hi" ? result.symptoms_hi : result.symptoms_en}
                </p>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="bg-[#F4F8F4] border border-[#DCE7DF] rounded-xl p-3.5">
                    <p className="text-xs font-extrabold text-[#165C33] mb-1.5">
                      {lang === "hi" ? "जैविक उपचार" : "Organic Treatment"}
                    </p>
                    <ul className="space-y-1 text-xs text-[#2A4737]">
                      {(lang === "hi" ? result.organic_treatment_hi : result.organic_treatment_en)?.map(
                        (s: string, i: number) => (
                          <li key={i}>• {s}</li>
                        )
                      )}
                    </ul>
                  </div>

                  <div className="bg-[#F4F8F4] border border-[#DCE7DF] rounded-xl p-3.5">
                    <p className="text-xs font-extrabold text-[#15422B] mb-1.5">
                      {lang === "hi" ? "रासायनिक उपचार" : "Chemical Treatment"}
                    </p>
                    <ul className="space-y-1 text-xs text-[#2A4737]">
                      {(lang === "hi" ? result.chemical_treatment_hi : result.chemical_treatment_en)?.map(
                        (s: string, i: number) => (
                          <li key={i}>• {s}</li>
                        )
                      )}
                    </ul>
                  </div>
                </div>

                <div className="bg-[#EAF5EC] rounded-xl p-3 text-xs text-[#15422B]">
                  <span className="font-extrabold">{lang === "hi" ? "रोकथाम: " : "Prevention: "}</span>
                  {lang === "hi" ? result.prevention_hi : result.prevention_en}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
