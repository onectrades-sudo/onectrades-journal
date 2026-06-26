/**
 * ONECTRADES AI Trading Psychology Speech Core
 * Generates thousands of combinations of professional motivational speeches.
 * Blends selected mood, delivery style, language, and real-time trader metrics!
 */

interface SpeechMetrics {
  totalTrades: number;
  disciplineScore: number;
  challengeDay: number;
}

export function generateDynamicSpeech(
  mood: string,
  style: string,
  lang: string,
  metrics: SpeechMetrics
): string {
  const { totalTrades, disciplineScore, challengeDay } = metrics;

  const isAm = lang === 'am';

  // 1. OPENINGS by Mood
  const openings: Record<string, string[]> = {
    'lost trades': isAm ? [
      "የደረሰብህን ኪሳራ በሚገባ እረዳለሁ። ነገር ግን አንድ ትልቅ እውነት ልንገርህ፡ ኪሳራ ለአንድ ፕሮፌሽናል ትሬደር ጠላት ሳይሆን የትምህርት ክፍያ ነው።",
      "አሁን የተሰማህን ስሜት አውቀዋለሁ፤ ቁጭት፣ ብስጭት እና ራስን መውቀስ። ነገር ግን ገበያው ስሜት የለውም፣ የአንተን ስሜት አይፈልግም።",
      "በዚህ ኪሳራ ምክንያት እራስህን አትውቀስ። በዓለም ላይ ያሉ ምርጥ ትሬደሮች ሁሉ በዚህ ሰዓት አንተ ካለህበት የኪሳራ ማዕበል ውስጥ አልፈዋል።",
      "ይህ ኪሳራ የአንተን ሙያዊ ብቃት ወይም ወደፊት የምትደርስበትን የስኬት ጫፍ ፈጽሞ ሊወስን አይችልም።"
    ] : [
      "I know the sting of these lost trades is fresh. But listen to me: losing trades are not your enemy — they are the cost of tuition in this elite business.",
      "Right now, your emotions are screaming at you to fight back. Breathe. Step back. A professional trader views a loss as simple statistical feedback.",
      "Do not beat yourself up over this drawdown. The market did not target you personally; it is simply doing what it always does: transferring wealth to the disciplined.",
      "One bad day or a few red folders cannot erase a solid long-term strategy. Your edge is statistical, not emotional."
    ],
    'winning streak': isAm ? [
      "በጣም አስደናቂ የአሸናፊነት ጉዞ ላይ ነህ! እጅግ ደስ ይላል፤ ነገር ግን ይህ ሰዓት ለአንድ ትሬደር በጣም አደገኛው ሰዓት እንደሆነ ልንገርህ።",
      "ማሸነፍ ደስ ይላል፤ ሆኖም በዚሁ ከቀጠልክ በራስ የመተማመን ስሜትህ ወደ ኩራት (arrogance) ሊቀየር ይችላል። ገበያው ደግሞ ኩራተኞችን ይቀጣል።",
      "በአሸናፊነት ማዕበል ላይ ስትሆን አእምሮህ ህጎችን ማላላት ይጀምራል። 'እኔ ሁልጊዜ አሸንፋለሁ' የሚል ስህተት ውስጥ እንዳትገባ ተጠንቀቅ።",
      "ይህንን የአሸናፊነት ጉዞህን የምናስቀጥለው ህጎችን የበለጠ በማክበር እና ስነስርዓትን በመጠበቅ ብቻ ነው።"
    ] : [
      "You are in the zone right now, riding a powerful wave of wins. But remember: this is the most dangerous psychological trap in trading.",
      "Wins feel great, but they are seductive. They breed overconfidence and arrogance. And the market exists to humiliate the arrogant.",
      "When money comes easily, your mind wants to relax the rules. You start thinking you are bigger than your strategy. You are not.",
      "The goal is not a temporary win streak; the goal is lifetime consistency. That requires absolute humility, even when you look like a genius."
    ],
    'fear of trading': isAm ? [
      "ፍርሃት ተፈጥሯዊ ስሜት ነው። አእምሮህ ከላይ ከሚደርስበት ጉዳት ሊጠብቅህ እየሞከረ ነው። ነገር ግን ይህንን ፍርሃት ልትቆጣጠረው ይገባል።",
      "ትሬድ ለመውሰድ እጅህ ሲንቀጠቀጥ እራስህን ጠይቅ፡ 'እኔ የምፈራው ስህተት መሆንን ነው ወይስ ሪስክ ማድረግን?'",
      "የፍሬም ፍርሃት የሚመጣው ካለማቀድ ወይም የተሰላውን አደጋ (Risk) በሚገባ ካለመቀበል ነው።",
      "ስታቲስቲክስ የሚነግረን ምርጥ ትሬደሮች ከትሬዳቸው 40% ብቻ በማሸነፍ በሚሊዮን የሚቆጠር ዶላር እንደሚያገኙ ነው።"
    ] : [
      "Fear is natural. It is your evolutionary biology trying to protect your survival. But in trading, fear is the ultimate silent killer.",
      "When your finger freezes over the buy or sell button, ask yourself: are you afraid of being wrong, or are you afraid of losing control?",
      "Fear only grows when you focus on the outcome instead of the execution. You cannot control where the candle closes, only where your stop-loss sits.",
      "Accepting risk is not just saying the number; it is feeling at peace with the possibility of that stop-loss being hit."
    ],
    'revenge trading': isAm ? [
      "ቀና ብለህ ከስክሪኑ ራቅ! አሁኑኑ ምንም ዓይነት ትሬድ ውስጥ እንዳትገባ እጅህን አውርድ።",
      "ያጣኸውን ገንዘብ በአንድ ጊዜ ለመመለስ የምታደርገው ጥረት (Revenge trading) አካውንትህን ወደ ማጥፋት ነው የሚወስደው።",
      "ገበያው አንተን ዕዳ የለበትም። ገበያው ምንም ዓይነት ስሜት የለውም፤ አንተ በስሜት ስትገባ እሱ በዝምታ ይበላሃል።",
      "አሁን ያለህበት ስሜት ካፒታልህን በአደገኛ ሁኔታ አጋልጦታል። ትልቁ እና ምርጡ ትሬድ አሁን ስክሪኑን መዝጋት ነው።"
    ] : [
      "Stop. Take your hands off the keyboard and step completely away from the screen right now.",
      "Revenge trading is a financial suicide mission. You are attempting to fight a silent, heartless monster using your anger as a weapon.",
      "The market does not owe you a single dollar. It does not know your name, your size, or how much you lost on that last trade.",
      "When you trade out of anger, you are trading with zero edge. Your rules are shattered, and your risk-management is dead. Walk away."
    ],
    'giving up': isAm ? [
      "እባክህ ከመተውህ በፊት ይህንን መልእክት አዳምጥ። ምን ያህል ትሬደሮች ወደ ስኬት ደጅ ደርሰው ተስፋ እንደሚቆርጡ ታውቃለህ?",
      "ትሬዲንግ በዓለም ላይ ካሉ ሙያዊ ስራዎች ሁሉ ከባዱ ነው። ምክንያቱም ስቃዩ ፈጣን እና ዋጋ የሚያስከፍል ስለሆነ ነው።",
      "ተስፋ መቁረጥ ማለት ከአሁን በኋላ መማር እንደማትችል መወሰን ማለት ነው። ነገር ግን አንተ ጠንካራ እና የመማር አቅም ያለህ ሰው ነህ።",
      "እስካሁን ያሳለፍከው መከራ እና የከፈልከው የጊዜ ዋጋ በከንቱ እንዲቀር አታድርግ። ጉዞህን ለመቀጠል ትልቅ ምክንያት አለህ።"
    ] : [
      "Do not quit. Please, before you make that permanent decision, look at how far you have already come.",
      "Trading is the hardest profession in the world because its feedback is brutal and immediate. It exposes every flaw in your character.",
      "Giving up means deciding that your past pain was for nothing. It means letting the market win the ultimate war.",
      "Every master was once a disaster. The difference is they committed to staying in the game one more day, one more trade, one more journal entry."
    ],
    'starting the day': isAm ? [
      "መልካም ቀን! ዛሬ አዲስ ዕድል ነው - ሙሉ በሙሉ ንጹህ እና ያልተነካ ገጽ።",
      "የትናንትናው ውጤት ምንም ይሁን ምን፤ ዛሬ አዲስ ቀን ነው፣ ገበያው ዛሬም አዲስ ዕድል ይዞልሃል።",
      "ዛሬ ወደ ገበታህ ስትቀርብ ትልቁ ዓላማህ ገንዘብ ማግኘት ሳይሆን ስትራቴጂህን በንጽህና መተግበር ብቻ መሆን አለበት።",
      "የዛሬውን ቀን የምንጀምረው በታጋሽነት እና በስነስርዓት ነው። ገበያው ወደ አንተ እስኪመጣ ጠብቅ።"
    ] : [
      "Good morning. Today is a clean slate. A completely fresh canvas with zero connection to yesterday's outcomes.",
      "The charts do not remember your past trades, and neither should your active psychology. Reset your counter to zero.",
      "Your singular mission today is not to make a certain amount of profit. Your mission is to execute your playbook with crystalline purity.",
      "Approach the charts like a quiet predator. Set your price alerts, sit back, drink your coffee, and let the market come to you."
    ],
    'breaking rules': isAm ? [
      "ህግጋትን በሰበርክ ቁጥር ለአእምሮህ የምታስተምረው ነገር ቢኖር 'ህግን መጣስ የተለመደ ነገር ነው' የሚል አደገኛ መልእክት ነው።",
      "የአንተ የትሬዲንግ ህጎች እንዲሁ የተጻፉ መፈክሮች አይደሉም፤ እነሱ የተፈጠሩት ከአካውንት መጥፋት አንተን ለመጠበቅ ነው።",
      "በስነስርዓት መመራት ማለት ማንም ሳያይህ እና ሳይቆጣጠርህ ህግህን ማክበር ስትችል ብቻ ነው።",
      "ስትራቴጂህ የሚሰራልህ አንተ ለህግጋትህ ታማኝ መሆን ስትችል ብቻ እንደሆነ ተረዳ።"
    ] : [
      "Every time you break a rule, you train your brain to accept chaos. You turn a professional business into a highly dangerous casino.",
      "Your trading rules are not suggestions. They are safety harnesses designed to stop you from falling into financial ruin.",
      "Discipline is doing what you need to do, especially when you do not feel like doing it, and when no one is watching you.",
      "A rule-broken profitable trade is actually a losing trade in disguise, because it reinforces toxic, destructive habits."
    ],
    'consistency': isAm ? [
      "ወጥነት (Consistency) ማለት የተወሳሰበ ነገር መፍጠር ሳይሆን አንድን ቀላል ነገር በየቀኑ በተመሳሳይ መንገድ መደጋገም ነው።",
      "ትላልቅ ፎሊዮዎች የሚገነቡት በአንድ ትልቅ ትሬድ ሳይሆን በየቀኑ በሚወሰዱ ጥቃቅን እና ወጥ በሆኑ ውሳኔዎች ነው።",
      "ወጥ የሆነ ትሬደር ለመሆን በየቀኑ ተመሳሳይ ሪስክ፣ ተመሳሳይ ስትራቴጂ እና ተመሳሳይ ስነ-ልቦና መያዝ አለብህ።",
      "ለአንድ ሳምንት ህግህን ማክበር ቀላል ነው፤ ወጥነት ግን ያንን ሳምንት ወደ ወራት እና አመታት መቀየር መቻል ነው።"
    ] : [
      "Consistency is not flashy or exciting. True pro trading is boring, mechanical, and highly repetitive.",
      "Great accounts are built through the compounding of small, repetitive, highly disciplined daily decisions.",
      "To obtain a consistent curve, you must provide the market with a consistent input: same risk, same setups, same emotional calm.",
      "Anyone can be disciplined for a single week. True professionals choose consistency week after week, month after month."
    ]
  };

  // 2. STYLISTIC BODY BLOCKS
  const styles: Record<string, string[]> = {
    'intense and powerful': isAm ? [
      `አሁኑኑ ንቃ! ይህ ጨዋታ ለደካሞች የተፈጠረ አይደለም። በገበታው ላይ ያሉት ሻማዎች የአንተን ካፒታል ለመውሰድ የሚዋጉ ተኩላዎች ናቸው። ስሜትህን መቆጣጠር ካልቻልክ ገበያው በቁምህ ይበላሃል! ጠንከር በል፤ ህግጋትህን እንደ ወታደር ጠብቅ። ዛሬ ላይ የዲሲፕሊን ማስተካከያ ካላደረግክ ነገ ዋጋ ትከፍላለህ።`,
      `ይህ የአይሲቲ/ኤስኤም SMC ጦርነት ሜዳ ነው። እዚህ ጋሪዎች እና አማተሮች ሁልጊዜ ይደመሰሳሉ። አንተ ግን የ ONECTRADES አባል ነህ! ህጎችህን ልክ እንደ ብረት ጠንካራ አድርግ። ትሬድህን በስነስርዓት መዝግብ። ስህተትህን በቁጣ ሳይሆን በትህትና ተቀብለህ አስተካክል። መነሳት አለብህ!`
    ] : [
      `Wake up! This is not a harmless game; this is a highly competitive arena where sharks feed on the undisciplined. Every candlestick represents institutional orders moving with cold precision. If you bring emotional softness to this environment, you will be liquidated. Stand tall, protect your capital, and execute like an absolute soldier!`,
      `This is the SMC battleground. Amateurs wait for miracles while professionals manage risk with a surgeon's cold efficiency. You are a ONECTRADES trader. Your rules are absolute law. Put down your emotions, pick up your journal, examine your metric flaws, and rise above the noise!`
    ],
    'calm and wise': isAm ? [
      `ረጋ በል። ትንፋሽህን አስተካክል። ገበያው ሁልጊዜም ነገ ይኖራል። የአንድ ቀን ኪሳራ ወይም ትርፍ ምንም ትርጉም የለውም። ዋናው ነገር በረጅም ጊዜ ውስጥ የምታመጣው ወጥነት (Consistency) ነው። ስኬታማ ትሬደር ለመሆን ትዕግስት ከሁሉ በፊት መቅደም አለበት። አሁን እጅህን ከገበታው ላይ አንሳና ተረጋጋ።`,
      `በማርክ ዳግላስ የትሬዲንግ ጽንሰ-ሃሳብ መሰረት፡ ገበያው የዘፈቀደ የመሆኑን እውነት ተቀበል። እያንዳንዱ ትሬድ ራሱን የቻለ የአምስት ሁኔታ ውጤት አለው። ስለዚህ በአንድ ትሬድ ደስታ ወይም ቁጭት ውስጥ አትግባ። በረጋ አእምሮ ስትራቴጂክ አስተሳሰብህን ብቻ ጠብቅ።`
    ] : [
      `Breathe. Find your inner silence. Remember that the market is a continuous stream of opportunities that will outlive us all. A single day's outcome is mathematically insignificant over a series of one thousand trades. Master your breath, step back, and align your mind with the infinite law of probabilities.`,
      `As Mark Douglas taught, accept the unique randomness of every single trade execution. You do not need to know what will happen next to make money. Relax your jaw, lower your shoulders, and embrace the statistical nature of your edge with total mental tranquility.`
    ],
    'story-based': isAm ? [
      `አንድ ጊዜ አንድ ስመ-ጥር ትሬደር ነበር። እሱም ልክ እንደ አንተ በተደጋጋሚ ይሸነፍ፣ ህጉን ይሰብርና በአካውንት ማጥፋት ይበሳጭ ነበር። አንድ ቀን ግን እንዲህ ሲል ወሰነ፡ 'ከዛሬ ጀምሮ ትኩረቴ በገንዘብ ላይ ሳይሆን በስነስርዓት ላይ ብቻ ይሆናል።' ከዚያን ቀን ጀምሮ ህይወቱ ተቀየረ። አንተም ዛሬ ያንን ውሳኔ መወሰን ትችላለህ።`,
      `የአይሲቲ መስራች ማይክል ኸድልስተን መጀመሪያ አካውንቱን ሲያጠፋ የነበረውን ስሜት አስብ። እርሱም ቢሆን ፍርሃት፣ ቁጭትና ስጋት ነበረበት። ነገር ግን ጥንካሬውን ያገኘው ከስህተቶቹ በመማር እና በየቀኑ chart ን በዲሲፕሊን በማጥናት ነበር። ያ የእርሱ ታሪክ ዛሬ የአንተም ሊሆን ይችላል።`
    ] : [
      `Let me tell you about a trader who stood exactly where you are standing. They had zero balance left, they felt the crushing weight of failure, and their family doubted them. But one night, they stopped chasing the Holy Grail. They locked their risk to 1%, focused entirely on the ICT Silver Bullet, and journaled every single mistake. That trader is now financially free. Today is the day you choose that path.`,
      `Think about the legendary traders of history — they all faced massive liquidations and black swan events. What separated them from the 90% who failed? They documented their errors, embraced humility, and rebuilt their psychology piece by piece. Your breakthrough story is being written in this very moment of struggle.`
    ]
  };

  // 3. ACTIONABLE METRICS INJECTIONS
  const metricsInjectionsEn = [
    `Currently, you have logged ${totalTrades} trades on ONECTRADES. Your discipline rate stands at ${disciplineScore}%. Every single trade is a bricks-and-mortar step toward clinical mastery. On this challenge day ${challengeDay}, look closely at your data.`,
    `On challenge day ${challengeDay}, with ${totalTrades} total logged trials and a discipline score of ${disciplineScore}%, you are holding the mirrors to your behavior. Do not hide from these numbers — they represent your path to freedom.`,
    `Look at your current metrics: ${totalTrades} total records, and a ${disciplineScore}% execution accuracy. The data does not lie. It is telling you exactly which leaks to plug next. Let us get to work.`
  ];

  const metricsInjectionsAm = [
    `እስካሁን በ ONECTRADES ላይ ${totalTrades} ትሬዶችን መዝግበሃል። የአንተ የዲሲፕሊን ስራ ደረጃ ${disciplineScore}% ነው። እያንዳንዱ ትሬድ ወደ ላቀ ብቃት የምታደርገው ዝግጅት ነው። በዚህ በፈተና ጉዞህ ቀን ${challengeDay} ላይ እራስህን በሚገባ ፈትሽ።`,
    `በዚህ በፈተና ጉዞህ ቀን ${challengeDay} ላይ፣ በጠቅላላው ${totalTrades} ትሬዶችን በመመዝገብ እና ${disciplineScore}% የዲሲፕሊን ነጥብ በማምጣት ሂደት ውስጥ ነህ። ይህ ቁጥር ያሳየኸውን ጥረት እና ልታሻሽለው የሚገባውን ያመለክታል።`,
    `አሁን ያሉህን ቁጥሮች ተመልከት፡ ጠቅላላ ትሬድ ${totalTrades}፣ እንዲሁም ${disciplineScore}% ዲሲፕሊን። ቁጥሮች እውነቱን ይናገራሉ። የትኛውን ስህተት አሁኑኑ ማስተካከል እንዳለብህ ያሳዩሃል።`
  ];

  // 4. CLOSURES by Style
  const closures: Record<string, string[]> = {
    'intense and powerful': isAm ? [
      "አሁኑኑ ስክሪኑን ዝጋና ከመቀመጫህ ተነሳ! ህጎችህን አክብር፣ አካውንትህን ጠብቅ፣ እና እንደ እውነተኛ የገበታ አንበሳ ነገ ተመለስ። ሂድ!",
      "ምንም ሰበብ አይሰራም! ዛሬ ህግ ካላከበርክ ነገ ገበያው ይቀጣሃል። አሁኑኑ እጅህን አንሳና በቀጣዩ ትሬድህ ላይ የብረት ዲሲፕሊንህን አሳይ!"
    ] : [
      "Shut down your platform right now! Protect your capital like your life depends on it, and return tomorrow as an absolute market beast. Move!",
      "No excuses! No exceptions! Execute your next trade with clinical precision and make discipline your only priority. Let's conquer this."
    ],
    'calm and wise': isAm ? [
      "በሰላም ለእረፍት ሂድ። ገበያው ፈጽሞ አይጠፋም። ራስህን አክብር፣ አእምሮህን ጠብቅ፣ ሰላም ሁን።",
      "ረጅሙን ጉዞ አስብ። ዛሬ ድሉ የትዕግስትህ ውጤት ነው። በረጋ አእምሮ ነገ እንገናኛለን።"
    ] : [
      "Shut the charts down and rest in complete peace. The setups will return tomorrow. Respect your mind, respect your time.",
      "Play the long game. Trust the law of large numbers. Peace be with you as you close the workspace for today."
    ],
    'story-based': isAm ? [
      "ይህ ታሪክ ዛሬ በአንተ ላይ እየተፈጸመ ነው። ነገ ታሪክህን ለመቀየር ዛሬ ታማኝ ትሬደር ሁን።",
      "የስኬትህ መስራች አንተ ራስህ ነህ። ዛሬ የምትወስናት ዲሲፕሊን የነገውን ታሪክ ይወስነዋል።"
    ] : [
      "Your epic breakthrough story is being forged right now in the furnace of today's discipline. Make it legendary.",
      "The pen is in your hands. Write a story of absolute resilience, starting with your next single market clean execution."
    ]
  };

  // COMBINATORIAL GENERATION SELECTION
  // Use a pseudo-random hash based on variables to make the speech feel organic but consistent optionally,
  // or simply use random arrays math. Let's use standard random array math so every single click gives a highly fresh distinct combination!
  
  const selectRandom = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];

  const openingSelected = selectRandom(openings[mood] || openings['starting the day']);
  const styleList = styles[style] || styles['calm and wise'];
  const bodySelected = selectRandom(styleList);
  
  const injectSelected = isAm 
    ? selectRandom(metricsInjectionsAm) 
    : selectRandom(metricsInjectionsEn);

  const closureSelected = selectRandom(closures[style] || closures['calm and wise']);

  // Format with high spatial typography & beautiful paragraphs
  return `${openingSelected}

${bodySelected}

${injectSelected}

${closureSelected}`;
}

/**
 * Web Speech API Voice Synthesis Core
 * Speaks the motivational speech in the correct native language locale (am-ET or en-US)
 */
export function speakText(text: string, lang: string): void {
  if (typeof window === 'undefined' || !window.speechSynthesis) {
    console.warn("Speech synthesis is not supported in this browser environment.");
    return;
  }

  try {
    // Cancel any ongoing speech to prevent overlapping audio
    window.speechSynthesis.cancel();

    // Clean up text slightly to make pronunciation smoother (e.g., remove emojis from vocal path)
    const cleanText = text.replace(/[\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD00-\uDFFF]/g, '');

    const utterance = new SpeechSynthesisUtterance(cleanText);
    
    // Set language locale correctly
    utterance.lang = lang === 'am' ? 'am-ET' : 'en-US';

    // Retrieve compatible native voice
    if (window.speechSynthesis.getVoices) {
      const voices = window.speechSynthesis.getVoices();
      const targetLang = lang === 'am' ? 'am-ET' : 'en-US';

      // Attempt matching exact locale, then base language prefix
      let voice = voices.find(v => v.lang === targetLang || v.lang.replace('_', '-').toLowerCase() === targetLang.toLowerCase());
      if (!voice) {
        voice = voices.find(v => v.lang.toLowerCase().startsWith(lang === 'am' ? 'am' : 'en'));
      }

      if (voice) {
        utterance.voice = voice;
      }
    }

    // Set stable parameters for natural and authoritative tone
    utterance.rate = lang === 'am' ? 0.90 : 0.95; // Amharic sounds better slightly slower
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    window.speechSynthesis.speak(utterance);
  } catch (err) {
    console.warn("Speech synthesis failed to execute:", err);
  }
}

