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
      "Your trading rules are not suggestions. They exist because someone learned them the hard way. Write down which rule you broke and why. Be honest. Tomorrow, follow every single rule."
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
      `የአይሲቲ መስራች ማይክል ኸድልስተን መጀመሪያ አካውንቱን ሲያጠፋ የነበረውን ስሜት አስብ። እርሱም ቢሆን ፍርሃት፣ ቁጭትና ስጋት ነበረበት። ነገር ግን ጥንካሬውን ያገኘው ከስህተቶቹ በመማር እና በየቀኑ chart ን በዲሲፕሊን በመተንተን ነው።`
    ] : [
      `Consider the legendary traders who lost everything before succeeding. Michael Huddleston, the founder of ICT, blew multiple accounts early in his journey. He felt the same pain, anger, and despair that you feel right now. But he didn't quit. He channeled that pain into discipline, studied the tape every day, and discovered his ultimate edge.`,
      `There is a story of a turtle trader who lost three major challenges in a row. His peers laughed at him. But he kept his journal meticulous, kept his risk to exactly 1%, and stayed quiet. Within two years, he was managing over ten million dollars in institutional assets. The secret was not a magical strategy; it was iron-clad psychological consistency.`
    ]
  };

  const selectRandom = (arr: any[]) => {
    if (!arr || arr.length === 0) return "";
    return arr[Math.floor(Math.random() * arr.length)];
  };

  const openingsForMood = openings[mood] || openings['starting the day'];
  const stylesForStyle = styles[style] || styles['calm and wise'];

  const openingSelected = selectRandom(openingsForMood);
  const bodySelected = selectRandom(stylesForStyle);

  const metricsInjectionsAm = [
    `የእርስዎ አጠቃላይ ትሬዶች ${totalTrades} ደርሰዋል። በአሁኑ ጊዜ የዲሲፕሊን ውጤትዎ ${disciplineScore}% ነው። በፈተና ቀን ${challengeDay} ላይ ይገኛሉ። ይህ ቁጥር የስራዎ ውጤት መሆኑን አውቀው ራስዎን ያሻሽሉ።`,
    `እስካሁን ${totalTrades} ትሬዶችን አከናውነዋል። በዲሲፕሊን ረገድ ${disciplineScore}% ውጤት አስመዝግበዋል። ፈተናውን በደረጃ ${challengeDay} ላይ እያሳለፉ ነው። ይህንን ቁጥር ወደ ላይ ከፍ ለማድረግ ህጎችን በጥብቅ ያክብሩ።`
  ];

  const metricsInjectionsEn = [
    `Currently, your database records show a total of ${totalTrades} trades executed, with a discipline rate of ${disciplineScore}%. You are on Day ${challengeDay} of your trading challenge. Keep pushing these metrics higher.`,
    `You have completed ${totalTrades} trades with a discipline level of ${disciplineScore}%. Day ${challengeDay} of the challenge is in progress. The data doesn't lie; keep focusing on disciplined execution.`
  ];

  const closures: Record<string, string[]> = {
    'intense and powerful': isAm ? [
      "አሁኑኑ ስክሪኑን ዝጋና ውጣ! ነገ በታላቅ የዲሲፕሊን ኃይል እንገናኛለን። ONECTRADES ከጎንህ ነው!",
      "ተነስና ህጎችህን አክብር! ዛሬን በድል እናጠናቅቃለን።"
    ] : [
      "Shut down the charts right now and walk away! Tomorrow we execute with iron-clad discipline. ONECTRADES is in your corner!",
      "Rise up, respect your stops, and let's dominate the next session with absolute consistency!"
    ],
    'calm and wise': isAm ? [
      "ረጋ በል፣ ትዕግስት የትሬዲንግ ትልቁ ምሥጢር ነው። መልካም ምሽት።",
      "ራስህን ሁልጊዜ በረጋ መንፈስ ጠብቅ። ነገ አዲስ ዕድል ይዞ ይመጣል።"
    ] : [
      "Stay calm, stay detached, and let the edge play out over the next one thousand trades. Have a serene day.",
      "Embrace the quiet. Tomorrow is another beautiful opportunity to execute with total peace of mind."
    ],
    'story-based': isAm ? [
      "ታሪኩ የሚያስተምረን ጽናት እና ዲሲፕሊን ብቻ እንደሚያሸንፉ ነው። ጉዞህን ቀጥል!",
      "ከዚህ ታሪክ በመነሳት ዛሬ አዲስ ውሳኔ ወስነህ በዲሲፕሊን መመራት ጀምር።"
    ] : [
      "The lesson is simple: those who master their minds win the game. Commit to the process today.",
      "Let this story be your wake-up call. Discipline is not a restriction; it is your ultimate freedom."
    ]
  };

  const injectSelected = isAm 
    ? selectRandom(metricsInjectionsAm) 
    : selectRandom(metricsInjectionsEn);

  const closureSelected = selectRandom(closures[style] || closures['calm and wise']);

  return `${openingSelected}

${bodySelected}

${injectSelected}

${closureSelected}`;
}

// Global window tracks for playing fallback or custom premium tts
let activeAudio: HTMLAudioElement | null = null;

export function stopSpeaking(): void {
  if (typeof window === 'undefined') return;

  // Cancel Web Speech API
  if (window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }

  // Cancel any active audio elements or background tracks
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.src = "";
    } catch (e) {}
    activeAudio = null;
  }

  if ((window as any)._octActiveAudios) {
    (window as any)._octActiveAudios.forEach((audio: HTMLAudioElement) => {
      try {
        audio.pause();
        audio.src = "";
      } catch (e) {}
    });
    (window as any)._octActiveAudios = [];
  }
}

function splitTextIntoChunks(text: string): string[] {
  // Split on sentence boundaries, keeping the punctuation
  // Amharic full stop: ።, English: ., !, ?
  // Also split on newlines
  const regex = /([^።.!?\n]+[።.!?\n]*)/g;
  const rawParts = text.match(regex) || [text];
  
  const chunks: string[] = [];
  let currentChunk = "";
  
  for (let part of rawParts) {
    part = part.trim();
    if (!part) continue;
    
    // If a single part is extremely long, split it by commas/Amharic commas or spaces
    if (part.length > 150) {
      const subParts = part.split(/([,፣;:\s]+)/);
      for (const sub of subParts) {
        if (!sub.trim()) continue;
        if ((currentChunk + " " + sub).length > 150) {
          if (currentChunk.trim()) {
            chunks.push(currentChunk.trim());
          }
          currentChunk = sub;
        } else {
          currentChunk += (currentChunk ? " " : "") + sub;
        }
      }
    } else {
      if ((currentChunk + " " + part).length > 150) {
        if (currentChunk.trim()) {
          chunks.push(currentChunk.trim());
        }
        currentChunk = part;
      } else {
        currentChunk += (currentChunk ? " " : "") + part;
      }
    }
  }
  
  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }
  
  return chunks;
}

function playGoogleTTS(
  text: string,
  lang: string,
  style: string = "intense and powerful",
  profile: string = "Standard",
  apiKey?: string
): void {
  if (typeof window === 'undefined') return;

  // Clean emojis out of pronunciation string
  const cleanText = text.replace(/[\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD00-\uDFFF]/g, '');

  const chunks = splitTextIntoChunks(cleanText);

  if (chunks.length === 0) return;

  if (!(window as any)._octActiveAudios) {
    (window as any)._octActiveAudios = [];
  }

  let index = 0;
  let fallbackTriggered = false;
  
  // Set up Web Audio API to process the sound into a deep, pleasant male voice
  let audioCtx: AudioContext | null = null;
  try {
    const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioCtxClass) {
      audioCtx = new AudioCtxClass();
    }
  } catch (e) {
    console.warn("Web Audio Context not supported or allowed:", e);
  }

  const triggerFallback = () => {
    if (fallbackTriggered) return;
    fallbackTriggered = true;
    console.warn("Premium voice player failed. Falling back immediately to browser SpeechSynthesis.");
    
    // Clean up active audio context if any
    if (audioCtx && audioCtx.state !== 'closed') {
      audioCtx.close().catch(() => {});
    }
    
    // Stop any scheduled chunks
    stopSpeaking();
    
    // Speak using local speech synthesis
    playBrowserFallback(text, lang, profile);
  };

  // Define voice profile playback settings
  let playbackRateVal = 1.0;
  let filterFreq = 1400;
  let bassBoostFreq = 130;
  let bassBoostGain = 6;
  let bassBoostQ = 1.0;

  if (profile === "Deep/Authoritative") {
    playbackRateVal = 0.83; // Deliberate and highly commanding pacing
    filterFreq = 1000;      // Lower cut for high-pitched elements
    bassBoostFreq = 95;     // Extra deep chest resonating zone
    bassBoostGain = 12;     // Significant boost for rich male warmth
    bassBoostQ = 1.2;
  } else if (profile === "Emotive") {
    playbackRateVal = 0.77; // Slow cinematic, passionate speed
    filterFreq = 1550;
    bassBoostFreq = 140;
    bassBoostGain = 4;
    bassBoostQ = 0.8;
  }

  const playNext = () => {
    if (index >= chunks.length) {
      if (audioCtx && audioCtx.state !== 'closed') {
        audioCtx.close().catch(() => {});
      }
      return;
    }
    const txt = chunks[index];
    const encodedText = encodeURIComponent(txt);
    const encodedStyle = encodeURIComponent(style);
    const encodedProfile = encodeURIComponent(profile);
    const apiKeyParam = apiKey ? `&apiKey=${encodeURIComponent(apiKey)}` : "";
    
    // Call our server endpoint with style, profile, and apiKey parameters to utilize Gemini model or fallback to premium male translation audio
    const url = `/api/tts?q=${encodedText}&tl=${lang}&style=${encodedStyle}&profile=${encodedProfile}${apiKeyParam}`;
    
    let triedWithoutWebAudio = false;

    const startPlayback = (useWebAudio: boolean) => {
      const audio = new Audio(url);
      
      // Inject dynamic playback rate
      audio.defaultPlaybackRate = playbackRateVal;
      audio.playbackRate = playbackRateVal;

      if (useWebAudio) {
        audio.crossOrigin = "anonymous"; // Safe for Web Audio API modification
      }
      (window as any)._octActiveAudios.push(audio);
      activeAudio = audio;

      if (useWebAudio && audioCtx) {
        try {
          if (audioCtx.state === 'suspended') {
            audioCtx.resume();
          }
          const source = audioCtx.createMediaElementSource(audio);
          
          // Lowpass filter to cut out the tinny high frequencies of the voice (makes it warm & smooth)
          const lowpass = audioCtx.createBiquadFilter();
          lowpass.type = "lowpass";
          lowpass.frequency.setValueAtTime(filterFreq, audioCtx.currentTime);
          
          // Bass boost filter to elevate deep chest frequencies of a masculine tone
          const bassBoost = audioCtx.createBiquadFilter();
          bassBoost.type = "peaking";
          bassBoost.frequency.setValueAtTime(bassBoostFreq, audioCtx.currentTime);
          bassBoost.Q.setValueAtTime(bassBoostQ, audioCtx.currentTime);
          bassBoost.gain.setValueAtTime(bassBoostGain, audioCtx.currentTime);
          
          source.connect(lowpass);
          lowpass.connect(bassBoost);
          bassBoost.connect(audioCtx.destination);
        } catch (err) {
          console.warn("Could not connect Web Audio nodes, will play direct audio:", err);
        }
      }

      audio.onended = () => {
        index++;
        playNext();
      };

      audio.onerror = (e) => {
        console.warn(`TTS stream chunk playback error (WebAudio=${useWebAudio}):`, e);
        if (useWebAudio && !triedWithoutWebAudio) {
          triedWithoutWebAudio = true;
          console.log("Retrying playing direct raw stream without WebAudio filter processing...");
          try { audio.pause(); } catch (pErr) {}
          startPlayback(false); // Play without Web Audio context/CORS restrictions
        } else {
          if (lang === "en" || index === 0) {
            triggerFallback();
          } else {
            index++;
            playNext();
          }
        }
      };

      audio.play().catch(err => {
        console.warn(`Audio play catch error (WebAudio=${useWebAudio}):`, err);
        if (useWebAudio && !triedWithoutWebAudio) {
          triedWithoutWebAudio = true;
          console.log("Retrying playing direct raw stream without WebAudio processing...");
          startPlayback(false);
        } else {
          if (lang === "en" || index === 0) {
            triggerFallback();
          }
        }
      });
    };

    startPlayback(false);
  };

  playNext();
}

function playBrowserFallback(text: string, lang: string, profile: string = "Standard"): void {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;

  try {
    const cleanText = text.replace(/[\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD00-\uDFFF]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    
    let targetLang = "en-US";
    if (lang === "am") targetLang = "am-ET";
    else if (lang === "de") targetLang = "de-DE";
    else if (lang.includes("-")) targetLang = lang;
    else targetLang = `${lang}-${lang.toUpperCase()}`;
    utterance.lang = targetLang;

    let selectedVoice: SpeechSynthesisVoice | null = null;
    let useEmotiveFallback = false;

    if (window.speechSynthesis.getVoices) {
      const voices = window.speechSynthesis.getVoices();
      
      // High-quality natural human-like voice selection heuristic
      const scoredVoices = voices.map(v => {
        let score = 0;
        const nameLower = v.name.toLowerCase();
        const langLower = v.lang.toLowerCase();

        // Exact language/locale matching is paramount
        const isLangMatch = langLower.startsWith(lang.toLowerCase());
        if (!isLangMatch) {
          return { voice: v, score: -1000, isRobotic: false };
        }

        // Base points for language match
        score += 100;

        // Specific super-boosts for explicitly requested high-quality neural/natural voice identifiers
        if (nameLower.includes("google deutsch")) {
          score += 300;
        }
        if (nameLower.includes("microsoft david")) {
          score += 300;
        }
        if (nameLower.includes("google us english") || nameLower.includes("google us")) {
          score += 250;
        }

        // Prioritize natural/neural human voices
        if (nameLower.includes("natural") || nameLower.includes("neural") || nameLower.includes("premium") || nameLower.includes("multilingual")) {
          score += 150;
        }
        if (nameLower.includes("google") || nameLower.includes("apple") || nameLower.includes("wave")) {
          // Google and Apple neural/high-quality voices
          score += 100;
        }

        // Deep warm male vocal signatures are preferred for OneCTrades psychological coaching
        const maleKeywords = ["david", "mark", "george", "ravi", "male", "guy", "james", "daniel", "premium male", "natural male"];
        if (maleKeywords.some(keyword => nameLower.includes(keyword))) {
          score += 50;
        }

        // Penalize synthetic robotic-sounding systems
        let isRobotic = false;
        const roboticKeywords = ["espeak", "synthetic", "robot", "zira", "hazel", "classic", "festival", "mbrola", "sampler"];
        if (roboticKeywords.some(keyword => nameLower.includes(keyword))) {
          score -= 80;
          isRobotic = true;
        }

        return { voice: v, score, isRobotic };
      });

      // Filter and sort by score descending
      const matchingVoices = scoredVoices.filter(item => item.score > 0);
      matchingVoices.sort((a, b) => b.score - a.score);

      if (matchingVoices.length > 0) {
        selectedVoice = matchingVoices[0].voice;
        // Trigger emotive fallback adjustments if best voice is marked robotic or is a known high-pitch system
        if (matchingVoices[0].isRobotic || selectedVoice.name.toLowerCase().includes("zira")) {
          useEmotiveFallback = true;
        }
      }
    }

    if (selectedVoice) {
      utterance.voice = selectedVoice;
      console.log(`[TTS Fallback] Selected prioritized human voice: ${selectedVoice.name} (RoboticFallbackActive=${useEmotiveFallback})`);
    } else {
      console.log(`[TTS Fallback] No specific matching voice list retrieved yet. Applying emotive fallback defaults...`);
      useEmotiveFallback = true;
    }

    // Configure speed rate, pitch and emotive breathing spaces
    let rate = lang === "am" ? 0.90 : 0.92;
    let pitch = 0.90;
    let extraPauses = false;
    let deepPauses = false;

    if (profile === "Deep/Authoritative") {
      rate = lang === "am" ? 0.76 : 0.80;
      pitch = 0.65; // Lower pitch for maximum depth
      extraPauses = true;
    } else if (profile === "Emotive") {
      rate = lang === "am" ? 0.70 : 0.74; // Slower, highly passionate pace
      pitch = 0.82; // Warm low-frequency boost
      deepPauses = true;
    } else {
      // Standard
      if (useEmotiveFallback) {
        rate = lang === "am" ? 0.80 : 0.84;
        pitch = 0.84;
        extraPauses = true;
      } else {
        rate = lang === "am" ? 0.90 : 0.92;
        pitch = 0.90;
      }
    }

    utterance.rate = rate;
    utterance.pitch = pitch;

    if (deepPauses) {
      const expressiveText = cleanText
        .replace(/([.!?።])/g, "$1 ... ... ")
        .replace(/([,፣])/g, "$1 .. .. ");
      utterance.text = expressiveText;
    } else if (extraPauses) {
      const expressiveText = cleanText
        .replace(/([.!?።])/g, "$1 ... ")
        .replace(/([,፣])/g, "$1 .. ");
      utterance.text = expressiveText;
    }

    utterance.volume = 1.0;
    window.speechSynthesis.speak(utterance);
  } catch (err) {
    console.warn("[TTS Fallback] Native browser speech synthesis failed:", err);
  }
}

export function speakText(
  text: string,
  lang: string,
  style: string = "intense and powerful",
  profile: string = "Standard",
  apiKey?: string
): void {
  if (typeof window === 'undefined') return;

  try {
    // Stop any currently active speech/audio
    stopSpeaking();

    // Use high-fidelity Gemini server-side route for both Amharic and English
    playGoogleTTS(text, lang, style, profile, apiKey);
  } catch (err) {
    console.warn("Premium voice speakText initialization failed, using browser fallback:", err);
    playBrowserFallback(text, lang, profile);
  }
}
