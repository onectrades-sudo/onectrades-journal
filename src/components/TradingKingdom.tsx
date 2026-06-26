import React, { useState, useMemo } from 'react';
import { Target, ShieldAlert, Sparkles, Award, Flame, ShieldCheck, Heart, Trash2, Calendar, DollarSign, Filter, RefreshCw, ZoomIn, ZoomOut, ArrowLeft, ArrowRight, ArrowUp, ArrowDown } from 'lucide-react';
import { CyberCityScene } from './CyberCityScene';

interface Trade {
  id?: string;
  date: string;
  day: string;
  pair: string;
  result: string; // "win" | "loss" | "breakeven"
  risk: number | string;
  rr: number | string;
  strategy?: string;
  tf?: string;
  psych?: string;
  mistake?: string; // "None" | "FOMO" | "Over-trading", etc.
  notes?: string;
  link?: string;
}

interface TradingKingdomProps {
  trades: Trade[];
  lang: string;
}

// 2D UI small thumbnail badges for cards/legends
const renderBuilding2D = (type: 'citadel' | 'barracks' | 'burning', size: 'sm' | 'md' = 'md') => {
  const isSm = size === 'sm';
  const containerClass = isSm ? 'w-8 h-8' : 'w-12 h-12';

  if (type === 'citadel') {
    return (
      <div className={`relative ${containerClass} flex items-end justify-center`}>
        <div className="absolute bottom-0 w-[90%] h-1 bg-emerald-500/20 rounded-full blur-[1px]" />
        <div className="relative w-4.5 h-4/5 bg-gradient-to-t from-emerald-600 to-emerald-400 rounded-t shadow border border-emerald-300/30 flex flex-col justify-between p-[1px]">
          <div className="w-[3px] h-[3px] bg-yellow-300 rounded-full mx-auto" />
          <div className="w-full h-1 bg-emerald-300 rounded-t-sm" />
        </div>
      </div>
    );
  } else if (type === 'barracks') {
    return (
      <div className={`relative ${containerClass} flex items-end justify-center`}>
        <div className="absolute bottom-0 w-[90%] h-1 bg-cyan-500/20 rounded-full blur-[1px]" />
        <div className="relative w-5 h-2/3 bg-gradient-to-t from-cyan-850 to-cyan-500 rounded-t border border-cyan-400/40 flex flex-col justify-end items-center p-[1px]">
          <div className="w-full h-0.5 bg-cyan-400 mb-0.5" />
        </div>
      </div>
    );
  } else {
    return (
      <div className={`relative ${containerClass} flex items-end justify-center overflow-visible`}>
         <div className="absolute bottom-0 w-11/12 h-1 bg-rose-500/20 rounded-full blur-[1px]" />
         <div className="relative w-4 h-2/3 bg-gray-950 rounded border border-rose-500 flex flex-col justify-center items-center">
           <Flame className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
         </div>
      </div>
    );
  }
};

export const TradingKingdom: React.FC<TradingKingdomProps> = ({ trades, lang }) => {
  const [selectedTile, setSelectedTile] = useState<any | null>(null);
  const [filterType, setFilterType] = useState<'all' | 'citadel' | 'barracks' | 'burning'>('all');
  const [hoveredBuildingId, setHoveredBuildingId] = useState<string | null>(null);

  // Isometric interactive view camera offsets
  const [scale, setScale] = useState<number>(0.95);
  const [xOffset, setXOffset] = useState<number>(0);
  const [yOffset, setYOffset] = useState<number>(0);
  const [resetKey, setResetKey] = useState<number>(0);

  // Restore defaults
  const resetCamera = () => {
    setScale(0.95);
    setXOffset(0);
    setYOffset(0);
    setResetKey(prev => prev + 1);
  };

  // Multi-language dictionary
  const t = (key: string): string => {
    const dict: Record<string, Record<'en' | 'am', string>> = {
      title: { en: "⚡ CYBERPUNK TRADING KINGDOM: CIVIL SYSTEM", am: "⚡ የትሬዲንግ መንግሥት፡ የዲሲፕሊን ሲቪክ ከተማ" },
      subtitle: { en: "Each disciplined trade structures an isometric 3D fortress. Revenge/emotional errors damage the sectors with open flames.", am: "እያንዳንዱ በስርዓት የተደረገ ትሬድ ባለ 3D ታወር ህንፃ ይገነባል፤ የስሜት ወይንም የበቀል ትሬድ ደግሞ ከተማዋን ያቃጥላል።" },
      integrityIndex: { en: "FORTRESS INTEGRITY INDEX", am: "የከተማዋ ጤንነት እና ደኅንነት መጠን" },
      activeAllies: { en: "Holographic Grids", am: "ያሉ ዞኖች" },
      statsWins: { en: "Disciplined Citadels", am: "የዲሲፕሊን ወርቃማ ህንፃዎች" },
      statsLosses: { en: "Controlled Barracks", am: "የዲሲፕሊን የጥበቃ ምሽጎች" },
      statsFires: { en: "Revenge Fire Zones", am: "በስሜት የፈረሱ ወይም የተቃጠሉ ክፍሎች" },
      emptyKingdom: { en: "Your Kingdom is offline. Log a backtest or live trade to build your isometric fortress!", am: "ግዛትዎ ባዶ ነው። ግንባታ ለመጀመር እባክዎ መጀመሪያ ትሬድ ይመዝግቡ!" },
      inspectTitle: { en: "📡 INSPECT DIGITAL STRUCTURE", am: "📡 የዞን ቁጥጥር እና ዝርዝር መረጃ" },
      inspectPrompt: { en: "Tap or hover on any cyber-3D structure inside the isometric grid viewport to scan real-time system diagnostics.", am: "የዞኑን የጤንነት ደረጃ እና የትሬዲንግ ማስታወሻ ለማየት በባለ 3D ቪуፖርት ላይ ያለውን ማናቸውንም ህንፃ ይንኩ።" },
      close: { en: "DISMISS DISPATCH", am: "ኢንስፔክተሩን ዝጋ" },
      citadelText: { en: "🛡️ Citadel active. Constructed via high-discipline strategy execution. Laser perimeter integrity secured.", am: "🛡️ በጥብቅ ዲሲፕሊን የተገነባ የከተማዋ ታላቅ ወርቃማ ምሽግ።" },
      barracksText: { en: "🛡️ Guard Barrack established. Fully controlled risk exit. accepted market rules and preserved resources.", am: "🛡️ ጀግናው የኪሳራ ወሰኑን አክብሮ የወጣበት የተከበረ የጥበቃ ምሽግ።" },
      burningText: { en: "🔥 Severe Damage Spot. Revenge trading or emotional impulse detected. Sector structure compromised.", am: "🔥 የከተማዋ የተቃጠለ ፈራሽ። በቀል ትሬዲንግ ወይም ህግ መጣስ ያወደመው የከተማው ክፍል!" }
    };
    return dict[key]?.[lang] || dict[key]?.['en'] || key;
  };

  // calculate metrics
  const kingdomStats = useMemo(() => {
    if (trades.length === 0) {
      return {
        healthIndex: 100,
        disciplinedCount: 0,
        undisciplinedCount: 0,
        citadels: 0,
        barracks: 0,
        ruins: 0,
        dominantState: 'SYSTEM SECURED / 🌅 ሰላማዊ አድማስ',
        dominantColor: 'text-emerald-400',
        dominantBorder: 'border-emerald-500/30'
      };
    }

    let citadels = 0;
    let barracks = 0;
    let ruins = 0;

    trades.forEach(t => {
      const isWin = t.result === 'win';
      const isDisciplined = !t.mistake || t.mistake === 'None' || t.mistake.toLowerCase() === 'none';

      if (isDisciplined) {
        if (isWin) citadels++;
        else barracks++;
      } else {
        ruins++;
      }
    });

    const total = trades.length;
    const healthIndex = Math.round(((citadels + barracks) / total) * 100);

    let dominantState = 'SECTOR SECURED';
    let dominantColor = 'text-emerald-400';
    let dominantBorder = 'border-emerald-500/30';

    if (healthIndex >= 90) {
      dominantState = '⚔️ EVERLASTING EMPIRE / ወርቃማው ታላቅ ከተማ';
      dominantColor = 'text-cyan-400';
      dominantBorder = 'border-cyan-500/30 shadow-cyan-950/20';
    } else if (healthIndex >= 75) {
      dominantState = '🛡️ FORTIFIED OUTPOST / ጤናማ ግዛት';
      dominantColor = 'text-emerald-400';
      dominantBorder = 'border-emerald-500/30';
    } else if (healthIndex >= 50) {
      dominantState = '⚠️ CONTAMINATED ZONES / ለአደጋ የተጋለጠ ድንበር';
      dominantColor = 'text-amber-400';
      dominantBorder = 'border-amber-500/30';
    } else {
      dominantState = '🔥 METROPOLIS CRITICAL / ከተማዋን አድኑ!';
      dominantColor = 'text-rose-500 animate-pulse';
      dominantBorder = 'border-rose-500/30 shadow-lg';
    }

    return {
      healthIndex,
      disciplinedCount: citadels + barracks,
      undisciplinedCount: ruins,
      citadels,
      barracks,
      ruins,
      dominantState,
      dominantColor,
      dominantBorder
    };
  }, [trades]);

  // map trades into structured cyberpunk cells
  const mappedTiles = useMemo(() => {
    return trades.map((t, idx) => {
      const isWin = t.result === 'win';
      const isDisciplined = !t.mistake || t.mistake === 'None' || t.mistake.toLowerCase() === 'none';

      let type: 'citadel' | 'barracks' | 'burning' = 'citadel';
      let titleEn = 'Discipline Citadel';
      let titleAm = 'ዲሲፕሊን ምሽግ';

      if (isDisciplined) {
        if (isWin) {
          type = 'citadel';
          titleEn = `Citadel (${t.pair})`;
          titleAm = `ንቁ ግንብ (${t.pair})`;
        } else {
          type = 'barracks';
          titleEn = `Barracks (${t.pair})`;
          titleAm = `የመከላከያ ግንብ (${t.pair})`;
        }
      } else {
        type = 'burning';
        titleEn = `Ruin (${t.pair})`;
        titleAm = `ነበልባል ዞን (${t.pair})`;
      }

      return {
        ...t,
        originalIndex: idx,
        type,
        titleEn,
        titleAm
      };
    });
  }, [trades]);

  // filtered cells
  const filteredTiles = useMemo(() => {
    if (filterType === 'all') return mappedTiles;
    return mappedTiles.filter(tile => tile.type === filterType);
  }, [mappedTiles, filterType]);

  // Grid coordinates mapping
  const columns = Math.max(3, Math.ceil(Math.sqrt(filteredTiles.length || 1)));
  const cellWidth = 96; // px
  const cellHeight = 96; // px
  const cellGap = 20; // px

  // hovered tile
  const hoveredBuilding = useMemo(() => {
    if (!hoveredBuildingId) return null;
    return filteredTiles.find(t => `bld_${t.originalIndex}` === hoveredBuildingId) || null;
  }, [filteredTiles, hoveredBuildingId]);

  return (
    <div className="bg-gray-950 border border-purple-950/40 rounded-3xl p-6 relative overflow-hidden space-y-6 shadow-2xl">
      {/* Self-contained responsive CSS-3D keyframe animations block to preserve strict build constraints */}
      <style>{`
        @keyframes floatUpEmbers {
          0% { transform: translateY(0) translateZ(10px) scale(0.6); opacity: 0; }
          20% { opacity: 0.9; }
          80% { opacity: 0.5; }
          100% { transform: translateY(-70px) translateZ(40px) scale(1.4); opacity: 0; }
        }
        @keyframes neonGlowCitadel {
          0%, 100% { filter: drop-shadow(0 0 4px rgba(16,185,129,0.5)); }
          50% { filter: drop-shadow(0 0 16px rgba(16,185,129,0.95)); }
        }
        @keyframes radarSweep {
          0% { transform: rotateZ(0deg); }
          100% { transform: rotateZ(360deg); }
        }
        @keyframes neonPulseRuin {
          0%, 100% { filter: drop-shadow(0 0 6px #ef4444); }
          50% { filter: drop-shadow(0 0 18px #f97316); }
        }
        @keyframes neonFlickerHolo {
          0%, 19.999%, 22%, 62.999%, 64%, 64.999%, 70%, 100% { opacity: 0.99; filter: drop-shadow(0 0 8px #f43f5e); }
          20%, 21.999%, 63%, 63.999%, 65%, 69.999% { opacity: 0.3; filter: drop-shadow(0 0 2px #be123c); }
        }
      `}</style>

      {/* Cyber gradient ambient atmosphere */}
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[350px] h-[350px] bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header section with telemetry information */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 pb-5 border-b border-purple-950/40">
        <div className="flex items-center gap-3.5">
          <span className="p-3 bg-gradient-to-br from-pink-500/20 to-purple-500/15 text-pink-500 rounded-2xl border border-pink-500/30 shadow-[0_0_15px_rgba(236,72,153,0.15)] animate-pulse">
            <Award className="w-6 h-6 text-pink-400" />
          </span>
          <div>
            <h3 className="text-base font-black text-white tracking-widest uppercase font-mono flex items-center lg:gap-3 flex-wrap">
              <span>{t('title')}</span>
              <span className="text-[10px] bg-pink-500/10 text-pink-400 border border-pink-500/20 px-2 py-0.5 rounded font-black tracking-wider">SECURE GRID v1.0.4</span>
            </h3>
            <p className="text-[11px] text-gray-400 font-semibold mt-1 max-w-2xl leading-relaxed">
              {t('subtitle')}
            </p>
          </div>
        </div>
        
        {/* Status System Shield */}
        <div className={`p-3.5 px-4 rounded-2xl border ${kingdomStats.dominantBorder} bg-gray-950/80 backdrop-blur-md flex items-center gap-4 shadow-xl`}>
          <div className="text-right">
            <span className="text-[9px] uppercase font-bold text-gray-500 block tracking-widest font-mono">EMPIRE GRID STATUS</span>
            <span className={`text-[11px] font-black uppercase font-mono tracking-wider ${kingdomStats.dominantColor}`}>
              {kingdomStats.dominantState}
            </span>
          </div>
          <div className="w-[1px] h-8 bg-purple-950/50" />
          <div>
            <span className="text-[9px] uppercase font-bold text-gray-500 block tracking-widest font-mono">INTEGRITY KPI</span>
            <span className={`text-base font-black font-mono tracking-wider ${kingdomStats.dominantColor}`}>
              {kingdomStats.healthIndex}%
            </span>
          </div>
        </div>
      </div>

      {/* Isometric Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Health gauges */}
        <div className="bg-gray-950 border border-purple-950/30 p-4 rounded-2xl flex items-center justify-between shadow-lg">
          <div className="space-y-1">
            <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest font-mono">{t('integrityIndex')}</span>
            <p className="text-xl font-black font-mono text-purple-300">{kingdomStats.healthIndex}%</p>
          </div>
          <div className="relative w-12 h-12 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <path className="text-gray-900" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
              <path className={kingdomStats.healthIndex >= 75 ? 'text-emerald-400' : kingdomStats.healthIndex >= 50 ? 'text-amber-400' : 'text-rose-500'} strokeDasharray={`${kingdomStats.healthIndex}, 100`} strokeWidth="3.5" strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
            </svg>
            <span className="absolute text-[10px]">🏢</span>
          </div>
        </div>

        {/* Citadels */}
        <div className="bg-gray-950 border border-purple-950/30 p-4 rounded-2xl flex items-center justify-between shadow-lg">
          <div>
            <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest font-mono">{t('statsWins')}</span>
            <div className="text-xl font-black font-mono text-emerald-400 mt-1 flex items-center gap-2">
              {renderBuilding2D('citadel', 'sm')}
              <span>{kingdomStats.citadels}</span>
            </div>
          </div>
          <span className="text-2xl">🏛️</span>
        </div>

        {/* Barracks */}
        <div className="bg-gray-950 border border-purple-950/30 p-4 rounded-2xl flex items-center justify-between shadow-lg">
          <div>
            <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest font-mono">{t('statsLosses')}</span>
            <div className="text-xl font-black font-mono text-cyan-400 mt-1 flex items-center gap-2">
              {renderBuilding2D('barracks', 'sm')}
              <span>{kingdomStats.barracks}</span>
            </div>
          </div>
          <span className="text-2xl">🛡️</span>
        </div>

        {/* Flames */}
        <div className="bg-gray-950 border border-purple-950/30 p-4 rounded-2xl flex items-center justify-between shadow-lg">
          <div>
            <span className="text-[9px] font-black text-rose-500 uppercase tracking-widest font-mono">{t('statsFires')}</span>
            <div className="text-xl font-black font-mono text-rose-500 mt-1 flex items-center gap-2">
              {renderBuilding2D('burning', 'sm')}
              <span>{kingdomStats.ruins}</span>
            </div>
          </div>
          <span className="text-2xl">🔥</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Isometric CSS-3D Canvas Viewport */}
        <div className="lg:col-span-2 bg-gray-950 p-5 rounded-2xl border border-purple-950/40 space-y-4 shadow-xl">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <span className="text-[10px] uppercase font-black tracking-wider text-gray-400 font-mono flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-pink-500 border border-pink-400 animate-ping" />
              CYBERNETIC ISOMETRIC GRID ({filteredTiles.length} Slices ACTIVE)
            </span>

            {/* Filter selectors */}
            <div className="flex gap-1 bg-gray-900/60 p-1 rounded-xl border border-purple-950/30 z-10">
              {[
                { type: 'all', label: 'All Slices' },
                { type: 'citadel', label: 'Citadels 🏛️' },
                { type: 'barracks', label: 'Barracks 🛡️' },
                { type: 'burning', label: 'Broken 🔥' }
              ].map(f => (
                <button
                  key={f.type}
                  onClick={() => setFilterType(f.type as any)}
                  className={`px-3 py-1 text-[9px] font-black uppercase rounded-lg transition-all cursor-pointer ${
                    filterType === f.type 
                      ? 'bg-pink-600 text-white shadow-lg shadow-pink-900/30' 
                      : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive 3D Cyber Grid Viewport */}
          <div className="relative h-[510px] w-full rounded-2xl overflow-hidden border border-purple-950/30">
            {/* View camera controllers (panning/zooming overlay) */}
            <div className="absolute top-4 left-4 flex gap-1.5 p-1.5 bg-gray-950/90 rounded-xl border border-purple-900/40 shadow-2xl backdrop-blur-md z-30 transition-all">
              <button 
                onClick={() => setScale(prev => Math.min(prev + 0.1, 2.0))}
                className="p-1 px-1.5 rounded bg-gray-950 hover:bg-purple-900/50 hover:text-cyan-400 transition text-gray-400 text-xs font-bold cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button 
                onClick={() => setScale(prev => Math.max(prev - 0.1, 0.4))}
                className="p-1 px-1.5 rounded bg-gray-950 hover:bg-purple-900/50 hover:text-cyan-400 transition text-gray-400 text-xs font-bold cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button 
                onClick={resetCamera}
                className="p-1 px-1.5 rounded bg-gray-950 hover:bg-purple-900/50 hover:text-cyan-400 transition text-gray-400 text-xs font-bold cursor-pointer"
                title="Reset View"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Pan Controller Directional Grid Overlay on Top Right */}
            <div className="absolute top-4 right-4 grid grid-cols-3 gap-1 p-1.5 bg-gray-950/90 rounded-xl border border-purple-900/40 shadow-2xl backdrop-blur-md w-[85px] z-30 transition-all">
              <div />
              <button onClick={() => setYOffset(prev => prev - 15)} className="p-1 bg-gray-950 rounded hover:bg-pink-900/40 flex justify-center text-gray-300 transition cursor-pointer"><ArrowUp className="w-3 h-3" /></button>
              <div />
              <button onClick={() => setXOffset(prev => prev - 15)} className="p-1 bg-gray-950 rounded hover:bg-pink-900/40 flex justify-center text-gray-300 transition cursor-pointer"><ArrowLeft className="w-3 h-3" /></button>
              <button onClick={resetCamera} className="p-1 bg-gray-950 rounded hover:bg-pink-900/40 text-[8px] font-bold text-pink-400 cursor-pointer">C</button>
              <button onClick={() => setXOffset(prev => prev + 15)} className="p-1 bg-gray-950 rounded hover:bg-pink-900/40 flex justify-center text-gray-300 transition cursor-pointer"><ArrowRight className="w-3 h-3" /></button>
              <div />
              <button onClick={() => setYOffset(prev => prev + 15)} className="p-1 bg-gray-950 rounded hover:bg-pink-900/40 flex justify-center text-gray-300 transition cursor-pointer"><ArrowDown className="w-3 h-3" /></button>
              <div />
            </div>

            {/* Our rich, high density 3D React Three Fiber scene */}
            <CyberCityScene
              filteredTiles={filteredTiles}
              selectedTile={selectedTile}
              setSelectedTile={setSelectedTile}
              hoveredBuildingId={hoveredBuildingId}
              setHoveredBuildingId={setHoveredBuildingId}
              scale={scale}
              xOffset={xOffset}
              yOffset={yOffset}
              resetKey={resetKey}
              t={t}
            />
          </div>

          {/* Grid view key metadata */}
          <div className="pt-3 border-t border-purple-950/40 flex flex-wrap gap-4 justify-between items-center text-[10px] font-mono text-gray-500">
            <div className="flex gap-4 flex-wrap items-center">
              <span className="flex items-center gap-1.5">
                {renderBuilding2D('citadel', 'sm')}
                <span>Citadel (Discipline Win)</span>
              </span>
              <span className="flex items-center gap-1.5">
                {renderBuilding2D('barracks', 'sm')}
                <span>Barracks (Disciplined Loss)</span>
              </span>
              <span className="flex items-center gap-1.5">
                {renderBuilding2D('burning', 'sm')}
                <span>Ruin (Emotional Leak)</span>
              </span>
            </div>
            <span>Inspect grid cells by clicking in map</span>
          </div>
        </div>

        {/* Diagnostic dispatch control console panel */}
        <div className="bg-gray-950 p-5 rounded-2xl border border-purple-950/40 flex flex-col justify-between relative overflow-hidden shadow-xl">
          {selectedTile ? (
            <div className="space-y-4">
              <div className="flex justify-between items-center border-b border-purple-950/40 pb-3">
                <span className="text-[10px] font-black uppercase text-pink-500 tracking-widest font-mono">
                  {t('inspectTitle')}
                </span>
                <button 
                  onClick={() => setSelectedTile(null)} 
                  className="text-[9px] text-gray-500 hover:text-pink-400 font-extrabold uppercase tracking-wide cursor-pointer font-mono"
                >
                  {t('close')}
                </button>
              </div>

              <div className="bg-gray-900 border border-purple-950/30 rounded-xl p-3 px-4 relative overflow-hidden shadow-inner">
                <div className="flex items-center gap-3.5">
                  <span className="shrink-0">
                    {renderBuilding2D(
                      (!selectedTile.mistake || selectedTile.mistake === 'None' || selectedTile.mistake.toLowerCase() === 'none')
                        ? (selectedTile.result === 'win' ? 'citadel' : 'barracks')
                        : 'burning',
                      'md'
                    )}
                  </span>
                  <div>
                    <h4 className="font-mono text-xs font-black text-white">
                      SYS_SEC_0{selectedTile.date.replace(/-/g, '').slice(-3)}
                    </h4>
                    <span className={`text-[10px] font-mono font-black ${selectedTile.result === 'win' ? 'text-emerald-400' : 'text-rose-500'}`}>
                      {selectedTile.pair.toUpperCase()} • {selectedTile.result.toUpperCase()} ({selectedTile.rr}R)
                    </span>
                  </div>
                </div>
              </div>

              {/* Behavior diagnostic cards */}
              <div className="space-y-3 mt-2 text-xs">
                <div className="bg-gray-900/40 p-3 rounded-lg border border-purple-950/30">
                  <span className="text-[8px] font-mono font-bold text-pink-400 block uppercase tracking-widest mb-1.5">Diagnostic Profile</span>
                  <p className="text-gray-300 leading-relaxed font-sans font-semibold">
                    {(!selectedTile.mistake || selectedTile.mistake === 'None' || selectedTile.mistake.toLowerCase() === 'none') 
                      ? (selectedTile.result === 'win' ? t('citadelText') : t('barracksText')) 
                      : t('burningText')}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-gray-900/20 p-2.5 rounded-lg border border-purple-950/30">
                    <span className="text-[8px] font-mono font-bold text-gray-500 block uppercase tracking-widest">Mindset Flag</span>
                    <span className="font-extrabold font-mono text-[11px] text-white">
                      {selectedTile.psych || 'System Clear'}
                    </span>
                  </div>
                  <div className="bg-gray-900/20 p-2.5 rounded-lg border border-purple-950/30">
                    <span className="text-[8px] font-mono font-bold text-gray-500 block uppercase tracking-widest font-mono">Error Type</span>
                    <span className={`font-extrabold font-mono text-[11px] ${(!selectedTile.mistake || selectedTile.mistake === 'None' || selectedTile.mistake.toLowerCase() === 'none') ? 'text-emerald-400' : 'text-rose-500 animate-pulse'}`}>
                      {selectedTile.mistake || '0x00 CLEAN'}
                    </span>
                  </div>
                </div>

                {selectedTile.notes && (
                  <div className="bg-gray-900/10 p-3 rounded-lg border border-purple-950/10 max-h-24 overflow-y-auto">
                    <span className="text-[8px] font-mono font-bold text-gray-500 block uppercase tracking-widest mb-1">Flight Logger notes</span>
                    <p className="text-gray-400 italic">"{selectedTile.notes}"</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col justify-center items-center text-center p-5 space-y-4 min-h-[320px]">
              <span className="text-5xl animate-pulse filter drop-shadow-[0_0_15px_rgba(168,85,247,0.4)]">📡</span>
              <div>
                <h4 className="text-xs font-black text-white uppercase tracking-widest font-mono text-purple-400">{t('inspectTitle')}</h4>
                <p className="text-[11px] text-gray-400 font-semibold max-w-xs mt-2 leading-relaxed">
                  {t('inspectPrompt')}
                </p>
              </div>
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-purple-950/40 flex items-center gap-2 text-[8px] font-bold text-gray-500 uppercase tracking-widest bg-pink-500/5 p-2 px-3 rounded-lg border border-pink-500/10">
            <span className="w-1.5 h-1.5 rounded-full bg-pink-400 animate-ping" />
            Holograms synchronized with local database state.
          </div>
        </div>
      </div>
    </div>
  );
};
