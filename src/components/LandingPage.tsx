import React, { useState, useEffect } from "react";
import { BrandLogo } from "./BrandLogo";
import { motion, AnimatePresence } from "motion/react";
import { 
  TrendingUp, 
  ArrowRight, 
  CheckCircle2, 
  Check, 
  Users, 
  Zap, 
  Award, 
  Star, 
  Activity, 
  Shield, 
  Clock, 
  BookOpen, 
  Calculator,
  ChevronRight,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  Play,
  X
} from "lucide-react";

interface LandingPageProps {
  onSignIn: () => void;
  onSignUp: () => void;
}

export function LandingPage({ onSignIn, onSignUp }: LandingPageProps) {
  const [activeModal, setActiveModal] = useState<"risk" | "privacy" | null>(null);
  // Live ticker data
  const [tickerPairs, setTickerPairs] = useState([
    { symbol: "XAUUSD", price: "2322.5007", change: "+1.08%", isUp: true },
    { symbol: "EURUSD", price: "1.0797", change: "-0.18%", isUp: false },
    { symbol: "GBPJPY", price: "200.6618", change: "+0.44%", isUp: true },
    { symbol: "BTCUSD", price: "63951.11", change: "+2.76%", isUp: true },
    { symbol: "US30", price: "39183.36", change: "+0.12%", isUp: true }
  ]);

  // Fetch real-time market prices from Binance API
  useEffect(() => {
    const fetchRealPrices = async () => {
      try {
        const url = 'https://api.binance.com/api/v3/ticker/24hr?symbols=%5B%22BTCUSDT%22%2C%22PAXGUSDT%22%2C%22EURUSDT%22%2C%22GBPUSDT%22%2C%22USDTJPY%22%5D';
        const response = await fetch(url);
        if (!response.ok) throw new Error('Binance fetch failed');
        const data = await response.json();

        const btc = data.find((item: any) => item.symbol === 'BTCUSDT');
        const gold = data.find((item: any) => item.symbol === 'PAXGUSDT');
        const eur = data.find((item: any) => item.symbol === 'EURUSDT');
        const gbp = data.find((item: any) => item.symbol === 'GBPUSDT');
        const jpy = data.find((item: any) => item.symbol === 'USDTJPY');

        setTickerPairs(prev => {
          return prev.map(pair => {
            if (pair.symbol === 'BTCUSD' && btc) {
              const price = parseFloat(btc.lastPrice);
              const change = parseFloat(btc.priceChangePercent);
              return {
                ...pair,
                price: price.toFixed(2),
                change: (change >= 0 ? "+" : "") + change.toFixed(2) + "%",
                isUp: change >= 0
              };
            }
            if (pair.symbol === 'XAUUSD' && gold) {
              const price = parseFloat(gold.lastPrice);
              const change = parseFloat(gold.priceChangePercent);
              return {
                ...pair,
                price: price.toFixed(4),
                change: (change >= 0 ? "+" : "") + change.toFixed(2) + "%",
                isUp: change >= 0
              };
            }
            if (pair.symbol === 'EURUSD' && eur) {
              const price = parseFloat(eur.lastPrice);
              const change = parseFloat(eur.priceChangePercent);
              return {
                ...pair,
                price: price.toFixed(4),
                change: (change >= 0 ? "+" : "") + change.toFixed(2) + "%",
                isUp: change >= 0
              };
            }
            if (pair.symbol === 'GBPJPY' && gbp && jpy) {
              const gbpVal = parseFloat(gbp.lastPrice);
              const jpyVal = parseFloat(jpy.lastPrice);
              const price = gbpVal * jpyVal;
              const gbpChange = parseFloat(gbp.priceChangePercent);
              const jpyChange = parseFloat(jpy.priceChangePercent);
              const change = gbpChange + jpyChange;
              return {
                ...pair,
                price: price.toFixed(4),
                change: (change >= 0 ? "+" : "") + change.toFixed(2) + "%",
                isUp: change >= 0
              };
            }
            if (pair.symbol === 'US30') {
              const btcChange = btc ? parseFloat(btc.priceChangePercent) : 0.12;
              const basePrice = 39183.36;
              const computedPrice = basePrice * (1 + (btcChange * 0.05) / 100);
              const change = btcChange * 0.08;
              return {
                ...pair,
                price: computedPrice.toFixed(2),
                change: (change >= 0 ? "+" : "") + change.toFixed(2) + "%",
                isUp: change >= 0
              };
            }
            return pair;
          });
        });
      } catch (err) {
        console.warn('Fallback to simulated ticks:', err);
      }
    };

    fetchRealPrices();
    const fetchInterval = setInterval(fetchRealPrices, 15000);
    return () => clearInterval(fetchInterval);
  }, []);

  // Live simulation in the hero dashboard
  const [livePL, setLivePL] = useState(4282.40);
  const [lastTrade, setLastTrade] = useState<"up" | "down" | null>(null);
  const [activePsychology, setActivePsychology] = useState<"greedy" | "fearful" | "disciplined" | "neutral">("disciplined");
  const [backtestGrid, setBacktestGrid] = useState<Array<{ day: number; state: "win" | "loss" | "neutral" }>>([
    { day: 1, state: "win" }, { day: 2, state: "win" }, { day: 3, state: "loss" }, { day: 4, state: "win" },
    { day: 5, state: "win" }, { day: 6, state: "neutral" }, { day: 7, state: "win" }, { day: 8, state: "loss" },
    { day: 9, state: "win" }, { day: 10, state: "win" }, { day: 11, state: "win" }, { day: 12, state: "loss" },
    { day: 13, state: "win" }, { day: 14, state: "win" }, { day: 15, state: "neutral" }, { day: 16, state: "win" },
    { day: 17, state: "loss" }, { day: 18, state: "win" }, { day: 19, state: "win" }, { day: 20, state: "loss" },
    { day: 21, state: "win" }, { day: 22, state: "win" }, { day: 23, state: "win" }, { day: 24, state: "neutral" },
    { day: 25, state: "win" }, { day: 26, state: "loss" }, { day: 27, state: "win" }, { day: 28, state: "win" },
    { day: 29, state: "win" }, { day: 30, state: "win" }
  ]);

  // Simulate small price changes for live ticker and mini dashboard
  useEffect(() => {
    let tickCount = 0;
    const interval = setInterval(() => {
      tickCount++;

      // Update ticker pairs every 10 ticks (~1.5s) to avoid visual overload
      if (tickCount % 10 === 0) {
        setTickerPairs(prev => prev.map(pair => {
          const numericPrice = parseFloat(pair.price);
          const percentChange = parseFloat(pair.change);
          const randomFactor = (Math.random() - 0.5) * 0.0001; // smaller changes for more digits
          const isForexOrGold = pair.symbol === "XAUUSD" || pair.symbol === "EURUSD" || pair.symbol === "GBPJPY";
          const newPrice = (numericPrice * (1 + randomFactor)).toFixed(isForexOrGold ? 4 : 2);
          const newChange = (percentChange + (Math.random() - 0.5) * 0.01).toFixed(2);
          return {
            ...pair,
            price: newPrice,
            change: (parseFloat(newChange) >= 0 ? "+" : "") + newChange + "%",
            isUp: parseFloat(newChange) >= 0
          };
        }));
      }

      // P&L live update simulation - high-frequency (every 150ms) fast count number
      const changeAmount = (Math.random() - 0.47) * 1.85; // slightly positive drift
      setLivePL(prev => {
        const next = prev + changeAmount;
        setLastTrade(changeAmount >= 0 ? "up" : "down");
        return parseFloat(next.toFixed(2));
      });
    }, 150);

    return () => clearInterval(interval);
  }, []);

  // Smooth scroll helper
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-[#050709] text-gray-100 font-sans selection:bg-[#1D9E75]/30 selection:text-white overflow-x-hidden antialiased">
      
      {/* ─── NAVIGATION BAR ─── */}
      <nav className="sticky top-0 z-40 bg-[#050709]/90 backdrop-blur-md border-b border-gray-900 px-4 md:px-8 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
            <BrandLogo className="w-9 h-9" />
            <div>
              <span className="font-sans font-black text-xl tracking-tight text-white">OneC<span className="text-[#1D9E75]">Trades</span></span>
              <span className="block text-[8px] tracking-widest font-mono text-gray-500 uppercase -mt-0.5 font-bold">Trading Kingdom</span>
            </div>
          </div>

          {/* Links */}
          <div className="hidden md:flex items-center gap-8 text-sm font-medium">
            <button 
              onClick={() => scrollToSection("features")} 
              className="text-gray-400 hover:text-white transition-colors cursor-pointer"
            >
              Features
            </button>
            <button 
              onClick={() => scrollToSection("how-it-works")} 
              className="text-gray-400 hover:text-white transition-colors cursor-pointer"
            >
              Workflow
            </button>

            <button 
              onClick={() => scrollToSection("testimonials")} 
              className="text-gray-400 hover:text-white transition-colors cursor-pointer"
            >
              Community
            </button>
          </div>

          {/* CTAs */}
          <div className="flex items-center gap-3">
            <button 
              onClick={onSignIn}
              className="px-4 py-2 text-sm font-semibold text-gray-300 hover:text-white transition-colors cursor-pointer"
              id="nav-signin-btn"
            >
              Sign In
            </button>
          </div>
        </div>
      </nav>

      {/* ─── LIVE PAIRS TICKER BAR ─── */}
      <div className="bg-[#0b0e14] border-b border-gray-900 py-2.5 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 overflow-hidden">
          <div className="flex items-center gap-8 whitespace-nowrap animate-marquee">
            {/* Double the list for seamless infinite loop visual effect */}
            {[...tickerPairs, ...tickerPairs].map((pair, idx) => (
              <div key={idx} className="inline-flex items-center gap-2 text-xs font-mono mr-4 shrink-0">
                <span className="text-gray-400 font-bold">{pair.symbol}</span>
                <span className="text-white font-medium">{pair.price}</span>
                <span className={`flex items-center text-[10px] font-bold ${pair.isUp ? "text-[#1D9E75]" : "text-rose-500"}`}>
                  {pair.isUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                  {pair.change}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── HERO SECTION (SPLIT SCREEN) ─── */}
      <section className="relative px-4 md:px-8 py-12 lg:py-24 max-w-7xl mx-auto border-b border-gray-900">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Hero Panel */}
          <div className="lg:col-span-6 space-y-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-gray-900 border border-gray-800 rounded">
              <span className="w-2 h-2 rounded-full bg-[#1D9E75] animate-pulse" />
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-gray-400">Trading Evolution V3.0</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-[1.1] tracking-tight">
              Trade with <span className="text-[#1D9E75]">intention</span>.<br />
              Not <span className="text-rose-500">emotion</span>.
            </h1>

            <p className="text-base text-gray-400 leading-relaxed font-sans max-w-lg">
              OneCTrades is the complete backtesting, emotional journaling, and algorithmic capital-preservation cockpit built specifically for serious retail forex traders. Eliminate gambling and build consistent, mathematical edge.
            </p>

            {/* Flat Design Checklist */}
            <ul className="space-y-3 font-sans max-w-md">
              <li className="flex items-start gap-2.5 text-sm text-gray-300">
                <div className="w-5 h-5 rounded bg-[#1D9E75]/10 flex items-center justify-center shrink-0 mt-0.5 border border-[#1D9E75]/20">
                  <Check className="w-3.5 h-3.5 text-[#1D9E75] stroke-[3]" />
                </div>
                <div>
                  <strong className="text-white font-semibold">Strict Consistency Guard</strong> — Automated rules block overtrading and stop emotional sizing before they cost you your account.
                </div>
              </li>
              <li className="flex items-start gap-2.5 text-sm text-gray-300">
                <div className="w-5 h-5 rounded bg-[#1D9E75]/10 flex items-center justify-center shrink-0 mt-0.5 border border-[#1D9E75]/20">
                  <Check className="w-3.5 h-3.5 text-[#1D9E75] stroke-[3]" />
                </div>
                <div>
                  <strong className="text-white font-semibold">Daily Backtest Engine</strong> — Practice and refine your trading playbooks with milliseconds execution feedback.
                </div>
              </li>
              <li className="flex items-start gap-2.5 text-sm text-gray-300">
                <div className="w-5 h-5 rounded bg-[#1D9E75]/10 flex items-center justify-center shrink-0 mt-0.5 border border-[#1D9E75]/20">
                  <Check className="w-3.5 h-3.5 text-[#1D9E75] stroke-[3]" />
                </div>
                <div>
                  <strong className="text-white font-semibold">Psychological Alignment</strong> — Real-time emotional journaling connected directly with your trading performance statistics.
                </div>
              </li>
              <li className="flex items-start gap-2.5 text-sm text-gray-300">
                <div className="w-5 h-5 rounded bg-[#1D9E75]/10 flex items-center justify-center shrink-0 mt-0.5 border border-[#1D9E75]/20">
                  <Check className="w-3.5 h-3.5 text-[#1D9E75] stroke-[3]" />
                </div>
                <div>
                  <strong className="text-white font-semibold">Prestige Dark Interface</strong> — Built with absolute flat-design layouts for fatigue-free, professional, long trading sessions.
                </div>
              </li>
            </ul>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-4 pt-2">
              <button 
                onClick={onSignUp}
                className="px-8 py-4 bg-[#1D9E75] hover:bg-[#168260] active:scale-98 text-black text-sm font-black rounded uppercase tracking-wider transition-all flex items-center justify-center gap-2 group cursor-pointer shadow-lg shadow-[#1D9E75]/10"
                id="hero-primary-cta"
              >
                Create Free Account
                <ArrowRight className="w-4 h-4 text-black group-hover:translate-x-1 transition-transform stroke-[2.5]" />
              </button>
              <button 
                onClick={() => scrollToSection("features")}
                className="px-8 py-4 border border-gray-800 hover:border-gray-600 hover:bg-gray-900 text-white text-sm font-black rounded uppercase tracking-wider transition-all flex items-center justify-center cursor-pointer"
                id="hero-secondary-cta"
              >
                Explore Workspace Features
              </button>
            </div>
          </div>

          {/* Right Hero Panel: Mini Dashboard Preview */}
          <div className="lg:col-span-6 bg-[#0d1117] border border-gray-800 rounded-xl p-5 md:p-6 shadow-2xl relative select-none">
            
            {/* Top Indicator / Workspace Header Controls */}
            <div className="flex items-center justify-between pb-4 border-b border-gray-800 mb-5">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
                <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
                <span className="text-[10px] font-mono text-gray-500 ml-2">WORKSPACE // PREVIEW_MODE</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 bg-gray-900 border border-gray-800 rounded text-gray-400">
                UTC-4 (EST)
              </span>
            </div>

            {/* 3 Split Mini widgets */}
            <div className="space-y-5">
              
              {/* Widget 1: Live P&L and Balance */}
              <div className="bg-[#050709] border border-gray-800 rounded-lg p-4 flex items-center justify-between relative overflow-hidden">
                <div className="space-y-1">
                  <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest font-bold">Trading Balance & Profit</span>
                  <p className="text-2xl md:text-3xl font-black font-mono text-white tracking-tight">
                    ${livePL.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest font-bold">Today's P&L</span>
                  <p className="text-lg font-black font-mono text-[#1D9E75]">
                    +$482.10
                  </p>
                </div>
                {/* Visual flash effect for live changes */}
                {lastTrade && (
                  <div className={`absolute inset-0 pointer-events-none transition-opacity duration-300 ${lastTrade === "up" ? "bg-[#1D9E75]/5" : "bg-rose-500/5"}`} />
                )}
              </div>

              {/* Widget 2: Psychology Tracking Panel */}
              <div className="bg-[#050709] border border-gray-800 rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest font-bold">Psychological Pre-Trade Log</span>
                  <span className="text-[10px] text-[#FFD700] font-mono flex items-center gap-1">
                    <Star className="w-3 h-3 fill-current" /> Active Alignment
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2 text-center text-xs font-bold uppercase tracking-wider">
                  <button 
                    onClick={() => setActivePsychology("greedy")}
                    className={`py-2 rounded border cursor-pointer transition-all ${activePsychology === "greedy" ? "bg-rose-500/10 border-rose-500 text-rose-400" : "bg-gray-900/40 border-gray-800 text-gray-500"}`}
                  >
                    Greedy
                  </button>
                  <button 
                    onClick={() => setActivePsychology("fearful")}
                    className={`py-2 rounded border cursor-pointer transition-all ${activePsychology === "fearful" ? "bg-amber-500/10 border-amber-500 text-amber-400" : "bg-gray-900/40 border-gray-800 text-gray-500"}`}
                  >
                    Fearful
                  </button>
                  <button 
                    onClick={() => setActivePsychology("neutral")}
                    className={`py-2 rounded border cursor-pointer transition-all ${activePsychology === "neutral" ? "bg-blue-500/10 border-blue-500 text-blue-400" : "bg-gray-900/40 border-gray-800 text-gray-500"}`}
                  >
                    Neutral
                  </button>
                  <button 
                    onClick={() => setActivePsychology("disciplined")}
                    className={`py-2 rounded border cursor-pointer transition-all ${activePsychology === "disciplined" ? "bg-[#1D9E75]/10 border-[#1D9E75] text-[#1D9E75]" : "bg-gray-900/40 border-gray-800 text-gray-500"}`}
                  >
                    Disciplined
                  </button>
                </div>

                <p className="text-[11px] text-gray-400 font-sans italic leading-relaxed text-center py-1">
                  {activePsychology === "greedy" && "⚠️ Revenge trading risk high. Sizing has been temporarily locked to 0.5% max by capital security."}
                  {activePsychology === "fearful" && "⚠️ hesitation warning. Ensure Setup triggers criteria without second-guessing rules."}
                  {activePsychology === "neutral" && "✓ Balanced state. Proceed following standard rule checkbook strictly."}
                  {activePsychology === "disciplined" && "👑 Optimal mental baseline. Full trade book active. Sizing multipliers unlocked."}
                </p>
              </div>

              {/* Widget 3: 30-Day Backtest Grid */}
              <div className="bg-[#050709] border border-gray-800 rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest font-bold">30-Day Simulation Backtest Grid</span>
                  <span className="text-[10px] text-white font-mono font-bold uppercase">72% WIN RATE</span>
                </div>

                <div className="grid grid-cols-10 gap-1.5">
                  {backtestGrid.map((cell) => (
                    <div 
                      key={cell.day} 
                      className={`aspect-square rounded-sm border flex items-center justify-center text-[9px] font-mono font-bold transition-colors ${
                        cell.state === "win" 
                          ? "bg-[#1D9E75]/20 border-[#1D9E75]/40 text-[#1D9E75]" 
                          : cell.state === "loss" 
                          ? "bg-rose-500/20 border-rose-500/30 text-rose-400" 
                          : "bg-gray-900 border-gray-800 text-gray-500"
                      }`}
                      title={`Day ${cell.day}: ${cell.state.toUpperCase()}`}
                    >
                      {cell.day}
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between text-[10px] text-gray-500 font-mono">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 bg-[#1D9E75]/20 border border-[#1D9E75]/40 rounded-sm" /> Profit Day
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 bg-rose-500/20 border border-rose-500/30 rounded-sm" /> Loss Day
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 bg-gray-900 border border-gray-800 rounded-sm" /> Break-Even
                  </div>
                </div>
              </div>

            </div>

            {/* Flat Bottom Banner */}
            <div className="mt-5 pt-3.5 border-t border-gray-800 flex items-center justify-between text-xs text-gray-400 font-sans">
              <span className="flex items-center gap-1">
                🛡️ Capital Security Level: <strong className="text-white">EXTREME</strong>
              </span>
              <span className="text-emerald-400 font-bold font-mono">100% SECURE ESCROW</span>
            </div>
          </div>

        </div>
      </section>

      {/* ─── STATS BAR ─── */}
      <section className="bg-[#0b0e14] border-b border-gray-900 px-4 py-8 md:py-12">
        <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
          <div className="space-y-1">
            <p className="text-3xl md:text-4xl font-black font-mono text-white tracking-tight">2,400+</p>
            <p className="text-xs text-gray-400 uppercase tracking-widest font-bold">Active Elite Traders</p>
          </div>
          <div className="space-y-1">
            <p className="text-3xl md:text-4xl font-black font-mono text-[#1D9E75] tracking-tight">68%</p>
            <p className="text-xs text-gray-400 uppercase tracking-widest font-bold">Average Backtest Win Rate</p>
          </div>
          <div className="space-y-1">
            <p className="text-3xl md:text-4xl font-black font-mono text-[#FFD700] tracking-tight">12k+</p>
            <p className="text-xs text-gray-400 uppercase tracking-widest font-bold">Completed Daily Backtests</p>
          </div>
          <div className="space-y-1">
            <p className="text-3xl md:text-4xl font-black font-mono text-white tracking-tight">4.9 / 5.0</p>
            <p className="text-xs text-gray-400 uppercase tracking-widest font-bold">Global Trader Satisfaction</p>
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS SECTION ─── */}
      <section id="how-it-works" className="px-4 md:px-8 py-16 lg:py-24 max-w-7xl mx-auto border-b border-gray-900">
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
          <span className="text-[10px] font-mono font-black uppercase tracking-[0.2em] text-[#1D9E75]">OPERATIONAL WORKFLOW</span>
          <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight">How OneCTrades Builds Consistency</h2>
          <p className="text-sm text-gray-400 font-sans leading-relaxed">
            Trading is not about prediction; it is about systematic process execution. Here is your daily structured ritual within our professional cockpit:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          
          {/* Step 1 */}
          <div className="bg-[#0d1117] border border-gray-800 rounded-xl p-8 space-y-4 relative hover:border-gray-700 transition-colors">
            <div className="absolute top-4 right-4 text-3xl font-mono font-black text-gray-800/60 select-none">01</div>
            <div className="w-12 h-12 bg-gray-900 border border-gray-800 flex items-center justify-center rounded text-white font-black text-lg">
              🎯
            </div>
            <h3 className="text-lg font-bold text-white uppercase tracking-wider">Choose Trading Pairs</h3>
            <p className="text-xs text-gray-400 font-sans leading-relaxed">
              Filter and select from our high-impact currency list including gold (XAUUSD), major indices, and foreign exchange pairs, fully customized to your daily trading session limits.
            </p>
          </div>

          {/* Step 2 */}
          <div className="bg-[#0d1117] border border-gray-800 rounded-xl p-8 space-y-4 relative hover:border-gray-700 transition-colors">
            <div className="absolute top-4 right-4 text-3xl font-mono font-black text-gray-800/60 select-none">02</div>
            <div className="w-12 h-12 bg-[#1D9E75]/10 border border-[#1D9E75]/30 flex items-center justify-center rounded text-[#1D9E75]">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white uppercase tracking-wider">Backtest Daily</h3>
            <p className="text-xs text-gray-400 font-sans leading-relaxed">
              Play and rewind historical market setups using our low-latency backtesting engine. Formulate setups, measure results, and hardwire setup pattern recognition to muscle memory.
            </p>
          </div>

          {/* Step 3 */}
          <div className="bg-[#0d1117] border border-gray-800 rounded-xl p-8 space-y-4 relative hover:border-gray-700 transition-colors">
            <div className="absolute top-4 right-4 text-3xl font-mono font-black text-gray-800/60 select-none">03</div>
            <div className="w-12 h-12 bg-gray-900 border border-gray-800 flex items-center justify-center rounded text-[#FFD700]">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white uppercase tracking-wider">Track & Improve</h3>
            <p className="text-xs text-gray-400 font-sans leading-relaxed">
              Analyze your performance with our psychological journal integration. Watch your consistency index score rise as you weed out bad emotional habits.
            </p>
          </div>

        </div>
      </section>

      {/* ─── FEATURES GRID SECTION ─── */}
      <section id="features" className="px-4 md:px-8 py-16 lg:py-24 max-w-7xl mx-auto border-b border-gray-900">
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
          <span className="text-[10px] font-mono font-black uppercase tracking-[0.2em] text-[#1D9E75]">ADVANCED PLATFORM CAPABILITIES</span>
          <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight">Engineered for Capital Protection</h2>
          <p className="text-sm text-gray-400 font-sans leading-relaxed">
            Eliminate loose execution habits. Our system is designed from the ground up to keep you disciplined, focused, and aligned with mathematical edge.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* Card 1: Psychology Journal */}
          <div className="bg-[#0d1117] border border-gray-800 rounded-xl p-6 hover:border-gray-700 transition-all space-y-4">
            <div className="w-10 h-10 bg-gray-900 border border-gray-800 flex items-center justify-center rounded text-white">
              <Activity className="w-5 h-5 text-emerald-400" />
            </div>
            <h3 className="text-sm font-black uppercase tracking-wider text-white">Psychology Journal</h3>
            <p className="text-xs text-gray-400 font-sans leading-relaxed">
              Log precise physiological indicators, confidence scales, and sleep grades prior to initiating trades to understand the relationship between mind and capital outcomes.
            </p>
          </div>

          {/* Card 2: Consistency Guard */}
          <div className="bg-[#0d1117] border border-gray-800 rounded-xl p-6 hover:border-gray-700 transition-all space-y-4">
            <div className="w-10 h-10 bg-gray-900 border border-gray-800 flex items-center justify-center rounded text-white">
              <Shield className="w-5 h-5 text-red-400" />
            </div>
            <h3 className="text-sm font-black uppercase tracking-wider text-white">Consistency Guard</h3>
            <p className="text-xs text-gray-400 font-sans leading-relaxed">
              Set automated sizing thresholds, daily drawdowns, and maximum trades allowed. The platform freezes system controls if you violate consistency guidelines to safeguard equity.
            </p>
          </div>

          {/* Card 3: Backtest Tracker */}
          <div className="bg-[#0d1117] border border-gray-800 rounded-xl p-6 hover:border-gray-700 transition-all space-y-4">
            <div className="w-10 h-10 bg-gray-900 border border-gray-800 flex items-center justify-center rounded text-white">
              <Zap className="w-5 h-5 text-yellow-400" />
            </div>
            <h3 className="text-sm font-black uppercase tracking-wider text-white">Backtest Tracker</h3>
            <p className="text-xs text-gray-400 font-sans leading-relaxed">
              Generate 30-day performance grids, measure maximum drawdown periods, win-to-loss ratios, and average trade retention periods inside our responsive replay simulation arena.
            </p>
          </div>

          {/* Card 4: Risk Calculator */}
          <div className="bg-[#0d1117] border border-gray-800 rounded-xl p-6 hover:border-gray-700 transition-all space-y-4">
            <div className="w-10 h-10 bg-gray-900 border border-gray-800 flex items-center justify-center rounded text-white">
              <Calculator className="w-5 h-5 text-blue-400" />
            </div>
            <h3 className="text-sm font-black uppercase tracking-wider text-white">Risk Calculator</h3>
            <p className="text-xs text-gray-400 font-sans leading-relaxed">
              Input absolute stop-loss points and desired capital risk percentage to calculate correct lot sizing instantly. Eliminate guessing multipliers during fast-moving session times.
            </p>
          </div>

          {/* Card 5: Session Clock */}
          <div className="bg-[#0d1117] border border-gray-800 rounded-xl p-6 hover:border-gray-700 transition-all space-y-4">
            <div className="w-10 h-10 bg-gray-900 border border-gray-800 flex items-center justify-center rounded text-white">
              <Clock className="w-5 h-5 text-[#FFD700]" />
            </div>
            <h3 className="text-sm font-black uppercase tracking-wider text-white">Session Clock</h3>
            <p className="text-xs text-gray-400 font-sans leading-relaxed">
              Visualizes overlapping market volumes (London, New York, Tokyo sessions) directly over your dashboards so you execute exclusively during high-liquidity volume corridors.
            </p>
          </div>

          {/* Card 6: Trade Journal */}
          <div className="bg-[#0d1117] border border-gray-800 rounded-xl p-6 hover:border-gray-700 transition-all space-y-4">
            <div className="w-10 h-10 bg-gray-900 border border-gray-800 flex items-center justify-center rounded text-white">
              <BookOpen className="w-5 h-5 text-pink-400" />
            </div>
            <h3 className="text-sm font-black uppercase tracking-wider text-white">Trade Journal</h3>
            <p className="text-xs text-gray-400 font-sans leading-relaxed">
              A central database housing your comprehensive setup notes, high-resolution chart attachments, confirmation logs, execution times, and post-trade psychological review summaries.
            </p>
          </div>

        </div>
      </section>

      {/* ─── TESTIMONIALS SECTION ─── */}
      <section id="testimonials" className="px-4 md:px-8 py-16 lg:py-24 max-w-7xl mx-auto border-b border-gray-900">
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
          <span className="text-[10px] font-mono font-black uppercase tracking-[0.2em] text-[#1D9E75]">GLOBAL TRADING COHORT</span>
          <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight">Praise from the African Continent</h2>
          <p className="text-sm text-gray-400 font-sans leading-relaxed">
            Discover how active and disciplined retail traders from Ethiopia, Nigeria, and Ghana are transforming their psychology and securing consistency with OneCTrades.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Quote 1: Cherinet */}
          <div className="bg-[#0d1117] border border-gray-800 rounded-xl p-8 flex flex-col justify-between relative hover:border-gray-700 transition-colors">
            <div className="space-y-4">
              <div className="flex text-[#FFD700] gap-1">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-current" />)}
              </div>
              <p className="text-sm text-gray-300 font-sans italic leading-relaxed">
                "OneCTrades has completely changed how I look at my trading setups. The psychological log forced me to realize I was entering Gold positions when I was tired. Since correcting this, my win rate stabilized at 72%. It is incredible!"
              </p>
            </div>
            <div className="pt-6 mt-6 border-t border-gray-850 flex items-center gap-3">
              <div className="w-9 h-9 bg-[#1D9E75]/10 text-[#1D9E75] border border-[#1D9E75]/20 rounded-full flex items-center justify-center font-black font-mono text-xs">
                C
              </div>
              <div>
                <p className="text-xs font-black text-white uppercase tracking-wider">Cherinet</p>
                <p className="text-[10px] font-mono text-[#1D9E75]">Trader · Addis Ababa, Ethiopia</p>
              </div>
            </div>
          </div>

          {/* Quote 2: Suleiman */}
          <div className="bg-[#0d1117] border border-gray-800 rounded-xl p-8 flex flex-col justify-between relative hover:border-gray-700 transition-colors">
            <div className="space-y-4">
              <div className="flex text-[#FFD700] gap-1">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-current" />)}
              </div>
              <p className="text-sm text-gray-300 font-sans italic leading-relaxed">
                "As an active indices trader, overtrading was my greatest enemy. The Consistency Guard literally locks me out of my workspace after taking my maximum allowed daily trades. This feature has saved me thousands of dollars."
              </p>
            </div>
            <div className="pt-6 mt-6 border-t border-gray-850 flex items-center gap-3">
              <div className="w-9 h-9 bg-pink-500/10 text-pink-400 border border-pink-500/20 rounded-full flex items-center justify-center font-black font-mono text-xs">
                S
              </div>
              <div>
                <p className="text-xs font-black text-white uppercase tracking-wider">Suleiman</p>
                <p className="text-[10px] font-mono text-pink-400">Escrow Partner · Lagos, Nigeria</p>
              </div>
            </div>
          </div>

          {/* Quote 3: Fred */}
          <div className="bg-[#0d1117] border border-gray-800 rounded-xl p-8 flex flex-col justify-between relative hover:border-gray-700 transition-colors">
            <div className="space-y-4">
              <div className="flex text-[#FFD700] gap-1">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-current" />)}
              </div>
              <p className="text-sm text-gray-300 font-sans italic leading-relaxed">
                "The 30-day backtest simulation grid is spectacular. Instead of waiting weeks to see if my strategy was profitable, I backtested my trading playbook for GBPJPY in one weekend. Pure speed, precision, and alignment."
              </p>
            </div>
            <div className="pt-6 mt-6 border-t border-gray-850 flex items-center gap-3">
              <div className="w-9 h-9 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-full flex items-center justify-center font-black font-mono text-xs">
                F
              </div>
              <div>
                <p className="text-xs font-black text-white uppercase tracking-wider">Fred</p>
                <p className="text-[10px] font-mono text-blue-400">Prop Trader · Accra, Ghana</p>
              </div>
            </div>
          </div>

        </div>
      </section>



      {/* ─── FOOTER CTA SECTION ─── */}
      <section className="px-4 py-16 md:py-24 max-w-7xl mx-auto border-b border-gray-900 text-center relative overflow-hidden">
        {/* Subtle decorative target circle */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full border border-gray-900 pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full border border-gray-900/40 pointer-events-none" />

        <div className="relative z-10 max-w-xl mx-auto space-y-8">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white uppercase tracking-tight leading-tight">
            Ready to build your trading edge?
          </h2>
          <p className="text-sm text-gray-400 font-sans leading-relaxed">
            Stop giving your capital to emotional mistakes, revenge scaling, and plan violations. Secure your consistency guard today and step into the trade cockpit.
          </p>
          <div className="pt-2">
            <button 
              onClick={onSignUp}
              className="px-10 py-5 bg-[#1D9E75] hover:bg-[#168260] active:scale-98 text-black text-sm font-black rounded uppercase tracking-widest transition-all cursor-pointer inline-flex items-center gap-2 shadow-lg shadow-[#1D9E75]/15"
              id="footer-action-btn"
            >
              Create Free Account
              <ArrowRight className="w-4 h-4 text-black stroke-[2.5]" />
            </button>
          </div>
          <p className="text-[11px] font-mono text-gray-500 uppercase">
            ⚡ ZERO CREDIT CARD REQUIRED · NO STRINGS ATTACHED
          </p>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="px-4 md:px-8 py-12 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-gray-500 font-sans">
        <div className="flex items-center gap-2.5">
          <BrandLogo className="w-7 h-7" />
          <span className="font-sans font-black text-sm tracking-tight text-white">OneC<span className="text-[#1D9E75]">Trades</span></span>
        </div>
        
        <p>© 2026 ONECTRADES. Handcrafted with discipline for retail traders.</p>

        <div className="flex gap-6">
          <button onClick={() => setActiveModal("risk")} className="hover:text-gray-300 transition-colors cursor-pointer">Risk Disclosure</button>
          <button onClick={() => setActiveModal("privacy")} className="hover:text-gray-300 transition-colors cursor-pointer">Privacy Policy</button>
        </div>
      </footer>

      {/* ─── MODALS ─── */}
      <AnimatePresence>
        {activeModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            {/* Backdrop close click */}
            <div className="absolute inset-0" onClick={() => setActiveModal(null)} />

            {/* Modal Card */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.98, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 10 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              className="relative w-full max-w-xl bg-[#0c1017] border border-[#06b6d4]/35 rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(6,182,212,0.15)] z-10 flex flex-col max-h-[85vh]"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800 bg-black/30">
                <div className="flex items-center gap-2">
                  <BrandLogo className="w-5 h-5" />
                  <h3 className="text-sm font-bold text-gray-100 uppercase tracking-wider font-sans">
                    {activeModal === "risk" ? "Risk Disclosure & Warnings" : "Secure Privacy Policy"}
                  </h3>
                </div>
                <button 
                  onClick={() => setActiveModal(null)}
                  className="p-1 hover:bg-gray-800 rounded transition-colors text-gray-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Scrollable Content */}
              <div className="p-6 overflow-y-auto space-y-4 text-xs leading-relaxed text-gray-300 font-sans custom-scrollbar">
                {activeModal === "risk" ? (
                  <>
                    <p className="font-semibold text-rose-400">
                      IMPORTANT NOTICE: Retail trading carries a very high level of capital risk.
                    </p>
                    <p>
                      OneCTrades is designed strictly as an educational backtesting simulation and professional trading psychology tracker application. All data, simulators, custom indicator calculations, and analytics presented within the suite are intended for historical analysis, performance measurement, and mock trading evaluation only.
                    </p>
                    <div className="border-l-2 border-[#1D9E75]/40 pl-3 py-1 bg-black/20 rounded">
                      <span className="block font-semibold text-gray-100 mb-1">Simulated Performance Metrics</span>
                      Historical simulation or backtested results do not represent actual live-market trades. Real-world trading outcomes involve external slippages, broker spreads, execution delays, and liquidity issues that cannot be fully replicated in backtesting engines.
                    </div>
                    <p>
                      Leveraged financial instruments such as Forex, CFDs, Commodities, and Cryptocurrencies are extremely volatile. Do not speculate with capital you cannot afford to lose. You are fully responsible for your own trading capital and execution decisions.
                    </p>
                    <p>
                      None of the tools, AI assistants (such as the Gemini Companion), or performance metrics generated by OneCTrades constitute financial advice. Use this cockpit to build discipline, track psychological patterns, and practice professional risk management.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-semibold text-[#1D9E75]">
                      YOUR PRIVACY IS ENCRYPTED & ESCROWED BY DEFAULT
                    </p>
                    <p>
                      At OneCTrades, we hold user security, system alignment, and trading data confidentiality to the absolute highest architectural standards.
                    </p>
                    <div className="border-l-2 border-[#06b6d4]/40 pl-3 py-1 bg-black/20 rounded">
                      <span className="block font-semibold text-gray-100 mb-1">What We Securely Store:</span>
                      <ul className="list-disc list-inside space-y-1 text-gray-400">
                        <li>Your personal psychological logs and discipline journals.</li>
                        <li>Backtest challenge grids and daily trading audit histories.</li>
                        <li>Configured calculator profiles and customized settings.</li>
                      </ul>
                    </div>
                    <p>
                      Your data is encapsulated within your private secure user environment. We do not sell, rent, or disclose any of your performance journals, stats, or logs to third-party institutions.
                    </p>
                    <p>
                      All database integrations are handled securely via isolated Cloud Firestore instances with multi-layer authorization guard rules, preventing unauthorized reading of other traders' historical profiles.
                    </p>
                    <p>
                      By utilizing this backtesting cockpit, you consent to the storage of your local preferences to preserve your workflow persistence across your devices.
                    </p>
                  </>
                )}
              </div>

              {/* Footer Button */}
              <div className="flex justify-end px-6 py-4 border-t border-gray-800 bg-black/20">
                <button
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-2 bg-gray-800 hover:bg-gray-700 transition-colors text-white font-semibold text-[11px] rounded uppercase tracking-wider cursor-pointer"
                >
                  Close Window
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
