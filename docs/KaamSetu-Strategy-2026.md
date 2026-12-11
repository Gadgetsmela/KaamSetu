# KaamSetu: Market Research aur Strategy (Dec 2026)

> Ye research web par chhapi hui jaankari se banaya gaya hai: news, competitor websites, Play Store listings aur sarkari notices. Competitors ke numbers zyadatar unke apne daave hain, unhe pakka sach na maanein. LinkedIn login ke bina khulta nahi, isliye wahan se data nahi liya.

---

## 1. Market me kaun kya kar raha hai

| Company | Kya karti hai | Unki taakat | Unki kamzori (hamara mauka) |
|---|---|---|---|
| **Apna** | Mahine ki naukri (driver, delivery, sales) | Bahut bade users, AI interview practice, AI matching | Nakli job post karne wale scammers ki shikayat, purani profiles. Roz ki dihadi wala kaam nahi |
| **WorkIndia** | Naukri portal, chhote shahar aur Hindi me mazboot | Hindi-first, voice se aasaan | Dihadi/ek din ka kaam nahi. Payment guarantee nahi |
| **Urban Company / Insta Help** | Ghar ki services (plumber, maid, beauty) | Bahut sakht worker selection, training, SOS button, rating system | Mehenga. Workers ki kamai aur rating ke dabav ki shikayatein. Contractors/construction ke liye nahi |
| **Vahan.ai** | Company ke liye AI phone-call recruiter | Voice AI, Hindi + English, 900+ shahar | Sirf badi companies ke liye (B2B). Aam aadmi worker book nahi kar sakta |
| **Digital Labour Chowk (Rozgar), BharatWork, TrueWorker, Dihadi, Mistri Khojo, Y-Junction** | Labour chowk ko online laana: mistri, majdoor, plumber, roz ka kaam | Ye **aapke seedhe competitor** hain. Kuch "10 minute me worker" ka daava karte hain. Dihadi WhatsApp aur voice use karta hai | Sab chhote hain, abhi koi bada brand nahi bana. **Market khula hai** |

**Nateeja:** KaamSetu ki category ("roz/kuch din ka kaam, paas ke worker, owner/contractor/ghar wale") me abhi koi bada winner nahi hai. Yahi sabse bada mauka hai.

---

## 2. Sabse badi problem jo hal karni hai

Labour chowk ki reports me workers ki **sabse badi shikayat hai: paisa na milna ya der se milna (wage theft)**. Uske baad aati hain bina chhaon/suvidha ke intezaar aur umar ke kaaran bhedbhaav. Owner ki sabse badi chinta hai **bharosa**: worker aayega ya nahi, kaam sahi karega ya nahi.

👉 **KaamSetu ka vaada (positioning):**
> **"Kaam pakka, Paisa pakka."**
> Worker ko kaam ke baad paisa milne ki guarantee, aur owner ko verified worker.

Aapke app me OTP se kaam shuru karne aur Owner ke "Complete" karne ka system **pehle se bana hai**. Ye bahut badi taakat hai. Isi par payment guarantee jod dein to aapka USP ban jaata hai.

---

## 3. Features: kahan kya ho (easy + premium feel)

### A. Bharosa (Trust), sabse zaroori
1. **Payment guarantee (escrow):** Owner booking ke waqt UPI se paisa jama kare. Worker ka OTP verify ho aur owner "Complete" kare, tab paisa seedha worker ke UPI me jaye. (Razorpay Route ya Cashfree Payouts se hota hai.)
2. **Verified badge:** DigiLocker se Aadhaar verify karein. ⚠️ **Aadhaar number ya photo apne database me save na karein**, sirf "verified: haan/nahi" rakhein. Ye kaanoon ke hisaab se bhi safe hai.
3. **Do-tarfa rating:** owner worker ko, aur worker owner ko. Achhe owner ka badge ho: "Time par payment karta hai".
4. **Kaam ki photo:** kaam se pehle aur baad ki photo. Isse jhagde kam hote hain.
5. **SOS / Help button** aur shikayat ka simple form ("Paisa nahi mila", "Worker nahi aaya").
6. **Nakli job rokna:** Apna ki badi problem yahi hai. Naye owner ki pehli job check ho, aur jo job bahut zyada paisa offer kare usse AI flag kare.

### B. Aasaan (Easy), un workers ke liye jo kam padhe-likhe hain
1. **Hindi default.** Sab jagah bade icon (🔨 mistri, 🎨 painter, 🔌 electrician) aur chhote vakya.
2. **Bol kar kaam dhoondhna/post karna (Voice):** Owner bole "kal 2 mistri chahiye, 800 rupay roz, Salt Lake". AI form apne aap bhar de.
3. **Job sunna:** har job card par 🔊 button, jo job ki jaankari Hindi me padh kar sunaye.
4. **WhatsApp par alert:** "Aapke paas naya kaam hai, 'Haan' likhein". Bahut log app se zyada WhatsApp kholte hain.
5. **OTP se login** (password nahi). Workers password bhool jaate hain.
6. **"Paas ke kaam" map/list**, doori ke hisaab se: "2 km door, ₹800/din".

### C. Premium feel (look aur experience)
1. **Mobile-first + PWA:** app jaisa install ho, phone par neeche **bottom navigation** ho (Home, Kaam, Booking, Profile).
2. **Skeleton loading** (khali dabbe chamakte hain, phir data aata hai) aur chhote animations.
3. **"Kaam Card":** worker ka digital ID, jisme photo, skills, rating, verified badge aur QR code ho. Worker ise WhatsApp par share kar sake. Isse worker ko izzat aur pehchaan milti hai.
4. **Kamai ka dashboard:** "Is hafte ₹4,800 kamaye". Isme asli data ho, nakli numbers nahi.
5. **Ek jaisa design:** kaala + peela har page par. Abhi kuch pages safed (purane) hain, unhe badalna hai.
6. **Sasti/purani phone par bhi tez:** halki images, 2G/3G par bhi chale.

---

## 4. AI jo aajkal trend me hai, aur KaamSetu me kahan lagega

| AI feature | Kya karega | Kitna mushkil |
|---|---|---|
| **Bol kar job post (voice → form)** | Owner Hindi me bole, AI job title, skill, rate, date, jagah bhar de | Medium. Speech-to-text (Sarvam AI / Bhashini / Google) + LLM |
| **Sahi rate batana (Fair wage suggestion)** | "Is area me mistri ka rate ₹700–900 hai" | Aasaan. Apne data se average + AI |
| **Match score** | Worker ke skill, doori aur rating se "Ye kaam aapke liye 90% sahi" | Medium |
| **Nakli job / fraud pakadna** | Ajeeb rate, baar-baar cancel, scam shabd | Medium |
| **Review ka saar (summary)** | "Workers kehte hain: time par payment, achha vyavhar" | Aasaan (LLM) |
| **AI phone call (Vahan jaisa)** | Worker ko call karke kaam batana aur haan/na lena | Mushkil + kharcha. Baad me karein |

👉 Shuruaat **"Bol kar job post"** aur **"Sahi rate"** se karein. Ye sabse zyada "wow" lagte hain aur kam kharche ke hain.

---

## 5. ⚠️ Kaanoon: zaroor jaan lein (CA/vakeel se confirm karein)

- **Social Security Code 21 Nov 2025 se laagu hai.** Gig/platform workers ko suraksha dene ke liye "aggregators" ko apne turnover ka **1–2%** (workers ko diye paise ke 5% tak) fund me dena pad sakta hai.
- Labour Ministry ke **1 June 2026** ke circular ke mutabik online aggregators ko **eShram portal par onboarding aur API integration** karna hai. Deadline 21 June 2026 thi.
- KaamSetu jab live hoga aur paise ka len-den karega, to ye niyam laagu ho sakte hain. **Launch se pehle ek CA/labour vakeel se 1 meeting zaroor karein.** Ye legal salah nahi hai, sirf jaankari hai.
- Aadhaar ki photo/number save karna risky hai (upar dekhein: DigiLocker verify use karein).

---

## 6. Paisa kaise kamaye (Business model)

- **Worker ke liye hamesha free.** Ye bharosa aur growth dono ke liye zaroori hai.
- **Owner/contractor se:** har booking par chhoti fees (jaise ₹19–49) ya contractor ke liye mahine ka plan.
- **Featured job:** "Urgent" job ko upar dikhane ke paise.
- **Baad me:** worker ke liye insurance, advance salary ya tools loan, partners ke saath.

---

## 7. Roadmap (kram se)

**Phase 1 (4–6 hafte): "Aasaan aur bharosemand"**
- Mobile bottom-nav + PWA, har page kaala-peela design
- Hindi default + icons
- OTP login (SMS)
- "Paas ke kaam", doori ke saath
- Dashboard ke nakli numbers hata kar asli data
- Do-tarfa rating

**Phase 2 (6–8 hafte): "Paisa pakka"**
- UPI payment + escrow (Razorpay/Cashfree)
- DigiLocker verify badge
- Kaam ki before/after photo, shikayat form, SOS
- WhatsApp notifications

**Phase 3: "AI wow"**
- Bol kar job post
- Sahi rate suggestion
- Match score, fraud flag

**Phase 4: "Scale"**
- eShram integration, insurance partner, AI call

---

## 8. Sabse zaroori salah

1. **Ek shahar + ek kaam chunein** (jaise ek shahar me construction/painting dihadi). Sab kuch ek saath na karein.
2. **Asli labour chowk jaayein.** 20 workers aur 10 owners/contractors se 10-10 minute baat karein. Poochhein: kaam kaise milta hai, paisa kab milta hai, phone me kya chalate hain (WhatsApp? YouTube?).
3. Pehle **50 asli bookings** karwayein, chahe khud phone karke. App wahi features banaye jo in bookings me kaam aaye.

---

### Sources
- [Apna vs WorkIndia comparison](https://devsunite.com/compare/apna-vs-workindia)
- [Best Blue & Grey Collar platforms 2026 (JobsUPI)](https://www.jobsupi.com/blogs/best-blue-collar-job-hiring-platforms-india)
- [WorkIndia blog: Best job portals 2026](https://blogs.workindia.in/best-job-portals-in-india/)
- [Apna investor report](https://valueforstartups.in/apna)
- [Mistri Khojo (Play Store)](https://play.google.com/store/apps/details?id=com.mistrikhojo.app&hl=en)
- [BharatWork](https://thebharatwork.com/)
- [Dihadi](https://www.dihadi.co.in/)
- [TrueWorker](https://trueworker.in/)
- [Y Junction](https://www.yjunction.co/)
- [Digital Labour Chowk (YourStory)](https://yourstory.com/2025/06/digital-labour-chowk-startup-profile)
- [Delhi labour chowks crisis (IDR)](https://idronline.org/bn/article/livelihoods/no-shade-no-security-the-crisis-at-delhis-labour-chowks/)
- [Wage recovery helpline (Scroll)](https://scroll.in/article/1029692/rs-2-crore-in-9-months-a-helpline-is-assisting-workers-in-recovering-wages)
- [ThePrint: LinkedIn for India's manual labourers](https://theprint.in/ground-reports/linkedin-for-indias-manual-labourers-theres-just-no-dignity-at-labour-chowk/2764094)
- [Vahan.ai](https://www.vahan.ai/)
- [NITI Frontier Tech: Voice AI at scale](https://frontiertech.niti.gov.in/story/voice-ai-at-scale-powering-half-a-million-jobs-a-year-in-india/)
- [YourStory: Vahan uses Nvidia AI](https://yourstory.com/ai-story/vahanai-uses-nvidia-ai-to-speed-up-blue-collar-hiring)
- [YourStory: Urban Company trust-first playbook](https://yourstory.com/2026/02/urban-company-built-trust-indias-home-services-market)
- [The News Minute: Urban Company beautician ratings](https://www.thenewsminute.com/news/pay-to-join-pay-to-work-inside-the-gruelling-life-of-an-urban-company-beautician)
- [Inc42: Instant help gig workers](https://inc42.com/?p=571604)
- [Microsoft Research: low-literacy UI design](https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/ToCHI2711_Medhi.pdf)
- [IndiaMART: voice and vernacular](https://corporate.indiamart.com/2025/09/02/talking-tech-how-voice-and-vernacular-are-powering-indias-next-digital-wave/)
- [DLA Piper: eShram aggregator mandate 2026](https://knowledge.dlapiper.com/dlapiperknowledge/globalemploymentlatestdevelopments/2026/india-mandates-aggregator-onboarding-to-eshram-portal-to-expand-social-security-coverage)
- [JSA: Aggregators onboarding to eShram (June 2026)](https://www.jsalaw.com/wp-content/uploads/2026/06/JSA-Prism-Employment-June-2026-Aggregators-onboarding-to-eShram.FInal_.pdf)
- [Chambers: EPF compliance in gig economy](https://chambers.com/articles/epf-compliance-in-the-gig-economy-is-indias-new-social-security-framework-enough)
- [DigiLocker partner FAQ](https://www.digilocker.gov.in/assets/FAQ%20DL%20EL_onboarding.pdf)
