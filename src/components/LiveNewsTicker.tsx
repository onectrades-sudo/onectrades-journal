import React, { useState, useEffect, useCallback, useRef } from 'react';
import { RefreshCw, Radio, Sparkles, AlertCircle } from 'lucide-react';

interface NewsItem {
  id: string;
  source: string; // This will hold the Country/Currency symbol (e.g., USD, EUR)
  title: string;  // This will hold the event title with details (Forecast/Previous)
  timeUTC: string;
  impact?: string;
}

interface LiveNewsTickerProps {
  lang?: string;
}

const FOREX_FACTORY_FALLBACKS = [
  { id: 'ff-f1', source: 'USD', title: 'Core Retail Sales m/m | Forecast: -0.1% | Prev: 0.2%' },
  { id: 'ff-f2', source: 'EUR', title: 'Main Refinancing Rate | Forecast: 4.25% | Prev: 4.50%' },
  { id: 'ff-f3', source: 'GBP', title: 'CPI y/y | Forecast: 2.0% | Prev: 2.3%' },
  { id: 'ff-f4', source: 'USD', title: 'Unemployment Claims | Forecast: 220K | Prev: 225K' },
  { id: 'ff-f5', source: 'AUD', title: 'Employment Change | Forecast: 30.0K | Prev: -10.0K' },
  { id: 'ff-f6', source: 'CAD', title: 'BOC Rate Statement | Forecast: 4.75% | Prev: 5.00%' },
  { id: 'ff-f7', source: 'USD', title: 'Fed Funds Rate & FOMC Press Conference | Forecast: 5.50% | Prev: 5.50%' }
];

const INVEZZ_RSS_FALLBACKS = [
  { id: 'inv-f1', source: 'USD', title: 'US Dollar holds gains as treasury yields tick higher following jobless claims' },
  { id: 'inv-f2', source: 'EUR', title: 'Euro under pressure following ECB policy member statements on inflation path' },
  { id: 'inv-f3', source: 'GBP', title: 'GBP/USD retreats from key daily resistance level ahead of retail activity sales' },
  { id: 'inv-f4', source: 'XAU', title: 'Gold prices consolidate near record highs as institutional demand surges' },
  { id: 'inv-f5', source: 'JPY', title: 'Yen stabilizes after BOJ intervention murmurs circulate among Tokyo desk heads' },
  { id: 'inv-f6', source: 'BTC', title: 'Bitcoin stabilizes above critical moving average support level amid spot inflows' },
  { id: 'inv-f7', source: 'AUD', title: 'Australian Dollar posts minor bounce as commodities demand limits downside' }
];

export const LiveNewsTicker: React.FC<LiveNewsTickerProps> = ({ lang = 'en' }) => {
  const [feedType, setFeedType] = useState<'invezz' | 'forexfactory'>(() => {
    return (localStorage.getItem('oct-news-feed-type') as any) || 'invezz';
  });
  const [news, setNews] = useState<NewsItem[]>([]);
  const [isUpdating, setIsUpdating] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [usingFallback, setUsingFallback] = useState(false);
  const updateTimer = useRef<any>(null);

  const fetchLiveNews = useCallback(async (forcedType?: 'invezz' | 'forexfactory') => {
    setIsUpdating(true);
    const targetType = forcedType || feedType;
    let success = false;

    if (targetType === 'invezz') {
      const rssUrls = [
        'https://api.allorigins.win/raw?url=https://invezz.com/category/forex/feed/',
        'https://api.allorigins.win/raw?url=https://invezz.com/feed/',
        'https://corsproxy.io/?url=https://invezz.com/category/forex/feed/'
      ];

      for (const url of rssUrls) {
        try {
          const response = await fetch(url);
          if (!response.ok) continue;
          const xmlText = await response.text();
          
          const parser = new DOMParser();
          const xmlDoc = parser.parseFromString(xmlText, "text/xml");
          const items = xmlDoc.getElementsByTagName("item");
          
          if (items && items.length > 0) {
            const parsed: NewsItem[] = [];
            for (let i = 0; i < Math.min(items.length, 12); i++) {
              const item = items[i];
              const title = item.getElementsByTagName("title")[0]?.textContent || '';
              const pubDate = item.getElementsByTagName("pubDate")[0]?.textContent || '';
              
              let timeString = 'LIVE';
              try {
                if (pubDate) {
                  const d = new Date(pubDate);
                  timeString = d.toUTCString().slice(17, 22);
                }
              } catch (e) {}

              let source = 'GLOBAL';
              const upperTitle = title.toUpperCase();
              if (upperTitle.includes('USD') || upperTitle.includes('DOLLAR') || upperTitle.includes('FED')) source = 'USD';
              else if (upperTitle.includes('EUR') || upperTitle.includes('ECB') || upperTitle.includes('EURO')) source = 'EUR';
              else if (upperTitle.includes('GBP') || upperTitle.includes('POUND') || upperTitle.includes('BOE')) source = 'GBP';
              else if (upperTitle.includes('JPY') || upperTitle.includes('YEN') || upperTitle.includes('BOJ')) source = 'JPY';
              else if (upperTitle.includes('AUD') || upperTitle.includes('RBA')) source = 'AUD';
              else if (upperTitle.includes('CAD') || upperTitle.includes('BOC')) source = 'CAD';
              else if (upperTitle.includes('XAU') || upperTitle.includes('GOLD')) source = 'XAU';
              else if (upperTitle.includes('BTC') || upperTitle.includes('CRYPTO')) source = 'BTC';

              parsed.push({
                id: `rss-${i}-${Date.now()}`,
                source: source,
                title: title.trim(),
                timeUTC: timeString,
                impact: 'High'
              });
            }
            setNews(parsed);
            setUsingFallback(false);
            success = true;
            break;
          }
        } catch (err) {
          console.log(`Invezz RSS query bypassed or failed: ${url}`);
        }
      }

      if (!success) {
        const fallbacks: NewsItem[] = INVEZZ_RSS_FALLBACKS.map((f, i) => ({
          id: `invezz-fallback-${i}-${Date.now()}`,
          source: f.source,
          title: f.title,
          timeUTC: new Date().toUTCString().slice(17, 22),
          impact: 'High'
        }));
        setNews(fallbacks);
        setUsingFallback(true);
      }
    } else {
      const ffUrls = [
        'https://nfs.forexfactory1.com/public/api/media/key.json',
        'https://api.allorigins.win/raw?url=https://nfs.forexfactory1.com/public/api/media/key.json',
        'https://api.allorigins.win/raw?url=https://srv.forexfactory.com/ff_calendar_thisweek.json'
      ];

      for (const url of ffUrls) {
        try {
          const response = await fetch(url);
          if (!response.ok) continue;
          
          const data = await response.json();
          if (data && Array.isArray(data) && data.length > 0) {
            const highImpactEvents = data.filter((item: any) => {
              if (!item || typeof item !== 'object') return false;
              const impactStr = String(item.impact || '').toLowerCase();
              return impactStr === 'high' || impactStr === 'red';
            });

            if (highImpactEvents.length > 0) {
              const transformed: NewsItem[] = highImpactEvents.map((item: any, index: number) => {
                const eventDate = item.date ? new Date(item.date) : new Date();
                const timeString = eventDate.toUTCString().slice(17, 22);
                
                const details = [];
                if (item.forecast) details.push(`Forecast: ${item.forecast}`);
                if (item.previous) details.push(`Prev: ${item.previous}`);
                const detailSuffix = details.length > 0 ? ` | ${details.join(' | ')}` : '';

                return {
                  id: `ff-${index}-${eventDate.getTime()}`,
                  source: String(item.country || item.currency || 'USD').toUpperCase(),
                  title: `${item.title || item.event || 'High-Impact Forex Event'}${detailSuffix}`,
                  timeUTC: timeString,
                  impact: 'High'
                };
              });

              setNews(transformed);
              setUsingFallback(false);
              success = true;
              break;
            }
          }
        } catch (err) {
          console.log(`Forex Factory query bypassed for: ${url}`);
        }
      }

      if (!success) {
        const fallbacks: NewsItem[] = FOREX_FACTORY_FALLBACKS.map((f, i) => ({
          id: `ff-fallback-${i}-${Date.now()}`,
          source: f.source,
          title: f.title,
          timeUTC: new Date().toUTCString().slice(17, 22),
          impact: 'High'
        }));
        setNews(fallbacks);
        setUsingFallback(true);
      }
    }

    setIsUpdating(false);
    const now = new Date();
    setLastUpdated(now.toTimeString().slice(0, 5));
  }, [feedType]);

  const handleToggleFeed = () => {
    const nextType = feedType === 'invezz' ? 'forexfactory' : 'invezz';
    setFeedType(nextType);
    localStorage.setItem('oct-news-feed-type', nextType);
    fetchLiveNews(nextType);
  };

  useEffect(() => {
    fetchLiveNews();
    
    updateTimer.current = setInterval(() => {
      fetchLiveNews();
    }, 300000); // 5 minutes refresh

    return () => {
      if (updateTimer.current) {
        clearInterval(updateTimer.current);
      }
    };
  }, [fetchLiveNews]);

  return (
    <div id="high-impact-news-banner" className="relative bg-[#0d0404] border-b border-red-950/60 text-white h-9 text-[10.5px] flex items-center z-50 overflow-hidden select-none">
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes ticker-slide-custom {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        .animate-ticker-live {
          display: inline-flex;
          white-space: nowrap;
          animation: ticker-slide-custom 75s linear infinite;
        }
        .animate-ticker-live:hover {
          animation-play-state: paused;
        }
      `}} />
      
      {/* 1. Left Badge Indicator & Toggle Switch */}
      <div className="absolute left-0 top-0 bottom-0 px-3 bg-[#110505] border-r border-[#260a0a] flex items-center gap-2.5 z-10 shadow-[4px_0_8px_rgba(0,0,0,0.6)]">
        <span className="relative flex h-2 w-2 shrink-0">
          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${usingFallback ? 'bg-amber-400' : 'bg-red-500'}`}></span>
          <span className={`relative inline-flex rounded-full h-2 w-2 ${usingFallback ? 'bg-amber-500' : 'bg-red-500'}`}></span>
        </span>
        
        <button 
          onClick={handleToggleFeed}
          className="flex items-center gap-1.5 px-2 py-1 rounded bg-black/40 hover:bg-black/85 border border-[#441111] text-[9.5px] font-black uppercase text-[#fa00ff] cursor-pointer transition-all hover:scale-102"
          title={lang === 'am' ? "የዜና ምንጭ ለመቀየር እዚህ ይጫኑ" : "Click to switch News Source Feed"}
        >
          <span>{feedType === 'invezz' ? 'INVEZZ RSS 📡' : 'FF CALENDAR 📅'}</span>
          <span className="text-[7.5px] px-1 py-0.2 rounded bg-red-950/80 text-red-400 border border-red-900/40 font-mono font-bold leading-none">
            {usingFallback ? (lang === 'am' ? 'ባክአፕ' : 'BCK') : (lang === 'am' ? 'ቀጥታ' : 'LIVE')}
          </span>
        </button>
      </div>

      {/* 2. Seamless Scrolling Content */}
      <div className="flex-1 overflow-hidden h-full flex items-center pl-[170px] pr-[145px] relative">
        {news.length > 0 ? (
          <div className="animate-ticker-live py-1 flex items-center gap-12 font-mono text-[#FFD700] text-[10px] sm:text-[10.5px] font-semibold">
            {/* Set 1 */}
            <div className="flex items-center gap-12 shrink-0">
              {news.map((item) => (
                <span key={`group1-${item.id}`} className="flex items-center gap-1.5 shrink-0">
                  <span className="font-black text-[9px] px-1.5 py-0.5 bg-[#2a0808] rounded border border-red-500/30 text-red-500 animate-pulse">
                    ⚠️ {item.source}
                  </span>
                  <span className="text-gray-250 hover:text-[#fa00ff] transition-colors font-sans">{item.title}</span>
                  <span className="text-red-400 text-[9px]">({item.timeUTC} UTC)</span>
                  <span className="text-red-950/50 font-sans font-black ml-4 select-none">|</span>
                </span>
              ))}
            </div>
            
            {/* Set 2 for loop overlay */}
            <div className="flex items-center gap-12 shrink-0">
              {news.map((item) => (
                <span key={`group2-${item.id}`} className="flex items-center gap-1.5 shrink-0">
                  <span className="font-black text-[9px] px-1.5 py-0.5 bg-[#2a0808] rounded border border-red-500/30 text-red-500 animate-pulse">
                    ⚠️ {item.source}
                  </span>
                  <span className="text-gray-250 hover:text-[#fa00ff] transition-colors font-sans">{item.title}</span>
                  <span className="text-red-400 text-[9px]">({item.timeUTC} UTC)</span>
                  <span className="text-red-950/50 font-sans font-black ml-4 select-none">|</span>
                </span>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-gray-500 font-mono text-xs pl-6">
            Loading Forex Factory feed...
          </div>
        )}
      </div>

      {/* 3. Right Status and Refresh Button HUD */}
      <div className="absolute right-0 top-0 bottom-0 px-2.5 bg-[#140606] border-l border-red-950/50 flex items-center gap-2 z-10 shadow-[-4px_0_8px_rgba(0,0,0,0.6)]">
        <button
          onClick={() => {
            if (!isUpdating) fetchLiveNews();
          }}
          disabled={isUpdating}
          className="p-1 rounded bg-[#1a0c0c] hover:bg-[#321313] text-gray-400 hover:text-white transition-all border border-red-950 flex items-center justify-center shrink-0 disabled:opacity-50"
          title="Refresh Feed"
        >
          <RefreshCw className={`w-3 h-3 ${isUpdating ? 'animate-spin text-[#fa00ff]' : ''}`} />
        </button>

        <span className="text-[8px] text-gray-400 font-mono tracking-wider font-bold truncate">
          {isUpdating ? (lang === 'am' ? 'በማደስ ላይ...' : 'REFRESHING...') : lastUpdated ? `${tLastUpdated(lang)} ${lastUpdated}` : ''}
        </span>
      </div>
    </div>
  );
};

// Simple quick labels translation
function tLastUpdated(lang: string): string {
  if (lang === 'am') return 'የመጨረሻ ዝመና፡';
  return 'SYNCED:';
}

