/* ==========================================================================
   أداة فحص جاهزية السيرة الذاتية لأنظمة ATS
   --------------------------------------------------------------------------
   - تعمل بالكامل داخل المتصفح: لا سيرفر، لا رفع نصوص، لا مكتبات خارجية.
   - تحلل النص في 6 محاور، وتعطي نسبة إجمالية ونصائح قابلة للتنفيذ.
   - دعم كامل للعربية (RTL) والإنجليزية (LTR) مع أرقام عربية/إنجليزية.
   ========================================================================== */
(function () {
  "use strict";

  /* ==========================================================================
     1. الثوابت والإعدادات
     ========================================================================== */
  var WHATSAPP_NUMBER = "201158430402";
  var LANG_STORAGE_KEY = "ko-ats-checker-lang";
  var MAX_CV_LENGTH = 30000;
  var MIN_CV_WORDS = 15;
  var MIN_JD_LENGTH = 15;
  var MAX_FILE_SIZE = 15 * 1024 * 1024;
  var PDF_PAGE_LIMIT = 20;
  var PDF_WORKER_URL =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

  /* محارف الأرقام العربية/الفارسية (تُستخدم في التطبيع والعرض) */
  var AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
  var FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

  /* أوزان المحاور — مجموعها 100 عند إدخال الوصف الوظيفي */
  var AXIS_DEFS = [
    { id: "contact", weight: 15 },
    { id: "sections", weight: 25 },
    { id: "length", weight: 10 },
    { id: "metrics", weight: 20 },
    { id: "clean", weight: 15 },
    { id: "jd", weight: 15 },
  ];

  /* أيقونات SVG ثابتة (ليست من إدخال المستخدم) */
  var ICONS = {
    contact:
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    sections:
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h10"/></svg>',
    length:
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19V5"/><path d="M8 19v-7"/><path d="M12 19V9"/><path d="M16 19v-4"/><path d="M20 19V7"/></svg>',
    metrics:
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 17l6-6 4 4 8-8"/><path d="M17 7h4v4"/></svg>',
    clean:
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>',
    jd:
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/></svg>',
  };

  /* ==========================================================================
     2. نصوص الواجهة (عربي / إنجليزي)
     ========================================================================== */
  var I18N = {
    ar: {
      pageTitle: "أداة فحص جاهزية السيرة الذاتية لأنظمة ATS | Mr/ Karim Osama",

      backHome: "العودة للموقع",
      waShort: "واتساب",
      switchLabel: "English",
      switchAria: "English — التبديل إلى الإنجليزية",

      heroBadge: "مجاني • يعمل داخل متصفحك • بدون تسجيل",
      heroTitle1: "أداة فحص جاهزية السيرة الذاتية",
      heroTitle2: "لأنظمة ATS",
      heroLead:
        "قيّم سيرتك قبل إرسالها: بيانات التواصل، الأقسام القياسية، الطول، الأرقام والإنجازات، نظافة التنسيق، وتطابق الوصف الوظيفي — بنسبة فورية ونصائح قابلة للتنفيذ.",
      heroPoint1: "6 محاور فحص بنسبة إجمالية واضحة",
      heroPoint2: "يدعم السير العربية والإنجليزية",
      heroPoint3: "تقرير قابل للنسخ ورسالة واتساب جاهزة",
      heroCardTitle: "المحاور الستة",
      heroCardNote: "لا تسجيل، ولا اشتراك، ولا يُرسل ملفك لأي سيرفر.",

      axisContact: "بيانات التواصل",
      axisSections: "الأقسام القياسية",
      axisLength: "الطول وعدد الكلمات",
      axisMetrics: "الأرقام والإنجازات",
      axisClean: "نظافة التنسيق",
      axisJd: "تطابق الوصف الوظيفي",

      toolKicker: "أداة مستقلة لفحص ATS",
      toolTitle: "ارفع سيرتك واعرف جاهزيتها في ثوانٍ",
      toolSubtitle:
        "ارفع ملف سيرتك (Word أو PDF) وسيُقرأ النص داخل متصفحك. الفحص استرشادي وليس ضمانًا للقبول الوظيفي؛ راجع النصائح وعدّل سيرتك ثم أعد الفحص.",

      cvLabel: "ملف السيرة الذاتية (Word أو PDF)",
      cvDropTitle: "اسحب ملف السيرة هنا أو اضغط للاختيار",
      cvDropHint: "ملف واحد فقط — الحد الأقصى 15 ميجابايت",
      cvFormats: "Word (.docx) أو PDF (.pdf)",
      cvRemoveAria: "إزالة ملف السيرة",
      cvExtracting: "جارٍ قراءة الملف واستخراج النص…",
      cvFileReady: "{words} كلمة • {chars} حرف",
      cvExtractFail: "تعذر استخراج النص من الملف",
      cvHint: "الملف يُقرأ داخل المتصفح فقط. الحد الأقصى 15 ميجابايت و30,000 حرف بعد الاستخراج.",
      counter: "{words} كلمة • {chars} حرف",

      jdLabel: "الوصف الوظيفي",
      optional: "اختياري",
      jdSampleBtn: "تجربة وصف",
      clearJdBtn: "مسح",
      jdPlaceholder: "الصق الوصف الوظيفي هنا لقياس تطابق الكلمات المفتاحية...",
      jdHint: "أضف الوصف لحساب المحور السادس. بدون وصف تُحسب النسبة على 5 محاور فقط.",

      formErrorNoFile: "ارفع ملف سيرتك (Word أو PDF) أولًا، ثم اضغط «فحص السيرة الذاتية الآن».",
      formErrorExtracting: "انتظر لحظة حتى ينتهي استخراج النص من الملف، ثم أعد المحاولة.",
      formErrorEmpty: "الملف لا يحتوي على نص قابل للقراءة. تأكد أنه ملف سيرة وليس صورة ممسوحة.",
      formErrorShort: "نص الملف قصير جدًا ({words} كلمة). تأكد أنه ملف سيرة كامل — 15 كلمة على الأقل.",
      formErrorLong:
        "نص الملف أطول من الحد المسموح (30,000 حرف). استخدم نسخة أقصر من السيرة أو افحص جزءًا منها.",

      fileErrType: "صيغة الملف غير مدعومة. ارفع ملف Word بصيغة .docx أو PDF بصيغة .pdf.",
      fileErrSize: "حجم الملف أكبر من 15 ميجابايت. استخدم نسخة أصغر.",
      fileErrEmpty: "الملف لا يحتوي على نص قابل للقراءة. تأكد أنه ملف سيرة وليس صورة ممسوحة.",
      fileErrLib: "تعذر تحميل مكتبة قراءة الملفات. تحقق من اتصال الإنترنت ثم أعد المحاولة.",
      fileErrRead: "تعذر قراءة الملف. جرّب ملفًا آخر أو احفظه بصيغة جديدة.",
      fileErrScanned:
        "ملف PDF يبدو صورة ممسوحة ضوئيًا بدون نص قابل للتحديد. ارفع نسخة تحتوي على نص أو استخدم Word.",
      fileErrDocx: "تعذر قراءة ملف Word. تأكد أن الملف سليم وغير محمي بكلمة مرور.",
      fileErrPdf: "تعذر قراءة ملف PDF. تأكد أن الملف سليم وغير تالف.",
      fileErrPassword: "ملف PDF محمي بكلمة مرور. أزل الحماية ثم ارفعه مرة أخرى.",

      scanBtn: "فحص السيرة الذاتية الآن",
      privacyNote: "ملفك يُقرأ ويُحلَّل داخل المتصفح فقط ولا يُرسل لأي سيرفر.",

      resultsKicker: "نتيجة الفحص",
      resultsTitle: "تقرير جاهزية السيرة الذاتية",
      staleNote: "غيّرت الملف أو الوصف بعد الفحص — أعد الفحص لتحديث النتيجة.",

      scoreBadgeStrong: "جاهزة بدرجة جيدة",
      scoreBadgeMid: "قريبة — تحتاج تحسينات",
      scoreBadgeLow: "تحتاج عملًا قبل الإرسال",
      scoreCaptionStrong:
        "سيرة قوية من ناحية ATS. راجع النصائح البسيطة أدناه قبل الإرسال.",
      scoreCaptionMid:
        "أساس جيد، لكن بعض النقاط قد تُضعف فرصك أمام أنظمة الفرز. عالجها ثم أعد الفحص.",
      scoreCaptionLow:
        "سيرتك تحتاج تحسينات قبل الإرسال. ابدأ بأهم النقاط أدناه.",
      scoreAria: "النسبة الإجمالية {score} من 100",

      statWords: "عدد الكلمات",
      statSections: "الأقسام المكتشفة",
      statMetrics: "أرقام / إنجازات",
      statAxes: "محاور مكتملة",
      statJdMatched: "كلمات مطابقة للوصف",

      axisStatusDone: "مكتمل",
      axisStatusImprove: "يحتاج تحسين",
      axisStatusNa: "غير مطبق",
      axisScoreValue: "{score} / ١٠٠",
      axisNotApplicable: "—",

      disclaimerTitle: "تنويه مهم",
      disclaimerText:
        "الأداة تحلل النص فقط ولا ترى التنسيق الفعلي (الخطوط، الهوامش، الجداول، الصور). النسبة استرشادية وليست ضمانًا للقبول، وقد تختلف قراءة أنظمة ATS من نظام لآخر.",

      requestService: "اطلب إعادة صياغة سيرتك عبر واتساب",
      copyReport: "نسخ التقرير",
      editResume: "تغيير الملف",
      requestNote: "زر الطلب يفتح واتساب برسالة جاهزة تتضمن نتيجتك وأبرز نقاط التحسين.",

      toastCopied: "تم نسخ التقرير بنجاح.",
      toastCopyFail: "تعذر النسخ. جرّب تحديد النص ونسخه يدويًا.",

      howKicker: "كيف تعمل الأداة؟",
      howTitle: "ثلاث خطوات ونتيجة واضحة",
      howLead: "لا حاجة لتسجيل أو رفع الملفات؛ كل شيء يتم داخل متصفحك.",
      how1Title: "ارفع ملف السيرة",
      how1Text: "اختر ملف Word (.docx) أو PDF (.pdf) — يُقرأ النص داخل المتصفح تلقائيًا.",
      how2Title: "أضف الوصف (اختياري)",
      how2Text: "أضف الوصف الوظيفي اختياريًا لحساب تطابق الكلمات المفتاحية.",
      how3Title: "اقرأ التقرير",
      how3Text: "راجع كل محور، عدّل سيرتك، واطلب صياغة احترافية إن احتجت.",

      noteTitle: "الفحص لا يغني عن المراجعة البشرية",
      noteText:
        "أنظمة ATS تختلف في طريقة القراءة، والنتيجة لا تضمن المقابلة. راجع سيرتك يدويًا واحرص على صدق كل معلومة، ولا تضف مهارات لا تملكها.",

      footerAbout:
        "أدوات مجانية تعمل داخل المتصفح لمساعدة الباحثين والمهنيين على تقديم ملفات وسير ذاتية أنظف.",
      footerLinksTitle: "روابط سريعة",
      footerLinkHome: "الموقع الرئيسي",
      footerLinkCv: "نموذج بيانات السيرة الذاتية",
      footerLinkChecker: "فحص ملفات Word وPDF",
      footerContactTitle: "تواصل مباشر",
      footerContactText: "عندك سؤال عن النتيجة أو محتاج إعادة صياغة احترافية؟",
      footerWa: "تواصل عبر واتساب",
      footerRights: "جميع الحقوق محفوظة.",

      /* نصائح المحاور */
      contactEmailOk: "بريد إلكتروني موجود في السيرة.",
      contactEmailMissing:
        "أضف بريدًا إلكترونيًا احترافيًا في أعلى السيرة (مثل name@example.com).",
      contactPhoneOk: "رقم هاتف موجود.",
      contactPhoneMissing:
        "أضف رقم هاتف واضحًا بصيغة دولية (مثل +20 100 000 0000).",
      contactLinkOk: "رابط LinkedIn أو معرض أعمال موجود.",
      contactLinkMissing:
        "أضف رابط LinkedIn أو موقع شخصي/معرض أعمال — من أهم ما تقرأه أنظمة ATS.",
      contactLinkPartial:
        "اذكر رابط LinkedIn الكامل (linkedin.com/in/اسمك) بدل اسم الموقع فقط.",

      secSummaryOk: "قسم الملخص/الهدف الوظيفي موجود.",
      secSummaryMissing: "أضف قسم «الملخص المهني» في أول السيرة في 3–4 أسطر.",
      secExpOk: "قسم الخبرات موجود.",
      secExpMissing: "أضف قسم «الخبرات العملية» بعناوين وظائف وتواريخ واضحة.",
      secEduOk: "قسم التعليم موجود.",
      secEduMissing: "أضف قسم «التعليم» مع الدرجة والتخصص والجامعة وسنة التخرج.",
      secSkillsOk: "قسم المهارات موجود.",
      secSkillsMissing:
        "أضف قسم «المهارات» بكلمات مفتاحية حقيقية (برامج، لغات، مهارات فنية).",
      secCount: "الأقسام الأساسية المكتشفة: {found} من 4.",

      lenVeryShort:
        "النص قصير جدًا ({words} كلمة) — أضف مهامك وإنجازاتك ومسؤولياتك.",
      lenShort:
        "الطول أقل من المعتاد ({words} كلمة) — أفضل نطاق لسيرة من صفحة إلى صفحتين هو 300–800 كلمة.",
      lenOk: "طول مناسب ({words} كلمة) لسيرة من صفحة إلى صفحتين.",
      lenLong: "النص طويل نسبيًا ({words} كلمة) — اختصر إلى أهم الإنجازات.",
      lenVeryLong:
        "النص طويل جدًا ({words} كلمة) — قد يصرف الانتباه. اختصر إلى صفحتين كحد أقصى.",

      metricsNumbersNone:
        "لا توجد أرقام أو نسب — أضف نتائج قابلة للقياس (نسب، مبالغ، عدد عملاء).",
      metricsNumbersLow: "الأرقام قليلة ({count}) — عزّز كل وظيفة برقم أو نتيجة.",
      metricsNumbersOk: "يوجد {count} رقمًا/إنجازًا يدعم أثرك المهني.",
      metricsPercentMissing:
        "أضف نسبًا مئوية للنمو أو التوفير أو التحسين (مثل: زيادة 35%).",
      verbsNone:
        "لم نجد أفعالًا قوية — ابدأ الجمل بأفعال إنجاز (قدت، طورت، نفذت...).",
      verbsLow:
        "الأفعال القوية قليلة ({count}) — نوّع الأفعال: قدت، طورت، خفضت، أطلقت.",
      verbsOk: "أفعال إنجاز متنوعة ({count}) تعكس الأثر.",

      cleanOk: "التنسيق نظيف من الرموز الزخرفية والمسافات الزائدة.",
      cleanEmoji: "{count} إيموجي — احذفها واستبدلها بنص عادي لأنظمة ATS.",
      cleanSymbols: "{count} رمزًا زخرفيًا — استبدلها بشرطة بسيطة (-) للنقاط.",
      cleanTabs: "علامات Tab داخل النص — استبدلها بمسافات عادية.",
      cleanSpaces: "{count} مسافة مزدوجة — استخدم مسافة واحدة بين الكلمات.",
      cleanInvisible: "محارف غير مرئية (مسافات صفرية) — احذفها من النص.",
      cleanPipes: "رموز جداول أو خطوط (| أو ___) — أنظمة ATS قد تقرأها بشكل خاطئ.",

      jdEmpty: "لم تُدخل وصفًا وظيفيًا، لذا هذا المحور غير محتسب.",
      jdTooShort:
        "الوصف الوظيفي قصير جدًا — الصق الوصف كاملًا لحساب تطابق دقيق.",
      jdMatch: "تطابق {matched} من {total} كلمة مفتاحية ({percent}%).",
      jdHighNote: "تطابق جيد مع الوصف الوظيفي.",
      jdLowNote:
        "التطابق منخفض — أضف الكلمات الناقصة التي تتقنها في قسم المهارات أو الخبرات.",
      jdFairNote: "أضف فقط ما تملكه فعلًا؛ حشو الكلمات المفتاحية يضرّ في المقابلة.",
      jdNoMissing: "لا توجد كلمات ناقصة أساسية — تطابق ممتاز.",
      jdMatchTitle: "أهم الكلمات الموجودة في سيرتك ({count})",
      jdMissingTitle: "أهم الكلمات الناقصة من الوصف ({count})",

      reportTitle: "تقرير فحص جاهزية السيرة الذاتية (ATS) — Mr/ Karim Osama",
      reportScore: "النسبة الإجمالية: {score}% — {verdict}",
      reportMissing: "كلمات ناقصة: {list}",
      reportDisclaimer:
        "تنويه: النتيجة استرشادية مبنية على تحليل النص فقط، وليست ضمانًا للقبول أو بديلًا عن المراجعة البشرية.",

      waGreeting:
        "السلام عليكم، فحصت سيرتي الذاتية عبر أداة ATS وظهرت النتيجة {score}% ({verdict}).",
      waImprovementsTitle: "أبرز النقاط المطلوب تحسينها:",
      waRequest: "أرغب في طلب إعادة صياغة/تصميم احترافي متوافق مع ATS.",

      /* نصوص تجريبية */
      sampleCv: [
        "أحمد محمود السيد",
        "القاهرة، مصر",
        "ahmed.sayed@example.com",
        "+20 100 123 4567",
        "linkedin.com/in/ahmed-sayed",
        "github.com/ahmedsayed",
        "",
        "الملخص المهني",
        "أخصائي تسويق رقمي بخبرة تتجاوز 6 سنوات في إدارة الحملات المدفوعة وتحليل الأداء وبناء استراتيجيات المحتوى. قدت فرقًا صغيرة وحققت نموًا ملموسًا في المبيعات والعائد على الإنفاق الإعلاني.",
        "",
        "الخبرات العملية",
        "مدير تسويق رقمي — شركة النيل للتجارة، القاهرة (2021 – الآن)",
        "- قدت فريقًا من 5 أفراد وأدرت ميزانية شهرية 120,000 جنيه.",
        "- زدت المبيعات عبر الإنترنت بنسبة 35% خلال 8 أشهر وخفضت تكلفة الاكتساب 22%.",
        "- أطلقت 12 حملة إعلانية على Google Ads وMeta Ads بمعدل تحويل 4.8%.",
        "- طورت تقارير أداء أسبوعية وقللت زمن إعداد التقرير 40%.",
        "",
        "أخصائي تسويق — وكالة مدى، القاهرة (2019 – 2021)",
        "- طورت استراتيجية محتوى رفعت التفاعل 60% ونمت متابعي الحسابات 18,000 متابع.",
        "- نسقت مع فرق التصميم والمبيعات تسليم 20 مشروعًا في الموعد.",
        "- حللت بيانات 30 حملة وقدمت توصيات خفضت الهدر الإعلاني 15%.",
        "",
        "التعليم",
        "بكالوريوس إدارة أعمال — جامعة القاهرة، 2019، تقدير جيد جدًا.",
        "",
        "المهارات",
        "التسويق الرقمي، SEO، Google Ads، Meta Ads، Google Analytics، تحليل البيانات، Excel، إدارة المشروعات، كتابة المحتوى، التواصل والعمل الجماعي.",
      ].join("\n"),

      sampleJd: [
        "نبحث عن أخصائي تسويق رقمي للانضمام إلى فريقنا في القاهرة.",
        "المسؤوليات: إدارة حملات Google Ads وMeta Ads، تحسين SEO، تحليل بيانات الحملات باستخدام Google Analytics، إعداد تقارير أداء أسبوعية، إدارة ميزانيات إعلانية، والتعاون مع فريق المحتوى.",
        "المتطلبات: خبرة 3 سنوات على الأقل، إجادة Excel، مهارات تواصل قوية، إدارة مشروعات، إلمام بـ CRM وEmail Marketing، وإنجليزية جيدة.",
      ].join("\n"),
    },

    en: {
      pageTitle: "ATS Resume Readiness Checker | Mr/ Karim Osama",

      backHome: "Back to site",
      waShort: "WhatsApp",
      switchLabel: "العربية",
      switchAria: "العربية — Switch to Arabic",

      heroBadge: "Free • Runs in your browser • No sign-up",
      heroTitle1: "ATS Resume Readiness",
      heroTitle2: "Checker",
      heroLead:
        "Evaluate your resume before applying: contact details, standard sections, length, metrics and action verbs, formatting cleanliness, and job-description match — with an instant score and actionable tips.",
      heroPoint1: "6 checked areas with a clear overall score",
      heroPoint2: "Supports Arabic and English resumes",
      heroPoint3: "Copyable report and a ready WhatsApp message",
      heroCardTitle: "The six areas",
      heroCardNote: "No sign-up, no subscription, and your file never leaves your browser.",

      axisContact: "Contact info",
      axisSections: "Standard sections",
      axisLength: "Word count & length",
      axisMetrics: "Metrics & achievements",
      axisClean: "ATS formatting cleanliness",
      axisJd: "Job description match",

      toolKicker: "Standalone ATS checker",
      toolTitle: "Upload your resume and see its readiness in seconds",
      toolSubtitle:
        "Upload your resume (Word or PDF) and its text is read inside your browser. This check is indicative, not a hiring guarantee; review the tips, update your resume, then scan again.",

      cvLabel: "Resume file (Word or PDF)",
      cvDropTitle: "Drag your resume file here or click to choose",
      cvDropHint: "One file only — maximum 15 MB",
      cvFormats: "Word (.docx) or PDF (.pdf)",
      cvRemoveAria: "Remove resume file",
      cvExtracting: "Reading the file and extracting text…",
      cvFileReady: "{words} words • {chars} characters",
      cvExtractFail: "Could not extract text from this file",
      cvHint: "The file is read in your browser only. Max 15 MB and 30,000 characters after extraction.",
      counter: "{words} words • {chars} characters",

      jdLabel: "Job description",
      optional: "Optional",
      jdSampleBtn: "Try a sample",
      clearJdBtn: "Clear",
      jdPlaceholder: "Paste the job description here to measure keyword match...",
      jdHint: "Add a description to include the sixth area. Without it, the score uses 5 areas only.",

      formErrorNoFile: "Upload your resume file (Word or PDF) first, then press “Check my resume now”.",
      formErrorExtracting: "Wait a moment for text extraction to finish, then try again.",
      formErrorEmpty: "The file contains no readable text. Make sure it is a resume, not a scanned image.",
      formErrorShort: "The file text is too short ({words} words). Make sure it is the full resume — at least 15 words.",
      formErrorLong: "The file text exceeds the limit (30,000 characters). Use a shorter resume or check part of it.",

      fileErrType: "Unsupported file type. Upload a Word .docx file or a PDF .pdf file.",
      fileErrSize: "The file is larger than 15 MB. Use a smaller copy.",
      fileErrEmpty: "The file contains no readable text. Make sure it is a resume, not a scanned image.",
      fileErrLib: "Could not load the file-reading library. Check your internet connection and try again.",
      fileErrRead: "Could not read the file. Try another file or save it in a new format.",
      fileErrScanned:
        "This PDF looks like a scanned image with no selectable text. Upload a text-based copy or use Word.",
      fileErrDocx: "Could not read the Word file. Make sure it is valid and not password-protected.",
      fileErrPdf: "Could not read the PDF file. Make sure it is valid and not corrupted.",
      fileErrPassword: "The PDF is password-protected. Remove the protection and upload it again.",

      scanBtn: "Check my resume now",
      privacyNote: "Your file is read and analyzed in your browser only and is never sent to a server.",

      resultsKicker: "Check result",
      resultsTitle: "Resume readiness report",
      staleNote: "You changed the file or description after scanning — scan again to refresh the result.",

      scoreBadgeStrong: "Well prepared",
      scoreBadgeMid: "Close — needs improvements",
      scoreBadgeLow: "Needs work before applying",
      scoreCaptionStrong: "A strong ATS-oriented resume. Review the small tips below before sending it.",
      scoreCaptionMid:
        "A good base, but a few points may weaken your chances with screening systems. Fix them, then scan again.",
      scoreCaptionLow: "Your resume needs improvements before applying. Start with the key points below.",
      scoreAria: "Overall score {score} out of 100",

      statWords: "Word count",
      statSections: "Sections detected",
      statMetrics: "Numbers / achievements",
      statAxes: "Completed areas",
      statJdMatched: "Keywords matched",

      axisStatusDone: "Complete",
      axisStatusImprove: "Needs improvement",
      axisStatusNa: "Not applicable",
      axisScoreValue: "{score} / 100",
      axisNotApplicable: "—",

      disclaimerTitle: "Important note",
      disclaimerText:
        "This tool analyzes text only and cannot see the actual layout (fonts, margins, tables, images). The score is indicative, not a hiring guarantee, and ATS parsing may vary between systems.",

      requestService: "Request a resume rewrite on WhatsApp",
      copyReport: "Copy report",
      editResume: "Change file",
      requestNote: "The request button opens WhatsApp with a ready message including your score and top improvements.",

      toastCopied: "Report copied successfully.",
      toastCopyFail: "Copy failed. Try selecting the text and copying manually.",

      howKicker: "How it works",
      howTitle: "Three steps, one clear result",
      howLead: "No sign-up or file uploads needed; everything runs in your browser.",
      how1Title: "Upload the resume file",
      how1Text: "Choose a Word (.docx) or PDF (.pdf) file — the text is extracted in your browser automatically.",
      how2Title: "Add the description (optional)",
      how2Text: "Optionally add the job description to measure keyword match.",
      how3Title: "Read the report",
      how3Text: "Review each area, update your resume, and request a professional rewrite if needed.",

      noteTitle: "Automated checks cannot replace human review",
      noteText:
        "ATS systems parse text differently, and a score does not guarantee an interview. Review your resume manually and keep every claim honest — never add skills you do not have.",

      footerAbout:
        "Free in-browser tools that help researchers and professionals submit cleaner documents and resumes.",
      footerLinksTitle: "Quick links",
      footerLinkHome: "Main site",
      footerLinkCv: "CV details form",
      footerLinkChecker: "Word & PDF file checker",
      footerContactTitle: "Direct contact",
      footerContactText: "Questions about your score or need a professional rewrite?",
      footerWa: "Contact on WhatsApp",
      footerRights: "All rights reserved.",

      contactEmailOk: "A professional email is present.",
      contactEmailMissing: "Add a professional email at the top of your resume (e.g., name@example.com).",
      contactPhoneOk: "A phone number is present.",
      contactPhoneMissing: "Add a clear phone number in international format (e.g., +20 100 000 0000).",
      contactLinkOk: "A LinkedIn or portfolio link is present.",
      contactLinkMissing: "Add a LinkedIn URL or a personal website/portfolio — ATS parsers look for it.",
      contactLinkPartial: "Use the full LinkedIn URL (linkedin.com/in/your-name) instead of the site name only.",

      secSummaryOk: "A summary/objective section is present.",
      secSummaryMissing: "Add a “Professional Summary” section at the top in 3–4 lines.",
      secExpOk: "An experience section is present.",
      secExpMissing: "Add a “Work Experience” section with clear job titles and dates.",
      secEduOk: "An education section is present.",
      secEduMissing: "Add an “Education” section with degree, major, university, and graduation year.",
      secSkillsOk: "A skills section is present.",
      secSkillsMissing: "Add a “Skills” section with real keywords (tools, languages, technical skills).",
      secCount: "Core sections detected: {found} of 4.",

      lenVeryShort: "The text is very short ({words} words) — add your tasks, achievements, and responsibilities.",
      lenShort:
        "Shorter than usual ({words} words) — the best range for a one-to-two-page resume is 300–800 words.",
      lenOk: "A suitable length ({words} words) for a one-to-two-page resume.",
      lenLong: "Fairly long ({words} words) — trim to the most important achievements.",
      lenVeryLong: "Very long ({words} words) — it may lose attention. Trim to two pages max.",

      metricsNumbersNone: "No numbers or percentages — add measurable results (rates, budgets, client counts).",
      metricsNumbersLow: "Few numbers ({count}) — support each role with a figure or result.",
      metricsNumbersOk: "{count} numbers/achievements support your impact.",
      metricsPercentMissing: "Add percentages for growth, savings, or improvement (e.g., 35% increase).",
      verbsNone: "No strong action verbs found — start bullets with achievement verbs (led, built, delivered...).",
      verbsLow: "Few strong verbs ({count}) — vary them: led, developed, reduced, launched.",
      verbsOk: "Varied achievement verbs ({count}) that show impact.",

      cleanOk: "Formatting is clean from decorative symbols and extra spaces.",
      cleanEmoji: "{count} emoji — remove them and use plain text for ATS.",
      cleanSymbols: "{count} decorative symbols — replace them with a simple hyphen (-) for bullets.",
      cleanTabs: "Tab characters in the text — replace them with normal spaces.",
      cleanSpaces: "{count} double spaces — use a single space between words.",
      cleanInvisible: "Invisible (zero-width) characters — remove them from the text.",
      cleanPipes: "Table or line characters (| or ___) — ATS may parse them incorrectly.",

      jdEmpty: "No job description was entered, so this area is not counted.",
      jdTooShort: "The job description is too short — paste the full description for an accurate match.",
      jdMatch: "Matched {matched} of {total} keywords ({percent}%).",
      jdHighNote: "A good match with the job description.",
      jdLowNote: "The match is low — add the missing keywords you truly have to your skills or experience.",
      jdFairNote: "Only add what you actually have; keyword stuffing hurts in interviews.",
      jdNoMissing: "No essential keywords missing — excellent match.",
      jdMatchTitle: "Top keywords found in your resume ({count})",
      jdMissingTitle: "Top keywords missing from the description ({count})",

      reportTitle: "ATS Resume Readiness Report — Mr/ Karim Osama",
      reportScore: "Overall score: {score}% — {verdict}",
      reportMissing: "Missing keywords: {list}",
      reportDisclaimer:
        "Note: this indicative score is based on text analysis only; it is not a hiring guarantee or a substitute for human review.",

      waGreeting: "Hello Mr. Karim,\nI checked my resume with your ATS tool. Score: {score}% ({verdict}).",
      waImprovementsTitle: "Top improvements needed:",
      waRequest: "I would like to request a professional ATS-ready rewrite/design.",

      sampleCv: [
        "Ahmed Mahmoud El-Sayed",
        "Cairo, Egypt",
        "ahmed.sayed@example.com",
        "+20 100 123 4567",
        "linkedin.com/in/ahmed-sayed",
        "github.com/ahmedsayed",
        "",
        "Professional Summary",
        "Digital marketing specialist with 6+ years of experience managing paid campaigns, analyzing performance, and building content strategies. Led small teams and delivered measurable growth in sales and return on ad spend.",
        "",
        "Work Experience",
        "Digital Marketing Manager — Nile Trading Co., Cairo (2021 – Present)",
        "- Led a team of 5 and managed a monthly budget of EGP 120,000.",
        "- Increased online sales by 35% in 8 months and reduced acquisition cost by 22%.",
        "- Launched 12 campaigns on Google Ads and Meta Ads with a 4.8% conversion rate.",
        "- Developed weekly performance reports and cut reporting time by 40%.",
        "",
        "Marketing Specialist — Mada Agency, Cairo (2019 – 2021)",
        "- Developed a content strategy that raised engagement by 60% and grew accounts by 18,000 followers.",
        "- Coordinated with design and sales teams to deliver 20 projects on schedule.",
        "- Analyzed data from 30 campaigns and recommended changes that reduced ad waste by 15%.",
        "",
        "Education",
        "Bachelor of Business Administration — Cairo University, 2019, Very Good.",
        "",
        "Skills",
        "Digital Marketing, SEO, Google Ads, Meta Ads, Google Analytics, Data Analysis, Excel, Project Management, Content Writing, Communication, Teamwork.",
      ].join("\n"),

      sampleJd: [
        "We are looking for a Digital Marketing Specialist to join our team in Cairo.",
        "Responsibilities: manage Google Ads and Meta Ads campaigns, improve SEO, analyze campaign data using Google Analytics, prepare weekly performance reports, manage advertising budgets, and collaborate with the content team.",
        "Requirements: 3+ years of experience, strong Excel skills, communication skills, project management, familiarity with CRM and Email Marketing, and good English.",
      ].join("\n"),
    },
  };

  /* ==========================================================================
     3. كلمات التوقف وأفعال الإنجاز
     ========================================================================== */
  var AR_STOPWORDS =
    "من في على الى عن مع هذا هذه ذلك تلك التى التي الذي ان أن إن او أو ثم قد كل بين خلال بعد قبل عند لديه لها له به بها يتم تكون يكون هو هي هم نحن انت أنت يجب يمكن غير حتى اذا إذا الا إلا لكن وقد ما لا لم لن اي أي كذلك ايضا أيضا حيث ضمن نحو حول دون ضد منذ عبر وفق بناء وذلك ومن وفي وعلى الى الي عليه عليها اليه إليها فيه فيها منها منه نفسه نفسها اكثر أكثر اقل أقل جدا جدًا خلالها عليها فيها لهم لنا لكم ايضا المسؤوليات مسؤوليات المتطلبات متطلبات المؤهلات مؤهلات الوظيفة وظيفه للانضمام انضمام فريقنا فريق شركتنا الشركة شركه نبحث نرغب الرجاء يرجى مطلوب مطلوبه يفضل مفضل خبره سنوات سنه اعوام عام إجاده اجاده إلمام معرفه قدره باستخدام استخدام عملنا لدينا وظائف مؤهل مهام المهام جيده قويه ممتاز ممتازه";
  var EN_STOPWORDS =
    "the a an and or of to in for on with at by from as is are be been being this that these those it its will would can could should must may might have has had do does did not no we you they he she i our your their his her them us me my who whom which what when where why how all any each few more most other some such only own same so than too very just also into over under about after before between during without within across per etc plus new work working role job company team looking seeking candidate candidates applicant applicants position opportunity join responsibilities requirements qualifications preferred excellent strong good ability skills years year experience familiarity familiar proficient proficiency knowledge degree related field benefits salary apply application using";

  var AR_VERBS = [
    "قدت", "قاد", "ادرت", "ادار", "طورت", "طور", "حسنت", "حسن", "خفضت", "خفض",
    "زدت", "زاد", "اطلقت", "اطلق", "نفذت", "نفذ", "صممت", "صمم", "اعددت", "اعد",
    "قمت", "قام", "شاركت", "شارك", "حققت", "حقق", "انشات", "انشا", "دربت", "درب",
    "نسقت", "نسق", "راجعت", "راجع", "انجزت", "انجز", "خططت", "خطط", "بنيت", "بني",
    "عززت", "عزز", "حدثت", "حدث", "اختبرت", "اختبر", "حللت", "حلل", "درست", "درس",
    "نظمت", "نظم", "ساهمت", "ساهم", "اشرفت", "اشرف", "اديت", "ادى", "وضعت", "وضع",
  ];

  var EN_VERBS = [
    "led", "managed", "developed", "increased", "reduced", "improved", "created",
    "designed", "built", "launched", "delivered", "achieved", "implemented",
    "coordinated", "trained", "analyzed", "optimised", "optimized", "streamlined",
    "negotiated", "supervised", "mentored", "automated", "generated", "boosted",
    "established", "executed", "planned", "organized", "organised", "produced",
    "solved", "supported", "presented", "grew", "cut", "drove", "spearheaded",
  ];

  var AR_STOP_SET = new Set(AR_STOPWORDS.split(/\s+/).map(normalizeForMatch));
  var EN_STOP_SET = new Set(EN_STOPWORDS.split(/\s+/).map(normalizeForMatch));

  /* ==========================================================================
     4. الحالة والعناصر
     ========================================================================== */
  var state = {
    lang: "ar",
    result: null,
    toastTimer: null,
    cvFile: null,
    cvText: "",
    extracting: false,
    busy: false,
  };

  var els = {};

  function cacheElements() {
    els.form = document.getElementById("atsForm");
    els.cvDropzone = document.getElementById("cvDropzone");
    els.cvFileInput = document.getElementById("cvFileInput");
    els.cvFileCard = document.getElementById("cvFileCard");
    els.cvFileType = document.getElementById("cvFileType");
    els.cvFileName = document.getElementById("cvFileName");
    els.cvFileMeta = document.getElementById("cvFileMeta");
    els.cvRemove = document.getElementById("cvRemove");
    els.jdInput = document.getElementById("jdInput");
    els.cvCounter = document.getElementById("cvCounter");
    els.formError = document.getElementById("formError");
    els.formErrorText = document.getElementById("formErrorText");
    els.scanBtn = document.getElementById("scanBtn");
    els.jdSampleBtn = document.getElementById("jdSampleBtn");
    els.clearJdBtn = document.getElementById("clearJdBtn");
    els.results = document.getElementById("results");
    els.resultsHeading = document.getElementById("resultsHeading");
    els.staleNote = document.getElementById("staleNote");
    els.scoreCard = document.getElementById("scoreCard");
    els.scoreValue = document.getElementById("scoreValue");
    els.scoreBadge = document.getElementById("scoreBadge");
    els.scoreCaption = document.getElementById("scoreCaption");
    els.scoreBar = document.getElementById("scoreBar");
    els.statsGrid = document.getElementById("statsGrid");
    els.axesGrid = document.getElementById("axesGrid");
    els.copyBtn = document.getElementById("copyBtn");
    els.editBtn = document.getElementById("editBtn");
    els.waCta = document.getElementById("waCta");
    els.toast = document.getElementById("toast");
    els.langToggle = document.getElementById("langToggle");
    els.langToggleLabel = document.getElementById("langToggleLabel");
    els.topWa = document.querySelector(".ats-top-wa");
    els.year = document.getElementById("atsYear");
  }

  /* ==========================================================================
     5. أدوات مساعدة
     ========================================================================== */
  function normalizeDigits(value) {
    return String(value)
      .replace(/[٠-٩]/g, function (d) {
        return String(AR_DIGITS.indexOf(d));
      })
      .replace(/[۰-۹]/g, function (d) {
        return String(FA_DIGITS.indexOf(d));
      });
  }

  /* توحيد العربية: إزالة التشكيل والتطويل وتوحيد الحروف */
  function normalizeArabic(value) {
    return String(value)
      .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ؤ/g, "و")
      .replace(/ئ/g, "ي")
      .replace(/ة/g, "ه");
  }

  function normalizeForMatch(value) {
    return normalizeArabic(normalizeDigits(value)).toLowerCase();
  }

  function formatParams(params) {
    if (!params) return undefined;
    var output = {};
    Object.keys(params).forEach(function (key) {
      var value = params[key];
      output[key] = typeof value === "number" ? fmtNum(value) : value;
    });
    return output;
  }

  function t(key, params) {
    var dict = I18N[state.lang] || I18N.ar;
    var value = dict[key];
    if (value === undefined || value === null) value = I18N.ar[key];
    if (value === undefined || value === null) return key;
    if (!params) return value;
    return String(value).replace(/\{(\w+)\}/g, function (match, name) {
      return params[name] === undefined ? match : params[name];
    });
  }

  function fmtNum(value) {
    var digits = String(value);
    if (state.lang !== "ar") return digits;
    return digits.replace(/[0-9]/g, function (digit) {
      return AR_DIGITS.charAt(Number(digit));
    });
  }

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function countWords(text) {
    var matches = String(text).trim().match(/\S+/g);
    return matches ? matches.length : 0;
  }

  /* ==========================================================================
     5.1 قراءة ملفات السيرة (Word / PDF)
     ========================================================================== */
  function getExtension(name) {
    var match = /\.([^.]+)$/.exec(String(name || "").trim());
    return match ? match[1].toLowerCase() : "";
  }

  function formatFileSize(bytes) {
    var size = Number(bytes) || 0;
    if (size < 1024) return fmtNum(size) + " B";
    var units = ["KB", "MB", "GB"];
    var value = size / 1024;
    var index = 0;
    while (value >= 1024 && index < units.length - 1) {
      value /= 1024;
      index += 1;
    }
    var rounded = value >= 10 ? Math.round(value) : Math.round(value * 10) / 10;
    return fmtNum(String(rounded)) + " " + units[index];
  }

  function normalizeExtracted(text) {
    return String(text || "")
      .replace(/\r\n?/g, "\n")
      .replace(/\u0000/g, "")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  function fileError(code) {
    return { code: code };
  }

  function mapFileError(error) {
    var code = error && error.code;
    if (code && I18N[state.lang] && I18N[state.lang][code]) return t(code);
    return t("fileErrRead");
  }

  async function extractDocxText(file) {
    if (!window.mammoth) throw fileError("fileErrLib");
    var buffer;
    try {
      buffer = await file.arrayBuffer();
    } catch (error) {
      throw fileError("fileErrRead");
    }
    var result;
    try {
      result = await window.mammoth.extractRawText({ arrayBuffer: buffer });
    } catch (error) {
      throw fileError("fileErrDocx");
    }
    return normalizeExtracted(result && result.value);
  }

  async function extractPdfText(file) {
    if (!window.pdfjsLib) throw fileError("fileErrLib");
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDF_WORKER_URL;

    var buffer;
    try {
      buffer = await file.arrayBuffer();
    } catch (error) {
      throw fileError("fileErrRead");
    }

    var pdf;
    try {
      pdf = await window.pdfjsLib.getDocument({
        data: new Uint8Array(buffer),
        isEvalSupported: false,
        useSystemFonts: true,
      }).promise;
    } catch (error) {
      var message = String((error && error.message) || "");
      throw fileError(/password/i.test(message) ? "fileErrPassword" : "fileErrPdf");
    }

    var pages = Math.min(pdf.numPages, PDF_PAGE_LIMIT);
    var chunks = [];
    try {
      for (var index = 1; index <= pages; index += 1) {
        var page = await pdf.getPage(index);
        var content = await page.getTextContent();
        var pageText = "";
        content.items.forEach(function (item) {
          if (!item || typeof item.str !== "string") return;
          pageText += item.str + (item.hasEOL ? "\n" : " ");
        });
        chunks.push(pageText.trim());
        if (page.cleanup) page.cleanup();
      }
    } finally {
      if (pdf && pdf.destroy) {
        try {
          pdf.destroy();
        } catch (error) {
          /* تجاهل */
        }
      }
    }

    return normalizeExtracted(chunks.join("\n\n"));
  }

  function extractCvText(file) {
    return getExtension(file.name) === "pdf" ? extractPdfText(file) : extractDocxText(file);
  }

  function tokenizeRaw(text) {
    return String(text).split(/[^\p{L}\p{N}+#]+/u).filter(Boolean);
  }

  function stemToken(token) {
    var word = token;
    if (/^[\u0600-\u06FF]/.test(word)) {
      if (word.length > 5 && /^[وف]/.test(word)) word = word.slice(1);
      if (word.length > 4 && word.slice(0, 2) === "ال") word = word.slice(2);
      if (word.length > 4 && /(ات|ون|ين)$/.test(word)) word = word.slice(0, -2);
      if (word.length > 4 && /ه$/.test(word)) word = word.slice(0, -1);
    } else {
      if (word.length > 4 && /ies$/.test(word)) word = word.slice(0, -3) + "y";
      else if (word.length > 4 && /es$/.test(word)) word = word.slice(0, -2);
      else if (word.length > 3 && /s$/.test(word) && !/ss$/.test(word)) word = word.slice(0, -1);
      if (word.length > 5 && /ing$/.test(word)) word = word.slice(0, -3);
      if (word.length > 4 && /ed$/.test(word)) word = word.slice(0, -2);
      if (word.length > 4 && /e$/.test(word)) word = word.slice(0, -1);
    }
    return word;
  }

  function keywordKey(token) {
    return stemToken(normalizeForMatch(token));
  }

  function isStopword(token) {
    var normalized = normalizeForMatch(token);
    return AR_STOP_SET.has(normalized) || EN_STOP_SET.has(normalized);
  }

  function extractKeywords(text) {
    var counts = new Map();
    tokenizeRaw(text).forEach(function (raw) {
      if (raw.length < 3) return;
      if (/^\d+$/.test(raw)) return;
      if (isStopword(raw)) return;
      var key = keywordKey(raw);
      if (!key || key.length < 3 || isStopword(key)) return;
      var entry = counts.get(key);
      if (entry) {
        entry.count += 1;
      } else {
        counts.set(key, { key: key, display: raw, count: 1 });
      }
    });
    return Array.from(counts.values()).sort(function (a, b) {
      return b.count - a.count || a.display.localeCompare(b.display);
    });
  }

  function resumeKeySet(text) {
    var set = new Set();
    tokenizeRaw(text).forEach(function (raw) {
      if (raw.length < 3) return;
      var key = keywordKey(raw);
      if (key && key.length >= 3) set.add(key);
    });
    return set;
  }

  /* ==========================================================================
     6. تحليل المحاور الستة
     ========================================================================== */

  /* 6.1 بيانات التواصل */
  function analyzeContact(text) {
    var emailPattern = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
    var hasEmail = emailPattern.test(text);
    var hasPhone = findPhone(text);
    var hasLinkedInUrl = /linkedin\.com\/(in|pub)\//i.test(text);
    var hasLinkedInWord = /linkedin/i.test(text);
    var hasPortfolio = findPortfolio(text);

    var score = 0;
    if (hasEmail) score += 40;
    if (hasPhone) score += 35;
    if (hasLinkedInUrl || hasPortfolio) score += 25;
    else if (hasLinkedInWord) score += 12;

    var tips = [
      { key: hasEmail ? "contactEmailOk" : "contactEmailMissing", tone: hasEmail ? "good" : "warn" },
      { key: hasPhone ? "contactPhoneOk" : "contactPhoneMissing", tone: hasPhone ? "good" : "warn" },
      hasLinkedInUrl || hasPortfolio
        ? { key: "contactLinkOk", tone: "good" }
        : hasLinkedInWord
        ? { key: "contactLinkPartial", tone: "info" }
        : { key: "contactLinkMissing", tone: "warn" },
    ];

    return { id: "contact", score: score, tips: tips };
  }

  function findPhone(text) {
    var normalized = normalizeDigits(text);
    var candidates = normalized.match(/(?:\+|00)?\d[\d\s().-]{6,}\d/g) || [];
    return candidates.some(function (candidate) {
      var digits = candidate.replace(/\D/g, "");
      return digits.length >= 9 && digits.length <= 15;
    });
  }

  function findPortfolio(text) {
    var urls = text.match(/(?:https?:\/\/|www\.)[^\s<>()]+/gi) || [];
    var hasPersonalUrl = urls.some(function (url) {
      return !/linkedin\.com/i.test(url) && !/mailto:/i.test(url);
    });
    if (hasPersonalUrl) return true;
    return /(github\.com\/|behance\.net\/|dribbble\.com\/|notion\.site\/|معرض أعمال|موقع شخصي)/i.test(
      text
    );
  }

  /* 6.2 الأقسام القياسية */
  function analyzeSections(text) {
    var lines = text.split(/\r?\n/).map(function (line) {
      return normalizeForMatch(line.trim());
    }).filter(Boolean);

    function found(pattern) {
      return lines.some(function (line) {
        return line.split(/\s+/).length <= 8 && pattern.test(line);
      });
    }

    var summary = found(
      /(الملخص|ملخص|نبذه|الهدف الوظيفي|هدف وظيفي|about me|professional summary|summary|profile|objective)/
    );
    var experience = found(
      /(الخبرات|الخبره|خبره|السجل المهني|experience|work history|employment history|professional experience)/
    );
    var education = found(
      /(التعليم|المؤهل|المؤهلات|الدراسه|education|academic background|qualification)/
    );
    var skills = found(/(المهارات|مهارات|skills|competencies|technical skills|core skills)/);

    var count = [summary, experience, education, skills].filter(Boolean).length;
    var tips = [
      { key: summary ? "secSummaryOk" : "secSummaryMissing", tone: summary ? "good" : "warn" },
      { key: experience ? "secExpOk" : "secExpMissing", tone: experience ? "good" : "warn" },
      { key: education ? "secEduOk" : "secEduMissing", tone: education ? "good" : "warn" },
      { key: skills ? "secSkillsOk" : "secSkillsMissing", tone: skills ? "good" : "warn" },
      { key: "secCount", params: { found: count }, tone: "info" },
    ];

    return {
      id: "sections",
      score: count * 25,
      tips: tips,
      sectionsFound: count,
    };
  }

  /* 6.3 الطول وعدد الكلمات */
  function analyzeLength(words) {
    var score;
    var tipKey;
    var tone = "good";

    if (words < 80) {
      score = 25;
      tipKey = "lenVeryShort";
      tone = "warn";
    } else if (words < 150) {
      score = 50;
      tipKey = "lenShort";
      tone = "warn";
    } else if (words < 300) {
      score = 75;
      tipKey = "lenShort";
      tone = "info";
    } else if (words <= 800) {
      score = 100;
      tipKey = "lenOk";
    } else if (words <= 1100) {
      score = 75;
      tipKey = "lenLong";
      tone = "info";
    } else if (words <= 1500) {
      score = 55;
      tipKey = "lenLong";
      tone = "warn";
    } else {
      score = 35;
      tipKey = "lenVeryLong";
      tone = "warn";
    }

    return {
      id: "length",
      score: score,
      tips: [{ key: tipKey, params: { words: words }, tone: tone }],
    };
  }

  /* 6.4 الأرقام والإنجازات */
  function analyzeMetrics(text) {
    var withoutContacts = text
      .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, " ")
      .replace(/(?:https?:\/\/|www\.)\S+/gi, " ")
      .replace(/(?:\+|00)?\d[\d\s().-]{6,}\d/g, " ");

    var normalized = normalizeDigits(withoutContacts);
    var numberTokens = (normalized.match(/\d+(?:[.,]\d+)?/g) || []).filter(function (token) {
      var value = Number(token.replace(/,/g, ""));
      if (!isFinite(value)) return false;
      if (value >= 1900 && value <= 2099) return false;
      return true;
    });
    var numberCount = numberTokens.length;
    var percentCount = (normalized.match(/\d+(?:[.,]\d+)?\s*(?:%|٪|percent)/gi) || []).length;

    var verbs = findActionVerbs(text);
    var verbCount = verbs.length;

    var numberScore =
      numberCount >= 5 ? 100 : numberCount >= 3 ? 80 : numberCount >= 1 ? 50 : 0;
    var verbScore = verbCount >= 5 ? 100 : verbCount >= 3 ? 75 : verbCount >= 1 ? 45 : 0;
    var score = Math.round(numberScore * 0.55 + verbScore * 0.45);

    var tips = [];
    if (numberCount === 0) {
      tips.push({ key: "metricsNumbersNone", tone: "warn" });
    } else if (numberCount < 3) {
      tips.push({ key: "metricsNumbersLow", params: { count: numberCount }, tone: "warn" });
    } else {
      tips.push({ key: "metricsNumbersOk", params: { count: numberCount }, tone: "good" });
    }

    if (numberCount > 0 && percentCount === 0) {
      tips.push({ key: "metricsPercentMissing", tone: "warn" });
    }

    if (verbCount === 0) {
      tips.push({ key: "verbsNone", tone: "warn" });
    } else if (verbCount < 5) {
      tips.push({ key: "verbsLow", params: { count: verbCount }, tone: "warn" });
    } else {
      tips.push({ key: "verbsOk", params: { count: verbCount }, tone: "good" });
    }

    return {
      id: "metrics",
      score: score,
      tips: tips,
      numberCount: numberCount,
      percentCount: percentCount,
      verbCount: verbCount,
    };
  }

  function findActionVerbs(text) {
    var normalized = normalizeForMatch(text);
    var found = new Set();

    AR_VERBS.forEach(function (verb) {
      if (normalized.indexOf(verb) !== -1) found.add(verb);
    });

    EN_VERBS.forEach(function (verb) {
      var pattern = new RegExp("\\b" + verb + "\\b", "i");
      if (pattern.test(normalized)) found.add(verb);
    });

    return Array.from(found);
  }

  /* 6.5 نظافة التنسيق لأنظمة ATS */
  function analyzeCleanliness(text) {
    var emojiCount = countEmoji(text);
    var symbolsCount = (text.match(/[★☆♦♣♠♥●○◆◇■□▪▫►▶▸◂✓✔✗✘→←↔⇒⇐※§¶]/g) || []).length;
    var tabsCount = (text.match(/\t/g) || []).length;
    var doubleSpacesCount = (text.match(/ {2,}/g) || []).length;
    var invisibleCount = (text.match(/[\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g) || []).length;
    var pipesCount =
      (text.match(/\|/g) || []).length + (text.match(/_{3,}/g) || []).length;

    var penalty =
      Math.min(emojiCount * 8, 32) +
      Math.min(symbolsCount * 6, 24) +
      Math.min(invisibleCount * 10, 20) +
      Math.min(tabsCount * 5, 15) +
      Math.min(doubleSpacesCount * 2, 12) +
      Math.min(pipesCount * 4, 12);

    var score = clamp(100 - penalty, 0, 100);
    var tips = [];

    if (score === 100) tips.push({ key: "cleanOk", tone: "good" });
    if (emojiCount > 0) {
      tips.push({ key: "cleanEmoji", params: { count: emojiCount }, tone: "warn" });
    }
    if (symbolsCount > 0) {
      tips.push({ key: "cleanSymbols", params: { count: symbolsCount }, tone: "warn" });
    }
    if (invisibleCount > 0) tips.push({ key: "cleanInvisible", tone: "warn" });
    if (tabsCount > 0) tips.push({ key: "cleanTabs", tone: "warn" });
    if (doubleSpacesCount > 0) {
      tips.push({ key: "cleanSpaces", params: { count: doubleSpacesCount }, tone: "warn" });
    }
    if (pipesCount > 0) {
      tips.push({ key: "cleanPipes", params: { count: pipesCount }, tone: "warn" });
    }

    return {
      id: "clean",
      score: score,
      tips: tips,
      emojiCount: emojiCount,
      symbolsCount: symbolsCount,
    };
  }

  function countEmoji(text) {
    try {
      var matches = text.match(/\p{Extended_Pictographic}/gu);
      return matches ? matches.length : 0;
    } catch (error) {
      var fallback = text.match(/[\u2600-\u27BF]|[\uD83C-\uDBFF][\uDC00-\uDFFF]/g);
      return fallback ? fallback.length : 0;
    }
  }

  /* 6.6 تطابق الوصف الوظيفي */
  function analyzeJobDescription(cvText, jdText) {
    var trimmed = jdText.trim();
    if (!trimmed) {
      return {
        id: "jd",
        score: null,
        tips: [{ key: "jdEmpty", tone: "info" }],
        keywords: null,
      };
    }

    if (trimmed.length < MIN_JD_LENGTH) {
      return {
        id: "jd",
        score: null,
        tips: [{ key: "jdTooShort", tone: "info" }],
        keywords: null,
      };
    }

    var jdKeywords = extractKeywords(trimmed);
    if (jdKeywords.length < 2) {
      return {
        id: "jd",
        score: null,
        tips: [{ key: "jdTooShort", tone: "info" }],
        keywords: null,
      };
    }

    var cvKeys = resumeKeySet(cvText);
    var matched = [];
    var missing = [];
    jdKeywords.forEach(function (keyword) {
      if (cvKeys.has(keyword.key)) matched.push(keyword);
      else missing.push(keyword);
    });

    var total = jdKeywords.length;
    var percent = Math.round((matched.length / total) * 100);
    var score = clamp(percent, 0, 100);

    var tips = [
      {
        key: "jdMatch",
        params: { matched: matched.length, total: total, percent: percent },
        tone: percent >= 60 ? "good" : "warn",
      },
      percent >= 60 ? { key: "jdHighNote", tone: "good" } : { key: "jdLowNote", tone: "warn" },
      { key: "jdFairNote", tone: "info" },
    ];
    if (missing.length === 0) tips.push({ key: "jdNoMissing", tone: "good" });

    return {
      id: "jd",
      score: score,
      tips: tips,
      keywords: {
        matched: matched.slice(0, 14),
        missing: missing.slice(0, 14),
        total: total,
        matchedCount: matched.length,
        missingCount: missing.length,
      },
    };
  }

  /* ==========================================================================
     7. التجميع وحساب النسبة
     ========================================================================== */
  function analyze(cvText, jdText) {
    var words = countWords(cvText);
    var normalized = normalizeDigits(cvText);

    var contact = analyzeContact(normalized);
    var sections = analyzeSections(normalized);
    var length = analyzeLength(words);
    var metrics = analyzeMetrics(cvText);
    var clean = analyzeCleanliness(cvText);
    var jd = analyzeJobDescription(cvText, jdText);

    var axes = [contact, sections, length, metrics, clean, jd];

    var weighted = 0;
    var totalWeight = 0;
    axes.forEach(function (axis) {
      var def = AXIS_DEFS.filter(function (item) {
        return item.id === axis.id;
      })[0];
      if (!def) return;
      if (axis.score === null) {
        axis.status = "na";
        return;
      }
      axis.status = axis.score >= 80 ? "done" : "improve";
      weighted += axis.score * def.weight;
      totalWeight += def.weight;
    });

    var total = totalWeight ? Math.round(weighted / totalWeight) : 0;
    total = clamp(total, 0, 100);

    var level = total >= 85 ? "strong" : total >= 65 ? "mid" : "low";
    var applicableAxes = axes.filter(function (axis) {
      return axis.score !== null;
    });
    var doneAxes = applicableAxes.filter(function (axis) {
      return axis.status === "done";
    });

    return {
      score: total,
      level: level,
      axes: axes,
      words: words,
      chars: cvText.replace(/\s+/g, "").length,
      sectionsFound: sections.sectionsFound || 0,
      metricsCount: metrics.numberCount || 0,
      axesDone: doneAxes.length,
      axesTotal: applicableAxes.length,
      jdApplicable: jd.score !== null,
      jdMatched: jd.keywords ? jd.keywords.matchedCount : 0,
      jdTotal: jd.keywords ? jd.keywords.total : 0,
    };
  }

  /* ==========================================================================
     8. العرض
     ========================================================================== */
  function renderResult(result) {
    state.result = result;

    els.scoreCard.classList.toggle("is-mid", result.level === "mid");
    els.scoreCard.classList.toggle("is-low", result.level === "low");
    els.scoreValue.textContent = fmtNum(result.score);
    els.scoreBadge.textContent = t(
      result.level === "strong"
        ? "scoreBadgeStrong"
        : result.level === "mid"
        ? "scoreBadgeMid"
        : "scoreBadgeLow"
    );
    els.scoreCaption.textContent = t(
      result.level === "strong"
        ? "scoreCaptionStrong"
        : result.level === "mid"
        ? "scoreCaptionMid"
        : "scoreCaptionLow"
    );
    els.scoreBar.value = result.score;
    els.scoreBar.setAttribute("aria-label", t("scoreAria", { score: fmtNum(result.score) }));

    renderStats(result);
    renderAxes(result);
    updateWhatsAppMessage(result);
  }

  function buildStat(labelKey, value) {
    var card = document.createElement("div");
    card.className = "stat-card";

    var label = document.createElement("span");
    label.className = "stat-label";
    label.textContent = t(labelKey);

    var val = document.createElement("span");
    val.className = "stat-value";
    val.textContent = value;

    card.appendChild(label);
    card.appendChild(val);
    return card;
  }

  function renderStats(result) {
    var stats = [
      buildStat("statWords", fmtNum(result.words)),
      buildStat("statSections", fmtNum(result.sectionsFound) + " / " + fmtNum(4)),
      buildStat("statMetrics", fmtNum(result.metricsCount)),
      result.jdApplicable
        ? buildStat(
            "statJdMatched",
            fmtNum(result.jdMatched) + " / " + fmtNum(result.jdTotal)
          )
        : buildStat(
            "statAxes",
            fmtNum(result.axesDone) + " / " + fmtNum(result.axesTotal)
          ),
    ];
    els.statsGrid.replaceChildren.apply(els.statsGrid, stats);
  }

  function renderAxes(result) {
    var cards = result.axes.map(buildAxisCard);
    els.axesGrid.replaceChildren.apply(els.axesGrid, cards);
  }

  function buildAxisCard(axis) {
    var card = document.createElement("article");
    card.className =
      "axis-card " +
      (axis.status === "done" ? "is-done" : axis.status === "improve" ? "is-improve" : "is-na");

    var head = document.createElement("div");
    head.className = "axis-head";

    var icon = document.createElement("span");
    icon.className = "axis-icon";
    icon.innerHTML = ICONS[axis.id] || ICONS.contact;

    var title = document.createElement("h3");
    title.textContent = t(
      axis.id === "contact"
        ? "axisContact"
        : axis.id === "sections"
        ? "axisSections"
        : axis.id === "length"
        ? "axisLength"
        : axis.id === "metrics"
        ? "axisMetrics"
        : axis.id === "clean"
        ? "axisClean"
        : "axisJd"
    );

    var chip = document.createElement("span");
    chip.className = "axis-chip";
    chip.textContent = t(
      axis.status === "done"
        ? "axisStatusDone"
        : axis.status === "improve"
        ? "axisStatusImprove"
        : "axisStatusNa"
    );

    head.appendChild(icon);
    head.appendChild(title);
    head.appendChild(chip);

    var barRow = document.createElement("div");
    barRow.className = "axis-bar-row";

    var bar = document.createElement("progress");
    bar.className = "ats-progress";
    bar.max = 100;
    bar.value = axis.score === null ? 0 : axis.score;
    bar.setAttribute("aria-hidden", "true");

    var scoreText = document.createElement("span");
    scoreText.className = "axis-score";
    scoreText.textContent =
      axis.score === null
        ? t("axisNotApplicable")
        : t("axisScoreValue", { score: fmtNum(axis.score) });

    barRow.appendChild(bar);
    barRow.appendChild(scoreText);

    var tips = document.createElement("ul");
    tips.className = "axis-tips";
    axis.tips.forEach(function (tip) {
      var item = document.createElement("li");
      item.className = "tip-" + (tip.tone || "info");
      item.textContent = t(tip.key, formatParams(tip.params));
      tips.appendChild(item);
    });

    card.appendChild(head);
    card.appendChild(barRow);
    card.appendChild(tips);

    if (axis.keywords) {
      card.appendChild(buildKeywordGroups(axis.keywords));
    }

    return card;
  }

  function buildKeywordGroups(keywords) {
    var wrapper = document.createElement("div");
    wrapper.className = "kw-group";

    if (keywords.matched.length) {
      wrapper.appendChild(
        buildKeywordBlock(
          t("jdMatchTitle", { count: fmtNum(keywords.matchedCount) }),
          keywords.matched,
          "match"
        )
      );
    }

    if (keywords.missing.length) {
      wrapper.appendChild(
        buildKeywordBlock(
          t("jdMissingTitle", { count: fmtNum(keywords.missingCount) }),
          keywords.missing,
          "miss"
        )
      );
    }

    return wrapper;
  }

  function buildKeywordBlock(titleText, items, type) {
    var group = document.createElement("div");
    group.className = "kw-group";

    var title = document.createElement("span");
    title.className = "kw-title";
    title.textContent = titleText;

    var chips = document.createElement("div");
    chips.className = "kw-chips";

    items.forEach(function (item) {
      var chip = document.createElement("span");
      chip.className = "kw-chip kw-chip--" + type;
      chip.textContent = item.display;
      chip.setAttribute("dir", "auto");
      chips.appendChild(chip);
    });

    group.appendChild(title);
    group.appendChild(chips);
    return group;
  }

  /* ==========================================================================
     9. واتساب والتقرير
     ========================================================================== */
  function collectTopImprovements(result) {
    var ranked = result.axes
      .filter(function (axis) {
        return axis.score !== null;
      })
      .slice()
      .sort(function (a, b) {
        return a.score - b.score;
      });

    var improvements = [];
    ranked.forEach(function (axis) {
      if (improvements.length >= 3) return;
      var warnTip = axis.tips.filter(function (tip) {
        return tip.tone === "warn";
      })[0];
      if (warnTip) {
        improvements.push(t(warnTip.key, formatParams(warnTip.params)));
      }
    });

    return improvements;
  }

  function verdictText(result) {
    return t(
      result.level === "strong"
        ? "scoreBadgeStrong"
        : result.level === "mid"
        ? "scoreBadgeMid"
        : "scoreBadgeLow"
    );
  }

  function buildWhatsAppMessage(result) {
    var lines = [];
    lines.push(
      t("waGreeting", {
        score: fmtNum(result.score),
        verdict: verdictText(result),
      })
    );

    var improvements = collectTopImprovements(result);
    if (improvements.length) {
      lines.push("");
      lines.push(t("waImprovementsTitle"));
      improvements.forEach(function (item) {
        lines.push("- " + item);
      });
    }

    lines.push("");
    lines.push(t("waRequest"));
    return lines.join("\n");
  }

  function updateWhatsAppMessage(result) {
    if (!els.waCta) return;
    var message = buildWhatsAppMessage(result);
    els.waCta.href =
      "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(message);
  }

  function buildReport(result) {
    var lines = [];
    lines.push(t("reportTitle"));
    lines.push(
      t("reportScore", {
        score: fmtNum(result.score),
        verdict: verdictText(result),
      })
    );
    lines.push("");

    result.axes.forEach(function (axis) {
      var statusText =
        axis.score === null
          ? t("axisStatusNa")
          : t("axisScoreValue", { score: fmtNum(axis.score) }) +
            " — " +
            t(axis.status === "done" ? "axisStatusDone" : "axisStatusImprove");

      lines.push(
        "- " +
          t(
            axis.id === "contact"
              ? "axisContact"
              : axis.id === "sections"
              ? "axisSections"
              : axis.id === "length"
              ? "axisLength"
              : axis.id === "metrics"
              ? "axisMetrics"
              : axis.id === "clean"
              ? "axisClean"
              : "axisJd"
          ) +
          ": " +
          statusText
      );

      axis.tips.forEach(function (tip) {
        lines.push("  • " + t(tip.key, formatParams(tip.params)));
      });

      if (axis.keywords && axis.keywords.missing.length) {
        lines.push(
          "  " +
            t("reportMissing", {
              list: axis.keywords.missing
                .slice(0, 8)
                .map(function (item) {
                  return item.display;
                })
                .join(", "),
            })
        );
      }
    });

    lines.push("");
    lines.push(t("reportDisclaimer"));
    return lines.join("\n");
  }

  /* ==========================================================================
     10. التفاعل
     ========================================================================== */
  function showError(message) {
    els.formErrorText.textContent = message;
    els.formError.hidden = false;
  }

  function clearError() {
    els.formError.hidden = true;
    els.formErrorText.textContent = "";
  }

  function updateCounter() {
    var value = state.cvText || "";
    var words = countWords(value);
    var chars = value.replace(/\s+/g, "").length;
    if (els.cvCounter) {
      els.cvCounter.textContent = t("counter", {
        words: fmtNum(words),
        chars: fmtNum(chars),
      });
    }
    updateFileMeta();
  }

  function updateFileMeta() {
    if (!els.cvFileMeta || !state.cvFile) return;
    if (state.extracting) {
      els.cvFileMeta.textContent = t("cvExtracting");
      return;
    }
    if (!state.cvText) {
      els.cvFileMeta.textContent = t("cvExtractFail");
      return;
    }
    els.cvFileMeta.textContent =
      formatFileSize(state.cvFile.size) +
      " • " +
      t("cvFileReady", {
        words: fmtNum(countWords(state.cvText)),
        chars: fmtNum(state.cvText.replace(/\s+/g, "").length),
      });
  }

  function setBusy(busy) {
    state.busy = Boolean(busy);
    if (els.scanBtn) {
      els.scanBtn.disabled = state.busy;
      els.scanBtn.setAttribute("aria-busy", String(state.busy));
    }
    if (els.cvDropzone) els.cvDropzone.disabled = state.busy;
    if (els.cvRemove) els.cvRemove.disabled = state.busy;
  }

  function showFileCard(file, metaText) {
    if (!els.cvFileCard) return;
    els.cvFileType.textContent = getExtension(file.name).toUpperCase();
    els.cvFileName.textContent = file.name;
    els.cvFileMeta.textContent = metaText;
    els.cvFileCard.hidden = false;
    els.cvDropzone.hidden = true;
  }

  function resetCvFile(focus) {
    state.cvFile = null;
    state.cvText = "";
    state.extracting = false;
    if (els.cvFileInput) els.cvFileInput.value = "";
    if (els.cvFileCard) els.cvFileCard.hidden = true;
    if (els.cvDropzone) els.cvDropzone.hidden = false;
    updateCounter();
    hideResults();
    clearError();
    setBusy(false);
    if (focus && els.cvDropzone) els.cvDropzone.focus();
  }

  function handleCvFile(file) {
    if (!file) return;
    clearError();
    hideResults();

    var ext = getExtension(file.name);
    if (ext !== "docx" && ext !== "pdf") {
      resetCvFile(false);
      showError(t("fileErrType"));
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      resetCvFile(false);
      showError(t("fileErrSize"));
      return;
    }

    state.cvFile = file;
    state.cvText = "";
    state.extracting = true;
    showFileCard(file, t("cvExtracting"));
    updateCounter();
    setBusy(true);

    var currentFile = file;
    extractCvText(file)
      .then(function (text) {
        if (state.cvFile !== currentFile) return;
        var clean = text.slice(0, MAX_CV_LENGTH);
        if (!clean) {
          state.cvText = "";
          state.extracting = false;
          updateCounter();
          setBusy(false);
          showError(t(ext === "pdf" ? "fileErrScanned" : "fileErrEmpty"));
          return;
        }
        state.cvText = clean;
        state.extracting = false;
        updateCounter();
        setBusy(false);
      })
      .catch(function (error) {
        if (state.cvFile !== currentFile) return;
        state.cvText = "";
        state.extracting = false;
        updateCounter();
        setBusy(false);
        showError(mapFileError(error));
      });
  }

  function hideResults() {
    els.results.hidden = true;
    els.staleNote.hidden = true;
    state.result = null;
  }

  function markStale() {
    if (state.result) els.staleNote.hidden = false;
  }

  function handleSubmit(event) {
    if (event) event.preventDefault();
    clearError();

    if (state.busy) return;
    if (!state.cvFile) {
      showError(t("formErrorNoFile"));
      if (els.cvDropzone) els.cvDropzone.focus();
      return;
    }
    if (state.extracting) {
      showError(t("formErrorExtracting"));
      return;
    }

    var cvText = state.cvText || "";
    var jdText = els.jdInput.value;
    var words = countWords(cvText);

    if (!cvText.trim()) {
      showError(t("formErrorEmpty"));
      if (els.cvDropzone) els.cvDropzone.focus();
      return;
    }

    if (cvText.length > MAX_CV_LENGTH) {
      showError(t("formErrorLong"));
      if (els.cvDropzone) els.cvDropzone.focus();
      return;
    }

    if (words < MIN_CV_WORDS) {
      showError(t("formErrorShort", { words: fmtNum(words) }));
      if (els.cvDropzone) els.cvDropzone.focus();
      return;
    }

    var result = analyze(cvText, jdText);
    renderResult(result);
    els.results.hidden = false;
    els.staleNote.hidden = true;

    els.resultsHeading.focus({ preventScroll: true });
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    els.results.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      block: "start",
    });
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.add("is-visible");
    if (state.toastTimer) window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(function () {
      els.toast.classList.remove("is-visible");
    }, 2800);
  }

  function legacyCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-1000px";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    var succeeded = false;
    try {
      succeeded = document.execCommand("copy");
    } catch (error) {
      succeeded = false;
    }
    document.body.removeChild(area);
    if (!succeeded) throw new Error("copy failed");
  }

  function copyReport() {
    if (!state.result) return;
    var text = buildReport(state.result);

    function done() {
      showToast(t("toastCopied"));
    }

    function failed() {
      showToast(t("toastCopyFail"));
    }

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(function () {
        try {
          legacyCopy(text);
          done();
        } catch (error) {
          failed();
        }
      });
      return;
    }

    try {
      legacyCopy(text);
      done();
    } catch (error) {
      failed();
    }
  }

  /* ==========================================================================
     11. اللغة
     ========================================================================== */
  function applyLanguage(lang, persist) {
    state.lang = lang === "en" ? "en" : "ar";
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
    document.title = t("pageTitle");

    document.querySelectorAll("[data-i18n]").forEach(function (element) {
      element.textContent = t(element.getAttribute("data-i18n"));
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (element) {
      element.setAttribute("placeholder", t(element.getAttribute("data-i18n-placeholder")));
    });

    document.querySelectorAll("[data-i18n-aria-label]").forEach(function (element) {
      element.setAttribute("aria-label", t(element.getAttribute("data-i18n-aria-label")));
    });

    els.langToggleLabel.textContent = t("switchLabel");
    els.langToggle.setAttribute("aria-label", t("switchAria"));
    if (els.topWa) els.topWa.setAttribute("aria-label", t("footerWa"));
    els.scoreBar.setAttribute("aria-label", t("scoreAria", { score: "0" }));

    updateCounter();

    if (state.result) renderResult(state.result);

    if (persist) {
      try {
        window.localStorage.setItem(LANG_STORAGE_KEY, state.lang);
      } catch (error) {
        /* التخزين غير متاح — لا مشكلة */
      }
    }
  }

  function readStoredLanguage() {
    try {
      var stored = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (stored === "en" || stored === "ar") return stored;
    } catch (error) {
      /* تجاهل */
    }
    return "ar";
  }

  /* ==========================================================================
     12. ربط الأحداث والتشغيل
     ========================================================================== */
  function bindEvents() {
    els.form.addEventListener("submit", handleSubmit);

    els.langToggle.addEventListener("click", function () {
      applyLanguage(state.lang === "ar" ? "en" : "ar", true);
    });

    els.cvDropzone.addEventListener("click", function () {
      els.cvFileInput.click();
    });

    els.cvFileInput.addEventListener("change", function () {
      var file = els.cvFileInput.files && els.cvFileInput.files[0];
      handleCvFile(file);
    });

    ["dragenter", "dragover"].forEach(function (name) {
      els.cvDropzone.addEventListener(name, function (event) {
        event.preventDefault();
        els.cvDropzone.classList.add("is-dragover");
      });
    });

    ["dragleave", "dragend"].forEach(function (name) {
      els.cvDropzone.addEventListener(name, function () {
        els.cvDropzone.classList.remove("is-dragover");
      });
    });

    els.cvDropzone.addEventListener("drop", function (event) {
      event.preventDefault();
      els.cvDropzone.classList.remove("is-dragover");
      var files = event.dataTransfer && event.dataTransfer.files;
      if (files && files.length) handleCvFile(files[0]);
    });

    els.cvRemove.addEventListener("click", function () {
      resetCvFile(true);
    });

    els.jdInput.addEventListener("input", function () {
      clearError();
      markStale();
    });

    els.jdInput.addEventListener("keydown", function (event) {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        event.preventDefault();
        els.form.requestSubmit();
      }
    });

    els.jdSampleBtn.addEventListener("click", function () {
      els.jdInput.value = t("sampleJd");
      clearError();
      hideResults();
      els.jdInput.focus();
    });

    els.clearJdBtn.addEventListener("click", function () {
      els.jdInput.value = "";
      clearError();
      hideResults();
      els.jdInput.focus();
    });

    els.copyBtn.addEventListener("click", copyReport);

    els.editBtn.addEventListener("click", function () {
      els.cvDropzone.focus();
      els.cvDropzone.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "center",
      });
    });
  }

  function init() {
    cacheElements();
    if (!els.form || !els.cvDropzone) return;

    if (els.year) els.year.textContent = String(new Date().getFullYear());

    bindEvents();
    applyLanguage(readStoredLanguage(), false);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
