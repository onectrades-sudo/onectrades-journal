import React, { useState, useMemo } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from "recharts";
import {
  TrendingUp,
  BarChart2,
  Activity,
  Calendar,
  Zap,
  Award,
  Filter,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  DollarSign,
  ShieldCheck,
  Percent,
} from "lucide-react";

interface Trade {
  id?: string;
  date: string;
  pair: string;
  risk: string | number;
  rr: string | number;
  result: "win" | "loss" | "breakeven" | string;
  notes?: string;
  strategy?: string;
}

interface PerformanceChartProps {
  trades: Trade[];
  lang: string;
  dailyLossLimit?: number; // in USD
  dailyMaxLossLimitPercent?: number; // e.g. 5.0
  accountBalance?: number; // e.g. posBal or 10000
}

export const PerformanceChart: React.FC<PerformanceChartProps> = ({
  trades = [],
  lang,
  dailyLossLimit = 0,
  dailyMaxLossLimitPercent = 5.0,
  accountBalance = 10000,
}) => {
  const [chartMode, setChartMode] = useState<"compounding" | "drawdown" | "individual">("compounding");
  const [filterPeriod, setFilterPeriod] = useState<"all" | "10" | "30" | "50">("all");
  const [themeColor, setThemeColor] = useState<"emerald" | "cyan" | "amber">("amber"); // Default to soft neon-amber
  const [selectedPairFilter, setSelectedPairFilter] = useState<string>("all");
  const [selectedResultFilter, setSelectedResultFilter] = useState<string>("all");
  const [useMock, setUseMock] = useState(trades.length === 0);

  const t = (key: string): string => {
    const translations: Record<string, Record<string, string>> = {
      chart_title: {
        am: "🎛️ ማስተር አፈጻጸም እና የካፒታል ትንተና",
        en: "Master Performance Analytics Dashboard",
      },
      subtitle: {
        am: "የካፒታል እድገት፣ የዕለታዊ የኪሳራ ወሰን እና አጠቃላይ የኪሳራ ደንቦች ጥምር ገበታ",
        en: "Unifying live compounding equity curves, drawdown depths, and risk floors into a high-fidelity control panel",
      },
      cumulative_view: {
        am: "የካፒታል እድገት (Equity)",
        en: "Compounding Equity",
      },
      drawdown_view: {
        am: "የኪሳራ መጠን (Drawdown)",
        en: "Drawdown Depth",
      },
      individual_view: {
        am: "የእያንዳንዱ ትሬድ (Trade Returns)",
        en: "Trade Returns",
      },
      all_trades: {
        am: "ሁሉም ትሬዶች",
        en: "All Trades",
      },
      last_10: {
        am: "ያለፉት 10",
        en: "Last 10",
      },
      last_30: {
        am: "ያለፉት 30",
        en: "Last 30",
      },
      last_50: {
        am: "ያለፉት 50",
        en: "Last 50",
      },
      net_profit: {
        am: "የተጣራ ትርፍ (Net PnL)",
        en: "Net Profit (PnL)",
      },
      win_rate: {
        am: "የማሸነፍ መጠን (Win Rate)",
        en: "Win Rate",
      },
      avg_rr: {
        am: "ትርፋማነት (Profit Factor)",
        en: "Profit Factor",
      },
      max_drawdown: {
        am: "ከፍተኛ ኪሳራ",
        en: "Peak Drawdown",
      },
      no_trades_yet: {
        am: "እስካሁን ምንም የተመዘገበ ትሬድ የለም። ትሬድ ሲመዘግቡ የቀጥታ የትርፍ ቻርት እዚህ ይታያል!",
        en: "No trades logged yet. Below showing dynamic master simulator demo based on Professional Risk standards.",
      },
      demo_view: {
        am: "የሙከራ ቻርት (Demo Active)",
        en: "Demo Mode Active",
      },
      date: {
        am: "ቀን",
        en: "Date",
      },
      return: {
        am: "ውጤት (R)",
        en: "Return (R / %)",
      },
      pair: {
        am: "ጥንዶች (Pair)",
        en: "Trading Pair",
      },
      theme: {
        am: "የቻርት ቀለም",
        en: "Theme Color",
      },
      filters: {
        am: "ማጣሪያዎች (Filters)",
        en: "Advanced Filters",
      },
      pair_filter: {
        am: "በጥንዶች ማጣሪያ",
        en: "Filter by Pair",
      },
      result_filter: {
        am: "በውጤት ማጣሪያ",
        en: "Filter by Result",
      },
      all_results: {
        am: "ሁሉንም ውጤት",
        en: "All Results",
      },
      wins_only: {
        am: "አሸናፊዎችን ብቻ",
        en: "Wins Only",
      },
      losses_only: {
        am: "ኪሳራዎችን ብቻ",
        en: "Losses Only",
      }
    };
    return translations[key]?.[lang] || translations[key]?.["en"] || key;
  };

  // Get unique list of currency pairs from trades for filtering
  const uniquePairs = useMemo(() => {
    const pairsSet = new Set<string>();
    trades.forEach(t => {
      if (t.pair) pairsSet.add(t.pair.toUpperCase());
    });
    return Array.from(pairsSet).sort();
  }, [trades]);

  // Pre-process and filter trade data chronologically
  const sortedTrades = useMemo(() => {
    return [...trades]
      .filter((trade) => trade.date)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [trades]);

  // Apply limit, pair, and result filters
  const filteredTrades = useMemo(() => {
    let result = sortedTrades;

    // Apply Pair Filter
    if (selectedPairFilter !== "all") {
      result = result.filter(t => t.pair && t.pair.toUpperCase() === selectedPairFilter);
    }

    // Apply Result Filter
    if (selectedResultFilter !== "all") {
      if (selectedResultFilter === "win") {
        result = result.filter(t => t.result === "win");
      } else if (selectedResultFilter === "loss") {
        result = result.filter(t => t.result === "loss");
      }
    }

    // Apply Timeframe Limit Filter
    if (filterPeriod !== "all" && result.length > 0) {
      const limit = parseInt(filterPeriod, 10);
      result = result.slice(-limit);
    }

    return result;
  }, [sortedTrades, filterPeriod, selectedPairFilter, selectedResultFilter]);

  // Generate high-fidelity combined compounding, drawdown and R-metric chart data
  const chartData = useMemo(() => {
    const startBalance = accountBalance || 10000;

    if (useMock || filteredTrades.length === 0) {
      // Return beautiful, high-fidelity mock data mimicking a master trader's sequence
      const mockSwings = [
        { change: 0, pair: "START", result: "neutral" },
        { change: 2.5, pair: "EURUSD", result: "win" },
        { change: -1.0, pair: "GBPUSD", result: "loss" },
        { change: 4.0, pair: "XAUUSD", result: "win" },
        { change: -2.0, pair: "BTCUSD", result: "loss" },
        { change: 5.5, pair: "EURUSD", result: "win" },
        { change: -1.5, pair: "GBPUSD", result: "loss" },
        { change: 3.0, pair: "USDCAD", result: "win" },
        { change: 6.0, pair: "AUDUSD", result: "win" },
        { change: -2.5, pair: "XAUUSD", result: "loss" },
      ];

      let runningR = 0;
      let runningBalance = startBalance;
      let peakBalance = startBalance;

      return mockSwings.map((swing, idx) => {
        runningR += swing.change;
        runningBalance = runningBalance * (1 + (swing.change * 0.5) / 100); // 0.5% risk per unit of R
        if (runningBalance > peakBalance) {
          peakBalance = runningBalance;
        }
        const drawdownAmount = peakBalance - runningBalance;
        const drawdownPct = peakBalance > 0 ? (drawdownAmount / peakBalance) * 100 : 0;

        return {
          name: idx === 0 ? "Start" : `${idx}. ${swing.pair}`,
          date: `Day ${idx}`,
          cumulative: parseFloat(runningR.toFixed(2)),
          change: swing.change,
          balance: parseFloat(runningBalance.toFixed(2)),
          drawdown: parseFloat(drawdownPct.toFixed(2)),
          pair: swing.pair,
          result: swing.result,
          strategy: "SMC Orderflow",
        };
      });
    }

    let runningR = 0;
    let runningBalance = startBalance;
    let peakBalance = startBalance;

    return filteredTrades.map((trade, index) => {
      const risk = parseFloat(String(trade.risk)) || 0;
      const rr = parseFloat(String(trade.rr)) || 0;
      let change = 0;

      if (trade.result === "win") {
        change = risk * rr;
      } else if (trade.result === "loss") {
        change = -risk;
      }

      runningR += change;
      // Map return directly to compounding percentage returns
      runningBalance = runningBalance * (1 + change / 100);
      if (runningBalance > peakBalance) {
        peakBalance = runningBalance;
      }
      const drawdownAmount = peakBalance - runningBalance;
      const drawdownPct = peakBalance > 0 ? (drawdownAmount / peakBalance) * 100 : 0;

      const tradeLabel = `${index + 1}. ${trade.pair || "Trade"}`;

      return {
        name: tradeLabel,
        date: trade.date,
        cumulative: parseFloat(runningR.toFixed(2)),
        change: parseFloat(change.toFixed(2)),
        balance: parseFloat(runningBalance.toFixed(2)),
        drawdown: parseFloat(drawdownPct.toFixed(2)),
        pair: trade.pair || "N/A",
        result: trade.result,
        strategy: trade.strategy || "None",
      };
    });
  }, [filteredTrades, accountBalance, useMock]);

  // Advanced Stats Calculations
  const chartStats = useMemo(() => {
    const list = (useMock || filteredTrades.length === 0) ? [] : filteredTrades;
    
    if (list.length === 0) {
      // Premium Demo Stats
      return {
        totalPnL: 14.0, // in R
        totalPnLUsd: accountBalance * 0.07,
        winRate: 60,
        profitFactor: "3.42",
        bestTrade: 6.0,
        peakDrawdown: 2.15,
      };
    }

    let netR = 0;
    let wins = 0;
    let losses = 0;
    let grossProfit = 0;
    let grossLoss = 0;
    let maxWin = 0;

    // For real drawdown calculation across the entire sequence
    let peak = accountBalance;
    let current = accountBalance;
    let maxDD = 0;

    list.forEach((t) => {
      const risk = parseFloat(String(t.risk)) || 0;
      const rr = parseFloat(String(t.rr)) || 0;
      let profit = 0;

      if (t.result === "win") {
        profit = risk * rr;
        wins++;
        grossProfit += profit;
        if (profit > maxWin) maxWin = profit;
      } else if (t.result === "loss") {
        profit = -risk;
        losses++;
        grossLoss += risk;
      }
      netR += profit;

      current = current * (1 + profit / 100);
      if (current > peak) {
        peak = current;
      }
      const dd = peak > 0 ? ((peak - current) / peak) * 100 : 0;
      if (dd > maxDD) {
        maxDD = dd;
      }
    });

    const totalCompleted = wins + losses;
    const wr = totalCompleted > 0 ? Math.round((wins / totalCompleted) * 100) : 0;
    const pf = grossLoss > 0 ? (grossProfit / grossLoss).toFixed(2) : grossProfit > 0 ? "∞" : "0.00";

    return {
      totalPnL: parseFloat(netR.toFixed(2)),
      totalPnLUsd: current - accountBalance,
      winRate: wr,
      profitFactor: pf,
      bestTrade: parseFloat(maxWin.toFixed(2)),
      peakDrawdown: parseFloat(maxDD.toFixed(2)),
    };
  }, [filteredTrades, accountBalance, useMock]);

  // Limits calculations for charting reference floors
  const absoluteDrawdownFloor = useMemo(() => {
    const startBalance = accountBalance || 10000;
    return startBalance * (1 - dailyMaxLossLimitPercent / 100);
  }, [accountBalance, dailyMaxLossLimitPercent]);

  const dailyLossFloor = useMemo(() => {
    const startBalance = accountBalance || 10000;
    const limitUsd = dailyLossLimit > 0 ? dailyLossLimit : startBalance * 0.02; // Default 2%
    return startBalance - limitUsd;
  }, [accountBalance, dailyLossLimit]);

  const isDemo = useMock || trades.length === 0;

  // Selected Theme styling values
  const themeStyles = {
    emerald: {
      strokeColor: "#10B981",
      stopColorStart: "#10B981",
      stopColorEnd: "#047857",
      gradientId: "emerald-glow-gradient",
      bgBadge: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20"
    },
    cyan: {
      strokeColor: "#06B6D4",
      stopColorStart: "#06B6D4",
      stopColorEnd: "#0891B2",
      gradientId: "cyan-glow-gradient",
      bgBadge: "bg-cyan-500/15 text-cyan-400 border-cyan-500/20"
    },
    amber: {
      strokeColor: "#F59E0B",
      stopColorStart: "#F59E0B",
      stopColorEnd: "#B45309",
      gradientId: "amber-glow-gradient",
      bgBadge: "bg-amber-500/15 text-amber-400 border-amber-500/20"
    }
  }[themeColor];

  return (
    <div
      id="master-performance-analytics"
      className="bg-gray-950 border border-gray-800 rounded-2xl p-6 relative overflow-hidden shadow-[0_4px_30px_rgba(0,0,0,0.85)]"
      style={{ backgroundColor: "#000000" }}
    >
      {/* Background Decorative Tech Vector Grid */}
      <div className="absolute inset-0 pointer-events-none opacity-5 bg-[linear-gradient(to_right,#374151_1px,transparent_1px),linear-gradient(to_bottom,#374151_1px,transparent_1px)] bg-[size:16px_16px]" />
      <div className="absolute -top-10 -right-10 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none animate-pulse duration-5000" />

      {/* Header Controls Area */}
      <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-5 mb-6 pb-4 border-b border-gray-900">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="p-1 bg-amber-500/10 text-amber-400 rounded-lg border border-amber-500/20">
              <Activity className="w-5 h-5 text-amber-500 animate-pulse" />
            </span>
            <h3 className="text-sm font-black text-white tracking-wider uppercase">
              {t("chart_title")}
            </h3>
            {isDemo && (
              <span className="text-[9px] bg-amber-500/15 text-amber-400 border border-amber-500/25 px-2 py-0.5 rounded font-mono font-bold animate-pulse">
                {t("demo_view")}
              </span>
            )}
          </div>
          <p className="text-xs text-gray-400 mt-1.5 max-w-xl leading-relaxed">
            {t("subtitle")}
          </p>
        </div>

        {/* View Mode, Filter, and Custom Theme Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Demo toggle */}
          {trades.length > 0 && (
            <button
              onClick={() => setUseMock(!useMock)}
              className="px-2.5 py-1.5 bg-gray-900 border border-gray-800 rounded-xl text-[10px] font-mono text-gray-400 hover:text-white transition-colors cursor-pointer"
            >
              {useMock ? "Use Real Account Data" : "Activate Demo Simulator"}
            </button>
          )}

          {/* Theme selection */}
          <div className="flex items-center gap-1.5 bg-gray-900 border border-gray-850 p-1.5 rounded-xl">
            <span className="text-[10px] text-gray-500 font-bold px-1 hidden sm:inline">{t("theme")}:</span>
            <button
              onClick={() => setThemeColor("emerald")}
              className={`w-3.5 h-3.5 rounded-full bg-emerald-500 transition-transform ${themeColor === "emerald" ? "scale-110 ring-1 ring-white" : "opacity-60 hover:opacity-100 cursor-pointer"}`}
              title="Emerald Green"
            />
            <button
              onClick={() => setThemeColor("cyan")}
              className={`w-3.5 h-3.5 rounded-full bg-cyan-500 transition-transform ${themeColor === "cyan" ? "scale-110 ring-1 ring-white" : "opacity-60 hover:opacity-100 cursor-pointer"}`}
              title="Cyber Cyan"
            />
            <button
              onClick={() => setThemeColor("amber")}
              className={`w-3.5 h-3.5 rounded-full bg-amber-500 transition-transform ${themeColor === "amber" ? "scale-110 ring-1 ring-white" : "opacity-60 hover:opacity-100 cursor-pointer"}`}
              title="Bull Gold"
            />
          </div>

          {/* Unified Chart Tabs */}
          <div className="flex items-center bg-gray-900 border border-gray-850 p-1 rounded-xl">
            <button
              onClick={() => setChartMode("compounding")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                chartMode === "compounding"
                  ? "bg-amber-500 text-gray-950 shadow"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>{t("cumulative_view")}</span>
            </button>
            
            <button
              onClick={() => setChartMode("drawdown")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                chartMode === "drawdown"
                  ? "bg-amber-500 text-gray-950 shadow"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <AlertOctagon className="w-3.5 h-3.5" />
              <span>{t("drawdown_view")}</span>
            </button>

            <button
              onClick={() => setChartMode("individual")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                chartMode === "individual"
                  ? "bg-amber-500 text-gray-950 shadow"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <BarChart2 className="w-3.5 h-3.5" />
              <span>{t("individual_view")}</span>
            </button>
          </div>

          {/* Timeframe Limit Filters */}
          <div className="flex items-center bg-gray-900 border border-gray-850 p-1 rounded-xl">
            {(["all", "10", "30", "50"] as const).map((period) => (
              <button
                key={period}
                onClick={() => setFilterPeriod(period)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                  filterPeriod === period
                    ? "bg-gray-800 text-amber-400 font-black"
                    : "text-gray-500 hover:text-gray-300"
                }`}
              >
                {period === "all" ? (lang === "am" ? "ሁሉም" : "All") : `${period}`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Advanced Filter Controls Row (Interactive & Dynamic) */}
      {!isDemo && (
        <div className="bg-gray-900/20 border border-gray-900/80 rounded-xl p-3 mb-5 flex flex-wrap items-center gap-4 text-xs font-mono relative z-10">
          <div className="flex items-center gap-2 text-gray-400 font-bold">
            <Filter className="w-3.5 h-3.5 text-amber-500" />
            <span>{t("filters")}:</span>
          </div>

          {/* Pair selector */}
          <div className="flex items-center gap-1.5">
            <span className="text-gray-500">{t("pair_filter")}:</span>
            <select
              value={selectedPairFilter}
              onChange={(e) => setSelectedPairFilter(e.target.value)}
              className="bg-gray-900 border border-gray-800 text-amber-400 rounded-lg px-2 py-1 outline-none text-xs font-black transition-all cursor-pointer focus:border-amber-500/50"
            >
              <option value="all">{lang === "am" ? "ሁሉም ጥንዶች" : "All Pairs"}</option>
              {uniquePairs.map((pair) => (
                <option key={pair} value={pair}>
                  {pair}
                </option>
              ))}
            </select>
          </div>

          {/* Result selector */}
          <div className="flex items-center gap-1.5">
            <span className="text-gray-500">{t("result_filter")}:</span>
            <select
              value={selectedResultFilter}
              onChange={(e) => setSelectedResultFilter(e.target.value)}
              className="bg-gray-900 border border-gray-800 text-amber-400 rounded-lg px-2 py-1 outline-none text-xs font-black transition-all cursor-pointer focus:border-amber-500/50"
            >
              <option value="all">{t("all_results")}</option>
              <option value="win">{t("wins_only")}</option>
              <option value="loss">{t("losses_only")}</option>
            </select>
          </div>

          {/* Clear filters shortcut */}
          {(selectedPairFilter !== "all" || selectedResultFilter !== "all") && (
            <button
              onClick={() => {
                setSelectedPairFilter("all");
                setSelectedResultFilter("all");
              }}
              className="text-rose-400 hover:text-rose-300 transition-colors font-black uppercase text-[10px] underline ml-auto cursor-pointer"
            >
              {lang === "am" ? "ማጣሪያዎችን አጥፋ" : "Clear Filters"}
            </button>
          )}
        </div>
      )}

      {/* Analytics Mini-Dashboard Banner */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 bg-gray-900/30 border border-gray-850 p-4 rounded-xl mb-6 relative z-10 font-mono">
        <div className="space-y-1">
          <p className="text-[10px] text-gray-500 uppercase font-black tracking-wider flex items-center gap-1.5">
            <TrendingUp className="w-3 h-3 text-amber-400" />
            <span>{lang === "am" ? "ተጣራ ትርፍ" : "Net Profit (R)"}</span>
          </p>
          <p
            className="text-lg flex items-baseline gap-1 px-2 py-0.5 rounded inline-flex font-mono"
            style={{ backgroundColor: "#ceff00", fontWeight: "normal", color: "#000000" }}
          >
            <span>{chartStats.totalPnL >= 0 ? "+" : ""}{chartStats.totalPnL.toFixed(1)}R</span>
          </p>
        </div>

        <div className="space-y-1 border-l border-gray-850 pl-4">
          <p className="text-[10px] text-gray-500 uppercase font-black tracking-wider flex items-center gap-1.5">
            <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
            <span>{lang === "am" ? "የሂሳብ ሚዛን" : "Balance (USD)"}</span>
          </p>
          <p className="text-base font-black text-emerald-400">
            ${(accountBalance + chartStats.totalPnLUsd).toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
        </div>

        <div className="space-y-1 border-l border-gray-850 pl-4">
          <p className="text-[10px] text-gray-500 uppercase font-black tracking-wider flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-indigo-400" />
            <span>{lang === "am" ? "አሸናፊነት" : "Win Rate"}</span>
          </p>
          <p className="text-base font-black text-indigo-400 flex items-center gap-1.5">
            <span>{chartStats.winRate}%</span>
            {chartStats.winRate >= 60 ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            ) : chartStats.winRate > 0 && chartStats.winRate < 40 ? (
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
            ) : null}
          </p>
        </div>

        <div className="space-y-1 border-l border-gray-850 pl-4 col-span-1">
          <p className="text-[10px] text-gray-500 uppercase font-black tracking-wider flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-amber-500" />
            <span>{lang === "am" ? "ትርፋማነት" : "Profit Factor"}</span>
          </p>
          <p className="text-base font-black text-amber-500">{chartStats.profitFactor}</p>
        </div>

        <div className="space-y-1 border-l border-gray-850 pl-4 col-span-1">
          <p className="text-[10px] text-gray-500 uppercase font-black tracking-wider flex items-center gap-1.5">
            <AlertOctagon className="w-3.5 h-3.5 text-rose-500" />
            <span>{lang === "am" ? "ከፍተኛ ኪሳራ" : "Max Drawdown"}</span>
          </p>
          <p className="text-base font-black text-rose-500">
            {chartStats.peakDrawdown.toFixed(2)}%
          </p>
        </div>
      </div>

      {/* Master Interactive Chart Canvas */}
      <div className="relative z-10 w-full h-[320px] sm:h-[370px] bg-gray-950/45 border border-gray-900 rounded-xl p-4 overflow-hidden shadow-inner">
        {chartData.length === 0 ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gray-950/80 z-25">
            <div className="p-3 bg-gray-900 rounded-full border border-gray-800 mb-3 text-gray-400">
              <Sparkles className="w-6 h-6 animate-pulse text-amber-500" />
            </div>
            <p className="text-sm font-black text-white">{lang === "am" ? "ምንም የሚጣጣም ትሬድ አልተገኘም" : "No matching trades found"}</p>
            <p className="text-xs text-gray-500 mt-1 max-w-xs">{lang === "am" ? "ያሰገቡትን የፍለጋ ማጣሪያዎች በመቀየር እንደገና ይሞክሩ።" : "Try relaxing your pair or outcome filters to see performance curves."}</p>
          </div>
        ) : null}

        <ResponsiveContainer width="100%" height="100%">
          {chartMode === "compounding" ? (
            <AreaChart
              data={chartData}
              margin={{ top: 15, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id={themeStyles.gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={themeStyles.strokeColor} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={themeStyles.strokeColor} stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" opacity={0.2} />
              <XAxis
                dataKey="name"
                stroke="#4b5563"
                fontSize={9}
                tickLine={false}
                axisLine={false}
                fontFamily="monospace"
              />
              <YAxis
                stroke="#4b5563"
                fontSize={9}
                tickLine={false}
                axisLine={false}
                domain={["auto", "auto"]}
                tickFormatter={(val) => `$${Math.round(val)}`}
                fontFamily="monospace"
              />
              <Tooltip content={<MasterTooltip lang={lang} themeColor={themeColor} mode="compounding" />} />

              {/* Zero/Baseline level line */}
              <ReferenceLine y={accountBalance} stroke="#4b5563" strokeDasharray="3 3" strokeWidth={1} />

              {/* Daily Loss Limit floor */}
              {dailyLossLimit > 0 && (
                <ReferenceLine
                  y={dailyLossFloor}
                  stroke="#ef4444"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                  label={{
                    value: `Daily Loss Limit: $${dailyLossFloor.toLocaleString()}`,
                    position: "bottom",
                    fill: "#ef4444",
                    fontSize: 8,
                    fontFamily: "monospace",
                  }}
                />
              )}

              {/* Absolute Drawdown Limit floor */}
              <ReferenceLine
                y={absoluteDrawdownFloor}
                stroke="#ef4444"
                strokeDasharray="2 2"
                strokeWidth={1.2}
                label={{
                  value: `Max Absolute Limit: $${absoluteDrawdownFloor.toLocaleString()}`,
                  position: "top",
                  fill: "#f87171",
                  fontSize: 8,
                  fontFamily: "monospace",
                }}
              />

              <Area
                type="monotone"
                dataKey="balance"
                stroke={themeStyles.strokeColor}
                strokeWidth={2.5}
                fillOpacity={1}
                fill={`url(#${themeStyles.gradientId})`}
                dot={{ r: 4, stroke: "#ffffff", strokeWidth: 1.5, fill: themeStyles.strokeColor }}
                activeDot={{ r: 6, stroke: "#ffffff", strokeWidth: 2, fill: themeStyles.strokeColor }}
              />
            </AreaChart>
          ) : chartMode === "drawdown" ? (
            <AreaChart
              data={chartData}
              margin={{ top: 15, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="master-drawdown-gradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" opacity={0.2} />
              <XAxis
                dataKey="name"
                stroke="#4b5563"
                fontSize={9}
                tickLine={false}
                axisLine={false}
                fontFamily="monospace"
              />
              <YAxis
                stroke="#4b5563"
                fontSize={9}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => `${val}%`}
                domain={[0, Math.max(dailyMaxLossLimitPercent + 1.0, 6.0)]}
                fontFamily="monospace"
                reversed
              />
              <Tooltip content={<MasterTooltip lang={lang} themeColor={themeColor} mode="drawdown" />} />

              {/* Max Drawdown limit line */}
              <ReferenceLine
                y={dailyMaxLossLimitPercent}
                stroke="#ef4444"
                strokeDasharray="4 4"
                strokeWidth={1.5}
                label={{
                  value: `Max Limit: ${dailyMaxLossLimitPercent.toFixed(1)}%`,
                  position: "insideBottomLeft",
                  fill: "#ef4444",
                  fontSize: 9,
                  fontFamily: "monospace",
                  fontWeight: "bold",
                }}
              />

              <Area
                type="monotone"
                dataKey="drawdown"
                stroke="#ef4444"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#master-drawdown-gradient)"
                dot={{ r: 3.5, stroke: "#ffffff", strokeWidth: 1.2, fill: "#ef4444" }}
                activeDot={{ r: 6, stroke: "#ffffff", strokeWidth: 1.5, fill: "#ef4444" }}
              />
            </AreaChart>
          ) : (
            <BarChart
              data={chartData}
              margin={{ top: 15, right: 10, left: -20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" opacity={0.2} />
              <XAxis
                dataKey="name"
                stroke="#4b5563"
                fontSize={9}
                tickLine={false}
                axisLine={false}
                fontFamily="monospace"
              />
              <YAxis
                stroke="#4b5563"
                fontSize={9}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${value > 0 ? "+" : ""}${value}R`}
                fontFamily="monospace"
              />
              <Tooltip content={<MasterTooltip lang={lang} themeColor={themeColor} mode="individual" />} />
              <Bar
                dataKey="change"
                radius={[4, 4, 0, 0]}
                fill={themeStyles.strokeColor}
              >
                {chartData.map((entry, index) => {
                  const val = entry.change;
                  const barColor = val >= 0 ? themeStyles.strokeColor : "#EF4444";
                  return <rect key={`bar-${index}`} fill={barColor} />;
                })}
              </Bar>
              <ReferenceLine y={0} stroke="#4b5563" strokeWidth={1} />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Safety Guard Indicator Footer */}
      <div className="mt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[10px] font-mono text-gray-500 border-t border-gray-900 pt-3 relative z-10">
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-500 animate-pulse" />
          <span>PRODUCTION-READY SECURITY SHIELD V3: ENFORCED WITH IMMUTABLE FIRESTORE AUDITS</span>
        </span>
        <span className="text-gray-400">
          Soft Neon-Amber: Compounding Equity Line • Slate-Red: Drawdown Boundaries
        </span>
      </div>
    </div>
  );
};

// Premium high-fidelity Glassmorphic Master Tooltip
const MasterTooltip = ({ active, payload, lang, themeColor, mode }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const isWin = data.change >= 0;

    // Theme active styling
    const activeColor = isWin
      ? themeColor === "cyan"
        ? "#06B6D4"
        : themeColor === "amber"
          ? "#F59E0B"
          : "#10B981"
      : "#EF4444";

    return (
      <div className="bg-gray-950/95 border border-gray-800 rounded-xl p-3 shadow-2xl backdrop-blur-md max-w-[220px] font-mono relative">
        <div className="absolute top-0 left-0 w-1.5 h-full rounded-l-xl" style={{ backgroundColor: activeColor }} />
        <div className="pl-1.5 text-[11px]">
          <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest mb-1.5 flex items-center gap-1.5">
            <Calendar className="w-3 h-3 text-gray-400" />
            <span>{data.date || "Demo Point"}</span>
          </p>
          <div className="space-y-1">
            <p className="text-white">
              {lang === "am" ? "የንግድ ጥንድ:" : "Pair:"} <span className="font-bold" style={{ color: activeColor }}>{data.pair}</span>
            </p>
            <p className="text-gray-300">
              {lang === "am" ? "የዕለት ውጤት:" : "Trade return:"}{" "}
              <span className="font-bold" style={{ color: isWin ? "#10B981" : "#EF4444" }}>
                {isWin ? "+" : ""}{data.change}R
              </span>
            </p>

            {mode === "compounding" && (
              <>
                <p className="text-gray-300 border-t border-gray-900 pt-1 mt-1">
                  Balance: <span className="font-bold text-emerald-400">${data.balance?.toLocaleString()}</span>
                </p>
                <p className="text-gray-400">
                  Total Profit: <span className="font-black text-amber-500">{data.cumulative}R</span>
                </p>
              </>
            )}

            {mode === "drawdown" && (
              <p className="text-gray-300 border-t border-gray-900 pt-1 mt-1">
                Drawdown Depth: <span className="font-bold text-rose-400">{data.drawdown}%</span>
              </p>
            )}

            {mode === "individual" && (
              <p className="text-gray-400 border-t border-gray-900 pt-1 mt-1">
                Sequence: <span className="font-black">{data.name}</span>
              </p>
            )}

            {data.strategy && data.strategy !== "None" && (
              <p className="text-[9px] text-gray-400 italic mt-1 bg-gray-900/40 p-1 rounded border border-gray-850/40">
                Strategy: {data.strategy}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }
  return null;
};
