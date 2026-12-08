/* ==========================================================================
   أداة فحص جاهزية السيرة الذاتية لأنظمة ATS — تعمل 100% داخل المتصفح
   --------------------------------------------------------------------------
   - استخراج النص والبنية من ملفات .PDF (pdf.js) و .DOCX (mammoth.js + JSZip)
     محلياً دون رفع أي ملفات أو بيانات على أي سيرفر.
   - فحص سهولة القراءة الآلية (Parseability) وتنبيه واضح لملفات PDF الممسوحة ضوئياً.
   - نظام تقييم موزون من 100% عبر 5 محاور:
     1) الخبرات العملية (Work History — 30%)
     2) التعليم (Education — 20%)
     3) المهارات والكلمات المفتاحية (Skills & Keywords — 20%)
     4) الهيكل والتنسيق (Structure & Layout — 20%)
     5) بيانات التواصل (Contact Details — 10%)
   - دعم كامل للعربية (RTL) والإنجليزية (LTR) والأرقام، وتقسيم الملاحظات إلى 3 أولويات.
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
  var MIN_JD_LENGTH = 10;
  var MAX_FILE_SIZE = 15 * 1024 * 1024;
  var PDF_PAGE_LIMIT = 20;
  var PDF_WORKER_URL =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

  var AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
  var FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
  var CURRENT_YEAR = new Date().getFullYear();

  /* المحاور الخمسة الموزونة — المجموع = 100% */
  var AXIS_DEFS = [
    { id: "work", weight: 30 },
    { id: "education", weight: 20 },
    { id: "skills", weight: 20 },
    { id: "structure", weight: 20 },
    { id: "contact", weight: 10 },
  ];

  var ICONS = {
    work:
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><path d="M2 13h20"/></svg>',
    education:
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
    skills:
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/></svg>',
    structure:
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>',
    contact:
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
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

      heroBadge: "يعمل 100% داخل متصفحك • بدون رفع ملفات",
      heroTitle1: "أداة فحص جاهزية السيرة الذاتية",
      heroTitle2: "لأنظمة ATS",
      heroLead:
        "ارفع ملف سيرتك (.PDF أو .DOCX) لتحليل سهولة قراءتها آلياً وتقييمها عبر نظام موزون من ١٠٠٪ على ٥ محاور أساسية — مع دعم الوصف الوظيفي الاختياري وتوصيات مرتبة حسب الأولوية.",
      heroPoint1: "تقييم موزون من ١٠٠٪ عبر ٥ محاور قياسية",
      heroPoint2: "فحص سهولة القراءة الآلية وكشف ملفات PDF الممسوحة ضوئياً",
      heroPoint3: "دعم كامل للعربية والإنجليزية ومطابقة اختيارية للوصف الوظيفي",
      heroCardTitle: "المحاور الخمسة الموزونة (١٠٠٪)",
      heroCardNote: "لا تسجيل، ولا اشتراك، ولا يُرفع ملفك أو أي بيانات إلى أي سيرفر.",

      axisWorkHistory: "الخبرات العملية",
      axisEducation: "التعليم",
      axisSkills: "المهارات والكلمات المفتاحية",
      axisStructure: "الهيكل والتنسيق",
      axisContact: "بيانات التواصل",

      weightWorkHistory: "30%",
      weightEducation: "20%",
      weightSkills: "20%",
      weightStructure: "20%",
      weightContact: "10%",

      toolKicker: "أداة فحص السيرة الذاتية داخل المتصفح",
      toolTitle: "ارفع سيرتك واحصل على تقييم مفصّل حسب الأولوية",
      toolSubtitle:
        "يُقرأ ملف .PDF أو .DOCX داخل متصفحك مباشرة لتقييم سهولة القراءة الآلية، الخبرات، التعليم، المهارات، التنسيق، وبيانات التواصل. التقييم استرشادي ولا يضمن القبول الوظيفي.",

      cvLabel: "ملف السيرة الذاتية (.PDF أو .DOCX)",
      cvDropTitle: "اسحب ملف السيرة هنا أو اضغط للاختيار",
      cvDropHint: "ملف واحد فقط — الحد الأقصى 15 ميجابايت",
      cvFormats: "PDF (.pdf) أو Word (.docx)",
      cvRemoveAria: "إزالة ملف السيرة",
      cvExtracting: "جارٍ قراءة الملف وفحص البنية وسهولة القراءة الآلية…",
      cvFileReady: "{words} كلمة • {chars} حرف",
      cvExtractFail: "تعذر استخراج نص واضح قابل للقراءة",
      cvHint: "يعمل 100% داخل المتصفح دون رفع أي ملفات. الحد الأقصى 15 ميجابايت و30,000 حرف بعد الاستخراج.",
      counter: "{words} كلمة • {chars} حرف",

      jdLabel: "الوصف الوظيفي أو الكلمات المفتاحية",
      optional: "اختياري",
      jdSampleBtn: "تجربة وصف",
      clearJdBtn: "مسح",
      jdPlaceholder: "الصق الوصف الوظيفي أو الكلمات المفتاحية المستهدفة هنا لحساب نسبة التطابق...",
      jdHint: "عند إدخاله تُحسب نسبة التطابق وتظهر الكلمات الموجودة والناقصة؛ وعند تركه فارغاً يتم التقييم العام للتوافق مع ATS.",

      parseOkTitle: "الملف قابل للقراءة الآلية بوضوح",
      parseOkText: "تم استخراج النص بنجاح داخل المتصفح وفحص بنية الملف ({pages} صفحة).",
      parseOkDocxText: "تم استخراج النص وبنية مستند Word بنجاح داخل المتصفح.",
      parsePartialTitle: "تنبيه: قراءة آلية جزئية لملف PDF",
      parsePartialText: "تم رصد {missing} صفحة من أصل {total} بدون طبقة نص قابلة للاستخراج (قد تكون صوراً ممسوحة ضوئياً)، مما قد يؤدي لتجاهل جزء من بياناتك في أنظمة ATS.",
      parseScannedTitle: "تنبيه هام: ملف PDF يبدو صورة ممسوحة ضوئياً (Scanned)",
      parseScannedText: "لم نتمكن من استخراج نص واضح من هذا الملف (يحتوي غالباً على صور دون طبقة نصية). أنظمة ATS لا تستطيع قراءة الصور الممسوحة ضوئياً؛ يُنصح بحفظ السيرة من Word مباشرة بصيغة PDF نصي أو رفع ملف .DOCX.",

      formErrorNoFile: "ارفع ملف سيرتك (.PDF أو .DOCX) أولاً، ثم اضغط «فحص السيرة الذاتية الآن».",
      formErrorExtracting: "انتظر لحظة حتى يكتمل فحص الملف واستخراج النص، ثم أعد المحاولة.",
      formErrorScanned: "لا يمكن تقييم محتوى هذا الملف لأن ملف PDF عبارة عن صورة ممسوحة ضوئياً (Scanned) ولا يحتوي على نص قابل للاستخراج. ارفع نسخة نصية أو ملف .DOCX.",
      formErrorEmpty: "الملف لا يحتوي على نص قابل للقراءة. تأكد أنه ملف سيرة نصي سليم.",
      formErrorShort: "النص المستخرج قصير جداً ({words} كلمة). تأكد أنه ملف سيرة كامل (15 كلمة على الأقل).",
      formErrorLong: "النص المستخرج أطول من الحد المسموح (30,000 حرف).",

      fileErrType: "صيغة الملف غير مدعومة. ارفع ملف PDF (.pdf) أو Word (.docx) فقط.",
      fileErrSize: "حجم الملف أكبر من 15 ميجابايت. استخدم نسخة أصغر.",
      fileErrLib: "تعذر تحميل مكتبة قراءة الملفات في المتصفح. تحقق من الاتصال ثم أعد المحاولة.",
      fileErrRead: "تعذر قراءة الملف. جرّب ملفاً آخر أو احفظه بصيغة جديدة.",
      fileErrDocx: "تعذر قراءة ملف Word. تأكد أن الملف بصيغة .docx سليمة وغير محمي بكلمة مرور.",
      fileErrPdf: "تعذر قراءة ملف PDF. تأكد أن الملف سليم وغير تالف.",
      fileErrPassword: "ملف PDF محمي بكلمة مرور. أزل الحماية ثم ارفعه مرة أخرى.",

      scanBtn: "فحص السيرة الذاتية الآن",
      privacyNote: "ملفك يُحلَّل 100% داخل متصفحك ولا يُرفع لأي سيرفر.",

      resultsKicker: "نتيجة الفحص",
      resultsTitle: "تقرير جاهزية السيرة الذاتية",
      staleNote: "عدّلت الملف أو الوصف الوظيفي بعد الفحص — أعد الفحص لتحديث النتيجة.",

      scoreBadgeStrong: "جاهزة بدرجة ممتازة",
      scoreBadgeMid: "جيدة — تحتاج تحسينات محددة",
      scoreBadgeLow: "تحتاج تعديلات جوهرية",
      scoreCaptionStrong: "أساس قوي ومتوافق مع أنظمة ATS. راجع اللمسات الإضافية إن وُجدت قبل التقديم.",
      scoreCaptionMid: "البنية الأساسية مقبولة، لكن معالجة ملاحظات الأولوية القصوى والتحسينات المهمة سترفع فرصك بشكل ملموس.",
      scoreCaptionLow: "توجد نقاط جوهرية قد تعيق قراءة سيرتك أو ترتيبها في أنظمة الفرز. ابدأ بمجموعة «أولوية قصوى».",
      scoreAria: "الدرجة الكلية {score} من 100",

      parsePillOk: "قابل للقراءة الآلية",
      parsePillWarn: "قراءة جزئية ({pages}/{total} صفحة)",

      statWords: "عدد الكلمات",
      statParseability: "القراءة الآلية",
      statParseReady: "نص واضح",
      statParsePartial: "جزئية",
      statMetrics: "إنجازات رقمية",
      statJdMatch: "تطابق الوصف الوظيفي",
      statAxesDone: "محاور قوية",

      axesSectionTitle: "تفاصيل التقييم عبر المحاور الخمسة (١٠٠٪)",
      axesSectionLead: "كل محور يوضّح وزنه في الدرجة النهائية (30%، 20%، 20%، 20%، 10%) والمؤشرات الفعلية المرصودة في الملف.",

      axisWeightBadge: "الوزن {weight}%",
      axisStatusDone: "ممتاز",
      axisStatusGood: "جيد",
      axisStatusImprove: "يحتاج تحسين",
      axisScoreValue: "{score} / 100",

      jdPanelKicker: "تحليل التطابق مع الوظيفة المستهدفة",
      jdPanelTitle: "تطابق السيرة مع الوصف الوظيفي",
      jdMatchSummary: "تطابقت {matched} من أصل {total} كلمة مفتاحية مستهدفة ({percent}%).",
      jdMatchTitle: "الكلمات المفتاحية الموجودة ({count})",
      jdMissingTitle: "الكلمات المفتاحية الناقصة ({count})",
      jdNoneMissing: "ممتاز — لم يتم رصد كلمات مفتاحية أساسية ناقصة من الوصف المدخل.",

      prioritySectionTitle: "خطة التحسين حسب الأولوية",
      prioritySectionLead: "توزيع الملاحظات إلى 3 مجموعات واضحة لتبدأ بالإصلاحات الأكثر تأثيراً على أنظمة ATS.",
      priorityCriticalTitle: "أولوية قصوى",
      priorityCriticalSub: "Fix These First",
      priorityImportantTitle: "تحسينات مهمة",
      priorityImportantSub: "Worth Improving",
      priorityNiceTitle: "لمسات إضافية",
      priorityNiceSub: "Nice to Have",
      priorityEmptyCritical: "لا توجد مشكلات حرجة في هذه المجموعة — أساس سيرتك سليم.",
      priorityEmptyImportant: "لا توجد تحسينات متوسطة معلّقة — أداء قوي في المتطلبات الأساسية.",
      priorityEmptyNice: "لا توجد ملاحظات إضافية — السيرة مصقولة بشكل ممتاز.",

      disclaimerTitle: "تنبيه استرشادي",
      disclaimerText:
        "هذا التقييم تقديري مبني على التحليل الآلي للنص وبنية الملف داخل المتصفح، ولا يضمن القبول أو التوظيف. تختلف أنظمة ATS ومعايير مسؤولي التوظيف من جهة لأخرى، لذا يُنصح دائماً بالمراجعة البشرية الدقيقة.",

      requestService: "طلب تعديل وصياغة السيرة الذاتية عبر واتساب",
      copyReport: "نسخ التقرير",
      editResume: "تغيير الملف",
      requestNote: "زر الطلب يفتح واتساب برسالة جاهزة تتضمن الدرجة الكلية وأبرز الملاحظات ذات الأولوية.",
      toastCopied: "تم نسخ التقرير بنجاح.",
      toastCopyFail: "تعذر النسخ. جرّب تحديد النص ونسخه يدوياً.",

      howKicker: "كيف تعمل الأداة؟",
      howTitle: "ثلاث خطوات وتقرير مرتب بالأولوية",
      howLead: "لا حاجة لتسجيل أو رفع الملفات؛ استخراج النص وفحص التنسيق بالكامل يتم داخل متصفحك.",
      how1Title: "ارفع ملف السيرة",
      how1Text: "اختر ملف PDF (.pdf) أو Word (.docx) — يُفحص النص والهيكل وسهولة القراءة الآلية تلقائياً.",
      how2Title: "أضف الوصف الوظيفي (اختياري)",
      how2Text: "أضف الوصف أو الكلمات المفتاحية لحساب نسبة التطابق ومعرفة الكلمات الموجودة والناقصة.",
      how3Title: "نفّذ التحسينات بالترتيب",
      how3Text: "ابدأ بملاحظات الأولوية القصوى، أو اطلب تعديل وصياغة السيرة احترافياً عبر واتساب.",

      noteTitle: "التقييم استرشادي ولا يغني عن المراجعة البشرية",
      noteText:
        "أنظمة ATS تختلف في طريقة القراءة، والنتيجة التقديرية لا تضمن القبول أو التوظيف. راجع سيرتك يدوياً واحرص على صدق كل معلومة، ولا تضف مهارات لا تتقنها.",

      footerAbout: "أدوات مجانية تعمل داخل المتصفح لمساعدة الباحثين والمهنيين على تقديم ملفات وسير ذاتية أنظف.",
      footerLinksTitle: "روابط سريعة",
      footerLinkHome: "الموقع الرئيسي",
      footerLinkCv: "نموذج بيانات السيرة الذاتية",
      footerLinkChecker: "فحص ملفات Word وPDF",
      footerContactTitle: "تواصل مباشر",
      footerContactText: "عندك سؤال عن النتيجة أو محتاج تعديل وصياغة احترافية؟",
      footerWa: "تواصل عبر واتساب",
      footerRights: "جميع الحقوق محفوظة.",

      /* رسائل تحليل المحاور الخمسة */
      workSectionOk: "تم رصد قسم الخبرات العملية بوضوح ({roles} وظائف/أدوار بتاريخ).",
      workSectionNoHead: "لم يُرصد عنوان واضح لقسم «الخبرات العملية» (Work Experience).",
      workTitlesMissing: "المسميات الوظيفية أو تواريخ البدء والانتهاء غير واضحة في الخبرات العملية.",
      workSingleRole: "تم رصد دور وظيفي واحد بتاريخ؛ يُنصح بإدراج التدريبات أو المشاريع العملية إن كنت حديث التخرج.",
      workOrderOk: "الخبرات مرتبة زمنياً بشكل عكسي سليم (من الأحدث إلى الأقدم).",
      workOrderReverse: "الترتيب الزمني للخبرات غير عكسي: ظهر التاريخ {older} قبل {newer}. رتّب الخبرات من الأحدث إلى الأقدم.",
      workDatesMissing: "أضف تواريخ واضحة (الشهر والسنة) لكل مسمى وظيفي داخل الخبرات.",
      workVerbsOk: "استخدام قوي لأفعال الإنجاز ({count} فعلاً قوياً).",
      workVerbsLow: "الأفعال القوية محدودة ({count}) — ابدأ نقاط الخبرة بأفعال مثل: قدت، طورت، أنشأت، حسّنت.",
      workVerbsNone: "لم تُرصد أفعال إنجاز قوية في الخبرات — تجنب السرد الوصفي واستخدم أفعالاً قيادية وتنفيذية.",
      workMetricsOk: "إنجازات مقاسة بالأرقام والنسب ({count} مؤشراً رقمياً، منها {percents} نسبة مئوية).",
      workMetricsNoPct: "تم رصد {count} رقماً في الخبرات لكن دون نسب مئوية — أضف نسب نمو أو توفير (مثل: زيادة 25%).",
      workMetricsLow: "الأرقام القابلة للقياس قليلة ({count}) — ادعم كل وظيفة برقم أو نسبة مئوية توضح الأثر.",
      workMetricsNone: "لا توجد أرقام أو نسب مئوية في الخبرات — أضف إنجازات قابلة للقياس (نسب، مبالغ، أحجام فرق، مدد).",

      eduSectionOk: "قسم التعليم واضح ويتضمن الدرجة والتخصص/المؤسسة والتاريخ.",
      eduSectionMissing: "لم يُرصد عنوان واضح لقسم «التعليم» (Education).",
      eduDegreeMissing: "الدرجة العلمية غير واضحة (مثل: بكالوريوس، ماجستير، دبلومة، Bachelor/Master).",
      eduInstMissing: "اسم الجامعة أو المؤسسة التعليمية غير واضح داخل قسم التعليم.",
      eduMajorMissing: "التخصص الأكاديمي غير مذكور بوضوح بجانب الدرجة العلمية.",
      eduDateMissing: "تاريخ التخرج أو سنوات الدراسة غير مذكور في قسم التعليم.",

      skillsOkGeneral: "المهارات واضحة ومنظمة ({count} مهارة) دون حشو مكرر.",
      skillsOkJd: "المهارات منظمة وملائمة للوصف الوظيفي بنسبة {percent}% دون حشو مكرر.",
      skillsSectionMissing: "لم يُرصد قسم واضح للمهارات (Skills) بعناصر مفصولة ومنظمة.",
      skillsFew: "عدد المهارات المرصودة قليل ({count}) — أضف مهاراتك التقنية والمهنية الفعلية بشكل منظم.",
      skillsStuffing: "تم رصد تكرار مبالغ فيه لبعض الكلمات ({words}) مما قد يُفسَّر كحشو كلمات مفتاحية (Keyword Stuffing).",
      skillsJdLow: "تطابق الكلمات المفتاحية مع الوصف الوظيفي منخفض ({percent}%) — أدرج المهارات الناقصة التي تتقنها فعلاً.",
      skillsJdMid: "تطابق متوسط مع الوصف الوظيفي ({percent}%) — تعزيز الكلمات الناقصة سيرفع الترتيب في الفرز.",
      skillsJdHigh: "تطابق جيد جداً مع الوصف الوظيفي ({percent}%).",

      structCleanOk: "الهيكل والتنسيق سليمان وقابلان للقراءة الآلية — لم تُرصد جداول أو أعمدة متعددة أو مربعات نص أو تباين شاذ في الخطوط أو فراغات غير منتظمة.",
      structPartialScan: "بعض صفحات PDF ({count} من {total}) خالية من طبقة النص وقد تكون صوراً غير مقروءة آلياً.",
      structTablesDocx: "تم رصد {count} جدول داخل مستند Word — الجداول قد تعيق قراءة أنظمة ATS أو تربك ترتيب النص.",
      structTablesPdf: "تم رصد خطوط/بنية جداول داخل ملف PDF — يُفضّل استبدال الجداول بقوائم ونصوص خطية بسيطة.",
      structColumnsDocx: "تم رصد تنسيق متعدد الأعمدة في مستند Word — العمود الواحد يضمن قراءة آلية أدق.",
      structColumnsPdf: "تم رصد تخطيط متعدد الأعمدة في نحو {rows} سطراً بالملف — الأعمدة المتجاورة قد تخلط ترتيب القراءة في بعض أنظمة ATS.",
      structTextboxesDocx: "تم رصد {count} مربع نص (Text Box) في مستند Word — كثير من أنظمة ATS تتجاهل النصوص داخل مربعات النص.",
      structHeaderFooterDocx: "تم رصد بيانات مهمة ({details}) داخل الرأس أو التذييل (Header/Footer) في Word؛ أنظمة ATS غالباً ما تتجاوز الرأس والتذييل.",
      structHeaderFooterPdf: "تم رصد بيانات تواصل أو نص متكرر في هامش الرأس/التذييل بملف PDF؛ يُفضّل وضع بيانات التواصل في أعلى متن الصفحة مباشرة.",
      structSpacingDocx: "تم رصد فواصل أو أسطر فارغة غير منتظمة ({count} فقرة فارغة / تباين في تباعد الفقرات) — وحّد تباعد الفقرات دون ضغط Enter المتكرر.",
      structSpacingPdf: "تم رصد فواصل عمودية غير منتظمة بين الفقرات أو الأسطر — وحّد المسافات والتباعد الرأسي بين العناصر.",
      structDoubleSpaces: "تم رصد {count} موضع لمسافات مزدوجة أو علامات Tab متكررة — استخدم مسافات موحدة.",
      structFontVariance: "تم رصد اختلاف مبالغ فيه في أحجام خط النص الأساسي ({sizes}) يتجاوز الفروق الطبيعية بين العناوين والنص.",
      structDecorative: "تم رصد رموز زخرفية أو إيموجي ({count}) — استبدلها برموز قياسية بسيطة مثل (-) أو (•).",

      contactOk: "بيانات التواصل مكتملة وواضحة (الاسم، الهاتف، البريد المهني، والرابط المهني).",
      contactNameMissing: "لم يُرصد الاسم الكامل بوضوح في أعلى السيرة الذاتية.",
      contactPhoneMissing: "رقم الهاتف غير موجود أو غير واضح — أضف رقماً بصيغة واضحة (مثل +20 100 000 0000).",
      contactEmailMissing: "البريد الإلكتروني المهني غير موجود في السيرة.",
      contactEmailInformal: "البريد الإلكتروني موجود لكنه يبدو غير مهني نسبياً — يُفضّل استخدام بريد بصيغة الاسم (name@domain.com).",
      contactLinkMissing: "لا يوجد رابط مهني واضح (LinkedIn أو GitHub أو معرض أعمال).",
      contactLinkPartial: "ذُكرت كلمة LinkedIn دون الرابط الكامل — أضف الرابط كاملاً (linkedin.com/in/username).",
      contactInHeaderWarning: "بعض بيانات التواصل موجودة في الرأس/التذييل فقط وليست في متن الصفحة الأول.",

      reportTitle: "تقرير فحص جاهزية السيرة الذاتية (ATS) — Mr/ Karim Osama",
      reportScore: "الدرجة الكلية: {score}% — {verdict}",
      reportJdLine: "تطابق الوصف الوظيفي: {percent}% ({matched}/{total})",
      reportMissing: "كلمات مفتاحية ناقصة: {list}",
      reportDisclaimer: "تنبيه: التقييم تقديري مبني على التحليل الآلي للنص وبنية الملف داخل المتصفح، ولا يضمن القبول أو التوظيف.",

      waGreeting: "السلام عليكم أ/ كريم، فحصت سيرتي الذاتية عبر أداة ATS وظهرت النتيجة {score}% ({verdict}).",
      waJdInfo: "نسبة التطابق مع الوصف الوظيفي: {percent}%.",
      waFindingsTitle: "أبرز الملاحظات التي ظهرت في الفحص:",
      waRequest: "أرغب في طلب خدمة تعديل وصياغة السيرة الذاتية لتكون متوافقة مع أنظمة ATS.",

      sampleJd: [
        "نبحث عن أخصائي تسويق رقمي للانضمام إلى فريقنا في القاهرة.",
        "المسؤوليات: إدارة حملات Google Ads وMeta Ads، تحسين محركات البحث SEO، تحليل بيانات الحملات عبر Google Analytics، إعداد تقارير أداء أسبوعية، إدارة الميزانيات الإعلانية، والتعاون مع فريق المحتوى.",
        "المتطلبات: خبرة 3 سنوات على الأقل، إجادة Excel، تحليل البيانات، مهارات تواصل قوية، إدارة المشروعات، إلمام بـ CRM وEmail Marketing.",
      ].join("\n"),
    },

    en: {
      pageTitle: "ATS Resume Readiness Checker | Mr/ Karim Osama",
      backHome: "Back to site",
      waShort: "WhatsApp",
      switchLabel: "العربية",
      switchAria: "العربية — Switch to Arabic",

      heroBadge: "100% Client-Side in Your Browser • Zero Uploads",
      heroTitle1: "ATS Resume Readiness",
      heroTitle2: "Checker",
      heroLead:
        "Upload your .PDF or .DOCX resume to check machine parseability and score it on a 100% weighted 5-axis system — with optional job description matching and prioritized recommendations.",
      heroPoint1: "100% weighted evaluation across 5 core axes",
      heroPoint2: "Parseability check & scanned image PDF detection",
      heroPoint3: "Full Arabic (RTL) & English (LTR) support with optional JD match",
      heroCardTitle: "The 5 Weighted Axes (100%)",
      heroCardNote: "No sign-up, no tracking of your resume, and your file never leaves your browser.",

      axisWorkHistory: "Work History",
      axisEducation: "Education",
      axisSkills: "Skills & Keywords",
      axisStructure: "Structure & Layout",
      axisContact: "Contact Details",

      weightWorkHistory: "30%",
      weightEducation: "20%",
      weightSkills: "20%",
      weightStructure: "20%",
      weightContact: "10%",

      toolKicker: "In-Browser ATS Resume Checker",
      toolTitle: "Upload your resume for a prioritized ATS report",
      toolSubtitle:
        "Your .PDF or .DOCX file is parsed locally in your browser to assess parseability, work history, education, skills, layout structure, and contact details. Scores are indicative only and do not guarantee hiring.",

      cvLabel: "Resume file (.PDF or .DOCX)",
      cvDropTitle: "Drag your resume here or click to choose",
      cvDropHint: "One file only — maximum 15 MB",
      cvFormats: "PDF (.pdf) or Word (.docx)",
      cvRemoveAria: "Remove resume file",
      cvExtracting: "Reading file and checking layout parseability…",
      cvFileReady: "{words} words • {chars} characters",
      cvExtractFail: "Could not extract clear readable text",
      cvHint: "Runs 100% locally in your browser with zero uploads. Max 15 MB and 30,000 extracted chars.",
      counter: "{words} words • {chars} characters",

      jdLabel: "Job description or target keywords",
      optional: "Optional",
      jdSampleBtn: "Try a sample",
      clearJdBtn: "Clear",
      jdPlaceholder: "Paste a job description or target keywords here to compute match %...",
      jdHint: "When provided, shows match % plus matched & missing keywords; when empty, runs a general ATS compatibility check.",

      parseOkTitle: "File is clearly machine-parseable",
      parseOkText: "Text and structure extracted locally in your browser ({pages} page(s)).",
      parseOkDocxText: "Text and Word XML structure extracted locally in your browser.",
      parsePartialTitle: "Warning: Partial PDF parseability",
      parsePartialText: "{missing} out of {total} page(s) lack a selectable text layer (likely scanned images), so ATS parsers may skip parts of your resume.",
      parseScannedTitle: "Important Alert: This PDF appears to be a scanned image",
      parseScannedText: "No clear extractable text was found (it looks like a scanned image PDF without a text layer). ATS systems cannot read scanned images; export a text-based PDF directly from Word or upload a .DOCX file.",

      formErrorNoFile: "Upload your resume (.PDF or .DOCX) first, then click “Check my resume now”.",
      formErrorExtracting: "Please wait a moment until file parsing finishes.",
      formErrorScanned: "Cannot score resume content because this PDF is a scanned image with no extractable text. Please upload a text-based PDF or .DOCX file.",
      formErrorEmpty: "The file contains no readable text. Make sure it is a valid text-based resume.",
      formErrorShort: "Extracted text is too short ({words} words). Make sure it is a complete resume (at least 15 words).",
      formErrorLong: "Extracted text exceeds the 30,000-character limit.",

      fileErrType: "Unsupported file format. Please upload a .pdf or .docx file only.",
      fileErrSize: "File exceeds 15 MB. Please upload a smaller file.",
      fileErrLib: "Could not load the browser file-reading library. Check your connection and retry.",
      fileErrRead: "Could not read the file. Try saving a fresh copy and uploading again.",
      fileErrDocx: "Could not read the Word file. Ensure it is a valid, non-password-protected .docx.",
      fileErrPdf: "Could not read the PDF file. Ensure it is valid and not corrupted.",
      fileErrPassword: "This PDF is password-protected. Remove the password and upload again.",

      scanBtn: "Check my resume now",
      privacyNote: "Your file is analyzed 100% inside your browser and never sent to any server.",

      resultsKicker: "Check Result",
      resultsTitle: "ATS Resume Readiness Report",
      staleNote: "You changed the file or job description after scanning — run the check again to refresh.",

      scoreBadgeStrong: "Well Prepared",
      scoreBadgeMid: "Good — Needs Targeted Fixes",
      scoreBadgeLow: "Needs Major Improvements",
      scoreCaptionStrong: "Strong ATS foundation. Review any minor polish items below before submitting.",
      scoreCaptionMid: "Solid baseline, but fixing the high-priority and important items will significantly improve ATS parsing and ranking.",
      scoreCaptionLow: "Several critical gaps may hinder ATS parsing or screening. Start with the “Fix These First” group.",
      scoreAria: "Overall score {score} out of 100",

      parsePillOk: "Machine-Parseable",
      parsePillWarn: "Partial Parseability ({pages}/{total} pages)",

      statWords: "Word count",
      statParseability: "Parseability",
      statParseReady: "Clear text",
      statParsePartial: "Partial",
      statMetrics: "Quantified metrics",
      statJdMatch: "JD keyword match",
      statAxesDone: "Strong axes",

      axesSectionTitle: "Breakdown Across the 5 Weighted Axes (100%)",
      axesSectionLead: "Each card shows its exact weight (30%, 20%, 20%, 20%, 10%) and specific signals detected in your file.",

      axisWeightBadge: "Weight {weight}%",
      axisStatusDone: "Strong",
      axisStatusGood: "Good",
      axisStatusImprove: "Needs Work",
      axisScoreValue: "{score} / 100",

      jdPanelKicker: "Target Role Alignment",
      jdPanelTitle: "Job Description Keyword Match",
      jdMatchSummary: "Matched {matched} of {total} target keywords ({percent}%).",
      jdMatchTitle: "Matched Keywords ({count})",
      jdMissingTitle: "Missing Keywords ({count})",
      jdNoneMissing: "Great — no major target keywords appear to be missing.",

      prioritySectionTitle: "Prioritized Improvement Plan",
      prioritySectionLead: "Findings are grouped into 3 clear tiers so you tackle the highest-impact fixes first.",
      priorityCriticalTitle: "Fix These First",
      priorityCriticalSub: "High Priority",
      priorityImportantTitle: "Worth Improving",
      priorityImportantSub: "Medium Priority",
      priorityNiceTitle: "Nice to Have",
      priorityNiceSub: "Extra Polish",
      priorityEmptyCritical: "No critical blockers detected — your core ATS structure is sound.",
      priorityEmptyImportant: "No medium-priority issues pending — solid execution on core expectations.",
      priorityEmptyNice: "No extra polish notes — your resume looks well-refined.",

      disclaimerTitle: "Indicative Assessment Notice",
      disclaimerText:
        "This score is an indicative estimate based on automated client-side text and structure analysis. It does not guarantee interviews or hiring, as ATS platforms and recruiter criteria vary.",

      requestService: "Request Resume Rewrite & Formatting via WhatsApp",
      copyReport: "Copy report",
      editResume: "Change file",
      requestNote: "Opens WhatsApp with a pre-filled message containing your score and top priority findings.",
      toastCopied: "Report copied successfully.",
      toastCopyFail: "Copy failed. Please copy manually.",

      howKicker: "How it works",
      howTitle: "Three steps to a prioritized report",
      howLead: "No sign-up or server uploads; text extraction and layout checks happen completely in your browser.",
      how1Title: "Upload your resume",
      how1Text: "Choose a .PDF or .DOCX file — text, layout structure, and parseability are inspected locally.",
      how2Title: "Add a job description (optional)",
      how2Text: "Paste a job description or keywords to measure match % and see matched vs. missing terms.",
      how3Title: "Fix by priority",
      how3Text: "Tackle “Fix These First” items, or request a professional ATS rewrite via WhatsApp.",

      noteTitle: "Automated checks complement human review",
      noteText:
        "ATS parsers differ across companies, and an indicative score cannot guarantee employment. Review your resume manually and only list genuine skills and metrics.",

      footerAbout: "Free in-browser tools helping researchers and professionals deliver cleaner documents and resumes.",
      footerLinksTitle: "Quick links",
      footerLinkHome: "Main site",
      footerLinkCv: "CV details form",
      footerLinkChecker: "Word & PDF file checker",
      footerContactTitle: "Direct contact",
      footerContactText: "Questions about your score or need a professional ATS rewrite?",
      footerWa: "Contact on WhatsApp",
      footerRights: "All rights reserved.",

      workSectionOk: "Work History section clearly detected ({roles} dated role(s)).",
      workSectionNoHead: "No clear “Work History / Experience” section heading was detected.",
      workTitlesMissing: "Clear job titles or start/end dates could not be verified inside Work History.",
      workSingleRole: "Only 1 dated role detected; include internships or relevant projects if early-career.",
      workOrderOk: "Work history appears in proper reverse chronological order (newest first).",
      workOrderReverse: "Work history is not in reverse chronological order: {older} appeared before {newer}. List newest roles first.",
      workDatesMissing: "Add clear start and end dates (month/year) for each role.",
      workVerbsOk: "Strong action verbs used effectively ({count} detected).",
      workVerbsLow: "Few strong action verbs ({count}) — start bullets with impact verbs like Led, Built, Reduced, Delivered.",
      workVerbsNone: "No strong action verbs detected in Work History — replace passive phrasing with achievement verbs.",
      workMetricsOk: "Quantifiable achievements detected ({count} metrics, including {percents} percentage(s)).",
      workMetricsNoPct: "Found {count} number(s) in Work History, but no percentages — add % growth, savings, or efficiency gains.",
      workMetricsLow: "Few quantifiable metrics ({count}) — support each role with concrete numbers or percentages.",
      workMetricsNone: "No quantifiable numbers or percentages found in Work History — add measurable results (%, revenue, team size, time saved).",

      eduSectionOk: "Education section is clear with degree, institution/field, and dates.",
      eduSectionMissing: "No clear “Education” section heading was detected.",
      eduDegreeMissing: "Academic degree is unclear (e.g., Bachelor, Master, PhD, Diploma).",
      eduInstMissing: "University or educational institution name is unclear in Education.",
      eduMajorMissing: "Field of study / major is not clearly stated alongside the degree.",
      eduDateMissing: "Graduation year or study dates are missing in the Education section.",

      skillsOkGeneral: "Skills are clear and structured ({count} items) with no keyword stuffing.",
      skillsOkJd: "Skills are structured and align {percent}% with the job description without keyword stuffing.",
      skillsSectionMissing: "No clear “Skills” section with structured items was detected.",
      skillsFew: "Few distinct skills detected ({count}) — list relevant technical and professional tools/competencies clearly.",
      skillsStuffing: "Excessive repetition of certain terms ({words}) detected, which may look like keyword stuffing.",
      skillsJdLow: "Low keyword match with the job description ({percent}%) — incorporate missing relevant skills you genuinely possess.",
      skillsJdMid: "Moderate keyword match ({percent}%) — adding relevant missing keywords will improve alignment.",
      skillsJdHigh: "Strong keyword alignment with the job description ({percent}%).",

      structCleanOk: "Structure and layout are clean and machine-parseable — no tables, multi-columns, text boxes, abnormal body font variance, or irregular spacing were detected.",
      structPartialScan: "{count} of {total} PDF page(s) have no selectable text layer and appear image-based.",
      structTablesDocx: "Detected {count} table(s) in the Word document — tables can scramble reading order in some ATS parsers.",
      structTablesPdf: "Detected table grid lines/pipes in the PDF — consider replacing tables with clean linear text and bullets.",
      structColumnsDocx: "Detected multi-column layout in the Word document — a single-column layout parses more reliably.",
      structColumnsPdf: "Detected multi-column layout across ~{rows} lines in the PDF — side-by-side columns can scramble ATS reading order.",
      structTextboxesDocx: "Detected {count} text box(es) in the Word document — many ATS parsers ignore content inside text boxes.",
      structHeaderFooterDocx: "Important details ({details}) were placed inside Word Header/Footer — ATS often skips headers and footers.",
      structHeaderFooterPdf: "Contact info or repeated text detected in extreme top/bottom PDF margins — place contact details directly in the main top body.",
      structSpacingDocx: "Irregular spacing or repeated blank paragraphs detected ({count} empty paragraphs / inconsistent paragraph spacing).",
      structSpacingPdf: "Irregular vertical gaps or uneven line/paragraph spacing detected in the PDF.",
      structDoubleSpaces: "Detected {count} instances of repeated double spaces or tab characters — use consistent single spacing.",
      structFontVariance: "Excessive body font-size variance detected ({sizes}), exceeding normal heading-to-body differences.",
      structDecorative: "Detected {count} decorative symbols or emojis — replace them with standard bullets (- or •).",

      contactOk: "Contact details are complete and clear (name, phone, professional email, and professional link).",
      contactNameMissing: "Full name was not clearly detected at the top of the resume.",
      contactPhoneMissing: "Phone number is missing or unclear — add an international format (e.g., +20 100 000 0000).",
      contactEmailMissing: "A professional email address is missing.",
      contactEmailInformal: "Email address looks somewhat informal — prefer a clean name-based handle (name@domain.com).",
      contactLinkMissing: "No clear professional link found (LinkedIn, GitHub, or portfolio URL).",
      contactLinkPartial: "LinkedIn is mentioned without a full URL — include the full link (linkedin.com/in/username).",
      contactInHeaderWarning: "Some contact details appear only in the header/footer rather than the main body.",

      reportTitle: "ATS Resume Readiness Report — Mr/ Karim Osama",
      reportScore: "Overall score: {score}% — {verdict}",
      reportJdLine: "Job description match: {percent}% ({matched}/{total})",
      reportMissing: "Missing keywords: {list}",
      reportDisclaimer: "Note: Indicative automated text/structure estimate only; does not guarantee hiring or interviews.",

      waGreeting: "Hello Mr. Karim, I checked my resume with your ATS checker and scored {score}% ({verdict}).",
      waJdInfo: "Job description keyword match: {percent}%.",
      waFindingsTitle: "Top findings from the check:",
      waRequest: "I would like to request a professional ATS resume rewrite and formatting.",

      sampleJd: [
        "We are seeking a Digital Marketing Specialist to join our Cairo team.",
        "Responsibilities: manage Google Ads and Meta Ads campaigns, optimize SEO, analyze campaign data with Google Analytics, build weekly performance reports, manage ad budgets, and collaborate with content teams.",
        "Requirements: 3+ years of experience, strong Excel and data analysis skills, communication, project management, CRM and Email Marketing familiarity.",
      ].join("\n"),
    },
  };

  /* ==========================================================================
     3. قوائم الكلمات وأفعال الإنجاز والدرجات والمسميات
     ========================================================================== */
  var AR_STOPWORDS =
    "من في على الى عن مع هذا هذه ذلك تلك التى التي الذي ان أن إن او ثم قد كل بين خلال بعد قبل عند لديه لها له به بها يتم تكون يكون هو هي هم نحن انت أنت يجب يمكن غير حتى اذا إذا الا إلا لكن وقد ما لا لم لن اي أي كذلك ايضا أيضا حيث ضمن نحو حول دون ضد منذ عبر وفق بناء وذلك ومن وفي وعلى الي عليه عليها اليه إليها فيه فيها منها منه نفسه نفسها اكثر أكثر اقل أقل جدا جدًا خلالها لهم لنا لكم المسؤوليات مسؤوليات المتطلبات متطلبات المؤهلات مؤهلات الوظيفة وظيفه للانضمام انضمام فريقنا فريق شركتنا الشركة شركه نبحث نرغب الرجاء يرجى مطلوب مطلوبه يفضل مفضل خبره سنوات سنه اعوام عام إجاده اجاده إلمام معرفه قدره استخدام عملنا لدينا وظائف مؤهل مهام المهام جيده قويه ممتاز ممتازه";
  var EN_STOPWORDS =
    "the a an and or of to in for on with at by from as is are be been being this that these those it its will would can could should must may might have has had do does did not no we you they he she i our your their his her them us me my who whom which what when where why how all any each few more most other some such only own same so than too very just also into over under about after before between during without within across per etc plus new work working role job company team looking seeking candidate candidates applicant applicants position opportunity join responsibilities requirements qualifications preferred excellent strong good ability skills years year experience familiarity familiar proficient proficiency knowledge degree related field benefits salary apply application using";

  var AR_VERBS = [
    "قدت", "قاد", "قياده", "ادرت", "ادار", "اداره", "طورت", "طور", "تطوير",
    "حسنت", "حسن", "تحسين", "خفضت", "خفض", "تخفيض", "تقليص", "قللت", "قلل",
    "زدت", "زاد", "زياده", "رفعت", "رفع", "اطلقت", "اطلق", "اطلاق",
    "نفذت", "نفذ", "تنفيذ", "صممت", "صمم", "تصميم", "اعددت", "اعد", "اعداد",
    "حققت", "حقق", "تحقيق", "انشات", "انشا", "انشاء", "اسست", "اسس", "تاسيس",
    "دربت", "درب", "تدريب", "نسقت", "نسق", "تنسيق", "راجعت", "راجع", "مراجعه",
    "انجزت", "انجز", "انجاز", "خططت", "خطط", "تخطيط", "بنيت", "بني", "بناء",
    "عززت", "عزز", "تعزيز", "حدثت", "حدث", "تحديث", "اختبرت", "اختبر",
    "حللت", "حلل", "تحليل", "درست", "درس", "نظمت", "نظم", "تنظيم",
    "ساهمت", "ساهم", "اشرفت", "اشرف", "اشراف", "وضعت", "وضع", "قدمت", "قدم",
    "ابتكرت", "ابتكر", "فاوضت", "فاوض", "توليت", "تولى", "ضاعفت", "ضاعف",
  ];

  var EN_VERBS = [
    "led", "managed", "developed", "increased", "reduced", "improved", "created",
    "designed", "built", "launched", "delivered", "achieved", "implemented",
    "coordinated", "trained", "analyzed", "analysed", "optimised", "optimized",
    "streamlined", "negotiated", "supervised", "mentored", "automated", "generated",
    "boosted", "established", "executed", "planned", "organized", "organised",
    "produced", "solved", "presented", "grew", "cut", "drove", "spearheaded",
    "architected", "accelerated", "transformed", "directed", "oversaw", "authored",
    "published", "initiated", "revamped", "consolidated", "exceeded", "pioneered",
  ];

  var TITLE_HINTS_RE =
    /(manager|director|lead|head|engineer|developer|programmer|analyst|specialist|coordinator|officer|consultant|architect|designer|accountant|auditor|supervisor|executive|administrator|assistant|intern|trainee|researcher|lecturer|professor|teacher|doctor|physician|pharmacist|nurse|marketer|representative|strategist|مدير|رئيس|قائد|مهندس|مطور|مبرمج|محلل|اخصائي|منسق|مسؤول|مسئول|مستشار|استشاري|مصمم|محاسب|مراجع|مشرف|تنفيذي|اداري|مساعد|متدرب|باحث|محاضر|استاذ|معلم|مدرس|طبيب|صيدلي|ممرض|مسوق|مندوب)/i;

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
    fileMeta: null,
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
    els.parseBanner = document.getElementById("parseBanner");
    els.parseBannerTitle = document.getElementById("parseBannerTitle");
    els.parseBannerText = document.getElementById("parseBannerText");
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
    els.parsePill = document.getElementById("parsePill");
    els.scoreCaption = document.getElementById("scoreCaption");
    els.scoreBar = document.getElementById("scoreBar");
    els.statsGrid = document.getElementById("statsGrid");
    els.axesGrid = document.getElementById("axesGrid");
    els.jdPanel = document.getElementById("jdPanel");
    els.jdPercentBadge = document.getElementById("jdPercentBadge");
    els.jdBar = document.getElementById("jdBar");
    els.jdSummaryText = document.getElementById("jdSummaryText");
    els.jdKeywordsContainer = document.getElementById("jdKeywordsContainer");
    els.priorityGrid = document.getElementById("priorityGrid");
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
     5. أدوات مساعدة وتطبيع النصوص والأرقام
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

  function fmtNum(value) {
    var digits = String(value);
    if (state.lang !== "ar") return digits;
    return digits.replace(/[0-9]/g, function (digit) {
      return AR_DIGITS.charAt(Number(digit));
    });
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

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function countWords(text) {
    var matches = String(text).trim().match(/\S+/g);
    return matches ? matches.length : 0;
  }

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

  function hasPdfSignature(buffer) {
    var bytes = new Uint8Array(buffer, 0, Math.min(5, buffer.byteLength));
    return (
      bytes.length >= 5 &&
      bytes[0] === 0x25 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x44 &&
      bytes[3] === 0x46 &&
      bytes[4] === 0x2d
    );
  }

  function hasZipSignature(buffer) {
    var bytes = new Uint8Array(buffer, 0, Math.min(4, buffer.byteLength));
    return bytes.length >= 2 && bytes[0] === 0x50 && bytes[1] === 0x4b;
  }

  function trackUmami(eventName, data) {
    try {
      if (window.umami && typeof window.umami.track === "function") {
        window.umami.track(eventName, data || {});
      }
    } catch (error) {
      /* تجاهل */
    }
  }

  /* ==========================================================================
     6. استخراج النص وفحص البنية الحقيقية (DOCX + PDF)
     ========================================================================== */
  function analyzeFontDistribution(buckets) {
    var totalChars = 0;
    var entries = [];
    Object.keys(buckets).forEach(function (sizeKey) {
      var chars = buckets[sizeKey];
      var size = Number(sizeKey);
      if (!isFinite(size) || size <= 0 || chars <= 0) return;
      totalChars += chars;
      entries.push({ size: size, chars: chars });
    });
    if (totalChars < 80 || entries.length < 2) {
      return { hasExcessiveVariance: false, summarySizes: "" };
    }

    entries.sort(function (a, b) {
      return b.chars - a.chars;
    });
    var dominantSize = entries[0].size;

    var deviantChars = 0;
    var distinctMeaningful = [];
    entries.forEach(function (item) {
      var share = item.chars / totalChars;
      if (share >= 0.08) distinctMeaningful.push(item.size);
      if (Math.abs(item.size - dominantSize) >= 3) {
        deviantChars += item.chars;
      }
    });

    var hasExcessive =
      deviantChars / totalChars >= 0.14 ||
      (distinctMeaningful.length >= 4 &&
        Math.max.apply(null, distinctMeaningful) - Math.min.apply(null, distinctMeaningful) >= 3.5);

    distinctMeaningful.sort(function (a, b) {
      return a - b;
    });

    return {
      hasExcessiveVariance: hasExcessive,
      dominantSize: dominantSize,
      summarySizes: distinctMeaningful
        .map(function (s) {
          return fmtNum(s) + "pt";
        })
        .join(" – "),
    };
  }

  function detectHeaderFooterContacts(text) {
    var normalized = normalizeDigits(text || "");
    var parts = [];
    if (/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(normalized)) {
      parts.push(state.lang === "ar" ? "بريد إلكتروني" : "email");
    }
    if (findPhone(normalized)) {
      parts.push(state.lang === "ar" ? "رقم هاتف" : "phone");
    }
    if (/linkedin\.com\/|github\.com\/|https?:\/\//i.test(normalized)) {
      parts.push(state.lang === "ar" ? "رابط مهني" : "URL");
    }
    return parts;
  }

  async function inspectDocxXml(buffer) {
    var diagnostics = {
      type: "docx",
      tablesCount: 0,
      multiColumn: false,
      textBoxesCount: 0,
      emptyParagraphs: 0,
      consecutiveEmpty: 0,
      irregularSpacing: false,
      fontVariance: { hasExcessiveVariance: false, summarySizes: "" },
      headerFooterText: "",
      headerFooterContactParts: [],
    };

    if (!window.JSZip) return diagnostics;

    try {
      var zip = await window.JSZip.loadAsync(buffer.slice(0));
      var docFile = zip.file("word/document.xml");
      if (!docFile) return diagnostics;

      var xml = await docFile.async("string");
      var parsed = new DOMParser().parseFromString(xml, "application/xml");
      if (parsed.getElementsByTagName("parsererror").length) return diagnostics;

      /* قراءة حجم الخط الافتراضي من styles.xml إن وجد لتجنب التقدير الخاطئ */
      var defaultDocPt = 11;
      var stylesFile = zip.file("word/styles.xml");
      if (stylesFile) {
        try {
          var stylesXml = await stylesFile.async("string");
          var stylesDoc = new DOMParser().parseFromString(stylesXml, "application/xml");
          var docDefaults = stylesDoc.getElementsByTagName("*");
          for (var sd = 0; sd < docDefaults.length; sd += 1) {
            if (docDefaults[sd].localName === "sz") {
              var defHalf = docDefaults[sd].getAttribute("w:val") || docDefaults[sd].getAttribute("val");
              if (defHalf && isFinite(Number(defHalf))) {
                defaultDocPt = Math.round((Number(defHalf) / 2) * 2) / 2;
                break;
              }
            }
          }
        } catch (stErr) {
          /* تجاهل */
        }
      }

      var allEls = parsed.getElementsByTagName("*");
      var paragraphs = [];
      var fontBuckets = {};
      var spacingBeforeValues = [];

      for (var i = 0; i < allEls.length; i += 1) {
        var el = allEls[i];
        var local = el.localName;
        var ns = el.namespaceURI || "";

        if (local === "tbl" && (!ns || ns.indexOf("wordprocessingml/2006/main") !== -1)) {
          diagnostics.tablesCount += 1;
        } else if (local === "cols") {
          var numAttr = el.getAttribute("w:num") || el.getAttribute("num");
          if (numAttr && Number(numAttr) > 1) diagnostics.multiColumn = true;
        } else if (local === "txbxContent" || local === "textbox") {
          diagnostics.textBoxesCount += 1;
        } else if (local === "p" && (!ns || ns.indexOf("wordprocessingml/2006/main") !== -1)) {
          paragraphs.push(el);
        }
      }

      var currentEmptyRun = 0;
      var maxEmptyRun = 0;
      var nonEmptyParaCount = 0;

      paragraphs.forEach(function (p) {
        var pText = (p.textContent || "").replace(/\s+/g, " ").trim();
        if (!pText) {
          diagnostics.emptyParagraphs += 1;
          currentEmptyRun += 1;
          if (currentEmptyRun > maxEmptyRun) maxEmptyRun = currentEmptyRun;
          return;
        }
        currentEmptyRun = 0;
        nonEmptyParaCount += 1;

        var wordsInPara = pText.split(/\s+/).length;
        var isHeadingStyle = false;
        var pPr = null;
        for (var c = 0; c < p.children.length; c += 1) {
          if (p.children[c].localName === "pPr") {
            pPr = p.children[c];
            break;
          }
        }
        if (pPr) {
          for (var s = 0; s < pPr.children.length; s += 1) {
            var child = pPr.children[s];
            if (child.localName === "pStyle") {
              var styleVal = child.getAttribute("w:val") || child.getAttribute("val") || "";
              if (/heading|title|subtitle|toc/i.test(styleVal)) isHeadingStyle = true;
            }
            if (child.localName === "spacing" && wordsInPara > 5 && !isHeadingStyle) {
              var afterVal = child.getAttribute("w:after") || child.getAttribute("after");
              var beforeVal = child.getAttribute("w:before") || child.getAttribute("before");
              if (afterVal && isFinite(Number(afterVal))) {
                spacingBeforeValues.push(Math.round(Number(afterVal) / 20));
              } else if (beforeVal && isFinite(Number(beforeVal))) {
                spacingBeforeValues.push(Math.round(Number(beforeVal) / 20));
              }
            }
          }
        }

        /* قياس أحجام خطوط النص الأساسي فقط (استبعاد العناوين القصيرة والسطور الافتتاحية) */
        if (wordsInPara > 4 && !isHeadingStyle) {
          var runs = p.getElementsByTagName("*");
          for (var r = 0; r < runs.length; r += 1) {
            if (runs[r].localName !== "r") continue;
            var runText = (runs[r].textContent || "").replace(/\s+/g, "");
            if (!runText) continue;
            var runPt = defaultDocPt;
            var rChildren = runs[r].children;
            for (var rc = 0; rc < rChildren.length; rc += 1) {
              if (rChildren[rc].localName !== "rPr") continue;
              var rPrChildren = rChildren[rc].children;
              for (var szIdx = 0; szIdx < rPrChildren.length; szIdx += 1) {
                if (rPrChildren[szIdx].localName === "sz") {
                  var halfPt =
                    rPrChildren[szIdx].getAttribute("w:val") ||
                    rPrChildren[szIdx].getAttribute("val");
                  if (halfPt && isFinite(Number(halfPt))) {
                    runPt = Math.round((Number(halfPt) / 2) * 2) / 2;
                  }
                }
              }
            }
            fontBuckets[runPt] = (fontBuckets[runPt] || 0) + runText.length;
          }
        }
      });

      diagnostics.consecutiveEmpty = maxEmptyRun;
      var emptyRatio = paragraphs.length ? diagnostics.emptyParagraphs / paragraphs.length : 0;

      var spacingIrregular = false;
      if (spacingBeforeValues.length >= 6) {
        var minSp = Math.min.apply(null, spacingBeforeValues);
        var maxSp = Math.max.apply(null, spacingBeforeValues);
        if (maxSp - minSp >= 18) spacingIrregular = true;
      }

      if (
        maxEmptyRun >= 2 ||
        (diagnostics.emptyParagraphs >= 5 && emptyRatio > 0.18 && nonEmptyParaCount > 5) ||
        spacingIrregular
      ) {
        diagnostics.irregularSpacing = true;
      }

      diagnostics.fontVariance = analyzeFontDistribution(fontBuckets);

      /* فحص الرأس والتذييل (Header & Footer) */
      var hfChunks = [];
      var hfFiles = Object.keys(zip.files).filter(function (name) {
        return /^word\/(header|footer)\d*\.xml$/i.test(name);
      });
      for (var hf = 0; hf < hfFiles.length; hf += 1) {
        var hfXml = await zip.file(hfFiles[hf]).async("string");
        var hfDoc = new DOMParser().parseFromString(hfXml, "application/xml");
        if (!hfDoc.getElementsByTagName("parsererror").length) {
          var txt = (hfDoc.documentElement.textContent || "").replace(/\s+/g, " ").trim();
          if (txt) hfChunks.push(txt);
        }
      }
      diagnostics.headerFooterText = hfChunks.join(" \n ").trim();
      diagnostics.headerFooterContactParts = detectHeaderFooterContacts(
        diagnostics.headerFooterText
      );
    } catch (error) {
      /* تجاهل فشل قراءة XML التفصيلي والاعتماد على استخراج mammoth */
    }

    return diagnostics;
  }

  async function extractDocxData(file) {
    if (!window.mammoth) throw fileError("fileErrLib");

    var buffer;
    try {
      buffer = await file.arrayBuffer();
    } catch (error) {
      throw fileError("fileErrRead");
    }

    if (!hasZipSignature(buffer)) throw fileError("fileErrDocx");

    var rawResult;
    try {
      rawResult = await window.mammoth.extractRawText({ arrayBuffer: buffer.slice(0) });
    } catch (error) {
      throw fileError("fileErrDocx");
    }

    var text = normalizeExtracted(rawResult && rawResult.value);
    var layout = await inspectDocxXml(buffer);

    return {
      ext: "docx",
      text: text,
      isScanned: false,
      isPartialScan: false,
      totalPages: 1,
      pagesWithText: text ? 1 : 0,
      layout: layout,
    };
  }

  function detectPdfPageColumns(rows, pageWidth) {
    if (!pageWidth || rows.length < 6) return 0;
    var midX = pageWidth * 0.5;
    var dualRows = 0;

    rows.forEach(function (row) {
      if (row.items.length < 2) return;
      var leftText = [];
      var rightText = [];
      var leftMaxX = -Infinity;
      var rightMinX = Infinity;

      row.items.forEach(function (item) {
        var txt = item.str.trim();
        if (!txt) return;
        var center = item.x + item.width * 0.5;
        if (center < midX) {
          leftText.push(txt);
          if (item.x + item.width > leftMaxX) leftMaxX = item.x + item.width;
        } else {
          rightText.push(txt);
          if (item.x < rightMinX) rightMinX = item.x;
        }
      });

      var leftJoined = leftText.join(" ").trim();
      var rightJoined = rightText.join(" ").trim();
      var gutter = rightMinX - leftMaxX;
      var rightIsDateOnly =
        rightJoined.length < 32 &&
        /\b(19|20)\d{2}\b|present|current|now|الآن|الان|حتى الان/i.test(
          normalizeDigits(rightJoined)
        );
      var leftIsDateOnly =
        leftJoined.length < 32 &&
        /\b(19|20)\d{2}\b|present|current|now|الآن|الان|حتى الان/i.test(
          normalizeDigits(leftJoined)
        );

      /* استبعاد سطور المسمى الوظيفي + التاريخ القصير في أقصى اليمين/اليسار */
      if (
        !rightIsDateOnly &&
        !leftIsDateOnly &&
        leftJoined.length >= 16 &&
        rightJoined.length >= 16 &&
        gutter > pageWidth * 0.08
      ) {
        dualRows += 1;
      }
    });

    return dualRows;
  }

  function median(numbers) {
    if (!numbers.length) return 0;
    var sorted = numbers.slice().sort(function (a, b) {
      return a - b;
    });
    var mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  }

  async function extractPdfData(file) {
    if (!window.pdfjsLib) throw fileError("fileErrLib");
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDF_WORKER_URL;

    var buffer;
    try {
      buffer = await file.arrayBuffer();
    } catch (error) {
      throw fileError("fileErrRead");
    }

    if (!hasPdfSignature(buffer)) throw fileError("fileErrPdf");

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

    var totalPages = pdf.numPages;
    var inspectedPages = Math.min(totalPages, PDF_PAGE_LIMIT);
    var chunks = [];
    var pagesWithText = 0;
    var totalReadableChars = 0;
    var imagePages = 0;
    var multiColumnRows = 0;
    var tableGridPages = 0;
    var irregularSpacingPages = 0;
    var headerFooterTexts = [];
    var bodyFontBuckets = {};

    try {
      for (var pageIdx = 1; pageIdx <= inspectedPages; pageIdx += 1) {
        var page = await pdf.getPage(pageIdx);
        var viewport = page.getViewport({ scale: 1 });
        var pageWidth = viewport.width || 595;
        var pageHeight = viewport.height || 842;

        var content = await page.getTextContent();
        var pageText = "";
        var visualRows = [];

        content.items.forEach(function (item) {
          if (!item || typeof item.str !== "string") return;
          pageText += item.str + (item.hasEOL ? "\n" : " ");

          var trimmed = item.str.trim();
          if (!trimmed) return;
          var tr = item.transform || [1, 0, 0, 1, 0, 0];
          var fontSize = Math.round(Math.hypot(tr[0], tr[1]) * 2) / 2;
          if (!fontSize) fontSize = Math.round(Math.abs(tr[3]) * 2) / 2;
          var x = tr[4] || 0;
          var y = tr[5] || 0;
          var width = item.width || 0;

          if (y > pageHeight * 0.945 || y < pageHeight * 0.055) {
            headerFooterTexts.push(trimmed);
          }

          var row = null;
          for (var r = 0; r < visualRows.length; r += 1) {
            if (Math.abs(visualRows[r].y - y) <= Math.max(2.5, fontSize * 0.35)) {
              row = visualRows[r];
              break;
            }
          }
          if (!row) {
            row = { y: y, items: [], textLen: 0, maxFont: fontSize };
            visualRows.push(row);
          }
          row.items.push({ str: trimmed, x: x, y: y, width: width, fontSize: fontSize });
          row.textLen += trimmed.length;
          if (fontSize > row.maxFont) row.maxFont = fontSize;
        });

        visualRows.sort(function (a, b) {
          return b.y - a.y;
        });

        /* فحص أحجام خطوط النص الأساسي في PDF */
        visualRows.forEach(function (row) {
          if (row.textLen < 26) return;
          row.items.forEach(function (it) {
            if (it.fontSize >= 6 && it.fontSize <= 22) {
              var pt = Math.round(it.fontSize * 2) / 2;
              bodyFontBuckets[pt] = (bodyFontBuckets[pt] || 0) + it.str.replace(/\s+/g, "").length;
            }
          });
        });

        /* فحص الأعمدة المتعددة */
        multiColumnRows += detectPdfPageColumns(visualRows, pageWidth);

        /* فحص تباعد الأسطر/الفقرات في PDF */
        var lineGaps = [];
        for (var g = 1; g < visualRows.length; g += 1) {
          var gap = visualRows[g - 1].y - visualRows[g].y;
          if (gap > 4 && gap < 80) lineGaps.push(gap);
        }
        if (lineGaps.length >= 8) {
          var medGap = median(lineGaps);
          var hugeGaps = lineGaps.filter(function (gapVal) {
            return medGap > 6 && gapVal > medGap * 3.3;
          }).length;
          if (hugeGaps >= 3) irregularSpacingPages += 1;
        }

        /* فحص الصور وخطوط الجداول عبر OperatorList */
        try {
          if (page.getOperatorList && window.pdfjsLib.OPS) {
            var ops = await page.getOperatorList();
            var OPS = window.pdfjsLib.OPS;
            var hasPaintImage = false;
            var lineDraws = 0;

            for (var o = 0; o < ops.fnArray.length; o += 1) {
              var fn = ops.fnArray[o];
              if (
                fn === OPS.paintImageXObject ||
                fn === OPS.paintInlineImageXObject ||
                fn === OPS.paintImageMaskXObject
              ) {
                hasPaintImage = true;
              } else if (fn === OPS.stroke || fn === OPS.closeStroke) {
                lineDraws += 1;
              }
            }
            if (hasPaintImage) imagePages += 1;
            if (lineDraws >= 16) tableGridPages += 1;
          }
        } catch (opErr) {
          /* تجاهل إذا تعذر فحص operator list */
        }

        var readableInPage = (pageText.match(/[\p{L}\p{N}]/gu) || []).length;
        totalReadableChars += readableInPage;
        if (readableInPage >= 25) pagesWithText += 1;
        chunks.push(pageText.trim());

        if (page.cleanup) page.cleanup();
      }
    } finally {
      if (pdf && pdf.destroy) {
        try {
          pdf.destroy();
        } catch (e) {
          /* تجاهل */
        }
      }
    }

    var fullText = normalizeExtracted(chunks.join("\n\n"));
    var isScanned = totalReadableChars < 40 || pagesWithText === 0;
    var isPartialScan = !isScanned && pagesWithText < inspectedPages;

    var hfJoined = headerFooterTexts.join(" ");
    var hfContacts = detectHeaderFooterContacts(hfJoined);

    return {
      ext: "pdf",
      text: fullText,
      isScanned: isScanned,
      isPartialScan: isPartialScan,
      totalPages: inspectedPages,
      pagesWithText: pagesWithText,
      imagePages: imagePages,
      layout: {
        type: "pdf",
        tablesCount: tableGridPages,
        multiColumnRows: multiColumnRows,
        multiColumn: multiColumnRows >= 6,
        textBoxesCount: 0,
        emptyParagraphs: 0,
        irregularSpacing: irregularSpacingPages > 0,
        fontVariance: analyzeFontDistribution(bodyFontBuckets),
        headerFooterText: hfJoined,
        headerFooterContactParts: hfContacts,
      },
    };
  }

  function extractCvData(file) {
    return getExtension(file.name) === "pdf" ? extractPdfData(file) : extractDocxData(file);
  }

  /* ==========================================================================
     7. تقسيم الأقسام واستخراج الكلمات المفتاحية
     ========================================================================== */
  function tokenizeRaw(text) {
    return String(text).split(/[^\p{L}\p{N}+#.]+/u).filter(Boolean);
  }

  function stemToken(token) {
    var word = token.replace(/^\.+|\.+$/g, "");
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
    var normalized = normalizeForMatch(token).replace(/^\.+|\.+$/g, "");
    return AR_STOP_SET.has(normalized) || EN_STOP_SET.has(normalized);
  }

  function extractKeywords(text) {
    var counts = new Map();
    tokenizeRaw(text).forEach(function (raw) {
      var clean = raw.replace(/^\.+|\.+$/g, "");
      if (clean.length < 2) return;
      if (/^\d+(?:\.\d+)?$/.test(clean)) return;
      if (clean.length === 2 && !/^(c#|c\+|ai|bi|hr|ui|ux|qa|pm|pr|r)$/i.test(clean)) return;
      if (isStopword(clean)) return;
      var key = keywordKey(clean);
      if (!key || key.length < 2 || isStopword(key)) return;
      var entry = counts.get(key);
      if (entry) {
        entry.count += 1;
      } else {
        counts.set(key, { key: key, display: clean, count: 1 });
      }
    });
    return Array.from(counts.values()).sort(function (a, b) {
      return b.count - a.count || a.display.localeCompare(b.display);
    });
  }

  function resumeKeySet(text) {
    var set = new Set();
    tokenizeRaw(text).forEach(function (raw) {
      var clean = raw.replace(/^\.+|\.+$/g, "");
      if (clean.length < 2) return;
      var key = keywordKey(clean);
      if (key && key.length >= 2) set.add(key);
    });
    return set;
  }

  var SECTION_PATTERNS = {
    summary:
      /^(?:الملخص|الملخص المهني|ملخص|نبذه|نبذة|الهدف الوظيفي|هدف وظيفي|عنّي|عني|about me|professional summary|career summary|executive summary|summary|profile|career objective|objective)(?:\s*(?:&|and|و|\/)\s*[\p{L}\s]{2,25})?$/iu,
    work:
      /^(?:الخبرات|الخبرات العمليه|الخبرات المهنيه|الخبره العمليه|الخبره|التاريخ الوظيفي|السجل المهني|المسار الوظيفي|experience|work history|work experience|employment history|professional experience|career history|relevant experience)(?:\s*(?:&|and|و|\/)\s*[\p{L}\s]{2,25})?$/iu,
    education:
      /^(?:التعليم|المؤهل العلمي|المؤهلات العلميه|المؤهلات|الدراسه|التحصيل العلمي|education|academic background|educational background|academic qualifications|qualifications)(?:\s*(?:&|and|و|\/)\s*[\p{L}\s]{2,25})?$/iu,
    skills:
      /^(?:المهارات|المهارات التقنيه|المهارات الفنيه|المهارات الشخصيه|الكفاءات|مهارات|skills|technical skills|core competencies|competencies|key skills|skills & tools|tools & technologies)(?:\s*(?:&|and|و|\/)\s*[\p{L}\s]{2,25})?$/iu,
    other:
      /^(?:الشهادات|الدورات|الدورات التدريبيه|المشاريع|اللغات|الجوائز|التطوع|المنشورات|المراجع|certifications|certificates|courses|training|projects|languages|awards|honors|publications|volunteer|volunteering|references|interests)(?:\s*(?:&|and|و|\/)\s*[\p{L}\s]{2,25})?$/iu,
  };

  function classifySectionHeader(line) {
    var trimmed = line.trim();
    if (!trimmed || /[.,،;]$/.test(trimmed)) return null;
    if (/\b(19|20)\d{2}\b/.test(normalizeDigits(trimmed))) return null;
    var norm = normalizeForMatch(trimmed)
      .replace(/^\d+[.):\-–—\s]+/, "")
      .replace(/[•\-–—:|]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!norm || norm.split(/\s+/).length > 6) return null;
    var keys = Object.keys(SECTION_PATTERNS);
    for (var i = 0; i < keys.length; i += 1) {
      if (SECTION_PATTERNS[keys[i]].test(norm)) return keys[i];
    }
    return null;
  }

  function splitSections(text) {
    var lines = String(text || "").split(/\r?\n/);
    var sections = { summary: [], work: [], education: [], skills: [], other: [], preamble: [] };
    var current = "preamble";

    lines.forEach(function (line) {
      var trimmed = line.trim();
      var header = classifySectionHeader(trimmed);
      if (header) {
        current = header;
        return;
      }
      if (trimmed) sections[current].push(trimmed);
    });

    return {
      hasSummaryHeading: sections.summary.length > 0 || lines.some(function (l) { return classifySectionHeader(l) === "summary"; }),
      hasWorkHeading: sections.work.length > 0 || lines.some(function (l) { return classifySectionHeader(l) === "work"; }),
      hasEduHeading: sections.education.length > 0 || lines.some(function (l) { return classifySectionHeader(l) === "education"; }),
      hasSkillsHeading: sections.skills.length > 0 || lines.some(function (l) { return classifySectionHeader(l) === "skills"; }),
      summaryText: sections.summary.join("\n"),
      workText: sections.work.join("\n"),
      educationText: sections.education.join("\n"),
      skillsText: sections.skills.join("\n"),
      allLines: lines.map(function (l) { return l.trim(); }).filter(Boolean),
    };
  }

  /* ==========================================================================
     8. تحليل المحاور الخمسة الموزونة (100%)
     ========================================================================== */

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

  function extractRoleDateEntries(workText) {
    var lines = String(workText || "").split(/\r?\n/).filter(Boolean);
    var entries = [];
    var presentRe = /(?:present|current|now|ongoing|till now|to date|الان|الآن|حتى الان|حتي الان|الحالي|مستمر)/i;
    var yearRe = /\b(19[7-9]\d|20[0-3]\d)\b/g;

    lines.forEach(function (rawLine) {
      var line = normalizeDigits(rawLine);
      /* تجاهل نقاط الإنجازات الفرعية عند استخراج تواريخ الوظائف إذا لم تكن سطر عنوان */
      var isBullet = /^[•\-–—*▪●]\s+/.test(rawLine.trim());
      var years = line.match(yearRe) || [];
      var hasPresent = presentRe.test(line);

      if (!years.length) return;
      if (isBullet && years.length === 1 && !hasPresent && !/[-–—]/.test(line)) return;

      var numericYears = years.map(Number).filter(function (y) {
        return y >= 1975 && y <= CURRENT_YEAR + 1;
      });
      if (!numericYears.length) return;

      var endYear = hasPresent ? CURRENT_YEAR + 1 : Math.max.apply(null, numericYears);
      var startYear = Math.min.apply(null, numericYears);

      /* تجنب تكرار نفس السنة في سطرين متتاليين لنفس الوظيفة */
      var prev = entries[entries.length - 1];
      if (prev && prev.endYear === endYear && prev.startYear === startYear) return;

      entries.push({
        line: rawLine,
        startYear: startYear,
        endYear: endYear,
        hasTitleHint: TITLE_HINTS_RE.test(normalizeForMatch(rawLine)) || rawLine.length >= 15,
      });
    });

    return entries;
  }

  /* 8.1 المحور الأول: الخبرات العملية (Work History — 30%) */
  function analyzeWorkHistory(fullText, sec) {
    var hasHeading = sec.hasWorkHeading;
    /* إذا غاب عنوان الخبرات، نستثني أقسام التعليم والمهارات والملخص حتى لا تُحسب سنة التخرج كخبرة */
    var targetText =
      sec.workText ||
      (function () {
        var eduSet = new Set(sec.educationText ? sec.educationText.split(/\r?\n/) : []);
        var skillSet = new Set(sec.skillsText ? sec.skillsText.split(/\r?\n/) : []);
        return sec.allLines
          .filter(function (l) {
            return !eduSet.has(l) && !skillSet.has(l);
          })
          .join("\n");
      })() ||
      fullText;
    var entries = extractRoleDateEntries(targetText);
    var hasTitleInSection =
      entries.some(function (e) {
        return e.hasTitleHint;
      }) || TITLE_HINTS_RE.test(normalizeForMatch(targetText));

    /* استخراج الأرقام والنسب مع استبعاد سنوات التواريخ والروابط والهواتف */
    var withoutContactsAndYears = targetText
      .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, " ")
      .replace(/(?:https?:\/\/|www\.)\S+/gi, " ")
      .replace(/(?:\+|00)?\d[\d\s().-]{6,}\d/g, " ");
    var normMetricsText = normalizeDigits(withoutContactsAndYears);
    var numberTokens = (normMetricsText.match(/\d+(?:[.,]\d+)?/g) || []).filter(function (token) {
      var val = Number(token.replace(/,/g, ""));
      if (!isFinite(val)) return false;
      if (val >= 1970 && val <= 2035) return false;
      return true;
    });
    var numberCount = numberTokens.length;
    var percentCount = (
      normMetricsText.match(/\d+(?:[.,]\d+)?\s*(?:%|٪|percent|بالمائه|في المائه)/gi) || []
    ).length;

    var verbs = findActionVerbs(sec.workText ? sec.workText + "\n" + sec.summaryText : fullText);
    var verbCount = verbs.length;

    /* 1. وجود القسم (20 نقطة) */
    var secScore = hasHeading ? 20 : entries.length >= 2 ? 10 : 0;

    /* 2. وضوح المسميات الوظيفية والتواريخ (25 نقطة) */
    var titleScore = 0;
    if (entries.length >= 2 && hasTitleInSection) titleScore = 25;
    else if (entries.length === 1 && hasTitleInSection) titleScore = 18;
    else if (hasTitleInSection || entries.length >= 1) titleScore = 10;

    /* 3. الترتيب الزمني العكسي (15 نقطة) */
    var orderScore = 0;
    var orderOut = null;
    if (entries.length >= 2) {
      var isReverseChrono = true;
      for (var i = 1; i < entries.length; i += 1) {
        if (entries[i].endYear > entries[i - 1].endYear + 1) {
          isReverseChrono = false;
          orderOut = {
            older: entries[i - 1].endYear > CURRENT_YEAR ? CURRENT_YEAR : entries[i - 1].endYear,
            newer: entries[i].endYear > CURRENT_YEAR ? CURRENT_YEAR : entries[i].endYear,
          };
          break;
        }
      }
      orderScore = isReverseChrono ? 15 : 4;
    } else if (entries.length === 1) {
      orderScore = 12;
    }

    /* 4. أفعال قوية (15 نقطة) */
    var verbScore = verbCount >= 5 ? 15 : verbCount >= 3 ? 11 : verbCount >= 1 ? 6 : 0;

    /* 5. إنجازات قابلة للقياس بالأرقام والنسب (25 نقطة) */
    var metricScore = 0;
    if (numberCount >= 4 && percentCount >= 1) metricScore = 25;
    else if (numberCount >= 3) metricScore = 19;
    else if (numberCount >= 1) metricScore = 11;

    var score = clamp(secScore + titleScore + orderScore + verbScore + metricScore, 0, 100);

    var tips = [];
    var findings = [];

    if (!hasHeading) {
      tips.push({ key: "workSectionNoHead", tone: "warn" });
      findings.push({ priority: "critical", axisId: "work", key: "workSectionNoHead" });
    } else {
      tips.push({
        key: "workSectionOk",
        params: { roles: entries.length || 1 },
        tone: "good",
      });
    }

    if (entries.length === 0 || !hasTitleInSection) {
      tips.push({ key: "workTitlesMissing", tone: "warn" });
      findings.push({ priority: "critical", axisId: "work", key: "workTitlesMissing" });
    } else if (entries.length === 1) {
      findings.push({ priority: "nice", axisId: "work", key: "workSingleRole" });
    }

    if (entries.length >= 2) {
      if (orderOut) {
        tips.push({ key: "workOrderReverse", params: orderOut, tone: "warn" });
        findings.push({
          priority: "important",
          axisId: "work",
          key: "workOrderReverse",
          params: orderOut,
        });
      } else {
        tips.push({ key: "workOrderOk", tone: "good" });
      }
    } else if (hasHeading && entries.length === 0) {
      findings.push({ priority: "important", axisId: "work", key: "workDatesMissing" });
    }

    if (verbCount >= 5) {
      tips.push({ key: "workVerbsOk", params: { count: verbCount }, tone: "good" });
    } else if (verbCount >= 1) {
      tips.push({ key: "workVerbsLow", params: { count: verbCount }, tone: "warn" });
      findings.push({
        priority: "important",
        axisId: "work",
        key: "workVerbsLow",
        params: { count: verbCount },
      });
    } else {
      tips.push({ key: "workVerbsNone", tone: "warn" });
      findings.push({ priority: "important", axisId: "work", key: "workVerbsNone" });
    }

    if (numberCount >= 4 && percentCount >= 1) {
      tips.push({
        key: "workMetricsOk",
        params: { count: numberCount, percents: percentCount },
        tone: "good",
      });
    } else if (numberCount >= 3 && percentCount === 0) {
      tips.push({ key: "workMetricsNoPct", params: { count: numberCount }, tone: "warn" });
      findings.push({
        priority: "important",
        axisId: "work",
        key: "workMetricsNoPct",
        params: { count: numberCount },
      });
    } else if (numberCount >= 1) {
      tips.push({ key: "workMetricsLow", params: { count: numberCount }, tone: "warn" });
      findings.push({
        priority: "important",
        axisId: "work",
        key: "workMetricsLow",
        params: { count: numberCount },
      });
    } else {
      tips.push({ key: "workMetricsNone", tone: "warn" });
      findings.push({ priority: "critical", axisId: "work", key: "workMetricsNone" });
    }

    return {
      id: "work",
      weight: 30,
      score: score,
      tips: tips,
      findings: findings,
      metricsCount: numberCount,
      verbCount: verbCount,
    };
  }

  /* 8.2 المحور الثاني: التعليم (Education — 20%) */
  function analyzeEducation(fullText, sec) {
    var hasHeading = sec.hasEduHeading;
    var eduSlice = sec.educationText || fullText;
    var normEdu = normalizeForMatch(eduSlice);

    var hasDegree =
      /(بكالوريوس|ليسانس|ماجستير|دكتوراه|دبلوم|دبلومه|زماله|ثانويه|bachelor|b\.?sc|b\.?a\b|b\.?eng|bba|bcom|master|m\.?sc|m\.?a\b|mba|ph\.?d|doctorate|diploma|associate degree|\bmd\b|\bbds\b|pharmd)/i.test(
        normEdu
      );
    var hasInst =
      /(جامعه|كليه|معهد|اكاديميه|مدرسه|university|college|institute|academy|school|faculty)/i.test(
        normEdu
      );
    var hasMajor =
      /(تخصص|قسم|شعبه|في\s+[\u0600-\u06FF]{3,}|اداره اعمال|محاسبه|تمويل|اقتصاد|تسويق|هندسه|علوم|حاسبات|برمجه|نظم معلومات|ذكاء اصطناعي|تجاره|طب|اسنان|تمريض|علاج طبيعي|صيدله|حقوق|شريعه|اعلام|تربيه|لغات|ترجمه|اداب|عماره|زراعه|نفس|اجتماع|تاريخ|جغرافيا|فيزياء|كيمياء|احياء|رياضيات|احصاء|business|engineering|computer|science|accounting|finance|medicine|pharmacy|law|marketing|economics|arts|education|management|architecture|nursing|dentistry|psychology|\bof\s+[a-z]{3,}|\bin\s+[a-z]{3,})/i.test(
        normEdu
      );
    var hasDate = /\b(19[7-9]\d|20[0-3]\d)\b/.test(normalizeDigits(eduSlice));

    var score = 0;
    if (hasHeading) score += 20;
    if (hasDegree) score += 30;
    if (hasInst) score += 20;
    if (hasMajor) score += 10;
    if (hasDate) score += 20;
    score = clamp(score, 0, 100);

    var tips = [];
    var findings = [];

    if (!hasHeading) {
      tips.push({ key: "eduSectionMissing", tone: "warn" });
      findings.push({ priority: "critical", axisId: "education", key: "eduSectionMissing" });
    }
    if (!hasDegree) {
      tips.push({ key: "eduDegreeMissing", tone: "warn" });
      findings.push({ priority: "critical", axisId: "education", key: "eduDegreeMissing" });
    }
    if (!hasInst) {
      tips.push({ key: "eduInstMissing", tone: "warn" });
      findings.push({ priority: "important", axisId: "education", key: "eduInstMissing" });
    }
    if (!hasMajor) {
      tips.push({ key: "eduMajorMissing", tone: "warn" });
      findings.push({ priority: "important", axisId: "education", key: "eduMajorMissing" });
    }
    if (!hasDate) {
      tips.push({ key: "eduDateMissing", tone: "warn" });
      findings.push({ priority: "important", axisId: "education", key: "eduDateMissing" });
    }

    if (tips.length === 0) {
      tips.push({ key: "eduSectionOk", tone: "good" });
    }

    return {
      id: "education",
      weight: 20,
      score: score,
      tips: tips,
      findings: findings,
    };
  }

  /* 8.3 المحور الثالث: المهارات والكلمات المفتاحية (Skills & Keywords — 20%) */
  function analyzeSkills(fullText, jdText, sec) {
    var hasHeading = sec.hasSkillsHeading;
    var skillsSlice = sec.skillsText || "";
    var rawSkillItems = skillsSlice
      .split(/[,،•|\n/؛;]+/)
      .map(function (s) {
        return s.trim();
      })
      .filter(function (s) {
        return s.length >= 2 && s.split(/\s+/).length <= 5;
      });
    var distinctSkillsCount = new Set(rawSkillItems.map(normalizeForMatch)).size;

    /* فحص الحشو المكرر (Keyword Stuffing) */
    var totalWords = countWords(fullText);
    var freqMap = new Map();
    tokenizeRaw(fullText).forEach(function (tok) {
      var clean = tok.replace(/^\.+|\.+$/g, "");
      if (clean.length < 3 || /^\d+$/.test(clean) || isStopword(clean)) return;
      var k = keywordKey(clean);
      if (!k || k.length < 3 || isStopword(k)) return;
      var entry = freqMap.get(k);
      if (entry) entry.count += 1;
      else freqMap.set(k, { display: clean, count: 1 });
    });

    var stuffedWords = [];
    freqMap.forEach(function (entry) {
      if (entry.count >= 8 && totalWords > 80 && entry.count / totalWords > 0.04) {
        stuffedWords.push(entry.display);
      }
    });
    if (rawSkillItems.length > 55) {
      stuffedWords.push(state.lang === "ar" ? "قائمة مهارات مفرطة" : "overlong skills list");
    }
    var hasStuffing = stuffedWords.length > 0;

    /* تحليل الوصف الوظيفي الاختياري */
    var trimmedJd = String(jdText || "").trim();
    var jdKeywords = trimmedJd.length >= MIN_JD_LENGTH ? extractKeywords(trimmedJd) : [];
    var jdApplicable = jdKeywords.length >= 2;

    var jdInfo = null;
    var score = 0;
    var tips = [];
    var findings = [];

    if (jdApplicable) {
      var cvKeys = resumeKeySet(fullText);
      var matched = [];
      var missing = [];
      jdKeywords.forEach(function (kw) {
        if (cvKeys.has(kw.key)) matched.push(kw);
        else missing.push(kw);
      });
      var matchPercent = Math.round((matched.length / jdKeywords.length) * 100);

      var secPts = hasHeading ? 20 : 8;
      var matchPts = Math.round(matchPercent * 0.6);
      var antiStuffPts = hasStuffing ? 5 : 20;
      score = clamp(secPts + matchPts + antiStuffPts, 0, 100);

      jdInfo = {
        percent: matchPercent,
        matched: matched.slice(0, 18),
        missing: missing.slice(0, 18),
        total: jdKeywords.length,
        matchedCount: matched.length,
        missingCount: missing.length,
      };

      if (matchPercent >= 70) {
        tips.push({ key: "skillsJdHigh", params: { percent: matchPercent }, tone: "good" });
        if (missing.length > 0) {
          findings.push({
            priority: "nice",
            axisId: "skills",
            key: "skillsJdMid",
            params: { percent: matchPercent },
          });
        }
      } else if (matchPercent >= 45) {
        tips.push({ key: "skillsJdMid", params: { percent: matchPercent }, tone: "warn" });
        findings.push({
          priority: "important",
          axisId: "skills",
          key: "skillsJdMid",
          params: { percent: matchPercent },
        });
      } else {
        tips.push({ key: "skillsJdLow", params: { percent: matchPercent }, tone: "warn" });
        findings.push({
          priority: "critical",
          axisId: "skills",
          key: "skillsJdLow",
          params: { percent: matchPercent },
        });
      }
    } else {
      /* التقييم العام للمهارات بدون وصف وظيفي */
      var secGeneralPts = hasHeading ? 30 : 8;
      var richnessPts = 0;
      if (distinctSkillsCount >= 8) richnessPts = 50;
      else if (distinctSkillsCount >= 5) richnessPts = 38;
      else if (distinctSkillsCount >= 3) richnessPts = 24;
      else {
        /* إذا لم يُرصد تقسيم بفواصل داخل المهارات، نقدّر الكلمات الفنية المميزة في كامل السيرة */
        var uniqueDomainTerms = freqMap.size;
        richnessPts = uniqueDomainTerms >= 45 ? 36 : uniqueDomainTerms >= 25 ? 25 : 12;
      }
      var cleanStuffPts = hasStuffing ? 5 : 20;
      score = clamp(secGeneralPts + richnessPts + cleanStuffPts, 0, 100);

      if (hasHeading && distinctSkillsCount >= 6 && !hasStuffing) {
        tips.push({ key: "skillsOkGeneral", params: { count: distinctSkillsCount }, tone: "good" });
      }
    }

    if (!hasHeading) {
      tips.push({ key: "skillsSectionMissing", tone: "warn" });
      findings.push({ priority: "important", axisId: "skills", key: "skillsSectionMissing" });
    } else if (distinctSkillsCount < 5) {
      tips.push({ key: "skillsFew", params: { count: distinctSkillsCount }, tone: "warn" });
      findings.push({
        priority: "important",
        axisId: "skills",
        key: "skillsFew",
        params: { count: distinctSkillsCount },
      });
    }

    if (hasStuffing) {
      var listStr = stuffedWords.slice(0, 3).join(", ");
      tips.push({ key: "skillsStuffing", params: { words: listStr }, tone: "warn" });
      findings.push({
        priority: "important",
        axisId: "skills",
        key: "skillsStuffing",
        params: { words: listStr },
      });
    }

    if (tips.length === 0) {
      tips.push({
        key: jdApplicable ? "skillsOkJd" : "skillsOkGeneral",
        params: { count: distinctSkillsCount, percent: jdInfo ? jdInfo.percent : 100 },
        tone: "good",
      });
    }

    return {
      id: "skills",
      weight: 20,
      score: score,
      tips: tips,
      findings: findings,
      jdInfo: jdInfo,
    };
  }

  /* 8.4 المحور الرابع: الهيكل والتنسيق (Structure & Layout — 20%)
     قاعدة صارمة: لا يُطلق حكم سلبي على التنسيق إذا كان الملف منسقاً بشكل سليم! */
  function countDecorativeAndEmoji(text) {
    var emojiCount = 0;
    try {
      var matches = text.match(/\p{Extended_Pictographic}/gu);
      emojiCount = matches ? matches.length : 0;
    } catch (e) {
      var fb = text.match(/[\u2600-\u27BF]|[\uD83C-\uDBFF][\uDC00-\uDFFF]/g);
      emojiCount = fb ? fb.length : 0;
    }
    /* لا نعاقب النقاط القياسية (•) أو الشرطات (-)؛ فقط الرموز الزخرفية والمربعات والأيقونات */
    var decorativeMatches = text.match(/[★☆♦♣♠♥◆◇■□►▶▸◂✓✔✗✘→←↔⇒⇐※§¶]/g) || [];
    return emojiCount + decorativeMatches.length;
  }

  function analyzeStructure(fullText, fileMeta) {
    var layout = (fileMeta && fileMeta.layout) || {};
    var isPartialScan = Boolean(fileMeta && fileMeta.isPartialScan);
    var score = 100;
    var tips = [];
    var findings = [];

    if (isPartialScan) {
      var missingPages = (fileMeta.totalPages || 1) - (fileMeta.pagesWithText || 0);
      score -= 35;
      tips.push({
        key: "structPartialScan",
        params: { count: missingPages, total: fileMeta.totalPages || 1 },
        tone: "warn",
      });
      findings.push({
        priority: "critical",
        axisId: "structure",
        key: "structPartialScan",
        params: { count: missingPages, total: fileMeta.totalPages || 1 },
      });
    }

    if (layout.multiColumn) {
      score -= 22;
      var colKey = layout.type === "pdf" ? "structColumnsPdf" : "structColumnsDocx";
      var colParams = layout.type === "pdf" ? { rows: layout.multiColumnRows || 6 } : undefined;
      tips.push({ key: colKey, params: colParams, tone: "warn" });
      findings.push({ priority: "critical", axisId: "structure", key: colKey, params: colParams });
    }

    if (layout.tablesCount > 0) {
      score -= 18;
      var tblKey = layout.type === "pdf" ? "structTablesPdf" : "structTablesDocx";
      var tblParams = { count: layout.tablesCount };
      tips.push({ key: tblKey, params: tblParams, tone: "warn" });
      findings.push({ priority: "critical", axisId: "structure", key: tblKey, params: tblParams });
    }

    if (layout.textBoxesCount > 0) {
      score -= 18;
      var tbParams = { count: layout.textBoxesCount };
      tips.push({ key: "structTextboxesDocx", params: tbParams, tone: "warn" });
      findings.push({
        priority: "critical",
        axisId: "structure",
        key: "structTextboxesDocx",
        params: tbParams,
      });
    }

    if (layout.headerFooterContactParts && layout.headerFooterContactParts.length > 0) {
      score -= 15;
      var hfKey = layout.type === "pdf" ? "structHeaderFooterPdf" : "structHeaderFooterDocx";
      var hfParams = { details: layout.headerFooterContactParts.join(" / ") };
      tips.push({ key: hfKey, params: hfParams, tone: "warn" });
      findings.push({ priority: "critical", axisId: "structure", key: hfKey, params: hfParams });
    }

    if (layout.fontVariance && layout.fontVariance.hasExcessiveVariance) {
      score -= 15;
      var fvParams = { sizes: layout.fontVariance.summarySizes };
      tips.push({ key: "structFontVariance", params: fvParams, tone: "warn" });
      findings.push({
        priority: "important",
        axisId: "structure",
        key: "structFontVariance",
        params: fvParams,
      });
    }

    if (layout.irregularSpacing) {
      score -= 12;
      var spKey = layout.type === "pdf" ? "structSpacingPdf" : "structSpacingDocx";
      var spParams = { count: layout.emptyParagraphs || 4 };
      tips.push({ key: spKey, params: spParams, tone: "warn" });
      findings.push({ priority: "important", axisId: "structure", key: spKey, params: spParams });
    }

    var doubleSpaces = (fullText.match(/ {3,}|\t{2,}/g) || []).length;
    if (doubleSpaces >= 3) {
      score -= 8;
      tips.push({ key: "structDoubleSpaces", params: { count: doubleSpaces }, tone: "warn" });
      findings.push({
        priority: "nice",
        axisId: "structure",
        key: "structDoubleSpaces",
        params: { count: doubleSpaces },
      });
    }

    var decoCount = countDecorativeAndEmoji(fullText);
    if (decoCount >= 2) {
      score -= Math.min(decoCount * 3, 12);
      tips.push({ key: "structDecorative", params: { count: decoCount }, tone: "warn" });
      findings.push({
        priority: "nice",
        axisId: "structure",
        key: "structDecorative",
        params: { count: decoCount },
      });
    }

    score = clamp(score, 0, 100);

    if (tips.length === 0) {
      tips.push({ key: "structCleanOk", tone: "good" });
    }

    return {
      id: "structure",
      weight: 20,
      score: score,
      tips: tips,
      findings: findings,
    };
  }

  /* 8.5 المحور الخامس: بيانات التواصل (Contact Details — 10%) */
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
    return /(github\.com\/|behance\.net\/|dribbble\.com\/|orcid\.org\/|scholar\.google\.|notion\.site\/|معرض أعمال|موقع شخصي)/i.test(
      text
    );
  }

  function detectCandidateName(sec) {
    var topLines = sec.allLines.slice(0, 6);
    for (var i = 0; i < topLines.length; i += 1) {
      var line = topLines[i].trim();
      if (!line) continue;
      if (/^(?:curriculum vitae|resume|cv|السيره الذاتيه|السيرة الذاتية)$/i.test(normalizeForMatch(line))) {
        continue;
      }
      if (/@|http|www\.|linkedin\.com/i.test(line)) continue;
      if (/\d{4,}/.test(normalizeDigits(line))) continue;
      var words = line.split(/\s+/).filter(Boolean);
      if (words.length >= 2 && words.length <= 5 && /^[\p{L}\s.'-]+$/u.test(line)) {
        return true;
      }
    }
    return false;
  }

  function analyzeContact(fullText, fileMeta, sec) {
    var hfText = (fileMeta && fileMeta.layout && fileMeta.layout.headerFooterText) || "";
    var combinedForSearch = fullText + "\n" + hfText;

    var hasNameInBody = detectCandidateName(sec);
    var hasName = hasNameInBody || Boolean(hfText && hfText.split(/\s+/).length >= 2);

    var emailMatch = combinedForSearch.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
    var hasEmail = Boolean(emailMatch);
    var informalEmail =
      hasEmail && /(cutie|king|queen|prince|princess|love|boss|123456|\d{5,})@/i.test(emailMatch[0]);

    var hasPhone = findPhone(combinedForSearch);
    var hasLinkedInUrl = /linkedin\.com\/(in|pub)\//i.test(combinedForSearch);
    var hasLinkedInWord = /linkedin/i.test(combinedForSearch);
    var hasPortfolio = findPortfolio(combinedForSearch);

    var bodyHasContacts =
      /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(fullText) || findPhone(fullText);

    var score = 0;
    if (hasNameInBody) score += 20;
    else if (hasName) score += 10;

    if (hasPhone) score += 25;

    if (hasEmail) score += informalEmail ? 22 : 30;

    if (hasLinkedInUrl || hasPortfolio) score += 25;
    else if (hasLinkedInWord) score += 12;

    score = clamp(score, 0, 100);

    var tips = [];
    var findings = [];

    if (!hasName) {
      tips.push({ key: "contactNameMissing", tone: "warn" });
      findings.push({ priority: "critical", axisId: "contact", key: "contactNameMissing" });
    }
    if (!hasPhone) {
      tips.push({ key: "contactPhoneMissing", tone: "warn" });
      findings.push({ priority: "critical", axisId: "contact", key: "contactPhoneMissing" });
    }
    if (!hasEmail) {
      tips.push({ key: "contactEmailMissing", tone: "warn" });
      findings.push({ priority: "critical", axisId: "contact", key: "contactEmailMissing" });
    } else if (informalEmail) {
      tips.push({ key: "contactEmailInformal", tone: "info" });
      findings.push({ priority: "nice", axisId: "contact", key: "contactEmailInformal" });
    }

    if (!hasLinkedInUrl && !hasPortfolio) {
      if (hasLinkedInWord) {
        tips.push({ key: "contactLinkPartial", tone: "info" });
        findings.push({ priority: "nice", axisId: "contact", key: "contactLinkPartial" });
      } else {
        tips.push({ key: "contactLinkMissing", tone: "warn" });
        findings.push({ priority: "important", axisId: "contact", key: "contactLinkMissing" });
      }
    }

    if ((hasEmail || hasPhone) && !bodyHasContacts) {
      tips.push({ key: "contactInHeaderWarning", tone: "warn" });
    }

    if (tips.length === 0) {
      tips.push({ key: "contactOk", tone: "good" });
    }

    return {
      id: "contact",
      weight: 10,
      score: score,
      tips: tips,
      findings: findings,
    };
  }

  /* ==========================================================================
     9. التجميع النهائي وحساب النسبة الموزونة (100%)
     ========================================================================== */
  function analyze(cvText, jdText, fileMeta) {
    var words = countWords(cvText);
    var sec = splitSections(cvText);

    var work = analyzeWorkHistory(cvText, sec);
    var education = analyzeEducation(cvText, sec);
    var skills = analyzeSkills(cvText, jdText, sec);
    var structure = analyzeStructure(cvText, fileMeta);
    var contact = analyzeContact(cvText, fileMeta, sec);

    var axes = [work, education, skills, structure, contact];

    var weightedSum = 0;
    axes.forEach(function (axis) {
      axis.status = axis.score >= 85 ? "done" : axis.score >= 65 ? "good" : "improve";
      weightedSum += axis.score * axis.weight;
    });

    var totalScore = clamp(Math.round(weightedSum / 100), 0, 100);
    var level = totalScore >= 82 ? "strong" : totalScore >= 60 ? "mid" : "low";

    /* تجميع الملاحظات حسب الأولوية الثلاثية */
    var priorityGroups = { critical: [], important: [], nice: [] };
    axes.forEach(function (axis) {
      axis.findings.forEach(function (f) {
        if (priorityGroups[f.priority]) {
          priorityGroups[f.priority].push(f);
        }
      });
    });

    var strongAxes = axes.filter(function (a) {
      return a.score >= 80;
    }).length;

    return {
      score: totalScore,
      level: level,
      axes: axes,
      priorityGroups: priorityGroups,
      words: words,
      chars: cvText.replace(/\s+/g, "").length,
      metricsCount: work.metricsCount || 0,
      strongAxes: strongAxes,
      jdInfo: skills.jdInfo,
      fileMeta: fileMeta,
    };
  }

  /* ==========================================================================
     10. عرض النتائج والتقارير ورسالة واتساب
     ========================================================================== */
  function axisTitleKey(id) {
    if (id === "work") return "axisWorkHistory";
    if (id === "education") return "axisEducation";
    if (id === "skills") return "axisSkills";
    if (id === "structure") return "axisStructure";
    return "axisContact";
  }

  function renderParseBanner(fileData) {
    if (!els.parseBanner) return;
    if (!fileData) {
      els.parseBanner.hidden = true;
      return;
    }

    els.parseBanner.classList.remove("is-danger", "is-warn", "is-ok");

    if (fileData.isScanned) {
      els.parseBanner.classList.add("is-danger");
      els.parseBannerTitle.textContent = t("parseScannedTitle");
      els.parseBannerText.textContent = t("parseScannedText");
      els.parseBanner.hidden = false;
      return;
    }

    if (fileData.isPartialScan) {
      els.parseBanner.classList.add("is-warn");
      els.parseBannerTitle.textContent = t("parsePartialTitle");
      els.parseBannerText.textContent = t(
        "parsePartialText",
        formatParams({
          missing: (fileData.totalPages || 1) - (fileData.pagesWithText || 0),
          total: fileData.totalPages || 1,
        })
      );
      els.parseBanner.hidden = false;
      return;
    }

    els.parseBanner.classList.add("is-ok");
    els.parseBannerTitle.textContent = t("parseOkTitle");
    els.parseBannerText.textContent =
      fileData.ext === "docx"
        ? t("parseOkDocxText")
        : t("parseOkText", formatParams({ pages: fileData.totalPages || 1 }));
    els.parseBanner.hidden = false;
  }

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

    if (els.parsePill) {
      var isPartial = Boolean(result.fileMeta && result.fileMeta.isPartialScan);
      els.parsePill.classList.toggle("is-warn", isPartial);
      els.parsePill.textContent = isPartial
        ? t(
            "parsePillWarn",
            formatParams({
              pages: result.fileMeta.pagesWithText || 0,
              total: result.fileMeta.totalPages || 1,
            })
          )
        : t("parsePillOk");
    }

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
    renderJdPanel(result.jdInfo);
    renderPriorityGroups(result.priorityGroups);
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
    var isPartial = Boolean(result.fileMeta && result.fileMeta.isPartialScan);
    var stats = [
      buildStat("statWords", fmtNum(result.words)),
      buildStat("statParseability", t(isPartial ? "statParsePartial" : "statParseReady")),
      buildStat("statMetrics", fmtNum(result.metricsCount)),
      result.jdInfo
        ? buildStat("statJdMatch", fmtNum(result.jdInfo.percent) + "%")
        : buildStat("statAxesDone", fmtNum(result.strongAxes) + " / " + fmtNum(5)),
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
      "axis-card " + (axis.score >= 80 ? "is-done" : "is-improve");

    var head = document.createElement("div");
    head.className = "axis-head";

    var icon = document.createElement("span");
    icon.className = "axis-icon";
    icon.innerHTML = ICONS[axis.id] || ICONS.work;

    var title = document.createElement("h3");
    title.textContent = t(axisTitleKey(axis.id));

    var weightBadge = document.createElement("span");
    weightBadge.className = "axis-weight";
    weightBadge.textContent = t("axisWeightBadge", formatParams({ weight: axis.weight }));

    var chip = document.createElement("span");
    chip.className = "axis-chip";
    chip.textContent = t(
      axis.status === "done"
        ? "axisStatusDone"
        : axis.status === "good"
        ? "axisStatusGood"
        : "axisStatusImprove"
    );

    head.appendChild(icon);
    head.appendChild(title);
    head.appendChild(weightBadge);
    head.appendChild(chip);

    var barRow = document.createElement("div");
    barRow.className = "axis-bar-row";

    var bar = document.createElement("progress");
    bar.className = "ats-progress";
    bar.max = 100;
    bar.value = axis.score;
    bar.setAttribute("aria-hidden", "true");

    var scoreText = document.createElement("span");
    scoreText.className = "axis-score";
    scoreText.textContent = t("axisScoreValue", { score: fmtNum(axis.score) });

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

    return card;
  }

  function renderJdPanel(jdInfo) {
    if (!els.jdPanel) return;
    if (!jdInfo) {
      els.jdPanel.hidden = true;
      return;
    }

    els.jdPanel.hidden = false;
    els.jdPercentBadge.textContent = fmtNum(jdInfo.percent) + "%";
    els.jdBar.value = jdInfo.percent;
    els.jdSummaryText.textContent = t(
      "jdMatchSummary",
      formatParams({
        matched: jdInfo.matchedCount,
        total: jdInfo.total,
        percent: jdInfo.percent,
      })
    );

    var blocks = [];
    if (jdInfo.matched.length) {
      blocks.push(
        buildKeywordBlock(
          t("jdMatchTitle", { count: fmtNum(jdInfo.matchedCount) }),
          jdInfo.matched,
          "match"
        )
      );
    }
    if (jdInfo.missing.length) {
      blocks.push(
        buildKeywordBlock(
          t("jdMissingTitle", { count: fmtNum(jdInfo.missingCount) }),
          jdInfo.missing,
          "miss"
        )
      );
    } else {
      var emptyMsg = document.createElement("p");
      emptyMsg.className = "priority-empty";
      emptyMsg.textContent = t("jdNoneMissing");
      blocks.push(emptyMsg);
    }

    els.jdKeywordsContainer.replaceChildren.apply(els.jdKeywordsContainer, blocks);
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

  function renderPriorityGroups(groups) {
    if (!els.priorityGrid) return;
    var specs = [
      {
        id: "critical",
        cls: "is-critical",
        titleKey: "priorityCriticalTitle",
        subKey: "priorityCriticalSub",
        emptyKey: "priorityEmptyCritical",
      },
      {
        id: "important",
        cls: "is-important",
        titleKey: "priorityImportantTitle",
        subKey: "priorityImportantSub",
        emptyKey: "priorityEmptyImportant",
      },
      {
        id: "nice",
        cls: "is-nice",
        titleKey: "priorityNiceTitle",
        subKey: "priorityNiceSub",
        emptyKey: "priorityEmptyNice",
      },
    ];

    var cards = specs.map(function (spec) {
      var items = (groups && groups[spec.id]) || [];
      var card = document.createElement("article");
      card.className = "priority-card " + spec.cls;

      var head = document.createElement("div");
      head.className = "priority-head";

      var titleWrap = document.createElement("div");
      titleWrap.className = "priority-title-wrap";
      var h4 = document.createElement("h4");
      h4.textContent = t(spec.titleKey);
      var sub = document.createElement("span");
      sub.className = "priority-sub";
      sub.textContent = t(spec.subKey);
      titleWrap.appendChild(h4);
      titleWrap.appendChild(sub);

      var count = document.createElement("span");
      count.className = "priority-count";
      count.textContent = fmtNum(items.length);

      head.appendChild(titleWrap);
      head.appendChild(count);
      card.appendChild(head);

      if (items.length === 0) {
        var empty = document.createElement("p");
        empty.className = "priority-empty";
        empty.textContent = t(spec.emptyKey);
        card.appendChild(empty);
      } else {
        var list = document.createElement("ul");
        list.className = "priority-list";
        items.forEach(function (f) {
          var li = document.createElement("li");
          li.className = "priority-item";

          var tag = document.createElement("span");
          tag.className = "priority-axis-tag";
          tag.textContent = t(axisTitleKey(f.axisId));

          var p = document.createElement("p");
          p.textContent = t(f.key, formatParams(f.params));

          li.appendChild(tag);
          li.appendChild(p);
          list.appendChild(li);
        });
        card.appendChild(list);
      }

      return card;
    });

    els.priorityGrid.replaceChildren.apply(els.priorityGrid, cards);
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

  function collectTopPriorityFindings(result) {
    var combined = []
      .concat(result.priorityGroups.critical || [])
      .concat(result.priorityGroups.important || [])
      .concat(result.priorityGroups.nice || []);
    return combined.slice(0, 4).map(function (f) {
      return "[" + t(axisTitleKey(f.axisId)) + "] " + t(f.key, formatParams(f.params));
    });
  }

  function buildWhatsAppMessage(result) {
    var lines = [];
    lines.push(
      t("waGreeting", {
        score: fmtNum(result.score),
        verdict: verdictText(result),
      })
    );

    if (result.jdInfo) {
      lines.push(t("waJdInfo", { percent: fmtNum(result.jdInfo.percent) }));
    }

    var topFindings = collectTopPriorityFindings(result);
    if (topFindings.length) {
      lines.push("");
      lines.push(t("waFindingsTitle"));
      topFindings.forEach(function (item) {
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
    if (result.jdInfo) {
      lines.push(
        t("reportJdLine", {
          percent: fmtNum(result.jdInfo.percent),
          matched: fmtNum(result.jdInfo.matchedCount),
          total: fmtNum(result.jdInfo.total),
        })
      );
    }
    lines.push("");

    result.axes.forEach(function (axis) {
      lines.push(
        "- " +
          t(axisTitleKey(axis.id)) +
          " (" +
          fmtNum(axis.weight) +
          "%): " +
          t("axisScoreValue", { score: fmtNum(axis.score) })
      );
      axis.tips.forEach(function (tip) {
        lines.push("  • " + t(tip.key, formatParams(tip.params)));
      });
    });

    if (result.jdInfo && result.jdInfo.missing.length) {
      lines.push("");
      lines.push(
        t("reportMissing", {
          list: result.jdInfo.missing
            .slice(0, 10)
            .map(function (i) {
              return i.display;
            })
            .join(", "),
        })
      );
    }

    lines.push("");
    lines.push(t("reportDisclaimer"));
    return lines.join("\n");
  }

  /* ==========================================================================
     11. التفاعل وإدارة الملف واللغة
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
    state.fileMeta = null;
    state.extracting = false;
    if (els.cvFileInput) els.cvFileInput.value = "";
    if (els.cvFileCard) els.cvFileCard.hidden = true;
    if (els.cvDropzone) els.cvDropzone.hidden = false;
    renderParseBanner(null);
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
    renderParseBanner(null);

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
    state.fileMeta = null;
    state.extracting = true;
    showFileCard(file, t("cvExtracting"));
    updateCounter();
    setBusy(true);

    var currentFile = file;
    extractCvData(file)
      .then(function (data) {
        if (state.cvFile !== currentFile) return;
        state.fileMeta = data;
        state.extracting = false;

        if (data.isScanned) {
          state.cvText = "";
          renderParseBanner(data);
          updateCounter();
          setBusy(false);
          showError(t("formErrorScanned"));
          trackUmami("ATS_Scanned_PDF", { pages: data.totalPages });
          return;
        }

        var clean = (data.text || "").slice(0, MAX_CV_LENGTH);
        if (!clean) {
          state.cvText = "";
          updateCounter();
          setBusy(false);
          showError(t("formErrorEmpty"));
          return;
        }

        state.cvText = clean;
        renderParseBanner(data);
        updateCounter();
        setBusy(false);
      })
      .catch(function (error) {
        if (state.cvFile !== currentFile) return;
        state.cvText = "";
        state.fileMeta = null;
        state.extracting = false;
        renderParseBanner(null);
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
    if (state.fileMeta && state.fileMeta.isScanned) {
      showError(t("formErrorScanned"));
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
      return;
    }

    if (words < MIN_CV_WORDS) {
      showError(t("formErrorShort", { words: fmtNum(words) }));
      return;
    }

    var result = analyze(cvText, jdText, state.fileMeta);
    renderResult(result);
    els.results.hidden = false;
    els.staleNote.hidden = true;

    trackUmami("ATS_Scan_Complete", {
      score: result.score,
      fileType: state.fileMeta ? state.fileMeta.ext : "unknown",
      hasJd: Boolean(result.jdInfo),
    });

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

    if (state.fileMeta) renderParseBanner(state.fileMeta);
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
