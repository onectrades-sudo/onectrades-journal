export interface TranslationDict {
  dashboard: string;
  tradelog: string;
  weekly: string;
  position: string;
  checklist: string;
  session: string;
  pomodoro: string;
  motivate: string;
  music: string;
  ai: string;
  addTrade: string;
  pair: string;
  result: string;
  risk: string;
  rr: string;
  session_: string;
  strategy: string;
  date: string;
  day: string;
  outcome: string;
  win: string;
  loss: string;
  be: string;
  days_done: string;
  days_left: string;
  complete: string;
  reset: string;
  total_trades: string;
  win_rate: string;
  avg_rr: string;
  net_pnl: string;
  wins: string;
  losses: string;
  max_dd: string;
  profit_factor: string;
  badges: string;
  special_badges: string;
  backtest_hrs: string;
  focus_session: string;
  short_break: string;
  long_break: string;
  start: string;
  pause: string;
  mood: string;
  speech_style: string;
  generate: string;
  daily_quote: string;
  new_quote: string;
  your_speech: string;
  achievements?: string;
  calendar?: string;
  mistakes?: string;
  replay?: string;
  about?: string;
  settings?: string;
  admin?: string;
  pdfs?: string;
}

export const TRANSLATIONS: Record<string, TranslationDict> = {
  en: {
    dashboard: '📊 Dashboard', tradelog: '📋 Trade Log', weekly: '📅 Weekly Summary',
    position: '💰 Position Size', checklist: '✅ Strategy Checklist', session: '🕐 Market Sessions',
    pomodoro: '⏱ Pomodoro Timer', motivate: '💬 Motivation', music: '🎵 Music & Audiobooks',
    ai: '🤖 AI Coach', addTrade: '+ Add Trade', pair: 'Pair', result: 'Result', risk: 'Risk ($)',
    rr: 'RR', session_: 'Session', strategy: 'Strategy', date: 'Date', day: 'Day', outcome: 'Outcome',
    win: 'Win', loss: 'Loss', be: 'Break Even', days_done: 'Days Done', days_left: 'Days Left',
    complete: 'Complete', reset: 'Reset', total_trades: 'Total Trades', win_rate: 'Win Rate',
    avg_rr: 'Avg RR', net_pnl: 'Net P&L ($)', wins: 'Wins', losses: 'Losses',
    max_dd: 'Max Drawdown', profit_factor: 'Profit Factor', badges: '🏅 Badges',
    special_badges: '🔐 Special Achievement Badges', backtest_hrs: 'Total Backtest Hours',
    focus_session: 'FOCUS SESSION', short_break: 'SHORT BREAK', long_break: 'LONG BREAK',
    start: '▶ Start', pause: '⏸ Pause', mood: 'Mood / Situation', speech_style: 'Speech Style',
    generate: '🎙️ Generate Speech', daily_quote: '⚡ Daily Quote', new_quote: '🔄 New Quote',
    your_speech: '🎙️ Your Motivational Speech',
    achievements: '🏆 Achievements',
    calendar: '📅 Trading Heatmap',
    mistakes: '📉 Mistakes Analysis',
    replay: '📊 Free Backtest Chart',
    about: 'ℹ️ About & FAQ',
    settings: '⚙️ Settings',
    admin: '🛠️ Admin Panel',
    pdfs: "📄 PDF'S Documents",
  },
  am: {
    dashboard: '📊 ዳሽቦርድ', tradelog: '📋 ትሬድ ሎግ', weekly: '📅 የሳምንት ማጠቃለያ',
    position: '💰 ፖዚሽን ሳይዝ', checklist: '✅ ስትራቴጂ ቼክሊስት', session: '🕐 ማርኬት ሴሽን',
    pomodoro: '⏱ ፖሞዶሮ ታይመር', motivate: '💬 ማበረታቻ', music: '🎵 ሙዚቃ & ኦዲዮቡክ',
    ai: '🤖 AI ኮች', addTrade: '+ ትሬድ ጨምር', pair: 'ፔር', result: 'ውጤት', risk: 'ሪስክ ($)',
    rr: 'RR', session_: 'ሴሽን', strategy: 'ስትራቴጂ', date: 'ቀን', day: 'ቀን', outcome: 'ውጤት',
    win: 'አሸነፍ', loss: 'ተሸነፍ', be: 'ሚዛን', days_done: 'ያለቁ ቀናት', days_left: 'የቀሩ ቀናት',
    complete: 'ተጠናቀቀ', reset: 'ዳግም አስጀምር', total_trades: 'ጠቅላላ ትሬዶች', win_rate: 'የማሸነፍ ምጣኔ',
    avg_rr: 'አማካኝ RR', net_pnl: 'ጠቅላላ P&L ($)', wins: 'ያሸነፉ', losses: 'የተሸነፉ',
    max_dd: 'ከፍተኛ ኪሳራ', profit_factor: 'ትርፍ ሬሾ', badges: '🏅 ባጆዎች',
    special_badges: '🔐 ልዩ ባጆዎች', backtest_hrs: 'ጠቅላላ የሥራ ሰዓት',
    focus_session: 'የትኩረት ሰዓት', short_break: 'አጭር እረፍት', long_break: 'ረጅም እረፍት',
    start: '▶ ጀምር', pause: '⏸ አቁም', mood: 'ስሜት / ሁኔታ', speech_style: 'የንግግር ስልት',
    generate: '🎙️ ንግግር ፍጠር', daily_quote: '⚡ የዕለቱ ጥቅስ', new_quote: '🔄 አዲስ ጥቅስ',
    your_speech: '🎙️ የእርስዎ ማበረታቻ ንግግር',
    achievements: '🏆 የስኬት ባጆች',
    calendar: '📅 የቀን መቁጠሪያ (Heatmap)',
    mistakes: '📉 የስህተቶች ገበታ (Analysis)',
    replay: '📊 ነጻ የባክቴስት ቻርት (Free Backtest Chart)',
    about: 'ℹ️ ስለ እኛ & ድጋፍ (Support)',
    settings: '⚙️ ቅንብሮች (Settings)',
    admin: '🛠️ የአስተዳዳሪ ክፍል (Control)',
    pdfs: "📄 ፒዲኤፍ ፋይሎች (PDF'S)",
  },
  om: {
    dashboard: '📊 Fuula Duraatii', tradelog: '📋 Galmee Daldalaa', weekly: '📅 Cuunfaa Torbee',
    position: '💰 Saayizii Qabiyyee', checklist: '✅ Tarree Xiinxalaa', session: '🕐 Yeroo Gabaa',
    pomodoro: '⏱ Saatii Pomodoro', motivate: '💬 Jajjabeessa', music: '🎵 Muuziqaa & Kitaabota',
    ai: '🤖 AI Leenjisaa', addTrade: '+ Daldala Dabaluu', pair: 'Waaltina', result: 'Buaa',
    risk: 'Kufaatii ($)', rr: 'RR', session_: 'Yeroo', strategy: 'Mala', date: 'Guyyaa', day: 'Guyyaa',
    outcome: 'Buaa', win: 'Mouu', loss: 'Kufuu', be: 'Tokkummaa', days_done: 'Guyyoota Xumuraman',
    days_left: 'Guyyoota Hafan', complete: 'Xumurameera', reset: 'Deebi', total_trades: 'Waliigala',
    win_rate: 'Hanga Mouu', avg_rr: 'Giddu Galeessa RR', net_pnl: 'Waliigala P&L', wins: 'Mouu',
    losses: 'Kufuu', max_dd: 'Gadi Buaa Guddaa', profit_factor: 'Faktor Buaa', badges: '🏅 Badgioota',
    special_badges: '🔐 Badgioota Addaa', backtest_hrs: 'Waliigala Saatii',
    focus_session: 'YEROO XIYYEEFFANNOO', short_break: 'BOQONNAA GABAABAA', long_break: 'BOQONNAA DHEERAA',
    start: '▶ Jalqabi', pause: '⏸ Dhaabi', mood: 'Haala', speech_style: 'Akkaataa',
    generate: '🎙️ Uumi', daily_quote: '⚡ Jechi Guyyaa', new_quote: '🔄 Haaraa',
    your_speech: '🎙️ Jajjabeessaa Kee',
    achievements: "🏆 Milkaa'ina (Achievements)",
    calendar: '📅 Kaalandarii Gabaa (Heatmap)',
    mistakes: '📉 Xiinxala Dogoggoraa (Analysis)',
    replay: '📊 Toora Dualdalee Gabaa (Replay)',
    about: 'ℹ️ Waa\'ee & Gargaarsa (Support)',
    settings: '⚙️ Qindaa\'inoota (Settings)',
    admin: '🛠️ Giddu-gala Bulchiinsaa (Control)',
    pdfs: "📄 Sanadoota PDF'S",
  },
  ti: {
    dashboard: '📊 ዳሽቦርድ', tradelog: '📋 መዝገብ ንግዲ', weekly: '📅 ሳምናዊ ጸብጻብ',
    position: '💰 ዓቐን ቦታ', checklist: '✅ ዝርዝር ስትራቴጂ', session: '🕐 ሰዓት ዕዳጋ',
    pomodoro: '⏱ ሰዓት ፖሞዶሮ', motivate: '💬 ምትብባዕ', music: '🎵 ሙዚቃ & ድምጺ-መጽሓፍ',
    ai: '🤖 AI መምህር', addTrade: '+ ንግዲ ወስኽ', pair: 'ጽምዲ', result: 'ውጽኢት', risk: 'ሓደጋ ($)',
    rr: 'RR', session_: 'ሰዓት', strategy: 'ስትራቴጂ', date: 'ዕለት', day: 'መዓልቲ', outcome: 'ውጽኢት',
    win: 'ዓወት', loss: 'ሸርሒ', be: 'ሚዛን', days_done: 'ዝተወድኡ መዓልትታት', days_left: 'ዝተረፉ መዓልትታት',
    complete: 'ተወዲኡ', reset: 'ዳግም ጀምር', total_trades: 'ድምር ንግዲ', win_rate: 'ሚዛን ዓወት',
    avg_rr: 'ማእከላይ RR', net_pnl: 'ድምር P&L', wins: 'ዓወታት', losses: 'ሸርሒታት',
    max_dd: 'ዝለዓለ ክሳራ', profit_factor: 'ረብሓ ፋክተር', badges: '🏅 ምልክታት',
    special_badges: '🔐 ፍሉይ ምልክታት', backtest_hrs: 'ድምር ሰዓታት',
    focus_session: 'ሰዓት ትኹረት', short_break: 'ሓጺር ዕረፍቲ', long_break: 'ነዊሕ ዕረፍቲ',
    start: '▶ ጀምር', pause: '⏸ ደው', mood: 'ስምዒት', speech_style: 'ዓይነት ንግግር',
    generate: '🎙️ ፍጠር', daily_quote: '⚡ ናይ መዓልቲ ጥቕሲ', new_quote: '🔄 ሓድሽ',
    your_speech: '🎙️ ናትካ ምትብባዕ',
    achievements: '🏆 ዓወታት (Achievements)',
    calendar: '📅 መቁጠሪያ ዕዳጋ (Heatmap)',
    mistakes: '📉 መተንተኒ ጌጋታት (Analysis)',
    replay: '📊 ነጻ ቻርት ባክቴስት (Free Replay)',
    about: 'ℹ️ ብዛዕባና & ሓገዝ (Support)',
    settings: '⚙️ ቅንብራት (Settings)',
    admin: '🛠️ ክፍሊ ምምሕዳር (Admin Panel)',
    pdfs: "📄 ፒዲኤፍ ሰነዳት (PDF'S)",
  },
  yo: {
    dashboard: '📊 Ibi Akojọ', tradelog: '📋 Iwe Iṣowo', weekly: '📅 Akopọ Ọsẹ',
    position: '💰 Iwọn Ipo', checklist: '✅ Atokọ Ilana', session: '🕐 Akoko Oja',
    pomodoro: '⏱ Aago Pomodoro', motivate: '💬 Iwuri', music: '🎵 Orin & Iwe Ohun',
    ai: '🤖 Olukọ AI', addTrade: '+ Fi Iṣowo Kun', pair: 'Bata', result: 'Abajade', risk: 'Ewu ($)',
    rr: 'RR', session_: 'Akoko', strategy: 'Ilana', date: 'Ọjọ', day: 'Ọjọ', outcome: 'Abajade',
    win: 'Bori', loss: 'Padanu', be: 'Dogba', days_done: 'Awọn Ọjọ Ti Pari', days_left: 'Awọn Ọjọ To Ku',
    complete: 'Ti Pari', reset: 'Tun Bẹrẹ', total_trades: 'Lapapọ Iṣowo', win_rate: 'Oṣuwọn Bori',
    avg_rr: 'Apapọ RR', net_pnl: 'Apapọ P&L', wins: 'Awọn Igun', losses: 'Awọn Padanu',
    max_dd: 'Idinku Nla', profit_factor: 'Ipin Ere', badges: '🏅 Ami-ẹri',
    special_badges: '🔐 Ami-ẹri Pataki', backtest_hrs: 'Lapapọ Awọn Wakati',
    focus_session: 'AKOKO IDOJUKỌ', short_break: 'IDA KUKURU', long_break: 'IDA GIGUN',
    start: '▶ Bẹrẹ', pause: '⏸ Duro', mood: 'Iṣesi', speech_style: 'Aṣa Ọrọ',
    generate: '🎙️ Ṣẹda', daily_quote: '⚡ Ọrọ Ọjọ', new_quote: '🔄 Tuntun',
    your_speech: '🎙️ Ọrọ Iwuri Rẹ',
    achievements: '🏆 Awọn Aṣeyọri (Achievements)',
    calendar: '📅 Alaye Maapu (Heatmap)',
    mistakes: '📉 Atupale Awọn Àṣìṣe (Analysis)',
    replay: '📊 Sere Sẹhin Ofe (Free Replay)',
    about: 'ℹ️ Nipa & Atilẹyin (Support)',
    settings: '⚙️ Awọn Eto (Settings)',
    admin: '🛠️ Igbimọ Alakoso (Admin Panel)',
    pdfs: "📄 Awọn iwe aṣẹ PDF'S",
  }
};

export const DICTIONARY: Record<string, Record<string, string>> = {
  "Global Dashboard": {
    am: "📊 አጠቃላይ ዳሽቦርድ",
    om: "📊 Toora Agarsiisa Waliigalaa",
    ti: "📊 ጠቕላላ ዳሽቦርድ",
    yo: "📊 Ibi Akojọ Agbaye",
    en: "Global Dashboard"
  },
  "📊 አጠቃላይ ዳሽቦርድ": {
    am: "📊 አጠቃላይ ዳሽቦርድ",
    om: "📊 Toora Agarsiisa Waliigalaa",
    ti: "📊 ጠቕላላ ዳሽቦርድ",
    yo: "📊 Ibi Akojọ Agbaye",
    en: "Global Dashboard"
  },
  "Backtest Calculator Control Room": {
    am: "የባክቴስት ካልኩሌተር መቆጣጠሪያ ክፍል",
    om: "Kutaa To'annoo Herrega Baaktestii",
    ti: "ክፍሊ ምቁጽጻር ባክቴስት ካልኩሌተር",
    yo: "Yara Iṣakoso Iṣiro Sẹhin",
    en: "Backtest Calculator Control Room"
  },
  "የባክቴስት ካልኩሌተር መቆጣጠሪያ ክፍል": {
    am: "የባክቴስት ካልኩሌተር መቆጣጠሪያ ክፍል",
    om: "Kutaa To'annoo Herrega Baaktestii",
    ti: "ክፍሊ ምቁጽጻር ባክቴስት ካልኩሌተር",
    yo: "Yara Iṣakoso Iṣiro Sẹhin",
    en: "Backtest Calculator Control Room"
  },
  "Focused backtest hours": {
    am: "የትኩረት ባክቴስት ሰዓታት",
    om: "Saatii Xiyyeeffannoo Baaktestii",
    ti: "ሰዓታት ጽዑቅ ባክቴስት",
    yo: "Awọn wakati idojukọ sẹhin",
    en: "Focused backtest hours"
  },
  "የትኩረት ባክቴስት ሰዓታት": {
    am: "የትኩረት ባክቴስት ሰዓታት",
    om: "Saatii Xiyyeeffannoo Baaktestii",
    ti: "ሰዓታት ጽዑቅ ባክቴስት",
    yo: "Awọn wakati idojukọ sẹhin",
    en: "Focused backtest hours"
  },
  "30-Day Backtest Challenge": {
    am: "የ30 ቀናት የኩዊንስ ፈተና",
    om: "Morkii Baaktestii Guyyaa 30",
    ti: "ፈተና ባክቴስት 30 መዓልትታት",
    yo: "Ipenija Idanwo Sẹhin Ọjọ 30",
    en: "30-Day Backtest Challenge"
  },
  "የ30 ቀናት የኩዊንስ ፈተና": {
    am: "የ30 ቀናት የኩዊንስ ፈተና",
    om: "Morkii Baaktestii Guyyaa 30",
    ti: "ፈተና ባክቴስት 30 መዓልትታት",
    yo: "Ipenija Idanwo Sẹhin Ọjọ 30",
    en: "30-Day Backtest Challenge"
  },
  "DAY-LOCK ACTIVE": {
    am: "የቀን-መቆለፊያ በርቷል",
    om: "Cufinsi Guyyaa Hojii Irra Jira",
    ti: "ዕጽዋ መዓልቲ ንጡፍ እዩ",
    yo: "Titiipa Ọjọ Nṣiṣẹ",
    en: "DAY-LOCK ACTIVE"
  },
  "የቀን-መቆለፊያ በርቷል": {
    am: "የቀን-መቆለፊያ በርቷል",
    om: "Cufinsi Guyyaa Hojii Irra Jira",
    ti: "ዕጽዋ መዓልቲ ንጡፍ እዩ",
    yo: "Titiipa Ọjọ Nṣiṣẹ",
    en: "DAY-LOCK ACTIVE"
  },
  "Challenge Start: ": {
    am: "የፈተና መጀመሪያ: ",
    om: "Jalqaba Morkii: ",
    ti: "መበገሲ ፈተና: ",
    yo: "Ibẹrẹ Ipenija: ",
    en: "Challenge Start: "
  },
  "የፈተና መጀመሪያ: ": {
    am: "የፈተና መጀመሪያ: ",
    om: "Jalqaba Morkii: ",
    ti: "መበገሲ ፈተና: ",
    yo: "Ibẹrẹ Ipenija: ",
    en: "Challenge Start: "
  },
  "Today's Active Goal Slot: ": {
    am: "የዛሬው የግብ ሰሌዳ: ",
    om: "Bakka Galma Guyyaa Har'aa: ",
    ti: "ናይ ሎሚ ቦታ ሸቶ: ",
    yo: "Iho Koko Oniwun Loni: ",
    en: "Today's Active Goal Slot: "
  },
  "የዛሬው የግብ ሰሌዳ: ": {
    am: "የዛሬው የግብ ሰሌዳ: ",
    om: "Bakka Galma Guyyaa Har'aa: ",
    ti: "ናይ ሎሚ ቦታ ሸቶ: ",
    yo: "Iho Koko Oniwun Loni: ",
    en: "Today's Active Goal Slot: "
  },
  "Reset Challenge & Set Start To Today": {
    am: "ፈተናውን ዳግም አስጀምር & ዛሬ አድርግ",
    om: "Morkii Deebisii Jalqabi",
    ti: "ፈተና ዳግም ጀምር",
    yo: "Tun Ipenija Ṣeto si Loni",
    en: "Reset Challenge & Set Start To Today"
  },
  "ፈተናውን ዳግም አስጀምር & ዛሬ አድርግ": {
    am: "ፈተናውን ዳግም አስጀምር & ዛሬ አድርግ",
    om: "Morkii Deebisii Jalqabi",
    ti: "ፈተና ዳግም ጀምር",
    yo: "Tun Ipenija Ṣeto si Loni",
    en: "Reset Challenge & Set Start To Today"
  },
  "Add Trade": {
    am: "+ ትሬድ ጨምር",
    om: "+ Daldala Dabaluu",
    ti: "+ ንግዲ ወስኽ",
    yo: "+ Fi Iṣowo Kun",
    en: "Add Trade"
  },
  "+ ትሬድ ጨምር": {
    am: "+ ትሬድ ጨምር",
    om: "+ Daldala Dabaluu",
    ti: "+ ንግዲ ወስኽ",
    yo: "+ Fi Iṣowo Kun",
    en: "Add Trade"
  },
  "Add Live Trade Journal Entry": {
    am: "አዲስ የትሬድ መዝገብ ያስገቡ",
    om: "Galmee Daldala Addaa Dabaluu",
    ti: "ሓድሽ መዝገብ ንግዲ የእትዉ",
    yo: "Fi Akọsilẹ Iṣowo Tuntun Kun",
    en: "Add Live Trade Journal Entry"
  },
  "አዲስ የትሬድ መዝገብ ያስገቡ": {
    am: "አዲስ የትሬድ መዝገብ ያስገቡ",
    om: "Galmee Daldala Addaa Dabaluu",
    ti: "ሓድሽ መዝገብ ንግዲ የእትዉ",
    yo: "Fi Akọsilẹ Iṣowo Tuntun Kun",
    en: "Add Live Trade Journal Entry"
  },
  "Submit Trade To Cloud": {
    am: "ትሬድ መዝግብ 💾",
    om: "Daldala Galmeessi 💾",
    ti: "ንግዲ መዝግብ 💾",
    yo: "Fi Iṣowo Pamọ 💾",
    en: "Submit Trade To Cloud"
  },
  "ትሬድ መዝግብ 💾": {
    am: "ትሬድ መዝግብ 💾",
    om: "Daldala Galmeessi 💾",
    ti: "ንግዲ መዝግብ 💾",
    yo: "Fi Iṣowo Pamọ 💾",
    en: "Submit Trade To Cloud"
  },
  "Position Size Calculator": {
    am: "የፖዚሽን ሳይዝ ካልኩሌተር",
    om: "Herrega Saayizii Qabiyyee",
    ti: "ካልኩሌተር ዓቐን ቦታ",
    yo: "Iṣiro Iwọn Ipo",
    en: "Position Size Calculator"
  },
  "የፖዚሽን ሳይዝ ካልኩሌተር": {
    am: "የፖዚሽን ሳይዝ ካልኩሌተር",
    om: "Herrega Saayizii Qabiyyee",
    ti: "ካልኩሌተር ዓቐን ቦታ",
    yo: "Iṣiro Iwọn Ipo",
    en: "Position Size Calculator"
  },
  "Account Balance ($)": {
    am: "የአካውንት መነሻ ገንዘብ ($)",
    om: "Balance Herregaa ($)",
    ti: "ዝተረፈ ሒሳብ ($)",
    yo: "Iye Owo Akọọlẹ ($)",
    en: "Account Balance ($)"
  },
  "የአካውንት መነሻ ገንዘብ ($)": {
    am: "የአካውንት መነሻ ገንዘብ ($)",
    om: "Balance Herregaa ($)",
    ti: "ዝተረፈ ሒሳብ ($)",
    yo: "Iye Owo Akọọlẹ ($)",
    en: "Account Balance ($)"
  },
  "የአካውንት ባላንስ ($)": {
    am: "የአካውንት መነሻ ገንዘብ ($)",
    om: "Balance Herregaa ($)",
    ti: "ዝተረፈ ሒሳብ ($)",
    yo: "Iye Owo Akọọlẹ ($)",
    en: "Account Balance ($)"
  },
  "Risk %": {
    am: "ሪስክ %",
    om: "Kufaatii %",
    ti: "ሓደጋ %",
    yo: "Ewu %",
    en: "Risk %"
  },
  "ሪስክ %": {
    am: "ሪስክ %",
    om: "Kufaatii %",
    ti: "ሓደጋ %",
    yo: "Ewu %",
    en: "Risk %"
  },
  "Stop Loss (Pips)": {
    am: "ስቶፕ ሎስ (Pips)",
    om: "Dhaabi Kufaatii (Pips)",
    ti: "ደውታ ክሳራ (Pips)",
    yo: "Duro Padanu (Pips)",
    en: "Stop Loss (Pips)"
  },
  "ስቶፕ ሎስ (Pips)": {
    am: "ስቶፕ ሎስ (Pips)",
    om: "Dhaabi Kufaatii (Pips)",
    ti: "ደውታ ክሳራ (Pips)",
    yo: "Duro Padanu (Pips)",
    en: "Stop Loss (Pips)"
  },
  "Pip Value ($)": {
    am: "የፒፕ ዋጋ ($)",
    om: "Gati Piippii ($)",
    ti: "ክብር ፒፕ ($)",
    yo: "Iye Pip ($)",
    en: "Pip Value ($)"
  },
  "የፒፕ ዋጋ ($)": {
    am: "የፒፕ ዋጋ ($)",
    om: "Gati Piippii ($)",
    ti: "ክብር ፒፕ ($)",
    yo: "Iye Pip ($)",
    en: "Pip Value ($)"
  },
  "Target Reward Ratio (R)": {
    am: "የትርፍ/ኪሳራ ግብ (R)",
    om: "Hanga Abdi Bu'aa (R)",
    ti: "ሸቶ ረብሓ (R)",
    yo: "Ipin Ere Ibi-afẹde (R)",
    en: "Target Reward Ratio (R)"
  },
  "የትርፍ/ኪሳራ ግብ (R)": {
    am: "የትርፍ/ኪሳራ ግብ (R)",
    om: "Hanga Abdi Bu'aa (R)",
    ti: "ሸቶ ረብሓ (R)",
    yo: "Ipin Ere Ibi-afẹde (R)",
    en: "Target Reward Ratio (R)"
  },
  "Calculate Size": {
    am: "ሳይዝ አስላ 🧮",
    om: "Hanga Herregi 🧮",
    ti: "ዓቐን ጸብጽብ 🧮",
    yo: "Ṣe iṣiro Iwọn 🧮",
    en: "Calculate Size"
  },
  "ሳይዝ አስላ 🧮": {
    am: "ሳይዝ አስላ 🧮",
    om: "Hanga Herregi 🧮",
    ti: "ዓቐን ጸብጽብ 🧮",
    yo: "Ṣe iṣiro Iwọn 🧮",
    en: "Calculate Size"
  },
  "Required Lot Size": {
    am: "የሚያስፈልገው የሎት መጠን",
    om: "Hanga Loottii Barbaachisu",
    ti: "ዝድለ ዓቐን ሎት",
    yo: "Iwọn Loti Ti O Nilò",
    en: "Required Lot Size"
  },
  "የሚያስፈልገው የሎት መጠን": {
    am: "የሚያስፈልገው የሎት መጠን",
    om: "Hanga Loottii Barbaachisu",
    ti: "ዝድለ ዓቐን ሎት",
    yo: "Iwọn Loti Ti O Nilò",
    en: "Required Lot Size"
  },
  "Total Amount at Risk": {
    am: "በአጠቃላይ ለኪሳራ የተጋለጠ ገንዘብ",
    om: "Waliigala Gati Kufaatii",
    ti: "ድምር ንሓደጋ ዝተቓለዐ ገንዘብ",
    yo: "Lapapọ Iye Ewu",
    en: "Total Amount at Risk"
  },
  "በአጠቃላይ ለኪሳራ የተጋለጠ ገንዘብ": {
    am: "በአጠቃላይ ለኪሳራ የተጋለጠ ገንዘብ",
    om: "Waliigala Gati Kufaatii",
    ti: "ድምር ንሓደጋ ዝተቓለዐ ገንዘብ",
    yo: "Lapapọ Iye Ewu",
    en: "Total Amount at Risk"
  },
  "Target Reward Amount": {
    am: "ግብ የተጣለበት የትርፍ መጠን",
    om: "Waliigala Gati Bu'aa",
    ti: "ሸቶ ዝተገብረሉ መጠን ረብሓ",
    yo: "Iye Ere Ibi-afẹde",
    en: "Target Reward Amount"
  },
  "ግብ የተጣለበት የትርፍ መጠን": {
    am: "ግብ የተጣለበት የትርፍ መጠን",
    om: "Waliigala Gati Bu'aa",
    ti: "ሸቶ ዝተገብረሉ መጠን ረብሓ",
    yo: "Iye Ere Ibi-afẹde",
    en: "Target Reward Amount"
  },
  "Active Cooldown Shield": {
    am: "የእረፍት ጊዜ መከላከያ",
    om: "Goochii Boqonnaa",
    ti: "ዕረፍቲ ዕቃበ",
    yo: "Ami Idaabobo Isinmi",
    en: "Active Cooldown Shield"
  },
  "የእረፍት ጊዜ መከላከያ": {
    am: "የእረፍት ጊዜ መከላከያ",
    om: "Goochii Boqonnaa",
    ti: "ዕረፍቲ ዕቃበ",
    yo: "Ami Idaabobo Isinmi",
    en: "Active Cooldown Shield"
  },
  "Psychology & Emotional Audit": {
    am: "የሳይኮሎጂ እና ስሜት ሂሳብ ምርመራ",
    om: "Xiinxala Miiraa fi Xiinsammuu",
    ti: "ምርመራ ስነ-ልቦናዊ ስምዒታትን",
    yo: "Atupale Imọlara ati Ẹmi",
    en: "Psychology & Emotional Audit"
  },
  "የሳይኮሎጂ እና ስሜት ሂሳብ ምርመራ": {
    am: "የሳይኮሎጂ እና ስሜት ሂሳብ ምርመራ",
    om: "Xiinxala Miiraa fi Xiinsammuu",
    ti: "ምርመራ ስነ-ልቦናዊ ስምዒታትን",
    yo: "Atupale Imọlara ati Ẹmi",
    en: "Psychology & Emotional Audit"
  },
  "Psychological Pattern Recognition (FREE API)": {
    am: "የስነ-ልቦና ባህሪ ረቂቅ ትንተና (FREE GEMINI API)",
    om: "Barruu Xiinsammuu addaa (FREE API)",
    ti: "ምርመራ ባህርያት ስነ-ልቦና (FREE API)",
    yo: "Idanimọ Apẹẹrẹ Imọ-jinlẹ (FREE API)",
    en: "Psychological Pattern Recognition (FREE API)"
  },
  "የስነ-ልቦና ባህሪ ረቂቅ ትንተና (FREE GEMINI API)": {
    am: "የስነ-ልቦና ባህሪ ረቂቅ ትንተና (FREE GEMINI API)",
    om: "Barruu Xiinsammuu addaa (FREE API)",
    ti: "ምርመራ ባህርያት ስነ-ልቦና (FREE API)",
    yo: "Idanimọ Apẹẹrẹ Imọ-jinlẹ (FREE API)",
    en: "Psychological Pattern Recognition (FREE API)"
  },
  "Total Confessions": {
    am: "ጠቅላላ ኑዛዜዎች",
    om: "Waliigala Himannaa",
    ti: "ድምር ኑዛዜታት",
    yo: "Lapapọ Awọn Ijẹwọ",
    en: "Total Confessions"
  },
  "ጠቅላላ ኑዛዜዎች": {
    am: "ጠቅላላ ኑዛዜዎች",
    om: "Waliigala Himannaa",
    ti: "ድምር ኑዛዜታት",
    yo: "Lapapọ Awọn Ijẹwọ",
    en: "Total Confessions"
  },
  "Voice Memos": {
    am: "ድምፅ ማስታወሻዎች",
    om: "Sagaleewwan Galmeeffaman",
    ti: "ክፍሊ ድምጽታት",
    yo: "Awọn Akọsilẹ Ohun",
    en: "Voice Memos"
  },
  "ድምፅ ማስታወሻዎች": {
    am: "ድምፅ ማስታወሻዎች",
    om: "Sagaleewwan Galmeeffaman",
    ti: "ክፍሊ ድምጽታት",
    yo: "Awọn Akọsilẹ Ohun",
    en: "Voice Memos"
  },
  "Core Emotional Leaks": {
    am: "ከፍተኛ ድክመት",
    om: "Dhiibbaa Miiraa Giddugaleessaa",
    ti: "ዝለዓለ ድክመት ስምዒት",
    yo: "Awọn n jo Imọlara Core",
    en: "Core Emotional Leaks"
  },
  "ከፍተኛ ድክመት": {
    am: "ከፍተኛ ድክመት",
    om: "Dhiibbaa Miiraa Giddugaleessaa",
    ti: "ዝለዓለ ድክመት ስምዒት",
    yo: "Awọn n jo Imọlara Core",
    en: "Core Emotional Leaks"
  },
  "Mindset IQ": {
    am: "የስሜት ቁጥጥር ደረጃ",
    om: "Sadarkaa Bilchina Miiraa",
    ti: "ዓቐን ቁጽጽር ስምዒት",
    yo: "Ipele Iṣakoso Imọlara",
    en: "Mindset IQ"
  },
  "የስሜት ቁጥጥር ደረጃ": {
    am: "የስሜት ቁጥጥር ደረጃ",
    om: "Sadarkaa Bilchina Miiraa",
    ti: "ዓቐን ቁጽጽር ስምዒት",
    yo: "Ipele Iṣakoso Imọlara",
    en: "Mindset IQ"
  },
  "Analyzing Mind Leaks...": {
    am: "የስሜት መረብ ሲተነተን...",
    om: "Miira xiinxalamaa jira...",
    ti: "መረብ ስምዒት ይተንተን ኣሎ...",
    yo: "Atupale Awọn n jo Imọlara n tẹsiwaju...",
    en: "Analyzing Mind Leaks..."
  },
  "የስሜት መረብ ሲተነተን...": {
    am: "የስሜት መረብ ሲተነተን...",
    om: "Miira xiinxalamaa jira...",
    ti: "መረብ ስምዒት ይተንተን ኣሎ...",
    yo: "Atupale Awọn n jo Imọlara n tẹsiwaju...",
    en: "Analyzing Mind Leaks..."
  },
  "Analyze Psychological Patterns": {
    am: "የስሜት ግንኙነትን በ AI መመርምር",
    om: "Kallattii Miiraa AI'n xionxaluu",
    ti: "መረብ ስምዒት ብ AI ፈትሽ",
    yo: "Atupale Awọn Imọlara nipa AI",
    en: "Analyze Psychological Patterns"
  },
  "የስሜት ግንኙነትን በ AI መመርምር": {
    am: "የስሜት ግንኙነትን በ AI መመርምር",
    om: "Kallattii Miiraa AI'n xionxaluu",
    ti: "መረብ ስምዒት ብ AI ፈትሽ",
    yo: "Atupale Awọn Imọlara nipa AI",
    en: "Analyze Psychological Patterns"
  },
  "Search confessions, mistakes, or pairs...": {
    am: "በስሜት ጽሁፍ ወይም ጥፋት ይፈልጉ...",
    om: "Kufiitii ykn miiraan barbaadi...",
    ti: "ብመዝገብ ስምዒት ወይ ጌጋታት ድለ...",
    yo: "Wa awọn ijẹwọ tabi awọn aṣiṣe...",
    en: "Search confessions, mistakes, or pairs..."
  },
  "በስሜት ጽሁፍ ወይም ጥፋት ይፈልጉ...": {
    am: "በስሜት ጽሁፍ ወይም ጥፋት ይፈልጉ...",
    om: "Kufiitii ykn miiraan barbaadi...",
    ti: "ብመዝገብ ስምዒት ወይ ጌጋታት ድለ...",
    yo: "Wa awọn ijẹwọ tabi awọn aṣiṣe...",
    en: "Search confessions, mistakes, or pairs..."
  },
  "All Moods": {
    am: "ሁሉም የሰሜት አይነቶች",
    om: "Hala miira hunda",
    ti: "ኹሉም ዓይነት ስምዒታት",
    yo: "Gbogbo Awọn Imọlara",
    en: "All Moods"
  },
  "ሁሉም የሰሜት አይነቶች": {
    am: "ሁሉም የሰሜት አይነቶች",
    om: "Hala miira hunda",
    ti: "ኹሉም ዓይነት ስምዒታት",
    yo: "Gbogbo Awọn Imọlara",
    en: "All Moods"
  },
  "Voice Memo Only": {
    am: "ድምፅ ያላቸው ብቻ",
    om: "Galmee sagale qofa",
    ti: "ድምጺ ዘለዎም ጥራይ",
    yo: "Akọsilẹ Ohun Nikan",
    en: "Voice Memo Only"
  },
  "ድምፅ ያላቸው ብቻ": {
    am: "ድምፅ ያላቸው ብቻ",
    om: "Galmee sagale qofa",
    ti: "ድምጺ ዘለዎም ጥራይ",
    yo: "Akọsilẹ Ohun Nikan",
    en: "Voice Memo Only"
  },
  "Emotional Growth & Composure Timeline": {
    am: "የስብዕና እና የስሜት እድገት የጊዜ ሰሌዳ",
    om: "Guddina Miiraafi Adeemsa Yeroo",
    ti: "ምዕባለን ቁጽጽርን ስምዒት",
    yo: "Idagbasoke Imọlara & Aago Composure",
    en: "Emotional Growth & Composure Timeline"
  },
  "የስብዕና እና የስሜት እድገት የጊዜ ሰሌዳ": {
    am: "የስብዕና እና የስሜት እድገት የጊዜ ሰሌዳ",
    om: "Guddina Miiraafi Adeemsa Yeroo",
    ti: "ምዕባለን ቁጽጽርን ስምዒት",
    yo: "Idagbasoke Imọlara & Aago Composure",
    en: "Emotional Growth & Composure Timeline"
  },
  "No Emotional Logs Found": {
    am: "ምንም ስሜት ፈጣሪነት አልተገኘም",
    om: "Galmeen miira hin argamne",
    ti: "ዝተረኽበ መዝገብ ስምዒት የለን",
    yo: "Ko si Awọn iwe-ipamọ Alaye Imọlara",
    en: "No Emotional Logs Found"
  },
  "ምንም ስሜት ፈጣሪነት አልተገኘም": {
    am: "ምንም ስሜት ፈጣሪነት አልተገኘም",
    om: "Galmeen miira hin argamne",
    ti: "ዝተረኽበ መዝገብ ስምዒት የለን",
    yo: "Ko si Awọn iwe-ipamọ Alaye Imọlara",
    en: "No Emotional Logs Found"
  },
  "Edit Profile Username": {
    am: "የተጠቃሚ ስም ማስተካከያ (Username Setting)",
    om: "Hassanawwaa Maqaa",
    ti: "ቅንብር ስም ተጠቃሚ",
    yo: "Ṣatunkọ Orukọ Olumulo",
    en: "Edit Profile Username"
  },
  "የተጠቃሚ ስም ማስተካከያ (Username Setting)": {
    am: "የተጠቃሚ ስም ማስተካከያ (Username Setting)",
    om: "Hassanawwaa Maqaa",
    ti: "ቅንብር ስም ተጠቃሚ",
    yo: "Ṣatunkọ Orukọ Olumulo",
    en: "Edit Profile Username"
  },
  "Update Username 💾": {
    am: "ስም ቀይር 💾",
    om: "Maqaa Jijjiiri 💾",
    ti: "ስም ቀይር 💾",
    yo: "Tun Orukọ Olumulo Ṣe 💾",
    en: "Update Username 💾"
  },
  "ስም ቀይር 💾": {
    am: "ስም ቀይር 💾",
    om: "Maqaa Jijjiiri 💾",
    ti: "ስም ቀይር 💾",
    yo: "Tun Orukọ Olumulo Ṣe 💾",
    en: "Update Username 💾"
  },
  "Weekly Performance Goal": {
    am: "የሳምንት የትርፍ ግብ ማዋቀሪያ",
    om: "Galma Bu'aa Torban Gegeessaa",
    ti: "ሸቶ ጸብጻብ ረብሓ ሳምንታዊ",
    yo: "Ibi-afẹde Iṣe Ọsẹ",
    en: "Weekly Performance Goal"
  },
  "የሳምንት የትርፍ ግብ ማዋቀሪያ": {
    am: "የሳምንት የትርፍ ግብ ማዋቀሪያ",
    om: "Galma Bu'aa Torban Gegeessaa",
    ti: "ሸቶ ጸብጻብ ረብሓ ሳምንታዊ",
    yo: "Ibi-afẹde Iṣe Ọsẹ",
    en: "Weekly Performance Goal"
  },
  "Weekly Profit Goal ($)": {
    am: "የሳምንት ግብ ($)",
    om: "Galma Torbee ($)",
    ti: "ሳምንታዊ ሸቶ ($)",
    yo: "Ibi-afẹde Ere Ọsẹ ($)",
    en: "Weekly Profit Goal ($)"
  },
  "የሳምንት ግብ ($)": {
    am: "የሳምንት ግብ ($)",
    om: "Galma Torbee ($)",
    ti: "ሳምንታዊ ሸቶ ($)",
    yo: "Ibi-afẹde Ere Ọsẹ ($)",
    en: "Weekly Profit Goal ($)"
  },
  "Enter new username": {
    am: "አዲስ የተጠቃሚ ስም ያስገቡ",
    om: "Maqaa haaraa galchi",
    ti: "ሓድሽ ስም የእትዉ",
    yo: "Fi orukọ olumulo titun kun",
    en: "Enter new username"
  },
  "አዲስ የተጠቃሚ ስም ያስገቡ": {
    am: "አዲስ የተጠቃሚ ስም ያስገቡ",
    om: "Maqaa haaraa galchi",
    ti: "ሓድሽ ስም የእትዉ",
    yo: "Fi orukọ olumulo titun kun",
    en: "Enter new username"
  },
  "Calculation Mode": {
    am: "የሂሳብ ስሌት ሁኔታ",
    om: "Akkaataa Herregaa (Calculation Mode)",
    ti: "ዓይነት ስሌት",
    yo: "Ipo Iṣiro",
    en: "Calculation Mode"
  },
  "Enter stop loss in pips directly or derive it from price levels": {
    am: "የስቶፕ-ሎስ ርቀትን በቀጥታ በፒፕስ ማስገባት ወይም በገበያ ዋጋ ማስላት ይችላሉ",
    om: "Fageenya stop-loss qajeeltoodhaan piipsiin galchuu ykn gadi fageenya gatii irraa herreguu dandeessu",
    ti: "ርሕቀት ስቶፕ-ሎስ ብፒፕስ የእትዉ ወይ ካብ ዋጋ ዕዳጋ ስላሕ",
    yo: "Fi pips duro padanu si ibi taara tabi gba lati awọn ipele idiyele",
    en: "Enter stop loss in pips directly or derive it from price levels"
  },
  "Simple Pips": {
    am: "በፒፕስ (Simple Pips)",
    om: "Pips Salphaa (Simple Pips)",
    ti: "ቀሊል ፒፕስ",
    yo: "Pips Rọrun",
    en: "Simple Pips"
  },
  "Price Levels": {
    am: "በዋጋ (Advanced Prices)",
    om: "Sadarkaa Gatii (Price Levels)",
    ti: "ደረጃታት ዋጋ",
    yo: "Awọn ipele Iye",
    en: "Price Levels"
  },
  "Risk % per trade": {
    am: "የስጋት መጠን (%)",
    om: "Hanga Riskii daldala tokkoo (%)",
    ti: "ዓቐን ሓደጋ (%)",
    yo: "Ewu % fun iṣowo",
    en: "Risk % per trade"
  },
  "Asset Class": {
    am: "የአሴት አይነት (Asset Class)",
    om: "Akaakuu Reessorsii (Asset Class)",
    ti: "ዓይነት ሃብቲ",
    yo: "Ipele Ohun-ini",
    en: "Asset Class"
  },
  "Changes standard pip resolution & value multipliers automatically": {
    am: "የአሴት ምርጫው የፒፕስ እና ሎት ዋጋን በራስ-ሰር ያስተካክላል",
    om: "Filannoon reessorsichaa gatii piipsii fi lootii ofumaan sirreessa",
    ti: "ምርጫ ሃብቲ ንክብር ፒፕስን ሎትን ብባዕሉ ይእርም",
    yo: "Ṣe atunṣe ipinnu pip boṣewa & awọn multipliers iye laifọwọyi",
    en: "Changes standard pip resolution & value multipliers automatically"
  },
  "Stop loss (pips)": {
    am: "ስቶፕ ሎስ በፒፕ (Stop Loss)",
    om: "Stop loss (pips)",
    ti: "ስቶፕ ሎስ (ፒፕስ)",
    yo: "Duro padanu (pips)",
    en: "Stop loss (pips)"
  },
  "Entry Price ($)": {
    am: "የመግቢያ ዋጋ",
    om: "Gatii Seensaa ($)",
    ti: "ዋጋ ምእታው ($)",
    yo: "Iye Wọle ($)",
    en: "Entry Price ($)"
  },
  "Stop Loss Price ($)": {
    am: "ስቶፕ ሎስ ዋጋ",
    om: "Gatii Stop Loss ($)",
    ti: "ዋጋ ስቶፕ ሎስ ($)",
    yo: "Iye Duro Padanu ($)",
    en: "Stop Loss Price ($)"
  },
  "Take Profit Price ($)": {
    am: "ታርጌት ትርፍ ዋጋ",
    om: "Gatii Take Profit ($)",
    ti: "ዋጋ መኽሰብ ($)",
    yo: "Iye Gba Èrè ($)",
    en: "Take Profit Price ($)"
  },
  "Pip value ($ Standard Lot)": {
    am: "የፒፕ ዋጋ ለአንድ ሎት (Pip Value for 1 Lot)",
    om: "Gati Piippii (Standard Lot)",
    ti: "ክብር ፒፕስ (ስእለ ሎት)",
    yo: "Iye Pip (Standard Lot)",
    en: "Pip value ($ Standard Lot)"
  },
  "Standardized to $10 for 1.0 Forex Lot": {
    am: "ለአብዛኛዎቹ ጥንዶች $10 መደበኛ ነው",
    om: "Cimdii baay'eef standardiin isaa $10 dha",
    ti: "ንመብዛሕትኦም ጽምድታት $10 ልሙድ እዩ",
    yo: "Ṣe deede si $10 fun 1.0 Forex Loti",
    en: "Standardized to $10 for 1.0 Forex Lot"
  },
  "Target RR Ratio": {
    am: "ታርጌት አር-አር (Target RR)",
    om: "Target RR Ratio",
    ti: "ታርጌት RR ሬሾ",
    yo: "Ipin RR Ibi-afẹde",
    en: "Target RR Ratio"
  },
  "Calculated RR Ratio": {
    am: "የስሌት አር-አር (Calculated RR)",
    om: "Riskii fi Bu'aa Hameera",
    ti: "ዝተጸባጸበ RR ሬሾ",
    yo: "Ipin RR ti a ṣe iṣiro",
    en: "Calculated RR Ratio"
  },
  "Derived dynamically from price levels": {
    am: "በመግቢያ እና ስቶፕ ሎስ ዋጋ በራስ-ሰር የተገኘ",
    om: "Ofumaan sadarkaa gatii irraa kan argame",
    ti: "ብባዕሉ ካብ ዋጋ ደረጃታት ዝተረኽበ",
    yo: "Gba lati awọn ipele idiyele laifọwọyi",
    en: "Derived dynamically from price levels"
  },
  "Daily Max Loss Limit (%)": {
    am: "ዕለታዊ ከፍተኛ የኪሳራ ገደብ (%)",
    om: "Hanga Kisaaraa Guyyaatti (%)",
    ti: "ዕለታዊ ዝለዓለ ክሳራ (%)",
    yo: "Ewu Pipadanu Ti O Pọju Lojoojumọ (%)",
    en: "Daily Max Loss Limit (%)"
  },
  "Your strategic rule base protective ceiling": {
    am: "ዕለታዊ የኪሳራ ገደብ እንዳያልፉ ይጠብቃል",
    om: "Gadi-buaa kisaaraa guyyaa kee ittisa",
    ti: "ዕለታዊ ክሳራ ከይበዝሕ ይከላኸል",
    yo: "Aja aabo ofin ilana rẹ",
    en: "Your strategic rule base protective ceiling"
  },
  "Calculated Lot Size": {
    am: "የተሰላ የሎት መጠን (Calculated Lots)",
    om: "Hanga Lootii Hameera",
    ti: "ዝተጸባጸበ ዓቐን ሎት",
    yo: "Iwọn Loti Ti a Ṣe iṣiro",
    en: "Calculated Lot Size"
  },
  "Risk Amount": {
    am: "የስጋት መጠን በዶላር",
    om: "Hanga Riskii ($)",
    ti: "ዓቐን ሓደጋ",
    yo: "Iye Ewu",
    en: "Risk Amount"
  },
  "Potential Reward": {
    am: "ሊገኝ የሚችል ትርፍ",
    om: "Bu'aa Argamu Danda'u",
    ti: "ክረክብ ዝኽእል ረብሓ",
    yo: "Èrè To Le Jẹ",
    en: "Potential Reward"
  },
  "Risk-to-Reward ratio": {
    am: "የስጋት-ወደ-ትርፍ መጠን (Risk-to-Reward Ratio)",
    om: "Riskii fi Bu'aa (RR Ratio)",
    ti: "ሬሾ ሓደጋን ረብሓን",
    yo: "Ipin Ewu-si-Èrè",
    en: "Risk-to-Reward ratio"
  },
  "Broker Terminal Sizing Matrix": {
    am: "የተለያዩ የሎት መጠኖች ዝርዝር (Lot Sizing Matrix)",
    om: "Tarree Hanga Lootii",
    ti: "ዝርዝር ዓቐን ሎት",
    yo: "Matrix Iwọn Loti ebute",
    en: "Broker Terminal Sizing Matrix"
  },
  "Standard Lots (100k)": {
    am: "መደበኛ ሎት (Standard Lots)",
    om: "Standard Lots (100k)",
    ti: "ልሙድ ሎት (100k)",
    yo: "Standard Loti (100k)",
    en: "Standard Lots (100k)"
  },
  "Mini Lots (10k)": {
    am: "ሚኒ ሎት (Mini Lots)",
    om: "Mini Lots (10k)",
    ti: "ሚኒ ሎት (10k)",
    yo: "Mini Loti (10k)",
    en: "Mini Lots (10k)"
  },
  "Micro Lots (1k)": {
    am: "ማይክሮ ሎት (Micro Lots)",
    om: "Micro Lots (1k)",
    ti: "ማይክሮ ሎት (1k)",
    yo: "Micro Loti (1k)",
    en: "Micro Lots (1k)"
  },
  "Survival Buffer": {
    am: "የመከላከያ ሰሌዳ (Survival Buffer)",
    om: "Survival Buffer",
    ti: "መከላኸሊ ሰሌዳ",
    yo: "Ipa Aabo Iwalaaye",
    en: "Survival Buffer"
  },
  "CRITICAL RISK WARNING: Single Trade Violates Daily Max Loss Limit!": {
    am: "አስጊ ደረጃ! ይህ ትሬድ ዕለታዊ የኪሳራ ገደብዎን ይጥሳል",
    om: "Akeekkachiisa Riskii: Daldalli kun kisaaraa guyyaa kee ni dabarsa",
    ti: "ጠንቃቐ! እዚ ንግዲ እዚ ነቲ ዕለታዊ ዝለዓለ ክሳራ ይጥሕስ ኣሎ",
    yo: "IKILO EWU PATAKI: Iṣowo Kan Violated Iwọn Pipadanu Ti O Pọju Lojoojumọ!",
    en: "CRITICAL RISK WARNING: Single Trade Violates Daily Max Loss Limit!"
  },
  "Your calculated risk per trade is equal to or greater than your total protective daily maximum loss threshold. Do not take this trade.": {
    am: "የዚህ ትሬድ ስጋት ከመደበኛው የኪሳራ ገደብ በላይ ነው። ይህንን ትሬድ መውሰድ አይመከርም።",
    om: "Riskii herregame hanga kisaaraa kee dabarsee jira. Daldala kana hin jalaqabin.",
    ti: "ሓደጋ እዚ ንግዲ እዚ ካብቲ ዕለታዊ ናይ ክሳራ ገደብ ንላዕሊ እዩ። እዚ ንግዲ እዚ ኣይመከርን።",
    yo: "Ewu ti o fojusi fun iṣowo kan jẹ dọgba tabi tobi ju ala pipadanu aabo rẹ. Maṣe mu iṣowo yii.",
    en: "Your calculated risk per trade is equal to or greater than your total protective daily maximum loss threshold. Do not take this trade."
  },
  "Aggressive Leverage Notice": {
    am: "ከፍተኛ የስጋት መጠን ማስጠንቀቂያ",
    om: "Akeekkachiisa Leverage Ol'aanaa",
    ti: "ምልክታ ልዑል ሌቨሬጅ",
    yo: "Akiyesi Leverage Olona",
    en: "Aggressive Leverage Notice"
  },
  "Your trade risk exceeds the professional 2% ceiling. Conserving capital ensures you can survive multi-day drawdown periods and execute consecutive snipes.": {
    am: "የአንድ ትሬድ ስጋት ከ 2% በላይ ነው። ኪሳራዎች ቢከተሉ አካውንትዎን በፍጥነት ሊያሳጡ ስለሚችሉ መጠኑን እንዲቀንሱ ይመከራል።",
    om: "Riskii daldalaa kee professional 2% ol ta'eera. Capital eeggachuun kufaatii daldala sitti mijeessa.",
    ti: "ሓደጋ እዚ ንግዲ እዚ ካብ 2% ንላዕሊ እዩ። ነቲ ካፒታልካ ብምዕቃብ ነዊሕ ክሳራታት ክትጻወር ትኽእል ኢኻ።",
    yo: "Ewu iṣowo rẹ kọja 2% oke ti o mọye. Fifipamọ olu-ilu rẹ ṣe idaniloju pe o le yege awọn akoko pipadanu.",
    en: "Your trade risk exceeds the professional 2% ceiling. Conserving capital ensures you can survive multi-day drawdown periods and execute consecutive snipes."
  }
};

