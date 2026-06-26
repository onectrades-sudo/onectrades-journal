import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldAlert, CheckCircle, Bell, X, Award } from 'lucide-react';

interface ConsistencyGuardProps {
  lang?: string;
  trades?: any[];
  backtestMins?: number;
}

const LOCAL_TRANSLATIONS: Record<string, {
  title: string;
  body: string;
  didIt: string;
  snooze: string;
  secured: string;
}> = {
  en: {
    title: 'CONSISTENCY GUARD',
    body: "Hey! You haven't logged your trade or backtested yet. Stay consistent!",
    didIt: "I did it!",
    snooze: "Snooze",
    secured: "TODAY'S DISCIPLINE SECURED! 🎉"
  },
  am: {
    title: 'የዲስፕሊን ክትትል',
    body: 'እባክዎ ዛሬ ያልተመዘገቡ የግብይት ሪፖርቶችን ወይም ባክቴስቶችን ያጠናቅቁ! እንበርታ!',
    didIt: 'አጠናቅቄያለሁ!',
    snooze: 'ለጊዜው አሳልፍ',
    secured: 'የዛሬ ዲስፕሊን ተሳክቷል! 🎉'
  },
  om: {
    title: "TO'ANNOO DALDAALAA",
    body: "Maaloo daldala kee hin galmeessine ykn baaktestii hin goone. Cichi!",
    didIt: "Xumureera!",
    snooze: "Boodaaf dabarsi",
    secured: "CIMIINA GUYYAA MIRKAA'EERA! 🎉"
  },
  ti: {
    title: 'ምቁጽጻር ዲስፕሊን',
    body: 'እባክኹም ሎሚ ዘይተመዝገቡ ንግዲ ወይ ባክቴስት ኣጠናቕቑ! ንበርትዕ!',
    didIt: 'ኣጠናቒቐዮ!',
    snooze: 'ንግዚኡ ሕለፎ',
    secured: 'ናይ ሎሚ ዲስፕሊን ተዓዊቱ! 🎉'
  },
  yo: {
    title: 'IṢẸ IWURI LONI',
    body: 'Oko! O ko tii kọ iṣowo rẹ pamọ tabi ṣe idanwo sẹhin loni. Duro ṣinṣin!',
    didIt: 'Mo ti ṣe e!',
    snooze: 'Sùn un',
    secured: 'IṢẸ IWURI LONI TI SEṢE! 🎉'
  }
};

export const ConsistencyGuard: React.FC<ConsistencyGuardProps> = ({ 
  lang = 'en', 
  trades = [], 
  backtestMins = 0 
}) => {
  const [isTaskCompleted, setIsTaskCompleted] = useState<boolean>(false);
  const [showNotification, setShowNotification] = useState<boolean>(false);
  const [snoozed, setSnoozed] = useState<boolean>(false);
  
  const activeTrans = LOCAL_TRANSLATIONS[lang] || LOCAL_TRANSLATIONS.en;
  
  // Timer references
  const intervalRef = useRef<any>(null);
  
  // Get standard local date string (YYYY-MM-DD) to handle day transitions or resets
  const getTodayString = (): string => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const getCurrentBacktestMins = (): number => {
    const val = localStorage.getItem('oct-backtest-mins');
    return val ? parseInt(val) : 0;
  };

  // 1. Initial State Sync & Reset daily on component mount
  useEffect(() => {
    const today = getTodayString();
    const savedDate = localStorage.getItem('oct-discipline-date');
    const savedCompleted = localStorage.getItem('oct-discipline-completed');
    const currentMins = getCurrentBacktestMins();

    if (savedDate !== today) {
      // New day: Reset status automatically
      localStorage.setItem('oct-discipline-date', today);
      localStorage.setItem('oct-discipline-completed', 'false');
      localStorage.setItem('oct-discipline-start-backtest', String(currentMins));
      setIsTaskCompleted(false);
      
      // Auto-trigger on a clean day to inspire discipline
      setShowNotification(true);
    } else {
      const isCompleted = savedCompleted === 'true';
      setIsTaskCompleted(isCompleted);
      
      // If incomplete, prompt the user on startup
      if (!isCompleted) {
        setShowNotification(true);
      }

      // Initialize start backtest if missing
      if (localStorage.getItem('oct-discipline-start-backtest') === null) {
        localStorage.setItem('oct-discipline-start-backtest', String(currentMins));
      }
    }
  }, []); // Run ONLY on mount to avoid getting "stuck" or resetting popup when backtestMins changes

  // 2. Intelligent Auto-Complete detection
  // If the user adds a trade today, or if they have accumulated more backtest minutes today,
  // we can auto-complete the discipline prompt!
  useEffect(() => {
    if (isTaskCompleted) return;

    const todayStr = getTodayString();

    // Check if any trade was logged today
    const addedTradeToday = trades.some(t => {
      if (!t || !t.date) return false;
      return t.date.startsWith(todayStr);
    });

    // Or if they did some substantial backtesting today (higher than starting backtest minutes today)
    const startMins = Number(localStorage.getItem('oct-discipline-start-backtest') || '0');
    const didBacktest = backtestMins > startMins;

    if (addedTradeToday || didBacktest) {
      handleComplete();
    }
  }, [trades, backtestMins, isTaskCompleted]);

  // 3. Recurrent Notification Interval Logic & Automatic Day Rollover
  useEffect(() => {
    // Check for rollover immediately and periodically
    const checkCalendarRollover = () => {
      const today = getTodayString();
      const savedDate = localStorage.getItem('oct-discipline-date');
      const currentMins = getCurrentBacktestMins();
      if (savedDate !== today) {
        localStorage.setItem('oct-discipline-date', today);
        localStorage.setItem('oct-discipline-completed', 'false');
        localStorage.setItem('oct-discipline-start-backtest', String(currentMins));
        setIsTaskCompleted(false);
        setSnoozed(false);
        setShowNotification(true);
      }
    };

    // Initial check
    checkCalendarRollover();

    // Check every 5 seconds for rollover
    const rolloverInterval = setInterval(checkCalendarRollover, 5000);

    return () => {
      clearInterval(rolloverInterval);
    };
  }, []); // Run ONLY on mount to avoid resets during runtime values changes


  useEffect(() => {
    // Clear any existing active intervals
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    // Only establish the interval timer if the task remains incomplete
    if (!isTaskCompleted) {
      // 1 Hour = 3600000 ms
      const INTERVAL_TIME = 3600000;
      
      intervalRef.current = setInterval(() => {
        // Trigger again if the user didn't mark as done
        setSnoozed(false);
        setShowNotification(true);
        
        // Gentle beep audio notification to keep professional focus in focus modes (optional browser safety checked)
        try {
          const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
          const oscillator = audioCtx.createOscillator();
          const gainNode = audioCtx.createGain();
          oscillator.type = 'sine';
          oscillator.frequency.value = 440; // A4 tone
          gainNode.gain.setValueAtTime(0.04, audioCtx.currentTime); // very soft
          oscillator.connect(gainNode);
          gainNode.connect(audioCtx.destination);
          oscillator.start();
          oscillator.stop(audioCtx.currentTime + 0.15);
        } catch (e) {
          // Soft ignore if audio context is blocked by user interaction policies
        }
      }, INTERVAL_TIME);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isTaskCompleted]);

  const handleComplete = () => {
    localStorage.setItem('oct-discipline-completed', 'true');
    setIsTaskCompleted(true);
    setShowNotification(false);
    
    // Clear reminder loop completely
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  };

  const handleSnooze = () => {
    setSnoozed(true);
    setShowNotification(false);
    
    // Clear current reminder loop
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    // After 1 hour, trigger notification again if not completed
    setTimeout(() => {
      setSnoozed(false);
      const today = getTodayString();
      const savedDate = localStorage.getItem('oct-discipline-date');
      const savedCompleted = localStorage.getItem('oct-discipline-completed');
      if (savedDate === today && savedCompleted !== 'true') {
        setShowNotification(true);
      }
    }, 3600000); // 1 Hour snooze block
  };

  if (isTaskCompleted) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 flex flex-col gap-1 sm:gap-1.5 shadow-lg shadow-emerald-500/5 transition-all text-xs select-none"
      >
        <div className="flex items-center gap-2 justify-between">
          <div className="flex items-center gap-1 text-emerald-400 font-bold">
            <Award className="w-4 h-4 text-emerald-400 shrink-0 animate-bounce" />
            <span className="font-sans text-[9px] uppercase tracking-wider">
              {lang === 'am' ? 'ዲስፕሊን ተረጋግጧል' : 'DISCIPLINE SECURED'}
            </span>
          </div>
        </div>
        <p className="text-[12px] font-black text-white leading-normal">
          {activeTrans.secured}
        </p>
      </motion.div>
    );
  }

  return (
    <>
      {/* Subtle information indicator in the sidebar showing remaining status */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="w-full bg-gray-900/40 border border-gray-800/60 rounded-2xl p-3 flex flex-col gap-1 cursor-pointer hover:bg-gray-900 hover:border-[#fa00ff]/35 transition-all group"
        onClick={() => {
          setSnoozed(false);
          setShowNotification(true);
        }}
        title={lang === 'am' ? 'የዲስፕሊን መቆጣጠሪያውን ለማስነሳት እዚህ ይጫኑ' : 'Click to run the discipline check alert'}
      >
        <div className="flex items-center justify-between text-[10px]">
          <span className="text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            {lang === 'am' ? 'የዲስፕሊን ድጋፍ' : 'DISCIPLINE GUARD'}
          </span>
          <span className="text-[8px] text-[#fa00ff] font-mono font-bold bg-[#fa00ff]/10 group-hover:bg-[#fa00ff]/20 px-1.5 py-0.5 rounded-full transition-all">
            {lang === 'am' ? 'አስጀምር' : 'Trigger'}
          </span>
        </div>
        <p className="text-[10px] text-gray-500 leading-normal group-hover:text-gray-400 transition-colors">
          {lang === 'am' 
            ? 'ያልተጠናቀቀ ዲስፕሊን! እዚህ ጠቅ በማድረግ ማስጠንቀቂያ ይክፈቱ።' 
            : 'Pending discipline check. Click to draw up notification overlay.'}
        </p>
      </motion.div>

      {/* Floating active warning alert pop-up (reverted to original fixed screen placement) */}
      <AnimatePresence>
        {showNotification && !snoozed && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="fixed bottom-6 right-6 z-100 max-w-sm w-full bg-[#fa00ff]/5 backdrop-blur-xl border-2 border-[#fa00ff]/40 rounded-3xl p-5 shadow-25 shadow-[#fa00ff]/20 md:max-w-md text-left"
            style={{ boxShadow: '0 20px 40px -15px rgba(250, 0, 255, 0.35)' }}
          >
            {/* Ambient Background Glow */}
            <div className="absolute inset-0 bg-[#fa00ff]/3 rounded-3xl blur-2xl pointer-events-none" />

            <div className="relative flex items-start gap-4">
              
              {/* Pulsing indicator icon */}
              <div className="p-3 bg-[#fa00ff]/15 rounded-2xl text-[#fa00ff] border border-[#fa00ff]/15 shrink-0 relative">
                <ShieldAlert className="w-6 h-6 animate-pulse" />
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full animate-ping" />
              </div>

              <div className="flex-1 space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-black uppercase tracking-wider text-[#fa00ff] font-mono flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-[#fa00ff] rounded-full" />
                    {activeTrans.title}
                  </span>
                  
                  {/* Snooze / Close button */}
                  <button 
                    onClick={handleSnooze} 
                    className="p-1 rounded-lg text-gray-500 hover:text-white hover:bg-gray-800 transition-colors"
                    title="Snooze"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-[12.5px] font-medium leading-relaxed text-gray-100">
                  {activeTrans.body}
                </p>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={handleComplete}
                    className="flex-1 py-2 px-4 rounded-xl bg-emerald-500 text-gray-950 text-xs font-black uppercase tracking-wider hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/10 flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle className="w-3.5 h-3.5 shrink-0" />
                    {activeTrans.didIt}
                  </button>

                  <button
                    onClick={handleSnooze}
                    className="py-2 px-3 rounded-xl bg-gray-900 border border-gray-800 text-xs text-gray-400 font-bold hover:text-white hover:bg-gray-800 transition-all font-mono"
                  >
                    {activeTrans.snooze}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
