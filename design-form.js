/* ==========================================================================
   ورقة بيانات خدمات التصميم (Design Services Data Sheet)
   - تغطي: البورتفوليو • المحتوى الإعلاني • البروشور الطبي • الفليب شارت الطبي
   - جميع الحقول اختيارية تماماً: لا يوجد أي حقل إجباري ولا أي تحقق يمنع الإرسال
   - دعم كامل للعربية (RTL) والإنجليزية (LTR)
   - معاينة حيّة لرسالة واتساب + نسخ النص + نسخ الرابط + طباعة/PDF + حفظ مسودة
   ========================================================================== */
(function () {
  "use strict";

  var WA_NUMBER = "201158430402";
  var LANG_KEY = "ko-design-sheet-lang";
  var DRAFT_KEY = "ko-design-sheet-draft-v1";
  var SERVICES = ["all", "portfolio", "ads", "brochure", "flipchart"];

  var I18N = {
    ar: {
      pageTitle: "ورقة بيانات خدمات التصميم | Mr/ Karim Osama",
      backHome: "العودة للموقع",
      waShort: "واتساب",
      heroBadge: "ورقة بيانات موحّدة • بدون أي حقل إجباري",
      heroTitle1: "ورقة بيانات",
      heroTitle2: "خدمات التصميم",
      heroLead:
        "ورقة واحدة تجمع كل ما أحتاجه لتنفيذ تصميم البورتفوليو، المحتوى الإعلاني، البروشور الطبي، أو الفليب شارت الطبي. اكتب البيانات المتاحة لديك فقط — لا يوجد أي حقل إجباري — ثم أرسل الورقة عبر واتساب أو اطبعها أو انسخها.",
      heroPoint1: "حقول مخصّصة لكل خدمة مع إمكانية عرض حقول خدمة واحدة فقط",
      heroPoint2: "كل الحقول اختيارية تماماً، ولا يمنع أي حقل إرسال الورقة",
      heroPoint3: "إرسال مباشر عبر واتساب، نسخ الرابط للعميل، نسخ النص، أو طباعة / حفظ PDF",
      heroCardTitle: "الخدمات التي تغطيها الورقة",
      heroCardNote:
        "اضغط على أي خدمة للانتقال إلى حقولها مباشرة، أو املأ «كل الخدمات» كما يناسبك. يمكنك إرسال رابط الورقة للعميل ليملأ بياناته بنفسه.",
      printTitle: "ورقة بيانات خدمات التصميم",
      formKicker: "ورقة بيانات خدمات التصميم",
      formTitle: "اكتب البيانات المتاحة لديك فقط",
      formSubtitle:
        "كل الحقول اختيارية — لا يوجد حقل واحد إجباري. اكتب ما تعرفه فقط، واترك الباقي فارغاً، ثم أرسل الورقة عبر واتساب.",
      allOptionalNote:
        "لا يوجد أي حقل إجباري: يمكنك إرسال الورقة حتى لو كانت فارغة، وسأتابع معك للاستكمال على واتساب.",
      pickerLabel: "الخدمة المطلوبة (اختياري)",
      svcAll: "كل الخدمات",
      svcPortfolio: "تصميم البورتفوليو",
      svcAds: "المحتوى الإعلاني",
      svcBrochure: "البروشور الطبي",
      svcFlipchart: "الفليب شارت الطبي",
      pickerHint: "اختر خدمة لعرض حقولها فقط، أو اترك «كل الخدمات» لعرض جميع الحقول.",

      secClientTitle: "بيانات العميل والتواصل",
      lblName: "الاسم",
      phName: "مثال: أ/ محمود حسن",
      lblPhone: "رقم التواصل / واتساب",
      phPhone: "01xxxxxxxxx",
      lblEmail: "البريد الإلكتروني أو حساب التواصل",
      phEmail: "name@example.com أو @username",
      lblEntity: "الصفة أو الجهة",
      optEntityChoose: "اختر الصفة أو الجهة…",
      entIndividual: "فرد",
      entClinic: "عيادة / مركز طبي",
      entCompany: "شركة / مؤسسة",
      entAcademy: "أكاديمية / مركز تدريب",
      entEducation: "جهة تعليمية",
      entOther: "أخرى",
      lblOrg: "اسم الجهة / النشاط التجاري",
      phOrg: "مثال: عيادة النور لطب الأسنان",
      lblRole: "الصفة الوظيفية أو التخصص",
      phRole: "مثال: طبيب أسنان / أخصائي تسويق / طالب",
      lblLang: "لغة التصميم المطلوبة",
      langAr: "عربي",
      langEn: "إنجليزي",
      langBoth: "مزدوج (عربي + إنجليزي)",
      lblDeadline: "الموعد النهائي المطلوب (إن وجد)",

      secPfTitle: "بيانات تصميم البورتفوليو",
      pfName: "الاسم المهني كما سيظهر في البورتفوليو",
      phPfName: "الاسم أو اسم العلامة الشخصية",
      pfRole: "المسمى الوظيفي / التخصص",
      phPfRole: "مثال: مصمم جرافيك / طبيب أسنان",
      pfPages: "عدد الصفحات أو الأقسام المطلوبة",
      phPfPages: "مثال: 6 صفحات، أو نسخة من صفحة واحدة",
      pfFormat: "صيغة التسليم المفضلة",
      optChoose: "اختر…",
      pfFmtPdf: "PDF جاهز للمشاركة",
      pfFmtPrint: "PDF جاهز للطباعة",
      pfFmtPpt: "PowerPoint قابل للتعديل",
      pfFmtWeb: "رابط ويب / نسخة رقمية",
      pfBio: "نبذة تعريفية قصيرة",
      phPfBio: "اكتب نبذة عنك أو الصق النص الجاهز…",
      pfHighlights: "أهم الإنجازات والخبرات",
      phPfHighlights: "مثال: 5 سنوات خبرة، مشاريع بارزة، جوائز، أرقام…",
      pfSkills: "المهارات والخدمات",
      phPfSkills: "مثال: الهوية البصرية، السوشيال ميديا، تصميم العروض…",
      pfEducation: "التعليم والشهادات والدورات",
      phPfEducation: "الشهادات أو الدورات التي تريد إبرازها…",
      pfLinks: "روابط الأعمال أو الملفات",
      phPfLinks: "LinkedIn / Behance / Drive / موقع شخصي…",
      pfColors: "الألوان أو الطابع المفضل",
      phPfColors: "مثال: كحلي وأزرق، طابع رسمي هادئ",
      pfMedia: "صور شخصية أو صور أعمال متاحة؟",
      pfMediaYes: "نعم، سأرسلها",
      pfMediaNo: "لا توجد حالياً",
      pfMediaLater: "سأرسلها لاحقاً",

      secAdTitle: "بيانات تصميم المحتوى الإعلاني",
      adBrand: "اسم النشاط أو البراند",
      phAdBrand: "مثال: عيادة النور / أكاديمية المستقبل",
      adField: "مجال النشاط",
      phAdField: "مثال: طب أسنان، تدريب، تجارة إلكترونية…",
      adAudience: "الجمهور المستهدف",
      phAdAudience: "مثال: أهالي مدينة المنصورة، طلاب الجامعة…",
      adGoal: "هدف الإعلان",
      adGoalAwareness: "وعي بالعلامة",
      adGoalEngage: "تفاعل ومتابعات",
      adGoalSales: "مبيعات أو حجوزات",
      adGoalLaunch: "إطلاق خدمة أو منتج",
      adGoalOther: "هدف آخر",
      adOffer: "الرسالة الأساسية أو العرض المطلوب",
      phAdOffer: "مثال: خصم 20% على الكشف الأول خلال الشهر…",
      adText: "النص الجاهز إن وُجد",
      phAdText: "الصق نص الإعلان الجاهز هنا، أو اتركه فارغاً لصياغته…",
      adContact: "بيانات تظهر في الإعلان",
      phAdContact: "أرقام الهاتف، العنوان، الموقع، حسابات التواصل…",
      adPlatforms: "المنصات أو المقاسات المطلوبة",
      adPlatFb: "بوست فيسبوك",
      adPlatIg: "بوست إنستجرام",
      adPlatStory: "ستوري",
      adPlatReels: "غلاف ريلز",
      adPlatLinkedin: "لينكدإن",
      adPlatX: "منصة X",
      adPlatWa: "حالة واتساب",
      adPlatPrint: "مطبوعات",
      adSizes: "مقاسات خاصة (إن وجدت)",
      phAdSizes: "مثال: 1080×1080 أو 1080×1920",
      adCount: "عدد التصميمات المطلوبة",
      phAdCount: "مثال: 3 بوستات + ستوري",
      adIdentity: "حالة الشعار والهوية البصرية",
      adIdFull: "لدي هوية بصرية كاملة",
      adIdLogo: "لدي شعار فقط",
      adIdDesign: "أحتاج تصميم الهوية",
      adColors: "الألوان المفضلة",
      phAdColors: "مثال: أزرق وأبيض / ذهبي وأسود",
      adDates: "تاريخ الحملة أو المناسبة",
      phAdDates: "مثال: حملة رمضان أو إطلاق يوم 1 يناير",

      secBrTitle: "بيانات تصميم البروشور الطبي",
      brClinic: "اسم العيادة أو المركز",
      phBrClinic: "مثال: مركز النور الطبي",
      brSpecialty: "التخصص أو الموضوع الطبي",
      phBrSpecialty: "مثال: طب أسنان تجميلي / كسور العظام",
      brContact: "بيانات التواصل والعنوان والمواعيد",
      phBrContact: "العنوان، الهواتف، الموقع، ساعات العمل…",
      brFold: "نوع الطية المطلوبة",
      brFoldTri: "ثلاثية الطي",
      brFoldBi: "ثنائية الطي",
      brFoldQuad: "رباعية الطي",
      brFoldOther: "أخرى / غير محدد",
      brSize: "المقاس",
      brSizeA4: "A4",
      brSizeA5: "A5",
      brSizeDl: "DL (ثلث A4)",
      brSizeCustom: "مقاس مخصص",
      brSides: "عدد الأوجه",
      brSides2: "وجهان (داخل وخارج)",
      brSides4: "أربعة أوجه",
      brSidesMore: "أكثر من ذلك",
      brReady: "حالة المحتوى",
      brReadyFull: "المحتوى جاهز بالكامل",
      brReadyPartial: "جزئي ويحتاج ترتيب",
      brReadyDraft: "أحتاج صياغة المحتوى",
      brContent: "الأقسام والمحتوى الطبي المطلوب",
      phBrContent: "مثال: التعريف بالخدمات، الأعراض، طرق الوقاية، الأسئلة الشائعة…",
      brImages: "صور أو رسومات متاحة؟",
      brImagesYes: "نعم، سأرسل الصور",
      brImagesNo: "لا، استخدم رسومات مناسبة",
      brIdentity: "حالة الشعار والهوية",
      brIdFull: "لدي شعار وهوية كاملة",
      brIdLogo: "لدي شعار فقط",
      brIdDesign: "أحتاج تصميم الشعار/الهوية",
      brColors: "الألوان المفضلة",
      phBrColors: "مثال: أزرق طبي وأبيض",
      brPrint: "عدد النسخ أو تفاصيل الطباعة",
      phBrPrint: "مثال: 500 نسخة على ورق كوشيه",

      secFcTitle: "بيانات تصميم الفليب شارت الطبي",
      fcTopic: "الموضوع الطبي أو العلمي",
      phFcTopic: "مثال: التشريح الأساسي للقلب / بروتوكولات الأدوية",
      fcEntity: "الجهة أو المتحدث",
      phFcEntity: "اسم الجهة أو المحاضر",
      fcAudience: "الجمهور المستهدف",
      phFcAudience: "مثال: طلاب تمريض / أطباء امتياز",
      fcUse: "طريقة الاستخدام",
      fcUseTraining: "تدريب أو محاضرة",
      fcUseClinic: "داخل العيادة",
      fcUseExpo: "معرض أو مؤتمر",
      fcUseLecture: "شرح أكاديمي",
      fcBoards: "عدد اللوحات أو الصفحات",
      phFcBoards: "مثال: 10 لوحات",
      fcSize: "المقاس",
      fcSizeA1: "A1",
      fcSizeA2: "A2",
      fcSizeA3: "A3",
      fcSizeCustom: "مقاس مخصص",
      fcContent: "محتوى اللوحات أو الأقسام",
      phFcContent: "اكتب ترتيب اللوحات أو الأقسام المطلوبة…",
      fcVisuals: "رسومات أو صور توضيحية مطلوبة",
      phFcVisuals: "مثال: رسم توضيحي للقلب، جدول جرعات، أيقونات…",
      fcSources: "المصادر أو المراجع العلمية",
      phFcSources: "اسم المرجع أو رابط المحتوى العلمي إن وُجد…",
      fcFormat: "صيغة التسليم",
      fcFmtPrint: "نسخة مطبوعة جاهزة",
      fcFmtDigital: "نسخة إلكترونية",
      fcFmtBoth: "الاثنان معاً",
      fcColors: "الألوان المفضلة",
      phFcColors: "مثال: ألوان طبية هادئة",
      fcLogo: "الشعار أو الهوية المطلوب إظهارها",
      phFcLogo: "مثال: شعار الكلية أعلى كل لوحة",

      secDeliveryTitle: "التسليم والملاحظات",
      lblFormats: "صيغ التسليم المطلوبة",
      fmtPdf: "PDF جاهز للطباعة",
      fmtImg: "صور عالية الجودة",
      fmtEditable: "ملف قابل للتعديل",
      fmtSource: "ملفات المصدر",
      fmtWeb: "نسخة ويب / رابط",
      lblBudget: "الميزانية التقديرية (إن وُجدت)",
      phBudget: "اختياري تماماً",
      lblNotes: "أي ملاحظات إضافية",
      phNotes: "أي تفاصيل تحب إضافتها عن التصميم أو الأسلوب…",
      filesNote:
        "يمكنك إرسال الشعار والصور والملفات المرجعية على واتساب بعد إرسال الورقة — لا حاجة لرفع أي ملف هنا.",

      btnSubmit: "إرسال الورقة عبر واتساب",
      btnCopy: "نسخ نص الورقة",
      btnCopyLink: "نسخ رابط الورقة",
      btnPrint: "طباعة / حفظ PDF",
      btnReset: "إعادة الضبط",
      previewTitle: "معاينة رسالة واتساب",
      previewLive: "تحديث تلقائي",
      previewTip:
        "تُرسل الحقول التي كتبتها أو اخترتها فقط؛ الحقول الفارغة لا تظهر في الرسالة. بعد فتح واتساب يمكنك إرفاق الشعار والصور والملفات.",

      footerAbout:
        "ورقة بيانات موحّدة لخدمات التصميم: البورتفوليو والمحتوى الإعلاني والبروشور والفليب شارت — بلا أي حقل إجباري.",
      footerLinksTitle: "روابط سريعة",
      footerLinkHome: "الموقع الرئيسي",
      footerLinkCv: "معرض قوالب السيرة الذاتية",
      footerLinkPdf: "أدوات PDF الجاهزة للطباعة",
      footerLinkCert: "نموذج طلب تصميم الشهادات",
      footerContactTitle: "تواصل مباشر",
      footerContactText: "عندك مشروع تصميم أو تحتاج استكمال أي بيانات؟ تواصل معنا مباشرة على واتساب.",
      footerWa: "تواصل عبر واتساب",
      footerRights: "جميع الحقوق محفوظة.",

      msgHeader: "السلام عليكم أستاذ كريم، هذه ورقة بيانات التصميم:",
      msgService: "• الخدمة المطلوبة: ",
      msgEmptyNote: "لم أُدخل أي بيانات بعد — أرسل الورقة وسأكمل البيانات معك على واتساب.",
      toastCopied: "تم نسخ نص الورقة بنجاح.",
      toastCopyFail: "تعذّر النسخ التلقائي — يمكنك تحديد النص من مربع المعاينة ونسخه.",
      toastLinkCopied: "تم نسخ رابط الورقة — أرسله للعميل ليملأ بياناته بنفسه.",
      toastLinkFail: "تعذّر نسخ الرابط تلقائياً — يمكنك نسخه من شريط العنوان.",
      toastSent: "جارٍ فتح واتساب برسالة ورقة البيانات…",
      toastReset: "تم تفريغ الورقة بالكامل.",
      waGeneral: "السلام عليكم أستاذ كريم، لدي استفسار بخصوص خدمات التصميم."
    },

    en: {
      pageTitle: "Design Services Data Sheet | Mr/ Karim Osama",
      backHome: "Back to site",
      waShort: "WhatsApp",
      heroBadge: "One unified data sheet • No required fields",
      heroTitle1: "Design",
      heroTitle2: "Data Sheet",
      heroLead:
        "One sheet that collects everything needed to design your portfolio, ad content, medical brochure, or medical flip chart. Fill in only what you have — nothing is required — then send it via WhatsApp, print it, or copy it.",
      heroPoint1: "Service-specific fields, or show one service's fields only",
      heroPoint2: "Every field is optional; nothing blocks sending the sheet",
      heroPoint3: "Send via WhatsApp, copy the text or link, or print / save as PDF",
      heroCardTitle: "Services covered by this sheet",
      heroCardNote:
        "Pick any service to jump straight to its fields, or fill in “All services” as you like. You can also send the sheet link to your client to fill in themselves.",
      printTitle: "Design Services Data Sheet",
      formKicker: "Design services data sheet",
      formTitle: "Fill in only what you have",
      formSubtitle:
        "All fields are optional — not a single one is required. Write what you know, leave the rest empty, then send the sheet via WhatsApp.",
      allOptionalNote:
        "No required fields: you can send the sheet even if it is empty, and I will follow up with you on WhatsApp.",
      pickerLabel: "Requested service (optional)",
      svcAll: "All services",
      svcPortfolio: "Portfolio design",
      svcAds: "Ad content",
      svcBrochure: "Medical brochure",
      svcFlipchart: "Medical flip chart",
      pickerHint: "Pick a service to show its fields only, or keep “All services” to show every field.",

      secClientTitle: "Client & contact details",
      lblName: "Name",
      phName: "e.g. Mr. Mahmoud Hassan",
      lblPhone: "Contact / WhatsApp number",
      phPhone: "01xxxxxxxxx",
      lblEmail: "Email or social handle",
      phEmail: "name@example.com or @username",
      lblEntity: "Role or entity",
      optEntityChoose: "Choose role or entity…",
      entIndividual: "Individual",
      entClinic: "Clinic / medical center",
      entCompany: "Company / organization",
      entAcademy: "Academy / training center",
      entEducation: "Educational institution",
      entOther: "Other",
      lblOrg: "Entity / business name",
      phOrg: "e.g. Al-Noor Dental Clinic",
      lblRole: "Job title or specialty",
      phRole: "e.g. Dentist / Marketing specialist / Student",
      lblLang: "Required design language",
      langAr: "Arabic",
      langEn: "English",
      langBoth: "Bilingual (Arabic + English)",
      lblDeadline: "Required deadline (if any)",

      secPfTitle: "Portfolio design details",
      pfName: "Professional name as it should appear",
      phPfName: "Name or personal brand",
      pfRole: "Job title / specialty",
      phPfRole: "e.g. Graphic designer / Dentist",
      pfPages: "Number of pages or sections required",
      phPfPages: "e.g. 6 pages, or a one-page version",
      pfFormat: "Preferred delivery format",
      optChoose: "Choose…",
      pfFmtPdf: "Share-ready PDF",
      pfFmtPrint: "Print-ready PDF",
      pfFmtPpt: "Editable PowerPoint",
      pfFmtWeb: "Web link / digital version",
      pfBio: "Short bio",
      phPfBio: "Write a short bio or paste your ready text…",
      pfHighlights: "Key achievements & experience",
      phPfHighlights: "e.g. 5 years of experience, notable projects, awards, figures…",
      pfSkills: "Skills & services",
      phPfSkills: "e.g. branding, social media, presentation design…",
      pfEducation: "Education, certificates & courses",
      phPfEducation: "Certificates or courses you want highlighted…",
      pfLinks: "Work links or files",
      phPfLinks: "LinkedIn / Behance / Drive / personal site…",
      pfColors: "Preferred colors or style",
      phPfColors: "e.g. navy & blue, calm formal style",
      pfMedia: "Personal or work photos available?",
      pfMediaYes: "Yes, I'll send them",
      pfMediaNo: "Not currently",
      pfMediaLater: "I'll send them later",

      secAdTitle: "Ad content design details",
      adBrand: "Business or brand name",
      phAdBrand: "e.g. Al-Noor Clinic / Future Academy",
      adField: "Business field",
      phAdField: "e.g. dentistry, training, e-commerce…",
      adAudience: "Target audience",
      phAdAudience: "e.g. Mansoura residents, university students…",
      adGoal: "Ad goal",
      adGoalAwareness: "Brand awareness",
      adGoalEngage: "Engagement & followers",
      adGoalSales: "Sales or bookings",
      adGoalLaunch: "Service or product launch",
      adGoalOther: "Other goal",
      adOffer: "Core message or offer",
      phAdOffer: "e.g. 20% off the first visit this month…",
      adText: "Ready-made copy (if any)",
      phAdText: "Paste your ready ad copy here, or leave it empty for me to write…",
      adContact: "Details to show in the ad",
      phAdContact: "Phone numbers, address, website, social accounts…",
      adPlatforms: "Platforms or sizes required",
      adPlatFb: "Facebook post",
      adPlatIg: "Instagram post",
      adPlatStory: "Story",
      adPlatReels: "Reels cover",
      adPlatLinkedin: "LinkedIn",
      adPlatX: "X platform",
      adPlatWa: "WhatsApp status",
      adPlatPrint: "Print materials",
      adSizes: "Custom sizes (if any)",
      phAdSizes: "e.g. 1080×1080 or 1080×1920",
      adCount: "Number of designs required",
      phAdCount: "e.g. 3 posts + 1 story",
      adIdentity: "Logo & brand identity status",
      adIdFull: "I have a full brand identity",
      adIdLogo: "I have a logo only",
      adIdDesign: "I need the identity designed",
      adColors: "Preferred colors",
      phAdColors: "e.g. blue & white / gold & black",
      adDates: "Campaign date or occasion",
      phAdDates: "e.g. Ramadan campaign or launch on Jan 1",

      secBrTitle: "Medical brochure design details",
      brClinic: "Clinic or center name",
      phBrClinic: "e.g. Al-Noor Medical Center",
      brSpecialty: "Specialty or medical topic",
      phBrSpecialty: "e.g. cosmetic dentistry / bone fractures",
      brContact: "Contact details, address & hours",
      phBrContact: "Address, phones, website, working hours…",
      brFold: "Required fold type",
      brFoldTri: "Tri-fold",
      brFoldBi: "Bi-fold",
      brFoldQuad: "Four-panel fold",
      brFoldOther: "Other / not sure",
      brSize: "Size",
      brSizeA4: "A4",
      brSizeA5: "A5",
      brSizeDl: "DL (one third of A4)",
      brSizeCustom: "Custom size",
      brSides: "Number of sides",
      brSides2: "Two sides (inside & outside)",
      brSides4: "Four sides",
      brSidesMore: "More than that",
      brReady: "Content status",
      brReadyFull: "Content is fully ready",
      brReadyPartial: "Partial, needs organizing",
      brReadyDraft: "I need the content written",
      brContent: "Required sections & medical content",
      phBrContent: "e.g. services overview, symptoms, prevention, FAQ…",
      brImages: "Images or illustrations available?",
      brImagesYes: "Yes, I'll send the images",
      brImagesNo: "No, use suitable illustrations",
      brIdentity: "Logo & identity status",
      brIdFull: "I have a logo and full identity",
      brIdLogo: "I have a logo only",
      brIdDesign: "I need the logo/identity designed",
      brColors: "Preferred colors",
      phBrColors: "e.g. medical blue & white",
      brPrint: "Print quantity or details",
      phBrPrint: "e.g. 500 copies on coated paper",

      secFcTitle: "Medical flip chart design details",
      fcTopic: "Medical or scientific topic",
      phFcTopic: "e.g. basic heart anatomy / medication protocols",
      fcEntity: "Entity or speaker",
      phFcEntity: "Entity name or presenter",
      fcAudience: "Target audience",
      phFcAudience: "e.g. nursing students / interns",
      fcUse: "How it will be used",
      fcUseTraining: "Training or lecture",
      fcUseClinic: "Inside the clinic",
      fcUseExpo: "Exhibition or conference",
      fcUseLecture: "Academic teaching",
      fcBoards: "Number of boards or pages",
      phFcBoards: "e.g. 10 boards",
      fcSize: "Size",
      fcSizeA1: "A1",
      fcSizeA2: "A2",
      fcSizeA3: "A3",
      fcSizeCustom: "Custom size",
      fcContent: "Board content or sections",
      phFcContent: "Write the board order or required sections…",
      fcVisuals: "Illustrations or images required",
      phFcVisuals: "e.g. heart illustration, dosage table, icons…",
      fcSources: "Scientific sources or references",
      phFcSources: "Reference name or scientific content link, if any…",
      fcFormat: "Delivery format",
      fcFmtPrint: "Print-ready copy",
      fcFmtDigital: "Digital copy",
      fcFmtBoth: "Both",
      fcColors: "Preferred colors",
      phFcColors: "e.g. calm medical colors",
      fcLogo: "Logo or identity to display",
      phFcLogo: "e.g. faculty logo on every board",

      secDeliveryTitle: "Delivery & notes",
      lblFormats: "Required delivery formats",
      fmtPdf: "Print-ready PDF",
      fmtImg: "High-quality images",
      fmtEditable: "Editable file",
      fmtSource: "Source files",
      fmtWeb: "Web version / link",
      lblBudget: "Estimated budget (if any)",
      phBudget: "Completely optional",
      lblNotes: "Any additional notes",
      phNotes: "Any details about the design or style you'd like to add…",
      filesNote:
        "You can send the logo, images, and reference files on WhatsApp after sending the sheet — no need to upload anything here.",

      btnSubmit: "Send the sheet via WhatsApp",
      btnCopy: "Copy sheet text",
      btnCopyLink: "Copy sheet link",
      btnPrint: "Print / save as PDF",
      btnReset: "Reset",
      previewTitle: "WhatsApp message preview",
      previewLive: "Live update",
      previewTip:
        "Only the fields you filled in or selected are sent; empty fields are skipped. After WhatsApp opens you can attach the logo, images, and files.",

      footerAbout:
        "One unified data sheet for design services: portfolio, ad content, brochure, and flip chart — with no required fields.",
      footerLinksTitle: "Quick links",
      footerLinkHome: "Main site",
      footerLinkCv: "CV templates gallery",
      footerLinkPdf: "Print-ready PDF tools",
      footerLinkCert: "Certificate design request form",
      footerContactTitle: "Direct contact",
      footerContactText: "Have a design project or need help completing your details? Message us on WhatsApp.",
      footerWa: "Contact via WhatsApp",
      footerRights: "All rights reserved.",

      msgHeader: "Hello Mr. Karim, here is my design data sheet:",
      msgService: "• Requested service: ",
      msgEmptyNote: "I haven't entered any details yet — sending the sheet now and will complete them with you on WhatsApp.",
      toastCopied: "Sheet text copied.",
      toastCopyFail: "Automatic copy failed — you can select the text in the preview box and copy it.",
      toastLinkCopied: "Sheet link copied — send it to your client to fill in.",
      toastLinkFail: "Could not copy the link automatically — you can copy it from the address bar.",
      toastSent: "Opening WhatsApp with your data sheet…",
      toastReset: "The sheet has been cleared.",
      waGeneral: "Hello Mr. Karim, I have a question about your design services."
    }
  };

  var state = { lang: "ar" };
  var els = {};
  var toastTimer = 0;
  var saveTimer = 0;

  // عند فتح الورقة داخل النافذة المنبثقة في الصفحة الرئيسية، نخفي الهيدر والمقدمة والفوتر.
  try {
    if (new URLSearchParams(window.location.search).get("embed") === "1") {
      document.documentElement.classList.add("df-embed");
    }
  } catch (e) {
    /* تجاهل */
  }

  function t(key) {
    var pack = I18N[state.lang] || I18N.ar;
    return pack[key] != null ? pack[key] : "";
  }

  function waUrl(msg) {
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg);
  }

  function showToast(msg, tone) {
    if (!els.toast) return;
    els.toast.textContent = msg;
    els.toast.dataset.tone = tone || "info";
    els.toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      els.toast.classList.remove("show");
    }, 3800);
  }

  function selectedRadio(name, fallback) {
    var el = els.form ? els.form.querySelector('input[name="' + name + '"]:checked') : null;
    return el ? el.value : fallback;
  }

  function serviceKey(value) {
    return (
      {
        all: "svcAll",
        portfolio: "svcPortfolio",
        ads: "svcAds",
        brochure: "svcBrochure",
        flipchart: "svcFlipchart"
      }[value] || "svcAll"
    );
  }

  /* قيمة حقل واحد داخل غلاف [data-msg-field] — يدعم النص والقوائم والراديو والشيك بوكس */
  function fieldValue(wrapper) {
    if (!wrapper) return "";

    var checks = wrapper.querySelectorAll('input[type="checkbox"]');
    if (checks.length) {
      var picked = [];
      Array.prototype.forEach.call(checks, function (el) {
        if (!el.checked) return;
        var label = el.parentNode ? el.parentNode.querySelector("span") : null;
        picked.push(label ? label.textContent.trim() : el.value);
      });
      return picked.join(state.lang === "ar" ? "، " : ", ");
    }

    var radios = wrapper.querySelectorAll('input[type="radio"]');
    if (radios.length) {
      for (var i = 0; i < radios.length; i++) {
        if (radios[i].checked) {
          var rLabel = radios[i].parentNode ? radios[i].parentNode.querySelector("span") : null;
          return rLabel ? rLabel.textContent.trim() : radios[i].value;
        }
      }
      return "";
    }

    var select = wrapper.querySelector("select");
    if (select) {
      if (!select.value) return "";
      var opt = select.options[select.selectedIndex];
      return opt ? opt.textContent.trim() : select.value;
    }

    var input = wrapper.querySelector("input, textarea");
    return input ? input.value.trim() : "";
  }

  function sectionTitle(fieldset) {
    var legend = fieldset.querySelector("legend");
    return legend ? legend.textContent.replace(/\s+/g, " ").trim() : "";
  }

  function buildMessage() {
    var svc = selectedRadio("dfService", "all");
    var lines = [t("msgHeader"), ""];
    lines.push(t("msgService") + t(serviceKey(svc)));

    var anyValue = false;
    var sections = document.querySelectorAll("#dfForm .cd-section");

    Array.prototype.forEach.call(sections, function (fieldset) {
      var block = fieldset.getAttribute("data-service-block");
      if (block && fieldset.hidden) return;

      var fields = [];
      Array.prototype.forEach.call(fieldset.querySelectorAll("[data-msg-field]"), function (wrapper) {
        var value = fieldValue(wrapper);
        if (!value) return;
        var labelNode = wrapper.querySelector(".cd-label");
        var label = labelNode ? labelNode.textContent.replace(/\s+/g, " ").trim() : "";
        fields.push("• " + (label ? label + ": " : "") + value);
      });

      if (!fields.length) return;
      anyValue = true;
      var title = sectionTitle(fieldset);
      lines.push("");
      if (title) lines.push("*" + title + "*");
      lines = lines.concat(fields);
    });

    if (!anyValue) {
      lines.push("", t("msgEmptyNote"));
    }

    return lines.join("\n");
  }

  function updatePreview() {
    if (els.preview) els.preview.textContent = buildMessage();
  }

  function applyService(value, options) {
    var svc = SERVICES.indexOf(value) > -1 ? value : "all";
    var opts = options || {};

    Array.prototype.forEach.call(
      document.querySelectorAll("[data-service-block]"),
      function (block) {
        block.hidden = !(svc === "all" || block.getAttribute("data-service-block") === svc);
      }
    );

    if (opts.scroll) {
      var target =
        svc === "all" ? null : document.querySelector('[data-service-block="' + svc + '"]');
      var anchor = target || document.getElementById("design-sheet");
      if (anchor) {
        window.setTimeout(function () {
          var top = anchor.getBoundingClientRect().top + window.pageYOffset - 84;
          window.scrollTo({ top: top, behavior: "smooth" });
          if (target) {
            var first = target.querySelector("input, select, textarea");
            if (first && window.matchMedia("(min-width: 700px)").matches) first.focus({ preventScroll: true });
          }
        }, 60);
      }
    }

    if (opts.track) trackService(svc);
    if (opts.url !== false) syncUrl(svc);
    scheduleSave();
    updatePreview();
    updatePrintService();
  }

  function updatePrintService() {
    if (!els.printService) return;
    var svc = currentService();
    var key =
      svc === "portfolio"
        ? "svcPortfolio"
        : svc === "ads"
        ? "svcAds"
        : svc === "brochure"
        ? "svcBrochure"
        : svc === "flipchart"
        ? "svcFlipchart"
        : "svcAll";
    var label = String(t("pickerLabel")).replace(/\s*\([^)]*\)/g, "");
    els.printService.textContent = label + ": " + t(key);
  }

  function trackService(svc) {
    try {
      if (window.umami && typeof window.umami.track === "function") {
        window.umami.track("Design_Sheet_Service_Select", { service: svc });
      }
    } catch (e) {
      /* تجاهل */
    }
  }

  function syncUrl(svc) {
    try {
      if (!window.history || !window.history.replaceState) return;
      var url = new URL(window.location.href);
      if (svc && svc !== "all") url.searchParams.set("service", svc);
      else url.searchParams.delete("service");
      window.history.replaceState(null, "", url.toString());
    } catch (e) {
      /* تجاهل: file:// أو متصفح لا يدعم */
    }
  }

  function currentService() {
    return selectedRadio("dfService", "all");
  }

  function serviceFromUrl() {
    var value = "";
    try {
      var params = new URLSearchParams(window.location.search);
      value = params.get("service") || "";
    } catch (e) {
      var m = /[?&]service=([^&#]+)/.exec(window.location.search);
      value = m ? decodeURIComponent(m[1]) : "";
    }
    if (!value && window.location.hash) value = window.location.hash.replace("#", "");
    return SERVICES.indexOf(value) > -1 ? value : "";
  }

  function checkServiceRadio(value) {
    var radio = els.form.querySelector('input[name="dfService"][value="' + value + '"]');
    if (radio) radio.checked = true;
  }

  /* ------------------------------ النسخ ------------------------------ */

  function copyText(text, okKey, failKey) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () {
          showToast(t(okKey), "success");
        },
        function () {
          fallbackCopy(text, okKey, failKey);
        }
      );
    } else {
      fallbackCopy(text, okKey, failKey);
    }
  }

  function fallbackCopy(text, okKey, failKey) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      ta.remove();
      showToast(t(ok ? okKey : failKey), ok ? "success" : "error");
    } catch (e) {
      showToast(t(failKey), "error");
    }
  }

  function sheetLink() {
    var base = "";
    try {
      base = new URL(window.location.href);
      base.hash = "";
      base.searchParams.delete("embed");
      var svc = currentService();
      if (svc && svc !== "all") base.searchParams.set("service", svc);
      else base.searchParams.delete("service");
      return base.toString();
    } catch (e) {
      return window.location.href.split("#")[0];
    }
  }

  /* --------------------------- المسودة والحفظ --------------------------- */

  function collectState() {
    var data = {};
    if (!els.form) return data;
    Array.prototype.forEach.call(
      els.form.querySelectorAll("input, select, textarea"),
      function (el) {
        var key = el.name || el.id;
        if (!key) return;
        if (el.type === "checkbox") {
          if (!Array.isArray(data[key])) data[key] = [];
          if (el.checked) data[key].push(el.value);
        } else if (el.type === "radio") {
          if (el.checked) data[key] = el.value;
        } else {
          data[key] = el.value;
        }
      }
    );
    return data;
  }

  function scheduleSave() {
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(saveDraft, 350);
  }

  function saveDraft() {
    try {
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify(collectState()));
    } catch (e) {
      /* تجاهل: التخزين غير متاح */
    }
  }

  function readDraft() {
    try {
      var raw = window.localStorage.getItem(DRAFT_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function restoreDraft(data) {
    if (!data || typeof data !== "object" || !els.form) return;
    Array.prototype.forEach.call(
      els.form.querySelectorAll("input, select, textarea"),
      function (el) {
        var key = el.name || el.id;
        if (!key || !(key in data)) return;
        var value = data[key];
        if (el.type === "checkbox") {
          el.checked = Array.isArray(value) ? value.indexOf(el.value) > -1 : false;
        } else if (el.type === "radio") {
          el.checked = value === el.value;
        } else if (typeof value === "string") {
          el.value = value;
        }
      }
    );
  }

  function clearDraft() {
    try {
      window.localStorage.removeItem(DRAFT_KEY);
    } catch (e) {
      /* تجاهل */
    }
  }

  /* ------------------------------ الإعداد ------------------------------ */

  function applyTexts() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
    document.title = t("pageTitle");

    Array.prototype.forEach.call(document.querySelectorAll("[data-df-i18n]"), function (node) {
      var key = node.getAttribute("data-df-i18n");
      var val = t(key);
      if (val) node.textContent = val;
    });

    Array.prototype.forEach.call(
      document.querySelectorAll("[data-df-placeholder]"),
      function (node) {
        var key = node.getAttribute("data-df-placeholder");
        var val = t(key);
        if (val) node.setAttribute("placeholder", val);
      }
    );

    if (els.langToggleLabel) {
      els.langToggleLabel.textContent = state.lang === "ar" ? "English" : "العربية";
    }
    if (els.langToggle) {
      els.langToggle.setAttribute(
        "aria-label",
        state.lang === "ar" ? "Switch to English" : "التبديل إلى العربية"
      );
    }

    if (els.topWa) els.topWa.href = waUrl(t("waGeneral"));
    if (els.footerWa) els.footerWa.href = waUrl(t("waGeneral"));

    updatePreview();

    updatePrintService();
  }

  function setLang(lang) {
    state.lang = lang === "en" ? "en" : "ar";
    try {
      window.localStorage.setItem(LANG_KEY, state.lang);
    } catch (e) {
      /* تجاهل */
    }
    applyTexts();
  }

  function cacheEls() {
    els.form = document.getElementById("dfForm");
    els.preview = document.getElementById("dfPreview");
    els.toast = document.getElementById("dfToast");
    els.langToggle = document.getElementById("dfLangToggle");
    els.langToggleLabel = document.getElementById("dfLangToggleLabel");
    els.topWa = document.getElementById("dfTopWa");
    els.footerWa = document.getElementById("dfFooterWa");
    els.submit = document.getElementById("dfSubmit");
    els.copy = document.getElementById("dfCopy");
    els.copyLink = document.getElementById("dfCopyLink");
    els.print = document.getElementById("dfPrint");
    els.reset = document.getElementById("dfReset");
    els.deadline = document.getElementById("dfDeadline");
    els.footYear = document.getElementById("dfFootYear");
    els.printService = document.getElementById("dfPrintService");
  }

  function bindEvents() {
    els.form.addEventListener("input", function () {
      updatePreview();
      scheduleSave();
    });

    els.form.addEventListener("change", function (event) {
      var target = event.target;
      if (target && target.name === "dfService") {
        applyService(target.value, { track: true });
        return;
      }
      updatePreview();
      scheduleSave();
    });

    els.form.addEventListener("submit", function (event) {
      event.preventDefault();
      var msg = buildMessage();
      showToast(t("toastSent"), "success");
      window.open(waUrl(msg), "_blank", "noopener,noreferrer");
    });

    if (els.copy) {
      els.copy.addEventListener("click", function () {
        copyText(buildMessage(), "toastCopied", "toastCopyFail");
      });
    }

    if (els.copyLink) {
      els.copyLink.addEventListener("click", function () {
        copyText(sheetLink(), "toastLinkCopied", "toastLinkFail");
      });
    }

    if (els.print) {
      els.print.addEventListener("click", function () {
        window.print();
      });
    }

    if (els.reset) {
      els.reset.addEventListener("click", function () {
        els.form.reset();
        clearDraft();
        checkServiceRadio("all");
        applyService("all", { url: false });
        syncUrl("all");
        updatePreview();
        showToast(t("toastReset"), "info");
      });
    }

    if (els.langToggle) {
      els.langToggle.addEventListener("click", function () {
        setLang(state.lang === "ar" ? "en" : "ar");
      });
    }

    Array.prototype.forEach.call(
      document.querySelectorAll("[data-service-jump]"),
      function (button) {
        button.addEventListener("click", function () {
          var svc = button.getAttribute("data-service-jump");
          if (SERVICES.indexOf(svc) === -1) return;
          checkServiceRadio(svc);
          applyService(svc, { scroll: true, track: true });
        });
      }
    );

    window.addEventListener("beforeunload", saveDraft);
  }

  function init() {
    cacheEls();
    if (!els.form) return;

    if (els.deadline) {
      var today = new Date();
      var yyyy = today.getFullYear();
      var mm = String(today.getMonth() + 1).padStart(2, "0");
      var dd = String(today.getDate()).padStart(2, "0");
      els.deadline.min = yyyy + "-" + mm + "-" + dd;
    }

    try {
      // داخل النافذة المنبثقة نبدأ بالعربية دائماً لتطابق واجهة الصفحة الرئيسية
      var isEmbed = document.documentElement.classList.contains("df-embed");
      if (!isEmbed && window.localStorage.getItem(LANG_KEY) === "en") state.lang = "en";
    } catch (e) {
      /* تجاهل */
    }

    bindEvents();

    restoreDraft(readDraft());

    var urlService = serviceFromUrl();
    if (urlService) {
      checkServiceRadio(urlService);
      applyService(urlService, { url: false });
    } else {
      applyService(currentService(), { url: false });
    }

    if (els.footYear) els.footYear.textContent = String(new Date().getFullYear());

    applyTexts();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
