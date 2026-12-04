import { Language, LocalizedText } from "@/types";

export const LANGUAGE_META: Record<
  Language,
  { label: string; nativeName: string; speechCode: string }
> = {
  en: { label: "English", nativeName: "English", speechCode: "en-IN" },
  hi: { label: "Hindi", nativeName: "हिन्दी", speechCode: "hi-IN" },
  bn: { label: "Bengali", nativeName: "বাংলা", speechCode: "bn-IN" },
};

export const UI_TEXT = {
  brandTagline: {
    en: "Saathi to Your Future",
    hi: "आपके भविष्य का साथी",
    bn: "আপনার ভবিষ্যতের সাথী",
  },
  nav: {
    home: { en: "Home", hi: "होम", bn: "হোম" },
    recommendations: {
      en: "For You",
      hi: "आपके लिए",
      bn: "আপনার জন্য",
    },
    opportunities: {
      en: "Opportunities For You",
      hi: "आपके लिए अवसर",
      bn: "আপনার জন্য সুযোগ",
    },
    findScholarships: {
      en: "Find Scholarships",
      hi: "छात्रवृत्ति खोजें",
      bn: "বৃত্তি খুঁজুন",
    },
    findInternships: {
      en: "Find Internships",
      hi: "इंटर्नशिप खोजें",
      bn: "ইন্টার্নশিপ খুঁজুন",
    },
    findResearch: {
      en: "Research & Fellowships",
      hi: "रिसर्च और फ़ेलोशिप",
      bn: "রিসার্চ ও ফেলোশিপ",
    },
    findJobs: {
      en: "Find Jobs",
      hi: "नौकरी खोजें",
      bn: "চাকরি খুঁজুন",
    },
    profile: { en: "My Profile", hi: "मेरी प्रोफ़ाइल", bn: "আমার প্রোফাইল" },
    scholarships: { en: "Find Scholarships", hi: "छात्रवृत्ति खोजें", bn: "বৃত্তি খুঁজুন" },
    eligibility: { en: "Eligibility Check", hi: "पात्रता जांच", bn: "যোগ্যতা যাচাই" },
    documents: { en: "Document Checklist", hi: "दस्तावेज़ सूची", bn: "নথিপত্র তালিকা" },
    assistant: { en: "Application Assistant", hi: "आवेदन सहायक", bn: "আবেদন সহায়ক" },
    progress: { en: "My Progress", hi: "मेरी प्रगति", bn: "আমার অগ্রগতি" },
    helpdesk: { en: "Helpdesk Mode", hi: "हेल्पडेस्क मोड", bn: "হেল্পডেস্ক মোড" },
    pro: { en: "FormSaathi Pro", hi: "FormSaathi प्रो", bn: "FormSaathi প্রো" },
    help: { en: "Help & Support", hi: "सहायता", bn: "সাহায্য ও সহায়তা" },
  },
  hero: {
    badge: {
      en: "Voice-First Scholarship Companion • Demo MVP",
      hi: "वॉइस-फर्स्ट छात्रवृत्ति साथी • डेमो MVP",
      bn: "ভয়েস-ফার্স্ট বৃত্তি সাথী • ডেমো MVP",
    },
    title: {
      en: "Hello, Future Scholar!",
      hi: "नमस्ते, भविष्य के विद्वान!",
      bn: "নমস্কার, ভবিষ্যতের মেধাবী!",
    },
    subtitle: {
      en: "Let's find the right scholarship for you.",
      hi: "आइए आपके लिए सही छात्रवृत्ति खोजें।",
      bn: "চলুন আপনার জন্য সঠিক বৃত্তি খুঁজে বের করি।",
    },
    desc: {
      en: "Just speak or type in English, Hindi, or Bengali — I'll guide you through eligibility, documents, and form readiness step by step.",
      hi: "बस बोलें या लिखें — मैं आपको पात्रता, दस्तावेज़ और आवेदन की तैयारी में चरण-दर-चरण मार्गदर्शन दूँगा।",
      bn: "শুধু কথা বলুন বা লিখুন — আমি যোগ্যতা, নথিপত্র এবং আবেদনের প্রস্তুতিতে ধাপে ধাপে সাহায্য করব।",
    },
    talkBtn: {
      en: "Talk to FormSaathi",
      hi: "FormSaathi से बात करें",
      bn: "FormSaathi-র সাথে কথা বলুন",
    },
    listeningBtn: {
      en: "Listening... Tap to Stop",
      hi: "सुन रहा हूँ... रोकने के लिए दबाएं",
      bn: "শুনছি... থামাতে ট্যাপ করুন",
    },
    exploreBtn: {
      en: "Explore Demo Scholarships",
      hi: "डेमो छात्रवृत्तियाँ देखें",
      bn: "ডেমো বৃত্তি দেখুন",
    },
  },
  demoBanner: {
    en: "DEMONSTRATION DATA: Scholarships shown below are simulated examples for practice. Always verify live schemes on official portals like scholarships.gov.in.",
    hi: "डेमो डेटा: नीचे दिखाई गई छात्रवृत्तियाँ अभ्यास के लिए सिमुलेटेड उदाहरण हैं। scholarships.gov.in जैसे आधिकारिक पोर्टल पर हमेशा लाइव योजनाएँ जांचें।",
    bn: "ডেমো ডেটা: নিচে দেখানো বৃত্তিগুলি অনুশীলনের জন্য সিমুলেটেড উদাহরণ। scholarships.gov.in-এর মতো অফিসিয়াল পোর্টালে সর্বদা লাইভ প্রকল্প যাচাই করুন।",
  },
  privacyBanner: {
    en: "Privacy First: FormSaathi never asks for Aadhaar numbers, bank passwords, or sensitive documents, and never submits forms automatically.",
    hi: "गोपनीयता सर्वोपरि: FormSaathi कभी आधार नंबर, बैंक पासवर्ड या संवेदनशील दस्तावेज़ नहीं मांगता और कभी फॉर्म अपने आप जमा नहीं करता।",
    bn: "গোপনীয়তা প্রথম: FormSaathi কখনো আধার নম্বর, ব্যাংক পাসওয়ার্ড বা সংবেদনশীল নথি চাইবে না এবং ফর্ম স্বয়ংক্রিয়ভাবে জমা করবে না।",
  },
  common: {
    checkEligibility: { en: "Check Eligibility", hi: "पात्रता जांचें", bn: "যোগ্যতা যাচাই" },
    viewDetails: { en: "View Details", hi: "विवरण देखें", bn: "বিস্তারিত দেখুন" },
    viewAll: { en: "View All", hi: "सभी देखें", bn: "সব দেখুন" },
    demoTag: { en: "DEMO", hi: "डेमो", bn: "ডেমো" },
    save: { en: "Save", hi: "सहेजें", bn: "সংরক্ষণ করুন" },
    saved: { en: "Saved", hi: "सहेजा गया", bn: "সংরক্ষিত" },
    repeatVoice: { en: "Speak", hi: "सुनें", bn: "শুনুন" },
    stopVoice: { en: "Stop", hi: "रोकें", bn: "থামান" },
    typePlaceholder: {
      en: "Or type your message here...",
      hi: "या यहाँ अपना संदेश लिखें...",
      bn: "অথবা এখানে আপনার বার্তা লিখুন...",
    },
    send: { en: "Send", hi: "भेजें", bn: "পাঠান" },
    confirmYes: { en: "Yes, that's right", hi: "हाँ, यह सही है", bn: "হ্যাঁ, এটাই ঠিক" },
    confirmEdit: { en: "No, let me correct it", hi: "नहीं, मुझे सुधारना है", bn: "না, আমি ঠিক করব" },
  },
  voice: {
    assistantTitle: {
      en: "FormSaathi Assistant",
      hi: "FormSaathi सहायक",
      bn: "FormSaathi সহায়ক",
    },
    onlineStatus: {
      en: "Online • Voice & Text",
      hi: "ऑनलाइन • आवाज़ और टेक्स्ट",
      bn: "অনলাইন • ভয়েস ও টেক্সট",
    },
    speakingStatus: {
      en: "Speaking response...",
      hi: "उत्तर बोल रहा हूँ...",
      bn: "উত্তর বলছি...",
    },
    processingStatus: {
      en: "Processing speech...",
      hi: "आपकी बात समझ रहा हूँ...",
      bn: "আপনার কথা প্রসেস করছি...",
    },
    idleHint: {
      en: "Idle • Tap mic or Alt+M",
      hi: "तैयार • माइक दबाएं या Alt+M",
      bn: "প্রস্তুত • মাইক ট্যাপ করুন বা Alt+M",
    },
    hearingLive: {
      en: "Hearing you:",
      hi: "सुन रहा हूँ:",
      bn: "শুনছি:",
    },
    cancelListening: {
      en: "Cancel",
      hi: "रद्द करें",
      bn: "বাতিল",
    },
    handsFreeOn: {
      en: "Hands-free ON",
      hi: "हैंड्स-फ्री चालू",
      bn: "হ্যান্ডস-ফ্রি চালু",
    },
    handsFreeOff: {
      en: "Hands-free",
      hi: "हैंड्स-फ्री",
      bn: "হ্যান্ডস-ফ্রি",
    },
    autoSpeakOn: {
      en: "Auto-speak ON",
      hi: "ऑटो-स्पीक चालू",
      bn: "অটো-স্পিক চালু",
    },
    autoSpeakOff: {
      en: "Auto-speak OFF",
      hi: "ऑटो-स्पीक बंद",
      bn: "অটো-স্পিক বন্ধ",
    },
    speedSlow: { en: "0.85x Slow", hi: "0.85x धीमा", bn: "0.85x ধীর" },
    speedNormal: { en: "1x Normal", hi: "1x सामान्य", bn: "1x স্বাভাবিক" },
    speedFast: { en: "1.15x Fast", hi: "1.15x तेज़", bn: "1.15x দ্রুত" },
    startMicLabel: {
      en: "Start voice input (Alt+M)",
      hi: "आवाज़ इनपुट शुरू करें (Alt+M)",
      bn: "ভয়েস ইনপুট শুরু করুন (Alt+M)",
    },
    stopMicLabel: {
      en: "Stop listening",
      hi: "सुनना बंद करें",
      bn: "শোনা বন্ধ করুন",
    },
    resetChat: {
      en: "Reset conversation",
      hi: "बातचीत रीसेट करें",
      bn: "কথোপকথন রিসেট করুন",
    },
    copyReply: { en: "Copy", hi: "कॉपी", bn: "কপি" },
    copiedReply: { en: "Copied", hi: "कॉपी हुआ", bn: "কপি হয়েছে" },
    openLink: { en: "Open", hi: "खोलें", bn: "খুলুন" },
    viewDetails: { en: "View", hi: "देखें", bn: "দেখুন" },
    browseScholarships: {
      en: "Browse All Scholarships",
      hi: "सभी छात्रवृत्तियाँ देखें",
      bn: "সব বৃত্তি দেখুন",
    },
    errUnsupported: {
      en: "Voice recognition is not supported in this browser (works best in Chrome/Edge). Please type below.",
      hi: "इस ब्राउज़र में वॉइस इनपुट समर्थित नहीं है (Chrome/Edge में सबसे अच्छा काम करता है)। कृपया नीचे लिखें।",
      bn: "এই ব্রাউজারে ভয়েস ইনপুট সমর্থিত নয় (Chrome/Edge-এ সবচেয়ে ভালো কাজ করে)। অনুগ্রহ করে নিচে টাইপ করুন।",
    },
    errDenied: {
      en: "Microphone permission was denied. Please allow microphone access or type your message below.",
      hi: "माइक्रोफ़ोन की अनुमति अस्वीकार की गई। कृपया माइक की अनुमति दें या नीचे अपना संदेश लिखें।",
      bn: "মাইক্রোফোনের অনুমতি দেওয়া হয়নি। অনুগ্রহ করে মাইক্রোফোন অনুমতি দিন বা নিচে টাইপ করুন।",
    },
    errNoSpeech: {
      en: "No speech detected. Tap the microphone and speak clearly, or type below.",
      hi: "कोई आवाज़ सुनाई नहीं दी। माइक दबाकर स्पष्ट बोलें या नीचे टाइप करें।",
      bn: "কোনো কথা শোনা যায়নি। মাইকে ট্যাপ করে স্পষ্ট বলুন অথবা নিচে টাইপ করুন।",
    },
    errNetwork: {
      en: "Speech service needs an active internet connection. Please check your network or type below.",
      hi: "वॉइस सेवा के लिए इंटरनेट कनेक्शन आवश्यक है। नेटवर्क जांचें या नीचे टाइप करें।",
      bn: "ভয়েস পরিষেবার জন্য ইন্টারনেট সংযোগ প্রয়োজন। নেটওয়ার্ক যাচাই করুন বা নিচে টাইপ করুন।",
    },
    errNoAudio: {
      en: "No microphone detected on this device. Please connect a mic or type below.",
      hi: "इस डिवाइस पर कोई माइक्रोफ़ोन नहीं मिला। कृपया माइक जोड़ें या नीचे टाइप करें।",
      bn: "এই ডিভাইসে কোনো মাইক্রোফোন পাওয়া যায়নি। মাইক সংযুক্ত করুন বা নিচে টাইপ করুন।",
    },
    errStart: {
      en: "Could not start microphone. Please type your message below.",
      hi: "माइक्रोफ़ोन शुरू नहीं हो सका। कृपया नीचे अपना संदेश टाइप करें।",
      bn: "মাইক্রোফোন চালু করা যায়নি। অনুগ্রহ করে নিচে টাইপ করুন।",
    },
    errUnclear: {
      en: "Could not hear clearly. Please try again or type below.",
      hi: "स्पष्ट सुनाई नहीं दिया। कृपया फिर से प्रयास करें या नीचे टाइप करें।",
      bn: "স্পষ্ট শোনা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন বা নিচে টাইপ করুন।",
    },
    pageSubtitle: {
      en: "Speak or type naturally in English, Hindi, Hinglish, or Bengali. FormSaathi streams live captions, asks one question at a time, and confirms details before saving.",
      hi: "अंग्रेज़ी, हिन्दी, हिंग्लिश या बांग्ला में स्वाभाविक रूप से बोलें या लिखें। FormSaathi लाइव कैप्शन दिखाता है, एक समय में एक प्रश्न पूछता है और सहेजने से पहले विवरण की पुष्टि करता है।",
      bn: "ইংরেজি, হিন্দি, হিংলিশ বা বাংলায় স্বাভাবিকভাবে বলুন বা লিখুন। FormSaathi লাইভ ক্যাপশন দেখায়, একবারে একটি প্রশ্ন করে এবং সংরক্ষণের আগে তথ্য নিশ্চিত করে।",
    },
    tryAsking: {
      en: "Try Asking (Click to Send)",
      hi: "पूछकर देखें (भेजने के लिए क्लिक करें)",
      bn: "জিজ্ঞাসা করে দেখুন (পাঠাতে ক্লিক করুন)",
    },
    detectedContext: {
      en: "Detected Student Context",
      hi: "पहचाना गया छात्र विवरण",
      bn: "শনাক্তকৃত শিক্ষার্থীর তথ্য",
    },
    notSetYet: { en: "Not set yet", hi: "अभी सेट नहीं", bn: "এখনো সেট করা হয়নি" },
    ctxCourse: { en: "Course", hi: "कोर्स", bn: "কোর্স" },
    ctxBranch: { en: "Branch", hi: "ब्रांच", bn: "শাখা (Branch)" },
    ctxYear: { en: "Year", hi: "वर्ष", bn: "বর্ষ" },
    ctxInstitution: { en: "Institution", hi: "संस्थान", bn: "প্রতিষ্ঠান" },
    ctxIncome: { en: "Income", hi: "आय", bn: "আয়" },
    ctxState: { en: "State", hi: "राज्य", bn: "রাজ্য" },
    ctxCategory: { en: "Category", hi: "श्रेणी", bn: "ক্যাটাগরি" },
  },
  shell: {
    progress: { en: "Progress", hi: "प्रगति", bn: "অগ্রগতি" },
    signIn: { en: "Sign In", hi: "साइन इन", bn: "সাইন ইন" },
    signOut: { en: "Sign Out", hi: "साइन आउट", bn: "সাইন আউট" },
    guest: { en: "GUEST", hi: "अतिथि", bn: "অতিথি" },
    selectLanguage: { en: "Select Language", hi: "भाषा चुनें", bn: "ভাষা নির্বাচন করুন" },
    openMenu: { en: "Open navigation menu", hi: "नेविगेशन मेनू खोलें", bn: "নেভিগেশন মেনু খুলুন" },
    closeMenu: { en: "Close navigation menu", hi: "नेविगेशन मेनू बंद करें", bn: "নেভিগেশন মেনু বন্ধ করুন" },
    recentNotifications: {
      en: "Recent activity notifications",
      hi: "हाल की गतिविधि सूचनाएं",
      bn: "সাম্প্রতিক কার্যকলাপের বিজ্ঞপ্তি",
    },
    renewalReminders: {
      en: "Renewal Reminders ({count})",
      hi: "नवीनीकरण अनुस्मारक ({count})",
      bn: "নবায়নের অনুস্মারক ({count})",
    },
    manage: { en: "Manage", hi: "प्रबंधित करें", bn: "পরিচালনা করুন" },
    close: { en: "Close", hi: "बंद करें", bn: "বন্ধ করুন" },
    recentActivity: { en: "Recent Activity", hi: "हाल की गतिविधि", bn: "সাম্প্রতিক কার্যকলাপ" },
    overdueBy: {
      en: "Overdue by {days}d ({date})",
      hi: "{days} दिन बकाया ({date})",
      bn: "{days} দিন বকেয়া ({date})",
    },
    dueToday: {
      en: "Due today ({date})",
      hi: "आज अंतिम तिथि ({date})",
      bn: "আজ শেষ তারিখ ({date})",
    },
    dueIn: {
      en: "Due in {days}d ({date})",
      hi: "{days} दिन शेष ({date})",
      bn: "{days} দিন বাকি ({date})",
    },
    importBanner: {
      en: "We found saved profile & checklist details on this device. Would you like to import them into your account",
      hi: "हमें इस डिवाइस पर सहेजी गई प्रोफ़ाइल और दस्तावेज़ सूची मिली है। क्या आप इसे अपने खाते में इम्पोर्ट करना चाहते हैं",
      bn: "এই ডিভাইসে সংরক্ষিত প্রোফাইল ও নথির তালিকা পাওয়া গেছে। আপনি কি আপনার অ্যাকাউন্টে এটি ইমপোর্ট করতে চান",
    },
    importToAccount: { en: "Import to Account", hi: "खाते में इम्पोर्ट करें", bn: "অ্যাকাউন্টে ইমপোর্ট করুন" },
    dismiss: { en: "Dismiss", hi: "हटाएं", bn: "বাদ দিন" },
    privacyDemo: {
      en: "Privacy-First • Demo MVP",
      hi: "गोपनीयता सर्वोपरि • डेमो MVP",
      bn: "গোপনীয়তা প্রথম • ডেমো MVP",
    },
  },
  eligibility: {
    signInTitle: {
      en: "Sign In Required for Eligibility Check",
      hi: "पात्रता जांच के लिए साइन इन आवश्यक है",
      bn: "যোগ্যতা যাচাইয়ের জন্য সাইন ইন প্রয়োজন",
    },
    signInDesc: {
      en: "The 60-second Eligibility Check evaluates your profile against real official & CSR scholarships and saves your results. Guests can explore demonstration scholarships without signing in.",
      hi: "60-सेकंड की पात्रता जांच आपकी प्रोफ़ाइल को वास्तविक आधिकारिक और CSR छात्रवृत्तियों के विरुद्ध परखती है। अतिथि उपयोगकर्ता बिना साइन इन किए डेमो छात्रवृत्तियाँ देख सकते हैं।",
      bn: "৬০-সেকেন্ডের যোগ্যতা যাচাই আপনার প্রোফাইলকে আসল সরকারি ও CSR বৃত্তির সাথে মিলিয়ে দেখে। অতিথিরা সাইন ইন ছাড়াই ডেমো বৃত্তি দেখতে পারেন।",
    },
    signInBtn: {
      en: "Sign In / Create Account",
      hi: "साइन इन / खाता बनाएं",
      bn: "সাইন ইন / অ্যাকাউন্ট তৈরি করুন",
    },
    browseDemoBtn: {
      en: "Browse Demo Scholarships",
      hi: "डेमो छात्रवृत्तियाँ देखें",
      bn: "ডেমো বৃত্তি দেখুন",
    },
    badge: {
      en: "60-Second Eligibility Quiz",
      hi: "60-सेकंड पात्रता क्विज़",
      bn: "৬০-সেকেন্ডের যোগ্যতা কুইজ",
    },
    subtitle: {
      en: "Answer 6 quick questions to see scholarships matching your profile — no 5-page PDFs required.",
      hi: "अपनी प्रोफ़ाइल से मेल खाने वाली छात्रवृत्तियाँ देखने के लिए 6 सरल प्रश्नों के उत्तर दें।",
      bn: "আপনার প্রোফাইলের সাথে মানানসই বৃত্তি দেখতে ৬টি সহজ প্রশ্নের উত্তর দিন।",
    },
    assessmentComplete: {
      en: "Assessment Complete",
      hi: "मूल्यांकन पूरा हुआ",
      bn: "মূল্যায়ন সম্পন্ন হয়েছে",
    },
    stepOf: {
      en: "Step {step} of {total}",
      hi: "चरण {step} / {total}",
      bn: "ধাপ {step} / {total}",
    },
    back: { en: "Back", hi: "पीछे", bn: "পিছনে" },
    next: { en: "Next", hi: "अगला", bn: "পরবর্তী" },
    seeMatches: {
      en: "See Matched Scholarships",
      hi: "मिलती-जुलती छात्रवृत्तियाँ देखें",
      bn: "মানানসই বৃত্তি দেখুন",
    },
    checkingLive: {
      en: "Checking official & live scholarships...",
      hi: "आधिकारिक और लाइव छात्रवृत्तियाँ जांची जा रही हैं...",
      bn: "অফিসিয়াল ও লাইভ বৃত্তি যাচাই করা হচ্ছে...",
    },
    matchedCount: {
      en: "{count} Official & Verified Scholarships Matched",
      hi: "{count} आधिकारिक और सत्यापित छात्रवृत्तियाँ मिलीं",
      bn: "{count}টি অফিসিয়াল ও যাচাইকৃত বৃত্তি মিলেছে",
    },
    indicativeSaved: {
      en: "Indicative results saved to your profile. Always verify final rules on official portals.",
      hi: "संकेतक परिणाम आपकी प्रोफ़ाइल में सहेजे गए हैं। अंतिम नियम हमेशा आधिकारिक पोर्टल पर जांचें।",
      bn: "প্রাথমিক ফলাফল আপনার প্রোফাইলে সংরক্ষিত হয়েছে। চূড়ান্ত নিয়ম সর্বদা অফিসিয়াল পোর্টালে যাচাই করুন।",
    },
    exactMatchOn: {
      en: "100% Match Mode: ON",
      hi: "100% मिलान मोड: चालू",
      bn: "১০০% মিল মোড: চালু",
    },
    showAllPossible: {
      en: "Showing All Possible",
      hi: "सभी संभावित दिखा रहे हैं",
      bn: "সব সম্ভাব্য দেখাচ্ছে",
    },
    recheck: { en: "Re-check", hi: "फिर से जांचें", bn: "আবার যাচাই করুন" },
    officialVerifiedHeading: {
      en: "Official & Verified Scholarships",
      hi: "आधिकारिक और सत्यापित छात्रवृत्तियाँ",
      bn: "অফিসিয়াল ও যাচাইকৃত বৃত্তি",
    },
    matchLabel: { en: "{pct}% Match", hi: "{pct}% मिलान", bn: "{pct}% মিল" },
    readyDocsBadge: {
      en: "Ready ({ready}/{total} docs)",
      hi: "तैयार ({ready}/{total} दस्तावेज़)",
      bn: "প্রস্তুত ({ready}/{total} নথি)",
    },
    docsCountBadge: {
      en: "Docs: {ready}/{total}",
      hi: "दस्तावेज़: {ready}/{total}",
      bn: "নথি: {ready}/{total}",
    },
    officialPortal: { en: "Official Portal", hi: "आधिकारिक पोर्टल", bn: "অফিসিয়াল পোর্টাল" },
    howMuch: { en: "How much you get:", hi: "कितनी सहायता मिलती है:", bn: "কত সহায়তা পাবেন:" },
    whoQualifies: { en: "Who qualifies:", hi: "कौन पात्र है:", bn: "কারা যোগ্য:" },
    exactDocs: { en: "Exact documents needed:", hi: "आवश्यक दस्तावेज़:", bn: "প্রয়োজনীয় নথিপত্র:" },
  },
  documents: {
    subtitle: {
      en: "Track the documents you have ready before visiting any official portal.",
      hi: "किसी भी आधिकारिक पोर्टल पर जाने से पहले तैयार दस्तावेज़ों को ट्रैक करें।",
      bn: "কোনো অফিসিয়াল পোর্টালে যাওয়ার আগে প্রস্তুত নথিপত্রগুলি ট্র্যাক করুন।",
    },
    overallReadiness: { en: "Overall Readiness:", hi: "कुल तैयारी:", bn: "সামগ্রিক প্রস্তুতি:" },
    resetChecklist: { en: "Reset Checklist", hi: "सूची रीसेट करें", bn: "তালিকা রিসেট করুন" },
    privacyNotice: {
      en: "Never upload Aadhaar numbers, bank passwords, or sensitive files here. Use this checklist simply to stay organized.",
      hi: "यहाँ कभी भी आधार नंबर, बैंक पासवर्ड या संवेदनशील फ़ाइलें अपलोड न करें। केवल तैयारी व्यवस्थित रखने के लिए इस सूची का उपयोग करें।",
      bn: "এখানে কখনো আধার নম্বর, ব্যাংক পাসওয়ার্ড বা সংবেদনশীল ফাইল আপলোড করবেন না। কেবল গুছিয়ে রাখার জন্য এই তালিকা ব্যবহার করুন।",
    },
    selectScholarship: {
      en: "Select Demonstration Scholarship",
      hi: "डेमो छात्रवृत्ति चुनें",
      bn: "ডেমো বৃত্তি নির্বাচন করুন",
    },
    docsReadyOfTotal: {
      en: "{completed} of {total} documents ready",
      hi: "{total} में से {completed} दस्तावेज़ तैयार",
      bn: "{total}টির মধ্যে {completed}টি নথি প্রস্তুত",
    },
    required: { en: "Required", hi: "आवश्यक", bn: "আবশ্যিক" },
    recommended: { en: "Recommended", hi: "सुझावित", bn: "প্রস্তাবিত" },
    toastMarkedReady: {
      en: "Document marked ready",
      hi: "दस्तावेज़ तैयार चिह्नित किया गया",
      bn: "নথি প্রস্তুত হিসেবে চিহ্নিত হয়েছে",
    },
    optimizer: {
      badge: {
        en: "Pro Feature • 100% Browser-Only",
        hi: "प्रो सुविधा • 100% ब्राउज़र-आधारित",
        bn: "প্রো ফিচার • ১০০% ব্রাউজার-ভিত্তিক",
      },
      title: {
        en: "Portal Document Size & Photo Optimizer",
        hi: "पोर्टल दस्तावेज़ साइज और फ़ोटो ऑप्टिमाइज़र",
        bn: "পোর্টাল নথি সাইজ ও ফটো অপ্টিমাইজার",
      },
      desc: {
        en: "Check file KB limits locally. Pro members can auto-compress photos & scans to exact portal specs without uploading to any server.",
        hi: "फ़ाइल KB सीमा स्थानीय रूप से जांचें। प्रो सदस्य बिना किसी सर्वर पर अपलोड किए फ़ोटो व स्कैन को पोर्टल के अनुसार कंप्रेस कर सकते हैं।",
        bn: "ফাইলের KB সীমা স্থানীয়ভাবে যাচাই করুন। প্রো সদস্যরা কোনো সার্ভারে আপলোড ছাড়াই ছবি ও স্ক্যান পোর্টাল অনুযায়ী কম্প্রেস করতে পারেন।",
      },
      selectPreset: { en: "Select Portal Preset", hi: "पोर्टल प्रीसेट चुनें", bn: "পোর্টাল প্রিসেট নির্বাচন করুন" },
      checkLocalFile: {
        en: "Check Local File (Never Uploaded)",
        hi: "स्थानीय फ़ाइल जांचें (अपलोड नहीं होती)",
        bn: "স্থানীয় ফাইল যাচাই করুন (আপলোড হয় না)",
      },
      chooseFile: {
        en: "Choose JPG, PNG, or PDF",
        hi: "JPG, PNG या PDF चुनें",
        bn: "JPG, PNG বা PDF বেছে নিন",
      },
      passesLimit: {
        en: "Passes {preset} ({kb} KB)",
        hi: "{preset} के अनुकूल है ({kb} KB)",
        bn: "{preset}-এর জন্য উপযুক্ত ({kb} KB)",
      },
      tooLarge: {
        en: "Too large: {kb} KB (Portal limit: {maxKb} KB)",
        hi: "बहुत बड़ी फ़ाइल: {kb} KB (पोर्टल सीमा: {maxKb} KB)",
        bn: "ফাইলটি বড়: {kb} KB (পোর্টাল সীমা: {maxKb} KB)",
      },
      dimensions: {
        en: "Dimensions: {w} × {h} px",
        hi: "आयाम: {w} × {h} px",
        bn: "মাত্রা: {w} × {h} px",
      },
      optimizing: { en: "Optimizing...", hi: "ऑप्टिमाइज़ हो रहा है...", bn: "অপ্টিমাইজ হচ্ছে..." },
      autoCompress: {
        en: "Auto-Compress ≤ {maxKb} KB",
        hi: "ऑटो-कंप्रेस ≤ {maxKb} KB",
        bn: "অটো-কম্প্রেস ≤ {maxKb} KB",
      },
      unlockPro: {
        en: "Unlock Auto-Compress (Pro)",
        hi: "ऑटो-कंप्रेस अनलॉक करें (प्रो)",
        bn: "অটো-কম্প্রেস আনলক করুন (প্রো)",
      },
      optimizedReady: {
        en: "Optimized Ready: {kb} KB (JPG)",
        hi: "ऑप्टिमाइज़्ड फ़ाइल तैयार: {kb} KB (JPG)",
        bn: "অপ্টিমাইজড ফাইল প্রস্তুত: {kb} KB (JPG)",
      },
      processedLocally: {
        en: "Processed 100% locally in your browser.",
        hi: "आपके ब्राउज़र में 100% स्थानीय रूप से प्रोसेस किया गया।",
        bn: "আপনার ব্রাউজারে ১০০% স্থানীয়ভাবে প্রসেস করা হয়েছে।",
      },
      downloadJpg: {
        en: "Download Optimized JPG",
        hi: "ऑप्टिमाइज़्ड JPG डाउनलोड करें",
        bn: "অপ্টিমাইজড JPG ডাউনলোড করুন",
      },
    },
  },
  progress: {
    subtitle: {
      en: "Track your scholarship readiness, saved schemes, and recent milestones.",
      hi: "अपनी छात्रवृत्ति तैयारी, सहेजी गई योजनाओं और हाल की उपलब्धियों को ट्रैक करें।",
      bn: "আপনার বৃত্তি প্রস্তুতি, সংরক্ষিত প্রকল্প এবং সাম্প্রতিক অগ্রগতি ট্র্যাক করুন।",
    },
    overallReadiness: { en: "Overall Readiness", hi: "कुल तैयारी", bn: "সামগ্রিক প্রস্তুতি" },
    profileCompleteness: { en: "Profile Completeness", hi: "प्रोफ़ाइल पूर्णता", bn: "প্রোফাইল সম্পূর্ণতা" },
    updateProfile: { en: "Update Profile", hi: "प्रोफ़ाइल अपडेट करें", bn: "প্রোফাইল আপডেট করুন" },
    documentsReady: { en: "Documents Ready", hi: "तैयार दस्तावेज़", bn: "প্রস্তুত নথিপত্র" },
    openChecklist: { en: "Open Checklist", hi: "सूची खोलें", bn: "তালিকা খুলুন" },
    trackerTitle: {
      en: "Application Status & Renewal Tracker ({count})",
      hi: "आवेदन स्थिति और नवीनीकरण ट्रैकर ({count})",
      bn: "আবেদনের অবস্থা ও নবায়ন ট্র্যাকার ({count})",
    },
    trackerSubtitle: {
      en: "Set next-year renewal dates for selected scholarships so you never lose 2nd-year payouts.",
      hi: "चयनित छात्रवृत्तियों के लिए अगले वर्ष की नवीनीकरण तिथि सेट करें ताकि दूसरी वर्ष की किस्त न छूटे।",
      bn: "নির্বাচিত বৃত্তির জন্য পরবর্তী বছরের নবায়নের তারিখ সেট করুন যাতে দ্বিতীয় বছরের টাকা মিস না হয়।",
    },
    trackMore: {
      en: "Track more scholarships →",
      hi: "और छात्रवृत्तियाँ ट्रैक करें →",
      bn: "আরও বৃত্তি ট্র্যাক করুন →",
    },
    noTracked: {
      en: "No applications tracked yet. Use \"Track Status\" on any scholarship or opportunity card to monitor progress and renewal windows.",
      hi: "अभी कोई आवेदन ट्रैक नहीं है। प्रगति और नवीनीकरण तिथियां देखने के लिए किसी भी कार्ड पर \"Track Status\" चुनें।",
      bn: "এখনো কোনো আবেদন ট্র্যাক করা হয়নি। অগ্রগতি ও নবায়নের সময় দেখতে যেকোনো কার্ডে \"Track Status\" ব্যবহার করুন।",
    },
    renewalOverdue: {
      en: "Renewal overdue ({days}d)",
      hi: "नवीनीकरण बकाया ({days} दिन)",
      bn: "নবায়ন বকেয়া ({days} দিন)",
    },
    renewalDueToday: {
      en: "Renewal due today",
      hi: "आज नवीनीकरण देय है",
      bn: "আজ নবায়নের শেষ দিন",
    },
    renewalIn: {
      en: "Renewal in {days}d",
      hi: "नवीनीकरण में {days} दिन",
      bn: "নবায়নে {days} দিন বাকি",
    },
    renewalDueLabel: { en: "Renewal Due:", hi: "नवीनीकरण तिथि:", bn: "নবায়নের তারিখ:" },
    notePrefix: { en: "Note:", hi: "नोट:", bn: "নোট:" },
    savedDemo: {
      en: "Saved Demo Scholarships ({count})",
      hi: "सहेजी गई डेमो छात्रवृत्तियाँ ({count})",
      bn: "সংরক্ষিত ডেমো বৃত্তি ({count})",
    },
    noSaved: {
      en: "No scholarships saved yet. Browse scholarships and tap the bookmark icon.",
      hi: "अभी कोई छात्रवृत्ति सहेजी नहीं गई है। छात्रवृत्तियाँ देखे�� और बुकमार्क आइकन दबाएं।",
      bn: "এখনো কোনো বৃত্তি সংরক্ষিত হয়নি। বৃত্তি দেখুন এবং বুকমার্ক আইকনে ট্যাপ করুন।",
    },
    open: { en: "Open", hi: "खोलें", bn: "খুলুন" },
    recentActivity: { en: "Recent Activity", hi: "हाल की गतिविधि", bn: "সাম্প্রতিক কার্যকলাপ" },
    keepGoingTitle: {
      en: "Keep Going! Preparation Beats Last-Minute Rush",
      hi: "आगे बढ़ते रहें! समय से पहले तैयारी अंतिम समय की भागदौड़ से बचाती है",
      bn: "এগিয়ে চলুন! আগাম প্রস্তুতি শেষ মুহূর্তের তাড়াহুড়ো এড়ায়",
    },
    keepGoingDesc: {
      en: "Students who keep their income certificate, marksheet, and bonafide ready complete official applications twice as fast.",
      hi: "जो छात्र अपना आय प्रमाण पत्र, अंकतालिका और बोनाफाइड तैयार रखते हैं, वे आधिकारिक आवेदन दोगुनी तेज़ी से पूरा करते हैं।",
      bn: "যে শিক্ষার্থীরা আয়ের শংসাপত্র, মার্কশিট ও বোনাফাইড প্রস্তুত রাখেন, তারা দ্বিগুণ দ্রুত অফিসিয়াল আবেদন সম্পন্ন করেন।",
    },
  },
  helpdesk: {
    badge: {
      en: "Cyber Café & College Helpdesk Mode",
      hi: "साइबर कैफे और कॉलेज हेल्पडेस्क मोड",
      bn: "সাইবার ক্যাফে ও কলেজ হেল্পডেস্ক মোড",
    },
    title: {
      en: "20-Second Student Eligibility Desk",
      hi: "20-सेकंड छात्र पात्रता डेस्क",
      bn: "২০-সেকেন্ডের শিক্ষার্থী যোগ্যতা ডেস্ক",
    },
    subtitle: {
      en: "Check eligibility for walk-in students without affecting your personal account. Print or copy an exact document slip in seconds.",
      hi: "अपने निजी खाते को प्रभावित किए बिना आने वाले छात्रों की पात्रता जांचें। सेकंडों में दस्तावेज़ पर्ची कॉपी या प्रिंट करें।",
      bn: "আপনার ব্যক্তিগত অ্যাকাউন্ট পরিবর্তন না করেই আসা শিক্ষার্থীদের যোগ্যতা যাচাই করুন। কয়েক সেকেন্ডে নথির স্লিপ কপি বা প্রিন্ট করুন।",
    },
    newStudent: { en: "New Student", hi: "नया छात्र", bn: "নতুন শিক্ষার্থী" },
    copySlip: { en: "Copy Slip", hi: "पर्ची कॉपी करें", bn: "স্লিপ কপি করুন" },
    printSlip: { en: "Print Slip", hi: "पर्ची प्रिंट करें", bn: "স্লিপ প্রিন্ট করুন" },
    stateLabel: { en: "State / Domicile", hi: "राज्य / निवास", bn: "রাজ্য / আবাসিক" },
    courseLabel: { en: "Course / Degree", hi: "पाठ्यक्रम / डिग्री", bn: "কোর্স / ডিগ্রি" },
    yearLabel: { en: "Academic Year", hi: "शैक्षणिक वर्ष", bn: "শিক্ষাবর্ষ" },
    incomeLabel: { en: "Family Annual Income", hi: "परिवार की वार्षिक आय", bn: "পারিবারিক বার্ষিক আয়" },
    categoryLabel: { en: "Category", hi: "श्रेणी (कैटेगरी)", bn: "ক্যাটাগরি" },
    institutionLabel: { en: "Institution Type", hi: "संस्थान का प्रकार", bn: "প্রতিষ্ঠানের ধরন" },
    loadingSchemes: {
      en: "Loading official schemes...",
      hi: "आधिकारिक योजनाएं लोड हो रही हैं...",
      bn: "অফিসিয়াল প্রকল্প লোড হচ্ছে...",
    },
    foundSchemes: {
      en: "Found {count} matching official schemes for this student",
      hi: "इस छात्र के लिए {count} मिलती-जुलती आधिकारिक योजनाएं मिलीं",
      bn: "এই শিক্ষার্থীর জন্য {count}টি মানানসই অফিসিয়াল প্রকল্প পাওয়া গেছে",
    },
    saveToShift: { en: "Save Student to Shift", hi: "शिफ्ट में सहेजें", bn: "শিফটে সংরক্ষণ করুন" },
    includeVerify: {
      en: "Include \"Verify on Portal\" schemes",
      hi: "\"पोर्टल पर जांचें\" योजनाएं शामिल करें",
      bn: "\"পোর্টালে যাচাই\" প্রকল্প অন্তর্ভুক্ত করুন",
    },
    proTitle: {
      en: "Helpdesk Pro: Café Branding, Shift History & Batch CSV",
      hi: "हेल्पडेस्क प्रो: कैफे ब्रांडिंग, शिफ्ट इतिहास और बैच CSV",
      bn: "হেল্পডেস্ক প্রো: ক্যাফে ব্র্যান্ডিং, শিফট হিস্ট্রি ও ব্যাচ CSV",
    },
    unlockPro: { en: "Unlock Helpdesk Pro", hi: "हेल्पडेस्क प्रो अनलॉक करें", bn: "হেল্পডেস্ক প্রো আনলক করুন" },
    brandLabel: {
      en: "Cyber Café / College Name (Printed on Slips)",
      hi: "साइबर कैफे / कॉलेज का नाम (पर्ची पर मुद्रित)",
      bn: "সাইবার ক্যাফে / কলেজের নাম (স্লিপে মুদ্রিত)",
    },
    batchCsvLabel: {
      en: "Batch CSV Check (Columns: name,state,course,year,income,category)",
      hi: "बैच CSV जांच (कॉलम: name,state,course,year,income,category)",
      bn: "ব্যাচ CSV যাচাই (কলাম: name,state,course,year,income,category)",
    },
    uploadCsv: {
      en: "Upload Student List (.csv)",
      hi: "छात्र सूची अपलोड करें (.csv)",
      bn: "শিক্ষার্থী তালিকা আপলোড করুন (.csv)",
    },
    shiftHistory: {
      en: "Shift History ({count})",
      hi: "शिफ्ट इतिहास ({count})",
      bn: "শিফট হিস্ট্রি ({count})",
    },
    batchResults: {
      en: "Batch Results ({count} students)",
      hi: "बैच परिणाम ({count} छात्र)",
      bn: "ব্যাচ ফলাফল ({count} শিক্ষার্থী)",
    },
    exportCsv: { en: "Export Results CSV", hi: "परिणाम CSV डाउनलोड करें", bn: "ফলাফল CSV ডাউনলোড করুন" },
    noMatches: {
      en: "No 100% matches found for this combination. Try enabling \"Include Verify on Portal schemes\".",
      hi: "इस संयोजन के लिए कोई 100% मिलान नहीं मिला। \"पोर्टल पर जांचें\" विकल्प चालू करके देखें।",
      bn: "এই সমন্বয়ের জন্য কোনো ১০০% মিল পাওয়া যায়নি। \"পোর্টালে যাচাই\" বিকল্প চালু করে দেখুন।",
    },
    openPortal: { en: "Open Portal", hi: "पोर्टल खोलें", bn: "পোর্টাল খুলুন" },
    benefit: { en: "Benefit:", hi: "लाभ:", bn: "সুবিধা:" },
    eligibility: { en: "Eligibility:", hi: "पात्रता:", bn: "যোগ্যতা:" },
    docsToCollect: {
      en: "Documents to Collect:",
      hi: "एकत्र करने योग्य दस्तावेज़:",
      bn: "সংগ্রহের জন্য নথিপত্র:",
    },
    operatorChecklist: {
      en: "Operator Verification Checklist:",
      hi: "ऑपरेटर सत्यापन सूची:",
      bn: "অপারেটর যাচাই তালিকা:",
    },
  },
  pro: {
    badge: { en: "FormSaathi Pro Studio", hi: "FormSaathi प्रो स्टूडियो", bn: "FormSaathi প্রো স্টুডিও" },
    unlockedTitle: { en: "Pro Studio Unlocked", hi: "प्रो स्टूडियो अनलॉक है", bn: "প্রো স্টুডিও আনলক হয়েছে" },
    upgradeTitle: { en: "Upgrade to FormSaathi Pro", hi: "FormSaathi प्रो में अपग्रेड करें", bn: "FormSaathi প্রো-তে আপগ্রেড করুন" },
    subtitle: {
      en: "Core scholarship discovery is always free. FormSaathi Pro unlocks SOP & financial-need drafting, 1-click browser document compression, fresher resume snapshots, and Helpdesk Pro tools.",
      hi: "मुख्य छात्रवृत्ति खोज हमेशा मुफ़्त है। FormSaathi प्रो से SOP ड्राफ्टिंग, 1-क्लिक ब्राउज़र दस्तावेज़ कंप्रेशन, फ्रेशर रिज़्यूमे स्नैपशॉट और हेल्पडेस्क प्रो टूल मिलते हैं।",
      bn: "মূল বৃত্তি অনুসন্ধান সর্বদা বিনামূল্যে। FormSaathi প্রো-তে SOP ড্রাফটিং, ১-ক্লিক ব্রাউজার নথি কম্প্রেশন, ফ্রেশার রিজিউমে স্ন্যাপশট ও হেল্পডেস্ক প্রো টুল আনলক হয়।",
    },
    currentPlanLabel: { en: "Current Plan:", hi: "वर्तमान प्लान:", bn: "বর্তমান প্ল্যান:" },
    proActive: { en: "PRO ACTIVE (PREVIEW)", hi: "प्रो सक्रिय (प्रीव्यू)", bn: "প্রো সক্রিয় (প্রিভিউ)" },
    freePlan: { en: "FREE", hi: "मुफ़्त", bn: "ফ্রি" },
    switchToFree: { en: "Switch to Free Plan", hi: "मुफ़्त प्लान पर जाएं", bn: "ফ্রি প্ল্যানে যান" },
    activatePreview: {
      en: "Activate Pro Preview (Free MVP)",
      hi: "प्रो प्रीव्यू सक्रिय करें (मुफ़्त MVP)",
      bn: "প্রো প্রিভিউ সক্রিয় করুন (ফ্রি MVP)",
    },
    freeForever: { en: "Free Forever", hi: "हमेशा के लिए मुफ़्त", bn: "চিরকাল বিনামূল্যে" },
    proOnly: { en: "PRO ONLY", hi: "केवल प्रो", bn: "শুধুমাত্র প্রো" },
    sopTitle: {
      en: "SOP & Financial-Need Statement Studio",
      hi: "SOP और आर्थिक आवश्यकता विवरण स्टूडियो",
      bn: "SOP ও আর্থিক প্রয়োজনের বিবৃতি স্টুডিও",
    },
    sopSubtitle: {
      en: "Generate a structured scholarship statement tailored to your profile.",
      hi: "अपनी प्रोफ़ाइल के अनुरूप एक व्यवस्थित छात्रवृत्ति विवरण तैयार करें।",
      bn: "আপনার প্রোফাইল অনুযায়ী একটি গোছানো বৃত্তির বিবৃতি তৈরি করুন।",
    },
    sopLockedTitle: {
      en: "SOP & Financial-Need Statement Studio is a Pro feature",
      hi: "SOP और आर्थिक आवश्यकता विवरण स्टूडियो एक प्रो सुविधा है",
      bn: "SOP ও আর্থিক প্রয়োজনের বিবৃতি স্টুডিও একটি প্রো ফিচার",
    },
    sopLockedDesc: {
      en: "Activate the Pro Preview above to test instant multilingual SOP generation for Tata, Reliance, SVMCM, and research fellowships.",
      hi: "टाटा, रिलायंस, SVMCM और रिसर्च फ़ेलोशिप के लिए बहुभाषी SOP आज़माने हेतु ऊपर प्रो प्रीव्यू सक्रिय करें।",
      bn: "টাটা, রিলায়েন্স, SVMCM ও রিসার্চ ফেলোশিপের জন্য বহুভাষিক SOP পরীক্ষা করতে উপরে প্রো প্রিভিউ সক্রিয় করুন।",
    },
    targetScheme: {
      en: "Target Scholarship / Fellowship",
      hi: "लक्षित छात्रवृत्ति / फ़ेलोशिप",
      bn: "লক্ষ্য বৃত্তি / ফেলোশিপ",
    },
    achievement: {
      en: "Key Academic / Project Achievement",
      hi: "प्रमुख शैक्षणिक / प्रोजेक्ट उपलब्धि",
      bn: "মূল শিক্ষাগত / প্রজেক্ট সাফল্য",
    },
    financialContext: {
      en: "Financial Need / Family Context",
      hi: "आर्थिक आवश्यकता / पारिवारिक स्थिति",
      bn: "আর্থিক প্রয়োজন / পারিবারিক অবস্থা",
    },
    careerGoal: { en: "Career Goal", hi: "करियर लक्ष्य", bn: "ক্যারিয়ার লক্ষ্য" },
    outputLanguage: { en: "Output Language", hi: "आउटपुट भाषा", bn: "আউটপুট ভাষা" },
    generatedDraft: { en: "Generated Draft", hi: "तैयार ड्राफ्ट", bn: "তৈরি খসড়া" },
    wordsCount: { en: "{count} words", hi: "{count} शब्द", bn: "{count} শব্দ" },
    copyStatement: { en: "Copy Statement", hi: "विवरण कॉपी करें", bn: "বিবৃতি কপি করুন" },
    resumeTitle: {
      en: "Fresher Resume & Skill-Gap Snapshot",
      hi: "फ्रेशर रिज़्यूमे और स्किल-गैप स्नैपशॉट",
      bn: "ফ্রেশার রিজিউমে ও স্কিল-গ্যাপ স্ন্যাপশট",
    },
    resumeSubtitle: {
      en: "Auto-built from your saved profile for internships and entry-level jobs.",
      hi: "इंटर्नशिप और शुरुआती नौकरियों के लिए आपकी सहेजी गई प्रोफ़ाइल से स्वतः निर्मित।",
      bn: "ইন্টার্নশিপ ও এন্ট্রি-লেভেল চাকরির জন্য আপনার সংরক্ষিত প্রোফাইল থেকে স্বয়ংক্রিয়ভাবে তৈরি।",
    },
    resumeLocked: {
      en: "Resume & Skill-Gap Snapshot requires Pro",
      hi: "रिज़्यूमे और स्किल-गैप स्नैपशॉट के लिए प्रो आवश्यक है",
      bn: "রিজিউমে ও স্কিল-গ্যাপ স্ন্যাপশটের জন্য প্রো প্রয়োজন",
    },
    print: { en: "Print", hi: "प्रिंट", bn: "প্রিন্ট" },
    skills: { en: "Skills:", hi: "कौशल:", bn: "দক্ষতা:" },
    targetRoles: { en: "Target Roles:", hi: "लक्षित भूमिकाएं:", bn: "লক্ষ্য ভূমিকা:" },
    editProfile: { en: "Edit Profile Details →", hi: "प्रोफ़ाइल विवरण संपादित करें →", bn: "প্রোফাইল তথ্য সম্পাদনা করুন →" },
    recommendedSkills: {
      en: "Recommended Skills for {branch}",
      hi: "{branch} के लिए अनुशंसित कौशल",
      bn: "{branch}-এর জন্য প্রস্তাবিত দক্ষতা",
    },
    onProfile: { en: "On Profile", hi: "प्रोफ़ाइल में है", bn: "প্রোফাইলে আছে" },
    addLearn: { en: "Add / Learn", hi: "जोड़ें / सीखें", bn: "যোগ করুন / শিখুন" },
  },
  modal: {
    estimatedSupport: { en: "Estimated Support", hi: "अनुमानित सहायता", bn: "আনুমানিক সহায়তা" },
    yourMatch: { en: "Your Match", hi: "आपका मिलान", bn: "আপনার মিল" },
    indicativeMatch: { en: "Indicative Match (Demo)", hi: "संकेतक मिलान (डेमो)", bn: "প্রাথমিক মিল (ডেমো)" },
    completeProfile: {
      en: "Complete Profile to Check",
      hi: "जांचने के लिए प्रोफ़ाइल पूरी करें",
      bn: "যাচাই করতে প্রোফাইল সম্পূর্ণ করুন",
    },
    criteriaMismatch: { en: "Criteria Mismatch (Demo)", hi: "मानदंड मेल नहीं खाते (डेमो)", bn: "মানদণ্ড মেলেনি (ডেমো)" },
    plainSummary: { en: "Plain-Language Summary", hi: "सरल भाषा सारांश", bn: "সহজ ভাষায় সারাংশ" },
    readyToApply: {
      en: "Ready to Apply ({ready}/{total} docs)",
      hi: "आवेदन के लिए तैयार ({ready}/{total} दस्तावेज़)",
      bn: "আবেদনের জন্য প্রস্তুত ({ready}/{total} নথি)",
    },
    docsReady: {
      en: "{ready}/{total} Docs Ready",
      hi: "{ready}/{total} दस्तावेज़ तैयार",
      bn: "{ready}/{total}টি নথি প্রস্তুত",
    },
    eligibilityBreakdown: { en: "Eligibility Breakdown", hi: "पात्रता विवरण", bn: "যোগ্যতার বিবরণ" },
    requiredDocuments: { en: "Required Documents", hi: "आवश्यक दस्तावेज़", bn: "প্রয়োজনীয় নথিপত্র" },
    guidedSteps: { en: "Guided Preparation Steps", hi: "तैयारी के चरण", bn: "প্রস্তুতির ধাপসমূহ" },
    commonMistakes: {
      en: "Before You Apply: Common Rejection Mistakes",
      hi: "आवेदन से पहले: अस्वीकृति के सामान्य कारण",
      bn: "আবেদনের আগে: বাতিল হওয়ার সাধারণ ভুল",
    },
    prepareDocuments: { en: "Prepare Documents", hi: "दस्तावेज़ तैयार करें", bn: "নথিপত্র প্রস্তুত করুন" },
    closeModal: { en: "Close modal", hi: "विवरण बंद करें", bn: "মোডাল বন্ধ করুন" },
  },
  tips: [
    {
      en: "You can prepare documents for multiple scholarships at the same time so you never miss a deadline!",
      hi: "आप एक ही समय में कई छात्रवृत्तियों के लिए दस्तावेज़ तैयार कर सकते हैं ताकि कोई अंतिम तिथि न छूटे!",
      bn: "আপনি একসাথে একাধিক বৃত্তির জন্য নথিপত্র প্রস্তুত রাখতে পারেন যাতে কোনো ডেডলাইন মিস না হয়!",
    },
    {
      en: "Keep your college bonafide certificate and family income certificate in a clear PDF folder before applying on official portals.",
      hi: "आधिकारिक पोर्टल पर आवेदन करने से पहले अपना कॉलेज बोनाफाइड और आय प्रमाण पत्र एक साफ़ PDF फ़ोल्डर में रखें।",
      bn: "অফিসিয়াল পোর্টালে আবেদনের আগে আপনার কলেজ বোনাফাইড ও আয়ের শংসাপত্র একটি স্পষ্ট PDF ফোল্ডারে রাখুন।",
    },
    {
      en: "Never share OTPs, bank passwords, or Aadhaar details with third-party agents. Always apply directly on official government portals.",
      hi: "कभी भी किसी तीसरे पक्ष को OTP, बैंक पासवर्ड या आधार विवरण न दें। हमेशा आधिकारिक सरकारी पोर्टल पर सीधे आवेदन करें।",
      bn: "কখনোই তৃতীয় পক্ষকে ওটিপি, ব্যাংক পাসওয়ার্ড বা আধার তথ্য দেবেন না। সর্বদা সরকারি অফিসিয়াল পোর্টালে সরাসরি আবেদন করুন।",
    },
  ],
};

export function t(obj: LocalizedText, lang: Language): string {
  return obj[lang] || obj.en;
}

export function tf(
  obj: LocalizedText,
  lang: Language,
  vars: Record<string, string | number>
): string {
  let out = t(obj, lang);
  for (const [key, value] of Object.entries(vars)) {
    out = out.replaceAll(`{${key}}`, String(value));
  }
  return out;
}
