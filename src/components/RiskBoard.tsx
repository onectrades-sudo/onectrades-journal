import React, { useState, useEffect, useMemo } from "react";
import { Sliders, Calculator, ChevronDown, ChevronUp, DollarSign, Percent, PercentSquare, AlertTriangle, HelpCircle } from "lucide-react";

interface RiskBoardProps {
  lang: string;
  defaultAccountBalance?: number;
}

export function RiskBoard({ lang, defaultAccountBalance = 10000 }: RiskBoardProps) {
  const [isOpen, setIsOpen] = useState(true);
  
  // Input states
  const [accountSize, setAccountSize] = useState<string>(String(defaultAccountBalance));
  const [riskPct, setRiskPct] = useState<string>("1.0");
  const [stopLossPips, setStopLossPips] = useState<string>("15");
  const [instrument, setInstrument] = useState<string>("standard"); // standard, jpy, gold, crypto

  // Sync with defaultAccountBalance if it changes
  useEffect(() => {
    if (defaultAccountBalance) {
      setAccountSize(String(defaultAccountBalance));
    }
  }, [defaultAccountBalance]);

  // Calculations
  const calculations = useMemo(() => {
    const size = parseFloat(accountSize) || 10000;
    const pct = parseFloat(riskPct) || 1.0;
    const pips = parseFloat(stopLossPips) || 15;

    const riskAmountUSD = size * (pct / 100);
    
    // Pip values per standard lot (100,000 units):
    // Standard pairs (e.g. EURUSD): 1 pip = $10
    // JPY pairs: 1 pip = $10 (approx for USD accounts)
    // Gold (XAUUSD): 1 pip (0.10) = $10
    // Crypto (BTCUSD): 1 pip (1.00) = $1
    let pipValuePerLot = 10;
    if (instrument === "crypto") {
      pipValuePerLot = 1;
    }

    const recommendedLots = pips > 0 ? riskAmountUSD / (pips * pipValuePerLot) : 0;
    const units = recommendedLots * 100000;

    return {
      riskAmountUSD: parseFloat(riskAmountUSD.toFixed(2)),
      recommendedLots: parseFloat(recommendedLots.toFixed(2)),
      units: Math.round(units),
      leverageMultiplier: parseFloat(((recommendedLots * 100000) / size).toFixed(1)),
    };
  }, [accountSize, riskPct, stopLossPips, instrument]);

  // Translation helpers
  const t = (key: string): string => {
    const translations: Record<string, Record<string, string>> = {
      board_title: {
        am: "🎛️ ማይክሮ-ፖዚሽን እና ሌቨሬጅ ስጋት ሰሌዳ",
        en: "Micro-Position Size & Leverage Risk Board",
      },
      subtitle: {
        am: "በትክክለኛ ፒፕስ ስሌት መሰረት የሚመከር የሎት መጠን ማስሊያ (JetBrains Mono)",
        en: "High-density precision position sizing calculator powered by pip-distance limits",
      },
      acc_size: {
        am: "የአካውንት መጠን ($)",
        en: "Account size ($)",
      },
      risk_percent: {
        am: "የስጋት መጠን (%)",
        en: "Max risk limit (%)",
      },
      sl_distance: {
        am: "የማቆሚያ ርቀት (Pips)",
        en: "Stop-loss distance (pips)",
      },
      asset_class: {
        am: "የንግድ ጥንድ አይነት",
        en: "Instrument pair class",
      },
      calc_result: {
        am: "የስሌት ውጤቶች",
        en: "Calculated lot recommendations",
      },
      recommended_lots: {
        am: "የሚመከር የሎት መጠን (Standard Lots)",
        en: "Recommended lot size (Std Lots)",
      },
      risk_amount: {
        am: "የሚታጣው የገንዘብ መጠን",
        en: "Total cash risk limit",
      },
      notional_units: {
        am: "የመገበያያ ዩኒቶች (Units)",
        en: "Notional trade units",
      },
      estimated_leverage: {
        am: "ግምታዊ ሌቨሬጅ (Leverage)",
        en: "Implied account leverage",
      },
    };
    return translations[key]?.[lang] || translations[key]?.["en"] || key;
  };

  return (
    <div
      id="micro-position-risk-board"
      className="bg-gray-950 border border-gray-800 rounded-2xl relative overflow-hidden shadow-[0_4px_30px_rgba(0,0,0,0.85)]"
      style={{ backgroundColor: "#000000" }}
    >
      {/* Header (Collapsible toggle) */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="p-4 flex items-center justify-between cursor-pointer border-b border-gray-900 bg-gray-950/60 select-none transition-colors hover:bg-gray-900/20"
      >
        <div className="flex items-center gap-2.5">
          <span className="p-1.5 bg-amber-500/10 text-amber-400 rounded-lg border border-amber-500/20">
            <Calculator className="w-4 h-4" />
          </span>
          <div>
            <h3 className="text-xs font-black text-white tracking-wider uppercase">
              {t("board_title")}
            </h3>
            <p className="text-[10px] text-gray-500 hidden sm:block mt-0.5">
              {t("subtitle")}
            </p>
          </div>
        </div>
        <button className="text-gray-400 hover:text-white transition-colors">
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {/* Calculator Body */}
      {isOpen && (
        <div className="p-5 grid grid-cols-1 md:grid-cols-12 gap-5 font-mono text-xs">
          {/* Inputs Section (Column left) */}
          <div className="md:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Account Size */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold text-gray-500 block">
                  {t("acc_size")}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-gray-600 font-bold">$</span>
                  <input
                    type="number"
                    value={accountSize}
                    onChange={(e) => setAccountSize(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-800 hover:border-gray-700 focus:border-amber-500 rounded-xl py-2 pl-7 pr-3 outline-none text-gray-200 transition-colors"
                  />
                </div>
              </div>

              {/* Risk Percentage */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold text-gray-500 block">
                  {t("risk_percent")}
                </label>
                <div className="relative">
                  <span className="absolute right-3 top-2.5 text-gray-600 font-bold">%</span>
                  <input
                    type="number"
                    step="0.1"
                    value={riskPct}
                    onChange={(e) => setRiskPct(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-800 hover:border-gray-700 focus:border-amber-500 rounded-xl py-2 pl-3 pr-8 outline-none text-gray-200 transition-colors"
                  />
                </div>
              </div>

              {/* Stop Loss Distance */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold text-gray-500 block">
                  {t("sl_distance")}
                </label>
                <input
                  type="number"
                  value={stopLossPips}
                  onChange={(e) => setStopLossPips(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-800 hover:border-gray-700 focus:border-amber-500 rounded-xl py-2 px-3 outline-none text-gray-200 transition-colors"
                />
              </div>

              {/* Instrument pair class */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold text-gray-500 block">
                  {t("asset_class")}
                </label>
                <select
                  value={instrument}
                  onChange={(e) => setInstrument(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-800 hover:border-gray-700 focus:border-amber-500 rounded-xl py-2.5 px-3 outline-none text-gray-200 transition-colors cursor-pointer"
                >
                  <option value="standard">FX Standard Pairs (1 pip = $10)</option>
                  <option value="jpy">FX JPY Pairs (1 pip = $10)</option>
                  <option value="gold">Gold / Metal (0.10 = $10)</option>
                  <option value="crypto">BTC / Crypto (1.00 point = $1)</option>
                </select>
              </div>
            </div>

            {/* Quick Presets row */}
            <div className="flex items-center gap-1.5 flex-wrap pt-1">
              <span className="text-[10px] text-gray-600 uppercase font-bold">Quick Risk:</span>
              {["0.25", "0.5", "1.0", "2.0"].map((p) => (
                <button
                  key={p}
                  onClick={() => setRiskPct(p)}
                  className={`px-2 py-0.5 rounded border text-[10px] font-bold transition-all cursor-pointer ${
                    riskPct === p
                      ? "bg-amber-500/15 border-amber-500 text-amber-400"
                      : "bg-gray-900 border-gray-800 text-gray-400 hover:border-gray-700 hover:text-white"
                  }`}
                >
                  {p}%
                </button>
              ))}
            </div>
          </div>

          {/* Outputs Section (Column right - compact High Density) */}
          <div className="md:col-span-5 bg-gray-900/40 border border-gray-900 rounded-xl p-4 flex flex-col justify-between">
            <h4 className="text-[10px] uppercase font-bold text-gray-500 tracking-wider mb-3 pb-1 border-b border-gray-850">
              {t("calc_result")}
            </h4>

            <div className="space-y-3.5">
              {/* RECOMMENDED LOT SIZE */}
              <div>
                <span className="text-[9px] text-gray-500 uppercase block tracking-wider font-bold">
                  {t("recommended_lots")}
                </span>
                <span className="text-xl font-black text-amber-400 block tracking-tight mt-0.5">
                  {calculations.recommendedLots.toFixed(2)} <span className="text-xs text-gray-500 font-bold">Lots</span>
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-gray-850/40">
                {/* Total Cash Risk */}
                <div>
                  <span className="text-[9px] text-gray-500 uppercase block tracking-wider font-bold">
                    {t("risk_amount")}
                  </span>
                  <span className="text-xs font-bold text-gray-200 mt-0.5 block">
                    ${calculations.riskAmountUSD.toLocaleString()}
                  </span>
                </div>

                {/* Notional trade units */}
                <div>
                  <span className="text-[9px] text-gray-500 uppercase block tracking-wider font-bold">
                    {t("notional_units")}
                  </span>
                  <span className="text-xs font-bold text-gray-200 mt-0.5 block">
                    {calculations.units.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Leverage Multiplier */}
              <div className="pt-2 border-t border-gray-850/40 flex items-center justify-between">
                <span className="text-[9px] text-gray-500 uppercase tracking-wider font-bold">
                  {t("estimated_leverage")}
                </span>
                <span
                  className={`text-[10px] font-black px-1.5 py-0.5 rounded ${
                    calculations.leverageMultiplier > 15
                      ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                      : "bg-gray-900 text-gray-400"
                  }`}
                >
                  {calculations.leverageMultiplier}x
                </span>
              </div>
            </div>

            {calculations.leverageMultiplier > 25 && (
              <div className="mt-3 flex items-start gap-1.5 p-2 bg-rose-950/10 border border-rose-500/10 rounded-lg text-[9px] text-rose-400">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>
                  High implied leverage! Exceeding 25x can result in rapid margin execution.
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
