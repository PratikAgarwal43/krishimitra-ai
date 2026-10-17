import { NextResponse } from "next/server";

// Comprehensive domain-specific Agronomy Knowledge Base for Indian Farming
function getAgriculturalKnowledgeReply(query: string, language: string = "English"): string {
  const q = query.toLowerCase();

  const isHindi = language.toLowerCase().includes("hindi") || /[\u0900-\u097F]/.test(query);

  if (q.includes("pest") || q.includes("कीट") || q.includes("कीड़ा") || q.includes("blight") || q.includes("insect")) {
    if (isHindi) {
      return `🌿 **कीट एवं रोग नियंत्रण सलाह (Pest & Disease Advisory):**

1. **शुरुआती लक्षण:** पत्तियों का मुड़ना या पीले धब्बे आमतौर पर एफिड्स (Aphids) या फफूंद (Fungus) के कारण होते हैं।
2. **जैविक रोकथाम:** 
   - 5 मिली नीम का तेल (Neem Oil 10,000 PPM) प्रति लीटर पानी में 1 ग्राम सर्फ के साथ मिलाकर छिड़काव करें।
   - पीला स्टिकी ट्रैप (Yellow Sticky Trap) 10-12 प्रति एकड़ लगाएं।
3. **रासायनिक उपचार (गंभीर स्थिति में):** 
   - चूसक कीटों के लिए: इमिडाक्लोप्रिड (Imidacloprid 17.8% SL) 0.5 मिली/लीटर।
   - फफूंद (Blight) के लिए: मैंकोजेब (Mancozeb 75% WP) 2 ग्राम प्रति लीटर पानी।
4. **महत्वपूर्ण:** छिड़काव हमेशा सुबह 8-10 बजे या शाम 4-6 बजे के बीच करें जब तेज धूप न हो।`;
    }
    return `🌿 **Pest & Disease Management Advisory:**

1. **Initial Diagnosis:** Leaf curling, yellow mottling, or dark spots typically indicate sucking pests (thrips, aphids) or early fungal blight.
2. **Organic/Bio Protection:**
   - Spray cold-pressed Neem Oil (10,000 PPM) at 5ml/liter of water with 1g liquid soap as surfactant.
   - Install 10–12 Yellow & Blue Sticky Traps per acre to monitor insect populations.
3. **Chemical Intervention (If pest threshold exceeds 15%):**
   - For sucking pests: Imidacloprid 17.8% SL @ 0.5ml/L or Thiamethoxam 25% WG @ 0.3g/L.
   - For fungal blight/leaf spots: Mancozeb 75% WP @ 2g/L or Azoxystrobin + Difenoconazole @ 1ml/L.
4. **Best Spraying Window:** Spray during early morning (7–10 AM) or late afternoon (4–6 PM) with wind speeds below 12 km/h.`;
  }

  if (q.includes("fertilizer") || q.includes("खाद") || q.includes("npk") || q.includes("urea") || q.includes("यूरिया") || q.includes("dap")) {
    if (isHindi) {
      return `🌱 **उर्वरक एवं पोषण प्रबंधन (Fertilizer Advisory):**

1. **संतुलित पोषण सूत्र:** मिट्टी परीक्षण के अनुसार N:P:K का आदर्श अनुपात 4:2:1 बनाए रखें।
2. **बेसल डोज (बुवाई के समय):**
   - डीएपी (DAP) या एनपीके 12:32:16 के साथ 10 किलोग्राम जिंक सल्फेट प्रति एकड़ दें।
3. **टॉप ड्रेसिंग (वृद्धि काल में):**
   - यूरिया को एक साथ न दें। इसे 2-3 बराबर किस्तों में सिंचाई के बाद छिड़कें।
   - फूल और फल आने पर 00:52:34 या 13:00:45 (घुलनशील एनपीके) का 5 ग्राम/लीटर पर्णीय छिड़काव करें।
4. **जैविक विकल्प:** प्रति एकड़ 2-3 ट्रॉली अच्छी सड़ी हुई गोबर की खाद (FYM) या 500 किग्रा वर्मीकम्पोस्ट अवश्य मिलाएं।`;
    }
    return `🌱 **Soil Nutrition & Fertilizer Advisory:**

1. **Balanced Nutrition:** Maintain an N-P-K balance of 4:2:1 adjusted for your soil test report.
2. **Basal Application (At Sowing/Planting):**
   - Apply DAP (50 kg/acre) or NPK 12:32:16 along with 10 kg Zinc Sulphate (21%) per acre.
3. **Top Dressing & Foliar Feeding:**
   - Split Urea applications into 2–3 intervals after irrigation to prevent nitrogen leaching.
   - During vegetative peak to flowering: Spray water-soluble NPK 19:19:19 @ 5g/L.
   - During fruit/grain development: Spray NPK 00:00:50 (Potassium Sulphate) @ 5g/L for grain luster and weight.
4. **Organic Boost:** Apply 2–3 tonnes of well-decomposed FYM or 500 kg Vermicompost per acre before seedbed preparation.`;
  }

  if (q.includes("irrigation") || q.includes("पानी") || q.includes("सिंचाई") || q.includes("water")) {
    if (isHindi) {
      return `💧 **स्मार्ट सिंचाई सलाह (Irrigation Advisory):**

1. **सिंचाई का समय:** मिट्टी में 50-60% नमी रहने पर ही पानी दें। उंगली से 2 इंच मिट्टी दबाकर जांचें।
2. **क्रिटिकल स्टेज:** कल्ले फूटते समय (Tillering), फूल आते समय और दाना भरते समय फसल में पानी की कमी नहीं होनी चाहिए।
3. **पानी की बचत:** ड्रिप (टपक) या स्प्रिंकलर (फव्वारा) सिंचाई से 40-50% पानी की बचत होती है और उपज 20-30% बढ़ती है।
4. **मौसम का ध्यान:** आगामी 24 घंटे में बारिश का पूर्वानुमान हो तो सिंचाई रोक दें।`;
    }
    return `💧 **Precision Irrigation Advisory:**

1. **Moisture Assessment:** Irrigate when soil moisture at root zone (top 3–4 inches) drops below 50% available water capacity.
2. **Critical Growth Stages:** Never stress crops during Crown Root Initiation (CRI), flowering, or grain filling stages.
3. **Water Efficiency:** Drip or micro-sprinkler systems conserve up to 45% water while delivering soluble nutrients directly to roots (fertigation).
4. **Weather Alignment:** Delay scheduled irrigation if local humidity exceeds 75% or precipitation is predicted in next 24 hours.`;
  }

  if (q.includes("price") || q.includes("mandi") || q.includes("मंडी") || q.includes("bhav") || q.includes("भाव") || q.includes("sell") || q.includes("बेचना")) {
    if (isHindi) {
      return `📊 **मंडी एवं विपणन रणनीति (Market & Selling Advisory):**

1. **गुणवत्ता सुधार:** उपज को ग्रेडिंग (छंटाई), सफाई और नमी 12% से कम करके ले जाएं, इससे 8-15% अधिक भाव मिलता है।
2. **ई-नाम (e-NAM):** निकटतम e-NAM पोर्टल पर पंजीकृत मंडी में ऑनलाइन बोली लगवाएं ताकि पूरे देश के व्यापारियों से प्रतिस्पर्धा मिले।
3. **भंडारण रणनीति:** यदि आपके पास वेयरहाउस (गोदाम) की सुविधा है, तो आवक के चरम (Peak Supply) के 3-4 सप्ताह बाद बेचने पर बेहतर लाभ मिलता है।
4. **वास्तविक समय भाव:** हमारी 'Market Intelligence' टैब में जाकर अपने राज्य की लाइव दरों की जांच करें।`;
    }
    return `📊 **Mandi Intelligence & Commercial Strategy:**

1. **Quality Grading & Moisture:** Clean, sort, and dry produce below 12% moisture. Graded produce commands a 10–18% premium over mixed lots.
2. **e-NAM Integration:** Register your consignment on the National Agriculture Market (e-NAM) to solicit competitive bids from pan-India buyers.
3. **Staggered Selling:** If grain storage or WDRA-accredited warehouse space is accessible, withhold 40% of non-perishable harvest until peak harvest arrivals taper off (3–5 weeks).
4. **Real-time Rates:** Check the 'Market' tab in this dashboard for current benchmark rates in your state.`;
  }

  // General Agriculture advisory response
  if (isHindi) {
    return `🌾 **कृषि विशेषज्ञ सलाह:**

आपके प्रश्न "${query}" के संदर्भ में हमारी सिफारिशें:

1. **उत्तम फसल स्वास्थ्य:** मौसम परिवर्तन के दौरान फसलों की नियमित निगरानी करें।
2. **मिट्टी परीक्षण:** वर्ष में एक बार मृदा स्वास्थ्य कार्ड (Soil Health Card) के आधार पर ही पोषक तत्व दें।
3. **सहायता:** आप विशिष्ट कीट, फसल का नाम (जैसे गेहूं, धान, टमाटर, कपास) या मौसम संबंधी सलाह के लिए प्रश्न पूछ सकते हैं।

*(सुझाव: लाइव Google Gemini मॉडल से कनेक्ट करने के लिए अपने व्यवस्थापक से .env.local में GEMINI_API_KEY सेट करने को कहें)*`;
  }

  return `🌾 **KrishiMitra Agricultural Intelligence:**

Regarding your query: "${query}":

1. **Agronomic Best Practice:** Always align field actions with current local weather and soil conditions. Check the Weather Advisory tab for current humidity and wind speed before applying chemical sprays.
2. **Soil Health Alignment:** Optimize fertilizer dosage based on your Soil Health Card rather than broad estimations.
3. **Specialized Assistance:** You can ask specific questions about crop protection, kharif/rabi schedules, tomato blight, cotton bollworm, wheat rust, drip fertigation, or mandi price strategies.

*(Note: To enable live Google Gemini 1.5 Flash conversational reasoning, configure GEMINI_API_KEY in your .env.local file)*`;
}

export async function POST(req: Request) {
  try {
    const { message, history, language = "English" } = await req.json();

    if (!message || message.trim() === "") {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    // If a valid Gemini API key is configured, query Google Gemini 1.5 Flash
    if (apiKey && apiKey.trim() !== "" && apiKey !== "YOUR_FALLBACK_KEY_IF_NEEDED") {
      try {
        const systemInstruction = `You are Krishi Expert, an elite agricultural AI assistant built for Indian farmers, agronomists, and FPOs. 
Provide scientific, highly practical, and actionable farming advice.
Cover crop protection, organic pest remedies, chemical dosages (with safety intervals), soil nutrition (NPK), irrigation schedules, and APMC mandi marketing strategies.
Respond politely in ${language}. Use clear bullet points and bold formatting.`;

        // Format history for Gemini API
        const contents = [];
        if (Array.isArray(history) && history.length > 0) {
          for (const item of history.slice(-6)) {
            const role = item.role === "bot" ? "model" : "user";
            contents.push({
              role,
              parts: [{ text: item.content }]
            });
          }
        }
        contents.push({
          role: "user",
          parts: [{ text: `${systemInstruction}\n\nFarmer Query: ${message}` }]
        });

        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents }),
          }
        );

        if (geminiRes.ok) {
          const data = await geminiRes.json();
          const botReply = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (botReply) {
            return NextResponse.json({
              reply: botReply,
              source: "gemini_1.5_flash",
              isLiveAi: true,
            });
          }
        } else {
          const errData = await geminiRes.text();
          console.warn("Gemini upstream returned status", geminiRes.status, errData);
        }
      } catch (geminiError: any) {
        console.warn("Failed calling external Gemini API, utilizing agronomic expert engine:", geminiError.message);
      }
    }

    // Seamless expert agronomy intelligence fallback when API key is not yet set
    const fallbackReply = getAgriculturalKnowledgeReply(message, language);
    return NextResponse.json({
      reply: fallbackReply,
      source: "agronomy_expert_engine",
      isLiveAi: false,
      requiresApiKey: true,
      hint: "Set GEMINI_API_KEY in .env.local to activate direct Google Gemini 1.5 Flash generative reasoning.",
    });

  } catch (error: any) {
    console.error("AI API Server Error:", error);
    return NextResponse.json({
      reply: "I am ready to assist you with your crops, soil health, fertilizers, and pest management. Please enter your query.",
      source: "system_default",
    });
  }
}
