import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, Shield, HelpCircle, Server, Code, TrendingUp, Lock, RefreshCw, 
  Layers, Award, Percent, Terminal, Heart, Sparkles, MessageSquare, 
  ChevronDown, ChevronUp, Check, Globe, Send, User, Brain, Star, Search, DollarSign, Clock, Filter
} from 'lucide-react';

interface AboutFaqCenterProps {
  lang: string;
  supportMsg: string;
  setSupportMsg: (msg: string) => void;
  sendSupportMsg: () => Promise<void>;
  supportStatus: string;
  supportHistory: any[];
}

export const AboutFaqCenter: React.FC<AboutFaqCenterProps> = ({
  lang,
  supportMsg,
  setSupportMsg,
  sendSupportMsg,
  supportStatus,
  supportHistory
}) => {
  const [faqSearch, setFaqSearch] = useState('');
  const [faqCategory, setFaqCategory] = useState<'all' | 'general' | 'risk' | 'ai' | 'technical'>('all');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  const [certName, setCertName] = useState('ONECTRADES Graduate');
  const [certTrack, setCertTrack] = useState('ELITE FUNDED LEVEL DISCIPLINE');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleDownloadCertificate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      const certCanvas = document.createElement('canvas');
      certCanvas.width = 1000;
      certCanvas.height = 700;
      const ctx = certCanvas.getContext('2d');
      if (!ctx) {
        setIsGenerating(false);
        return;
      }

      // Fill dark theme container border
      ctx.fillStyle = '#0b0f19'; // Midnight navy
      ctx.fillRect(0, 0, 1000, 700);

      // Luxury gold border line
      ctx.strokeStyle = '#c5a880';
      ctx.lineWidth = 14;
      ctx.strokeRect(20, 20, 960, 660);

      ctx.strokeStyle = '#8a6f44';
      ctx.lineWidth = 3;
      ctx.strokeRect(35, 35, 930, 630);

      // Golden decorative corner squares
      ctx.fillStyle = '#c5a880';
      ctx.fillRect(45, 45, 15, 15);
      ctx.fillRect(940, 45, 15, 15);
      ctx.fillRect(45, 640, 15, 15);
      ctx.fillRect(940, 640, 15, 15);

      // Header title
      ctx.shadowColor = 'rgba(197, 168, 128, 0.4)';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#c5a880';
      ctx.font = 'bold 36px "Inter", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('CERTIFICATE OF TRADING DISCIPLINE', 500, 130);

      ctx.shadowBlur = 0; // reset
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'normal 18px "Inter", sans-serif';
      ctx.fillText('THIS PRESTIGIOUS AWARD IS PROUDLY PRESENTED TO', 500, 195);

      // Student Name
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 42px "Inter", sans-serif';
      ctx.fillText(certName || 'ONECTRADES Student', 500, 260);

      // Divider line
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(350, 290);
      ctx.lineTo(650, 290);
      ctx.stroke();

      // Body description
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'italic 16px "Inter", sans-serif';
      ctx.fillText('For successfully conquering 300+ hours of focused backtesting, market analysis,', 500, 340);
      ctx.fillText('and displaying pristine execution and capital preservation under structural rule sets.', 500, 365);

      // Award details
      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 18px "JetBrains Mono", monospace';
      ctx.fillText(`ACCOMPLISHMENT: ${certTrack.toUpperCase()}`, 500, 420);

      ctx.fillStyle = '#c5a880';
      ctx.font = 'bold 16px "Inter", sans-serif';
      ctx.fillText('ACCREDITED BY ONECTRADES FUNDING LABS', 500, 455);

      // Gold circular seal representation
      ctx.strokeStyle = '#c5a880';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(500, 535, 40, 0, 2 * Math.PI);
      ctx.stroke();

      ctx.fillStyle = '#c5a880';
      ctx.beginPath();
      ctx.arc(500, 535, 32, 0, 2 * Math.PI);
      ctx.fill();

      // Draw seal ribbon
      ctx.fillStyle = '#8a6f44';
      ctx.beginPath();
      ctx.moveTo(480, 560);
      ctx.lineTo(465, 610);
      ctx.lineTo(485, 600);
      ctx.lineTo(495, 570);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(520, 560);
      ctx.lineTo(535, 610);
      ctx.lineTo(515, 600);
      ctx.lineTo(505, 570);
      ctx.fill();

      ctx.fillStyle = '#0b0f19';
      ctx.font = 'bold 10px "Inter", sans-serif';
      ctx.fillText('CERTIFIED', 500, 538);

      // Signatures / Dates
      ctx.fillStyle = '#64748b';
      ctx.font = 'normal 13px "Inter", sans-serif';
      
      // Left side: Head of risk
      ctx.fillText('________________________', 250, 560);
      ctx.fillStyle = '#ffffff';
      ctx.fillText('Head of Risk Allocation', 250, 580);
      ctx.fillStyle = '#64748b';
      ctx.font = 'italic 12px "Inter", sans-serif';
      ctx.fillText('ONECTRADES Risk Board', 250, 598);

      // Right side: Date of issue
      ctx.font = 'normal 13px "Inter", sans-serif';
      ctx.fillText('________________________', 750, 560);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`Date: ${new Date().toLocaleDateString()}`, 750, 580);
      ctx.fillStyle = '#64748b';
      ctx.fillText('Platform Accreditation', 750, 598);

      // Trigger instant client download
      const image = certCanvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `ONECTRADES_${certName.replace(/\s+/g, '_')}_Discipline_Certificate.png`;
      link.href = image;
      link.click();
      setIsGenerating(false);
    }, 800);
  };

  // Internationalized Core Titles and Translations
  const content = useMemo(() => {
    return {
      am: {
        title: "የመረጃ ማዕከል & FAQs",
        subtitle: "ONECTRADES ፕሮፌሽናል ትሬዲንግ አካዳሚ",
        searchPlaceholder: "ጥያቄዎችን እዚህ ይፈልጉ...",
        supportFormTitle: "ለአስተዳዳሪው ONECTRADES ቀጥታ መልዕክት መላኪያ",
        supportDescription: "የቴክኒክ ጥያቄ ካለዎት ወይም የዲሲፕሊን እገዛ ከፈለጉ መልዕክትዎን እዚህ ያስገቡ።",
        faqAll: "සියሉም",
        faqGeneral: "አጠቃላይ",
        faqRisk: "ሪስክ & ሂሳብ",
        faqAi: "AI ኮች & ክርክር",
        faqTech: "ቴክኒካል"
      },
      en: {
        title: "Information Hub & FAQs",
        subtitle: "ONECTRADES Professional Trading Arena",
        searchPlaceholder: "Search technical FAQs, formulas, endpoints...",
        supportFormTitle: "Active Dispatch to Administrator ONECTRADES",
        supportDescription: "Connect with platform risk manager and founder ONECTRADES to resolve account verification, code audits, or structural lockups.",
        faqAll: "All Topics",
        faqGeneral: "General",
        faqRisk: "Risk & Capital",
        faqAi: "AI Co-Pilot",
        faqTech: "Technical"
      }
    }[lang === 'am' ? 'am' : 'en'];
  }, [lang]);

  // Comprehensive, Technical FAQ Dataset
  const faqData = useMemo(() => {
    return [
      {
        category: "general",
        q_en: "What makes ONECTRADES different from traditional spreadsheets or diaries?",
        q_am: "ONECTRADES ከሌሎች ተራ የትሬዲንግ መዝገቦች ወይም ስፒሬድሺቶች በምን ይለያል?",
        a_en: "Standard spreadsheets treat trading as mere statistical logging, neglecting the core human component: psychological self-preservation. ONECTRADES bridges this gap by compiling your logged compliance logs into a real-time, physical 'Trading Kingdom' visual simulation. A rule-compliant trade constructs and fortifies a visual citadel, while a single impulsive behavior triggers structural decay and layout penalties, forcing you to visually experience the consequences of risk violation.",
        a_am: "ተራ መዝገቦች ስሌቶችን ብቻ የሚሰበስቡ ሲሆን፣ ትልቁን እና ዋናውን የስነ-ልቦና ተፅእኖ ግምት ውስጥ አያስገቡም። ONECTRADES የራስዎን 'Trading Kingdom (የትሬዲንግ መንግስት)' በመገንባት የአእምሮ ዝግጅትዎን በምስል ያሳያል። ህግ አክብረው ሲገበያዩ ከተማዎ እየጠነከረች ሲሄድ ፤ ህግ ሲጥሱ ግን ወዲያውኑ ትፈርሳለች።",
        icon: Sparkles
      },
      {
        category: "risk",
        q_en: "How does the Position Size Calculator enforce structural lot precision?",
        q_am: "የፖዚሽን ሳይዝ ካልኩሌተር እንዴት ነው ትክክለኛውን የሎት መጠን (Lot Size) የሚወስነው?",
        a_en: "To secure absolute capital safety, our calculator employs fractional lot sizing matching specific cross-currency math. It reads your Account Balance, your designated absolute Risk Percentage (typically 1-2%), other structural parameters, and the exact Pip Stop Loss distance. Using exchange rate constants of the asset base, it outputs the fractional contract equivalent in standard lots (or mini/micro formats), removing all dangerous manual computation errors.",
        a_am: "የእኛ ካልኩሌተር የእርስዎን ቀሪ ሂሳብ፣ የስጋት መጠን (max 1-2%) እና የስቶፕ-ሎስ ርቀትን በማጣመር በየሰከንዱ ትክክለኛውን የሎት መጠን ያሰላል። ይህ በእጅ በማስላት የሚመጡ አደገኛ ስህተቶችን ያስቀራል።",
        icon: DollarSign
      },
      {
        category: "ai",
        q_en: "How does the AI Pre-Trade Debate (⚔️ AI Debate) validate my setups?",
        q_am: "የ AI ቅድመ-ትሬድ ክርክር (⚔️ AI Debate) እንዴት ነው የትሬድ አቀማመጤን የሚገመግመው?",
        a_en: "The Pre-Trade AI Debate engine compiles your current technical confluences (Timeframe Cascade, Risk-to-Reward Ratio, Session open times) paired with your recorded emotional confessions. Powered by the Google Gemini API, it runs a hard stress-test simulation, acting as a highly critical trading reviewer. It highlights potential liquidity traps, alerts you against unverified structures, and verdicts an objective confidence rating before you click buy/sell.",
        a_am: "የ AI ክርክር ሞተር የመረጧቸውን ቴክኒካዊ መመዘኛዎች (Timeframe Cascade, Session, Strategy) ከስሜትዎ ጋር በማጣመር በጀሚኒ ኤአይ በኩል ፈጣን ትንተና ያደርጋል። የገበያ ወጥመዶችን በመጠቆም ከመግባትዎ በፊት ተጨባጭ የጥንቃቄ ደረጃ እና ውሳኔ ይሰጥዎታል።",
        icon: Brain
      },
      {
        category: "technical",
        q_en: "Why does the News Engine feature an hourly 'cache-busting' algorithm?",
        q_am: "የቀጥታ የኢኮኖሚ ዜናዎች ለምንድነው በየሰዓቱ የሚታደሱት (Cache-Busting)?",
        a_en: "High-impact macro events require zero latency and maximum accuracy. To ensure traders are never viewing outdated or cached headlines, our dynamic scheduler appends a changing timestamp query directly to the Gemini API payload. This forces downstream servers and regional CDNs to skip static cache repositories entirely and compile fresh global economic calendars and translations in real-time.",
        a_am: "ከፍተኛ ተጽዕኖ ያላቸው ዜናዎች ቅጽበታዊ መሆን አለባቸው። የጀሚኒ የቀጥታ የዜና ሞተር የፓምፕ ዜናዎችን ያለምንም መዘግየት ቃል በቃል በየሰዓቱ አሮጌ መረጃዎችን በመሰረዝ (cache-busting) ሁልጊዜ አዲስ ዜናን ያቀርብልዎታል።",
        icon: Clock
      },
      {
        category: "risk",
        q_en: "What risk metrics does the platform compute to define 'Trading DNA'?",
        q_am: "የእኔን የትሬዲንግ ዘይቤ (Trading DNA) ለመወሰን ምን አይነት የሂሳብ ቀመሮች ጥቅም ላይ ይውላሉ?",
        a_en: "ONECTRADES analyzes and charts five core metrics: (1) System Win Rate, (2) Profit Factor (Gross Wins vs. Gross Losses), (3) Profit-to-Loss Expectancy Score, (4) Risk-adjusted reward averages (Avg RR), and (5) Drawdown Streaks (consecutive wins/losses). These metrics classify your pattern style into 'Sniper (high precision, low frequency)' or 'Scalper (rapid rotation)' and pinpoint precisely where you leak capital.",
        a_am: "ONECTRADES አምስት መሰረታዊ ስሌቶችን ይመረምራል፡- (1) ዊን-ሬት ፤ (2) ፕሮፊት ፋክተር (ጠቅላላ ትርፍ ሲካፈል ለጠቅላላ ኪሳራ) ፤ (3) ኤክስፔክታንሲ ስኮር (የስርዓትዎ የረጅም ጊዜ ትርፋማነት) ፤ (4) አማካኝ RR ፤ እና (5) ኪሳራዎችን ነው። ይህ የእርስዎን ትክክለኛ የትሬዲንግ ማንነት ያሳያል።",
        icon: Percent
      },
      {
        category: "technical",
        q_en: "How does the Free Backtest Chart replay system work?",
        q_am: "ነጻ የባክቴስት ቻርት (Free Backtest Chart) የመለማመጃ ስርዓት እንዴት ነው የሚሰራው?",
        a_en: "The Free Backtest Chart provides a high-fidelity workspace allowing you to replay past price candles bar-by-bar. This allows you to simulate historical trades, analyze patterns, use standard indicator layouts, and build manual muscle memory without risking live capital, ensuring complete structural mastery before stepping into live markets.",
        a_am: "ነጻ የባክቴስት ቻርት (Free Backtest Chart) ታሪካዊ ሻማዎችን ደረጃ በደረጃ በመጫወት ለመለማመድ የሚረዳ ድንቅ የስራ ቦታ ነው። ጠቋሚዎችንና የመሳያ መሳሪያዎችን በመጠቀም ያለምንም ካፒታል ስጋት ስትራቴጂዎን እንዲፈትሹ እና የስራ ፍጥነትዎን እንዲያዳብሩ ይረዳል።",
        icon: Terminal
      },
      {
        category: "general",
        q_en: "What are the hard-locked boundaries of the 30-Day Consistency challenge?",
        q_am: "የ 30 ቀን የዲሲፕሊን ውድድር (30-Day challenge) ደንቦች ምንድን ናቸው?",
        a_en: "Consistency is forged over true temporal progress. Therefore, the challenge calendar is strictly locked to GMT transitions. You cannot manually fast-forward challenge cells, double-log separate entries within one calendar day, or reverse past-day losses. To claim the 'Disciplined Master Badge' and download your calligraphic physical certificate, you must prove uninterrupted execution rules day-by-day.",
        a_am: "ዲሲፕሊን የሚገነባው በሂደት ስለሆነ የውድድሩ ቀን መቁጠሪያ በሰዓት ዞን የተቆለፈ ነው። በአንድ ቀን ሁለት ጊዜ መመዝገብ ወይም ወደኋላ ተመልሶ ታሪክ መቀየር አይቻልም። እውነተኛ የዲሲፕሊን የምስክር ወረቀት ለማግኘት ቀናትን በቅደም ተከተል ማጠናቀቅ አለብዎት።",
        icon: Award
      },
      {
        category: "technical",
        q_en: "Is my trading account database permanent or lost on browser reload?",
        q_am: "የእኔ የትሬድ መዝገቦች ዳታቤዝ ለዘላለም የሚቀመጥ ነው ወይስ በብሮውዘር ሪሎድ ይጠፋል?",
        a_en: "We implement a resilient dual-layer storage model. Your logged trades are cached immediately in your local client-side cache for high performance. Simultaneously, once authenticated via our interface, your records are automatically synchronized and securely persisted inside our real-time Google Cloud Firestore Database, preventing loss even if your device is reset.",
        a_am: "ደህንነቱ የተጠበቀ ድርብ ማከማቻ እንጠቀማለን። የእርስዎ መዝገቦች በብሮውዘርዎ ውስጥ በከፍተኛ ፍጥነት እንዲነበቡ ከመቀመጣቸው ባሻገር ፤ በቀጥታ በክላውድ ጎግል ፋየርቤዝ ዳታቤዝ (Google Cloud Firebase) ውስጥ ስለሚቀመጡ በጭራሽ አይጠፉም።",
        icon: Server
      },
      {
        category: "ai",
        q_en: "What is the role of the AI Emotional Audit and Journal Analysis?",
        q_am: "የ AI ስሜታዊ ኦዲት (AI Emotional Audit) ጥቅሙ ምንድነው?",
        a_en: "The AI Emotional Audit scans your trade entries, correlation-testing your self-reported emotions (FOMO, Revenge, Overconfidence, Anxiety) with physical statistical performance. Powered by Google Gemini 3.5, it exposes hidden leaks (e.g., confirming if FOMO trades drain 65% of your risk limits), guiding you to form systematic, objective feedback loops.",
        a_am: "የ AI ስሜታዊ ኦዲት የሚመዘግቧቸውን ስሜቶች (ፎሞ፣ ስግብግብነት፣ መበቀል፣ ጭንቀት) በመተንተን ከትክክለኛው ውጤት ጋር ያገናኛል። በጀሚኒ ረዳትነት ስነ-ልቦናዊ ስህተቶች የት ላይ ሪስክ እያባከኑ እንደሆነ በመለየት ራሳቸውን እንዲያርሙ እና የተረጋጋ የትሬዲንግ ስርዓት እንዲከተሉ ይረዳል።",
        icon: Brain
      },
      {
        category: "risk",
        q_en: "How does the Expectancy Score measure long-term mathematical viability?",
        q_am: "የኤክስፔክታንሲ ስኮር (Expectancy Score) እንዴት ነው ረጅም ጊዜ ትርፋማነቴን የሚገምተው?",
        a_en: "Expectancy Score is calculated via: (Win Rate * Average Win Size) - (Loss Rate * Average Loss Size). A positive score (> 0.2) means your setup edge generates consistent profit over large samples. A negative score indicates that despite any green trade streaks, you are mathematically aligned to lose capital due to poor risk-reward asymmetry.",
        a_am: "የኤክስፔክታንሲ ስኮር ቀመር፡ (Win Rate * Average Win) - (Loss Rate * Average Loss) ነው። ውጤቱ ከ 0.2 በላይ ሲሆን የገበያ መስተጋብርዎ በረጅም ጊዜ ውስጥ ውጤታማ እንደሆነ የሚያበስር ሲሆን፣ ከ 0 በታች ከሆነ ደግሞ በዕድል ቢያሸንፉ እንኳ በመጨረሻ መሰረታዊ ካፒታልዎን እንደሚያጡ ያሳያል።",
        icon: TrendingUp
      },
      {
        category: "general",
        q_en: "Is ONECTRADES free to use, and is my data secure?",
        q_am: "ONECTRADES በነጻ ነው የሚሰራው? እንዲሁም የእኔ መረጃ ደህንነቱ የተጠበቀ ነው?",
        a_en: "Yes, ONECTRADES is fully accessible. Any data you enter is stored directly in your local environment and securely synchronized inside our secure Firebase Firestore cloud repository if signed in. Your personal strategies, trades, and compliance logs are encrypted and never shared with third parties.",
        a_am: "አዎ፣ ONECTRADES በነጻ ሙሉ በሙሉ የሚገኝ ነው። የሚመዘግቡት መረጃ በብሮውዘርዎ ውስጥ እንዲሁም በፋየርቤዝ (Firebase) ውስጥ ደህንነቱ በተጠበቀ ሁኔታ ይመሳሰላል። የእርስዎ የትሬዲንግ ታሪኮች፣ ስትራቴጂዎችና ሚስጥሮች ለማንም ሶስተኛ ወገን አይጋሩም።",
        icon: Shield
      },
      {
        category: "ai",
        q_en: "How does the Google Gemini integration provide trading feedback on my mistakes?",
        q_am: "የጀሚኒ AI እርዳታ (Google Gemini integration) በምሰራቸው ስህተቶች ላይ እንዴት ነው ግብረ-መልስ የሚሰጠው?",
        a_en: "The AI Coach runs a multi-dimensional analysis on your logged mistakes (such as FOMO, revenge trading, or breaking position limits). When you request an Audit, it parses your historical outcomes, identifies the specific emotional triggers which correspond to your biggest Drawdowns, and presents practical psychological guidance to help you systemic-proof your routine.",
        a_am: "የ AI ረዳቱ በምታደርጓቸው ስህተቶች (ለምሳሌ ያለ ህግ መግባት፣ ስግብግብነት፣ ሪስክ አለመጠበቅ) ላይ ጥልቅ ግምገማ ያደርጋል። 'Audit' ሲያደርጉ ያለፉትን ውጤቶች በመተንተን ትልቁን ኪሳራ ያስከተሉብዎትን ስሜታዊ ድርጊቶች ለይቶ በማውጣት በእውነተኛ ምክር የትሬዲንግ ባህሪዎን እንዲያስተካክሉ ይመራዎታል።",
        icon: Brain
      },
      {
        category: "risk",
        q_en: "What should I do if my Daily Drawdown limit is breached?",
        q_am: "የዕለታዊ ኪሳራ ገደቤን (Daily Drawdown) ካለፍኩኝ ምን ማድረግ አለብኝ?",
        a_en: "If your Daily Drawdown threshold is reached, your Trading Kingdom will experience severe visual alerts and layout penalty levels. The platform advises a mandatory 'cooling-off' period: stop trading immediately, log out, and use our AI Coach to audit your mindset. Trading through your drawdown limit is the number-one cause of account ruin.",
        a_am: "የዕለታዊ ኪሳራ ገደብዎ ላይ ከደረሱ የ Trading Kingdom መንግሥትዎ ከባድ ማስጠንቀቂያዎችን ያሳያል እንዲሁም ከተማዋ ይበላሻል። ፕላትፎርሙ የ'እረፍት ጊዜ' እንዲወስዱ በጥብቅ ይመክራል፡ ወዲያውኑ ገበያውን ያቁሙ፣ ከሲስተሙ ይውጡና በ AI አማካኝነት ስህተትዎን ይገምግሙ። ኪሳራን ለመበቀል መሞከር አካውንትን እስከ ማጥፋት ያደርሳል።",
        icon: Lock
      },
      {
        category: "technical",
        q_en: "Does the Free Backtest Chart allow real-time paper trading?",
        q_am: "የነፃ የባክቴስት ቻርት (Free Backtest Chart) ቀጥታ ሰዓት ላይ የሙከራ ግብይት እንዲሰራ ያስችላል?",
        a_en: "Yes! While the primary intention of the Replay Arena is testing historical candles bar-by-bar (backtesting), it also supports active paper trading features. You can click to simulate orders, see how your target levels are met, and watch your imaginary account grow or shrink instantly.",
        a_am: "አዎ! ምንም እንኳን የረፕሌይ አሬና (Replay Arena) ዋነኛ አላማ ያለፈ ታሪካዊ ሻማዎችን ደረጃ በደረጃ መጫወት (backtesting) ቢሆንም፣ የሙከራ ግብይትንም (Paper Trading) ይደግፋል። ትሬዶችን በመክፈት ትርፍ ወይም ኪሳራዎን በቅጽበት መከታተል ይችላሉ።",
        icon: RefreshCw
      }
    ];
  }, []);

  // Filter FAQs based on Search Query and Category Selector
  const filteredFaqs = useMemo(() => {
    return faqData.filter(faq => {
      const matchCategory = faqCategory === 'all' || faq.category === faqCategory;
      const searchStr = (faqSearch || '').toLowerCase();
      const matchSearch = 
        faq.q_en.toLowerCase().includes(searchStr) || 
        faq.q_am.toLowerCase().includes(searchStr) || 
        faq.a_en.toLowerCase().includes(searchStr) || 
        faq.a_am.toLowerCase().includes(searchStr);
      return matchCategory && matchSearch;
    });
  }, [faqCategory, faqSearch, faqData]);

  return (
    <div className="space-y-8 animate-fadeIn text-[#e2e8f0]">
      
      {/* 1. Page Main Header Layout */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 py-2 border-b border-gray-850 pb-6">
        <div>
          <h2 className="text-xs font-black text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span>
            {content.subtitle}
          </h2>
          <h1 className="text-3xl font-black text-white mt-1 flex items-center gap-2 tracking-tight selection:bg-[#fa00ff] selection:text-white">
            <BookOpen className="w-8 h-8 text-[#fa00ff]" />
            {content.title}
          </h1>
        </div>

      </div>

      {/* About the Platform Banner / Overview */}
      <div className="bg-gradient-to-br from-gray-900 via-gray-955 to-gray-950 border border-gray-850 rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#fa00ff]/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-purple-950/25 border border-purple-900/40 text-[#fa00ff] rounded-2xl">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h3 className="text-lg font-black text-white tracking-tight uppercase">
              {lang === 'am' ? 'ስለ ONECTRADES ፕላትፎርም በጥቁር' : 'About ONECTRADES Platform'}
            </h3>
            <p className="text-xs text-gray-400 font-sans mt-1">
              {lang === 'am' ? 'የትሬዲንግ ስነ-ልቦና እና የዲሲፕሊን ማጎልበቻ ዘመናዊ ሶፍትዌር' : 'Enterprise Trading Psychology Companion & Discipline Suite'}
            </p>
          </div>
        </div>

        <p className="text-xs md:text-sm text-gray-300 leading-relaxed font-sans max-w-4xl border-b border-gray-850 pb-6 mb-6">
          {lang === 'am' ? (
            "ONECTRADES ትሬደሮች ስነ-ልቦናቸውን በበላይነት እንዲቆጣጠሩ፣ የሪስክ አያያዝ ህጎቻቸውን በጥብቅ እንዲከተሉ እና ቋሚ ትርፋማነትን እንዲያረጋግጡ የተፈጠረ ድንቅ ፕላትፎርም ነው። ይህ ፕላትፎርም ቀዝቃዛ ስታቲስቲክስ ከመመዝገብ ባለፈ፣ የትሬደርን ባህሪ በምስል እና በአንክሮ የሚቀይሩ እንደ 3D Trading Kingdom፣ ⚔️ AI Pre-Trade Debate፣ የቀጥታ Free Backtest Chart ቻርቶች እና ዝርዝር የትሬዲንግ ዲ ኤን ኤ (Trading DNA) ትንታኔዎችን የያዘ የተሟላ የትሬዲንግ ማዕከል ነው።"
          ) : (
            "ONECTRADES is an advanced, high-fidelity trading ecosystem engineered to neutralize psychological trading pitfalls, optimize risk allocation, and forge institutional-grade consistency. The platform transforms cold numbers into multi-dimensional growth vectors. Connecting real-time compliance tracking with an immersive WebGL Trading Kingdom, an intelligent Google Gemini-powered AI debate coach, live advanced Free Backtest Chart workspace, and statistical DNA profiling, it empowers retail investors to run like professional risk managers."
          )}
        </p>

        {/* Bento Grid Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Card 1: Trading Kingdom */}
          <div className="bg-gray-950 border border-gray-850/60 p-5 rounded-2xl hover:border-[#fa00ff]/30 transition-all group">
            <div className="flex items-center gap-3 mb-1">
              <div className="p-2.5 bg-yellow-500/10 border border-yellow-500/20 text-yellow-450 rounded-xl group-hover:bg-yellow-500/15 transition-all">
                <Award className="w-5 h-5" />
              </div>
              <h4 className="text-xs font-black text-white uppercase group-hover:text-yellow-450 transition-colors">
                {lang === 'am' ? '👑 Trading Kingdom' : '👑 Trading Kingdom'}
              </h4>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed font-sans">
              {lang === 'am' ? (
                "የእርስዎን ድስፕሊን በምስል የሚገነባ መንግስት። ህግ ጠብቀው ትሬድ ሲያደርጉ ከተማዎን የሚከላከሉ ትልልቅ ምሽጎች ይገነባሉ። ህግ ሲጥሱ ግን ግንቦችዎ ፈጥነው ይፈራርሳሉ!"
              ) : (
                "Translates mental consistency into physical structure. Proper setups construct and upgrade majestic towers; breaking rules triggers structural damage."
              )}
            </p>
          </div>

          {/* Card 2: Position Size Calculator */}
          <div className="bg-gray-950 border border-gray-850/60 p-5 rounded-2xl hover:border-[#fa00ff]/30 transition-all group">
            <div className="flex items-center gap-3 mb-1">
              <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 rounded-xl group-hover:bg-emerald-500/15 transition-all">
                <DollarSign className="w-5 h-5" />
              </div>
              <h4 className="text-xs font-black text-white uppercase group-hover:text-emerald-400 transition-colors">
                {lang === 'am' ? '📐 የሪስክ ካልኩሌተር' : '📐 Risk Sizer'}
              </h4>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed font-sans">
              {lang === 'am' ? (
                "ከፍተኛ ጥንቃቄ ያለው የሎት መጠን ስሌት። የእርስዎን የአካውንት ቀሪ ሂሳብ፣ በፐርሰንት የሚፈልጉትን ሪስክ እና የስቶፕ-ሎስ ርቀትን በማገናኘት ትክክለኛውን ሎት ይሰጥዎታል።"
              ) : (
                "Algorithmic dynamic lot sizer adjusting precisely for account balance levels, strict percentage thresholds, and custom asset pip parameters."
              )}
            </p>
          </div>

          {/* Card 3: AI Debate Coach */}
          <div className="bg-gray-950 border border-gray-850/60 p-5 rounded-2xl hover:border-[#fa00ff]/30 transition-all group">
            <div className="flex items-center gap-3 mb-1">
              <div className="p-2.5 bg-[#fa00ff]/10 border border-[#fa00ff]/20 text-[#fa00ff] rounded-xl group-hover:bg-[#fa00ff]/15 transition-all">
                <Brain className="w-5 h-5" />
              </div>
              <h4 className="text-xs font-black text-white uppercase group-hover:text-[#fa00ff] transition-colors">
                {lang === 'am' ? '⚔️ AI Pre-Trade Debate' : '⚔️ AI Pre-Trade Debate'}
              </h4>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed font-sans">
              {lang === 'am' ? (
                "በጀሚኒ 3.5 የሚሰራ የቅድመ-ትሬድ ክርክር። ከመግባትዎ በፊት ኮንፍሉዌንሶችዎን በመተንተን ሊያጋጥሙ የሚችሉ የውሸት ብሬክ አውት እና የሊኩዲቲ ወጥመዶችን ሞግቶ ያሰናብታል።"
              ) : (
                "Integrates Google Gemini 3.5 to deeply stress-test your setups, exposing psychological impulses and validation errors prior to live order execution."
              )}
            </p>
          </div>

        </div>
      </div>


      {/* 2. Primary Layout: Comprehensive Technical FAQs */}
      <div className="space-y-6">
        {/* Search and Category Filter block */}
        <div className="bg-gray-900 border border-gray-850 rounded-2xl p-5 md:p-6 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          
          {/* Search input */}
          <div className="relative md:col-span-1 w-full flex items-center bg-gray-950 border border-gray-800 rounded-xl px-3 group focus-within:border-[#fa00ff] transition-colors">
            <Search className="w-4 h-4 text-gray-550 mr-2 shrink-0" />
            <input
              type="text"
              value={faqSearch}
              onChange={(e) => {
                setFaqSearch(e.target.value);
                setOpenFaqIndex(null);
              }}
              placeholder={content.searchPlaceholder}
              className="w-full bg-transparent border-none text-xs text-gray-300 py-3 outline-none"
            />
          </div>

          {/* Tag Selection pill list */}
          <div className="md:col-span-2 flex flex-wrap gap-1.5 justify-end">
            {[
              { id: 'all', label: content.faqAll },
              { id: 'general', label: content.faqGeneral },
              { id: 'risk', label: content.faqRisk },
              { id: 'ai', label: content.faqAi },
              { id: 'technical', label: content.faqTech }
                ].map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setFaqCategory(cat.id as any);
                      setOpenFaqIndex(null);
                    }}
                    className={`py-2 px-3.5 rounded-xl text-[10.5px] font-black uppercase tracking-wider transition-all cursor-pointer ${faqCategory === cat.id ? 'bg-[#fa00ff] text-white font-extrabold shadow-md shadow-[#fa00ff]/10' : 'bg-gray-950 text-gray-400 border border-gray-850 hover:text-white'}`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Accordion List rendering */}
            <div className="space-y-4">
              {filteredFaqs.length === 0 ? (
                <div className="text-center py-12 bg-gray-905 border border-gray-850 rounded-3xl text-gray-500 italic">
                  <HelpCircle className="w-12 h-12 text-gray-650 mx-auto mb-3 animate-pulse" />
                  <p className="text-sm">No matching technical FAQs found for your search parameters.</p>
                  <p className="text-xs mt-1">Try broad terms like "Risk", "SMC", "Gemini", or click "All Topics".</p>
                </div>
              ) : (
                filteredFaqs.map((item, fIdx) => {
                  const isOpen = openFaqIndex === fIdx;
                  return (
                    <div 
                      key={fIdx} 
                      className="bg-gray-950 border border-gray-850 rounded-3xl overflow-hidden transition-all duration-350 shadow-md group hover:border-[#fa00ff]/20"
                    >
                      <button
                        onClick={() => setOpenFaqIndex(isOpen ? null : fIdx)}
                        className="w-full text-left p-6 flex justify-between items-center gap-4 hover:bg-gray-900/60 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className={`p-2.5 rounded-xl bg-gray-900 border border-gray-850 transition-colors ${isOpen ? 'text-[#fa00ff] border-purple-900/40 bg-purple-950/20' : 'text-gray-400 group-hover:text-white'}`}>
                            <item.icon className="w-4 h-4 shrink-0" />
                          </div>
                          <span className="text-xs md:text-sm font-black text-gray-250 leading-tight">
                            {lang === 'am' ? item.q_am : item.q_en}
                          </span>
                        </div>
                        <div className={`p-1 bg-gray-900 rounded-lg text-gray-500 transition-transform duration-350 ${isOpen ? 'rotate-180 text-white bg-purple-950/20 border border-purple-900/30' : ''}`}>
                          <ChevronDown className="w-4 h-4 shrink-0" />
                        </div>
                      </button>

                      <AnimatePresence>
                        {isOpen && (
                          <motion.div 
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25 }}
                            className="border-t border-gray-850 bg-gray-900/35 overflow-hidden"
                          >
                            <div className="p-6 text-xs md:text-[13px] text-gray-400 leading-relaxed whitespace-pre-line font-sans px-16">
                              {lang === 'am' ? item.a_am : item.a_en}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })
              )}
            </div>
          </div>

      {/* 3. Contact & High-Res Ticket Area support ticketing */}
      <div className="bg-gray-900 border border-gray-850 rounded-3xl p-6 md:p-8 space-y-6 shadow-2xl relative overflow-hidden mt-8">
        <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/3 rounded-full blur-2xl pointer-events-none" />
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-850 pb-5">
          <div className="space-y-1">
            <h3 className="text-base font-black text-white hover:text-emerald-400 tracking-tight flex items-center gap-1.5">
              <MessageSquare className="w-5 h-5 text-emerald-400 shrink-0" />
              {content.supportFormTitle}
            </h3>
            <p className="text-xs text-gray-400 leading-relaxed max-w-2xl font-sans">
              {content.supportDescription}
            </p>
          </div>
          <span className="px-3.5 py-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 rounded-xl font-mono text-[9px] uppercase font-bold tracking-widest whitespace-nowrap self-stretch sm:self-auto text-center">
            {lang === 'am' ? 'ባለሙያ ድጋፍ መስጫ' : '24/7 PRO ADMIN RESPONSIVE'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start pb-2">
          
          {/* Support credentials panel */}
          <div className="md:col-span-1 space-y-4">
            <div className="bg-gray-950 p-5 rounded-2xl border border-gray-850 space-y-1 hover:border-emerald-500/20 transition-all">
              <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest font-mono">
                {lang === 'am' ? 'ቀጥታ ድጋፍ ኢሜይል' : 'Administrator Email'}
              </p>
              <p className="text-xs font-normal text-[#9d8282] selection:bg-[#fa00ff] selection:text-white font-mono tracking-tight text-ellipsis overflow-hidden">
                onectrades@gmail.com
              </p>
            </div>
            
            <div className="bg-gray-950 p-5 rounded-2xl border border-gray-850 space-y-1">
              <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest font-mono">
                {lang === 'am' ? 'የአገልግሎት ሰዓት' : 'Availability Response time'}
              </p>
              <p className="text-xs font-normal text-gray-300">
                {lang === 'am' ? 'በየቀኑ · ፈጣን ምላሽ' : '24/7 Monitoring · Rapid Reply'}
              </p>
            </div>

            <div className="bg-emerald-950/20 border border-emerald-900/30 p-4 rounded-2xl flex items-start gap-3">
              <Star className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-[10px] font-black text-white uppercase tracking-wider">Secure Audit Handshake</p>
                <p className="text-[10.5px] text-gray-400 leading-snug font-sans">
                  All messages pass verified SSL/TLS channels, logging security handshakes directly on high-performance Cloud Run.
                </p>
              </div>
            </div>
          </div>

          {/* Support Ticket Submission form */}
          <div className="md:col-span-2 bg-gray-950 p-6 rounded-3xl border border-gray-850 space-y-4 shadow-xl">
            <h4 className="text-xs font-normal text-white tracking-wide uppercase font-mono">
              {lang === 'am' ? 'አዲስ መልዕክት ማዘጋጃ' : 'Open live ticket'}
            </h4>
            
            <textarea 
              value={supportMsg} 
              onChange={(e) => setSupportMsg(e.target.value)} 
              placeholder={lang === 'am' ? "መልዕክትዎን ወይም ጥያቄዎን እዚህ ይግለጹ ወዲያውኑ አስተዳዳሪው ምላሽ ይሰጥሃል..." : "Describe verification requests, capital parameters, risk auditing limits, or code audits..."}
              className="w-full bg-gray-900 border border-gray-800 focus:border-[#fa00ff] focus:ring-1 focus:ring-[#fa00ff]/20 text-xs px-4 py-3.5 rounded-2xl outline-none min-h-[110px] resize-none text-gray-200 transition-all font-sans" 
            />
            
            <div className="flex justify-between items-center flex-wrap gap-3">
              <button 
                onClick={sendSupportMsg} 
                className="py-3 px-6 bg-emerald-500 hover:bg-emerald-400 text-gray-950 text-xs font-black rounded-xl transition-all shadow-lg hover:scale-[1.02] cursor-pointer uppercase tracking-wider flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5 text-gray-950" />
                {lang === 'am' ? '📨 መልእክት ላክ ' : '📨 Submit Help Ticket'}
              </button>
              {supportStatus && (
                <span className="text-xs font-black text-emerald-400 animate-pulse font-mono">{supportStatus}</span>
              )}
            </div>

            {/* Support message thread history listing */}
            {supportHistory.length > 0 && (
              <div className="pt-5 border-t border-gray-850 space-y-3 text-xs mt-3">
                <p className="text-[9px] font-black uppercase tracking-wider text-gray-500 font-mono">
                  {lang === 'am' ? 'የድጋፍ መጠየቂያ ታሪክዎ' : 'Active Support History'}
                </p>
                <div className="space-y-3.5 max-h-[220px] overflow-y-auto pr-1">
                  {supportHistory.map((s, i) => (
                    <div key={i} className="bg-gray-900 p-4 rounded-xl border border-gray-800 space-y-2">
                      <div className="flex justify-between items-center text-[9px] text-gray-500 font-mono">
                        <span>Ticket ID: {s.id}</span>
                        <span>{new Date(s.createdAt?.seconds * 1000 || s.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p className="font-semibold text-[#e5e5f1] text-[11px] leading-[15px] w-[268px] h-[15px] italic font-['Courier_New']">Q: {s.message}</p>
                      {s.reply ? (
                        <div className="p-3 bg-emerald-950/20 rounded-xl border border-emerald-900/20">
                          <p className="text-emerald-400 font-bold text-xs flex items-center gap-1.5">
                            <User className="w-3.5 h-3.5 text-emerald-400" />
                            ONECTRADES:
                          </p>
                          <p className="text-gray-300 text-xs mt-1 leading-relaxed whitespace-pre-line font-sans">{s.reply}</p>
                        </div>
                      ) : (
                        <p className="text-xs text-yellow-500 italic mt-1.5 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full animate-ping" />
                          ⏳ ONECTRADES is reviewing this ticket...
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
