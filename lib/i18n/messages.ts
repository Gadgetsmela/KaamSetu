import { DEFAULT_LANG, type Lang } from "./languages";

// Poore app me dikhne wale aam shabd (navbar wagaira).
// English me har key honi chahiye; baaki bhashaon me jo key chhoot jaye,
// wahan English dikhegi. Native speaker se ek baar check zaroor karwayein.
const en = {
  jobs: "Jobs",
  worker: "Worker",
  owner: "Owner",
  notifications: "Notifications",
  profile: "Profile",
  logout: "Logout",
  menu: "Menu",
  language: "Language",
  login: "Login",
  signup: "Sign up",
};

// Login / Sign up buttons (navbar me, jab user logged-in nahi hai)
const authWords: Record<Lang, Messages> = {
  en: {},
  hi: { login: "लॉग इन", signup: "नया खाता" },
  bn: { login: "লগ ইন", signup: "নতুন অ্যাকাউন্ট" },
  mr: { login: "लॉग इन", signup: "नवीन खाते" },
  ta: { login: "உள்நுழை", signup: "புதிய கணக்கு" },
  te: { login: "లాగిన్", signup: "కొత్త ఖాతా" },
  kn: { login: "ಲಾಗಿನ್", signup: "ಹೊಸ ಖಾತೆ" },
  ml: { login: "ലോഗിൻ", signup: "പുതിയ അക്കൗണ്ട്" },
  gu: { login: "લૉગ ઇન", signup: "નવું ખાતું" },
  pa: { login: "ਲੌਗ ਇਨ", signup: "ਨਵਾਂ ਖਾਤਾ" },
  or: { login: "ଲଗ୍ ଇନ୍", signup: "ନୂଆ ଆକାଉଣ୍ଟ" },
  as: { login: "লগ ইন", signup: "নতুন একাউণ্ট" },
  ur: { login: "لاگ ان", signup: "نیا اکاؤنٹ" },
  ne: { login: "लग इन", signup: "नयाँ खाता" },
};

export type MessageKey = keyof typeof en;
type Messages = Partial<Record<MessageKey, string>>;

const messages: Record<Lang, Messages> = {
  en,
  hi: { jobs: "काम", worker: "वर्कर", owner: "मालिक", notifications: "सूचनाएँ", profile: "प्रोफ़ाइल", logout: "लॉग आउट", menu: "मेनू", language: "भाषा" },
  bn: { jobs: "কাজ", worker: "কর্মী", owner: "মালিক", notifications: "বিজ্ঞপ্তি", profile: "প্রোফাইল", logout: "লগ আউট", menu: "মেনু", language: "ভাষা" },
  mr: { jobs: "कामे", worker: "कामगार", owner: "मालक", notifications: "सूचना", profile: "प्रोफाइल", logout: "लॉग आउट", menu: "मेनू", language: "भाषा" },
  ta: { jobs: "வேலைகள்", worker: "தொழிலாளர்", owner: "உரிமையாளர்", notifications: "அறிவிப்புகள்", profile: "சுயவிவரம்", logout: "வெளியேறு", menu: "மெனு", language: "மொழி" },
  te: { jobs: "పనులు", worker: "కార్మికుడు", owner: "యజమాని", notifications: "నోటిఫికేషన్లు", profile: "ప్రొఫైల్", logout: "లాగ్ అవుట్", menu: "మెనూ", language: "భాష" },
  kn: { jobs: "ಕೆಲಸಗಳು", worker: "ಕಾರ್ಮಿಕ", owner: "ಮಾಲೀಕ", notifications: "ಅಧಿಸೂಚನೆಗಳು", profile: "ಪ್ರೊಫೈಲ್", logout: "ಲಾಗ್ ಔಟ್", menu: "ಮೆನು", language: "ಭಾಷೆ" },
  ml: { jobs: "ജോലികൾ", worker: "തൊഴിലാളി", owner: "ഉടമ", notifications: "അറിയിപ്പുകൾ", profile: "പ്രൊഫൈൽ", logout: "ലോഗ് ഔട്ട്", menu: "മെനു", language: "ഭാഷ" },
  gu: { jobs: "કામ", worker: "કામદાર", owner: "માલિક", notifications: "સૂચનાઓ", profile: "પ્રોફાઇલ", logout: "લૉગ આઉટ", menu: "મેનુ", language: "ભાષા" },
  pa: { jobs: "ਕੰਮ", worker: "ਕਾਮਾ", owner: "ਮਾਲਕ", notifications: "ਸੂਚਨਾਵਾਂ", profile: "ਪ੍ਰੋਫਾਈਲ", logout: "ਲੌਗ ਆਉਟ", menu: "ਮੀਨੂ", language: "ਭਾਸ਼ਾ" },
  or: { jobs: "କାମ", worker: "ଶ୍ରମିକ", owner: "ମାଲିକ", notifications: "ବିଜ୍ଞପ୍ତି", profile: "ପ୍ରୋଫାଇଲ୍", logout: "ଲଗ୍ ଆଉଟ୍", menu: "ମେନୁ", language: "ଭାଷା" },
  as: { jobs: "কাম", worker: "শ্ৰমিক", owner: "মালিক", notifications: "জাননী", profile: "প্ৰফাইল", logout: "লগ আউট", menu: "মেনু", language: "ভাষা" },
  ur: { jobs: "کام", worker: "کارکن", owner: "مالک", notifications: "اطلاعات", profile: "پروفائل", logout: "لاگ آؤٹ", menu: "مینو", language: "زبان" },
  ne: { jobs: "कामहरू", worker: "कामदार", owner: "मालिक", notifications: "सूचनाहरू", profile: "प्रोफाइल", logout: "लग आउट", menu: "मेनु", language: "भाषा" },
};

export function getMessages(lang: Lang): Record<MessageKey, string> {
  return { ...messages[DEFAULT_LANG], ...messages[lang], ...authWords[lang] } as Record<MessageKey, string>;
}
