import React, { useState, useEffect } from 'react';
import { ReceiptZoomModal } from './ReceiptZoomModal';
import { 
  UserCheck, 
  X, 
  Trash2, 
  Send, 
  RefreshCw, 
  Sliders, 
  Database, 
  AlertTriangle, 
  CheckCircle2, 
  MessageSquare, 
  Settings, 
  Activity, 
  FileText, 
  Clock, 
  Filter, 
  Check, 
  Smartphone, 
  Globe 
} from 'lucide-react';
import { 
  collection, 
  getDocs, 
  doc, 
  updateDoc, 
  deleteDoc, 
  addDoc, 
  setDoc,
  query, 
  orderBy, 
  where, 
  Timestamp 
} from 'firebase/firestore';

interface AdminPanelProps {
  db: any;
  lang: string;
  isFreeBacktestUnlocked?: boolean;
  onSetFreeBacktestUnlock?: (unlocked: boolean) => Promise<void> | void;
}

export function AdminPanel({ 
  db, 
  lang,
  isFreeBacktestUnlocked = false,
  onSetFreeBacktestUnlock
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'requests' | 'support' | 'analytics' | 'config' | 'audit' | 'backtest'>('requests');
  const [allTrades, setAllTrades] = useState<any[]>([]);
  
  // Data State
  const [requests, setRequests] = useState<any[]>([]);
  const [supportTickets, setSupportTickets] = useState<any[]>([]);
  const [globalStats, setGlobalStats] = useState<any>({
    totalTrades: 0,
    winRate: '0.0',
    netProfit: 0,
    topMistake: 'None',
    topStrategy: 'None',
    sniperCount: 0,
    scalperCount: 0
  });

  // UI States
  const [loading, setLoading] = useState(false);
  const [submittingReply, setSubmittingReply] = useState<string | null>(null);
  const [ticketReplyText, setTicketReplyText] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'unverified' | 'denied'>('all');
  
  // Custom manual request state
  const [newReqName, setNewReqName] = useState('');
  const [newReqEmail, setNewReqEmail] = useState('');
  const [newReqPhone, setNewReqPhone] = useState('');
  const [newReqReason, setNewReqReason] = useState('forex trading');
  const [showAddModal, setShowAddModal] = useState(false);
  const [backtestSearch, setBacktestSearch] = useState('');
  const [expandedReceiptId, setExpandedReceiptId] = useState<string | null>(null);
  const [zoomImageSrc, setZoomImageSrc] = useState<string | null>(null);

  // EmailJS Storage Credentials
  const [serviceId, setServiceId] = useState(() => localStorage.getItem('emailjs-service-id') || '');
  const [templateId, setTemplateId] = useState(() => localStorage.getItem('emailjs-template-id') || '');
  const [pubKey, setPubKey] = useState(() => localStorage.getItem('emailjs-public-key') || '');
  const [configSuccess, setConfigSuccess] = useState(false);

  // Load Data
  const fetchData = async () => {
    if (!db) return;
    setLoading(true);
    try {
      // 1. Fetch Access Requests
      const reqSnap = await getDocs(query(collection(db, 'access_requests'), orderBy('requestedAt', 'desc')));
      const loadedReqs = reqSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setRequests(loadedReqs);

      // 2. Fetch Support Tickets
      const ticketSnap = await getDocs(query(collection(db, 'support_messages'), orderBy('createdAt', 'desc')));
      const loadedTickets = ticketSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setSupportTickets(loadedTickets);

      // 3. Aggregate Statistics from Trades
      const tradeSnap = await getDocs(collection(db, 'trades'));
      const tradesData = tradeSnap.docs.map(doc => doc.data());
      setAllTrades(tradesData);
      
      if (tradesData.length > 0) {
        let wins = 0;
        let net = 0;
        const mistakeCounts: Record<string, number> = {};
        const strategyCounts: Record<string, number> = {};
        let snipers = 0;
        let scalpers = 0;

        tradesData.forEach((t: any) => {
          // Win/P&L calculations
          const isWin = t.outcome === 'TP Hit' || t.outcome === 'Partial TP' || t.outcome === 'Win';
          if (isWin) wins++;
          
          const riskVal = parseFloat(t.risk) || 0;
          const rrVal = parseFloat(t.rr) || 0;
          if (isWin) {
            net += (riskVal * rrVal);
          } else if (t.outcome === 'SL Hit' || t.outcome === 'Loss') {
            net -= riskVal;
          }

          // Mistakes
          const mistake = t.mistake || 'None';
          if (mistake !== 'None') {
            mistakeCounts[mistake] = (mistakeCounts[mistake] || 0) + 1;
          }

          // Strategy
          const strategy = t.strategy || 'None';
          if (strategy !== 'None') {
            strategyCounts[strategy] = (strategyCounts[strategy] || 0) + 1;
            
            const lowerStrat = strategy.toLowerCase();
            if (lowerStrat.includes('sniper') || lowerStrat.includes('h4') || lowerStrat.includes('daily')) {
              snipers++;
            } else if (lowerStrat.includes('scalp') || lowerStrat.includes('m1') || lowerStrat.includes('m5') || lowerStrat.includes('m15')) {
              scalpers++;
            }
          }
        });

        // Top Mistake
        let topMistake = 'None';
        let topMistakeCount = 0;
        Object.entries(mistakeCounts).forEach(([m, c]) => {
          if (c > topMistakeCount) {
            topMistake = m;
            topMistakeCount = c;
          }
        });

        // Top Strategy
        let topStrategy = 'None';
        let topStrategyCount = 0;
        Object.entries(strategyCounts).forEach(([s, c]) => {
          if (c > topStrategyCount) {
            topStrategy = s;
            topStrategyCount = c;
          }
        });

        setGlobalStats({
          totalTrades: tradesData.length,
          winRate: ((wins / tradesData.length) * 100).toFixed(1),
          netProfit: net,
          topMistake,
          topStrategy,
          sniperCount: snipers,
          scalperCount: scalpers
        });
      } else {
        setGlobalStats({
          totalTrades: 0,
          winRate: '0.0',
          netProfit: 0,
          topMistake: 'None',
          topStrategy: 'None',
          sniperCount: 0,
          scalperCount: 0
        });
      }
    } catch (error) {
      console.error("Error loading Admin Data from Firestore:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [db]);

  // Toggle User Backtest Access status (Admin control specifically for users who paid)
  const handleToggleUserBacktestAccess = async (req: any) => {
    if (!db) return;
    try {
      const nextVal = !req.isFreeBacktestUnlocked;
      
      const updateData: any = {
        isFreeBacktestUnlocked: nextVal
      };
      if (nextVal) {
        updateData.backtestRequestStatus = 'approved';
      } else {
        updateData.backtestRequestStatus = 'none';
        updateData.backtestUnlockRequested = false;
        updateData.backtestReceiptUrl = '';
      }

      // 1. Update the access_requests collection
      await updateDoc(doc(db, 'access_requests', req.id), updateData);

      // 2. Update the users/{userId}/config/dashboard collection
      if (req.email) {
        const userSlug = req.email.toLowerCase().replace(/[^a-zA-Z0-9_.-]/g, "_");
        await setDoc(
          doc(db, 'users', userSlug, 'config', 'dashboard'),
          { isFreeBacktestUnlocked: nextVal },
          { merge: true }
        );
      }

      // 3. Update local state in AdminPanel
      setRequests(prev => prev.map(r => r.id === req.id ? { ...r, ...updateData } : r));

      // 4. Send elegant Telegram alert
      const token = '8774554933:AAFKuoXBgfUjR6mOhtoZTGyUUY_z-r9zXmg';
      const chatId = '1008449162';
      const statusText = nextVal ? '🔓 <b>Free Backtest Chart Unlocked (Paid)</b>' : '🔒 <b>Free Backtest Chart Locked (Free Tier)</b>';
      const tgText = `${statusText}\n\n👤 <b>Name:</b> ${req.name}\n📧 <b>Email:</b> ${req.email}\n💳 <b>Tier Status:</b> ${nextVal ? 'Premium Paid Access Activated' : 'Standard Free Tier Restored'}`;
      fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text: tgText, parse_mode: 'HTML' })
      }).catch(() => {});

    } catch (e: any) {
      alert(`Error toggling user backtest access: ${e.message}`);
    }
  };

  // Reject a student backtest unlock request (Admin control)
  const handleRejectUserBacktestRequest = async (req: any) => {
    if (!db) return;
    try {
      await updateDoc(doc(db, 'access_requests', req.id), {
        backtestUnlockRequested: false,
        backtestRequestStatus: 'rejected',
        backtestReceiptUrl: ''
      });

      setRequests(prev => prev.map(r => r.id === req.id ? { 
        ...r, 
        backtestUnlockRequested: false, 
        backtestRequestStatus: 'rejected',
        backtestReceiptUrl: '' 
      } : r));

      setExpandedReceiptId(null);
    } catch (e: any) {
      alert(`Error rejecting backtest request: ${e.message}`);
    }
  };

  // Approve Access Request Function
  const handleApproveRequest = async (id: string, name: string) => {
    if (!db) return;
    try {
      // Generate approved code with premium 1C stamp
      const randomCodeSuffix = String(Math.floor(1000 + Math.random() * 9000));
      const approvedCode = `1C-${name.replace(/\s+/g, '').toUpperCase().slice(0, 5)}-${randomCodeSuffix}`;

      await updateDoc(doc(db, 'access_requests', id), {
        status: 'approved',
        code: approvedCode,
        approvedAt: new Date()
      });

      // Update local state smoothly
      setRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'approved', code: approvedCode } : r));

      // Push Telegram notification if webhook logic exists
      const token = '8774554933:AAFKuoXBgfUjR6mOhtoZTGyUUY_z-r9zXmg';
      const chatId = '1008449162';
      const tgText = `✅ <b>Access Approved Smoothly</b>\n\n👤 <b>Name:</b> ${name}\n🔑 <b>Access Code Assigned:</b> <code>${approvedCode}</code>`;
      fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text: tgText, parse_mode: 'HTML' })
      }).catch(() => {});

    } catch (e: any) {
      alert(`Approval error: ${e.message}`);
    }
  };

  // Deny Access Request Function
  const handleDenyRequest = async (id: string) => {
    if (!db) return;
    if (!window.confirm("Are you sure you want to deny this access request?")) return;
    try {
      await updateDoc(doc(db, 'access_requests', id), {
        status: 'denied',
        deniedAt: new Date()
      });
      setRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'denied' } : r));
    } catch (e: any) {
      alert(`Denial error: ${e.message}`);
    }
  };

  // Delete Request
  const handleDeleteRequest = async (id: string) => {
    if (!db) return;
    if (!window.confirm("Permanently delete this record? This action cannot be reversed.")) return;
    try {
      await deleteDoc(doc(db, 'access_requests', id));
      setRequests(prev => prev.filter(r => r.id !== id));
    } catch (e: any) {
      alert(`Deletion error: ${e.message}`);
    }
  };

  // Add Manual Custom Request
  const handleAddManualRequest = async () => {
    if (!db) return;
    if (!newReqName.trim() || !newReqEmail.trim()) {
      alert('Please enter Name and Email Address');
      return;
    }
    try {
      const randomCodeSuffix = String(Math.floor(1000 + Math.random() * 9000));
      const approvedCode = `1C-${newReqName.replace(/\s+/g, '').toUpperCase().slice(0, 5)}-${randomCodeSuffix}`;

      await addDoc(collection(db, 'access_requests'), {
        name: newReqName.trim(),
        email: newReqEmail.trim(),
        phone: newReqPhone.trim() || 'N/A',
        reason: newReqReason,
        status: 'approved',
        code: approvedCode,
        requestedAt: new Date(),
        approvedAt: new Date()
      });

      setShowAddModal(false);
      setNewReqName('');
      setNewReqEmail('');
      setNewReqPhone('');
      fetchData();
      alert('🎉 Manual request added and automatically approved!');
    } catch (e: any) {
      alert(`Manual insertion error: ${e.message}`);
    }
  };

  // Reply Support Message
  const handleSendReply = async (id: string) => {
    if (!db || !ticketReplyText.trim()) return;
    setSubmittingReply(id);
    try {
      await updateDoc(doc(db, 'support_messages', id), {
        reply: ticketReplyText.trim(),
        status: 'resolved',
        repliedAt: new Date()
      });

      setSupportTickets(prev => prev.map(t => t.id === id ? { ...t, reply: ticketReplyText.trim(), status: 'resolved' } : t));
      setTicketReplyText('');
      setSubmittingReply(null);
    } catch (e: any) {
      alert(`Reply failed: ${e.message}`);
      setSubmittingReply(null);
    }
  };

  // Resolve Ticket
  const handleResolveTicket = async (id: string) => {
    if (!db) return;
    try {
      await updateDoc(doc(db, 'support_messages', id), {
        status: 'resolved'
      });
      setSupportTickets(prev => prev.map(t => t.id === id ? { ...t, status: 'resolved' } : t));
    } catch (e: any) {
      alert(`Resolve failed: ${e.message}`);
    }
  };

  // Delete Ticket
  const handleDeleteTicket = async (id: string) => {
    if (!db) return;
    if (!window.confirm("Permanently delete this support ticket?")) return;
    try {
      await deleteDoc(doc(db, 'support_messages', id));
      setSupportTickets(prev => prev.filter(t => t.id !== id));
    } catch (e: any) {
      alert(`Delete failed: ${e.message}`);
    }
  };

  // Save Config Settings
  const handleSaveConfig = () => {
    localStorage.setItem('emailjs-service-id', serviceId.trim());
    localStorage.setItem('emailjs-template-id', templateId.trim());
    localStorage.setItem('emailjs-public-key', pubKey.trim());
    setConfigSuccess(true);
    setTimeout(() => setConfigSuccess(false), 3000);
  };

  // Developer Database Seeding Sandbox
  const handleDatabaseSeed = async () => {
    if (!db) {
      alert('offline database! Cannot seed.');
      return;
    }
    if (!window.confirm('This will insert 3 mock access requests, 3 support tickets, and 4 simulated trades into Firestore for full system analytics evaluation. Proceed?')) return;
    try {
      setLoading(true);

      // Seed Access Requests
      const reqsToSeed = [
        { name: 'Mikias Girma', email: 'mikias@onetrade.net', phone: '+251 912 3456 78', reason: 'forex trading', status: 'unverified', code: '', requestedAt: new Date(Date.now() - 4 * 3600000) },
        { name: 'Helen Kebede', email: 'helen.keb@gmail.com', phone: '+251 933 8811 22', reason: 'backtesting', status: 'pending', code: '', requestedAt: new Date(Date.now() - 10 * 3600000) },
        { name: 'Brook Solomon', email: 'brook.solomon@trade.io', phone: '+251 905 4433 22', reason: 'learning', status: 'approved', code: '1C-BROOK-8921', requestedAt: new Date(Date.now() - 2 * 86400000), approvedAt: new Date() },
      ];

      for (const item of reqsToSeed) {
        await addDoc(collection(db, 'access_requests'), item);
      }

      // Seed Support Messages
      const messagesToSeed = [
        { name: 'Mikias Girma', email: 'mikias@onetrade.net', message: 'እንደምን አላችሁ፣ ትሬዲንግቪው ላይ መለማመጃ እንዴት ነው የሚሰራው? (How does the TradingView Replay arena work?)', status: 'open', reply: '', createdAt: new Date() },
        { name: 'Helen Kebede', email: 'helen.keb@gmail.com', message: 'I love the customizable Pomodoro timer! Can we have custom background lofi audio files?', status: 'open', reply: '', createdAt: new Date(Date.now() - 2 * 3600000) },
        { name: 'Brook Solomon', email: 'brook.solomon@trade.io', message: 'The 30-Day challenge page with live calendar slots is magnificent, it keeps my mindset on high-alert.', status: 'resolved', reply: 'Excellent to hear Brook! Consistently discipline is the holy-grail.', createdAt: new Date(Date.now() - 24 * 3600000) },
      ];

      for (const msg of messagesToSeed) {
        await addDoc(collection(db, 'support_messages'), msg);
      }

      // Seed Simulated Trades
      const tradesToSeed = [
        { date: new Date(Date.now() - 1 * 86400000).toISOString().slice(0, 10), pair: 'GBPUSD', outcome: 'TP Hit', risk: '100', rr: '3.5', session: 'London', strategy: 'Sniper Daily OrderBlock Block', timeframes: 'D1/H4/M15', mistake: 'None', mindset: 'Disciplined / 🛡️ ተግሣጭ', notes: 'Perfect breakout off range bottom. Held with patience.', userEmail: 'onectrades@gmail.com' },
        { date: new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10), pair: 'EURUSD', outcome: 'SL Hit', risk: '100', rr: '2.0', session: 'New York', strategy: 'M5 Scalp Imbalance imbalance', timeframes: 'M30/M15/M1', mistake: 'FOMO Entry / 😰 ቀድሞ መግባት', mindset: 'Impatient / ⏳ ችኩል', notes: 'Chased the waterfall and got caught in a deep consolidation retest.', userEmail: 'onectrades@gmail.com' },
        { date: new Date(Date.now() - 3 * 86400000).toISOString().slice(0, 10), pair: 'XAUUSD', outcome: 'TP Hit', risk: '150', rr: '3.0', session: 'London', strategy: 'M15 Scalp Liquidity hunt', timeframes: 'H1/M15/M5', mistake: 'None', mindset: 'Confident / 😎 በራስ መተማመን', notes: 'London open sweeping internal range low into imbalance fill.', userEmail: 'onectrades@gmail.com' },
        { date: new Date(Date.now() - 4 * 86400000).toISOString().slice(0, 10), pair: 'USDJPY', outcome: 'TP Hit', risk: '50', rr: '4.0', session: 'Tokyo', strategy: 'Sniper Daily Fibonacci level', timeframes: 'W1/D1/H1', mistake: 'None', mindset: 'Disciplined / 🛡️ ተግሣጭ', notes: 'Perfect entry on Weekly retest point. 50% fib trace perfectly aligned.', userEmail: 'onectrades@gmail.com' },
      ];

      for (const t of tradesToSeed) {
        await addDoc(collection(db, 'trades'), t);
      }

      await fetchData();
      alert('🎉 Firestore database populated successfully with rich analytics models!');
    } catch (err: any) {
      alert(`Database seeding failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Filters
  const filteredRequests = requests.filter(r => {
    if (statusFilter === 'all') return true;
    return r.status === statusFilter;
  });

  return (
    <div className="space-y-8 animate-fadeIn" id="admin-panel-viewport">
      
      {/* HEADER BAR */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-gray-950/60 p-6 border border-gray-850 rounded-2xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-pulse" />
            <h2 className="text-xs font-black text-orange-400 uppercase tracking-widest">
              {lang === 'am' ? '🛡️ ሲስተም አስተዳዳሪ ኮንሶል' : 'System Administration Console'}
            </h2>
          </div>
          <h1 className="text-3xl font-black text-white mt-1">
            OneCTrades Control Room
          </h1>
          <p className="text-xs text-gray-400 mt-1 leading-relaxed">
            {lang === 'am' 
              ? 'የተጠቃሚዎችን የፍቃድ ቁልፎች ያስተዳድሩ፣ ድጋፍ ይስጡ፣ የመረጃ ትንተናዎችን ይገምግሙ እና EmailJS ኢንተግሬሽን ይቆጣጠሩ።'
              : 'Direct user access permissions, review support inquiries, audit community trading profiles, and adjust gateway parameters.'
            }
          </p>
        </div>

        <div className="flex gap-2.5 flex-wrap">
          <button 
            onClick={fetchData}
            className="flex items-center gap-2 px-4 py-2.5 bg-gray-900 border border-gray-800 hover:border-gray-700 hover:bg-gray-850 rounded-xl text-xs font-bold text-gray-200 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-orange-400' : ''}`} />
            {lang === 'am' ? 'ማደሻ (Sync)' : 'Sync Real-Time'}
          </button>
          <button 
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-emerald-600 font-bold text-xs text-gray-950 rounded-xl hover:shadow-lg hover:shadow-emerald-500/10 transition-all"
          >
            {lang === 'am' ? '+ ፍቃድ በእጅ ጨምር' : '+ Add Approved Passcode'}
          </button>
        </div>
      </div>

      {/* TABS CONTAINER */}
      <div className="flex bg-gray-950 p-1 border border-gray-850 rounded-xl gap-1 overflow-x-auto select-none scrollbar-thin">
        {[
          { id: 'requests', label: lang === 'am' ? '🔑 የፍቃድ መጠየቂያዎች' : 'Access Requests', icon: UserCheck, count: requests.filter(r=>r.status==='pending' || r.status==='unverified').length },
          { id: 'support', label: lang === 'am' ? '💬 የድጋፍ መስጫ' : 'Support Tickets', icon: MessageSquare, count: supportTickets.filter(t=>t.status==='open').length },
          { id: 'audit', label: lang === 'am' ? '🧠 የትሬደርስ ኦዲት ሰሌዳ' : 'Traders Mindset Audits', icon: FileText, count: null },
          { id: 'analytics', label: lang === 'am' ? '📈 የሲስተም አጠቃላይ እይታ' : 'Journal Analytics', icon: Activity, count: null },
          { id: 'backtest', label: lang === 'am' ? '📊 ነጻ ባክቴስት' : 'Free Backtest Chart', icon: Globe, count: null },
          { id: 'config', label: lang === 'am' ? '⚙️ ሲስተም ቅንብሮች' : 'SMTP/Systems Setup', icon: Settings, count: null }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-5 py-3 rounded-lg text-xs font-bold transition-all shrink-0 uppercase tracking-wider ${
                activeTab === tab.id 
                  ? 'bg-orange-500 text-gray-950 shadow-md shadow-orange-500/10 font-black' 
                  : 'text-gray-400 hover:text-white hover:bg-gray-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.count !== null && tab.count > 0 && (
                <span className="ml-1 bg-rose-500 text-white rounded-full text-[10px] px-2 py-0.5 animate-pulse">
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* MAIN VIEW CONTENTS */}
      {loading && requests.length === 0 && (
        <div className="flex flex-col items-center justify-center p-12 bg-gray-950/40 rounded-2xl border border-gray-850">
          <RefreshCw className="w-10 h-10 text-orange-500 animate-spin mb-3" />
          <p className="text-sm text-gray-400">Communicating with Firestore Database...</p>
        </div>
      )}

      {/* ── TAB CONTENT: ACCESS REQUESTS ── */}
      {activeTab === 'requests' && !loading && (
        <div className="space-y-6">
          
          {/* Filters Bar */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gray-950/40 p-4 border border-gray-850 rounded-xl font-semibold text-xs">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-orange-500" />
              <span className="text-gray-400">Filter requests by status:</span>
            </div>
            <div className="flex gap-1 flex-wrap">
              {(['all', 'pending', 'unverified', 'approved', 'denied'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setStatusFilter(f)}
                  className={`px-3 py-1.5 rounded-lg border text-[11px] font-bold uppercase transition-all tracking-wider ${
                    statusFilter === f 
                      ? 'bg-orange-500/15 border-orange-500/30 text-orange-400' 
                      : 'border-transparent bg-gray-900 text-gray-400 hover:text-white'
                  }`}
                >
                  {f === 'all' ? 'All' : f} ({requests.filter(r => f === 'all' ? true : r.status === f).length})
                </button>
              ))}
            </div>
          </div>

          {/* REQUESTS LIST GRID */}
          {filteredRequests.length === 0 ? (
            <div className="text-center p-12 bg-gray-950/30 border border-gray-850 rounded-2xl">
              <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto mb-2 animate-bounce" />
              <p className="text-sm text-gray-200 font-bold">No requests found matching status: {statusFilter}</p>
              <p className="text-xs text-gray-500 mt-1">Submit requested entries in the login pane or use our Dev Seeder below.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredRequests.map((req) => {
                const isPending = req.status === 'pending';
                const isUnverified = req.status === 'unverified';
                const isApproved = req.status === 'approved';
                const isDenied = req.status === 'denied';

                return (
                  <div 
                    key={req.id} 
                    className={`bg-gray-950/60 p-5 rounded-2xl border transition-all hover:border-gray-800 ${
                      isPending ? 'border-amber-500/40 shadow-md shadow-amber-500/5' :
                      isUnverified ? 'border-cyan-500/30' :
                      isApproved ? 'border-emerald-500/30' : 'border-gray-900'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2 mb-3">
                      <div>
                        <h3 className="text-sm font-black text-white flex items-center gap-1.5">
                          {req.name}
                        </h3>
                        <p className="text-xs text-gray-400 font-mono mt-0.5">{req.email}</p>
                      </div>
                      <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-1 rounded-md border ${
                        isApproved ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
                        isPending ? 'bg-amber-500/10 border-amber-500/20 text-amber-500 animate-pulse' :
                        isUnverified ? 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400' :
                        'bg-rose-500/10 border-rose-500/20 text-rose-400'
                      }`}>
                        {req.status}
                      </span>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-gray-900 text-xs">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Phone Number:</span>
                        <span className="font-mono text-gray-300">{req.phone}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Intended focus:</span>
                        <span className="text-gray-300 italic">{req.reason}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Date requested:</span>
                        <span className="font-mono text-gray-400">
                          {req.requestedAt?.toMillis ? new Date(req.requestedAt.toMillis()).toLocaleString() : 'Date N/A'}
                        </span>
                      </div>
                      {req.otp && isUnverified && (
                        <div className="flex justify-between bg-cyan-500/5 p-1.5 rounded border border-cyan-500/10">
                          <span className="text-cyan-400 font-bold">Inbox Verification Code:</span>
                          <span className="font-mono font-black text-cyan-400 tracking-widest">{req.otp}</span>
                        </div>
                      )}
                      {isApproved && (
                        <div className="space-y-2">
                          <div className="flex justify-between bg-emerald-500/5 p-2 rounded border border-emerald-500/10">
                            <span className="text-emerald-400 font-bold">{lang === 'am' ? 'የተሰጠ ኮድ (Passcode):' : 'Assigned Passcode:'}</span>
                            <span className="font-mono font-black text-emerald-400 tracking-wider bg-emerald-500/10 px-2 rounded">{req.code}</span>
                          </div>
                          
                          <div className="flex justify-between items-center bg-gray-900/60 p-2.5 rounded-xl border border-gray-850">
                            <div className="flex flex-col text-left">
                              <span className="text-[11px] font-bold text-gray-300">📊 {lang === 'am' ? 'የባክቴስት ቻርት ፍቃድ' : 'Backtest Chart Access'}</span>
                              <span className="text-[9px] text-gray-500">{lang === 'am' ? 'ክፍያ የፈጸሙ ሰዎችን መክፈቻ' : 'Individual paid status'}</span>
                            </div>
                            <button
                              onClick={() => handleToggleUserBacktestAccess(req)}
                              className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all duration-300 flex items-center gap-1.5 ${
                                req.isFreeBacktestUnlocked 
                                  ? 'bg-fuchsia-500/15 border border-fuchsia-500/30 text-fuchsia-400 hover:bg-fuchsia-500/25 shadow-sm shadow-fuchsia-500/5' 
                                  : 'bg-gray-800 border border-gray-750 text-gray-400 hover:text-white hover:bg-gray-750'
                              }`}
                            >
                              {req.isFreeBacktestUnlocked ? (
                                <>
                                  <span className="w-1.5 h-1.5 bg-fuchsia-400 rounded-full animate-ping" />
                                  🔓 {lang === 'am' ? 'የተከፈተ (Paid)' : 'Unlocked (Paid)'}
                                </>
                              ) : (
                                <>
                                  <span className="w-1.5 h-1.5 bg-gray-500 rounded-full" />
                                  🔒 {lang === 'am' ? 'የተቆለፈ (Free)' : 'Locked (Free)'}
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Actions Row */}
                    <div className="flex justify-end gap-2.5 mt-5 pt-4 border-t border-gray-900">
                      <button 
                        onClick={() => handleDeleteRequest(req.id)}
                        className="p-2 bg-gray-900 border border-gray-800 hover:border-rose-950 hover:bg-rose-950/30 rounded-lg text-rose-500 transition-colors"
                        title="Delete record permanently"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      
                      {!isApproved && (
                        <>
                          <button 
                            onClick={() => handleDenyRequest(req.id)}
                            className="px-3 py-1.5 bg-gray-900 border border-gray-800 hover:border-amber-500/50 hover:text-amber-500 text-gray-400 font-bold rounded-lg text-xs transition-colors"
                          >
                            Deny Access
                          </button>
                          <button 
                            onClick={() => handleApproveRequest(req.id, req.name)}
                            className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-black rounded-lg text-xs shadow-md shadow-emerald-500/10 transition-all flex items-center gap-1"
                          >
                            <Check className="w-3.5 h-3.5" /> Approve & Generate
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── TAB CONTENT: SUPPORT TICKETS ── */}
      {activeTab === 'support' && !loading && (
        <div className="space-y-6">
          <div className="p-4 bg-gray-950/40 border border-gray-850 rounded-xl flex items-center justify-between text-xs font-semibold">
            <span className="text-gray-400">Total tickets gathered:</span>
            <span className="font-mono text-white bg-gray-900 px-2.5 py-1 rounded-lg border border-gray-800 font-bold">
              {supportTickets.length} ({supportTickets.filter(t=>t.status==='open').length} Open)
            </span>
          </div>

          {supportTickets.length === 0 ? (
            <div className="text-center p-12 bg-gray-950/30 border border-gray-850 rounded-2xl">
              <MessageSquare className="w-8 h-8 text-orange-500 mx-auto mb-2 animate-bounce" />
              <p className="text-sm text-gray-200 font-bold">No support messages on record.</p>
              <p className="text-xs text-gray-500 mt-1">Any tickets submitted by traders in the "About" center sync here instantly.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {supportTickets.map((t) => {
                const isOpen = t.status === 'open' || !t.status;
                return (
                  <div 
                    key={t.id} 
                    className={`bg-gray-950/60 p-6 rounded-2xl border transition-all ${
                      isOpen ? 'border-amber-600/30 shadow-lg shadow-orange-500/5' : 'border-gray-900'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4">
                      <div>
                        <h3 className="text-sm font-black text-gray-100 flex items-center gap-2">
                          👤 {t.name}
                        </h3>
                        <p className="text-xs text-gray-400 font-mono mt-0.5">📧 {t.email}</p>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded border ${
                          isOpen ? 'bg-amber-500/10 border-amber-500/20 text-amber-500 animate-pulse' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                        }`}>
                          {t.status === 'resolved' ? '✅ Resolved' : '⚡ Open Ticket'}
                        </span>
                        <span className="text-[10px] text-gray-500 font-mono">
                          {t.createdAt?.toMillis ? new Date(t.createdAt.toMillis()).toLocaleString() : 'Date N/A'}
                        </span>
                      </div>
                    </div>

                    <div className="bg-gray-950/80 p-4 rounded-xl border border-gray-900 text-xs text-gray-200 leading-relaxed mb-4 whitespace-pre-wrap italic">
                      " {t.message} "
                    </div>

                    {t.reply && (
                      <div className="bg-emerald-500/5 p-4 rounded-xl border border-emerald-500/10 text-xs leading-relaxed mb-4">
                        <p className="text-emerald-400 font-black mb-1 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> ONECTRADES SUPPORT Response:
                        </p>
                        <p className="text-gray-300 italic">{t.reply}</p>
                      </div>
                    )}

                    {/* Ticket control interface */}
                    <div className="pt-4 border-t border-gray-900 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div className="flex gap-2 w-full md:w-auto">
                        <button 
                          onClick={() => handleDeleteTicket(t.id)}
                          className="p-2.5 bg-gray-900 border border-gray-800 hover:border-rose-950 hover:bg-rose-950/30 rounded-xl text-rose-500 transition-colors"
                          title="Delete ticket"
                        >
                          <Trash2 className="w-4.5 h-4.5" />
                        </button>
                        {isOpen && (
                          <button 
                            onClick={() => handleResolveTicket(t.id)}
                            className="px-3 py-1.5 bg-gray-900 border border-gray-800 hover:border-emerald-500 hover:text-emerald-400 text-gray-300 font-bold rounded-xl text-xs transition-colors"
                          >
                            Mark Resolved
                          </button>
                        )}
                      </div>

                      {isOpen && (
                        <div className="flex w-full md:w-auto max-w-lg flex-1 gap-2">
                          <input 
                            type="text"
                            placeholder="Type response and send..."
                            value={ticketReplyText}
                            onChange={(e) => setTicketReplyText(e.target.value)}
                            className="flex-1 bg-gray-950 border border-gray-800 text-gray-100 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-orange-500 font-semibold"
                          />
                          <button 
                            onClick={() => handleSendReply(t.id)}
                            disabled={submittingReply === t.id}
                            className="px-4 py-2.5 bg-orange-500 text-gray-950 rounded-xl hover:bg-orange-400 font-black text-xs transition-all flex items-center gap-1 shadow-md shadow-orange-500/10 shrink-0"
                          >
                            {submittingReply === t.id ? (
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <>
                                <Send className="w-3.5 h-3.5" /> Reply
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── TAB CONTENT: JOURNAL STATS & DEVS SEED ── */}
      {activeTab === 'analytics' && !loading && (
        <div className="space-y-6">
          
          {/* STATS BENTO GRID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div className="bg-gray-950/60 p-5 border border-gray-850 rounded-2xl">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Total Logged Trades</span>
              <p className="text-2xl font-black text-white font-mono mt-1.5">{globalStats.totalTrades} trades</p>
              <div className="mt-2 text-[10px] text-gray-400 italic">Total community journal volume.</div>
            </div>

            <div className="bg-gray-950/60 p-5 border border-gray-850 rounded-2xl">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Collective Win-Rate</span>
              <p className="text-2xl font-black text-emerald-400 font-mono mt-1.5">{globalStats.winRate}%</p>
              <div className="mt-2 text-[10px] text-gray-400 italic">Wins (TP hit) out of total trades.</div>
            </div>

            <div className="bg-gray-950/60 p-5 border border-gray-850 rounded-2xl">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Aggregated Net Profit</span>
              <p className={`text-2xl font-black font-mono mt-1.5 ${globalStats.netProfit >= 0 ? 'text-emerald-400' : 'text-rose-500'}`}>
                ${globalStats.netProfit.toFixed(2)}
              </p>
              <div className="mt-2 text-[10px] text-gray-400 italic">Derived off Risk size and RR multipliers.</div>
            </div>

            <div className="bg-gray-950/60 p-5 border border-gray-850 rounded-2xl">
              <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400">Top Psychology Mistake</span>
              <p className="text-md font-black text-rose-500 truncate mt-1.5">{globalStats.topMistake}</p>
              <div className="mt-2 text-[10px] text-gray-400 italic">The biggest leakage in traders mindset.</div>
            </div>

          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            
            <div className="bg-gray-950/60 p-6 border border-gray-850 rounded-2xl">
              <h3 className="text-xs font-black text-orange-400 uppercase tracking-widest mb-4">Tactical execution ratio</h3>
              <div className="flex justify-between text-xs font-mono font-bold text-gray-400 mb-2">
                <span>🎯 sniper setups ({globalStats.sniperCount})</span>
                <span>⚡ Scalps setups ({globalStats.scalperCount})</span>
              </div>
              
              <div className="w-full bg-gray-900 h-3 rounded-full flex overflow-hidden border border-gray-800">
                <div 
                  className="bg-emerald-500 h-full transition-all duration-500" 
                  style={{ 
                    width: `${(globalStats.sniperCount + globalStats.scalperCount) > 0 
                      ? (globalStats.sniperCount / (globalStats.sniperCount + globalStats.scalperCount)) * 100 
                      : 50}%` 
                  }} 
                />
                <div 
                  className="bg-amber-500 h-full transition-all duration-500" 
                  style={{ 
                    width: `${(globalStats.sniperCount + globalStats.scalperCount) > 0 
                      ? (globalStats.scalperCount / (globalStats.sniperCount + globalStats.scalperCount)) * 100 
                      : 50}%` 
                  }} 
                />
              </div>
              <p className="text-[10px] text-gray-500 mt-3 leading-relaxed italic">
                Evaluated off strategy labels containing "Sniper", "D1", "H4" versus labels containing "Scalp", "M15", "M5", "M1".
              </p>
            </div>

            <div className="bg-gray-950/60 p-6 border border-gray-800 rounded-2xl relative overflow-hidden flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-black text-orange-400 uppercase tracking-widest flex items-center gap-1.5 mb-2">
                  <Database className="w-4 h-4" /> Developer Sandbox Seeding
                </h3>
                <p className="text-xs text-gray-400 leading-relaxed mb-4">
                  Easily seed sample access requests, client support questions, and multiple psychological journals models directly into Firestore to live test.
                </p>
              </div>

              <button 
                onClick={handleDatabaseSeed}
                className="w-full py-3 bg-gray-900 hover:bg-gray-850 text-gray-300 hover:text-white border border-gray-800 hover:border-orange-500/40 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-orange-500/5 cursor-pointer"
              >
                🌱 Seed Rich Playground Data
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ── TAB CONTENT: MINDSET AUDITING ── */}
      {activeTab === 'audit' && !loading && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-gray-950 via-[#0a001a]/40 to-gray-950 p-6 rounded-2xl border border-gray-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <span className="text-[10px] uppercase font-black tracking-widest text-[#fa00ff] font-mono">Trader Psyche Surveillance Terminal</span>
              <h1 className="text-2xl font-black text-white mt-1">Traders Mindset Audits</h1>
              <p className="text-xs text-gray-400 mt-1 max-w-2xl">
                Observe, monitor, and audit community-wide psychological journals list. Spot overtrading patterns, listen to recorded audio confessions, and analyse emotional leakages.
              </p>
            </div>
            <div className="bg-[#fa00ff]/5 border border-[#fa00ff]/20 px-4 py-2.5 rounded-xl">
              <span className="text-[10px] font-mono font-bold text-[#fa00ff]">TOTAL AUDITED JOURNALS: {allTrades.length}</span>
            </div>
          </div>

          {allTrades.length === 0 ? (
            <div className="p-12 text-center bg-gray-901 bg-opacity-30 border border-gray-850 rounded-2xl">
              <span className="text-sm text-gray-500 font-bold">No registered journals in system database for auditing yet.</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {allTrades.map((t: any, idx: number) => {
                const emotionLabel = t.confessionEmotion || 'Satisfied / 😎 ሰላማዊ';
                const hasAudio = !!t.recordedAudioUrl;
                
                return (
                  <div key={idx} className="bg-gray-950 border border-gray-850 rounded-2xl p-5 hover:border-gray-750 transition-all space-y-4 shadow-lg text-left flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex justify-between items-start gap-2 border-b border-gray-850 pb-2.5">
                        <div className="truncate">
                          <span className="text-[9px] font-mono text-gray-400 block truncate">TRADER INSTANCE:</span>
                          <span className="text-xs font-bold text-gray-105 text-emerald-450 truncate block">{t.userEmail || 'onectrades@gmail.com'}</span>
                        </div>
                        <span className="text-[9px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded shrink-0">
                          {t.date || 'Today'}
                        </span>
                      </div>

                      {/* Financial info summary */}
                      <div className="grid grid-cols-3 gap-2 bg-gray-900 p-2.5 rounded-xl text-center border border-gray-850">
                        <div>
                          <span className="text-[8px] font-mono text-gray-500 uppercase block">Asset</span>
                          <span className="text-[11px] font-bold text-white font-mono">{t.pair || 'GOLD'}</span>
                        </div>
                        <div>
                          <span className="text-[8px] font-mono text-gray-500 uppercase block">Outcome</span>
                          <span className={`text-[11px] font-black font-mono ${t.outcome === 'Win' ? 'text-emerald-400' : 'text-rose-500'}`}>
                            {t.outcome === 'Win' ? 'WIN' : 'LOSS'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[8px] font-mono text-gray-500 uppercase block">R-Result</span>
                          <span className={`text-[11px] font-bold font-mono ${t.result >= 0 ? 'text-emerald-400' : 'text-rose-500'}`}>
                            {t.result >= 0 ? `+${t.result}R` : `${t.result}R`}
                          </span>
                        </div>
                      </div>

                      {/* Emotion & mood */}
                      <div className="space-y-1">
                        <span className="text-[9px] font-mono text-gray-400 uppercase">Mental State / Mood Mode:</span>
                        <div className="bg-gray-900 p-2.5 px-3 rounded-xl border border-gray-850 text-xs font-semibold text-gray-200">
                          {emotionLabel}
                        </div>
                      </div>

                      {/* Written Confession */}
                      {t.confessionText && (
                        <div className="space-y-1">
                          <span className="text-[9px] font-mono text-gray-400 uppercase">Written Mindset Confession:</span>
                          <div className="bg-gray-900/50 p-2.5 rounded-xl border border-gray-850/50 text-[11px] text-gray-350 italic max-h-24 overflow-y-auto leading-relaxed">
                            "{t.confessionText}"
                          </div>
                        </div>
                      )}

                      {/* Notes / Technical info */}
                      {t.notes && (
                        <div className="space-y-1">
                          <span className="text-[9px] font-mono text-gray-400 uppercase">Trade Notes:</span>
                          <div className="text-[11px] text-gray-400 truncate">
                            {t.notes}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Recorded Audio Element */}
                    {hasAudio && (
                      <div className="pt-3 border-t border-gray-850 mt-3 space-y-1.5">
                        <span className="text-[9px] font-mono text-[#fa00ff] uppercase tracking-wider block">🎙️ Audio Confession Memo:</span>
                        <audio 
                          src={t.recordedAudioUrl} 
                          controls 
                          className="w-full h-8 outline-none rounded-lg bg-gray-900"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── TAB CONTENT: CONFIG & EMAILJS ── */}
      {activeTab === 'config' && !loading && (
        <div className="bg-gray-950/60 p-6 border border-gray-850 rounded-2xl max-w-2xl space-y-6">
          <div>
            <h3 className="text-xs font-black text-orange-400 uppercase tracking-widest flex items-center gap-1">
              <Sliders className="w-4 h-4" /> SMTP Email Delivery Config
            </h3>
            <p className="text-xs text-gray-400 mt-1">
              Connect your professional EmailJS service template to automate the dispatch of 6-digit OTP codes. Setting this triggers live emails instead of simulated dev logs.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">EmailJS Service ID</label>
              <input 
                type="text"
                placeholder="service_xxxxx"
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value)}
                className="w-full bg-gray-950 border border-gray-800 focus:border-orange-500 text-gray-200 rounded-xl px-4 py-3 text-xs outline-none font-semibold"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">EmailJS Template ID</label>
              <input 
                type="text"
                placeholder="template_xxxxx"
                value={templateId}
                onChange={(e) => setTemplateId(e.target.value)}
                className="w-full bg-gray-950 border border-gray-800 focus:border-orange-500 text-gray-200 rounded-xl px-4 py-3 text-xs outline-none font-semibold"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">EmailJS Public Key</label>
              <input 
                type="text"
                placeholder="public_xxxxx"
                value={pubKey}
                onChange={(e) => setPubKey(e.target.value)}
                className="w-full bg-gray-950 border border-gray-800 focus:border-orange-500 text-gray-200 rounded-xl px-4 py-3 text-xs outline-none font-semibold"
              />
            </div>

            {configSuccess && (
              <p className="text-xs text-emerald-400 font-bold animate-pulse">
                ✅ Credentials bound and persisted successfully! Live gateway active.
              </p>
            )}

            <button 
              onClick={handleSaveConfig}
              className="w-full py-4 bg-orange-500 text-gray-950 font-black text-xs rounded-xl hover:bg-orange-400 transition-all flex items-center justify-center gap-1 shadow-md shadow-orange-500/10 cursor-pointer"
            >
              💾 Save & Bind Credentials
            </button>
          </div>
        </div>
      )}

      {/* ── TAB CONTENT: FREE BACKTEST CHART ADMINISTRATION ── */}
      {activeTab === 'backtest' && !loading && (
        <div className="space-y-6 max-w-4xl animate-fadeIn">
          
          {/* Global Toggle Header and Card */}
          <div className="bg-gray-950/60 p-6 border border-gray-850 rounded-2xl space-y-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-fuchsia-500 animate-pulse" />
                <h3 className="text-xs font-black text-fuchsia-400 uppercase tracking-widest flex items-center gap-1">
                  📊 Global Free Backtest Chart Gateway
                </h3>
              </div>
              <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                {lang === 'am' 
                  ? 'ለሁሉም ተጠቃሚዎች በአንዴ የባክቴስት ቻርቱን መክፈት ወይም መቆለፍ ይችላሉ።' 
                  : 'Manage the global gate for the TradingView Replay Arena. Bypasses or restores payments instantly.'}
              </p>
            </div>

            {/* Big Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                onClick={() => onSetFreeBacktestUnlock?.(true)}
                className={`flex flex-col items-center justify-center p-6 rounded-xl border text-center transition-all cursor-pointer ${
                  isFreeBacktestUnlocked
                    ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 shadow-lg shadow-emerald-500/5'
                    : 'bg-gray-900/40 border-gray-850 text-gray-500 hover:text-emerald-400 hover:border-emerald-500/40'
                }`}
              >
                <span className="text-3xl mb-2">🔓</span>
                <span className="text-sm font-black uppercase tracking-wider">{lang === 'am' ? 'ሁሉም እንዲጠቀም ፍቀድ (Unlock Globally)' : 'Unlock Globally'}</span>
                <span className="text-[10px] text-gray-500 mt-1">
                  {lang === 'am' ? 'ለሁሉም ተማሪዎች ቻርቱን ክፍት ያደርገዋል' : 'Removes payment gates for all standard users'}
                </span>
                {isFreeBacktestUnlocked && (
                  <span className="mt-2 bg-emerald-500 text-gray-950 font-mono font-black text-[9px] px-2 py-0.5 rounded uppercase tracking-widest animate-pulse">
                    {lang === 'am' ? 'አሁን ክፍት ነው' : 'ACTIVE'}
                  </span>
                )}
              </button>

              <button
                onClick={() => onSetFreeBacktestUnlock?.(false)}
                className={`flex flex-col items-center justify-center p-6 rounded-xl border text-center transition-all cursor-pointer ${
                  !isFreeBacktestUnlocked
                    ? 'bg-rose-500/10 border-rose-500 text-rose-450 shadow-lg shadow-rose-500/5'
                    : 'bg-gray-900/40 border-gray-850 text-gray-500 hover:text-rose-400 hover:border-rose-500/40'
                }`}
              >
                <span className="text-3xl mb-2">🔒</span>
                <span className="text-sm font-black uppercase tracking-wider">{lang === 'am' ? 'ለሁሉም መልሰህ ቆልፍ (Lock Globally)' : 'Lock Globally'}</span>
                <span className="text-[10px] text-gray-500 mt-1">
                  {lang === 'am' ? 'አካውንታቸውን ያስከፈቱ ብቻ እንዲጠቀሙ ያደርጋል' : 'Restores paywalls; only paid users retain access'}
                </span>
                {!isFreeBacktestUnlocked && (
                  <span className="mt-2 bg-rose-500 text-white font-mono font-black text-[9px] px-2 py-0.5 rounded uppercase tracking-widest animate-pulse">
                    {lang === 'am' ? 'አሁን ተቆልፏል' : 'ACTIVE'}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Individual User Locks and Unlocks */}
          <div className="bg-gray-950/60 p-6 border border-gray-850 rounded-2xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-xs font-black text-amber-400 uppercase tracking-widest flex items-center gap-1">
                  👥 Individual Student Backtest Control
                </h3>
                <p className="text-xs text-gray-400 mt-1">
                  {lang === 'am' 
                    ? 'ለእያንዳንዱ ተማሪ ለብቻው የባክቴስት ቻርት ፍቃድ መክፈት ወይም መቆለፍ ይችላሉ።' 
                    : 'Grant or revoke personalized backtesting privileges for registered email slots.'}
                </p>
              </div>

              {/* Search Box */}
              <div className="w-full sm:w-64">
                <input
                  type="text"
                  placeholder={lang === 'am' ? 'በስም ወይም በኢሜይል ፈልግ...' : 'Search by name/email...'}
                  value={backtestSearch}
                  onChange={(e) => setBacktestSearch(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-850 text-xs px-3.5 py-2.5 rounded-xl outline-none focus:border-amber-500 text-gray-200"
                />
              </div>
            </div>

            {/* List of Users */}
            <div className="space-y-3">
              {requests
                .filter(r => r.status === 'approved')
                .filter(r => {
                  if (!backtestSearch) return true;
                  const term = backtestSearch.toLowerCase();
                  return (
                    (r.name && r.name.toLowerCase().includes(term)) ||
                    (r.email && r.email.toLowerCase().includes(term))
                  );
                })
                .map((req) => {
                  return (
                    <div key={req.id} className="bg-gray-900/30 p-4 border border-gray-850 rounded-xl hover:border-gray-800 transition-all space-y-3">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="text-xs font-black text-white">{req.name}</h4>
                            <span className="font-mono text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/10 px-1.5 py-0.5 rounded">
                              {req.code}
                            </span>
                            {req.backtestUnlockRequested && req.backtestRequestStatus === 'pending' && (
                              <span className="font-mono text-[9px] bg-amber-500/15 text-amber-400 border border-amber-500/30 px-1.5 py-0.5 rounded animate-pulse">
                                ⏱️ PENDING REQUEST / ክፍያ አረጋግጥ
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-gray-400 font-mono">{req.email}</p>
                        </div>

                        {/* Separate Unlock & Lock Buttons for Individual User */}
                        <div className="flex items-center gap-2 flex-wrap">
                          {req.backtestReceiptUrl && (
                            <button
                              onClick={() => setExpandedReceiptId(prev => prev === req.id ? null : req.id)}
                              className="flex items-center gap-1 px-3 py-2 bg-gray-950 hover:bg-gray-900 text-[10px] font-black tracking-wider uppercase text-gray-300 border border-gray-800 rounded-lg cursor-pointer transition-all"
                            >
                              🔍 {expandedReceiptId === req.id 
                                ? (lang === 'am' ? 'ሪሲት ዝጋ' : 'Hide Receipt') 
                                : (lang === 'am' ? 'ሪሲት እይ' : 'View Receipt')}
                            </button>
                          )}

                          <button
                            onClick={async () => {
                              if (!req.isFreeBacktestUnlocked) {
                                await handleToggleUserBacktestAccess(req);
                              }
                            }}
                            className={`flex items-center gap-1 px-3 py-2 rounded-lg border text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                              req.isFreeBacktestUnlocked
                                ? "bg-fuchsia-500 text-white border-fuchsia-400 shadow-md shadow-fuchsia-500/10"
                                : "bg-transparent text-fuchsia-400 border-gray-800 hover:bg-fuchsia-500/5 hover:text-fuchsia-300"
                            }`}
                          >
                            <span>🔓 {lang === 'am' ? 'ክፍት አድርግ' : 'Unlock User'}</span>
                          </button>
                          <button
                            onClick={async () => {
                              if (req.isFreeBacktestUnlocked) {
                                await handleToggleUserBacktestAccess(req);
                              }
                            }}
                            className={`flex items-center gap-1 px-3 py-2 rounded-lg border text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                              !req.isFreeBacktestUnlocked
                                ? "bg-gray-850 text-gray-400 border-gray-800"
                                : "bg-transparent text-gray-500 border-gray-800 hover:bg-rose-500/5 hover:text-rose-450 hover:border-rose-500/30"
                            }`}
                          >
                            <span>🔒 {lang === 'am' ? 'ቆልፍ' : 'Lock User'}</span>
                          </button>
                        </div>
                      </div>

                      {/* Expanded Receipt Viewer & Review Controls */}
                      {expandedReceiptId === req.id && req.backtestReceiptUrl && (
                        <div className="bg-gray-950/80 p-4 border border-gray-850 rounded-xl space-y-3 animate-fadeIn">
                          <p className="text-[10px] font-mono font-black uppercase text-gray-400 tracking-widest">
                            💳 {lang === 'am' ? 'የተማሪው የክፍያ ሪሲት Screenshot:' : 'Student Payment Receipt Screenshot:'}
                          </p>
                          <div 
                            onClick={() => setZoomImageSrc(req.backtestReceiptUrl)}
                            className="relative rounded-lg border border-gray-805 overflow-hidden bg-gray-900 p-1 max-w-sm cursor-zoom-in group hover:border-fuchsia-500/50 transition-colors"
                          >
                            <img 
                              src={req.backtestReceiptUrl} 
                              alt="Student Receipt" 
                              className="w-full h-64 object-contain rounded group-hover:scale-[1.02] transition-transform duration-300"
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <span className="bg-gray-950/80 text-[10px] font-mono font-black text-fuchsia-400 uppercase tracking-widest px-2.5 py-1 rounded-lg border border-fuchsia-500/20">
                                🔍 {lang === 'am' ? 'ለማጉላት ይጫኑ' : 'Click to Zoom / Open'}
                              </span>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={async () => {
                                if (!req.isFreeBacktestUnlocked) {
                                  await handleToggleUserBacktestAccess(req);
                                }
                                setExpandedReceiptId(null);
                              }}
                              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-black uppercase tracking-wider rounded-lg transition-all cursor-pointer flex items-center gap-1"
                            >
                              <span>✔️</span>
                              <span>{lang === 'am' ? 'አረጋግጥና አካውንቱን ክፈት' : 'Approve & Unlock'}</span>
                            </button>
                            <button
                              onClick={async () => {
                                await handleRejectUserBacktestRequest(req);
                              }}
                              className="px-3.5 py-2 bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-black uppercase tracking-wider rounded-lg transition-all cursor-pointer flex items-center gap-1"
                            >
                              <span>❌</span>
                              <span>{lang === 'am' ? 'እምቢ በል / አስወግድ' : 'Reject & Reset'}</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

              {requests.filter(r => r.status === 'approved').length === 0 && (
                <div className="text-center py-6 text-xs text-gray-500 italic">
                  {lang === 'am' ? 'ምንም የጸደቁ ተማሪዎች አልተገኙም።' : 'No approved students found in database.'}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: MANUAL PASSCODE CREATION ── */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-2xl relative animate-fadeIn">
            
            <button 
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-300"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-sm font-black text-white uppercase tracking-wider mb-4 flex items-center gap-1.5">
              🗝️ Approve Passcode Manually
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Trader Name</label>
                <input 
                  type="text"
                  placeholder="e.g. ABEBE"
                  value={newReqName}
                  onChange={(e) => setNewReqName(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 focus:border-emerald-500 text-gray-200 rounded-xl px-4 py-3 text-xs outline-none font-semibold uppercase"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Email Address</label>
                <input 
                  type="email"
                  placeholder="your@email.com"
                  value={newReqEmail}
                  onChange={(e) => setNewReqEmail(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 focus:border-emerald-500 text-gray-200 rounded-xl px-4 py-3 text-xs outline-none font-semibold"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Phone (Optional)</label>
                <input 
                  type="tel"
                  placeholder="+251 ..."
                  value={newReqPhone}
                  onChange={(e) => setNewReqPhone(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 focus:border-emerald-500 text-gray-200 rounded-xl px-4 py-3 text-xs outline-none font-semibold"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Focus reason</label>
                <select
                  value={newReqReason}
                  onChange={(e) => setNewReqReason(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-3 text-xs text-gray-100 outline-none focus:border-emerald-500 transition-all font-semibold"
                >
                  <option value="forex trading">📈 Forex Trading</option>
                  <option value="learning">📚 Learning to Trade</option>
                  <option value="backtesting">🔍 Backtesting Strategy</option>
                </select>
              </div>

              <button 
                onClick={handleAddManualRequest}
                className="w-full py-4 bg-emerald-500 text-gray-950 font-black text-xs rounded-xl hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/10 cursor-pointer"
              >
                🔐 Generate and Authorize Access
              </button>
            </div>
          </div>
        </div>
      )}

      <ReceiptZoomModal 
        isOpen={!!zoomImageSrc}
        imageSrc={zoomImageSrc || ''}
        onClose={() => setZoomImageSrc(null)}
        lang={lang}
      />

    </div>
  );
}
