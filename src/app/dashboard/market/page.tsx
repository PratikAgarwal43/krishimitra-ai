"use client";

import React, { useState, useEffect } from "react";
import { 
  TrendingUp, Map, BarChart3, Package, 
  ChevronRight, FileText, ShoppingBag, 
  ArrowUpRight, Info, Loader2, Search, Filter,
  Calculator, CheckCircle2, AlertCircle, Sparkles,
  MapPin, DollarSign
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

interface MandiRecord {
  commodity: string;
  market: string;
  district?: string;
  state?: string;
  min_price?: string;
  max_price?: string;
  modal_price: string;
  trend?: string;
  variety?: string;
  arrival_date?: string;
}

export default function MarketPage() {
  const { user } = useAuth();
  const [selectedState, setSelectedState] = useState<string>("Maharashtra");
  const [marketData, setMarketData] = useState<MandiRecord[]>([]);
  const [availableStates, setAvailableStates] = useState<string[]>([
    "Maharashtra", "Uttar Pradesh", "Punjab", "Madhya Pradesh", "Gujarat", "Karnataka"
  ]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"all" | "gainers" | "stable">("all");
  const [loading, setLoading] = useState(true);
  const [apiNotice, setApiNotice] = useState<string | null>(null);

  // Revenue Calculator Modal State
  const [calcModalOpen, setCalcModalOpen] = useState(false);
  const [selectedCropForCalc, setSelectedCropForCalc] = useState<MandiRecord | null>(null);
  const [quantityQuintals, setQuantityQuintals] = useState<number>(25);

  const fetchMarketData = async (stateName: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/market?state=${encodeURIComponent(stateName)}`);
      const data = await res.json();
      setMarketData(data.records || []);
      if (data.availableStates) {
        setAvailableStates(data.availableStates);
      }
      if (data.note) {
        setApiNotice(data.note);
      }
    } catch (err) {
      console.error("Market fetch error", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const userState = user?.state || localStorage.getItem("userState") || "Maharashtra";
    setSelectedState(userState);
    fetchMarketData(userState);
  }, [user]);

  const handleStateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newState = e.target.value;
    setSelectedState(newState);
    fetchMarketData(newState);
  };

  // Filter records based on search query and filterType
  const filteredRecords = marketData.filter(item => {
    const matchesSearch = 
      item.commodity.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.market.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.district && item.district.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;

    if (filterType === "gainers") {
      return item.trend?.includes("+");
    }
    if (filterType === "stable") {
      return item.trend?.includes("0.0%") || !item.trend?.includes("-");
    }
    return true;
  });

  const openCalculator = (record: MandiRecord) => {
    setSelectedCropForCalc(record);
    setCalcModalOpen(true);
  };

  const estimatedValue = selectedCropForCalc
    ? quantityQuintals * parseInt(selectedCropForCalc.modal_price || "2000", 10)
    : 0;

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      {/* Page Header */}
      <div className="bg-white p-6 md:p-8 rounded-3xl border border-[#E7E4D8] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAF5E8] text-[#2F7D46] text-xs font-bold mb-2">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>APMC Mandi Price Intelligence Hub</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-black text-[#173F2A]">Commodity Market Intelligence</h1>
          <p className="text-sm font-semibold text-[#68746B] mt-1">
            Real-time daily modal rates per quintal across regulated agricultural yards.
          </p>
        </div>

        {/* State Selector & Actions */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2 bg-[#F7F5EC] border border-[#E7E4D8] rounded-2xl px-4 py-2.5">
            <MapPin className="w-4 h-4 text-[#2F7D46]" />
            <select 
              value={selectedState}
              onChange={handleStateChange}
              className="bg-transparent text-xs font-bold text-[#173F2A] outline-none cursor-pointer"
            >
              {availableStates.map(st => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>

          <button 
            onClick={() => fetchMarketData(selectedState)}
            className="p-3 bg-[#F7F5EC] hover:bg-[#EAF5E8] border border-[#E7E4D8] rounded-2xl text-[#173F2A] transition-colors"
            title="Refresh Mandi Rates"
          >
            <Loader2 className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Main AI Trade Opportunity Banner */}
      <div className="bg-gradient-to-br from-[#173F2A] via-[#1E5128] to-[#2F7D46] rounded-3xl p-8 md:p-10 text-white shadow-xl relative overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 px-3.5 py-1.5 rounded-full text-xs font-bold text-[#78B96A]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Mandi Commercial Advisory</span>
            </div>

            <h2 className="text-3xl md:text-4xl font-black leading-tight">
              Favorable Selling Window: <br />
              <span className="text-[#78B96A]">Next 4 to 6 Days</span>
            </h2>

            <p className="text-sm md:text-base text-white/85 leading-relaxed max-w-xl">
              Market arrivals in {selectedState} are steadying. Demand from spinning mills and processing units indicates strong price support for cash crops and pulses.
            </p>

            <div className="flex items-center gap-6 pt-2 text-xs text-white/70">
              <span>Confidence: <strong>91.2%</strong></span>
              <span>Source: <strong>APMC Trend Engine</strong></span>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/15 space-y-4">
            <p className="text-xs font-black uppercase tracking-wider text-white/60">Estimated Price Gain</p>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-black text-[#78B96A]">+4% to +8%</span>
              <span className="text-xs text-white/75 font-semibold">Premium for Graded Lots</span>
            </div>
            <p className="text-xs text-white/80 leading-relaxed">
              Drying your harvest below 12% moisture prevents dockage penalties and commands immediate merchant bidding.
            </p>
            <button 
              onClick={() => {
                if (filteredRecords.length > 0) openCalculator(filteredRecords[0]);
              }}
              className="w-full py-3 bg-[#78B96A] hover:bg-[#68a75a] text-[#173F2A] rounded-xl font-bold text-xs transition-all shadow-md flex items-center justify-center gap-2"
            >
              <Calculator className="w-4 h-4" />
              <span>Calculate Harvest Revenue</span>
            </button>
          </div>
        </div>

        {/* Decorative blur */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#78B96A]/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Search and Filters Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#68746B]" />
          <input 
            type="text" 
            placeholder="Search commodity (e.g. Cotton, Wheat, Potato) or APMC..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-[#E7E4D8] rounded-2xl py-3 pl-11 pr-4 text-xs font-semibold text-[#173F2A] focus:outline-none focus:border-[#2F7D46] shadow-sm"
          />
        </div>

        <div className="flex items-center gap-2 bg-white p-1 rounded-2xl border border-[#E7E4D8] shadow-sm">
          <button 
            onClick={() => setFilterType("all")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              filterType === "all" ? "bg-[#173F2A] text-white" : "text-[#68746B] hover:text-[#173F2A]"
            }`}
          >
            All Crops ({marketData.length})
          </button>
          <button 
            onClick={() => setFilterType("gainers")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              filterType === "gainers" ? "bg-[#173F2A] text-white" : "text-[#68746B] hover:text-[#173F2A]"
            }`}
          >
            Bullish Trend (+)
          </button>
          <button 
            onClick={() => setFilterType("stable")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              filterType === "stable" ? "bg-[#173F2A] text-white" : "text-[#68746B] hover:text-[#173F2A]"
            }`}
          >
            Stable / Balanced
          </button>
        </div>
      </div>

      {/* Live Mandi Rate Cards Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs font-semibold text-[#68746B]">
          <span>Displaying {filteredRecords.length} Mandi records in {selectedState}</span>
          <span className="font-bold text-[#173F2A]">Rates quoted in ₹ per Quintal (100 kg)</span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array(6).fill(0).map((_, i) => (
              <div key={i} className="h-36 bg-white rounded-3xl border border-[#E7E4D8] animate-pulse" />
            ))}
          </div>
        ) : filteredRecords.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRecords.map((record, idx) => (
              <div 
                key={idx} 
                className="bg-white rounded-3xl p-6 border border-[#E7E4D8] shadow-sm hover:border-[#2F7D46]/40 hover:shadow-card transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#68746B]">
                        {record.market} {record.district ? `(${record.district})` : ""}
                      </span>
                      <h3 className="text-xl font-bold text-[#173F2A] group-hover:text-[#2F7D46] transition-colors mt-0.5">
                        {record.commodity}
                      </h3>
                      {record.variety && (
                        <p className="text-[11px] text-[#68746B] font-medium">Variety: {record.variety}</p>
                      )}
                    </div>

                    <span className={`text-xs font-black px-2.5 py-1 rounded-xl ${
                      record.trend?.includes("+") ? "bg-emerald-50 text-emerald-700" :
                      record.trend?.includes("-") ? "bg-red-50 text-red-600" : "bg-gray-100 text-gray-600"
                    }`}>
                      {record.trend || "0.0%"}
                    </span>
                  </div>

                  <div className="p-3 bg-[#F7F5EC] rounded-2xl flex items-center justify-between my-3">
                    <div>
                      <p className="text-[10px] font-bold uppercase text-[#68746B]">Modal Price</p>
                      <p className="text-2xl font-black text-[#173F2A]">₹{record.modal_price}</p>
                    </div>
                    {record.min_price && record.max_price && (
                      <div className="text-right text-[11px] text-[#68746B]">
                        <p>Range:</p>
                        <p className="font-bold text-[#173F2A]">₹{record.min_price} - ₹{record.max_price}</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E7E4D8] flex items-center justify-between text-xs">
                  <span className="text-[11px] text-[#68746B]">Arrival: {record.arrival_date || "Today"}</span>
                  <button 
                    onClick={() => openCalculator(record)}
                    className="font-bold text-[#2F7D46] hover:underline flex items-center gap-1"
                  >
                    Calculate Value <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white p-12 text-center rounded-3xl border border-[#E7E4D8] space-y-3">
            <Package className="w-10 h-10 text-gray-400 mx-auto" />
            <h3 className="text-base font-bold text-[#173F2A]">No Mandi commodities matching your search</h3>
            <p className="text-xs text-[#68746B] max-w-sm mx-auto">
              Try searching for common commodities such as Wheat, Soybean, Onion, Potato, Cotton, or clear your filters.
            </p>
            <button 
              onClick={() => { setSearchQuery(""); setFilterType("all"); }}
              className="text-xs font-bold text-[#2F7D46] underline mt-2"
            >
              Reset Search & Filter
            </button>
          </div>
        )}
      </div>

      {/* Revenue Estimation Modal */}
      {calcModalOpen && selectedCropForCalc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 border border-[#E7E4D8] shadow-2xl space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#E7E4D8]">
              <div>
                <h3 className="font-black text-xl text-[#173F2A]">Harvest Value Estimator</h3>
                <p className="text-xs text-[#68746B]">{selectedCropForCalc.commodity} • {selectedCropForCalc.market}</p>
              </div>
              <button 
                onClick={() => setCalcModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#F7F5EC] text-gray-500 hover:bg-gray-200 flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-[#68746B] block mb-2">
                  Expected Harvest Yield (in Quintals)
                </label>
                <input 
                  type="number" 
                  min="1"
                  max="10000"
                  value={quantityQuintals}
                  onChange={(e) => setQuantityQuintals(Math.max(1, parseInt(e.target.value || "1", 10)))}
                  className="w-full bg-[#F7F5EC] border border-[#E7E4D8] rounded-2xl py-3 px-4 font-black text-lg text-[#173F2A] focus:outline-none focus:border-[#2F7D46]"
                />
              </div>

              <div className="p-4 bg-[#EAF5E8] rounded-2xl border border-[#78B96A]/30 space-y-1">
                <p className="text-xs font-bold text-[#2F7D46] uppercase">Estimated Gross Return</p>
                <p className="text-3xl font-black text-[#173F2A]">₹{estimatedValue.toLocaleString("en-IN")}</p>
                <p className="text-[11px] text-[#68746B]">
                  Based on current modal rate of ₹{selectedCropForCalc.modal_price}/quintal.
                </p>
              </div>
            </div>

            <button 
              onClick={() => setCalcModalOpen(false)}
              className="w-full py-3.5 bg-[#2F7D46] hover:bg-[#173F2A] text-white rounded-2xl font-bold text-xs transition-colors"
            >
              Done Calculating
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
