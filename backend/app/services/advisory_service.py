def generate_explainable_advisory(
    crop: str,
    soil_type: str,
    irrigation_type: str,
    sowing_stage: str,
    weather: dict,
    mandi: dict,
) -> dict:
    cur = weather.get("current", {})
    spray = weather.get("spraying_window", {})
    daily = weather.get("daily", [])
    loc = weather.get("location", {})

    temp = float(cur.get("temp_c", 28.0))
    humidity = float(cur.get("humidity", 60.0))
    wind = float(cur.get("wind_kmh", 8.0))
    rain_prob = float(cur.get("rain_prob", 10.0))
    soil_moisture = float(cur.get("soil_moisture", 0.26))
    et0 = float(cur.get("evapotranspiration_mm", 4.1))
    next_3d_rain = sum(float(d.get("precip_mm", 0.0)) for d in daily[:3])

    cards = []

    # Rule 1: Irrigation & Soil Moisture Rule
    is_sandy = "sandy" in soil_type.lower() or "red" in soil_type.lower()
    moisture_threshold = 0.22 if is_sandy else 0.18
    if next_3d_rain >= 12.0:
        cards.append({
            "id": "irr_skip_rain",
            "category": "irrigation",
            "priority": "high",
            "title_en": f"Pause Irrigation for {crop}",
            "title_hi": f"{crop} के लिए सिंचाई अभी रोकें",
            "action_en": f"Hold irrigation for 48–72 hours; {next_3d_rain:.1f} mm rain is forecast over the next 3 days.",
            "action_hi": f"अगले 3 दिनों में {next_3d_rain:.1f} मिमी बारिश की संभावना है, इसलिए 48–72 घंटे सिंचाई रोकें।",
            "explanation_en": "Skipping irrigation before rain prevents root waterlogging, saves water/electricity, and avoids nutrient leaching.",
            "explanation_hi": "बारिश से पहले सिंचाई रोकने से जड़ों में जलभराव नहीं होता और पानी व बिजली की बचत होती है।",
            "triggered_rules": [
                f"3-day forecast rainfall = {next_3d_rain:.1f} mm (threshold >= 12.0 mm)",
                f"Soil moisture = {soil_moisture:.2f} m³/m³ ({soil_type})",
            ],
        })
    elif soil_moisture < moisture_threshold or (et0 > 5.0 and temp > 33):
        method_note_en = "Run short drip pulse (45 min)" if "drip" in irrigation_type.lower() else "Schedule light evening irrigation"
        method_note_hi = "ड्रिप सिंचाई 45 मिनट चलाएं" if "drip" in irrigation_type.lower() else "शाम के समय हल्की सिंचाई करें"
        cards.append({
            "id": "irr_needed",
            "category": "irrigation",
            "priority": "high",
            "title_en": f"Irrigation Recommended ({sowing_stage} Stage)",
            "title_hi": f"सिंचाई की सलाह ({sowing_stage} अवस्था)",
            "action_en": f"{method_note_en} for {crop} to replenish root-zone moisture.",
            "action_hi": f"{crop} में नमी बनाए रखने के लिए {method_note_hi}।",
            "explanation_en": f"{soil_type} soil with {et0:.1f} mm daily evapotranspiration loses moisture faster at {temp:.1f}°C.",
            "explanation_hi": f"{temp:.1f}°C तापमान और {et0:.1f} मिमी वाष्पीकरण के कारण {soil_type} मिट्टी की नमी तेजी से घट रही है।",
            "triggered_rules": [
                f"Soil moisture = {soil_moisture:.2f} m³/m³ (threshold < {moisture_threshold:.2f} for {soil_type})",
                f"Evapotranspiration ET0 = {et0:.1f} mm/day, Temp = {temp:.1f}°C",
                f"3-day rainfall = {next_3d_rain:.1f} mm",
            ],
        })
    else:
        cards.append({
            "id": "irr_optimal",
            "category": "irrigation",
            "priority": "low",
            "title_en": "Soil Moisture is Balanced",
            "title_hi": "मिट्टी की नमी संतुलित है",
            "action_en": f"No immediate irrigation needed for {crop}. Re-check topsoil moisture in 2 days.",
            "action_hi": f"{crop} में अभी सिंचाई की आवश्यकता नहीं है। 2 दिन बाद पुनः जांचें।",
            "explanation_en": f"Root-zone moisture ({soil_moisture:.2f} m³/m³) is within the healthy range for {soil_type}.",
            "explanation_hi": f"मिट्टी की नमी ({soil_moisture:.2f} m³/m³) {soil_type} के लिए उपयुक्त स्तर पर है।",
            "triggered_rules": [
                f"Soil moisture = {soil_moisture:.2f} m³/m³ (>= {moisture_threshold:.2f})",
                f"3-day forecast rainfall = {next_3d_rain:.1f} mm",
            ],
        })

    # Rule 2: Spraying Window Rule
    spray_status = spray.get("current_status", "ideal")
    best_slots = spray.get("best_slots", [])
    cards.append({
        "id": "spray_window",
        "category": "spraying",
        "priority": "high" if spray_status == "avoid" else "medium",
        "title_en": (
            "Spraying Window Open Now"
            if spray_status == "ideal"
            else ("Spray with Caution" if spray_status == "caution" else "Do Not Spray Right Now")
        ),
        "title_hi": (
            "छिड़काव के लिए उत्तम समय"
            if spray_status == "ideal"
            else ("सावधानी से छिड़काव करें" if spray_status == "caution" else "अभी छिड़काव न करें")
        ),
        "action_en": spray.get("summary_en", "Check hourly spraying slots before mixing chemicals."),
        "action_hi": spray.get("summary_hi", "दवा घोलने से पहले घंटेवार छिड़काव समय देखें।"),
        "explanation_en": "Calm wind (<12 km/h) and <20% rain chance prevent chemical drift and wash-off.",
        "explanation_hi": "कम हवा (<12 किमी/घंटा) और <20% बारिश जोखिम दवा को पत्तियों पर टिकने में मदद करता है।",
        "triggered_rules": [
            f"Wind speed = {wind:.1f} km/h (ideal <= 12 km/h, avoid > 18 km/h)",
            f"Rain probability = {rain_prob:.0f}% (ideal < 20%)",
            f"Temp = {temp:.1f}°C, Best slots = {', '.join(best_slots[:4]) or 'Check tomorrow morning'}",
        ],
    })

    # Rule 3: Disease Risk Rule (Fungal / Pest)
    if humidity >= 75 and 18 <= temp <= 32:
        cards.append({
            "id": "disease_fungal_risk",
            "category": "disease_risk",
            "priority": "high",
            "title_en": f"Elevated Fungal / Blight Risk on {crop}",
            "title_hi": f"{crop} पर फफूंद / झुलसा रोग का उच्च जोखिम",
            "action_en": f"Scout lower leaves for spots/mildew today. Keep preventive Neem oil or bio-fungicide ready for next ideal spray slot.",
            "action_hi": "आज निचली पत्तियों पर धब्बे या फफूंदी जांचें। अगले सुरक्षित समय में नीम तेल या जैव-फफूंदनाशी का छिड़काव करें।",
            "explanation_en": "Warm temperatures combined with high relative humidity (>75%) accelerate fungal spore germination.",
            "explanation_hi": "गर्म तापमान और उच्च नमी (>75%) फफूंद जनित रोगों के फैलाव को तेज करते हैं।",
            "triggered_rules": [
                f"Relative humidity = {humidity:.0f}% (threshold >= 75%)",
                f"Temperature = {temp:.1f}°C (fungal band 18–32°C)",
            ],
        })
    elif temp >= 32 and humidity <= 45:
        cards.append({
            "id": "pest_sucking_risk",
            "category": "disease_risk",
            "priority": "medium",
            "title_en": f"Monitor Sucking Pests (Thrips/Mites) on {crop}",
            "title_hi": f"{crop} पर रसचूसक कीट (थ्रिप्स/माइट्स) की निगरानी करें",
            "action_en": "Install yellow sticky traps (6–8/acre) and check leaf undersides for curling or mites.",
            "action_hi": "प्रति एकड़ 6–8 पीले चिपचिपे ट्रैप लगाएं और पत्तियों के नीचे कीट जांचें।",
            "explanation_en": "Hot and dry conditions favor rapid multiplication of thrips, aphids, and spider mites.",
            "explanation_hi": "गर्म और शुष्क मौसम में थ्रिप्स, माहू और मकड़ी के कीट तेजी से बढ़ते हैं।",
            "triggered_rules": [
                f"Temperature = {temp:.1f}°C (threshold >= 32°C)",
                f"Humidity = {humidity:.0f}% (dry air <= 45%)",
            ],
        })
    else:
        cards.append({
            "id": "disease_low_risk",
            "category": "disease_risk",
            "priority": "low",
            "title_en": "Low Outbreak Pressure Today",
            "title_hi": "आज रोग व कीट का जोखिम कम है",
            "action_en": f"Continue routine weekly scouting of {crop} and upload any suspicious leaf photo in Disease Detector.",
            "action_hi": f"{crop} का साप्ताहिक निरीक्षण जारी रखें और किसी भी संदिग्ध पत्ती की फोटो रोग पहचान में जांचें।",
            "explanation_en": "Current temperature and humidity remain outside peak fungal or dry-pest outbreak thresholds.",
            "explanation_hi": "वर्तमान तापमान और नमी रोग या कीट प्रकोप की चरम सीमा से बाहर हैं।",
            "triggered_rules": [
                f"Humidity = {humidity:.0f}% (< 75% fungal threshold)",
                f"Temperature = {temp:.1f}°C",
            ],
        })

    # Rule 4: Mandi Selling-Window Rule
    selling = mandi.get("selling_window", {})
    rec = selling.get("recommendation", "split_sell")
    cards.append({
        "id": "market_timing",
        "category": "market_timing",
        "priority": "medium",
        "title_en": f"Mandi Advice ({loc.get('mandi', 'Local APMC')}): {selling.get('best_window_en', 'Check Market')}",
        "title_hi": f"मंडी सलाह ({loc.get('mandi', 'नजदीकी मंडी')}): {selling.get('best_window_hi', 'भाव देखें')}",
        "action_en": selling.get("reason_en", "Compare modal prices across nearby mandis before dispatch."),
        "action_hi": selling.get("reason_hi", "फसल भेजने से पहले नजदीकी मंडियों के मॉडल भाव की तुलना करें।"),
        "explanation_en": "Price momentum is derived from recent APMC modal rate changes and short-term trend.",
        "explanation_hi": "यह सुझाव हालिया एपीएमसी मॉडल भाव और मंडी रुझान के आधार पर दिया गया है।",
        "triggered_rules": [
            f"Commodity = {selling.get('commodity', crop)}, Modal = ₹{selling.get('current_modal', 0)}/qtl",
            f"Price trend = {selling.get('trend_pct', 0):+.1f}% -> Action: {rec.upper()}",
        ],
    })

    return {
        "farm_context": {
            "crop": crop,
            "soil_type": soil_type,
            "irrigation_type": irrigation_type,
            "sowing_stage": sowing_stage,
            "location": loc,
        },
        "soil_snapshot": {
            "soil_type": soil_type,
            "moisture_index": soil_moisture,
            "moisture_status_en": "Optimal" if soil_moisture >= moisture_threshold else "Needs Water",
            "moisture_status_hi": "पर्याप्त नमी" if soil_moisture >= moisture_threshold else "नमी कम है",
            "evapotranspiration_mm": et0,
        },
        "cards": cards,
    }
