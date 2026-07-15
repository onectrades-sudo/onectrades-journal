import React, { useState, useEffect, useRef } from 'react';
import { compressImage } from '../utils/imageCompressor';
import { collection, query, where, getDocs, updateDoc, doc, addDoc, onSnapshot } from 'firebase/firestore';
import { ReceiptZoomModal } from './ReceiptZoomModal';
import { 
  RefreshCw, 
  Sparkles, 
  Minimize2, 
  Maximize2, 
  Landmark, 
  Lock, 
  PlusCircle, 
  Flame, 
  ShieldAlert, 
  ListPlus, 
  Trophy,
  Camera,
  UploadCloud,
  X,
  Trash2,
  Clock,
  ExternalLink
} from 'lucide-react';

interface TradingViewReplayArenaProps {
  lang?: string;
  isAdmin?: boolean;
  trades?: any[];
  backtestMins?: number;
  onAddTrade?: (trade: any) => void;
  onAddBacktestMins?: (mins: number) => void;
  isFreeBacktestUnlocked?: boolean;
  onToggleFreeBacktestUnlock?: () => void;
  onSetFreeBacktestUnlock?: (unlocked: boolean) => void;
  isActive?: boolean;
  db?: any;
  userEmail?: string;
  profile?: any;
}

export const TradingViewReplayArena: React.FC<TradingViewReplayArenaProps> = ({ 
  lang = 'en',
  isAdmin = false,
  trades = [],
  backtestMins = 0,
  onAddTrade,
  onAddBacktestMins,
  isFreeBacktestUnlocked = false,
  onToggleFreeBacktestUnlock,
  onSetFreeBacktestUnlock,
  isActive = false,
  db,
  userEmail = '',
  profile
}) => {
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [sessionSeconds, setSessionSeconds] = useState(() => {
    const saved = sessionStorage.getItem('oct-backtest-session-seconds');
    return saved ? parseInt(saved, 10) : 0;
  });

  const onAddBacktestMinsRef = useRef(onAddBacktestMins);

  useEffect(() => {
    onAddBacktestMinsRef.current = onAddBacktestMins;
  }, [onAddBacktestMins]);

  useEffect(() => {
    if (!isAdmin || !isActive) return;

    const interval = setInterval(() => {
      setSessionSeconds(prev => {
        const next = prev + 1;
        sessionStorage.setItem('oct-backtest-session-seconds', String(next));
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isAdmin, isActive]);

  useEffect(() => {
    if (!isAdmin || !isActive) return;
    if (sessionSeconds > 0 && sessionSeconds % 60 === 0) {
      if (onAddBacktestMinsRef.current) {
        onAddBacktestMinsRef.current(1);
      }
    }
  }, [sessionSeconds, isAdmin, isActive]);

  // Rapid form states for the Admin Trade Logger
  const [rapidPair, setRapidPair] = useState('EURUSD');
  const [rapidOutcome, setRapidOutcome] = useState<'Win' | 'Loss'>('Win');
  const [rapidR, setRapidR] = useState('2.0');
  const [rapidNotes, setRapidNotes] = useState('M15 Orderblock Replay Setup');
  const [rapidSession, setRapidSession] = useState('London');
  const [successMsg, setSuccessMsg] = useState('');
  const [rapidScreenshotUrl, setRapidScreenshotUrl] = useState('');
  const [rapidScreenshotFile, setRapidScreenshotFile] = useState<string>('');

  // Unlock request states for Free Backtest Chart
  const [backtestReceiptScreenshot, setBacktestReceiptScreenshot] = useState<string>('');
  const [isSubmittingUnlock, setIsSubmittingUnlock] = useState(false);
  const [unlockSuccess, setUnlockSuccess] = useState(false);
  const [unlockErrorMessage, setUnlockErrorMessage] = useState('');
  const [existingRequestState, setExistingRequestState] = useState<'none' | 'pending' | 'approved'>('none');
  const [existingReceipt, setExistingReceipt] = useState<string>('');
  const [dragActive, setDragActive] = useState(false);
  const [zoomImageSrc, setZoomImageSrc] = useState<string | null>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const reader = new FileReader();
      reader.onloadend = async () => {
        if (reader.result) {
          const compressed = await compressImage(reader.result as string);
          setBacktestReceiptScreenshot(compressed);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleReceiptFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        if (reader.result) {
          const compressed = await compressImage(reader.result as string);
          setBacktestReceiptScreenshot(compressed);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => {
    if (db && userEmail && !isAdmin) {
      const q = query(collection(db, 'access_requests'), where('email', '==', userEmail.trim()));
      const unsubscribe = onSnapshot(q, (snap) => {
        if (!snap.empty) {
          const data = snap.docs[0].data();
          if (data.backtestUnlockRequested) {
            setExistingRequestState(data.backtestRequestStatus || 'pending');
            setExistingReceipt(data.backtestReceiptUrl || '');
          } else {
            setExistingRequestState('none');
            setExistingReceipt('');
          }
        } else {
          setExistingRequestState('none');
          setExistingReceipt('');
        }
      }, (err) => {
        console.error("Error listening to backtest request status:", err);
      });
      return () => unsubscribe();
    }
  }, [db, userEmail, isAdmin]);

  const handleSubmitUnlockRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!backtestReceiptScreenshot) {
      setUnlockErrorMessage(lang === 'am' ? 'እባክዎን መጀመሪያ የሪሲት screenshot ያስገቡ።' : 'Please upload a receipt screenshot first.');
      return;
    }

    setIsSubmittingUnlock(true);
    setUnlockErrorMessage('');

    try {
      const q = query(collection(db, 'access_requests'), where('email', '==', userEmail.trim()));
      const snap = await getDocs(q);
      
      if (!snap.empty) {
        const docId = snap.docs[0].id;
        await updateDoc(doc(db, 'access_requests', docId), {
          backtestUnlockRequested: true,
          backtestReceiptUrl: backtestReceiptScreenshot,
          backtestRequestStatus: 'pending',
          backtestRequestedAt: new Date().toISOString()
        });
      } else {
        // Fallback: create one if not found
        await addDoc(collection(db, 'access_requests'), {
          email: userEmail.trim(),
          name: profile?.name || userEmail.split('@')[0],
          status: 'approved',
          code: '1C-TV-' + Math.floor(1000 + Math.random() * 9000),
          backtestUnlockRequested: true,
          backtestReceiptUrl: backtestReceiptScreenshot,
          backtestRequestStatus: 'pending',
          backtestRequestedAt: new Date().toISOString(),
          requestedAt: new Date()
        });
      }

      setUnlockSuccess(true);
      setExistingRequestState('pending');
      setExistingReceipt(backtestReceiptScreenshot);
    } catch (err: any) {
      console.error("Error submitting backtest unlock request:", err);
      setUnlockErrorMessage(lang === 'am' ? 'ጥያቄውን መላክ አልተቻለም። እባክዎ እንደገና ይሞክሩ።' : 'Failed to submit unlock request. Please try again.');
    } finally {
      setIsSubmittingUnlock(false);
    }
  };

  // SMC playbook checklist
  const [confluences, setConfluences] = useState({
    bias: false,
    sweep: false,
    mss: false,
    fvg: false,
    discount: false
  });

  const iframeSrc = 'https://beaveron.com/chart';

  const handleReload = () => {
    setIframeLoaded(false);
    setReloadKey(prev => prev + 1);
  };

  const handleLoggedHour = () => {
    if (onAddBacktestMins) {
      onAddBacktestMins(60); // Log 1 hour (60 mins)
      triggerSuccessToast(lang === 'am' ? '💡 1 የባክቴስት ሰዓት በተሳካ ሁኔታ ተመዝግቧል!' : '⏱️ 1 Hour of Backtesting successfully logged to Challenge!');
    }
  };

  const triggerSuccessToast = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  const handleScreenshotFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        if (reader.result) {
          const compressed = await compressImage(reader.result as string);
          setRapidScreenshotFile(compressed);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRapidTradeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rapidPair.trim() || !rapidR) return;

    if (onAddTrade) {
      const parsedR = parseFloat(rapidR) || 0;
      const todayString = new Date().toISOString().split('T')[0];
      const dayName = new Date().toLocaleDateString(lang, { weekday: 'long' });

      const finalScreenshots: string[] = [];
      if (rapidScreenshotFile) {
        finalScreenshots.push(rapidScreenshotFile);
      }
      if (rapidScreenshotUrl.trim()) {
        finalScreenshots.push(rapidScreenshotUrl.trim());
      }

      const newTrade = {
        date: todayString,
        day: dayName,
        pair: rapidPair.trim().toUpperCase(),
        result: rapidOutcome === 'Win' ? parsedR : -1.0,
        outcome: rapidOutcome === 'Win' ? 'Win' : 'Loss',
        risk: 1.0, // Default 1% standard replay risk
        rr: parsedR,
        session: rapidSession,
        strategy: '📊 Replay Chart Backtest',
        tf: 'H4 → H1 → M15',
        psych: lang === 'am' ? 'Objective / ⚖️ ሚዛናዊ' : 'Objective / ⚖️ Balanced',
        psychNotes: 'Logged rapidly from the interactive Backtest Arena.',
        mistake: 'None',
        notes: `📊 [Arena Backtest] ${rapidNotes.trim()}`,
        link: '',
        screenshots: finalScreenshots,
        tags: ['#BacktestArena', '#AdminSync']
      };

      onAddTrade(newTrade);
      triggerSuccessToast(lang === 'am' ? '📋 የባክቴስት ትሬድ በተሳካ ሁኔታ ተመዝግቧል!' : '📋 Replay trade successfully posted to Trade Log!');
      
      // Reset inputs
      setRapidR('2.0');
      setRapidNotes('M15 Orderblock Replay Setup');
      setRapidScreenshotUrl('');
      setRapidScreenshotFile('');
    }
  };

  const pageTitle = lang === 'am' ? 'ነጻ የባክቴስት ቻርት (Free Backtest Chart)' : 'Free Backtest Chart';
  const subtitle = lang === 'am' ? 'ነጻ የባክቴስት ቻርት መለማመጃ' : 'Free Backtest Chart Arena';

  // ──────── LOCKED USER VIEW (PREMIUM PAID UNLOCK) ──────── 
  const isUnlocked = isFreeBacktestUnlocked || existingRequestState === 'approved';

  if (!isAdmin && !isUnlocked) {
    return (
      <div className="space-y-6 animate-fadeIn pb-12">
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-8 max-w-4xl mx-auto text-center space-y-8 shadow-2xl relative overflow-hidden">
          {/* Neon radial accent background overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-fuchsia-500/10 via-transparent to-transparent pointer-events-none" />
          
          <div className="space-y-3 relative z-10">
            <div className="inline-flex items-center justify-center p-4 bg-fuchsia-500/10 border border-fuchsia-500/20 text-fuchsia-400 rounded-full mb-2 animate-bounce">
              <Lock className="w-8 h-8 animate-pulse" />
            </div>
            <h2 className="text-xs uppercase font-black tracking-widest text-fuchsia-400 font-mono flex items-center justify-center gap-1.5">
              <Sparkles className="w-3 h-3 text-fuchsia-400" />
              {lang === 'am' ? 'የክፍያ ፕሪሚየም አገልግሎት' : 'Premium VIP Feature'}
            </h2>
            <h1 className="text-3xl font-black text-white uppercase tracking-tight">
              {lang === 'am' ? '📊 የነጻ ባክቴስት ቻርት (Locked)' : '📊 Free Backtest Chart (Locked Slot)'}
            </h1>
            <p className="text-xs text-amber-400 font-mono tracking-widest font-black uppercase">
              {lang === 'am' ? 'የክፍያ አባላት ብቻ መዳረሻ' : 'INDIVIDUAL PREMIUM SLOTS ACTIVATED VIA PAYMENT'}
            </p>
          </div>

          <div className="max-w-2xl mx-auto space-y-4 text-xs leading-relaxed text-gray-300 relative z-10 py-5 border-y border-gray-800">
            <p className="font-semibold text-sm text-gray-200">
              {lang === 'am' 
                ? 'ይህ የተራቀቀ የባክቴስት ቻርት (Free Backtest Chart) አገልግሎት የሚከፈተው ክፍያ ለፈጸሙ ፕሪሚየም አባላት ብቻ ነው!' 
                : 'This highly interactive backtesting canvas is exclusively reserved for paid VIP members.'}
            </p>
            <p className="text-gray-400">
              {lang === 'am'
                ? 'ክፍያ በመፈጸም አካውንትዎን ማስክፈት ይችላሉ። እባክዎን ONECTRADES SUPPORTን በቴሌግራም በማነጋገር የክፍያ ማረጋገጫ በመስጠት የባክቴስት አካውንትዎን በኢሜይልዎ እንዲያስከፍት ያድርጉ።'
                : 'You can unlock your customized backtesting profile instantly. Please message ONECTRADES SUPPORT on Telegram with your payment confirmation to activate your individual email slot.'}
            </p>
          </div>

          {/* Call-to-Action Buttons */}
          <div className="relative z-10 flex flex-col sm:flex-row gap-4 justify-center items-center max-w-md mx-auto pt-2">
            <a
              href="https://telegram.me/OneCTrades"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-6 py-3.5 bg-fuchsia-600 hover:bg-fuchsia-500 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2 shadow-lg shadow-fuchsia-600/25 border border-fuchsia-400/20 hover:scale-[1.02]"
            >
              💬 {lang === 'am' ? 'ድጋፍ ሰጪውን በቴሌግራም አግኝ' : 'Contact ONECTRADES SUPPORT on Telegram'}
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            
            <div className="text-[10px] text-gray-500 font-mono">
              {lang === 'am' ? 'ያሉበት ደረጃ: Standard (የተቆለፈ)' : 'Current Tier: Standard Free (Locked)'}
            </div>
          </div>

          {/* ──────── UNLOCK REQUEST FORM & STATUS ──────── */}
          <div className="max-w-xl mx-auto relative z-10 pt-4 border-t border-gray-850">
            {existingRequestState === 'pending' || unlockSuccess ? (
              <div className="bg-amber-500/5 border border-amber-500/30 rounded-2xl p-6 text-center space-y-4 shadow-xl">
                <div className="inline-flex items-center justify-center p-3.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-full animate-pulse">
                  <Clock className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-black uppercase text-amber-400 tracking-wider">
                    {lang === 'am' ? '⏳ የባክቴስት መዳረሻ ጥያቄዎ በመጠባበቅ ላይ ነው' : '⏳ Your Unlock Request is Pending'}
                  </h3>
                  <p className="text-xs text-gray-300 leading-relaxed max-w-md mx-auto">
                    {lang === 'am' 
                      ? 'የባንክ መክፈያ ሪሲት screenshot በስኬት ተልኳል። የአድሚን ቡድናችን የክፍያ ማረጋገጫውን በአጭር ጊዜ ውስጥ አረጋግጦ ይከፍታል።' 
                      : 'We received your receipt screenshot. Our administrators are currently reviewing it. Your account will be unlocked as soon as payment is confirmed.'}
                  </p>
                </div>

                {/* Receipt Preview */}
                {(existingReceipt || backtestReceiptScreenshot) && (
                  <div className="space-y-2 max-w-xs mx-auto">
                    <p className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">
                      {lang === 'am' ? 'የገባው ሪሲት / Submitted Receipt' : 'Submitted Receipt'}
                    </p>
                    <div 
                      onClick={() => setZoomImageSrc(existingReceipt || backtestReceiptScreenshot)}
                      className="relative rounded-xl border border-gray-800 overflow-hidden bg-gray-950 p-1 cursor-zoom-in group hover:border-fuchsia-500/50 transition-colors"
                    >
                      <img 
                        src={existingReceipt || backtestReceiptScreenshot} 
                        alt="Submitted Receipt" 
                        className="w-full h-32 object-contain rounded-lg group-hover:scale-[1.03] transition-transform duration-300"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="bg-gray-950/80 text-[10px] font-mono font-black text-fuchsia-400 uppercase tracking-widest px-2.5 py-1 rounded-lg border border-fuchsia-500/20">
                          🔍 {lang === 'am' ? 'ለማጉላት ይጫኑ' : 'Click to Zoom'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <form onSubmit={handleSubmitUnlockRequest} className="bg-gray-950/60 rounded-2xl p-6 border border-gray-850 text-left space-y-5">
                <div className="space-y-1">
                  <h3 className="text-xs font-black text-fuchsia-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-fuchsia-400" />
                    {lang === 'am' ? '📊 የባክቴስት መዳረሻ ጥያቄ ማቅረቢያ' : '📊 Request Instant Backtest Unlock'}
                  </h3>
                  <p className="text-[11px] text-gray-400 leading-relaxed">
                    {lang === 'am' 
                      ? 'የባንክ መክፈያ ሪሲት screenshot ከዚህ በታች በማስገባት የነጻ ባክቴስት ቻርቱ እንዲከፈትልዎ መጠየቅ ይችላሉ።' 
                      : 'Upload a screenshot of your bank payment receipt below to request verification.'}
                  </p>
                </div>

                {/* Drag and Drop Zone / File Input */}
                {!backtestReceiptScreenshot ? (
                  <div 
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-300 relative ${
                      dragActive 
                        ? 'border-fuchsia-500 bg-fuchsia-500/5' 
                        : 'border-gray-850 bg-gray-950/20 hover:border-gray-700 hover:bg-gray-900/10'
                    }`}
                  >
                    <input 
                      type="file" 
                      id="receipt-file-picker"
                      accept="image/*"
                      onChange={handleReceiptFileChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <div className="space-y-2 flex flex-col items-center">
                      <div className="p-3 bg-gray-950/50 rounded-full border border-gray-850 text-gray-400">
                        <UploadCloud className="w-6 h-6 animate-pulse text-fuchsia-400" />
                      </div>
                      <div className="space-y-1 text-center">
                        <p className="text-xs font-bold text-gray-200">
                          {lang === 'am' ? 'የባንክ መክፈያ ሪሲት screenshot እዚህ ይጎትቱ ወይም ይምረጡ' : 'Drag or click to upload receipt screenshot'}
                        </p>
                        <p className="text-[10px] text-gray-500 font-mono">
                          {lang === 'am' ? 'PNG, JPG, JPEG (ከ 5MB በታች)' : 'PNG, JPG, JPEG (Max 5MB)'}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-black text-gray-400 uppercase tracking-widest flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        {lang === 'am' ? 'የተመረጠው ሪሲት screenshot:' : 'Selected Receipt Screenshot:'}
                      </span>
                      <button 
                        type="button"
                        onClick={() => setBacktestReceiptScreenshot('')}
                        className="text-gray-500 hover:text-rose-450 text-[10px] uppercase font-mono font-black tracking-wider flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                        {lang === 'am' ? 'አስወግድ' : 'Remove'}
                      </button>
                    </div>

                    <div 
                      onClick={() => setZoomImageSrc(backtestReceiptScreenshot)}
                      className="relative rounded-xl border border-gray-800 overflow-hidden bg-gray-950 p-1 max-w-xs mx-auto cursor-zoom-in group hover:border-fuchsia-500/50 transition-colors"
                    >
                      <img 
                        src={backtestReceiptScreenshot} 
                        alt="Receipt Preview" 
                        className="w-full h-32 object-contain rounded-lg group-hover:scale-[1.03] transition-transform duration-300"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="bg-gray-950/80 text-[10px] font-mono font-black text-fuchsia-400 uppercase tracking-widest px-2.5 py-1 rounded-lg border border-fuchsia-500/20">
                          🔍 {lang === 'am' ? 'ለማጉላት ይጫኑ' : 'Click to Zoom'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {unlockErrorMessage && (
                  <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs p-3.5 rounded-xl flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 flex-shrink-0" />
                    <span>{unlockErrorMessage}</span>
                  </div>
                )}

                {/* Submit button - disabled/inactive if no screenshot uploaded */}
                <div>
                  <button
                    type="submit"
                    disabled={!backtestReceiptScreenshot || isSubmittingUnlock}
                    className={`w-full py-3.5 px-6 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2 ${
                      !backtestReceiptScreenshot || isSubmittingUnlock
                        ? 'bg-gray-850 text-gray-500 border border-gray-800 cursor-not-allowed opacity-50'
                        : 'bg-gradient-to-r from-fuchsia-600 to-pink-600 hover:from-fuchsia-500 hover:to-pink-500 text-white cursor-pointer hover:scale-[1.02] shadow-lg shadow-fuchsia-600/20 border border-fuchsia-400/20'
                    }`}
                  >
                    {isSubmittingUnlock ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>{lang === 'am' ? 'በመላክ ላይ...' : 'Submitting Request...'}</span>
                      </>
                    ) : (
                      <>
                        <span>🚀</span>
                        <span>
                          {lang === 'am' 
                            ? backtestReceiptScreenshot 
                              ? 'የባክቴስት መዳረሻ ጥያቄ ላክ' 
                              : 'ለመጠየቅ መጀመሪያ የሪሲት screenshot ያስገቡ'
                            : backtestReceiptScreenshot 
                              ? 'Submit Unlock Request' 
                              : 'Please Upload Receipt Screenshot First'}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ──────── ADMIN VIEW (WITH REAL-TIME SYNC) ──────── 
  const totalHoursCompleted = (backtestMins / 60);
  const progressPercent = Math.min(100, (totalHoursCompleted / 300) * 100);

  // Filter last 3 custom logged backtests
  const backtestArenaTrades = trades
    .filter(t => t.tags && t.tags.includes('#BacktestArena'))
    .slice(0, 3);

  return (
    <div className={`transition-all duration-300 text-[#e2e8f0] ${isFullScreen ? 'fixed inset-0 z-50 bg-[#070913] flex flex-col p-4 overflow-hidden' : 'space-y-6 animate-fadeIn pb-12'}`}>
      
      {/* Toast Notifications */}
      {successMsg && (
        <div className="fixed top-6 left-1/2 transform -translate-x-1/2 bg-emerald-500 text-gray-950 px-6 py-3 rounded-full text-xs font-black uppercase tracking-wider shadow-2xl transition-all z-50 flex items-center gap-2 animate-bounce">
          <Sparkles className="w-4 h-4" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Immersive Header HUD */}
      <div className={`flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 ${isFullScreen ? 'border-b border-gray-850 pb-3 mb-3' : 'mb-6'}`}>
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-[#fa00ff] rounded-full animate-pulse" />
            <h2 className="text-[10px] font-bold text-[#fa00ff] uppercase tracking-widest font-mono">
              🛡️ ADMIN COCKPIT: {subtitle}
            </h2>
          </div>
          <h1 className="text-xl font-black text-white flex items-center gap-2 mt-0.5">
            <Landmark className="w-5 h-5 text-[#fa00ff]" />
            <span>{pageTitle}</span>
          </h1>
        </div>

        {/* Tab & Action Controls */}
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end">
          {/* Admin Global Lock Separate Buttons (Unlock & Lock) */}
          {isAdmin && onSetFreeBacktestUnlock && (
            <div className="flex items-center bg-gray-950 p-1 rounded-xl border border-gray-850 gap-1 shadow-md">
              <span className="text-[9px] font-mono font-black text-gray-500 uppercase px-2 select-none">Global:</span>
              <button
                onClick={() => onSetFreeBacktestUnlock(true)}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-lg border text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                  isFreeBacktestUnlocked
                    ? "bg-emerald-500 text-gray-950 border-emerald-400 font-bold shadow-md shadow-emerald-500/10"
                    : "bg-transparent text-emerald-500/60 border-transparent hover:bg-emerald-500/5 hover:text-emerald-500"
                }`}
              >
                <span>🔓 {lang === "am" ? "ክፈት" : "Unlock"}</span>
              </button>
              <button
                onClick={() => onSetFreeBacktestUnlock(false)}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-lg border text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                  !isFreeBacktestUnlocked
                    ? "bg-rose-500 text-white border-rose-400 font-bold shadow-md shadow-rose-500/10"
                    : "bg-transparent text-rose-450 border-transparent hover:bg-rose-500/5 hover:text-rose-400"
                }`}
              >
                <span>🔒 {lang === "am" ? "ቆልፍ" : "Lock"}</span>
              </button>
            </div>
          )}

          {/* User Side Clear Unlock Badge */}
          {!isAdmin && isUnlocked && (
            <div className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-xs font-black uppercase tracking-wider shadow-lg shadow-emerald-500/5 select-none">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
              <span>{lang === 'am' ? '🔓 የባክቴስት ቻርት: ክፍት ነው' : '🔓 Backtest Chart: Unlocked'}</span>
            </div>
          )}

          {/* Quick Refresh */}
          <button
            onClick={handleReload}
            className="p-2.5 bg-gray-900 hover:bg-gray-850 text-gray-400 hover:text-white rounded-xl border border-gray-800 transition-all cursor-pointer"
            title={lang === 'am' ? 'ገጹን እንደገና አስጀምር' : 'Reload Chart'}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${!iframeLoaded ? 'animate-spin text-[#fa00ff]' : ''}`} />
          </button>

          {/* Open in New Tab */}
          <a
            href="https://beaveron.com/chart"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2.5 bg-purple-500/10 hover:bg-purple-500/15 text-purple-400 hover:text-purple-300 rounded-xl border border-purple-500/20 hover:border-purple-500/30 text-xs font-black uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap"
            title={lang === 'am' ? 'ገበታውን በአዲስ ታብ ክፈት' : 'Open Chart in New Tab'}
          >
            <ExternalLink className="w-3.5 h-3.5 text-purple-400" />
            <span>{lang === 'am' ? 'በአዲስ ታብ ክፈት' : 'New Tab'}</span>
          </a>

          {/* Fullscreen Toggle */}
          <button
            onClick={() => setIsFullScreen(!isFullScreen)}
            className="flex items-center gap-2 px-4 py-2.5 bg-gray-900 hover:bg-gray-850 text-xs font-black uppercase rounded-xl border border-gray-800 transition-all cursor-pointer whitespace-nowrap"
          >
            {isFullScreen ? (
              <>
                <Minimize2 className="w-3.5 h-3.5 text-rose-500" />
                <span>{lang === 'am' ? 'ወደ መደበኛ ዕይታ' : 'Return Grid'}</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                <span>{lang === 'am' ? 'ሙሉ ስክሪን' : 'Fullscreen'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Grid Layout or Split View */}
      <div className={`grid grid-cols-1 ${!isFullScreen ? 'lg:grid-cols-3 items-start' : 'flex-grow flex-1 h-full min-h-0'} gap-6`}>
        
        {/* Main Chart Column */}
        <div className={`${!isFullScreen ? 'lg:col-span-2 h-[650px]' : 'flex-grow flex-1 h-full min-h-0'} bg-gray-950 border border-gray-800 rounded-2xl overflow-hidden relative shadow-2xl flex flex-col`}>
          
          {/* Status bar */}
          <div className="bg-gray-900 border-b border-gray-850 px-4 py-2.5 text-[10px] flex justify-between items-center font-mono">
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
              <span className="text-gray-300 font-bold uppercase">
                {lang === 'am' ? 'ከ30-ቀን ፈተና ጋር በቀጥታ የተሳሰረ የቀጥታ ገበታ' : 'FREE BACKTEST INTEGRATION CORE'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-purple-505 bg-purple-500 rounded-full animate-pulse" />
              <span className="text-purple-400 font-black">CONNECTED</span>
            </div>
          </div>

          {/* Embedded Web Chart */}
          <div className="relative w-full flex-1 bg-[#070913] min-h-0">
            {!iframeLoaded && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#070913] z-20 space-y-4">
                <RefreshCw className="w-9 h-9 text-[#fa00ff] animate-spin" />
                <span className="text-[10px] font-mono text-[#fa00ff] uppercase tracking-widest animate-pulse">
                  Deploying Synced Backtest Canvas...
                </span>
              </div>
            )}

            <iframe 
              key={reloadKey}
              src={iframeSrc} 
              className="w-full h-full border-none absolute inset-0"
              title="Beaveron Chart Replay Workspace"
              referrerPolicy="no-referrer"
              allow="clipboard-read; clipboard-write; geolocation"
              onLoad={() => setIframeLoaded(true)}
            />
          </div>
        </div>

        {/* Sync Controls Column (Only shown when not fullscreen) */}
        {!isFullScreen && (
          <div className="space-y-6 flex flex-col">
            
            {/* Widget: Admin Live Session Time Tracker */}
            {isAdmin && (
              <div className="bg-gradient-to-br from-purple-955/20 to-indigo-955/20 border-2 border-purple-500/30 rounded-2xl p-5 space-y-4 shadow-xl text-left relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />
                <div className="flex justify-between items-center">
                  <h3 className="text-xs font-black uppercase text-purple-400 tracking-widest flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-purple-400 animate-spin" style={{ animationDuration: '6s' }} />
                    <span>⏱️ {lang === 'am' ? 'ቀጥታ የቆይታ ጊዜ' : 'Live Session Timer'}</span>
                  </h3>
                  <span className="flex items-center gap-1.5 px-2.5 py-1 text-[8px] font-mono font-black text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-md animate-pulse">
                    <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-ping" />
                    <span>{lang === 'am' ? 'ለአድሚን ብቻ' : 'ADMIN ONLY'}</span>
                  </span>
                </div>

                <div className="bg-gray-950/80 border border-purple-900/30 p-4 rounded-xl flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-gray-500 uppercase tracking-wider font-bold">
                      {lang === 'am' ? 'በዚህ ቻርት ውስጥ የቆዩበት ጊዜ' : 'Time Spent on this Chart'}
                    </p>
                    <p className="text-3xl font-black font-mono text-white tracking-widest mt-1.5 flex items-center gap-1 text-purple-300">
                      <span>{String(Math.floor(sessionSeconds / 3600)).padStart(2, '0')}</span>
                      <span className="text-gray-600 font-sans text-xl animate-pulse">:</span>
                      <span>{String(Math.floor((sessionSeconds % 3600) / 60)).padStart(2, '0')}</span>
                      <span className="text-gray-600 font-sans text-xl animate-pulse">:</span>
                      <span className="text-purple-400">{String(sessionSeconds % 60).padStart(2, '0')}</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 rounded-lg font-mono font-black block">
                      {lang === 'am' ? 'አውቶማቲክ' : 'AUTO-LOGGING'}
                    </span>
                    <span className="text-[8px] text-gray-500 font-mono block mt-1">
                      +1m every 60s
                    </span>
                  </div>
                </div>

                <p className="text-[10px] text-gray-400 leading-normal font-medium bg-gray-950/40 p-2.5 rounded-lg border border-gray-850">
                  {lang === 'am' 
                    ? '💡 እዚህ ቻርት ላይ በሚያሳልፉት እያንዳንዱ ደቂቃ የባክቴስት ሰዓትዎ (Practice Tracker) ላይ በራስ-ሰር 1 ደቂቃ እየተደመረ ይሄዳል።' 
                    : '💡 Every 60 seconds you spend exploring this chart is automatically credited to your cumulative Practice Tracker.'}
                </p>
              </div>
            )}
            
            {/* Widget: Backtest Session Practice Tracker */}
            <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-gray-800 rounded-2xl p-5 space-y-4 shadow-xl text-left">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-black uppercase text-[#fa00ff] tracking-widest flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#fa00ff] animate-pulse" />
                  <span>⏱️ Backtest Practice Tracker</span>
                </h3>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md font-bold">
                  {lang === 'am' ? 'የልምምድ ሰዓት' : 'Live Ledger'}
                </span>
              </div>

              <div className="bg-gray-950 border border-gray-850 p-4 rounded-xl flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-gray-500 uppercase tracking-wider font-bold">Total Practice Logged</p>
                  <p className="text-2xl font-black font-mono text-white mt-1">
                    {totalHoursCompleted.toFixed(1)} <span className="text-xs text-gray-400 uppercase font-black">{lang === 'am' ? 'ሰዓታት' : 'Hours'}</span>
                  </p>
                </div>
                <div className="bg-[#fa00ff]/5 border border-[#fa00ff]/20 p-2.5 rounded-xl text-center">
                  <p className="text-[9px] text-gray-400 uppercase font-black">Level Progress</p>
                  <p className="text-[10px] font-black text-white font-mono mt-0.5">
                    {progressPercent.toFixed(0)}%
                  </p>
                </div>
              </div>

              {/* Progress bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-[9px] font-bold text-gray-500 uppercase tracking-wide">
                  <span>300 Hrs Goal</span>
                  <span>{totalHoursCompleted.toFixed(1)}/300 hrs</span>
                </div>
                <div className="h-1.5 w-full bg-gray-950 rounded-full overflow-hidden border border-gray-850">
                  <div 
                    style={{ width: `${progressPercent}%` }} 
                    className="h-full bg-gradient-to-r from-[#fa00ff] to-purple-500 transition-all duration-500"
                  />
                </div>
              </div>

              {/* Increments controls */}
              <div className="space-y-2">
                <p className="text-[9px] font-black uppercase text-gray-500 tracking-wider">Quick Log Practice Session</p>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (onAddBacktestMins) {
                        onAddBacktestMins(30);
                        triggerSuccessToast(lang === 'am' ? '⏱️ 30 ደቂቃ የባክቴስት ጊዜ ተመዝግቧል!' : '⏱️ 30 Minutes of Backtesting logged!');
                      }
                    }}
                    className="py-2 bg-gray-950 border border-gray-850 hover:border-purple-500/40 hover:bg-purple-500/5 text-gray-300 hover:text-white rounded-xl text-[10px] font-mono font-black transition-all cursor-pointer flex flex-col items-center justify-center"
                  >
                    <span>+30m</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (onAddBacktestMins) {
                        onAddBacktestMins(60);
                        triggerSuccessToast(lang === 'am' ? '⏱️ 1 የባክቴስት ሰዓት ተመዝግቧል!' : '⏱️ 1 Hour of Backtesting logged!');
                      }
                    }}
                    className="py-2 bg-gray-950 border border-gray-850 hover:border-emerald-500/40 hover:bg-emerald-500/5 text-gray-300 hover:text-white rounded-xl text-[10px] font-mono font-black transition-all cursor-pointer flex flex-col items-center justify-center"
                  >
                    <span>+1h</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (onAddBacktestMins) {
                        onAddBacktestMins(120);
                        triggerSuccessToast(lang === 'am' ? '⏱️ 2 የባክቴስት ሰዓታት ተመዝግቧል!' : '⏱️ 2 Hours of Backtesting logged!');
                      }
                    }}
                    className="py-2 bg-gray-950 border border-gray-850 hover:border-[#fa00ff]/40 hover:bg-[#fa00ff]/5 text-gray-300 hover:text-white rounded-xl text-[10px] font-mono font-black transition-all cursor-pointer flex flex-col items-center justify-center"
                  >
                    <span>+2h</span>
                  </button>
                </div>
              </div>

              {/* Manual numeric logger */}
              <div className="pt-2 border-t border-gray-850/60 flex items-center gap-2">
                <input
                  type="number"
                  id="manual-mins-input"
                  min="1"
                  max="1440"
                  placeholder="Mins (e.g. 45)"
                  className="flex-1 bg-gray-950 text-white font-mono rounded-lg border border-gray-850 px-2 py-1.5 text-[10px] focus:ring-1 focus:ring-[#fa00ff] focus:border-[#fa00ff] outline-none font-bold"
                />
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById('manual-mins-input') as HTMLInputElement;
                    const mins = el ? parseInt(el.value) : 0;
                    if (mins > 0 && onAddBacktestMins) {
                      onAddBacktestMins(mins);
                      triggerSuccessToast(lang === 'am' ? `⏱️ ${mins} ደቂቃ የባክቴስት ጊዜ ተመዝግቧል!` : `⏱️ ${mins} Minutes of Backtesting logged!`);
                      el.value = '';
                    }
                  }}
                  className="px-3 py-1.5 bg-gradient-to-r from-purple-500 to-pink-500 font-black text-white rounded-lg text-[9px] uppercase tracking-wider transition-all cursor-pointer hover:shadow-lg hover:shadow-purple-500/10"
                >
                  Log
                </button>
              </div>
            </div>

            {/* Widget A: SMC Confluence Validation Checklist */}
            <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-gray-800 rounded-2xl p-5 space-y-4 shadow-xl">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-black uppercase text-emerald-400 tracking-widest flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-emerald-400" />
                  <span>SMC Playbook Checklist</span>
                </h3>
                <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-black uppercase ${
                  Object.values(confluences).filter(Boolean).length === 5 
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                    : 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                }`}>
                  {Object.values(confluences).filter(Boolean).length}/5 Checked
                </span>
              </div>

              <div className="space-y-2 select-none">
                {[
                  { key: 'bias', label_en: 'HTF Daily Bias Confirmed', label_am: 'የረጅም ሰዓት ትክክለኛ አቅጣጫ (HTF Bias)' },
                  { key: 'sweep', label_en: 'Liquidity Sweep (PDH/PDL/Session)', label_am: 'የገንዘብ ክምችት ስብስብ (Liquidity Sweep)' },
                  { key: 'mss', label_en: 'Market Structure Shift (MSS) with displacement', label_am: 'የገበያ ባህሪ መቀየር (MSS on Entry TF)' },
                  { key: 'fvg', label_en: 'Fair Value Gap (FVG) / Orderblock Tap', label_am: 'የዋጋ ክፍተት (FVG) ወይም ኦርደርብሎክ መነካት' },
                  { key: 'discount', label_en: 'Premium vs Discount Alignment', label_am: 'የዋጋ ቅናሽ/እኩልነት ዞን (Discount Alignment)' }
                ].map((item) => (
                  <label 
                    key={item.key} 
                    className="flex items-center gap-3 bg-gray-955 hover:bg-gray-905 border border-gray-850 p-2.5 rounded-xl cursor-pointer transition-all"
                  >
                    <input 
                      type="checkbox"
                      checked={confluences[item.key as keyof typeof confluences]}
                      onChange={(e) => setConfluences(prev => ({ ...prev, [item.key]: e.target.checked }))}
                      className="rounded border-gray-800 text-[#fa00ff] bg-gray-950 focus:ring-[#fa00ff] w-3.5 h-3.5 cursor-pointer accent-[#fa00ff]"
                    />
                    <div className="text-left">
                      <p className="text-[10px] font-bold text-gray-200">
                        {lang === 'am' ? item.label_am : item.label_en}
                      </p>
                    </div>
                  </label>
                ))}
              </div>

              {/* Reset Checklist Action */}
              <button
                type="button"
                onClick={() => setConfluences({ bias: false, sweep: false, mss: false, fvg: false, discount: false })}
                className="w-full py-2 bg-gradient-to-r from-gray-950 to-gray-900 border border-gray-850 hover:border-[#fa00ff]/30 text-gray-400 hover:text-white rounded-xl text-[9px] uppercase tracking-wider font-mono font-black transition-all cursor-pointer flex items-center justify-center gap-1"
              >
                <X className="w-3 h-3" />
                <span>Reset Checklist</span>
              </button>
            </div>

            {/* Widget B: Rapid Arena Trade Logger */}
            <div className="bg-gradient-to-br from-gray-900 to-gray-950 border border-gray-800 rounded-2xl p-5 space-y-4 shadow-xl flex-1">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-black uppercase text-[#fa00ff] tracking-widest flex items-center gap-1.5">
                  <ListPlus className="w-4 h-4 text-[#fa00ff]" />
                  <span>Rapid Arena Journal</span>
                </h3>
                <span className="p-1 px-1.5 bg-[#fa00ff]/10 border border-[#fa00ff]/20 text-[8px] font-mono font-black text-[#fa00ff] rounded-md uppercase">
                  AUTO #BacktestArena SYNC
                </span>
              </div>

              <form onSubmit={handleRapidTradeSubmit} className="space-y-3.5 text-left text-xs">
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[9px] font-black uppercase text-gray-500 mb-1">Asset Pair</label>
                    <input 
                      type="text" 
                      value={rapidPair}
                      onChange={(e) => setRapidPair(e.target.value)}
                      className="w-full bg-gray-950 text-white font-mono rounded-lg border border-gray-850 p-2 text-xs focus:ring-1 focus:ring-[#fa00ff] focus:border-[#fa00ff] outline-none font-bold placeholder-gray-700"
                      placeholder="e.g. EURUSD"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-black uppercase text-gray-500 mb-1">Session</label>
                    <select 
                      value={rapidSession}
                      onChange={(e) => setRapidSession(e.target.value)}
                      className="w-full bg-gray-950 text-white font-semibold rounded-lg border border-gray-850 p-2 text-xs focus:ring-1 focus:ring-[#fa00ff] focus:border-[#fa00ff] outline-none"
                    >
                      <option value="London">London Open</option>
                      <option value="New York">New York Open</option>
                      <option value="Asian">Asian Accumulation</option>
                      <option value="Sydney">Sydney Close</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[9px] font-black uppercase text-gray-500 mb-1">Outcome</label>
                    <select 
                      value={rapidOutcome}
                      onChange={(e) => setRapidOutcome(e.target.value as any)}
                      className="w-full bg-gray-950 text-white font-semibold rounded-lg border border-gray-850 p-2 text-xs focus:ring-1 focus:ring-[#fa00ff] focus:border-[#fa00ff] outline-none"
                    >
                      <option value="Win">Win (Reward Gained)</option>
                      <option value="Loss">Loss (Risk Deducted)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[9px] font-black uppercase text-gray-500 mb-1">{rapidOutcome === 'Win' ? 'R-Reward Ratio (RR)' : 'Risk Set (Loss)'}</label>
                    <input 
                      type="number" 
                      step="0.1"
                      min="0.1"
                      value={rapidOutcome === 'Win' ? rapidR : '1.0'}
                      disabled={rapidOutcome === 'Loss'}
                      onChange={(e) => setRapidR(e.target.value)}
                      className="w-full bg-gray-950 text-white font-mono font-bold rounded-lg border border-gray-850 p-2 text-xs focus:ring-1 focus:ring-[#fa00ff] focus:border-[#fa00ff] outline-none disabled:opacity-40"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[9px] font-black uppercase text-gray-500 mb-1">Replay Trade Note</label>
                  <input 
                    type="text" 
                    value={rapidNotes}
                    onChange={(e) => setRapidNotes(e.target.value)}
                    className="w-full bg-gray-950 text-white rounded-lg border border-gray-850 p-2 text-xs focus:ring-1 focus:ring-[#fa00ff] focus:border-[#fa00ff] outline-none placeholder-gray-700"
                    placeholder="Describe confluence (e.g. M15 Judas Peak sweep...)"
                    required
                  />
                </div>

                {/* Screenshot Upload Block */}
                <div className="space-y-2 border-t border-gray-850 pt-2 pb-1">
                  <span className="block text-[9px] font-black uppercase text-gray-500 tracking-wider">
                    {lang === 'am' ? 'የትሬድ ስክሪንሾት (Screenshot)' : 'Trade Screenshot / Chart Link'}
                  </span>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {/* File Dropzone / Paste container */}
                    <div className="relative">
                      {rapidScreenshotFile ? (
                        <div className="relative group rounded-lg overflow-hidden border border-gray-800 aspect-video bg-black flex items-center justify-center">
                          <img src={rapidScreenshotFile} alt="Preview" className="h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => setRapidScreenshotFile('')}
                            className="absolute top-1 right-1 bg-red-600/80 hover:bg-red-600 text-white p-1 rounded-md transition-all cursor-pointer opacity-0 group-hover:opacity-100"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <label className="flex flex-col items-center justify-center border border-dashed border-gray-850 hover:border-[#fa00ff]/50 rounded-lg p-3 bg-gray-950/45 cursor-pointer transition-all aspect-video select-none group text-center">
                          <UploadCloud className="w-5 h-5 text-gray-650 group-hover:text-[#fa00ff] transition-all mb-1" />
                          <span className="text-[9px] text-gray-500 font-bold group-hover:text-gray-300 transition-colors uppercase">
                            {lang === 'am' ? 'ምስል ምረጥ' : 'Upload File'}
                          </span>
                          <input 
                            type="file" 
                            accept="image/*"
                            onChange={handleScreenshotFileChange}
                            className="hidden" 
                          />
                        </label>
                      )}
                    </div>

                    {/* URL Input */}
                    <div className="flex flex-col justify-center space-y-2">
                      <div className="relative flex items-center bg-gray-950 border border-gray-850 rounded-lg px-2 w-full focus-within:border-[#fa00ff] transition-colors">
                        <Camera className="w-3.5 h-3.5 text-gray-600 mr-2 shrink-0" />
                        <input
                          type="text"
                          value={rapidScreenshotUrl}
                          onChange={(e) => setRapidScreenshotUrl(e.target.value)}
                          placeholder="Or url (e.g. tradingview.com/...)"
                          className="w-full bg-transparent border-none text-[10px] text-gray-300 py-2 outline-none font-mono"
                        />
                        {rapidScreenshotUrl && (
                          <button 
                            type="button" 
                            onClick={() => setRapidScreenshotUrl('')} 
                            className="text-gray-500 hover:text-white"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                      <p className="text-[8px] text-gray-600 leading-tight">
                        {lang === 'am' ? 'ፎቶ መምረጥ ወይም የ TradingView ሊንክ ማስገባት ይችላሉ።' : 'Pristine base64 local caching automatically aligns images to your system.'}
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-gradient-to-r from-purple-500 to-pink-500 font-black text-white rounded-xl text-xs uppercase tracking-wider hover:shadow-lg hover:shadow-purple-500/10 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ListPlus className="w-3.5 h-3.5" />
                  <span>Post Arena Trade</span>
                </button>
              </form>

              {/* Last 3 Logged backtests list */}
              {backtestArenaTrades.length > 0 && (
                <div className="space-y-2 pt-3 border-t border-gray-850 text-left">
                  <h4 className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Sync Logged Backtrends:</h4>
                  <div className="space-y-1.5">
                    {backtestArenaTrades.map((t, idx) => (
                      <div key={idx} className="bg-gray-950 border border-gray-850 p-2 rounded-lg flex items-center justify-between text-xs font-mono">
                        <div>
                          <span className={`${t.outcome === 'Win' ? 'text-emerald-400' : 'text-rose-500'} font-bold`}>{t.outcome === 'Win' ? 'WIN' : 'LOSS'}</span>
                          <span className="text-gray-400 ml-1.5 font-sans font-semibold">{t.pair}</span>
                        </div>
                        <div className="text-gray-400 text-[10px]">
                          {t.outcome === 'Win' ? `+${t.rr}R` : '-1.0R'}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Widget C: Psychology DNA Guard */}
            <div className="bg-gray-950/60 border border-gray-850 rounded-2xl p-4 text-left space-y-1">
              <span className="text-[9px] font-mono font-black text-rose-400 uppercase tracking-widest flex items-center gap-1">
                <ShieldAlert className="w-3 h-3 animate-pulse" /> Backtest Over-Trading Alert
              </span>
              <p className="text-[10px] text-gray-400 leading-normal">
                Backtesting can induce fatigue and dopamine loops. Keep backtest runs inside 2-hour boundaries to cultivate high-fidelity execution habits. Overeating replay loops decreases trade quality.
              </p>
            </div>
            
          </div>
        )}
      </div>

      <ReceiptZoomModal 
        isOpen={!!zoomImageSrc}
        imageSrc={zoomImageSrc || ''}
        onClose={() => setZoomImageSrc(null)}
        lang={lang}
      />
    </div>
  );
};
