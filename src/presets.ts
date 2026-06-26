export interface Quote {
  q: string;
  a: string;
}

export const QUOTES_BY_LANG: Record<string, Quote[]> = {
  en: [
    { q: "The goal of a successful trader is to make the best trades. Money is secondary.", a: "Alexander Elder" },
    { q: "Win or lose, everybody gets what they want out of the market.", a: "Ed Seykota" },
    { q: "The elements of good trading are: cutting losses, cutting losses, and cutting losses.", a: "Ed Seykota" },
    { q: "I became a winning trader when I was able to say, I don't know and I don't care.", a: "Tom Baldwin" },
    { q: "Risk comes from not knowing what you are doing.", a: "Warren Buffett" },
    { q: "Discipline is the bridge between goals and accomplishment.", a: "Jim Rohn" },
    { q: "Protect your capital first. Profits will follow.", a: "ONECTRADES" },
    { q: "One trade does not define your career. Stay in the game.", a: "ONECTRADES" },
    { q: "Patience is not waiting. It is knowing when NOT to act.", a: "ONECTRADES" },
  ],
  am: [
    { q: "የስኬታማ ነጋዴ ግብ ምርጥ ትሬዶች ማድረግ ነው። ገንዘቡ ሁለተኛ ነው።", a: "Alexander Elder" },
    { q: "ትጥፋ ወይም ታሸንፍ — ሁሉም ሰው ከገበያ የፈለገውን ያገኛል።", a: "Ed Seykota" },
    { q: "ጥሩ ትሬዲንግ ምሥጢር — ኪሳራን ቁርጥ አድርጎ መቁረጥ ነው።", a: "Ed Seykota" },
    { q: "ሪስክ የሚመጣው ምን እያደረጉ እንዳሉ ካለማወቅ ነው።", a: "Warren Buffett" },
    { q: "ዲሲፕሊን ከግብ ወደ ስኬት የሚያደርሰው ድልድይ ነው።", a: "Jim Rohn" },
    { q: "ካፒታልህን አስቀድመህ ጠብቅ። ትርፉ ይከተላል።", a: "ONECTRADES" },
    { q: "አንድ ትሬድ ሙያህን አይወስንም። በጨዋታ ውስጥ ቆይ።", a: "ONECTRADES" },
  ],
  om: [
    { q: "Galmi daldalaa milkaaessaa tokkoo daldalaa gaarii hojjechuudha. Maallaqa lammaffaadha.", a: "Alexander Elder" },
    { q: "Balaa irraa fageenya qabaachuu barbaachisaa dha.", a: "ONECTRADES" },
    { q: "Maallaqa kee eegi. Bu'aan ni dhufа.", a: "ONECTRADES" },
    { q: "Obsa kutatanii eeguuf miti. Yeroo hojii hin hojjanne beekuudha.", a: "ONECTRADES" }
  ],
  ti: [
    { q: "ዕላማ ዓወታዊ ነጋዳይ ዝበለጸ ምስጋጋር ምግባር እዩ። ገንዘብ ካልኣይ ደረጃ ኣለዎ።", a: "Alexander Elder" },
    { q: "ሓደጋ ዝመጽእ ፈሊጥካ ካብ ዘይምስራሕ እዩ።", a: "Warren Buffett" },
    { q: "ዲሲፕሊን ካብ ሸቶ ናብ ዓወት ዝወስድ ድልድል እዩ።", a: "Jim Rohn" },
    { q: "ካፒታልካ ቅድሚ ኹሉ ሓሉ። ትርፊ ክስዕብ እዩ።", a: "ONECTRADES" }
  ],
  yo: [
    { q: "Ibi-afojusun oniṣowo aṣeyọri ni lati ṣe awọn iṣowo ti o dara julọ. Owo jẹ keji.", a: "Alexander Elder" },
    { q: "Ewu wa lati aimokan ohun ti o nṣe.", a: "Warren Buffett" },
    { q: "Ilana ni afara laarin awọn ibi-afojusun ati aṣeyọri.", a: "Jim Rohn" }
  ]
};

export const SPEECHES_BY_MOOD: Record<string, string[]> = {
  'lost trades': [
    `Listen to me carefully. Losing trades are NOT the enemy — they are the tuition fee of this business. Every single professional trader you admire has faced losing streaks. The difference between them and the ones who quit? They came back the next day with discipline, not emotion.

You did not fail. The market gave you data. Now use it. Review your trades, find the pattern, adjust, and execute again. Your edge is still there. One bad day does not erase a solid system.

The market will always be here tomorrow. Your job right now is to protect your capital, reset your mindset, and prepare for the next setup. Walk away with grace and prepare for tomorrow.`,
    `Stop. Take a breath. I need you to hear this right now.

Every loss you take is building the trader you are becoming. You cannot skip this part. There is no shortcut past the hard days. The market is the greatest teacher alive — and right now it is teaching you something valuable.

What did the trade tell you? Was it the entry? Your mindset when you clicked the button? Find the lesson and you turn that loss into something priceless. Get back to your process.`
  ],
  'winning streak': [
    `You are in the zone right now — and that is incredible. But I need to tell you something that separates good traders from great ones: this is the most dangerous time.

When wins come easy, the mind gets lazy. Confidence becomes arrogance. Position sizes creep up. Rules get bent. And then — one bad trade wipes out everything you worked for.

Stay humble. Stay disciplined. The market does not care about your streak. Keep your position size the same. Follow every rule exactly as you did. That consistency is WHY you are winning now.`,
    `This is your moment — and you earned it. Every morning you showed up, every loss you absorbed, every rule you followed when you wanted to break it — it is all paying off right now.

But the real test is not whether you can win during a streak. The real test is whether you can stay DISCIPLINED during one. Protect your process.`
  ],
  'fear of trading': [
    `Fear is natural. Fear is your brain trying to protect you. But let me ask you this — what exactly are you afraid of?

Losing money? You already defined your risk before entering. The most you can lose is that 1-2% you set. That is your fee to participate in this great wealth-building game.

Being wrong? Every trader is wrong. The best traders are wrong 40% of the time and still make millions. Being wrong is not failure — it is part of the edge. Trust your system. Click the button. Let go.`,
    `I understand the fear. After losses, after missed trades, fear builds like a wall.

But here is what I know about you: you are still here. You did not quit. That matters more than you know. Start small. Take a micro lot. Prove to yourself that the fear is manageable. Take the trade.`
  ],
  'revenge trading': [
    `Stop. Right now. Step away from the screen.

I know exactly what you are feeling. The anger, the frustration, the absolute certainty that the market owes you that money back. But the market does not owe you anything.

Revenge trading has destroyed more accounts than any bad strategy ever could. It bypasses your system, your risk management, and your checklist. Close the platform. Go for a walk. Protect your capital. That IS the best trade right now.`,
    `You want to win it back right now. I understand that feeling completely.

But that emotional version of you does not have access to your edge. That version makes random entries, ignores stop losses, and turns a bad day into a disaster. The disciplined trader wins. Calm down, accept the loss, and wait.`
  ],
  'giving up': [
    `Do not quit. Please hear me before you make that decision.

Do you know how close most traders are to the breakthrough when they give up? Trading is the hardest skill in the world to learn because the feedback loop is brutal. But you knew that when you started. And you are still here.

Your skills do not disappear. Reduce your position size. Take a one-week break if you need it. But do not quit. The trader you are becoming is worth fighting for.`,
    `I hear you. The losses hurt. The slow progress is exhausting. But why did you start? What did you see in trading that made you believe it was possible?

You are not failing. You are learning. Lower your lot sizes to the minimum. Focus only on executing your strategy perfectly — not on the money. The results will follow.`
  ],
  'starting the day': [
    `Good morning. Today is a new opportunity — completely clean, completely fresh.

Yesterday's trades do not matter. The market resets every single day, and so do you. Before you touch those charts, commit to one thing: today you will execute your strategy with complete discipline. You will only trade your setups.

Set your alerts and wait. The market will come to you.`,
    `Rise up. The charts are live and opportunity is everywhere — but only for the prepared and the disciplined.

Run through your pre-trade checklist. Today's goal is not to make money. Today's goal is to execute your process perfectly. When you do that consistently, the money becomes inevitable.`
  ],
  'breaking rules': [
    `Every time you break a rule, you train your brain to accept rule-breaking as normal. And that pattern — if left unchecked — will destroy your account.

Your rules are not suggestions. They exist because someone learned them the hard way. Write down which rule you broke and why. Be honest. Tomorrow, follow every single rule.`,
    `Rules exist for one reason: to protect you when your emotions want to destroy you.

The traders who win long-term are the most disciplined. They execute the same checklist day after day. Print your rules and put them next to your screen. Honor your system.`
  ],
  'consistency': [
    `Consistency is not exciting. It is boring. But consistency is the only thing that separates profitable traders from everyone else.

Same process every day. Same risk every trade. Same response to wins and losses. No exceptions. Compounding will make you rich if you choose consistency over excitement.`,
    `Consistency gets easier. The first week of following your rules feels like fighting yourself. By the third week, it starts becoming habit.

Measure consistency by your process, not by your budget. Keep showing up. Keep executing.`
  ]
};

export const SPEECHES_AM_BY_MOOD: Record<string, string[]> = {
  'lost trades': [
    `አዳምጠኝ። ጥሩ ትሬደር መሆን ማለት ፈጽሞ አለመሸነፍ አይደለም — ማሸነፍ ሲሸነፉ ፈጥኖ መማር ነው። ዛሬ ያጣሃው ገንዘብ አይደለም — ልምድ ነው። ያ ልምድ ነጻ አልነበረም፣ ዋጋ ከፍለሃል። አሁን ተጠቀምበት። Trade ህን ገምግም። ስህተቱን ፈልገው — አጥፋው — ወደፊት ሂድ። ያ ነው Discipline ማለት።`,
    `ቁም። ትንፋሽ ውሰድ። አሁን ያለህበት ቦታ ትክክለኛ ነው። ሁሉም ትልቅ ትሬደር ይሄን አልፈዋል — Mark Douglas፣ Paul Tudor Jones — ሁሉም የራሳቸው ከባድ ቀናት ነበሯቸው። ያስቆማቸው ጉዳይ የለም። ቀጣዩን Setup ተዘጋጅ።`
  ],
  'winning streak': [
    `አሁን በጣም በጥሩ ሁኔታ ላይ ነህ — ያ አስደናቂ ነው! ነገር ግን አንድ ነገር ልንገርህ። ትልቅ ትሬደሮች ሲያሸንፉ የበለጠ ይጠነቀቃሉ። Overconfidence ነው ትልቁ ጠላት። Rules ን አትስበር — ትክክለኛ Position size ን ጠብቅ — Checklist ን አትዝለል። ያ ሂደት ነው ያሸነፍህ። አትቀይረው።`
  ],
  'fear of trading': [
    `ፍርሃት ተፈጥሯዊ ነው። አዕምሮህ ሊጠብቅህ ይፈልጋል። ግን ትክክለኛ ፍርሃት ምንድነው? Setup ህ ትክክለኛ ከሆነ — RR ህ ጥሩ ከሆነ — Risk ህ ቁጥጥር ሥር ከሆነ — ምን ትፈራለህ? Trading ከፍርሃት መራቅ ሳይሆን ፍርሃቱን አምኖ ትሬድ ማድረግ ነው።`
  ],
  'revenge trading': [
    `አቁም። አሁን chart ን ዝጋ። Revenge trading ማለት ስሜት ወደ market ማምጣት ማለት ነው — market ደግሞ ስሜት አይሰማውም፣ ሁልጊዜ ያሸንፍሃል። አንድ loss ን ለማስተካከል ስትፈልግ ሌላ loss ትጨምራለህ። Chart ን ዝጋና ነጻ አየር ዉሰድ።`
  ]
};

export const AUDIOBOOKS = [
  {
    title: 'Trading in the Zone',
    author: 'Mark Douglas — Full Audiobook',
    duration: '10+ hours',
    videoId: 'l6RHVeqBgZw',
    thumb: 'https://img.youtube.com/vi/l6RHVeqBgZw/mqdefault.jpg'
  },
  {
    title: 'Trading in the Zone — Summary',
    author: 'Mark Douglas — 10 min summary',
    duration: '10 min',
    videoId: '0amNYRhpMDo',
    thumb: 'https://img.youtube.com/vi/0amNYRhpMDo/mqdefault.jpg'
  },
  {
    title: 'Trading in the Zone — Chapter by Chapter',
    author: 'Mark Douglas — Playlist Ch.1-11',
    duration: 'Full chapters',
    videoId: 'videoseries?list=PLjAvA9zKp2IGuxX1ViAIgBjdZBLntVf5D',
    thumb: 'https://img.youtube.com/vi/tMRtojrPggY/mqdefault.jpg'
  },
  {
    title: 'Trading in the Zone — Alternative Version',
    author: 'Mark Douglas — Full Book',
    duration: 'Full book',
    videoId: '98xmKfXC2mQ',
    thumb: 'https://img.youtube.com/vi/98xmKfXC2mQ/mqdefault.jpg'
  },
];
