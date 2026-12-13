import type { LegalSection } from "@/components/LegalPage";

// ⚠️ DRAFT — launch se pehle vakeel (lawyer) se check karwana zaroori hai.
// Support email aur grievance officer ka naam neeche bharna hai.
// Apna asli support email .env me NEXT_PUBLIC_SUPPORT_EMAIL me daalein (Vercel par bhi)
export const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "KaamSetu support";
export const GRIEVANCE_OFFICER = process.env.NEXT_PUBLIC_GRIEVANCE_OFFICER || "KaamSetu Grievance Officer";
export const LEGAL_UPDATED = "14 December 2026";

type LegalDoc = { title: string; updated: string; intro: string; sections: LegalSection[] };

export function privacyPolicy(lang: string): LegalDoc {
  if (lang === "hi") {
    return {
      title: "गोपनीयता नीति (Privacy Policy)",
      updated: `आख़िरी बदलाव: ${LEGAL_UPDATED}`,
      intro:
        "KaamSetu कारीगरों और काम देने वालों (मालिकों) को जोड़ता है। यह नीति बताती है कि हम कौन-सी जानकारी लेते हैं, क्यों लेते हैं, और आप उस पर क्या कर सकते हैं। यह डिजिटल व्यक्तिगत डेटा संरक्षण अधिनियम, 2023 को ध्यान में रखकर लिखी गई है।",
      sections: [
        {
          title: "हम कौन-सी जानकारी लेते हैं",
          points: [
            "खाता: नाम, मोबाइल नंबर, ईमेल (अगर दें), पासवर्ड (सुरक्षित रूप में, सीधे नहीं)।",
            "कारीगर प्रोफ़ाइल: फ़ोटो, इलाका, हुनर, अनुभव, मज़दूरी, उपलब्धता, परिचय।",
            "आधार: नंबर के सिर्फ़ आख़िरी 4 अंक, और जाँच के लिए आधार की फ़ोटो (आपकी सहमति से)।",
            "काम और बुकिंग: पोस्ट किए गए काम, आवेदन, बुकिंग, OTP, रेटिंग और संदेश।",
            "तकनीकी: भाषा की पसंद, लॉग-इन कुकी, और सामान्य उपयोग की जानकारी।",
          ],
        },
        {
          title: "आधार के साथ हम क्या करते हैं",
          points: [
            "आधार देना आपकी मर्ज़ी है; यह सिर्फ़ 'वेरिफ़ाइड' बैज के लिए है।",
            "हम पूरा 12 अंकों का आधार नंबर कभी सेव नहीं करते, सिर्फ़ 'XXXX XXXX 1234' जैसा।",
            "आधार की फ़ोटो निजी (private) रखी जाती है, सिर्फ़ KaamSetu की जाँच टीम कुछ मिनट के लिंक से देखती है।",
            "जाँच (मंज़ूर या नामंज़ूर) होते ही फ़ोटो मिटा दी जाती है।",
            "हम आधार से कोई ऑनलाइन प्रमाणीकरण (authentication) नहीं करते और इसे किसी को नहीं बेचते या देते।",
          ],
        },
        {
          title: "जानकारी का इस्तेमाल",
          points: [
            "आपको काम या कारीगर दिखाना, आवेदन और बुकिंग चलाना।",
            "OTP से बुकिंग पक्की करना, धोखाधड़ी और गलत इस्तेमाल रोकना।",
            "ज़रूरी सूचनाएँ भेजना और ऐप को बेहतर बनाना।",
          ],
        },
        {
          title: "किसे क्या दिखता है",
          points: [
            "कारीगर की प्रोफ़ाइल (नाम, फ़ोटो, हुनर, अनुभव, रेटिंग) काम देने वालों को दिखती है।",
            "कारीगर का फ़ोन और WhatsApp सिर्फ़ उसी मालिक को दिखता है जिसके काम पर कारीगर ने आवेदन किया हो।",
            "हम आपकी जानकारी विज्ञापन के लिए नहीं बेचते।",
            "सेवा चलाने के लिए हम भरोसेमंद सेवा-प्रदाताओं (जैसे डेटाबेस, फ़ोटो स्टोरेज, होस्टिंग) का उपयोग करते हैं; वे सिर्फ़ हमारे निर्देश पर काम करते हैं।",
            "कानून के तहत माँगे जाने पर हम जानकारी सरकारी एजेंसी को दे सकते हैं।",
          ],
        },
        {
          title: "आपके अधिकार",
          points: [
            "अपनी जानकारी देखना, सुधारना और खाता बंद करवाकर मिटवाना।",
            "आधार की सहमति कभी भी वापस लेना (तब वेरिफ़ाइड बैज हट जाएगा)।",
            `शिकायत के लिए: ${GRIEVANCE_OFFICER}, ईमेल ${SUPPORT_EMAIL}. हम 30 दिन के अंदर जवाब देंगे।`,
          ],
        },
        {
          title: "सुरक्षा और रखने की अवधि",
          points: [
            "पासवर्ड सुरक्षित (hash) रूप में रखे जाते हैं; कनेक्शन एन्क्रिप्टेड होता है।",
            "खाता बंद होने पर हम जानकारी मिटा देते हैं, सिवाय उसके जो कानून के तहत रखना ज़रूरी हो।",
          ],
        },
        {
          title: "उम्र",
          points: ["KaamSetu सिर्फ़ 18 साल या उससे बड़े लोगों के लिए है।"],
        },
      ],
    };
  }

  return {
    title: "Privacy Policy",
    updated: `Last updated: ${LEGAL_UPDATED}`,
    intro:
      "KaamSetu connects local workers with people who need work done (owners). This policy explains what information we collect, why, and what you can do about it. It is written with India's Digital Personal Data Protection Act, 2023 in mind.",
    sections: [
      {
        title: "What we collect",
        points: [
          "Account: name, mobile number, email (if given), and your password in protected (hashed) form.",
          "Worker profile: photo, area, skills, experience, expected wage, availability and a short bio.",
          "Aadhaar: only the last 4 digits of the number, and Aadhaar photos for verification, with your consent.",
          "Jobs and bookings: jobs posted, applications, bookings, OTPs, ratings and messages.",
          "Technical: language choice, a login cookie and basic usage information.",
        ],
      },
      {
        title: "How we handle Aadhaar",
        points: [
          "Giving Aadhaar is optional and only used for the 'Verified' badge.",
          "We never store the full 12-digit Aadhaar number, only a masked form like 'XXXX XXXX 1234'.",
          "Aadhaar photos are stored privately and viewed only by the KaamSetu verification team through links that expire in minutes.",
          "The photos are deleted as soon as verification is approved or rejected.",
          "We do not perform online Aadhaar authentication and never sell or share Aadhaar data.",
        ],
      },
      {
        title: "How we use information",
        points: [
          "To show you jobs or workers and to run applications and bookings.",
          "To confirm bookings with an OTP and to prevent fraud and misuse.",
          "To send important notifications and to improve the app.",
        ],
      },
      {
        title: "Who sees what",
        points: [
          "A worker's profile (name, photo, skills, experience, rating) is visible to owners.",
          "A worker's phone and WhatsApp are shown only to an owner whose job the worker applied to.",
          "We do not sell your information for advertising.",
          "We use trusted service providers (database, photo storage, hosting) to run the service; they act only on our instructions.",
          "We may share information with authorities when required by law.",
        ],
      },
      {
        title: "Your rights",
        points: [
          "See and correct your information, and close your account to have it deleted.",
          "Withdraw Aadhaar consent at any time (the Verified badge will be removed).",
          `Complaints: ${GRIEVANCE_OFFICER}, email ${SUPPORT_EMAIL}. We reply within 30 days.`,
        ],
      },
      {
        title: "Security and retention",
        points: [
          "Passwords are stored hashed and connections are encrypted.",
          "When an account is closed we delete its information, except what the law requires us to keep.",
        ],
      },
      {
        title: "Age",
        points: ["KaamSetu is only for people aged 18 or above."],
      },
    ],
  };
}

export function termsOfUse(lang: string): LegalDoc {
  if (lang === "hi") {
    return {
      title: "उपयोग की शर्तें (Terms)",
      updated: `आख़िरी बदलाव: ${LEGAL_UPDATED}`,
      intro:
        "KaamSetu इस्तेमाल करके आप इन शर्तों से सहमत होते हैं। KaamSetu सिर्फ़ कारीगर और काम देने वाले को मिलाने का प्लेटफ़ॉर्म है; काम का सौदा आप दोनों के बीच होता है।",
      sections: [
        {
          title: "खाता",
          points: [
            "आपकी उम्र 18 साल या उससे ज़्यादा होनी चाहिए।",
            "सही नाम और मोबाइल नंबर दें; अपना पासवर्ड किसी को न बताएँ।",
            "एक व्यक्ति, एक खाता। गलत जानकारी पर खाता बंद किया जा सकता है।",
          ],
        },
        {
          title: "कारीगरों के लिए",
          points: [
            "KaamSetu कारीगरों के लिए मुफ़्त है।",
            "प्रोफ़ाइल में सच्चा हुनर, अनुभव और मज़दूरी लिखें।",
            "काम की जगह पर मालिक से OTP लेकर ही काम शुरू करें।",
          ],
        },
        {
          title: "काम देने वालों (मालिकों) के लिए",
          points: [
            "सिर्फ़ असली और कानूनी काम पोस्ट करें, साफ़ बजट के साथ।",
            "OTP सिर्फ़ तब दें जब कारीगर काम की जगह पर पहुँच जाए।",
            "तय मज़दूरी समय पर दें। भुगतान सीधे आप दोनों के बीच होता है।",
          ],
        },
        {
          title: "मना है",
          points: [
            "नकली काम, धोखाधड़ी, किसी से पैसे माँगना या परेशान करना।",
            "18 साल से कम उम्र के किसी को काम पर रखना (बाल श्रम)।",
            "किसी और की पहचान या आधार इस्तेमाल करना।",
            "ऐसे नियम तोड़ने पर खाता तुरंत बंद किया जा सकता है।",
          ],
        },
        {
          title: "ज़िम्मेदारी",
          points: [
            "KaamSetu आधार की जाँच और OTP से भरोसा बढ़ाता है, पर किसी काम की गुणवत्ता, भुगतान या सुरक्षा की गारंटी नहीं देता।",
            "विवाद होने पर पहले आपस में बात करें; ज़रूरत हो तो हमें लिखें, हम मदद की कोशिश करेंगे।",
            "किसी आपात स्थिति में तुरंत 112 पर कॉल करें।",
          ],
        },
        {
          title: "बदलाव और संपर्क",
          points: [
            "हम ये शर्तें बदल सकते हैं; बड़े बदलाव की सूचना ऐप में देंगे।",
            `सवाल या शिकायत: ${SUPPORT_EMAIL}`,
          ],
        },
      ],
    };
  }

  return {
    title: "Terms of Use",
    updated: `Last updated: ${LEGAL_UPDATED}`,
    intro:
      "By using KaamSetu you agree to these terms. KaamSetu is a platform that connects workers with people who need work done; the work agreement is between the two of you.",
    sections: [
      {
        title: "Your account",
        points: [
          "You must be 18 or older.",
          "Give your real name and mobile number, and keep your password private.",
          "One person, one account. Accounts with false information may be closed.",
        ],
      },
      {
        title: "For workers",
        points: [
          "KaamSetu is free for workers.",
          "List your real skills, experience and wage.",
          "Start work only after you get the OTP from the owner on site.",
        ],
      },
      {
        title: "For owners",
        points: [
          "Post only genuine, lawful jobs with a clear budget.",
          "Give the OTP only once the worker has reached the work site.",
          "Pay the agreed wage on time. Payment is made directly between you and the worker.",
        ],
      },
      {
        title: "Not allowed",
        points: [
          "Fake jobs, fraud, asking anyone for money, or harassment.",
          "Hiring anyone under 18 (child labour).",
          "Using someone else's identity or Aadhaar.",
          "Breaking these rules can lead to immediate account closure.",
        ],
      },
      {
        title: "Responsibility",
        points: [
          "KaamSetu builds trust with Aadhaar checks and OTP bookings, but does not guarantee the quality of work, payment or safety.",
          "In a dispute, talk to each other first; if needed, write to us and we will try to help.",
          "In an emergency, call 112 immediately.",
        ],
      },
      {
        title: "Changes and contact",
        points: [
          "We may update these terms and will announce major changes in the app.",
          `Questions or complaints: ${SUPPORT_EMAIL}`,
        ],
      },
    ],
  };
}
