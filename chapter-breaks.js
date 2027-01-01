/* ==========================================================================
   استوديو فواصل الفصول والرسائل العلمية
   --------------------------------------------------------------------------
   - 13 تصميمًا مأخوذة من ملفات Word الأصلية (خلفية مطبوعة + عنوان يُرسم حيًا).
   - إدخال خانة بخانة: كل فاصل في حقل مستقل، وتظهر خانة جديدة تلقائيًا.
   - معاينة A4 حية تتبع الخانة التي تكتب فيها + تصدير PDF أو Word (صفحة لكل فاصل).
   - خط العناوين قابل للاختيار: Rockwell Condensed أو Cairo أو Times New Roman أو Amiri.
   - إضافة/تعديل تصميم = عنصر واحد داخل مصفوفة DESIGNS.
   - كل شيء يعمل داخل المتصفح؛ لا سيرفر ولا رفع لأي بيانات.
   ========================================================================== */
(function () {
  "use strict";

  /* ========================================================================
     1) الثوابت والإعدادات
     ======================================================================== */
  var WHATSAPP_NUMBER = "201158430402";
  var LANG_KEY = "ko-chapter-lang";

  /* مقاس A4: المعاينة 150DPI، والتصدير 300DPI */
  var PREVIEW_W = 1240;
  var PREVIEW_H = 1754;
  var EXPORT_W = 2480;
  var EXPORT_H = 3508;

  /* هندسة منطقة النص داخل القالب (twips) محوّلة إلى وحدات المعاينة */
  var TITLE_CENTER_X = 590;   /* منتصف منطقة النص أفقيًا (بعد الهوامش غير المتساوية) */
  var TITLE_CENTER_Y = 877;   /* منتصف منطقة النص عموديًا */
  var TITLE_MAX_W = 884;      /* عرض منطقة النص */
  var TITLE_MAX_H = 304;      /* أقصى ارتفاع لكتلة العنوان حتى يبقى داخل المنطقة الآمنة */

  var AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

  /* خيارات خط العنوان. كل خيار يحدد عائلة الخط للنص اللاتيني والعربي
     ومعامل ارتفاع السطر المناسب له. */
  var FONT_OPTIONS = {
    rockwell: {
      ar: '"Rockwell Condensed", "Amiri", "Rokkitt", "Times New Roman", serif',
      en: '"Rockwell Condensed", "Rokkitt", "Rockwell", "Times New Roman", serif',
      lineAr: 1.34,
      lineEn: 1.2,
      label: "Rockwell Condensed"
    },
    cairo: {
      ar: '"Cairo", "Segoe UI", sans-serif',
      en: '"Cairo", "Segoe UI", sans-serif',
      lineAr: 1.5,
      lineEn: 1.36,
      label: "Cairo"
    },
    times: {
      ar: '"Times New Roman", "Amiri", serif',
      en: '"Times New Roman", "Georgia", serif',
      lineAr: 1.42,
      lineEn: 1.26,
      label: "Times New Roman"
    },
    amiri: {
      ar: '"Amiri", "Times New Roman", serif',
      en: '"Amiri", "Times New Roman", serif',
      lineAr: 1.55,
      lineEn: 1.34,
      label: "Amiri"
    }
  };

  function fontKey(value) {
    return FONT_OPTIONS[value] ? value : "rockwell";
  }

  function fontFamily(key, arabic) {
    var opt = FONT_OPTIONS[fontKey(key)];
    return arabic ? opt.ar : opt.en;
  }

  /* أسماء الخطوط كما تُكتب داخل ملف Word. عمود cs هو خط النصوص العربية
     (Complex Script) لأن Word يستخدمه بدل ascii/hAnsi مع الحروف العربية. */
  var WORD_FONTS = {
    rockwell: { ascii: "Rockwell Condensed", cs: "Amiri" },
    cairo: { ascii: "Cairo", cs: "Cairo" },
    times: { ascii: "Times New Roman", cs: "Times New Roman" },
    amiri: { ascii: "Amiri", cs: "Amiri" }
  };

  /* ========================================================================
     2) أنماط العنوان لكل تصميم (مطابقة لخصائص Word الأصلية)
     ======================================================================== */
  var TITLE_STYLES = {
    metal:       { kind: "metal", sizePt: 50, color: "#000000" },
    metalScript: { kind: "metal", sizePt: 50, color: "#000000" },
    plainRed:    { kind: "plain", sizePt: 44, color: "#C00000" }
  };

  /* ========================================================================
     3) التصميمات الـ13
     ======================================================================== */
  var DESIGNS = [
    { id: "double-rule",      n: 1,  cat: "minimal", style: "metal",       name: { ar: "خطان رفيعان",        en: "Fine Double Rule" } },
    { id: "golden-corner",    n: 2,  cat: "classic", style: "metal",       name: { ar: "زخرفة ذهبية",        en: "Golden Corner" } },
    { id: "classic-flourish", n: 3,  cat: "classic", style: "metal",       name: { ar: "زخرفة كلاسيكية",     en: "Classic Flourish" } },
    { id: "medallion",        n: 4,  cat: "classic", style: "metal",       name: { ar: "ميدالية زخرفية",      en: "Ornamental Medallion" } },
    { id: "gold-band",        n: 5,  cat: "special", style: "metal",       name: { ar: "شريط ذهبي",          en: "Gold Band" }, w: 870, cx: 621 },
    { id: "bronze-crest",     n: 6,  cat: "classic", style: "metal",       name: { ar: "زخرفة برونزية",      en: "Bronze Crest" } },
    { id: "side-rule",        n: 7,  cat: "minimal", style: "metal",       name: { ar: "خط جانبي",           en: "Side Rule" }, w: 800, cx: 585 },
    { id: "green-wreath",     n: 8,  cat: "special", style: "metal",       name: { ar: "إكليل أخضر",         en: "Green Wreath" }, w: 780, cx: 639 },
    { id: "golden-frame",     n: 9,  cat: "classic", style: "metalScript", name: { ar: "إطار ذهبي",          en: "Golden Frame" }, w: 780, cx: 622 },
    { id: "classic-band",     n: 10, cat: "classic", style: "metal",       name: { ar: "شريط كلاسيكي",       en: "Classic Band" }, w: 760, cx: 606 },
    { id: "blue-side",        n: 11, cat: "minimal", style: "metal",       name: { ar: "خط أزرق جانبي",      en: "Blue Side Line" } },
    { id: "orange-margin",    n: 12, cat: "modern",  style: "metal",       name: { ar: "عمود برتقالي",       en: "Orange Margin" } },
    { id: "rose-frame",       n: 14, cat: "classic", style: "plainRed",    name: { ar: "إطار زهري",          en: "Rose Frame" }, w: 680, cx: 613 }
  ];

  /* ========================================================================
     4) نصوص الواجهة (عربي / إنجليزي)
     ======================================================================== */
  var I18N = {
    ar: {
      pageTitle: "قسم فواصل الرسالة والرسائل العلمية | Mr/ Karim Osama",
      backHome: "العودة للموقع",
      waShort: "واتساب",
      heroBadge: "تصدير PDF وWord",
      heroTitle1: "قسم فواصل الرسالة",
      heroTitle2: "والرسائل العلمية",
      heroLead: "اكتب كل فاصل في خانته، اختر تصميم الفاصل وخط العنوان، وشاهد معاينة A4 حية تتبع الخانة التي تكتب فيها، ثم نزّل كل الفواصل بصيغة PDF أو Word — كل شيء داخل متصفحك.",
      heroPoint1: "تصميمات فواصل مأخوذة من ملفات Word الأصلية",
      heroPoint2: "خانة لكل فاصل: تظهر التالية تلقائيًا والمعاينة تتبع ما تكتبه",
      heroPoint3: "تصدير PDF أو Word: صفحة A4 لكل فاصل بنفس التصميم",
      heroStatsTitle: "الأداة في أرقام",
      statTemplates: "تصميم فاصل",
      statFormats: "صيغتا تصدير",
      statDpi: "DPI للتصدير",
      heroCardNote: "لا تسجيل، ولا رفع، ولا يُرسل تصميمك لأي سيرفر.",
      toolKicker: "قسم الفواصل",
      toolTitle: "اكتب كل فواصلك خانة بخانة",
      toolSubtitle: "اكتب كل فاصل في خانته، وستظهر خانة جديدة تلقائيًا، واختر التصميم والخط — ثم نزّل الملف بصيغة PDF أو Word.",
      titleLabel: "عناوين الفواصل",
      titlePlaceholder: "المقدمة",
      nextTitlePlaceholder: "الفاصل التالي…",
      removeTitle: "حذف هذا الفاصل",
      addRowBtn: "إضافة فاصل جديد",
      fontLabel: "خط العناوين",
      fontRockwell: "Rockwell Condensed",
      fontCairo: "Cairo",
      fontTimes: "Times New Roman",
      fontAmiri: "Amiri",
      boldLabel: "خط عريض",
      sizeLabel: "حجم النص",
      sizeDown: "تصغير النص",
      sizeUp: "تكبير النص",
      sizeReset: "إعادة حجم النص إلى 100%",
      zoomPreview: "تكبير",
      collapsePreview: "إخفاء",
      expandPreview: "إظهار المعاينة",
      tapToZoom: "اضغط للتكبير",
      zoomModalTitle: "معاينة مكبّرة للفاصل (A4)",
      closeZoom: "إغلاق المعاينة",
      previewActiveAria: "اضغط لتكبير معاينة الفاصل",
      collapseAria: "إخفاء المعاينة مؤقتًا",
      expandAria: "إظهار المعاينة الحية",
      sampleTitle: "الفصل الأول",
      autoHint: "ابدأ بكتابة عنوان الفاصل الأول وستظهر خانة جديدة تلقائيًا لكل فاصل. Enter ينزل سطرًا جديدًا داخل نفس الفاصل، وShift+Enter ينتقل إلى الفاصل التالي.",
      titlesCountOne: "فاصل واحد",
      titlesCountMany: "{n} فواصل",
      pageOf: "صفحة {i} من {n}",
      noTitles: "لا توجد عناوين بعد",
      resetBtn: "إعادة الضبط",
      liveNote: "المعاينة تتحدث تلقائيًا",
      downloadPdf: "تحميل PDF لكل الفواصل",
      downloadWord: "تحميل Word لكل الفواصل",
      waRequest: "اطلب هذا التصميم عبر واتساب",
      exportNote: "ملف واحد بمقاس A4 (210×297 مم) — صفحة لكل فاصل بنفس التصميم. اختر PDF للطباعة المباشرة، أو Word لإدراج الصفحات في رسالتك. يُنزَّل الملف فورًا دون نافذة طباعة.",
      galleryKicker: "مكتبة القوالب",
      galleryTitle: "اختر تصميم الفاصل",
      countTemplates: "{n} تصميمًا",
      catAll: "الكل",
      catClassic: "رسمي وكلاسيك",
      catModern: "مودرن وهندسي",
      catMinimal: "بسيط جدًا",
      catSpecial: "مميز",
      previewKicker: "معاينة حية",
      previewTitle: "معاينة الصفحة",
      previewNote: "المعاينة تعرض الفاصل الذي تكتب فيه؛ ملف PDF أو Word يشمل كل الصفحات بدقة الطباعة.",
      howKicker: "كيف تعمل؟",
      howTitle: "ثلاث خطوات وملف PDF أو Word",
      howLead: "لا تسجيل ولا رفع ملفات؛ التصميم والتصدير يتمان داخل متصفحك.",
      how1Title: "اكتب الفواصل خانة بخانة",
      how1Text: "خانة لكل فاصل، وتظهر التالية تلقائيًا بمجرد الكتابة. Enter لسطر جديد داخل نفس العنوان وShift+Enter للانتقال إلى الفاصل التالي.",
      how2Title: "اختر التصميم والخط",
      how2Text: "تصفّح 13 تصميمًا، واختر خط العنوان من Rockwell أو Cairo أو Times New Roman أو Amiri، وفعّل الخط العريض أو أوقفه. المعاينة تتبع الخانة التي تكتب فيها.",
      how3Title: "نزّل PDF أو Word",
      how3Text: "صفحة A4 لكل عنوان بنفس التصميم، تُنزَّل مباشرة دون نافذة طباعة — PDF للطباعة أو Word للإدراج في الرسالة.",
      noteTitle: "قبل التسليم",
      noteText: "الملف يُنشأ داخل متصفحك بمقاس A4، صفحة لكل فاصل. راجع عدد الصفحات في المعاينة وتأكد من ترتيب العناوين قبل التنزيل؛ PDF جاهز للطباعة وWord جاهز للإدراج في الرسالة.",
      footerAbout: "أدوات مجانية تعمل داخل المتصفح لمساعدة الباحثين على تقديم رسائل علمية أنيقة ومنظمة.",
      footerLinksTitle: "روابط سريعة",
      footerLinkHome: "الموقع الرئيسي",
      footerLinkAts: "فحص جاهزية السيرة ATS",
      footerLinkCv: "نموذج بيانات السيرة",
      footerContactTitle: "تواصل مباشر",
      footerContactText: "محتاج تعديلًا خاصًا على الفاصل أو تنسيق الرسالة كاملة؟",
      footerWa: "تواصل عبر واتساب",
      footerRights: "جميع الحقوق محفوظة.",
      toastPdfPrep: "جارٍ تجهيز {n} صفحة PDF...",
      toastPdfDone: "تم تحميل ملف PDF ({n} صفحة)",
      toastWordPrep: "جارٍ تجهيز {n} صفحة Word...",
      toastWordDone: "تم تحميل ملف Word ({n} صفحة)",
      toastEmpty: "اكتب عنوان فاصل واحد على الأقل",
      toastPdfFail: "تعذّر إنشاء ملف PDF — جرّب متصفحًا آخر.",
      toastWordFail: "تعذّر إنشاء ملف Word — جرّب متصفحًا آخر.",
      toastWordImages: "نزل الملف كصور (تعذّر استخدام قالب التعديل) — حدّث الصفحة أو جرّب Chrome/Edge.",
      toastLibFail: "تعذّر تحميل مولّد PDF — تحقق من اتصال الإنترنت.",
      waHeader: "مرحبًا أستاذ كريم، أرغب في طلب تصميم فاصل فصل لرسالتي العلمية:",
      waTemplate: "التصميم",
      waFont: "الخط",
      waWeight: "سماكة الخط",
      waBold: "عريض",
      waRegular: "عادي",
      waCount: "عدد الفواصل",
      waTitle: "أول عنوان",
      waLanguage: "لغة العنوان",
      waFooter: "أرفقت لكم لقطة من المعاينة، وأحتاج مراجعة الفواصل قبل الطباعة.",
      mergeKicker: "دمج ذكي داخل المتصفح",
      mergeTitle: "أدرج فواصل الرسالة تلقائيًا داخل ملف PDF",
      mergeLead: "ارفع ملف الرسالة كاملًا، وسيقرأ pdf.js النصوص وإحداثياتها للعثور على الهيدر العلوي والعناوين العلوية، ثم تراجع كل موضع وتنزّل الرسالة مدموجة بالفواصل — دون رفع الملف لأي سيرفر.",
      mergeBadge1: "قراءة دقيقة بـ pdf.js",
      mergeBadge2: "مراجعة وتعديل يدوي كامل",
      mergeBadge3: "صفحاتك الأصلية دون تغيير",
      mergeStep1: "أسماء الفواصل",
      mergeTitlesLabel: "كل فاصل في سطر",
      mergeTitlesPlaceholder: "المقدمة\nمراجعة الأدبيات\nهدف الدراسة\nالموضوعات والطرق",
      mergeTitlesHint: "اكتب كل فاصل في سطر بنفس ترتيب الرسالة، أو استخدم الاكتشاف التلقائي من ملف الرسالة في الخطوة الثانية. المطابقة مرنة بالعربية والإنجليزية وتتجاهل التشكيل وعلامات الترقيم، وسنقترح تصحيحًا تلقائيًا إن لاحظنا خطأً في أي عنوان.",
      mergeFromStudio: "استخدم عناوين قسم الفواصل",
      mergeStep2: "ملف الرسالة PDF",
      mergePdfOnly: "PDF فقط",
      mergeFileAria: "اختر ملف الرسالة PDF",
      mergeDropTitle: "اسحب ملف PDF هنا",
      mergeDropOr: "أو",
      mergeDropBtn: "اختر ملف PDF",
      mergeDropNote: "تتم المعالجة داخل المتصفح ولا يُرفع الملف لأي سيرفر",
      mergeStep3: "تصميم صفحة الفاصل",
      mergeDesignLabel: "القالب",
      mergeFontLabel: "الخط",
      mergeWrapLabel: "التفاف العنوان",
      mergeWrapAuto: "تلقائي (أسطر أقصى 3)",
      mergeWrapOne: "سطر واحد دائمًا",
      mergeWrapTwo: "سطران كحد أقصى",
      mergeWrapHint: "«سطر واحد» يقلّل حجم الخط تلقائيًا حتى لا يتجزأ العنوان؛ «تلقائي» يدول على عدد أسطر أقصى حسب البداية.",
      mergeColorLabel: "لون العنوان",
      mergeColorOn: "لون مخصص",
      mergeColorAria: "اختر لون عنوان الفاصل",
      mergeBoldLabel: "سماكة الخط",
      mergeBoldOn: "خط عريض",
      mergeLogoLabel: "شعار (اختياري)",
      mergeLogoChoose: "اختر صورة",
      mergeLogoClear: "إزالة",
      mergeNoLogo: "لا يوجد شعار",
      mergePreviewTitle: "معاينة الفاصل",
      mergePreviewAria: "معاينة تصميم الفاصل",
      mergePreviewSample: "الفصل الأول",
      mergeStyleHint: "يُولّد كل فاصل بنفس مقاس واتجاه الصفحة التي يسبقها بجودة 300DPI، وتظل صفحات الرسالة الأصلية كما هي تمامًا.",
      mergeScanBtn: "افحص الرسالة وحدد المواضع تلقائيًا",
      mergeAutoDetect: "اكتشف الفواصل التي تحتاجها الرسالة",
      mergeAutoDetectHint: "سنعرض لك أولًا كل بدايات الأقسام التي رصدناها، فتحذف ما لا تحتاجه ثم ترتّب الباقي داخل الرسالة.",
      mergeAutoKicker: "اقتراح تلقائي",
      mergeAutoTitle: "الفواصل التي تحتاجها الرسالة",
      mergeAutoHint: "احذف أي فاصل لا تحتاجه، ثم رتّب الباقي داخل الرسالة. يمكنك تعديل الأسماء والصفحات بعد ذلك من جدول المراجعة.",
      mergeAutoEmpty: "لم نعثر على عناوين أقسام واضحة في هذا الملف — اكتب الفواصل يدويًا في الخطوة الأولى.",
      mergeAutoConfirm: "رتّب هذه الفواصل داخل الرسالة",
      mergeAutoRestore: "استعادة المحذوف",
      mergeAutoCancel: "إلغاء",
      mergeAutoDetecting: "جارٍ تحليل الرسالة واكتشاف الفواصل…",
      mergeAutoFound: "وجدنا {n} فاصلًا محتملًا — احذف ما لا تحتاجه ثم أكّد الترتيب.",
      mergeAutoNone: "لم نعثر على فواصل واضحة — يمكنك كتابة الأسماء يدويًا.",
      mergeAutoApplied: "تم ترتيب {n} فاصل داخل الرسالة — راجع المواضع ثم نزّل الملف.",
      mergeAutoNeedFile: "ارفع ملف الرسالة PDF أولًا.",
      mergeAutoRestored: "تمت استعادة كل الاقتراحات.",
      mergeAutoCount: "{n} مقترح",
      mergeAutoPage: "صفحة {n}",
      mergeAutoRemove: "حذف الفاصل المقترح {name}",
      mergeAutoSourceCanonical: "اسم قسم",
      mergeAutoSourceChapter: "عنوان فصل",
      mergeAutoSourceHeading: "عنوان بارز",
      mergeAutoSourceHeader: "هيدر متكرر",
      mergeAutoSourceLabel: "مصدر التقاط العناوين",
      mergeAutoSourceBoth: "تلقائي شامل (الفهرس + الهيدر + العنوان العلوي)",
      mergeAutoSourceTocOption: "أول فهرس في الرسالة (فهرس العناوين الرئيسية)",
      mergeAutoSourceToc: "فهرس الرسالة",
      mergeAutoSourceHeaderOption: "الهيدر فقط",
      mergeAutoSourceCenterOption: "العنوان العلوي في المنتصف فقط",
      mergeAutoSourceHint: "الوضع التلقائي الشامل يقرأ أول فهرس في الرسالة (فهرس العناوين الرئيسية) ثم يستكمل بالعناوين الظاهرة في شريط الهيدر أو في منتصف أعلى الصفحة، فلا يفوته عنوان رئيسي في منتصف الرسالة. ويمكنك أيضًا الالتقاط من الفهرس وحده أو الهيدر وحده أو منتصف أعلى الصفحة وحده. لكل عنوان فاصل واحد فقط حسب أول ظهور صحيح.",
      mergeAutoTocNotFound: "لم نعثر على فهرس رئيسي (جدول محتويات) واضح في صفحات الرسالة — اختر مصدر التقاط آخر (الهيدر أو العنوان العلوي) أو اكتب العناوين يدويًا.",
      mergeAutoTocEmpty: "وُجد الفهرس الرئيسي لكن تعذّرت مطابقة عناوينه بصفحات الرسالة — جرّب المصدر التلقائي الشامل أو الهيدر أو العنوان العلوي، أو عدّل الصفحات بعد الالتقاط.",
      mergeAutoPagePrefix: "صفحة",
      mergeAutoPageAria: "رقم صفحة الفاصل {name}",
      mergeEmbedFontLabel: "تضمين خط الفاصل في PDF (تلقائي أو ملف مخصص)",
      mergeFontChoose: "اختر ملف خط .ttf / .otf / .woff / .woff2",
      mergeFontClear: "إزالة الخط المرفوع",
      mergeFontNone: "لم يُرفع ملف خط مخصص",
      mergeFontHint: "تُستخدم ملفات الخطوط الموجودة في المشروع تلقائيًا (مثل fonts/Rockwell-Condensed.ttf وCairo-Regular.ttf وtimes.ttf وAmiri.ttf) وتُضمَّن في PDF بنفس الشكل. يمكنك أيضًا رفع ملف .ttf/.otf/.woff/.woff2 مخصص ليحل محل خط المشروع.",
      mergeFontLoaded: "تم تحميل الخط المرفوع «{name}» وسيُستخدم في المعاينة ويُضمَّن داخل PDF بنفس الشكل.",
      mergeFontCustomOn: "الخط المرفوع «{name}» محمَّل وجاهز — يُستخدم في المعاينة ويُضمَّن في PDF بنفس الشكل.",
      mergeFontProjectOn: "خط «{label}» مفعّل تلقائيًا بنفس خط وتأثير تصدير {file} المستقل.",
      mergeFontLoading: "جارٍ فحص وتحميل ملف خط «{label}» من المشروع…",
      mergeFontFallback: "تعذّر تحميل ملف خط «{label}» من المشروع — سيُستخدم خط النظام الاحتياطي ولن يُضمَّن الخط في PDF. ارفع ملف .ttf/.otf لضمان التطابق.",
      mergeFontEmbeddedOk: "تم تضمين الخط «{name}» داخل PDF بنجاح.",
      mergeFontEmbedRaster: "تم تحميل الخط «{name}» واستُخدم لرسم عناوين PDF بدقة عالية بنفس ملف الخط (تعذّر تضمينه كنص متجهي).",
      mergeFontRockwellLocal: "Rockwell Condensed متاح على هذا الجهاز — يُفضّل ملف المشروع لضمان التطابق.",
      mergeFontRockwellMissing: "تعذّر تحميل ملف خط Rockwell Condensed — سيُستخدم خط النظام الاحتياطي. ارفع ملف الخط (.ttf/.otf) لضمان التطابق الكامل.",
      mergeFontLocalOther: "لم يُحمَّل ملف خط المشروع لهذا الاختيار — سيُستخدم خط النظام الاحتياطي. ارفع ملف .ttf/.otf لتضمينه داخل PDF.",
      mergeToastFontBig: "ملف الخط كبير — الحد الأقصى 8 ميجابايت",
      mergeToastFontType: "اختر ملف خط صالحًا بصيغة .ttf أو .otf أو .woff أو .woff2",
      mergeToastFontFail: "تعذّر قراءة ملف الخط — تأكد أنه ملف خط سليم.",
      mergeFontEmbedFail: "تعذّر تضمين ملف الخط داخل PDF — استُخدم الخط المحمَّل لرسم الصفحة بدقة عالية بنفس الملف.",
      mergeCaptureHeader: "الهيدر",
      mergeCaptureCenter: "منتصف أعلى الصفحة",
      mergeCaptureHeading: "عنوان علوي",
      mergeAllowRepeat: "السماح بتكرار نفس العنوان (اختياري)",
      mergeAllowRepeatHint: "بدون هذا الخيار يُضاف فاصل واحد فقط لكل عنوان، ويُتجاهل أي تكرار تلقائي في الهيدر أو الصفحات التالية.",
      mergeToastDuplicate: "نفس العنوان موجود بالفعل — عدّل الاسم أو فعّل «السماح بتكرار نفس العنوان».",
      mergeDuplicateRemoved: "تم تجاهل {n} فاصل مكرر بنفس العنوان.",
      mergeReviewKicker: "قبل الدمج",
      mergeReviewTitle: "مراجعة مواضع الفواصل",
      mergeReviewHint: "عدّل الصفحة أو الاسم، وأضف أي فاصل لم يُرصد يدويًا.",
      mergeReviewEmpty: "ارفع الرسالة، ثم اكتشف الفواصل تلقائيًا أو اكتبها يدويًا، واضغط «افحص الرسالة» لعرض المواضع هنا.",
      mergeReviewNoRows: "لا توجد فواصل في الجدول — أضف فاصلًا من القائمة أو يدويًا.",
      mergeColName: "اسم الفاصل",
      mergeColPage: "صفحة الإدراج",
      mergeColSource: "مصدر الرصد",
      mergeColActions: "حذف",
      mergeAddTitle: "إضافة فاصل يدويًا",
      mergeAddNamePlaceholder: "اسم الفاصل",
      mergeAddNameAria: "اسم الفاصل الجديد",
      mergeAddPagePlaceholder: "الصفحة",
      mergeAddPageAria: "رقم صفحة الفاصل الجديد",
      mergeAddBtn: "إضافة",
      mergeDownload: "تحميل الرسالة مدمجة بالفواصل (PDF)",
      mergeDownloadNote: "لن تتغير نصوص صفحات الرسالة أو تنسيقها؛ تُضاف صفحات الفواصل فقط قبل بداية كل قسم.",
      mergePrivacy: "ملفك لا يغادر جهازك.",
      mergeNoNames: "لا توجد أسماء بعد",
      mergeOneDivider: "فاصل واحد",
      mergeManyDividers: "{n} فواصل",
      mergeFileMeta: "{pages} صفحة • {size} • {paper}",
      mergePaperA4: "A4",
      mergePaperA5: "A5",
      mergePaperA3: "A3",
      mergePaperLetter: "Letter",
      mergePaperCustom: "{w}×{h} مم",
      mergeOrientationPortrait: "طولي",
      mergeOrientationLandscape: "عرضي",
      mergeLoadingFile: "جارٍ فتح ملف PDF…",
      mergeFileReady: "الملف جاهز — {pages} صفحة. اكتشف الفواصل تلقائيًا أو اكتبها يدويًا ثم افحص الرسالة.",
      mergeScanning: "جارٍ قراءة الصفحة {i} من {n}…",
      mergeScanDone: "تم رصد {found} من {total}. راجع الصفحات ثم نزّل الملف المدمج.",
      mergeScanNone: "لم يُرصد أي فاصل تلقائيًا — أضف المواضع يدويًا من الجدول.",
      mergeScanStale: "تغيّرت الأسماء — أعد الفحص لتحديث الجدول.",
      mergeBuilding: "جارٍ تجهيز الفاصل {i} من {n}…",
      mergeMerging: "جارٍ دمج صفحات الرسالة…",
      mergeDone: "تم إنشاء الملف ({n} صفحة فاصل داخل {total} صفحة).",
      mergeDoneWithBlanks: "تم إنشاء الملف ({n} فاصل و{b} صفحة بيضاء داخل {total} صفحة).",
      mergeDoneReordered: "تم إنشاء الملف بترتيب الصفحات المعدّل ({total} صفحة).",
      mergeToastNoTitles: "اكتب اسم فاصل واحد على الأقل",
      mergeToastNoFile: "ارفع ملف الرسالة PDF أولًا",
      mergeToastPdfOnly: "الملف يجب أن يكون PDF",
      mergeToastTooBig: "الملف كبير جدًا — الحد الأقصى 120 ميجابايت",
      mergeToastPassword: "الملف محمي أو مشفّر — افتحه واطبعه كـ PDF (أو أزل الحماية) ثم أعد المحاولة",
      mergeToastLibFail: "تعذّر تحميل مكتبة قراءة PDF — تحقق من الاتصال.",
      mergeToastScanFail: "تعذّرت قراءة الملف — تأكد أنه ليس محميًا بكلمة مرور.",
      mergeToastFileUrl: "المتصفح يمنع قراءة PDF عند فتح الصفحة من الملف مباشرة — افتحها من الموقع المنشور أو عبر خادم محلي ثم أعد المحاولة.",
      mergeToastMergeFail: "تعذّر دمج الملف — جرّب ملفًا آخر أو متصفحًا مختلفًا.",
      mergeToastPageInvalid: "أدخل رقم صفحة صحيحًا لكل فاصل",
      mergeToastAddName: "اكتب اسم الفاصل الجديد",
      mergeToastLogoFail: "تعذّر تحميل صورة الشعار",
      mergeToastLogoBig: "صورة الشعار كبيرة — الحد الأقصى 5 ميجابايت",
      mergeSourceHeader: "هيدر علوي",
      mergeSourceCenter: "عنوان في المنتصف",
      mergeSourceHeading: "عنوان كبير",
      mergeSourceManual: "إضافة يدوية",
      mergeSourceEdited: "تعديل يدوي",
      mergeSourceMissing: "لم يُرصد",
      mergeSummaryReady: "جاهز للدمج: {n} فاصل قبل {pages} صفحة.",
      mergeSummaryReadyWithBlanks: "جاهز للدمج: {n} فاصل و{b} صفحة بيضاء داخل {total} صفحة.",
      mergeSummaryReordered: "جاهز للتنزيل: تم تعديل ترتيب الصفحات ({total} صفحة).",
      mergeSummaryMissing: "حدد صفحة صحيحة لـ {n} فاصل قبل الدمج.",
      mergeDividerFallback: "فاصل",
      mergeRemoveAria: "حذف الفاصل {name}",
      mergePageAria: "صفحة إدراج الفاصل {name}",
      mergeNameAria: "اسم الفاصل {name}",
      heroJumpMerge: "أدرج فواصل رسالتك داخل PDF تلقائيًا",
      heroJumpStudio: "قسم الفواصل",
      heroJumpHint: "ارفع ملف الرسالة، وسنرصد بدايات الأقسام ونعرض لك معاينة الفواصل داخل الملف قبل التنزيل.",
      mergeDesignDefaultBadge: "الشكل الافتراضي",
      mergeDesignChangeBtn: "تغيير الشكل",
      mergeDesignHideBtn: "إخفاء الأشكال",
      mergeUnifiedTitle: "نظام موحّد لجميع الفواصل",
      mergeGlobalScaleLabel: "حجم خط العنوان",
      mergeApplyUnifiedBtn: "تطبيق على كل الفواصل",
      mergeUnifiedHint: "اضبط حجم الخط وعدد السطور (سطر واحد أو سطرين) ثم اضغط «تطبيق على كل الفواصل» لتوحيد جميع الفواصل دفعة واحدة.",
      mergeUnifiedApplied: "تم تطبيق النظام الموحّد (حجم الخط {scale}% • {wrap}) على جميع الفواصل ({n}).",
      mergeUnifiedSaved: "تم حفظ النظام الموحّد ({scale}% • {wrap}) وسيُطبّق على كل الفواصل.",
      mergeDownloadWord: "تحميل الفواصل فقط بصيغة Word (للتعديل)",
      mergePreviewDownloadWord: "تحميل الفواصل فقط (Word)",
      mergeWordPrep: "جارٍ تجهيز {n} فاصل بصيغة Word قابل للتعديل…",
      mergeWordDone: "تم تحميل ملف Word للفواصل ({n} فاصل قابل للتعديل).",
      mergeWordNoItems: "لا توجد فواصل مرتّبة للتنزيل بصيغة Word بعد.",
      mergePreviewNameHint: "اضغط Enter في أي مكان لتقسيم العنوان على سطرين أو أكثر",
      mergeProgressTitle: "جارٍ تجهيز الرسالة بالفواصل…",
      mergeProgressWordTitle: "جارٍ تجهيز ملف Word للفواصل…",
      mergeProgressReading: "جارٍ قراءة صفحات الرسالة الأصلية…",
      mergeProgressStep1: "قراءة الملف",
      mergeProgressStep2: "تجهيز الفواصل",
      mergeProgressStep3: "الحفظ والتنزيل",
      mergeProgressDone: "اكتمل التجهيز! جارٍ بدء التنزيل…",
      mergePreviewOpen: "معاينة الفواصل داخل الرسالة",
      mergePreviewKicker: "قبل التنزيل",
      mergePreviewTitle: "معاينة الفواصل داخل الرسالة",
      mergePreviewHint: "هذه هي صفحات الملف النهائي كما ستُحمَّل تمامًا. عدّل اسم الفاصل أو رقم صفحته من البطاقة ثم اضغط «تحديث المعاينة» لترى النتيجة.",
      mergePreviewEmpty: "لا توجد صفحات لعرضها.",
      mergePreviewRefresh: "تحديث المعاينة",
      mergePreviewDownload: "تحميل الملف النهائي",
      mergePreviewCloseAria: "إغلاق المعاينة",
      mergePreviewBuilding: "جارٍ تجهيز معاينة الملف…",
      mergePreviewRendering: "جارٍ عرض الصفحات…",
      mergePreviewReady: "المعاينة جاهزة — {n} فاصل داخل {total} صفحة. راجعها ثم نزّل الملف.",
      mergePreviewReadyWithBlanks: "المعاينة جاهزة — {n} فاصل • {b} صفحة بيضاء داخل {total} صفحة. راجعها ثم نزّل الملف.",
      mergePreviewStale: "تغيّر النص أو التنسيق أو المواضع — اضغط «تحديث المعاينة» أو نزّل الملف مباشرة.",
      mergePreviewPageTag: "صفحة {n}",
      mergePreviewTagDivider: "فاصل",
      mergePreviewTagOriginal: "صفحة أصلية",
      mergePreviewTagBlank: "صفحة بيضاء",
      mergePreviewBlankWatermark: "صفحة بيضاء فارغة",
      mergePreviewOrigSourceTag: "الأصل ص {n}",
      mergePreviewNameLabel: "اسم الفاصل",
      mergePreviewPageLabel: "يُدرج قبل صفحة",
      mergePreviewWrapLabel: "سطور العنوان",
      mergePreviewScaleLabel: "حجم الخط",
      mergeRowWrapInherit: "حسب الإعداد العام",
      mergeRowWrapAria: "التفاف السطور للفاصل {name}",
      mergeRowScaleDown: "تصغير خط الفاصل",
      mergeRowScaleUp: "تكبير خط الفاصل",
      mergeRowScaleReset: "إعادة حجم خط الفاصل إلى 100%",
      mergePreviewCanvasAria: "صفحة {n} من الملف النهائي",
      mergePreviewModeGrid: "عرض الشبكة",
      mergePreviewModeSpread: "نظام صفحتين",
      mergePreviewModeReader: "قراءة الرسالة",
      mergePreviewJumpDividerLabel: "انتقال لفاصل",
      mergePreviewJumpDividerPlaceholder: "اختر فاصلًا…",
      mergePreviewJumpPageLabel: "صفحة أصلية",
      mergePreviewJumpGo: "اذهب",
      mergePreviewFilterAll: "كل الصفحات",
      mergePreviewFilterAround: "الفواصل وما حولها",
      mergePreviewFilterDividers: "الفواصل فقط",
      mergePreviewSizeSm: "صغير",
      mergePreviewSizeMd: "متوسط",
      mergePreviewSizeLg: "كبير",
      mergePreviewAddTitle: "إضافة فاصل زيادة داخل الرسالة:",
      mergePreviewAddNamePlaceholder: "اكتب اسم الفاصل الجديد…",
      mergePreviewBeforePage: "قبل صفحة",
      mergePreviewAddSubmit: "+ إضافة فاصل",
      mergePreviewAddBlankBtn: "+ صفحة بيضاء فارغة",
      mergePreviewAddBlankBefore: "+ صفحة بيضاء قبلها",
      mergePreviewAddBlankAfter: "+ صفحة بيضاء بعدها",
      mergePreviewAddBlankShort: "+ صفحة بيضاء",
      mergePreviewBlankAdded: "تمت إضافة صفحة بيضاء فارغة في الموضع {n}.",
      mergePreviewBlankRemoved: "تم حذف الصفحة البيضاء.",
      mergePreviewRemoveBlankAria: "حذف الصفحة البيضاء",
      mergePreviewPageMoved: "تم نقل الصفحة إلى الموضع {n}.",
      mergePreviewMoveSlotPrev: "تحريك الصفحة للخلف (يسارًا)",
      mergePreviewMoveSlotNext: "تحريك الصفحة للأمام (يمينًا)",
      mergePreviewDragPageHint: "اضغط واسحب بالماوس لنقل الصفحة لأي مكان في الرسالة، أو انقر للقراءة",
      mergePreviewDropAtPos: "النقل إلى الموضع {n}",
      mergePreviewReaderPosLabel: "ترتيب الصفحة في الرسالة",
      mergePreviewReaderBlankHint: "صفحة بيضاء فارغة تمامًا عند التصدير — يمكنك نقلها لأي موضع أو حذفها.",
      mergePreviewSpreadZoomLabel: "البُعد",
      mergePreviewSpreadZoomOut: "تصغير العرض لرؤية صفحات أكثر من بعيد",
      mergePreviewSpreadZoomIn: "تكبير العرض",
      mergePreviewInsertHint: "اضغط على أي صفحة ثم زر Insert لإضافة صفحة بيضاء بعدها",
      mergePreviewInsertNeedSelect: "اضغط على أي صفحة أولًا ثم اضغط زر Insert لإضافة صفحة بيضاء بعدها.",
      mergePreviewReaderPrev: "السابقة",
      mergePreviewReaderNext: "التالية",
      mergePreviewOpenReader: "قراءة الصفحة",
      mergePreviewMoveBack2: "تقديم الفاصل صفحتين للخلف",
      mergePreviewMoveBack1: "تقديم الفاصل صفحة للخلف",
      mergePreviewMoveFwd1: "تأخير الفاصل صفحة للأمام",
      mergePreviewMoveFwd2: "تأخير الفاصل صفحتين للأمام",
      mergePreviewSwapUp: "تقديم الترتيب",
      mergePreviewSwapDown: "تأخير الترتيب",
      mergePreviewAddAfter: "+ فاصل بعده",
      mergePreviewAddBeforeHere: "+ فاصل قبل هذه الصفحة",
      mergePreviewAddConfirm: "إضافة",
      mergePreviewAddCancel: "إلغاء",
      mergePreviewDividerAdded: "تمت إضافة الفاصل «{name}» قبل الصفحة {n}.",
      mergePreviewDividerMoved: "تم نقل الفاصل «{name}» ليُدرج قبل الصفحة {n}.",
      mergePreviewMovedOrder: "تم تبديل ترتيب الفواصل المتتالية على الصفحة {n}.",
      mergePreviewDragHandle: "اسحب للنقل",
      mergePreviewDragHint: "اضغط واسحب بالماوس لنقل الفاصل لأي مكان في الرسالة، أو انقر للقراءة",
      mergePreviewDropBefore: "سيُدرج قبل صفحة {n}",
      mergePreviewDropReorder: "إعادة ترتيب قبل صفحة {n}",
      mergePreviewScrollTop: "التمرير لأعلى الرسالة",
      mergePreviewScrollBottom: "التمرير لأسفل الرسالة",
      mergePreviewReaderOrigHint: "يمكنك تحديد ونسخ أي نص من الصفحة بالماوس، أو إضافة فاصل جديد قبلها مباشرة.",
      mergePreviewSelectTextHint: "حدد أي نص بالماوس لنسخه أو إضافته كفاصل، واستخدم «اسحب للنقل» لتحريك الصفحة",
      mergePreviewSelCopy: "نسخ النص",
      mergePreviewSelAdd: "إضافة كفاصل هنا",
      mergePreviewSelAddPage: "فاصل قبل ص {n}",
      mergePreviewSelCopied: "تم نسخ النص — يمكنك لصقه الآن في خانة الفاصل.",
      mergePreviewSelCopyFail: "اضغط Ctrl+C لنسخ النص المحدد.",
      mergePreviewReaderDivHint: "عدّل اسم الفاصل أو حرّكه للخلف أو للأمام بحرية — التغيير يظهر فورًا.",
      mergePreviewDividersHere: "الفواصل المدرجة قبل هذه الصفحة:",
      mergeSuggestTitle: "تصحيح مقترح",
      mergeSuggestApply: "تطبيق التصحيح",
      mergeSuggestDismiss: "تجاهل",
      mergeSuggestApplied: "تم تطبيق التصحيح على اسم الفاصل.",
      mergeSuggestReasonWord: "كلمة «{from}» تظهر في الصفحة {n} بصيغة «{to}»",
      mergeSuggestReasonCanonical: "قريب من اسم قسم شائع في الرسائل: «{text}»",
      mergeSuggestReasonCanonicalWord: "كلمة «{from}» قريبة من اسم قسم شائع: «{to}»",
      mergeSuggestReasonDuplicate: "يوجد تكرار غير مقصود في العنوان.",
      mergeSuggestReasonClean: "تنسيق العنوان فيه مسافات أو رموز زائدة.",
      mergeTitleSuggestHeading: "تحقق تلقائي من العناوين",
      mergeToastMergeMemory: "الملف كبير على ذاكرة المتصفح — أغلق التبويبات الأخرى أو قسّم الرسالة ثم أعد المحاولة.",
      mergeToastMergeUnsupported: "تعذّر نسخ صفحات هذا الملف كما هي — قد يكون تالفًا أو محميًا. جرّب حفظه من برنامج آخر ثم أعد المحاولة.",
      mergeToastArtFail: "تعذّر تحميل قالب الفاصل — تحقق من الاتصال بالإنترنت ثم أعد المحاولة.",
      mergeToastDownloadBlocked: "منع المتصفح بدء التنزيل — اسمح بالتنزيلات لهذا الموقع ثم أعد المحاولة.",
      defaultTitle: "المقدمة"
    },

    en: {
      pageTitle: "Thesis Dividers Section | Mr/ Karim Osama",
      backHome: "Back to site",
      waShort: "WhatsApp",
      heroBadge: "PDF and Word export",
      heroTitle1: "Thesis Dividers Section",
      heroTitle2: "for Academic Theses",
      heroLead: "Type each break in its own field, choose a design and a title font, watch a live A4 preview that follows what you type, then download all breaks as PDF or Word — all inside your browser.",
      heroPoint1: "Divider designs crafted from original Word templates",
      heroPoint2: "One field per break: the next appears automatically and the preview follows it",
      heroPoint3: "PDF or Word export: an A4 page per break in the same design",
      heroStatsTitle: "Tool at a glance",
      statTemplates: "Break designs",
      statFormats: "Export formats",
      statDpi: "DPI export",
      heroCardNote: "No sign-up, no uploads, nothing is sent to any server.",
      toolKicker: "Dividers Section",
      toolTitle: "Type your breaks field by field",
      toolSubtitle: "Write each break in its own field, a new one appears automatically, pick a design and a font — then download PDF or Word.",
      titleLabel: "Break titles",
      titlePlaceholder: "Introduction",
      nextTitlePlaceholder: "Next break…",
      removeTitle: "Remove this break",
      addRowBtn: "Add another break",
      fontLabel: "Title font",
      fontRockwell: "Rockwell Condensed",
      fontCairo: "Cairo",
      fontTimes: "Times New Roman",
      fontAmiri: "Amiri",
      boldLabel: "Bold title",
      sizeLabel: "Text size",
      sizeDown: "Decrease text size",
      sizeUp: "Increase text size",
      sizeReset: "Reset text size to 100%",
      zoomPreview: "Zoom",
      collapsePreview: "Hide",
      expandPreview: "Show preview",
      tapToZoom: "Tap to zoom",
      zoomModalTitle: "Full-size break preview (A4)",
      closeZoom: "Close preview",
      previewActiveAria: "Click to enlarge break preview",
      collapseAria: "Temporarily hide preview",
      expandAria: "Show live preview",
      sampleTitle: "Chapter One",
      autoHint: "Start typing the first break and a new field appears automatically for the next one. Enter adds a new line inside the same break, and Shift+Enter moves to the next break.",
      titlesCountOne: "1 break",
      titlesCountMany: "{n} breaks",
      pageOf: "Page {i} of {n}",
      noTitles: "No titles yet",
      resetBtn: "Restore defaults",
      liveNote: "Preview updates automatically",
      downloadPdf: "Download PDF for all breaks",
      downloadWord: "Download Word for all breaks",
      waRequest: "Request this design on WhatsApp",
      exportNote: "One A4 file (210×297 mm) — a page per break in the same design. Choose PDF for direct printing or Word to insert the pages into your thesis. The file downloads immediately with no print dialog.",
      galleryKicker: "Template library",
      galleryTitle: "Choose the break design",
      countTemplates: "{n} designs",
      catAll: "All",
      catClassic: "Classic academic",
      catModern: "Modern geometric",
      catMinimal: "Minimalist",
      catSpecial: "Signature",
      previewKicker: "Live preview",
      previewTitle: "Page preview",
      previewNote: "The preview shows the break you are typing; the PDF or Word file includes every page at print resolution.",
      howKicker: "How it works",
      howTitle: "Three steps and PDF or Word",
      howLead: "No sign-up and no file uploads; design and export happen in your browser.",
      how1Title: "Type the breaks field by field",
      how1Text: "One field per break, and the next appears automatically as you type. Enter adds a new line inside the same title and Shift+Enter moves to the next break.",
      how2Title: "Pick the design and font",
      how2Text: "Browse 13 designs, choose the title font: Rockwell, Cairo, Times New Roman or Amiri, and switch the bold title on or off. The preview follows the field you are typing in.",
      how3Title: "Download PDF or Word",
      how3Text: "An A4 page per title in the same design, downloaded directly with no print dialog — PDF for printing or Word for inserting into the thesis.",
      noteTitle: "Before submission",
      noteText: "The file is generated in your browser at A4, one page per break. Check the page count in the preview and confirm the title order before downloading; the PDF is print-ready and the Word file is ready to insert into the thesis.",
      footerAbout: "Free browser-based tools that help researchers submit polished, well-organised theses.",
      footerLinksTitle: "Quick links",
      footerLinkHome: "Main site",
      footerLinkAts: "ATS resume readiness check",
      footerLinkCv: "CV details form",
      footerContactTitle: "Direct contact",
      footerContactText: "Need a custom tweak to the break or the full thesis formatting?",
      footerWa: "Chat on WhatsApp",
      footerRights: "All rights reserved.",
      toastPdfPrep: "Preparing {n} PDF pages...",
      toastPdfDone: "PDF downloaded ({n} pages)",
      toastWordPrep: "Preparing {n} Word pages...",
      toastWordDone: "Word file downloaded ({n} pages)",
      toastEmpty: "Type at least one break title",
      toastPdfFail: "Could not create the PDF — try another browser.",
      toastWordFail: "Could not create the Word file — try another browser.",
      toastWordImages: "Saved as images (the editable template was unavailable) — refresh or try Chrome/Edge.",
      toastLibFail: "Could not load the PDF generator — check your connection.",
      waHeader: "Hello Mr. Karim, I would like to request a chapter-break design for my thesis:",
      waTemplate: "Design",
      waFont: "Font",
      waWeight: "Font weight",
      waBold: "Bold",
      waRegular: "Regular",
      waCount: "Number of breaks",
      waTitle: "First title",
      waLanguage: "Title language",
      waFooter: "I have attached a preview screenshot; I need the breaks reviewed before printing.",
      mergeKicker: "Smart in-browser merge",
      mergeTitle: "Insert thesis dividers automatically into the PDF",
      mergeLead: "Upload the full thesis PDF; pdf.js reads the text and its coordinates to find top headers and centered headings, you review each placement, then download the thesis with dividers merged in — no server upload.",
      mergeBadge1: "Accurate pdf.js reading",
      mergeBadge2: "Full manual review and editing",
      mergeBadge3: "Original pages untouched",
      mergeStep1: "Divider names",
      mergeTitlesLabel: "One divider per line",
      mergeTitlesPlaceholder: "Introduction\nReview of Literature\nAim of the Study\nSubjects and Methods",
      mergeTitlesHint: "Enter one divider per line in thesis order, or use automatic discovery from the thesis file in step 2. Matching is flexible for Arabic and English and ignores diacritics and punctuation, and we will suggest a fix automatically if a title looks misspelled.",
      mergeFromStudio: "Use dividers section titles",
      mergeStep2: "Thesis PDF file",
      mergePdfOnly: "PDF only",
      mergeFileAria: "Choose the thesis PDF file",
      mergeDropTitle: "Drag the PDF here",
      mergeDropOr: "or",
      mergeDropBtn: "Choose a PDF",
      mergeDropNote: "Processed in your browser; the file is never uploaded to a server",
      mergeStep3: "Divider page design",
      mergeDesignLabel: "Template",
      mergeFontLabel: "Font",
      mergeWrapLabel: "Title wrapping",
      mergeWrapAuto: "Automatic (max 3 lines)",
      mergeWrapOne: "Always one line (auto-shrink)",
      mergeWrapTwo: "At most two lines",
      mergeWrapHint: "“Always one line” shrinks the font automatically so the title stays on a single line; “Automatic” lets the text wrap up to the limit.",
      mergeColorLabel: "Title colour",
      mergeColorOn: "Custom colour",
      mergeColorAria: "Choose the divider title colour",
      mergeBoldLabel: "Font weight",
      mergeBoldOn: "Bold title",
      mergeLogoLabel: "Logo (optional)",
      mergeLogoChoose: "Choose image",
      mergeLogoClear: "Remove",
      mergeNoLogo: "No logo",
      mergePreviewTitle: "Divider preview",
      mergePreviewAria: "Divider design preview",
      mergePreviewSample: "Chapter One",
      mergeStyleHint: "Each divider takes the size and orientation of the page it precedes at 300 DPI, while the original thesis pages stay exactly as they are.",
      mergeScanBtn: "Scan the thesis and detect placements",
      mergeAutoDetect: "Discover the dividers this thesis needs",
      mergeAutoDetectHint: "We will list every section start we found first, so you can remove what you do not need and then arrange the rest inside the thesis.",
      mergeAutoKicker: "Automatic suggestion",
      mergeAutoTitle: "Dividers this thesis needs",
      mergeAutoHint: "Remove any divider you do not need, then arrange the rest inside the thesis. You can still edit names and pages in the review table afterwards.",
      mergeAutoEmpty: "We could not find clear section headings in this file — enter the dividers manually in step 1.",
      mergeAutoConfirm: "Arrange these dividers inside the thesis",
      mergeAutoRestore: "Restore removed",
      mergeAutoCancel: "Cancel",
      mergeAutoDetecting: "Analysing the thesis and discovering dividers…",
      mergeAutoFound: "We found {n} possible dividers — remove what you do not need, then confirm.",
      mergeAutoNone: "No clear dividers were found — you can enter the names manually.",
      mergeAutoApplied: "Arranged {n} dividers inside the thesis — review the placements, then download.",
      mergeAutoNeedFile: "Upload the thesis PDF first.",
      mergeAutoRestored: "All suggestions were restored.",
      mergeAutoCount: "{n} suggestions",
      mergeAutoPage: "Page {n}",
      mergeAutoRemove: "Remove suggested divider {name}",
      mergeAutoSourceCanonical: "Section name",
      mergeAutoSourceChapter: "Chapter heading",
      mergeAutoSourceHeading: "Prominent heading",
      mergeAutoSourceHeader: "Repeated header",
      mergeAutoSourceLabel: "Title source",
      mergeAutoSourceBoth: "Full automatic (contents + header + top-centre heading)",
      mergeAutoSourceTocOption: "First table of contents in the thesis (main titles)",
      mergeAutoSourceToc: "Thesis contents",
      mergeAutoSourceHeaderOption: "Header only",
      mergeAutoSourceCenterOption: "Top-centre heading only",
      mergeAutoSourceHint: "Full automatic mode reads the first table of contents in the thesis (main titles), then adds any headings found in the page header bar or centred near the top that the contents did not cover, so no main heading in the middle of the thesis is missed. You can also read the contents only, the header only, or the top-centre heading only. Each title gets one divider based on its first correct occurrence.",
      mergeAutoTocNotFound: "No clear main table of contents was found in the thesis pages — choose another title source (header or top-centre heading) or enter the titles manually.",
      mergeAutoTocEmpty: "The main table of contents was found, but its titles could not be matched to thesis pages — try full automatic, header-only or top-centre mode, or edit the pages after detecting.",
      mergeAutoPagePrefix: "Page",
      mergeAutoPageAria: "Page number for {name}",
      mergeEmbedFontLabel: "Embed the divider font in the PDF (project font or custom)",
      mergeFontChoose: "Choose a .ttf / .otf / .woff / .woff2 font file",
      mergeFontClear: "Remove uploaded font",
      mergeFontNone: "No custom font uploaded",
      mergeFontHint: "Project font files are used automatically (fonts/Rockwell-Condensed.ttf, Cairo-Regular.ttf, times.ttf, Amiri.ttf) and embedded in the PDF with the same shape. You can also upload a custom .ttf/.otf/.woff/.woff2 file to override the project font.",
      mergeFontLoaded: "Loaded the uploaded font “{name}”; it will be used in the preview and embedded in the PDF with the same shape.",
      mergeFontCustomOn: "Uploaded font “{name}” is loaded — used in the preview and embedded in the PDF with the same shape.",
      mergeFontProjectOn: "“{label}” is active automatically with the exact same font and style as standalone {file} export.",
      mergeFontLoading: "Checking and loading project font “{label}”…",
      mergeFontFallback: "Could not load project font “{label}” — a system fallback will be used and no font will be embedded in the PDF. Upload a .ttf/.otf file for an exact match.",
      mergeFontEmbeddedOk: "Font “{name}” was embedded in the PDF successfully.",
      mergeFontEmbedRaster: "Font “{name}” was loaded and used to render the PDF titles at high resolution with the same font file (vector embedding was not possible).",
      mergeFontRockwellLocal: "Rockwell Condensed is available on this device — the project font file is preferred for an exact match.",
      mergeFontRockwellMissing: "Could not load the Rockwell Condensed project font — a system fallback will be used. Upload the font file (.ttf/.otf) for an exact match.",
      mergeFontLocalOther: "No project font file was loaded for this choice — a system fallback will be used. Upload a .ttf/.otf file to embed it in the PDF.",
      mergeToastFontBig: "The font file is too large — 8 MB maximum",
      mergeToastFontType: "Choose a valid .ttf, .otf, .woff or .woff2 font file",
      mergeToastFontFail: "Could not read the font file — make sure it is a valid font file.",
      mergeFontEmbedFail: "Could not embed the font file as vector text in the PDF — the loaded font was used to render the page at high resolution with the same file.",
      mergeCaptureHeader: "Page header",
      mergeCaptureCenter: "Top-centre heading",
      mergeCaptureHeading: "Top heading",
      mergeAllowRepeat: "Allow repeating the same title (optional)",
      mergeAllowRepeatHint: "When off, only one divider is added per title and any automatic repetition in the header or later pages is ignored.",
      mergeToastDuplicate: "This title already exists — edit the name or enable “Allow repeating the same title”.",
      mergeDuplicateRemoved: "Ignored {n} duplicate divider(s) with the same title.",
      mergeReviewKicker: "Before merging",
      mergeReviewTitle: "Review divider placements",
      mergeReviewHint: "Edit the page or the name, and add anything that was not detected manually.",
      mergeReviewEmpty: "Upload the thesis, then discover the dividers automatically or enter them manually, and click “Scan the thesis” to see the placements here.",
      mergeReviewNoRows: "No dividers in the table — add one from the list or manually.",
      mergeColName: "Divider",
      mergeColPage: "Insert before page",
      mergeColSource: "Detected from",
      mergeColActions: "Remove",
      mergeAddTitle: "Add a divider manually",
      mergeAddNamePlaceholder: "Divider name",
      mergeAddNameAria: "New divider name",
      mergeAddPagePlaceholder: "Page",
      mergeAddPageAria: "New divider page number",
      mergeAddBtn: "Add",
      mergeDownload: "Download thesis with dividers (PDF)",
      mergeDownloadNote: "The thesis page text and formatting are unchanged; divider pages are only added before each section.",
      mergePrivacy: "Your file never leaves your device.",
      mergeNoNames: "No names yet",
      mergeOneDivider: "1 divider",
      mergeManyDividers: "{n} dividers",
      mergeFileMeta: "{pages} pages • {size} • {paper}",
      mergePaperA4: "A4",
      mergePaperA5: "A5",
      mergePaperA3: "A3",
      mergePaperLetter: "Letter",
      mergePaperCustom: "{w}×{h} mm",
      mergeOrientationPortrait: "Portrait",
      mergeOrientationLandscape: "Landscape",
      mergeLoadingFile: "Opening the PDF…",
      mergeFileReady: "File ready — {pages} pages. Discover the dividers automatically or enter them manually, then scan the thesis.",
      mergeScanning: "Reading page {i} of {n}…",
      mergeScanDone: "Detected {found} of {total}. Review the pages, then download the merged file.",
      mergeScanNone: "No divider was detected automatically — add placements manually in the table.",
      mergeScanStale: "The names changed — rescan to update the table.",
      mergeBuilding: "Rendering divider {i} of {n}…",
      mergeMerging: "Merging the thesis pages…",
      mergeDone: "PDF created ({n} divider pages inside {total} pages).",
      mergeDoneWithBlanks: "PDF created ({n} dividers and {b} blank pages inside {total} pages).",
      mergeDoneReordered: "PDF created with updated page order ({total} pages).",
      mergeToastNoTitles: "Enter at least one divider name",
      mergeToastNoFile: "Upload the thesis PDF first",
      mergeToastPdfOnly: "The file must be a PDF",
      mergeToastTooBig: "The file is too large — 120 MB maximum",
      mergeToastPassword: "This PDF is protected or encrypted — open it, print/save as PDF (or remove protection), then try again",
      mergeToastLibFail: "Could not load the PDF reader — check your connection.",
      mergeToastScanFail: "Could not read the file — make sure it is not password-protected.",
      mergeToastFileUrl: "The browser blocks PDF reading when the page is opened directly from disk — open it from the published site or a local server, then try again.",
      mergeToastMergeFail: "Could not merge the file — try another file or browser.",
      mergeToastPageInvalid: "Enter a valid page number for every divider",
      mergeToastAddName: "Enter the new divider name",
      mergeToastLogoFail: "Could not load the logo image",
      mergeToastLogoBig: "The logo image is too large — 5 MB maximum",
      mergeSourceHeader: "Top header",
      mergeSourceCenter: "Centered heading",
      mergeSourceHeading: "Large heading",
      mergeSourceManual: "Manual",
      mergeSourceEdited: "Manually edited",
      mergeSourceMissing: "Not found",
      mergeSummaryReady: "Ready to merge: {n} dividers before {pages} pages.",
      mergeSummaryReadyWithBlanks: "Ready to merge: {n} dividers and {b} blank pages inside {total} pages.",
      mergeSummaryReordered: "Ready to download: custom page order ({total} pages).",
      mergeSummaryMissing: "Set a valid page for {n} divider(s) before merging.",
      mergeDividerFallback: "Divider",
      mergeRemoveAria: "Remove divider {name}",
      mergePageAria: "Insertion page for {name}",
      mergeNameAria: "Divider name {name}",
      heroJumpMerge: "Add thesis dividers into your PDF automatically",
      heroJumpStudio: "Dividers Section",
      heroJumpHint: "Upload the thesis and we will detect section starts, then show you a preview of the dividers inside the file before download.",
      mergeDesignDefaultBadge: "Default design",
      mergeDesignChangeBtn: "Change design",
      mergeDesignHideBtn: "Hide designs",
      mergeUnifiedTitle: "Unified style for all dividers",
      mergeGlobalScaleLabel: "Title font size",
      mergeApplyUnifiedBtn: "Apply to all dividers",
      mergeUnifiedHint: "Set font size and line count (one line or two lines), then click “Apply to all dividers” to unify every divider at once.",
      mergeUnifiedApplied: "Applied unified style ({scale}% • {wrap}) to all {n} dividers.",
      mergeUnifiedSaved: "Saved unified style ({scale}% • {wrap}) for all dividers.",
      mergeDownloadWord: "Download dividers only as Word (editable)",
      mergePreviewDownloadWord: "Download dividers only (Word)",
      mergeWordPrep: "Preparing {n} editable Word dividers…",
      mergeWordDone: "Downloaded editable Word file ({n} dividers).",
      mergeWordNoItems: "No arranged dividers to download as Word yet.",
      mergePreviewNameHint: "Press Enter anywhere to split the title across lines",
      mergeProgressTitle: "Building thesis with dividers…",
      mergeProgressWordTitle: "Building editable Word file…",
      mergeProgressReading: "Loading original thesis pages…",
      mergeProgressStep1: "Reading file",
      mergeProgressStep2: "Building dividers",
      mergeProgressStep3: "Saving & download",
      mergeProgressDone: "Ready! Starting download…",
      mergePreviewOpen: "Preview dividers inside the thesis",
      mergePreviewKicker: "Before download",
      mergePreviewTitle: "Preview dividers inside the thesis",
      mergePreviewHint: "These are the final pages exactly as they will download. Edit a divider name or page from its card, then press “Refresh preview” to see the result.",
      mergePreviewEmpty: "No pages to show.",
      mergePreviewRefresh: "Refresh preview",
      mergePreviewDownload: "Download final file",
      mergePreviewCloseAria: "Close preview",
      mergePreviewBuilding: "Building the file preview…",
      mergePreviewRendering: "Rendering pages…",
      mergePreviewReady: "Preview ready — {n} dividers inside {total} pages. Review them, then download.",
      mergePreviewReadyWithBlanks: "Preview ready — {n} dividers • {b} blank pages inside {total} pages. Review them, then download.",
      mergePreviewStale: "Divider text, layout, or placements changed — press “Refresh preview” or download directly.",
      mergePreviewPageTag: "Page {n}",
      mergePreviewTagDivider: "Divider",
      mergePreviewTagOriginal: "Original page",
      mergePreviewTagBlank: "Blank page",
      mergePreviewBlankWatermark: "Blank white page",
      mergePreviewOrigSourceTag: "Orig. p.{n}",
      mergePreviewNameLabel: "Divider name",
      mergePreviewPageLabel: "Insert before page",
      mergePreviewWrapLabel: "Title lines",
      mergePreviewScaleLabel: "Font size",
      mergeRowWrapInherit: "Follow global setting",
      mergeRowWrapAria: "Line wrapping for {name}",
      mergeRowScaleDown: "Decrease divider font size",
      mergeRowScaleUp: "Increase divider font size",
      mergeRowScaleReset: "Reset divider font size to 100%",
      mergePreviewCanvasAria: "Page {n} of the final file",
      mergePreviewModeGrid: "Grid view",
      mergePreviewModeSpread: "Two-page view",
      mergePreviewModeReader: "Read thesis",
      mergePreviewJumpDividerLabel: "Jump to divider",
      mergePreviewJumpDividerPlaceholder: "Choose a divider…",
      mergePreviewJumpPageLabel: "Original page",
      mergePreviewJumpGo: "Go",
      mergePreviewFilterAll: "All pages",
      mergePreviewFilterAround: "Dividers & nearby",
      mergePreviewFilterDividers: "Dividers only",
      mergePreviewSizeSm: "Small",
      mergePreviewSizeMd: "Medium",
      mergePreviewSizeLg: "Large",
      mergePreviewAddTitle: "Add an extra divider inside the thesis:",
      mergePreviewAddNamePlaceholder: "Type the new divider name…",
      mergePreviewBeforePage: "Before page",
      mergePreviewAddSubmit: "+ Add divider",
      mergePreviewAddBlankBtn: "+ Blank white page",
      mergePreviewAddBlankBefore: "+ Blank page before",
      mergePreviewAddBlankAfter: "+ Blank page after",
      mergePreviewAddBlankShort: "+ Blank page",
      mergePreviewBlankAdded: "Added a blank white page at position {n}.",
      mergePreviewBlankRemoved: "Removed the blank page.",
      mergePreviewRemoveBlankAria: "Remove blank page",
      mergePreviewPageMoved: "Moved page to position {n}.",
      mergePreviewMoveSlotPrev: "Move page earlier (left)",
      mergePreviewMoveSlotNext: "Move page later (right)",
      mergePreviewDragPageHint: "Click and drag to move this page anywhere in the thesis, or click to read",
      mergePreviewDropAtPos: "Move to position {n}",
      mergePreviewReaderPosLabel: "Page position in thesis",
      mergePreviewReaderBlankHint: "A completely blank white page in the exported PDF — move it anywhere or remove it.",
      mergePreviewSpreadZoomLabel: "Zoom",
      mergePreviewSpreadZoomOut: "Zoom out to see more pages from afar",
      mergePreviewSpreadZoomIn: "Zoom in",
      mergePreviewInsertHint: "Click any page then press Insert to add a blank white page after it",
      mergePreviewInsertNeedSelect: "Click any page first, then press Insert to add a blank white page after it.",
      mergePreviewReaderPrev: "Previous",
      mergePreviewReaderNext: "Next",
      mergePreviewOpenReader: "Read page",
      mergePreviewMoveBack2: "Move divider 2 pages earlier",
      mergePreviewMoveBack1: "Move divider 1 page earlier",
      mergePreviewMoveFwd1: "Move divider 1 page later",
      mergePreviewMoveFwd2: "Move divider 2 pages later",
      mergePreviewSwapUp: "Move earlier",
      mergePreviewSwapDown: "Move later",
      mergePreviewAddAfter: "+ Divider after",
      mergePreviewAddBeforeHere: "+ Add divider before this page",
      mergePreviewAddConfirm: "Add",
      mergePreviewAddCancel: "Cancel",
      mergePreviewDividerAdded: "Added divider “{name}” before page {n}.",
      mergePreviewDividerMoved: "Moved divider “{name}” before page {n}.",
      mergePreviewMovedOrder: "Swapped consecutive divider order on page {n}.",
      mergePreviewDragHandle: "Drag to move",
      mergePreviewDragHint: "Click and drag to move this divider anywhere in the thesis, or click to read",
      mergePreviewDropBefore: "Insert before page {n}",
      mergePreviewDropReorder: "Reorder before page {n}",
      mergePreviewScrollTop: "Scroll to top",
      mergePreviewScrollBottom: "Scroll to bottom",
      mergePreviewReaderOrigHint: "Select and copy any text from this page with your mouse, or insert a new divider right before it.",
      mergePreviewSelectTextHint: "Drag with your mouse to select and copy text, or use the drag handle to move the page",
      mergePreviewSelCopy: "Copy text",
      mergePreviewSelAdd: "Add as divider here",
      mergePreviewSelAddPage: "Divider before p. {n}",
      mergePreviewSelCopied: "Text copied — paste it into any divider field.",
      mergePreviewSelCopyFail: "Press Ctrl+C to copy the selected text.",
      mergePreviewReaderDivHint: "Edit the divider name or move it backward/forward freely — changes apply immediately.",
      mergePreviewDividersHere: "Dividers inserted before this page:",
      mergeSuggestTitle: "Suggested fix",
      mergeSuggestApply: "Apply fix",
      mergeSuggestDismiss: "Dismiss",
      mergeSuggestApplied: "The divider name was corrected.",
      mergeSuggestReasonWord: "The word “{from}” appears on page {n} as “{to}”",
      mergeSuggestReasonCanonical: "Close to a common thesis section name: “{text}”",
      mergeSuggestReasonCanonicalWord: "The word “{from}” is close to a common section name: “{to}”",
      mergeSuggestReasonDuplicate: "The title contains an unintended repetition.",
      mergeSuggestReasonClean: "The title has extra spaces or punctuation.",
      mergeTitleSuggestHeading: "Automatic title check",
      mergeToastMergeMemory: "The file is too large for browser memory — close other tabs or split the thesis and try again.",
      mergeToastMergeUnsupported: "Could not copy this file's pages as they are — it may be damaged or protected. Re-save it from another app and try again.",
      mergeToastArtFail: "Could not load the divider template — check your connection and try again.",
      mergeToastDownloadBlocked: "The browser blocked the download — allow downloads for this site and try again.",
      defaultTitle: "Introduction"
    }
  };

  /* ========================================================================
     5) أدوات مساعدة
     ======================================================================== */
  function toAr(value) {
    return String(value).replace(/[0-9]/g, function (d) {
      return AR_DIGITS.charAt(Number(d));
    });
  }

  function fmtNum(value) {
    return document.documentElement.lang === "en" ? String(value) : toAr(value);
  }

  function cap(value) {
    return value.charAt(0).toUpperCase() + value.slice(1);
  }

  function hasArabic(text) {
    return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(
      String(text || "")
    );
  }

  function splitWords(text) {
    return String(text || "").split(/\s+/).filter(Boolean);
  }

  /* تقسيم جشع: يضيف الكلمات حتى يمتلئ السطر */
  function greedyWrap(ctx, words, maxW) {
    var lines = [];
    var current = "";
    for (var i = 0; i < words.length; i += 1) {
      var next = current ? current + " " + words[i] : words[i];
      if (current && ctx.measureText(next).width > maxW) {
        lines.push(current);
        current = words[i];
      } else {
        current = next;
      }
    }
    if (current) lines.push(current);
    return lines.length ? lines : [""];
  }

  /* تقسيم متوازن: يوزّع الكلمات على نفس عدد الأسطر بأقل عرض ممكن
     حتى لا يبقى سطر أخير بكلمة واحدة قصيرة */
  function balancedWrap(ctx, words, count, maxW) {
    if (count < 2 || words.length < count) return null;

    var best = null;
    var bestMax = Infinity;

    function walk(start, parts) {
      if (parts.length === count - 1) {
        var rest = words.slice(start).join(" ");
        if (!rest) return;
        var candidate = parts.concat([rest]);
        var widest = 0;
        for (var i = 0; i < candidate.length; i += 1) {
          var w = ctx.measureText(candidate[i]).width;
          if (w > maxW) return;
          if (w > widest) widest = w;
        }
        if (widest < bestMax - 0.01) {
          bestMax = widest;
          best = candidate;
        }
        return;
      }
      var room = count - parts.length;
      for (var cut = start + 1; cut <= words.length - room; cut += 1) {
        walk(cut, parts.concat([words.slice(start, cut).join(" ")]));
      }
    }

    walk(0, []);
    return best;
  }

  function wrapText(ctx, text, maxW) {
    var blocks = String(text || "").split(/\n+/);
    var result = [];

    for (var b = 0; b < blocks.length; b += 1) {
      var words = splitWords(blocks[b]);
      if (!words.length) continue;

      var lines = words.length < 2 ? [words[0]] : greedyWrap(ctx, words, maxW);
      if (lines.length > 1 && lines.length <= 3) {
        var balanced = balancedWrap(ctx, words, lines.length, maxW);
        if (balanced) lines = balanced;
      }
      result = result.concat(lines);
    }

    return result.length ? result : [""];
  }

  function parseHex(hex) {
    return [
      parseInt(hex.slice(1, 3), 16),
      parseInt(hex.slice(3, 5), 16),
      parseInt(hex.slice(5, 7), 16)
    ];
  }

  /* amt > 0 يفتّح اللون، amt < 0 يغمّقه */
  function shade(hex, amt) {
    var c = parseHex(hex);
    var out = c.map(function (v) {
      var n = amt >= 0 ? v + (255 - v) * amt : v * (1 + amt);
      return Math.max(0, Math.min(255, Math.round(n)));
    });
    return "rgb(" + out.join(",") + ")";
  }

  /* مزج لونين: t=0 الأول، t=1 الثاني */
  function mix(hexA, hexB, t) {
    var a = parseHex(hexA);
    var b = parseHex(hexB);
    var out = a.map(function (v, i) {
      return Math.round(v + (b[i] - v) * t);
    });
    return "rgb(" + out.join(",") + ")";
  }

  /* ========================================================================
     6) تحميل خلفيات التصميمات
     ======================================================================== */
  var artFull = {};     /* n -> HTMLImageElement (2480×3508) */
  var artPreview = {};  /* n -> canvas (1240×1754) */
  var artState = {};    /* n -> 0 loading, 1 ready, 2 failed */
  var artWaiters = {};  /* n -> [callbacks] بانتظار اكتمال التحميل */

  function artSrc(n) {
    return "break-art/art-" + n + ".png";
  }

  function thumbSrc(n) {
    return "break-art/thumb-" + n + ".jpg";
  }

  function flushArtWaiters(n) {
    var list = artWaiters[n] || [];
    artWaiters[n] = [];
    for (var i = 0; i < list.length; i += 1) {
      try { list[i](); } catch (e) { /* تجاهل */ }
    }
  }

  function ensureArt(n, done) {
    if (artState[n] === 1 || artState[n] === 2) {
      if (done) done();
      return;
    }
    if (artState[n] === 0) {
      /* قيد التحميل: انتظر ثم نفّذ الطلب */
      if (done) (artWaiters[n] = artWaiters[n] || []).push(done);
      return;
    }

    artState[n] = 0;
    if (done) (artWaiters[n] = artWaiters[n] || []).push(done);

    var img = new Image();
    img.decoding = "async";

    img.onload = function () {
      artFull[n] = img;
      var small = document.createElement("canvas");
      small.width = PREVIEW_W;
      small.height = PREVIEW_H;
      var cx = small.getContext("2d");
      cx.drawImage(img, 0, 0, PREVIEW_W, PREVIEW_H);
      artPreview[n] = small;
      artState[n] = 1;
      flushArtWaiters(n);
      schedulePreview();
    };

    img.onerror = function () {
      artState[n] = 2;
      flushArtWaiters(n);
    };

    img.src = artSrc(n);
  }

  /* ========================================================================
     7) رسم العنوان
     ======================================================================== */
  function drawMetal(ctx, text, x, y, size, color) {
    /* قوالب Word تعرض العنوان بخط مسطّح أسود مع ظل خفيف فقط (وليس بتدرّج
       أو بروز معدني)، فنطابق ظل Word نفسه: ضبابية 4pt وإزاحة 3pt بزاوية 135°
       وشفافية 60% كما في خصائص w14:shadow داخل قالب break-*.docx. */
    var face = color || "#000000";
    ctx.save();
    ctx.fillStyle = face;
    ctx.shadowColor = "rgba(0,0,0,0.6)";
    ctx.shadowBlur = size * 0.08;
    ctx.shadowOffsetX = -size * 0.0424;
    ctx.shadowOffsetY = size * 0.0424;
    ctx.fillText(text, x, y);
    ctx.restore();

    /* سماكة خفيفة تحاكي حرف Word العريض بعد إسقاط تأثير القالب */
    ctx.save();
    ctx.fillStyle = face;
    ctx.strokeStyle = face;
    ctx.lineWidth = /(?:^|\s)(?:700|bold)(?:\s|$)/i.test(ctx.font)
      ? size * 0.012
      : size * 0.004;
    ctx.lineJoin = "round";
    ctx.fillText(text, x, y);
    ctx.strokeText(text, x, y);
    ctx.restore();
  }

  function drawPlain(ctx, text, x, y, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  /* سياق قياس مستقل حتى لا نغيّر خطّ الرسم أثناء الحساب */
  var measureCanvas = null;

  function measureContext() {
    if (!measureCanvas) {
      measureCanvas = document.createElement("canvas");
      measureCanvas.width = 8;
      measureCanvas.height = 8;
    }
    return measureCanvas.getContext("2d");
  }

  var rockwellLocalCache = {};

  /* يتحقق فعليًا هل خط Rockwell Condensed مثبت ومتاح للمتصفح أم لا */
  function hasLocalRockwellCondensed(bold) {
    var cacheKey = bold ? "700" : "400";
    if (cacheKey in rockwellLocalCache) return rockwellLocalCache[cacheKey];

    var ctx = measureContext();
    if (!ctx) {
      rockwellLocalCache[cacheKey] = false;
      return false;
    }

    var sample = "HIMWmw12345";
    ctx.font = cacheKey + ' 80px monospace';
    var monoW = ctx.measureText(sample).width;
    ctx.font = cacheKey + ' 80px "Times New Roman", monospace';
    var timesW = ctx.measureText(sample).width;
    ctx.font = cacheKey + ' 80px "Rockwell Condensed", monospace';
    var rockW = ctx.measureText(sample).width;

    /* Rockwell Condensed أضيق بوضوح من monospace ومن Times New Roman */
    var available =
      Math.abs(rockW - monoW) > 0.8 &&
      rockW < timesW * 0.92;
    rockwellLocalCache[cacheKey] = available;
    return available;
  }

  function rockwellCondenseX(key, arabic, bold) {
    if (key !== "rockwell" || arabic) return 1;
    return hasLocalRockwellCondensed(bold) ? 1 : 0.74;
  }

  var fontsLoadedCache = {};

  function ensureFontsLoaded(fKey, bold) {
    if (!document.fonts || !document.fonts.ready) return Promise.resolve();
    var weight = bold ? "700" : "400";
    var key = fontKey(fKey);
    var cacheKey = key + ":" + weight;
    if (fontsLoadedCache[cacheKey]) return Promise.resolve();
    var loads = [];
    if (typeof document.fonts.load === "function") {
      var names =
        key === "cairo"
          ? ['"Cairo"']
          : key === "amiri"
            ? ['"Amiri"']
            : key === "rockwell"
              ? ['"Rockwell Condensed"', '"Rokkitt"', '"Amiri"']
              : ['"Amiri"'];
      names.forEach(function (name) {
        try {
          loads.push(document.fonts.load(weight + " 48px " + name));
        } catch (e) { /* تجاهل */ }
      });
    }
    var ready = Promise.all([
      document.fonts.ready.catch(function () { return null; }),
      Promise.all(loads).catch(function () { return null; })
    ]);
    var timeout = new Promise(function (resolve) {
      window.setTimeout(resolve, 1400);
    });
    return Promise.race([ready, timeout]).then(function () {
      fontsLoadedCache[cacheKey] = true;
      rockwellLocalCache = {};
    });
  }

  /* يحسب حجم الخط وتقسيم الأسطر الأنسب ليبقى العنوان داخل المنطقة الآمنة.
     scale معامل تكبير/تصغير يدوي يطبّقه المستخدم على حجم النص (1 = الحجم التلقائي).
     wrapMode: "one" يضبط العنوان على سطر واحد (يقلّص الخط حتى يكفّي)،
     "two" يسمح سطرين كحد أقصى، و"auto" يدول على عدد أسطر أقصى. */
  function fitTitle(design, text, fKey, scale, boldOpt, wrapMode, opts) {
    text = String(text || "").trim();
    opts = opts || {};

    var st = TITLE_STYLES[design.style] || TITLE_STYLES.metal;
    var arabic = hasArabic(text);
    var key = fontKey(fKey);
    /* خط مخصص مرفوع من المستخدم للمعاينة (نفس الخط الذي سيُضمَّن في PDF) */
    var customFamily = opts.customFamily || "";
    var family = customFamily || fontFamily(key, arabic);
    var maxW = design.w || TITLE_MAX_W;
    var lineFactor = arabic ? FONT_OPTIONS[key].lineAr : FONT_OPTIONS[key].lineEn;
    var wrap = (wrapMode === "one" || wrapMode === "two") ? wrapMode : "auto";
    if (wrap === "one") {
      text = String(text || "").replace(/\s*\n+\s*/g, " ").trim();
    }
    var manualLines = String(text || "").split(/\n+/).length;
    var maxLines = wrap === "one" ? 1 : (wrap === "two" ? 2 : (manualLines > 1 ? 4 : 3));
    var single = wrap === "one";

    var base = (st.sizePt * 150) / 72;
    var size = base;
    var lines = text ? [text] : [""];
    var widest = 0;
    var ctx = measureContext();
    var isBold = typeof boldOpt === "boolean" ? boldOpt : state.bold;
    var weight = isBold ? 700 : 400;
    var condenseX = customFamily ? 1 : rockwellCondenseX(key, arabic, isBold);
    var wrapMaxW = maxW / condenseX;

    for (var guard = 0; guard < 90; guard += 1) {
      ctx.font = weight + " " + size + "px " + family;
      if (single) {
        lines = text ? [text] : [""];
        widest = text ? ctx.measureText(text).width * condenseX : 0;
        var blockHeight = (text ? size * lineFactor : 0);
        if ((widest <= maxW && blockHeight <= TITLE_MAX_H) || size <= 6) break;
      } else {
        lines = wrapText(ctx, text, wrapMaxW);
        widest = 0;
        for (var i = 0; i < lines.length; i += 1) {
          widest = Math.max(widest, ctx.measureText(lines[i]).width * condenseX);
        }
        var blockHeight = lines.length * size * lineFactor;
        var floorReached = (wrap === "auto") ? (size <= base * 0.46) : (size <= 6);
        if (
          (lines.length <= maxLines && widest <= maxW && blockHeight <= TITLE_MAX_H) ||
          floorReached
        ) {
          break;
        }
      }
      size -= 1.5;
    }

    /* التكبير/التصغير اليدوي: يُطبَّق بعد حساب الحجم التلقائي،
       ثم نعيد لفّ الأسطر على نفس العرض الآمن حتى لا يخرج النص أفقيًا.
       عند التكبير نمنع تجاوز المنطقة الآمنة (العرض/عدد الأسطر/الارتفاع)
       حتى لا يتداخل العنوان مع زخارف التصميم. */
    var factor = typeof scale === "number" && isFinite(scale) && scale > 0 ? scale : 1;
    if (factor !== 1) {
      size = Math.max(6, size * factor);
      var limitH = TITLE_MAX_H * 1.3;
      var floorSize = (single || wrap === "two") ? 6 : Math.max(6, size * 0.5);

      for (var guard2 = 0; guard2 < 140; guard2 += 1) {
        ctx.font = weight + " " + size + "px " + family;
        if (single) {
          lines = text ? [text] : [""];
          widest = text ? ctx.measureText(text).width * condenseX : 0;
          var blockH = (text ? size * lineFactor : 0);
          if (widest <= maxW && blockH <= limitH) break;
          if (size <= floorSize) break;
        } else {
          lines = text ? wrapText(ctx, text, wrapMaxW) : [""];
          widest = 0;
          for (var i2 = 0; i2 < lines.length; i2 += 1) {
            widest = Math.max(widest, ctx.measureText(lines[i2]).width * condenseX);
          }
          var blockH2 = lines.length * size * lineFactor;
          if (
            lines.length <= maxLines &&
            widest <= maxW &&
            blockH2 <= limitH
          ) {
            break;
          }
          if (size <= floorSize) break;
        }
        size -= 2;
      }
    }

    return {
      text: text,
      style: st,
      arabic: arabic,
      family: family,
      font: weight + " " + size + "px " + family,
      size: size,
      lineH: size * lineFactor,
      condenseX: condenseX,
      widest: widest,
      lines: lines
    };
  }

  function paintLogo(ctx, logo, cx, titleTop) {
    if (!logo || !logo.width || !logo.height) return;
    var maxW = 380;
    var maxH = 100;
    var factor = Math.min(maxW / logo.width, maxH / logo.height);
    var w = logo.width * factor;
    var h = logo.height * factor;
    /* مسافة كافية فوق كتلة العنوان حتى لا يغطي الشعار خطوط التصميم */
    var y = Math.max(30, titleTop - 205 - h);

    ctx.save();
    ctx.globalAlpha = 0.98;
    ctx.drawImage(logo, cx - w / 2, y, w, h);
    ctx.restore();
  }

  function paintTitle(ctx, design, text, fKey, scale, opts) {
    opts = opts || {};
    var fit = fitTitle(design, text, fKey, scale, opts.bold, opts.wrap, opts);
    if (!fit.text) return;

    var st = fit.style;
    var lines = fit.lines;
    var size = fit.size;
    var lineH = fit.lineH;
    var cx = design.cx || TITLE_CENTER_X;
    var startY = TITLE_CENTER_Y - ((lines.length - 1) * lineH) / 2;
    var color = opts.color || st.color;

    if (opts.logo) {
      paintLogo(ctx, opts.logo, cx, startY - lineH / 2);
    }

    ctx.font = fit.font;
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    /* نفس اتجاه فقرة عنوان Word تمامًا: العنوان المختلط (عربي + لاتيني) يظهر
       بترتيب Word (العربي يسارًا ثم اللاتيني يمينًا)، والعربي الخالص يبقى RTL
       حتى تأخذ علامات الترقيم والأقواس موضعها الصحيح. */
    var hasLatin = /[A-Za-z]/.test(fit.text);
    ctx.direction = fit.arabic && !hasLatin ? "rtl" : "ltr";
    ctx.lineJoin = "round";

    for (var j = 0; j < lines.length; j += 1) {
      var ly = startY + j * lineH;
      if (fit.condenseX && fit.condenseX !== 1) {
        ctx.save();
        ctx.translate(cx, ly);
        ctx.scale(fit.condenseX, 1);
        if (st.kind === "metal") {
          drawMetal(ctx, lines[j], 0, 0, size, color);
        } else {
          drawPlain(ctx, lines[j], 0, 0, color);
        }
        ctx.restore();
      } else {
        if (st.kind === "metal") {
          drawMetal(ctx, lines[j], cx, ly, size, color);
        } else {
          drawPlain(ctx, lines[j], cx, ly, color);
        }
      }
    }

    ctx.restore();
  }

  /* ========================================================================
     8) محرك الرسم
     ======================================================================== */
  function getDesign(id) {
    for (var i = 0; i < DESIGNS.length; i += 1) {
      if (DESIGNS[i].id === id) return DESIGNS[i];
    }
    return DESIGNS[0];
  }

  function paint(canvas, design, title, hires, fKey, scale, opts) {
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var k = canvas.width / PREVIEW_W;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.scale(k, k);

    var src = hires ? artFull[design.n] : (artPreview[design.n] || artFull[design.n]);
    if (src) {
      try {
        ctx.drawImage(src, 0, 0, PREVIEW_W, PREVIEW_H);
      } catch (e) { /* صورة غير جاهزة */ }
    }

    paintTitle(ctx, design, title, fKey || state.font, scale, opts);
    ctx.restore();
  }

  /* ========================================================================
     9) حالة الواجهة والعناصر
     ======================================================================== */
  var MAX_TITLES = 40;
  /* العناوين المكتشفة تلقائيًا من الرسالة قد تتجاوز حد الاستوديو (رسالة بفهرس طويل) */
  var MAX_AUTO_TITLES = 120;
  /* حدود تكبير/تصغير نص العنوان (نسبة من الحجم التلقائي) */
  var SCALE_MIN = 0.6;
  var SCALE_MAX = 1.6;
  var SCALE_STEP = 0.05;

  var state = {
    lang: "ar",
    tpl: DESIGNS[0].id,
    filter: "all",
    font: "rockwell",
    bold: true,
    scale: 1,
    wrap: "auto",
    titles: [],
    titleRows: [],
    page: 0,
    activeRow: 0
  };

  var els = {};
  var toastTimer = 0;
  var rafId = 0;
  var previewTimer = 0;
  var exportBusy = false;

  var MERGE_DEFAULT_DESIGN = "classic-flourish";

  /* حالة الدمج الذكي: قراءة الرسالة، رصد المواضع، ثم الدمج */
  var mergeState = {
    bytes: null,
    fileName: "",
    fileSize: 0,
    pageCount: 0,
    pageSize: null,
    items: [],
    pageSequence: null,
    blankCounter: 0,
    dividerEntryCounter: 0,
    scanned: false,
    foundCount: 0,
    busy: false,
    globalScale: 1,
    designChosen: MERGE_DEFAULT_DESIGN,
    designDrawerOpen: false,
    logo: null,
    logoUrl: "",
    logoName: "",
    dismissedSuggest: {},
    pages: null,
    autoCandidates: [],
    autoDismissed: {},
    autoOpen: false,
    /* الخط الفعلي المستخدم في المعاينة وPDF: خط من ملفات المشروع أو ملف مرفوع */
    fontBytes: null,
    fontName: "",
    customFamily: "",
    fontOrigin: "",          /* "project" أو "upload" */
    fontKey: "",             /* خط المشروع المحمَّل حاليًا */
    fontPath: "",
    fontLabel: "",
    fontLoadingKey: "",
    fontErrorKey: "",
    fontErrorMsg: "",
    fontToken: 0,
    fontPromise: null,
    embedMode: "",           /* "" قبل البناء، ثم "vector" أو "raster" أو "fallback" */
    loadToken: 0,
    scanToken: 0,
    mergeToken: 0,
    pdfWorkerSrc: "",
    workerBlobUrl: "",
    workerReadyPromise: null,
    pdfDoc: null,
    pdfDocBytes: null,
    pdfDocPromise: null,
    pdfDocPromiseBytes: null
  };

  var previewState = {
    open: false,
    bytes: null,
    stale: false,
    doc: null,
    outline: [],
    visibleIndices: [],
    mode: "grid",
    filter: "all",
    size: "md",
    readerIndex: 0,
    readerZoom: 1,
    spreadZoom: 1,
    highlightItem: null,
    highlightEntryId: "",
    selectedEntryId: "",
    token: 0,
    renderToken: 0,
    observer: null,
    lastFocus: null,
    count: 0,
    thumbCache: {},
    thumbCacheOrder: [],
    readerCache: {},
    readerCacheOrder: [],
    textCache: {},
    textCacheOrder: [],
    textPending: {},
    selBarText: "",
    selBarPage: 0,
    selBarTimer: 0,
    builtCards: [],
    builtByEntryId: {},
    renderQueue: [],
    activeJobs: [],
    activeRenders: 0,
    isScrolling: false,
    exporting: false,
    scrollIdleTimer: 0,
    scrollDockRaf: 0,
    prefetchTimer: 0,
    spreadUpgradeTimer: 0,
    lastScrollTop: 0,
    lastScrollTime: 0,
    gridGeneration: 0
  };
  var mergePreviewTimer = 0;
  var mergeScripts = {};

  function t(key) {
    var dict = I18N[state.lang] || I18N.ar;
    return dict[key] != null ? dict[key] : (I18N.ar[key] || key);
  }

  /* ينظّف عنوانًا واحدًا مع الحفاظ على الأسطر اليدوية داخله */
  function cleanTitle(raw) {
    return String(raw || "")
      .replace(/\r\n?/g, "\n")
      .split("\n")
      .map(function (line) { return line.trim(); })
      .filter(Boolean)
      .join("\n");
  }

  function rowInputs() {
    return Array.prototype.slice.call(
      els.titleList.querySelectorAll(".cb-title-input")
    );
  }

  function currentTitle() {
    return state.titles[state.page] || "";
  }

  function cacheEls() {
    els.langToggle = document.getElementById("langToggle");
    els.langLabel = document.getElementById("langToggleLabel");
    els.titleList = document.getElementById("titleList");
    els.fontSelect = document.getElementById("fontSelect");
    els.boldToggle = document.getElementById("boldToggle");
    els.sizeDown = document.getElementById("sizeDown");
    els.sizeUp = document.getElementById("sizeUp");
    els.sizeValue = document.getElementById("sizeValue");
    els.wrapSelect = document.getElementById("wrapSelect");
    els.previewCol = document.getElementById("previewCol");
    els.previewCard = document.getElementById("previewCard");
    els.previewPaper = document.getElementById("previewPaper");
    els.previewActiveChip = document.getElementById("previewActiveChip");
    els.previewZoomBtn = document.getElementById("previewZoomBtn");
    els.previewCollapseBtn = document.getElementById("previewCollapseBtn");
    els.previewCollapseLabel = document.getElementById("previewCollapseLabel");
    els.zoomModal = document.getElementById("previewZoomModal");
    els.zoomBackdrop = document.getElementById("zoomBackdrop");
    els.zoomCloseBtn = document.getElementById("zoomCloseBtn");
    els.zoomDoneBtn = document.getElementById("zoomDoneBtn");
    els.zoomCanvas = document.getElementById("zoomCanvas");
    els.zoomMeta = document.getElementById("zoomMeta");
    els.zoomNav = document.getElementById("zoomNav");
    els.zoomPrevBtn = document.getElementById("zoomPrevBtn");
    els.zoomNextBtn = document.getElementById("zoomNextBtn");
    els.zoomPageCounter = document.getElementById("zoomPageCounter");
    els.addRowBtn = document.getElementById("addRowBtn");
    els.resetBtn = document.getElementById("resetBtn");
    els.pdfBtn = document.getElementById("pdfBtn");
    els.wordBtn = document.getElementById("wordBtn");
    els.wa = document.getElementById("waCta");
    els.filters = document.getElementById("filterGroup");
    els.grid = document.getElementById("templateGrid");
    els.count = document.getElementById("galleryCount");
    els.titlesCount = document.getElementById("titlesCount");
    els.preview = document.getElementById("previewCanvas");
    els.previewTemplate = document.getElementById("previewTemplate");
    els.previewMeta = document.getElementById("previewMeta");
    els.nav = document.getElementById("previewNav");
    els.prevBtn = document.getElementById("prevPage");
    els.nextBtn = document.getElementById("nextPage");
    els.pageCounter = document.getElementById("pageCounter");
    els.form = document.getElementById("customizer");
    els.toast = document.getElementById("toast");
    els.year = document.getElementById("cbYear");
    els.statTemplates = document.getElementById("statTemplates");
    els.statFormats = document.getElementById("statFormats");
    els.statDpi = document.getElementById("statDpi");

    /* الدمج الذكي */
    els.mergeTitles = document.getElementById("mergeTitles");
    els.mergeTitlesCount = document.getElementById("mergeTitlesCount");
    els.mergeTitleSuggest = document.getElementById("mergeTitleSuggest");
    els.mergeFromStudio = document.getElementById("mergeFromStudio");
    els.mergeDrop = document.getElementById("mergeDrop");
    els.mergeFile = document.getElementById("mergeFile");
    els.mergeFileInfo = document.getElementById("mergeFileInfo");
    els.mergeFileName = document.getElementById("mergeFileName");
    els.mergeFileMeta = document.getElementById("mergeFileMeta");
    els.mergeStatus = document.getElementById("mergeStatus");
    els.mergeDesign = document.getElementById("mergeDesign");
    els.mergeDesignPicker = document.getElementById("mergeDesignPicker");
    els.mergeDesignThumb = document.getElementById("mergeDesignThumb");
    els.mergeDesignDefaultBadge = document.getElementById("mergeDesignDefaultBadge");
    els.mergeDesignName = document.getElementById("mergeDesignName");
    els.mergeDesignToggle = document.getElementById("mergeDesignToggle");
    els.mergeDesignToggleLabel = document.getElementById("mergeDesignToggleLabel");
    els.mergeDesignDrawer = document.getElementById("mergeDesignDrawer");
    els.mergeDesignGrid = document.getElementById("mergeDesignGrid");
    els.mergeFontSelect = document.getElementById("mergeFontSelect");
    els.mergeWrap = document.getElementById("mergeWrap");
    els.mergeScaleDown = document.getElementById("mergeScaleDown");
    els.mergeScaleValue = document.getElementById("mergeScaleValue");
    els.mergeScaleUp = document.getElementById("mergeScaleUp");
    els.mergeApplyUnified = document.getElementById("mergeApplyUnified");
    els.mergeBold = document.getElementById("mergeBold");
    els.mergeColorOn = document.getElementById("mergeColorOn");
    els.mergeColor = document.getElementById("mergeColor");
    els.mergeLogo = document.getElementById("mergeLogo");
    els.mergeLogoName = document.getElementById("mergeLogoName");
    els.mergeLogoClear = document.getElementById("mergeLogoClear");
    els.mergePreview = document.getElementById("mergePreview");
    els.mergeScan = document.getElementById("mergeScan");
    els.mergeAutoDetect = document.getElementById("mergeAutoDetect");
    els.mergeAutoSource = document.getElementById("mergeAutoSource");
    els.mergeFontFile = document.getElementById("mergeFontFile");
    els.mergeFontName = document.getElementById("mergeFontName");
    els.mergeFontClear = document.getElementById("mergeFontClear");
    els.mergeFontNotice = document.getElementById("mergeFontNotice");
    els.mergeAllowRepeat = document.getElementById("mergeAllowRepeat");
    els.mergeAutoPanel = document.getElementById("mergeAutoPanel");
    els.mergeAutoCount = document.getElementById("mergeAutoCount");
    els.mergeAutoList = document.getElementById("mergeAutoList");
    els.mergeAutoEmpty = document.getElementById("mergeAutoEmpty");
    els.mergeAutoConfirm = document.getElementById("mergeAutoConfirm");
    els.mergeAutoRestore = document.getElementById("mergeAutoRestore");
    els.mergeAutoCancel = document.getElementById("mergeAutoCancel");
    els.mergeAutoStatus = document.getElementById("mergeAutoStatus");
    els.mergeReview = document.getElementById("mergeReview");
    els.mergeReviewCount = document.getElementById("mergeReviewCount");
    els.mergeReviewEmpty = document.getElementById("mergeReviewEmpty");
    els.mergeTableWrap = document.getElementById("mergeTableWrap");
    els.mergeRows = document.getElementById("mergeRows");
    els.mergeAddForm = document.getElementById("mergeAddForm");
    els.mergeAddName = document.getElementById("mergeAddName");
    els.mergeAddPage = document.getElementById("mergeAddPage");
    els.mergeDownload = document.getElementById("mergeDownload");
    els.mergeDownloadWord = document.getElementById("mergeDownloadWord");
    els.mergeSummary = document.getElementById("mergeSummary");
    els.mergePreviewBtn = document.getElementById("mergePreviewBtn");
    els.mergePreviewModal = document.getElementById("mergePreviewModal");
    els.mergePreviewBody = document.getElementById("mergePreviewBody");
    els.mergePreviewPages = document.getElementById("mergePreviewPages");
    els.mergePreviewReader = document.getElementById("mergePreviewReader");
    els.mergePreviewReaderPage = document.getElementById("mergePreviewReaderPage");
    els.mergePreviewReaderCanvas = document.getElementById("mergePreviewReaderCanvas");
    els.mergePreviewReaderTextLayer = document.getElementById("mergePreviewReaderTextLayer");
    els.mergePreviewReaderCanvasWrap = document.getElementById("mergePreviewReaderCanvasWrap");
    els.mergePreviewSelBar = document.getElementById("mergePreviewSelBar");
    els.mergePreviewSelCopy = document.getElementById("mergePreviewSelCopy");
    els.mergePreviewSelAdd = document.getElementById("mergePreviewSelAdd");
    els.mergePreviewSelAddLabel = document.getElementById("mergePreviewSelAddLabel");
    els.mergePreviewReaderSide = document.getElementById("mergePreviewReaderSide");
    els.mergePreviewReaderPrev = document.getElementById("mergePreviewReaderPrev");
    els.mergePreviewReaderNext = document.getElementById("mergePreviewReaderNext");
    els.mergePreviewReaderCounter = document.getElementById("mergePreviewReaderCounter");
    els.mergePreviewZoomOut = document.getElementById("mergePreviewZoomOut");
    els.mergePreviewZoomIn = document.getElementById("mergePreviewZoomIn");
    els.mergePreviewZoomVal = document.getElementById("mergePreviewZoomVal");
    els.mergePreviewModeGrid = document.getElementById("mergePreviewModeGrid");
    els.mergePreviewModeSpread = document.getElementById("mergePreviewModeSpread");
    els.mergePreviewModeReader = document.getElementById("mergePreviewModeReader");
    els.mergePreviewJumpDivider = document.getElementById("mergePreviewJumpDivider");
    els.mergePreviewJumpForm = document.getElementById("mergePreviewJumpForm");
    els.mergePreviewJumpPage = document.getElementById("mergePreviewJumpPage");
    els.mergePreviewFilterGroup = document.getElementById("mergePreviewFilterGroup");
    els.mergePreviewSizeGroup = document.getElementById("mergePreviewSizeGroup");
    els.mergePreviewSpreadZoomGroup = document.getElementById("mergePreviewSpreadZoomGroup");
    els.mergePreviewSpreadZoomOut = document.getElementById("mergePreviewSpreadZoomOut");
    els.mergePreviewSpreadZoomIn = document.getElementById("mergePreviewSpreadZoomIn");
    els.mergePreviewSpreadZoomVal = document.getElementById("mergePreviewSpreadZoomVal");
    els.mergePreviewAddForm = document.getElementById("mergePreviewAddForm");
    els.mergePreviewAddName = document.getElementById("mergePreviewAddName");
    els.mergePreviewAddPage = document.getElementById("mergePreviewAddPage");
    els.mergePreviewAddBlankBtn = document.getElementById("mergePreviewAddBlankBtn");
    els.mergePreviewUnifiedWrap = document.getElementById("mergePreviewUnifiedWrap");
    els.mergePreviewUnifiedScaleDown = document.getElementById("mergePreviewUnifiedScaleDown");
    els.mergePreviewUnifiedScaleVal = document.getElementById("mergePreviewUnifiedScaleVal");
    els.mergePreviewUnifiedScaleUp = document.getElementById("mergePreviewUnifiedScaleUp");
    els.mergePreviewApplyUnified = document.getElementById("mergePreviewApplyUnified");
    els.mergePreviewEmpty = document.getElementById("mergePreviewEmpty");
    els.mergePreviewScrollDock = document.getElementById("mergePreviewScrollDock");
    els.mergePreviewScrollTop = document.getElementById("mergePreviewScrollTop");
    els.mergePreviewScrollBottom = document.getElementById("mergePreviewScrollBottom");
    els.mergePreviewStatus = document.getElementById("mergePreviewStatus");
    els.mergePreviewClose = document.getElementById("mergePreviewClose");
    els.mergePreviewRefresh = document.getElementById("mergePreviewRefresh");
    els.mergePreviewDownloadWord = document.getElementById("mergePreviewDownloadWord");
    els.mergePreviewDownload = document.getElementById("mergePreviewDownload");
    els.mergeProgressOverlay = document.getElementById("mergeProgressOverlay");
    els.mergeProgressTitle = document.getElementById("mergeProgressTitle");
    els.mergeProgressStage = document.getElementById("mergeProgressStage");
    els.mergeProgressFill = document.getElementById("mergeProgressFill");
    els.mergeProgressPct = document.getElementById("mergeProgressPct");
    els.mergeProgressSteps = document.getElementById("mergeProgressSteps");
  }

  function updateTitlesCount() {
    var n = state.titles.length;
    els.titlesCount.textContent =
      n === 0
        ? t("noTitles")
        : n === 1
          ? t("titlesCountOne")
          : t("titlesCountMany").replace("{n}", fmtNum(n));
  }

  /* يعيد بناء state.titles من الخانات، ويجعل المعاينة تتبع الخانة النشطة */
  function syncFromRows() {
    var values = rowInputs().map(function (input) { return input.value; });
    var cleaned = values.map(cleanTitle);

    state.titleRows = [];
    state.titles = [];
    cleaned.forEach(function (value, index) {
      if (!value) return;
      state.titleRows.push(index);
      state.titles.push(value);
    });

    if (state.activeRow >= values.length) {
      state.activeRow = Math.max(0, values.length - 1);
    }

    var active = Math.min(state.activeRow, Math.max(0, cleaned.length - 1));
    var before = 0;
    for (var i = 0; i < active; i += 1) {
      if (cleaned[i]) before += 1;
    }
    state.page = cleaned[active] ? before : Math.max(0, before - 1);
    if (state.page >= state.titles.length) {
      state.page = Math.max(0, state.titles.length - 1);
    }

    updateTitlesCount();
    updateRowNumbers();
  }

  function updateRowNumbers() {
    var rows = Array.prototype.slice.call(
      els.titleList.querySelectorAll(".cb-title-row")
    );
    rows.forEach(function (row, index) {
      row.classList.toggle("is-active", index === state.activeRow);
      var num = row.querySelector(".cb-title-num");
      var rm = row.querySelector(".cb-title-remove");
      if (num) num.textContent = fmtNum(index + 1);
      if (rm) {
        rm.hidden = rows.length === 1;
        rm.setAttribute(
          "aria-label",
          t("removeTitle") + " " + fmtNum(index + 1)
        );
      }
    });
    if (els.addRowBtn) els.addRowBtn.disabled = rows.length >= MAX_TITLES;
  }

  function autoGrow(input) {
    input.style.height = "auto";
    var max = 138;
    var next = Math.min(input.scrollHeight + 2, max);
    input.style.height = next + "px";
    input.style.overflowY = input.scrollHeight > max ? "auto" : "hidden";
  }

  function appendRow(value, focus) {
    var rows = rowInputs();
    if (rows.length >= MAX_TITLES) return null;

    var index = rows.length;
    var row = document.createElement("div");
    row.className = "cb-title-row";

    var num = document.createElement("span");
    num.className = "cb-title-num";
    num.setAttribute("aria-hidden", "true");

    var input = document.createElement("textarea");
    input.className = "cb-input cb-title-input";
    input.rows = 1;
    input.maxLength = 600;
    input.autocomplete = "off";
    input.spellcheck = false;
    input.value = value || "";
    input.placeholder = index === 0 ? t("titlePlaceholder") : t("nextTitlePlaceholder");
    input.setAttribute(
      "aria-label",
      t("titleLabel") + " " + fmtNum(index + 1)
    );

    var remove = document.createElement("button");
    remove.type = "button";
    remove.className = "cb-title-remove";
    remove.tabIndex = -1;
    remove.innerHTML =
      '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>';

    row.appendChild(num);
    row.appendChild(input);
    row.appendChild(remove);
    els.titleList.appendChild(row);

    autoGrow(input);
    updateRowNumbers();
    if (focus) {
      input.focus();
      var end = input.value.length;
      try { input.setSelectionRange(end, end); } catch (e) { /* تجاهل */ }
    }
    return input;
  }

  /* يضمن وجود خانة فارغة واحدة في النهاية، ويحذف الفراغات الزائدة */
  function ensureTail() {
    var rows = rowInputs();

    while (rows.length > 1) {
      var last = rows[rows.length - 1];
      var prev = rows[rows.length - 2];
      if (cleanTitle(last.value) || cleanTitle(prev.value)) break;
      if (rows.length - 1 === state.activeRow) break;
      var wrap = last.closest(".cb-title-row");
      if (wrap) wrap.remove();
      rows.pop();
      if (rows.length - 1 < state.activeRow) state.activeRow = Math.max(0, rows.length - 1);
    }

    rows = rowInputs();
    if (!rows.length) {
      appendRow("", true);
      return;
    }
    var lastVal = cleanTitle(rows[rows.length - 1].value);
    if (rows.length < MAX_TITLES && lastVal) {
      appendRow("", false);
    }
  }

  function removeRowAt(index) {
    var rows = rowInputs();
    if (rows.length <= 1) return;
    var wrap = rows[index].closest(".cb-title-row");
    if (wrap) wrap.remove();
    updateRowNumbers();
    state.activeRow = Math.max(0, Math.min(index, rowInputs().length - 1));
    ensureTail();
    syncFromRows();
    var next = rowInputs()[state.activeRow];
    if (next) next.focus();
    schedulePreview();
  }

  function renderRows(values, focusIndex, shouldFocus) {
    els.titleList.innerHTML = "";
    values.forEach(function (value) {
      appendRow(value, false);
    });
    if (!rowInputs().length) appendRow("", false);
    ensureTail();
    state.activeRow = Math.max(0, Math.min(focusIndex || 0, rowInputs().length - 1));
    syncFromRows();
    if (shouldFocus !== false) {
      var target = rowInputs()[state.activeRow];
      if (target) target.focus();
    }
  }

  function focusTitle(index) {
    var input = rowInputs()[index];
    if (!input) return;
    state.activeRow = index;
    input.focus();
    var end = input.value.length;
    try { input.setSelectionRange(end, end); } catch (e) { /* تجاهل */ }
  }

  /* يضيف فاصلًا جديدًا: يستخدم الخانة الفارغة الجاهزة في النهاية أو ينشئ واحدة */
  function addBreak() {
    var rows = rowInputs();
    if (!rows.length) {
      appendRow("", true);
      state.activeRow = 0;
      syncFromRows();
      schedulePreview();
      return;
    }
    if (rows.length >= MAX_TITLES) return;

    var last = rows[rows.length - 1];
    if (!cleanTitle(last.value)) {
      focusTitle(rows.length - 1);
      return;
    }

    if (!appendRow("", true)) return;
    state.activeRow = rowInputs().length - 1;
    syncFromRows();
    schedulePreview();
  }

  function visibleDesigns() {
    if (state.filter === "all") return DESIGNS;
    return DESIGNS.filter(function (item) {
      return item.cat === state.filter;
    });
  }

  function updateCount() {
    els.count.textContent = t("countTemplates").replace(
      "{n}",
      fmtNum(visibleDesigns().length)
    );
  }

  function drawPreview() {
    var design = getDesign(state.tpl);
    ensureArt(design.n);
    paint(els.preview, design, currentTitle(), false, state.font, state.scale, {
      wrap: state.wrap
    });

    var total = state.titles.length;
    els.previewTemplate.textContent = design.name[state.lang] || design.name.ar;
    els.previewMeta.textContent =
      t("cat" + cap(design.cat)) +
      " • " +
      (total
        ? t("pageOf")
            .replace("{i}", fmtNum(state.page + 1))
            .replace("{n}", fmtNum(total))
        : t("noTitles"));

    var counterText = fmtNum(total ? state.page + 1 : 0) + " / " + fmtNum(total);
    els.nav.hidden = total <= 1;
    els.pageCounter.textContent = counterText;
    els.prevBtn.disabled = state.page <= 0;
    els.nextBtn.disabled = total === 0 || state.page >= total - 1;

    if (els.previewActiveChip) {
      els.previewActiveChip.textContent = counterText;
    }

    drawZoomPreview();
  }

  /* ========================================================================
     11) تكبير وتصغير نص العنوان + المعاينة الحية المثبتة والتكبير الكامل
     ======================================================================== */
  function updateScaleUI() {
    var percent = Math.round(state.scale * 100);

    if (els.sizeValue) {
      els.sizeValue.textContent = percent + "%";
      els.sizeValue.setAttribute(
        "aria-label",
        t("sizeReset") + " (" + percent + "%)"
      );
    }
    if (els.sizeDown) {
      els.sizeDown.disabled = state.scale <= SCALE_MIN + 0.0001;
      els.sizeDown.setAttribute("aria-label", t("sizeDown"));
    }
    if (els.sizeUp) {
      els.sizeUp.disabled = state.scale >= SCALE_MAX - 0.0001;
      els.sizeUp.setAttribute("aria-label", t("sizeUp"));
    }
  }

  function setScale(next) {
    var clamped = Math.min(
      SCALE_MAX,
      Math.max(SCALE_MIN, Math.round(next * 100) / 100)
    );
    if (clamped === state.scale) return;
    state.scale = clamped;
    updateScaleUI();
    schedulePreview();
  }

  var previewCollapsed = false;

  function drawZoomPreview() {
    if (!els.zoomModal || els.zoomModal.hidden || !els.zoomCanvas) return;

    var design = getDesign(state.tpl);
    ensureArt(design.n);
    paint(els.zoomCanvas, design, currentTitle(), false, state.font, state.scale, {
      wrap: state.wrap
    });

    var total = state.titles.length;
    var counterText = fmtNum(total ? state.page + 1 : 0) + " / " + fmtNum(total);
    if (els.zoomMeta) {
      els.zoomMeta.textContent =
        (design.name[state.lang] || design.name.ar) +
        " • " +
        (total
          ? t("pageOf")
              .replace("{i}", fmtNum(state.page + 1))
              .replace("{n}", fmtNum(total))
          : t("noTitles"));
    }
    if (els.zoomNav) els.zoomNav.hidden = total <= 1;
    if (els.zoomPageCounter) els.zoomPageCounter.textContent = counterText;
    if (els.zoomPrevBtn) els.zoomPrevBtn.disabled = state.page <= 0;
    if (els.zoomNextBtn) els.zoomNextBtn.disabled = total === 0 || state.page >= total - 1;
  }

  function openZoomModal() {
    if (!els.zoomModal) return;
    els.zoomModal.hidden = false;
    document.body.classList.add("cb-zoom-open");
    drawZoomPreview();
    if (els.zoomCloseBtn) els.zoomCloseBtn.focus();
  }

  function closeZoomModal() {
    if (!els.zoomModal || els.zoomModal.hidden) return;
    els.zoomModal.hidden = true;
    document.body.classList.remove("cb-zoom-open");
    if (els.previewZoomBtn) els.previewZoomBtn.focus();
  }

  function syncCollapseUI() {
    if (!els.previewCard || !els.previewCollapseBtn) return;
    els.previewCard.classList.toggle("is-collapsed", previewCollapsed);
    els.previewCollapseBtn.setAttribute("aria-expanded", String(!previewCollapsed));
    els.previewCollapseBtn.setAttribute(
      "aria-label",
      previewCollapsed ? t("expandAria") : t("collapseAria")
    );
    if (els.previewCollapseLabel) {
      els.previewCollapseLabel.textContent = previewCollapsed
        ? t("expandPreview")
        : t("collapsePreview");
    }
    if (els.previewPaper) {
      els.previewPaper.setAttribute("aria-label", t("previewActiveAria"));
    }
    syncMobileViewport();
  }

  /* يضبط ارتفاع المعاينة المثبتة على الموبايل بذكاء مع ظهور لوحة المفاتيح */
  function syncMobileViewport() {
    if (!els.previewCol) return;
    var root = document.documentElement;
    if (window.innerWidth > 980) {
      root.style.removeProperty("--cb-mobile-paper-h");
      root.style.removeProperty("--cb-scroll-offset");
      return;
    }

    var vvH = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    var isCompactViewport = vvH < 560;
    var targetPaperH = isCompactViewport
      ? Math.max(155, Math.min(220, Math.round(vvH * 0.37)))
      : Math.max(220, Math.min(320, Math.round(vvH * 0.34)));

    root.style.setProperty("--cb-mobile-paper-h", targetPaperH + "px");
    var scrollOffset = previewCollapsed ? 124 : targetPaperH + 150;
    root.style.setProperty("--cb-scroll-offset", scrollOffset + "px");
  }

  function watchLivePreview() {
    if (els.form && els.previewCard) {
      els.form.addEventListener("focusin", function () {
        els.previewCard.classList.add("is-typing");
        syncMobileViewport();
      });
      els.form.addEventListener("focusout", function (event) {
        if (els.form.contains(event.relatedTarget)) return;
        els.previewCard.classList.remove("is-typing");
      });
    }

    if (els.previewCollapseBtn) {
      els.previewCollapseBtn.addEventListener("click", function () {
        previewCollapsed = !previewCollapsed;
        syncCollapseUI();
      });
    }

    if (els.previewZoomBtn) {
      els.previewZoomBtn.addEventListener("click", openZoomModal);
    }

    if (els.previewPaper) {
      els.previewPaper.addEventListener("click", openZoomModal);
      els.previewPaper.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openZoomModal();
        }
      });
    }

    if (els.zoomCloseBtn) els.zoomCloseBtn.addEventListener("click", closeZoomModal);
    if (els.zoomDoneBtn) els.zoomDoneBtn.addEventListener("click", closeZoomModal);
    if (els.zoomBackdrop) els.zoomBackdrop.addEventListener("click", closeZoomModal);
    if (els.zoomPrevBtn) {
      els.zoomPrevBtn.addEventListener("click", function () {
        goToPage(state.page - 1, true);
      });
    }
    if (els.zoomNextBtn) {
      els.zoomNextBtn.addEventListener("click", function () {
        goToPage(state.page + 1, true);
      });
    }

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && els.zoomModal && !els.zoomModal.hidden) {
        closeZoomModal();
      }
    });

    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", syncMobileViewport);
    }
    window.addEventListener("resize", syncMobileViewport);
    syncCollapseUI();
  }

  function schedulePreview() {
    if (rafId || previewTimer) return;
    rafId = window.requestAnimationFrame(function () {
      rafId = 0;
      if (previewTimer) {
        window.clearTimeout(previewTimer);
        previewTimer = 0;
      }
      drawPreview();
      updateWa();
    });
    /* احتياط: بعض المتصفحات تؤجل requestAnimationFrame في التبويبات غير النشطة،
       فنرسم بعد مهلة قصيرة حتى لا تتجمد المعاينة أثناء الكتابة. */
    previewTimer = window.setTimeout(function () {
      previewTimer = 0;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      drawPreview();
      updateWa();
    }, 140);
  }

  /* ========================================================================
     10) معرض التصميمات
     ======================================================================== */
  var THUMB_W = 300;
  var THUMB_H = 424;

  /* يرسم عنوانًا تجريبيًا فوق الصورة المصغّرة ليوضّح موضع العنوان */
  function drawThumbTitle(canvas, design, fKey) {
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    var k = canvas.width / PREVIEW_W;
    ctx.save();
    ctx.scale(k, k);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    paintTitle(ctx, design, t("sampleTitle"), fKey || state.font, 1);
    ctx.restore();
  }

  function buildGallery() {
    var list = visibleDesigns();
    els.grid.innerHTML = "";

    list.forEach(function (design) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cb-tpl";
      btn.setAttribute("data-id", design.id);
      btn.setAttribute("aria-pressed", String(design.id === state.tpl));
      btn.setAttribute("aria-label", design.name[state.lang] || design.name.ar);
      btn.setAttribute("data-umami-event", "Chapter_Breaks_Template_Select");
      btn.setAttribute("data-umami-event-template", design.id);
      btn.setAttribute("data-umami-event-category", design.cat);

      var thumb = document.createElement("span");
      thumb.className = "cb-tpl-thumb";

      var img = document.createElement("img");
      img.alt = "";
      img.width = THUMB_W;
      img.height = THUMB_H;
      img.loading = "lazy";
      img.decoding = "async";
      thumb.appendChild(img);

      var overlay = document.createElement("canvas");
      overlay.width = THUMB_W;
      overlay.height = THUMB_H;
      overlay.setAttribute("aria-hidden", "true");
      thumb.appendChild(overlay);

      img.addEventListener("load", function () {
        drawThumbTitle(overlay, design, state.font);
      });
      img.src = thumbSrc(design.n);
      if (img.complete && img.naturalWidth) {
        drawThumbTitle(overlay, design, state.font);
      }

      var meta = document.createElement("span");
      meta.className = "cb-tpl-meta";

      var name = document.createElement("span");
      name.className = "cb-tpl-name";
      name.textContent = design.name[state.lang] || design.name.ar;

      var cat = document.createElement("span");
      cat.className = "cb-tpl-cat";
      cat.textContent = t("cat" + cap(design.cat));

      meta.appendChild(name);
      meta.appendChild(cat);
      btn.appendChild(thumb);
      btn.appendChild(meta);
      els.grid.appendChild(btn);
    });

    updateCount();
  }

  function syncTemplates() {
    Array.prototype.forEach.call(els.grid.querySelectorAll(".cb-tpl"), function (btn) {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-id") === state.tpl));
    });
  }

  /* ========================================================================
     11) التصدير: PDF (jsPDF) أو Word (OOXML + ZIP بدون مكتبات)
     ======================================================================== */
  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      els.toast.classList.remove("is-visible");
    }, 2800);
  }

  function ensureArtAsync(n) {
    return new Promise(function (resolve) {
      ensureArt(n, resolve);
    });
  }

  function nextTick() {
    return new Promise(function (resolve) {
      window.setTimeout(resolve, 0);
    });
  }

  function isBusy() {
    return exportBusy;
  }

  function setBusy(busy, activeBtn) {
    exportBusy = busy;
    [els.pdfBtn, els.wordBtn].forEach(function (btn) {
      if (!btn) return;
      btn.disabled = busy;
      if (!busy) btn.removeAttribute("aria-busy");
    });
    if (busy && activeBtn) activeBtn.setAttribute("aria-busy", "true");
  }

  function pdfFileName() {
    return "chapter-breaks-" + state.tpl + "-" + state.titles.length + "-pages.pdf";
  }

  function wordFileName() {
    return "chapter-breaks-" + state.tpl + "-" + state.titles.length + "-pages.docx";
  }

  function requireTitles() {
    var titles = state.titles.slice();
    if (!titles.length) {
      showToast(t("toastEmpty"));
      var first = rowInputs()[0];
      if (first) first.focus();
      return null;
    }
    return titles;
  }

  function downloadPdf() {
    if (isBusy()) return;

    var titles = requireTitles();
    if (!titles) return;

    var JsPDF = window.jspdf && window.jspdf.jsPDF;
    if (!JsPDF) {
      showToast(t("toastLibFail"));
      return;
    }

    var design = getDesign(state.tpl);
    var fKey = state.font;
    setBusy(true, els.pdfBtn);
    showToast(t("toastPdfPrep").replace("{n}", fmtNum(titles.length)));

    Promise.all([ensureArtAsync(design.n), ensureFontsLoaded(fKey, state.bold)])
      .then(function () {
        if (artState[design.n] === 2) throw new Error("art missing");

        var doc = new JsPDF({
          orientation: "portrait",
          unit: "mm",
          format: "a4",
          compress: true
        });
        var canvas = document.createElement("canvas");
        canvas.width = EXPORT_W;
        canvas.height = EXPORT_H;

        var chain = Promise.resolve();
        titles.forEach(function (title, index) {
          chain = chain.then(function () {
            paint(canvas, design, title, true, fKey, state.scale, {
              wrap: state.wrap
            });
            var dataUrl = canvas.toDataURL("image/jpeg", 0.94);

            if (index > 0) doc.addPage("a4", "portrait");
            doc.addImage(dataUrl, "JPEG", 0, 0, 210, 297, undefined, "FAST");
            return nextTick();
          });
        });

        return chain.then(function () {
          doc.save(pdfFileName());
          showToast(t("toastPdfDone").replace("{n}", fmtNum(titles.length)));
        });
      })
      .catch(function () {
        showToast(t("toastPdfFail"));
      })
      .then(function () {
        setBusy(false);
      });
  }

  /* ---------------- أدوات ZIP و DOCX ---------------- */
  var crcTable = (function () {
    var table = new Uint32Array(256);
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) {
        c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      }
      table[n] = c >>> 0;
    }
    return table;
  })();

  function crc32(bytes) {
    var crc = 0xffffffff;
    for (var i = 0; i < bytes.length; i++) {
      crc = crcTable[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function zipStore(entries) {
    var encoder = new TextEncoder();
    var chunks = [];
    var central = [];
    var offset = 0;
    var now = new Date();
    var dosTime =
      (now.getHours() << 11) | (now.getMinutes() << 5) | Math.floor(now.getSeconds() / 2);
    var dosDate =
      ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();

    entries.forEach(function (entry) {
      var name = encoder.encode(entry.name);
      var data = typeof entry.data === "string" ? encoder.encode(entry.data) : entry.data;
      var crc = crc32(data);

      var local = new Uint8Array(30 + name.length);
      var lv = new DataView(local.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true);
      lv.setUint16(8, 0, true);
      lv.setUint16(10, dosTime, true);
      lv.setUint16(12, dosDate, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, data.length, true);
      lv.setUint32(22, data.length, true);
      lv.setUint16(26, name.length, true);
      lv.setUint16(28, 0, true);
      local.set(name, 30);

      chunks.push(local);
      chunks.push(data);

      var cd = new Uint8Array(46 + name.length);
      var cv = new DataView(cd.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, dosTime, true);
      cv.setUint16(14, dosDate, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, data.length, true);
      cv.setUint32(24, data.length, true);
      cv.setUint16(28, name.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      cd.set(name, 46);
      central.push(cd);

      offset += local.length + data.length;
    });

    var centralSize = central.reduce(function (sum, part) {
      return sum + part.length;
    }, 0);

    var end = new Uint8Array(22);
    var ev = new DataView(end.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    return new Blob(chunks.concat(central).concat([end]), {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    });
  }

  function xmlEscape(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  /* ========================================================================
     Word قابل للتعديل: نقرأ قالب التصميم الأصلي (.docx) ونستبدل {{TITLE}}
     بنص العنوان، ثم نكرر صفحة القالب بعدد الفواصل. لا صور مسطّحة ولا مكتبات.
     ======================================================================== */
  var wordTemplateCache = {};

  function inflateRaw(data) {
    if (typeof window.DecompressionStream === "undefined") {
      return Promise.reject(new Error("inflate unsupported"));
    }
    var stream = new Blob([data])
      .stream()
      .pipeThrough(new window.DecompressionStream("deflate-raw"));
    return new Response(stream).arrayBuffer().then(function (buffer) {
      return new Uint8Array(buffer);
    });
  }

  function unzipEntries(bytes) {
    var view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    var eocd = -1;
    var min = Math.max(0, bytes.length - 65557);
    for (var i = bytes.length - 22; i >= min; i -= 1) {
      if (view.getUint32(i, true) === 0x06054b50) {
        eocd = i;
        break;
      }
    }
    if (eocd < 0) return Promise.reject(new Error("zip end missing"));

    var total = view.getUint16(eocd + 10, true);
    var pointer = view.getUint32(eocd + 16, true);
    var decoder = new TextDecoder("utf-8");
    var tasks = [];

    for (var k = 0; k < total; k += 1) {
      if (view.getUint32(pointer, true) !== 0x02014b50) {
        return Promise.reject(new Error("zip directory broken"));
      }
      var flags = view.getUint16(pointer + 8, true);
      var method = view.getUint16(pointer + 10, true);
      var compSize = view.getUint32(pointer + 20, true);
      var nameLen = view.getUint16(pointer + 28, true);
      var extraLen = view.getUint16(pointer + 30, true);
      var commentLen = view.getUint16(pointer + 32, true);
      var localOffset = view.getUint32(pointer + 42, true);
      var name = decoder.decode(bytes.subarray(pointer + 46, pointer + 46 + nameLen));

      if (flags & 0x0001) return Promise.reject(new Error("zip encrypted"));

      var localNameLen = view.getUint16(localOffset + 26, true);
      var localExtraLen = view.getUint16(localOffset + 28, true);
      var dataStart = localOffset + 30 + localNameLen + localExtraLen;
      var raw = bytes.subarray(dataStart, dataStart + compSize);

      if (method === 0) {
        tasks.push({ name: name, data: raw });
      } else if (method === 8) {
        tasks.push(
          (function (entryName, rawData) {
            return inflateRaw(rawData).then(function (data) {
              return { name: entryName, data: data };
            });
          })(name, raw)
        );
      } else {
        return Promise.reject(new Error("zip method " + method));
      }

      pointer += 46 + nameLen + extraLen + commentLen;
    }

    return Promise.all(tasks);
  }

  function fetchWordTemplate(n) {
    if (!wordTemplateCache[n]) {
      wordTemplateCache[n] = window
        .fetch("break-templates/break-" + n + ".docx?v=20261211")
        .then(function (response) {
          if (!response.ok) throw new Error("template " + response.status);
          return response.arrayBuffer();
        })
        .then(function (buffer) {
          return new Uint8Array(buffer);
        })
        .catch(function (error) {
          /* لا نحتفظ بالفشل في الذاكرة حتى ينجح إعادة المحاولة بعد رفع الملفات */
          delete wordTemplateCache[n];
          throw error;
        });
    }
    return wordTemplateCache[n];
  }

  function addWordPageBreak(paragraph) {
    if (paragraph.indexOf("<w:pageBreakBefore/>") >= 0) return paragraph;
    if (paragraph.indexOf("<w:pPr>") < 0) {
      return paragraph.replace(/^<w:p(\s[^>]*)?>/, function (open) {
        return open + "<w:pPr><w:pageBreakBefore/></w:pPr>";
      });
    }
    if (/<w:pStyle\b/.test(paragraph)) {
      return paragraph.replace(
        /(<w:pStyle\b[^>]*\/>)/,
        "$1<w:pageBreakBefore/>"
      );
    }
    return paragraph.replace("<w:pPr>", "<w:pPr><w:pageBreakBefore/>");
  }

  function wordTitleParagraph(template, title, design, fKey, isFirst, customOpts) {
    var opts = customOpts || {};
    var scale = typeof opts.scale === "number" && isFinite(opts.scale) ? opts.scale : state.scale;
    var isBold = typeof opts.bold === "boolean" ? opts.bold : state.bold;
    var wrap = opts.wrap || state.wrap;
    var colorHex = opts.color || "";

    var text = cleanTitle(title);
    if (wrap === "one") {
      text = text.replace(/\s*\n+\s*/g, " ").trim();
    }
    var lines = text ? text.split("\n") : [""];
    var runText = lines
      .map(xmlEscape)
      .join('</w:t><w:br/><w:t xml:space="preserve">');
    var paragraph = template.replace("{{TITLE}}", runText);
    var fit = fitTitle(design, text, fKey, scale, isBold, wrap);
    var halfPoints = Math.max(16, Math.round((fit.size * 72 * 2) / 150));
    var fonts = WORD_FONTS[fontKey(fKey)];
    var arabic = hasArabic(text);
    var csFont = arabic ? fonts.cs : fonts.ascii;

    paragraph = paragraph
      .replace(
        /<w:rFonts\b[^>]*\/>/g,
        '<w:rFonts w:ascii="' + fonts.ascii + '" w:eastAsia="' + fonts.ascii +
          '" w:hAnsi="' + fonts.ascii + '" w:cs="' + csFont + '"/>'
      )
      .replace(/<w:sz w:val="\d+"\/>/g, '<w:sz w:val="' + halfPoints + '"/>')
      .replace(/<w:szCs w:val="\d+"\/>/g, '<w:szCs w:val="' + halfPoints + '"/>');

    if (colorHex && /^#[0-9a-fA-F]{6}$/.test(colorHex)) {
      var cleanHex = colorHex.slice(1).toUpperCase();
      if (/<w:color\b[^>]*\/>/.test(paragraph)) {
        paragraph = paragraph.replace(/<w:color\b[^>]*\/>/g, '<w:color w:val="' + cleanHex + '"/>');
      } else {
        paragraph = paragraph.replace(
          /(<w:sz w:val="\d+"\/>)/g,
          '<w:color w:val="' + cleanHex + '"/>$1'
        );
      }
    }

    /* اتجاه الفقرة RTL للعناوين العربية حتى تظهر الأقواس والترقيم في مكانها */
    if (arabic && paragraph.indexOf("<w:bidi/>") < 0) {
      if (/<w:widowControl\b[^>]*\/>/.test(paragraph)) {
        paragraph = paragraph.replace(
          /(<w:widowControl\b[^>]*\/>)/,
          "$1<w:bidi/>"
        );
      } else if (paragraph.indexOf("<w:spacing") >= 0) {
        paragraph = paragraph.replace("<w:spacing", "<w:bidi/><w:spacing");
      } else if (paragraph.indexOf("<w:pPr>") >= 0) {
        paragraph = paragraph.replace("<w:pPr>", "<w:pPr><w:bidi/>");
      }
    }

    if (isBold) {
      var missingBold = !/<w:b\b/.test(paragraph);
      var missingBoldCs = !/<w:bCs\b/.test(paragraph);
      if (missingBold || missingBoldCs) {
        paragraph = paragraph.replace(
          /(<w:rFonts\b[^>]*\/>)/,
          "$1" + (missingBold ? "<w:b/>" : "") + (missingBoldCs ? "<w:bCs/>" : "")
        );
      }
    } else {
      paragraph = paragraph
        .replace(/<w:b\b[^>]*\/>/g, "")
        .replace(/<w:bCs\b[^>]*\/>/g, "");
    }

    if (!isFirst) paragraph = addWordPageBreak(paragraph);
    return paragraph;
  }

  function buildEditableDocumentXml(xml, titles, design, fKey, itemOptsList) {
    var bodyOpen = xml.indexOf("<w:body>");
    if (bodyOpen < 0) throw new Error("body missing");
    var bodyStart = bodyOpen + "<w:body>".length;
    var sectStart = xml.lastIndexOf("<w:sectPr");
    if (sectStart < bodyStart) throw new Error("sectPr missing");

    var template = xml.slice(bodyStart, sectStart).trim();
    if (template.indexOf("{{TITLE}}") < 0) throw new Error("title missing");

    var body = titles
      .map(function (title, index) {
        var opts = itemOptsList && itemOptsList[index] ? itemOptsList[index] : null;
        return wordTitleParagraph(template, title, design, fKey, index === 0, opts);
      })
      .join("");

    return xml.slice(0, bodyStart) + body + xml.slice(sectStart);
  }

  function buildEditableDocx(entries, documentXml) {
    var data = new TextEncoder().encode(documentXml);
    var output = entries.map(function (entry) {
      return entry.name === "word/document.xml"
        ? { name: entry.name, data: data }
        : entry;
    });
    return zipStore(output);
  }

  function canvasJpegBytes(canvas, quality) {
    return new Promise(function (resolve, reject) {
      if (canvas.toBlob) {
        canvas.toBlob(
          function (blob) {
            if (!blob) {
              reject(new Error("jpeg encode failed"));
              return;
            }
            if (blob.arrayBuffer) {
              blob
                .arrayBuffer()
                .then(function (buffer) { resolve(new Uint8Array(buffer)); })
                .catch(reject);
            } else {
              var reader = new FileReader();
              reader.onload = function () {
                resolve(new Uint8Array(reader.result));
              };
              reader.onerror = reject;
              reader.readAsArrayBuffer(blob);
            }
          },
          "image/jpeg",
          quality
        );
        return;
      }

      try {
        var base64 = canvas.toDataURL("image/jpeg", quality).split(",")[1] || "";
        var binary = atob(base64);
        var bytes = new Uint8Array(binary.length);
        for (var i = 0; i < binary.length; i += 1) {
          bytes[i] = binary.charCodeAt(i);
        }
        resolve(bytes);
      } catch (error) {
        reject(error);
      }
    });
  }

  /* تحويل Canvas إلى PNG بدون فقدان لون — يُستخدم لتثبيت النصوص فقط */
  function canvasPngBytes(canvas) {
    return new Promise(function (resolve, reject) {
      if (canvas.toBlob) {
        canvas.toBlob(
          function (blob) {
            if (!blob) {
              reject(new Error("png encode failed"));
              return;
            }
            if (blob.arrayBuffer) {
              blob.arrayBuffer().then(function (buffer) { resolve(new Uint8Array(buffer)); }).catch(reject);
            } else {
              var reader = new FileReader();
              reader.onload = function () { resolve(new Uint8Array(reader.result)); };
              reader.onerror = function () { reject(reader.error); };
              reader.readAsArrayBuffer(blob);
            }
          },
          "image/png"
        );
        return;
      }

      try {
        var base64 = canvas.toDataURL("image/png").split(",")[1] || "";
        var binary = atob(base64);
        var bytes = new Uint8Array(binary.length);
        for (var i = 0; i < binary.length; i += 1) {
          bytes[i] = binary.charCodeAt(i);
        }
        resolve(bytes);
      } catch (error) {
        reject(error);
      }
    });
  }

  function docxAnchorXml(relId, index, title) {
    var cx = 7560000;   /* 21 cm */
    var cy = 10692000;  /* 29.7 cm */
    return (
      "<w:drawing>" +
      '<wp:anchor distT="0" distB="0" distL="0" distR="0" simplePos="0" ' +
      'relativeHeight="251658240" behindDoc="1" locked="1" layoutInCell="1" allowOverlap="1">' +
      '<wp:simplePos x="0" y="0"/>' +
      '<wp:positionH relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionH>' +
      '<wp:positionV relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionV>' +
      '<wp:extent cx="' + cx + '" cy="' + cy + '"/>' +
      '<wp:effectExtent l="0" t="0" r="0" b="0"/>' +
      "<wp:wrapNone/>" +
      '<wp:docPr id="' + index + '" name="Break ' + index + '" descr="' + xmlEscape(title) + '"/>' +
      '<wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr>' +
      '<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">' +
      "<pic:pic>" +
      '<pic:nvPicPr><pic:cNvPr id="' + index + '" name="page' + index + '.jpg"/><pic:cNvPicPr/></pic:nvPicPr>' +
      '<pic:blipFill><a:blip r:embed="' + relId + '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>' +
      '<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm>' +
      '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>' +
      "</pic:pic>" +
      "</a:graphicData></a:graphic>" +
      "</wp:anchor>" +
      "</w:drawing>"
    );
  }

  function docxDocumentXml(media) {
    var body = media
      .map(function (item, index) {
        var pPr =
          "<w:pPr>" +
          (index > 0 ? "<w:pageBreakBefore/>" : "") +
          '<w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/>' +
          "</w:pPr>";
        return "<w:p>" + pPr + "<w:r>" + docxAnchorXml(item.relId, index + 1, item.title) + "</w:r></w:p>";
      })
      .join("");

    var sectPr =
      "<w:sectPr>" +
      '<w:pgSz w:w="11906" w:h="16838"/>' +
      '<w:pgMar w:top="0" w:right="0" w:bottom="0" w:left="0" w:header="0" w:footer="0" w:gutter="0"/>' +
      '<w:cols w:space="0"/>' +
      '<w:docGrid w:linePitch="360"/>' +
      "</w:sectPr>";

    return (
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" ' +
      'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ' +
      'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" ' +
      'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" ' +
      'xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">' +
      "<w:body>" +
      body +
      sectPr +
      "</w:body></w:document>"
    );
  }

  function docxStylesXml() {
    return (
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
      "<w:docDefaults><w:rPrDefault><w:rPr>" +
      '<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Arial"/>' +
      '<w:sz w:val="24"/><w:szCs w:val="24"/>' +
      "</w:rPr></w:rPrDefault>" +
      "<w:pPrDefault><w:pPr>" +
      '<w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/>' +
      "</w:pPr></w:pPrDefault></w:docDefaults>" +
      '<w:style w:type="paragraph" w:default="1" w:styleId="Normal">' +
      '<w:name w:val="Normal"/><w:qFormat/>' +
      "</w:style></w:styles>"
    );
  }

  function docxSettingsXml() {
    return (
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
      '<w:defaultTabStop w:val="708"/>' +
      '<w:characterSpacingControl w:val="doNotCompress"/>' +
      '<w:compat><w:compatSetting w:name="compatibilityMode" ' +
      'w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat>' +
      "</w:settings>"
    );
  }

  function buildChapterDocx(media) {
    var contentTypes =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      '<Default Extension="jpg" ContentType="image/jpeg"/>' +
      '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
      '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>' +
      '<Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>' +
      "</Types>";

    var rootRels =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
      "</Relationships>";

    var rels =
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
      '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>';

    media.forEach(function (item, index) {
      item.relId = "rId" + (index + 3);
      rels +=
        '<Relationship Id="' + item.relId + '" ' +
        'Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" ' +
        'Target="media/page' + (index + 1) + '.jpg"/>';
    });

    var documentRels =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      rels +
      "</Relationships>";

    var entries = [
      { name: "[Content_Types].xml", data: contentTypes },
      { name: "_rels/.rels", data: rootRels },
      { name: "word/document.xml", data: docxDocumentXml(media) },
      { name: "word/styles.xml", data: docxStylesXml() },
      { name: "word/settings.xml", data: docxSettingsXml() },
      { name: "word/_rels/document.xml.rels", data: documentRels }
    ];

    media.forEach(function (item, index) {
      entries.push({ name: "word/media/page" + (index + 1) + ".jpg", data: item.data });
    });

    return zipStore(entries);
  }

  function saveBlob(blob, name) {
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
  }

  /* تنزيل مع مسار بديل لو منع المتصفح رابط التنزيل */
  function savePdfBytes(bytes, name) {
    var blob = new Blob([bytes], { type: "application/pdf" });
    var url = URL.createObjectURL(blob);
    var isIOS =
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

    if (!isIOS) {
      try {
        var link = document.createElement("a");
        link.href = url;
        link.download = name;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
        return true;
      } catch (error) {
        /* نكمل إلى فتح تبويب جديد */
      }
    }

    var opened = window.open(url, "_blank");
    if (!opened) {
      URL.revokeObjectURL(url);
      var blocked = new Error("download blocked");
      blocked.name = "DownloadBlocked";
      throw blocked;
    }
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
    return true;
  }

  function buildImageWord(titles, design, fKey, itemOptsList) {
    return ensureArtAsync(design.n).then(function () {
      if (artState[design.n] === 2) throw new Error("art missing");

      var canvas = document.createElement("canvas");
      canvas.width = EXPORT_W;
      canvas.height = EXPORT_H;
      var media = [];

      var chain = Promise.resolve();
      titles.forEach(function (title, index) {
        chain = chain.then(function () {
          var opts = itemOptsList && itemOptsList[index] ? itemOptsList[index] : null;
          var sc = opts && typeof opts.scale === "number" ? opts.scale : state.scale;
          var paintOpts = opts
            ? {
                bold: typeof opts.bold === "boolean" ? opts.bold : state.bold,
                color: opts.color || "",
                logo: opts.logo || null,
                wrap: opts.wrap || state.wrap,
                customFamily: opts.customFamily || ""
              }
            : { wrap: state.wrap };
          paint(canvas, design, title, true, fKey, sc, paintOpts);
          return canvasJpegBytes(canvas, 0.9).then(function (bytes) {
            media.push({ data: bytes, title: title });
            return nextTick();
          });
        });
      });

      return chain.then(function () {
        return buildChapterDocx(media);
      });
    });
  }

  function downloadWord() {
    if (isBusy()) return;

    var titles = requireTitles();
    if (!titles) return;

    var design = getDesign(state.tpl);
    var fKey = state.font;
    setBusy(true, els.wordBtn);
    showToast(t("toastWordPrep").replace("{n}", fmtNum(titles.length)));

    function done() {
      showToast(t("toastWordDone").replace("{n}", fmtNum(titles.length)));
    }

    function doneImages() {
      showToast(t("toastWordImages"));
    }

    /* المسار الأساسي: قالب Word الأصلي بنص قابل للتعديل.
       لو تعذّر تحميل القالب أو فك ضغطه نرجع لملف الصور كخطة بديلة. */
    fetchWordTemplate(design.n)
      .then(function (bytes) {
        return unzipEntries(bytes);
      })
      .then(function (entries) {
        var documentEntry = null;
        for (var i = 0; i < entries.length; i += 1) {
          if (entries[i].name === "word/document.xml") {
            documentEntry = entries[i];
            break;
          }
        }
        if (!documentEntry) throw new Error("document missing");

        var xml = new TextDecoder("utf-8").decode(documentEntry.data);
        var editableXml = buildEditableDocumentXml(xml, titles, design, fKey);
        saveBlob(buildEditableDocx(entries, editableXml), wordFileName());
        done();
      })
      .catch(function (error) {
        if (window.console && console.warn) {
          console.warn("Word editable path failed:", error);
        }
        return buildImageWord(titles, design, fKey).then(function (blob) {
          saveBlob(blob, wordFileName());
          doneImages();
        });
      })
      .catch(function () {
        showToast(t("toastWordFail"));
      })
      .then(function () {
        setBusy(false);
      });
  }

  /* ========================================================================
     12) رسالة واتساب
     ======================================================================== */
  function updateWa() {
    var design = getDesign(state.tpl);
    var first = state.titles[0] || "";
    var lines = [
      t("waHeader"),
      "",
      "• " + t("waTemplate") + ": " + (design.name[state.lang] || design.name.ar),
      "• " + t("waFont") + ": " + FONT_OPTIONS[fontKey(state.font)].label,
      "• " + t("waWeight") + ": " + (state.bold ? t("waBold") : t("waRegular")),
      "• " + t("waCount") + ": " + fmtNum(state.titles.length)
    ];
    if (first) {
      lines.push("• " + t("waTitle") + ": " + first.split("\n").join(" — "));
    }
    lines.push("• " + t("waLanguage") + ": " + (hasArabic(first || t("defaultTitle")) ? "العربية RTL" : "English LTR"));
    lines.push("");
    lines.push(t("waFooter"));

    els.wa.href =
      "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(lines.join("\n"));
  }

  /* ========================================================================
     13) الدمج الذكي: رصد مواضع الفواصل داخل الرسالة ودمجها في PDF
     ======================================================================== */
  var MERGE_MAX_BYTES = 120 * 1024 * 1024;
  var MERGE_LOGO_MAX = 5 * 1024 * 1024;
  var MERGE_DPI = 300;
  var MERGE_MAX_SIDE = 3508;

  /* مصادر المكتبات: المحلي أولًا ثم CDN عند نقص مجلد vendor على الاستضافة */
  var MERGE_PDFJS_SOURCES = [
    "vendor/pdf.min.js",
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js",
    "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js",
    "https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.min.js"
  ];
  var MERGE_PDFJS_WORKER_SOURCES = [
    "vendor/pdf.worker.min.js",
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js",
    "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js",
    "https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js"
  ];
  var MERGE_PDFLIB_SOURCES = [
    "vendor/pdf-lib.min.js",
    "https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js",
    "https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js",
    "https://unpkg.com/pdf-lib@1.17.1/dist/pdf-lib.min.js"
  ];
  var MERGE_FONTKIT_SOURCES = [
    "vendor/fontkit.umd.min.js",
    "https://cdn.jsdelivr.net/npm/@pdf-lib/fontkit@1.1.1/dist/fontkit.umd.min.js",
    "https://unpkg.com/@pdf-lib/fontkit@1.1.1/dist/fontkit.umd.min.js"
  ];
  /* ملفات الخطوط المضافة داخل المستودع: تُفحص بهذا الترتيب (TTF/OTF/WOFF/WOFF2)
     ويُستخدم أول ملف موجود فعليًا، ثم يُضمَّن في PDF بنفس الملف عبر fontkit أو رندر 300DPI. */
  var PROJECT_FONT_SOURCES = {
    rockwell: {
      label: "Rockwell Condensed",
      candidates: [
        { path: "fonts/Rockwell-Condensed.ttf", file: "Rockwell-Condensed.ttf" },
        { path: "fonts/Rockwell-Condensed.otf", file: "Rockwell-Condensed.otf" },
        { path: "fonts/Rockwell-Condensed.woff2", file: "Rockwell-Condensed.woff2" },
        { path: "fonts/Rockwell-Condensed.woff", file: "Rockwell-Condensed.woff" }
      ]
    },
    cairo: {
      label: "Cairo",
      candidates: [
        { path: "fonts/Cairo-Regular.ttf", file: "Cairo-Regular.ttf" },
        { path: "fonts/Cairo-Regular.otf", file: "Cairo-Regular.otf" },
        { path: "fonts/Cairo-Regular.woff2", file: "Cairo-Regular.woff2" },
        { path: "fonts/Cairo-Regular.woff", file: "Cairo-Regular.woff" }
      ]
    },
    times: {
      label: "Times New Roman",
      candidates: [
        { path: "fonts/times.ttf", file: "times.ttf" },
        { path: "fonts/times.otf", file: "times.otf" },
        { path: "fonts/times.woff2", file: "times.woff2" },
        { path: "fonts/times.woff", file: "times.woff" }
      ]
    },
    amiri: {
      label: "Amiri",
      candidates: [
        { path: "fonts/Amiri.ttf", file: "Amiri.ttf" },
        { path: "fonts/Amiri.otf", file: "Amiri.otf" },
        { path: "fonts/Amiri.woff2", file: "Amiri.woff2" },
        { path: "fonts/Amiri.woff", file: "Amiri.woff" }
      ]
    }
  };
  var MERGE_FONT_EXT_RE = /\.(ttf|otf|woff2?)$/i;
  var MERGE_SCRIPT_TIMEOUT = 15000;
  var MERGE_FONT_MAX = 8 * 1024 * 1024;

  function mergeSetStatus(text, kind) {
    if (!els.mergeStatus) return;
    els.mergeStatus.textContent = text || "";
    els.mergeStatus.classList.toggle("is-ok", kind === "ok");
    els.mergeStatus.classList.toggle("is-error", kind === "error");
  }

  function loadMergeScript(src) {
    if (mergeScripts[src]) return mergeScripts[src];
    mergeScripts[src] = new Promise(function (resolve, reject) {
      var done = false;
      var timer = 0;
      var script = document.createElement("script");
      function cleanup() {
        window.clearTimeout(timer);
        script.onload = null;
        script.onerror = null;
      }
      function fail(message) {
        if (done) return;
        done = true;
        cleanup();
        /* لا نخزّن فشلًا دائمًا حتى يمكن للمصدر التالي أو إعادة المحاولة العمل */
        delete mergeScripts[src];
        reject(new Error(message));
        try {
          if (script.parentNode) script.parentNode.removeChild(script);
        } catch (e) { /* تجاهل */ }
      }
      script.src = src;
      script.async = true;
      script.onload = function () {
        if (done) return;
        done = true;
        cleanup();
        resolve();
      };
      script.onerror = function () { fail("Failed to load " + src); };
      timer = window.setTimeout(function () {
        fail("Timeout loading " + src);
      }, MERGE_SCRIPT_TIMEOUT);
      document.head.appendChild(script);
    });
    return mergeScripts[src];
  }

  /* يجرّب عدة مصادر بالترتيب حتى يتحقق الشرط (وجود المكتبة في window) */
  function loadScriptCandidates(sources, isReady) {
    var index = 0;
    function next(lastError) {
      if (isReady && isReady()) {
        return Promise.resolve(sources[Math.max(0, index - 1)] || sources[0] || "");
      }
      if (index >= sources.length) {
        return Promise.reject(lastError || new Error("library unavailable"));
      }
      var src = sources[index];
      index += 1;
      return loadMergeScript(src)
        .then(function () {
          if (!isReady || isReady()) return src;
          return next(new Error("library missing after " + src));
        })
        .catch(function (error) {
          return next(error);
        });
    }
    return next(null);
  }

  /* تحميل عامل pdf.js كسكربت عادي: يفيد عندما يمنع المتصفح Workers (فتح الصفحة من القرص أو القيود) */
  function preloadPdfJsWorker() {
    if (window.pdfjsWorker) return Promise.resolve();
    var candidates = [];
    if (mergeState.pdfWorkerSrc) candidates.push(mergeState.pdfWorkerSrc);
    MERGE_PDFJS_WORKER_SOURCES.forEach(function (src) {
      if (candidates.indexOf(src) < 0) candidates.push(src);
    });
    return loadScriptCandidates(candidates, function () {
      return !!window.pdfjsWorker;
    }).then(function () { /* جاهز */ });
  }

  /* يتحقق من مصدر العامل قبل استدعاء getDocument حتى لا يعلق pdf.js على عامل معطوب */
  async function ensureMergePdfJsWorker(pdfjs) {
    if (window.pdfjsWorker) return;
    if (mergeState.workerBlobUrl) {
      pdfjs.GlobalWorkerOptions.workerSrc = mergeState.workerBlobUrl;
      return;
    }
    if (mergeState.workerReadyPromise) {
      return mergeState.workerReadyPromise;
    }

    mergeState.workerReadyPromise = (async function () {
      if (location.protocol === "file:" || typeof Worker === "undefined") {
        await preloadPdfJsWorker();
        return;
      }

      var candidates = [];
      if (mergeState.pdfWorkerSrc) candidates.push(mergeState.pdfWorkerSrc);
      MERGE_PDFJS_WORKER_SOURCES.forEach(function (src) {
        if (candidates.indexOf(src) < 0) candidates.push(src);
      });

      if (typeof window.fetch === "function") {
        for (var i = 0; i < candidates.length; i += 1) {
          var src = candidates[i];
          try {
            if (src.indexOf("http") !== 0) {
              var headRes = await window.fetch(src, { method: "HEAD" });
              if (headRes && headRes.ok) {
                mergeState.pdfWorkerSrc = src;
                pdfjs.GlobalWorkerOptions.workerSrc = src;
                return;
              }
              if (headRes && headRes.status !== 405 && headRes.status !== 501) continue;
            }
            var res = await window.fetch(src);
            if (!res || !res.ok) continue;
            if (src.indexOf("http") !== 0) {
              mergeState.pdfWorkerSrc = src;
              pdfjs.GlobalWorkerOptions.workerSrc = src;
              return;
            }
            var code = await res.text();
            if (code && typeof Blob !== "undefined" && URL && URL.createObjectURL) {
              var blob = new Blob([code], { type: "application/javascript" });
              mergeState.workerBlobUrl = URL.createObjectURL(blob);
              mergeState.pdfWorkerSrc = src;
              pdfjs.GlobalWorkerOptions.workerSrc = mergeState.workerBlobUrl;
              return;
            }
          } catch (e) { /* نجرب المصدر التالي */ }
        }
      }

      await preloadPdfJsWorker();
    })().catch(function (error) {
      mergeState.workerReadyPromise = null;
      throw error;
    });

    return mergeState.workerReadyPromise;
  }

  async function ensureMergePdfJs() {
    if (!window.pdfjsLib) {
      var loadedSrc = await loadScriptCandidates(MERGE_PDFJS_SOURCES, function () {
        return !!window.pdfjsLib;
      });
      if (loadedSrc && loadedSrc.indexOf("cdnjs") >= 0) {
        mergeState.pdfWorkerSrc = MERGE_PDFJS_WORKER_SOURCES[1];
      } else if (loadedSrc && loadedSrc.indexOf("jsdelivr") >= 0) {
        mergeState.pdfWorkerSrc = MERGE_PDFJS_WORKER_SOURCES[2];
      } else {
        mergeState.pdfWorkerSrc = MERGE_PDFJS_WORKER_SOURCES[0];
      }
    }
    if (!window.pdfjsLib) throw new Error("pdfjs missing");
    if (!mergeState.pdfWorkerSrc) mergeState.pdfWorkerSrc = MERGE_PDFJS_WORKER_SOURCES[0];
    window.pdfjsLib.GlobalWorkerOptions.workerSrc =
      mergeState.workerBlobUrl || mergeState.pdfWorkerSrc;
    await ensureMergePdfJsWorker(window.pdfjsLib);
    return window.pdfjsLib;
  }

  /* فتح مستند: إعادة محاولة واحدة عبر العامل المحلي إن فشل Worker المتصفح */
  function buildPdfJsDocOptions(bytes) {
    return {
      data: bytes.slice(0),
      isEvalSupported: false,
      cMapUrl: "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/cmaps/",
      cMapPacked: true,
      standardFontDataUrl: "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/standard_fonts/",
      useSystemFonts: true
    };
  }

  async function openMergePdf(bytes) {
    var pdfjs = await ensureMergePdfJs();

    try {
      return await pdfjs.getDocument(buildPdfJsDocOptions(bytes)).promise;
    } catch (error) {
      if (window.pdfjsWorker || isPasswordError(error)) throw error;
      await preloadPdfJsWorker();
      return await pdfjs.getDocument(buildPdfJsDocOptions(bytes)).promise;
    }
  }

  /* مستند pdf.js مشترك للملف الحالي لتجنب إعادة فك تشفير وقراءة ملف الرسالة مع كل فتح للمعاينة أو فحص */
  function destroySharedMergePdfDoc() {
    var oldDoc = mergeState.pdfDoc;
    mergeState.pdfDoc = null;
    mergeState.pdfDocBytes = null;
    mergeState.pdfDocPromise = null;
    mergeState.pdfDocPromiseBytes = null;
    if (previewState.doc === oldDoc) {
      previewState.doc = null;
    }
    if (oldDoc) {
      try { oldDoc.destroy(); } catch (error) { /* تجاهل */ }
    }
  }

  function getSharedMergePdfDoc(forceReload) {
    var bytes = mergeState.bytes;
    if (!bytes) return Promise.reject(new Error("no pdf bytes"));

    if (!forceReload && mergeState.pdfDoc && mergeState.pdfDocBytes === bytes) {
      return Promise.resolve(mergeState.pdfDoc);
    }
    if (!forceReload && mergeState.pdfDocPromise && mergeState.pdfDocPromiseBytes === bytes) {
      return mergeState.pdfDocPromise;
    }

    if (forceReload) {
      destroySharedMergePdfDoc();
    }

    var targetBytes = bytes;
    var promise = openMergePdf(targetBytes)
      .then(function (doc) {
        if (mergeState.bytes !== targetBytes || mergeState.pdfDocPromise !== promise) {
          try { doc.destroy(); } catch (error) { /* تجاهل */ }
          if (mergeState.pdfDoc && mergeState.pdfDocBytes === mergeState.bytes) {
            return mergeState.pdfDoc;
          }
          throw new Error("stale pdf document");
        }
        mergeState.pdfDoc = doc;
        mergeState.pdfDocBytes = targetBytes;
        mergeState.pdfDocPromise = null;
        mergeState.pdfDocPromiseBytes = null;
        return doc;
      })
      .catch(function (error) {
        if (mergeState.pdfDocPromise === promise) {
          mergeState.pdfDocPromise = null;
          mergeState.pdfDocPromiseBytes = null;
        }
        throw error;
      });

    mergeState.pdfDocPromise = promise;
    mergeState.pdfDocPromiseBytes = targetBytes;
    return promise;
  }

  function mergeFileLoadMessage(error) {
    if (location.protocol === "file:") return t("mergeToastFileUrl");
    if (isPasswordError(error)) return t("mergeToastPassword");
    var text = String((error && error.name) || "") + " " + String((error && error.message) || "");
    if (/worker|importscripts|fake worker|failed to load|fetch|network/i.test(text)) {
      return t("mergeToastLibFail");
    }
    return window.pdfjsLib ? t("mergeToastScanFail") : t("mergeToastLibFail");
  }

  function ensureMergePdfLib() {
    if (window.PDFLib) return Promise.resolve(window.PDFLib);
    return loadScriptCandidates(MERGE_PDFLIB_SOURCES, function () {
      return !!window.PDFLib;
    }).then(function () {
      if (!window.PDFLib) throw new Error("pdf-lib missing");
      return window.PDFLib;
    });
  }

  function ensureMergeFontkit() {
    if (window.fontkit) return Promise.resolve(window.fontkit);
    return loadScriptCandidates(MERGE_FONTKIT_SOURCES, function () {
      return !!window.fontkit;
    }).then(function () {
      if (!window.fontkit) throw new Error("fontkit missing");
      return window.fontkit;
    });
  }

  /* ------------------------- أسماء الفواصل ------------------------- */
  function mergeTitleValues() {
    if (!els.mergeTitles) return [];
    var out = [];
    String(els.mergeTitles.value || "")
      .split(/\r?\n/)
      .forEach(function (line) {
        var name = line.replace(/\s+/g, " ").trim();
        if (name && out.length < MAX_TITLES) out.push(name);
      });
    return out;
  }

  function updateMergeTitlesCount() {
    if (!els.mergeTitlesCount) return;
    var n = mergeTitleValues().length;
    els.mergeTitlesCount.textContent =
      n === 0
        ? t("mergeNoNames")
        : n === 1
          ? t("mergeOneDivider")
          : t("mergeManyDividers").replace("{n}", fmtNum(n));
  }

  function syncMergeTitles() {
    var titles = mergeTitleValues();
    updateMergeTitlesCount();

    if (
      mergeState.scanned &&
      titles.join("\u0001") !== mergeState.scannedSignature
    ) {
      mergeState.items = [];
      mergeState.scanned = false;
      mergeState.scannedSignature = "";
      if (previewState.open) closeMergePreview();
      if (mergeState.bytes) mergeSetStatus(t("mergeScanStale"));
      renderMergeRows();
    }

    if (els.mergeScan) {
      els.mergeScan.disabled =
        mergeState.busy || !mergeState.bytes || !titles.length;
    }
    updateMergeSummary();
    renderTitleSuggestions();
  }

  /* اقتراحات فورية على أسطر العناوين قبل/بعد الفحص */
  function renderTitleSuggestions() {
    var box = els.mergeTitleSuggest;
    if (!box) return;
    box.innerHTML = "";
    if (!els.mergeTitles) {
      box.hidden = true;
      return;
    }

    var lines = String(els.mergeTitles.value || "").split(/\r?\n/);
    var found = [];
    lines.forEach(function (line, index) {
      var name = line.replace(/\s+/g, " ").trim();
      if (!name) return;
      var suggestion = suggestMergeTitle({ name: name, snippet: "", page: null });
      if (!suggestion) return;
      var key = mergeSuggestKey(suggestion, { name: name });
      if (mergeState.dismissedSuggest[key]) return;
      found.push({ index: index, name: name, suggestion: suggestion, key: key });
    });

    if (!found.length) {
      box.hidden = true;
      return;
    }

    box.hidden = false;
    var head = document.createElement("p");
    head.className = "cb-merge-suggest-head cb-merge-title-suggest-head";
    head.textContent = t("mergeTitleSuggestHeading");
    box.appendChild(head);

    found.slice(0, 6).forEach(function (entry) {
      var row = document.createElement("div");
      row.className = "cb-merge-title-suggest-row";

      var text = document.createElement("p");
      text.className = "cb-merge-title-suggest-text";
      var from = document.createElement("span");
      from.className = "cb-merge-title-suggest-from";
      from.textContent = entry.name;
      var arrow = document.createElement("span");
      arrow.className = "cb-merge-title-suggest-arrow";
      arrow.textContent = "←";
      arrow.setAttribute("aria-hidden", "true");
      var to = document.createElement("span");
      to.className = "cb-merge-suggest-value";
      to.textContent = entry.suggestion.value;
      text.appendChild(from);
      text.appendChild(arrow);
      text.appendChild(to);
      row.appendChild(text);

      var reason = document.createElement("p");
      reason.className = "cb-merge-suggest-reason";
      reason.textContent = entry.suggestion.reason;
      row.appendChild(reason);

      var actions = document.createElement("div");
      actions.className = "cb-merge-suggest-actions";

      var apply = document.createElement("button");
      apply.type = "button";
      apply.className = "cb-merge-suggest-apply";
      apply.textContent = t("mergeSuggestApply");
      apply.addEventListener("click", function () {
        var current = String(els.mergeTitles.value || "").split(/\r?\n/);
        current[entry.index] = entry.suggestion.value;
        els.mergeTitles.value = current.join("\n");
        els.mergeTitles.dispatchEvent(new Event("input", { bubbles: true }));
        els.mergeTitles.focus();
      });

      var skip = document.createElement("button");
      skip.type = "button";
      skip.className = "cb-merge-suggest-dismiss";
      skip.textContent = t("mergeSuggestDismiss");
      skip.addEventListener("click", function () {
        mergeState.dismissedSuggest[entry.key] = 1;
        row.remove();
        if (!box.querySelector(".cb-merge-title-suggest-row")) box.hidden = true;
      });

      actions.appendChild(apply);
      actions.appendChild(skip);
      row.appendChild(actions);
      box.appendChild(row);
    });
  }

  function setMergeBusy(busy) {
    mergeState.busy = busy;
    if (els.mergeFile) els.mergeFile.disabled = busy;
    if (els.mergeScan) {
      els.mergeScan.disabled = busy || !mergeState.bytes || !mergeTitleValues().length;
      if (busy) els.mergeScan.setAttribute("aria-busy", "true");
      else els.mergeScan.removeAttribute("aria-busy");
    }
    updateMergeAutoButton();
    updateMergeSummary();
  }

  /* ------------------------- ملف الرسالة ------------------------- */
  function nearPt(a, b) {
    return Math.abs(a - b) <= 3;
  }

  function formatBytes(n) {
    if (n < 1024) return n + " B";
    if (n < 1024 * 1024) return (n / 1024).toFixed(0) + " KB";
    return (n / (1024 * 1024)).toFixed(1) + " MB";
  }

  function mergePaperBase(size) {
    var w = Math.round(size.width);
    var h = Math.round(size.height);
    var a = Math.min(w, h);
    var b = Math.max(w, h);
    if (nearPt(a, 595) && nearPt(b, 842)) return t("mergePaperA4");
    if (nearPt(a, 420) && nearPt(b, 595)) return t("mergePaperA5");
    if (nearPt(a, 842) && nearPt(b, 1191)) return t("mergePaperA3");
    if (nearPt(a, 612) && nearPt(b, 792)) return t("mergePaperLetter");
    return t("mergePaperCustom")
      .replace("{w}", fmtNum(Math.round((size.width * 25.4) / 72)))
      .replace("{h}", fmtNum(Math.round((size.height * 25.4) / 72)));
  }

  function mergePaperLabel(size) {
    if (!size) return "";
    return (
      mergePaperBase(size) +
      " • " +
      t(size.height >= size.width ? "mergeOrientationPortrait" : "mergeOrientationLandscape")
    );
  }

  function updateMergeFileUI() {
    if (!els.mergeFileInfo) return;
    var has = !!mergeState.bytes;
    els.mergeFileInfo.hidden = !has;
    if (!has) return;
    els.mergeFileName.textContent = mergeState.fileName;
    els.mergeFileMeta.textContent = t("mergeFileMeta")
      .replace("{pages}", fmtNum(mergeState.pageCount))
      .replace("{size}", fmtNum(formatBytes(mergeState.fileSize)))
      .replace("{paper}", mergePaperLabel(mergeState.pageSize));
  }

  function resetMergeFile() {
    destroySharedMergePdfDoc();
    clearPreviewThumbCache();
    mergeState.bytes = null;
    mergeState.fileName = "";
    mergeState.fileSize = 0;
    mergeState.pageCount = 0;
    mergeState.pageSize = null;
    mergeState.items = [];
    mergeState.pageSequence = null;
    mergeState.blankCounter = 0;
    mergeState.scanned = false;
    mergeState.scannedSignature = "";
    mergeState.pages = null;
    mergeState.autoCandidates = [];
    mergeState.autoDismissed = {};
    mergeState.embedMode = "";
    mergeState.autoOpen = false;
    if (els.mergeFile) els.mergeFile.value = "";
    updateMergeFileUI();
    updateMergeFontUI();
    renderMergeRows();
    renderMergeAutoPanel();
    updateMergeAutoButton();
    updateMergeSummary();
  }

  function readFileBuffer(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(reader.result); };
      reader.onerror = function () { reject(reader.error || new Error("read failed")); };
      reader.readAsArrayBuffer(file);
    });
  }

  function looksLikePdf(buffer) {
    var bytes = new Uint8Array(buffer, 0, Math.min(buffer.byteLength, 1024));
    var marker = [0x25, 0x50, 0x44, 0x46, 0x2d];
    for (var i = 0; i <= bytes.length - marker.length; i += 1) {
      var ok = true;
      for (var j = 0; j < marker.length; j += 1) {
        if (bytes[i + j] !== marker[j]) { ok = false; break; }
      }
      if (ok) return true;
    }
    return false;
  }

  /* خطأ كلمة المرور يصل باسم PasswordException من pdf.js */
  function isPasswordError(error) {
    return !!error && (error.name === "PasswordException" || /password/i.test(error.message || ""));
  }

  async function handleMergeFile(file) {
    if (!file) return;
    if (!/\.pdf$/i.test(file.name) && file.type !== "application/pdf") {
      showToast(t("mergeToastPdfOnly"));
      if (els.mergeFile) els.mergeFile.value = "";
      return;
    }
    if (file.size > MERGE_MAX_BYTES) {
      showToast(t("mergeToastTooBig"));
      if (els.mergeFile) els.mergeFile.value = "";
      return;
    }

    var token = ++mergeState.loadToken;
    if (previewState.open) closeMergePreview();
    destroySharedMergePdfDoc();
    clearPreviewThumbCache();
    setMergeBusy(true);
    mergeSetStatus(t("mergeLoadingFile"));

    try {
      var buffer = await readFileBuffer(file);
      if (!looksLikePdf(buffer)) throw new Error("not pdf");

      var doc = await openMergePdf(buffer);
      var pageCount = doc.numPages;
      var firstPage = await doc.getPage(1);
      var viewport = firstPage.getViewport({ scale: 1 });
      if (firstPage.cleanup) firstPage.cleanup();

      if (token !== mergeState.loadToken) {
        try { doc.destroy(); } catch (e) { /* تجاهل */ }
        return;
      }

      mergeState.bytes = buffer;
      mergeState.pdfDoc = doc;
      mergeState.pdfDocBytes = buffer;
      mergeState.pdfDocPromise = null;
      mergeState.pdfDocPromiseBytes = null;
      mergeState.fileName = file.name;
      mergeState.fileSize = file.size;
      mergeState.pageCount = pageCount;
      mergeState.pageSize = { width: viewport.width, height: viewport.height };
      mergeState.items = [];
      mergeState.pageSequence = null;
      mergeState.blankCounter = 0;
      mergeState.scanned = false;
      mergeState.scannedSignature = "";
      mergeState.dismissedSuggest = {};
      mergeState.pages = null;
      mergeState.autoCandidates = [];
      mergeState.autoDismissed = {};
      mergeState.autoOpen = false;
      mergeState.embedMode = "";

      updateMergeFileUI();
      updateMergeFontUI();
      renderMergeRows();
      renderMergeAutoPanel();
      updateMergeAutoButton();
      updateMergeSummary();
      mergeSetStatus(
        t("mergeFileReady").replace("{pages}", fmtNum(pageCount)),
        "ok"
      );
    } catch (error) {
      if (window.console && console.error) console.error("merge file load failed", error);
      if (token !== mergeState.loadToken) return;
      resetMergeFile();
      var loadMessage = mergeFileLoadMessage(error);
      showToast(loadMessage);
      mergeSetStatus(loadMessage, "error");
    } finally {
      if (token === mergeState.loadToken) setMergeBusy(false);
    }
  }

  /* ------------------------- خيارات التصميم ------------------------- */
  function mergeOptions() {
    var uploadedFamily =
      mergeState.fontOrigin === "upload" && mergeState.customFamily
        ? mergeState.customFamily
        : "";
    return {
      bold: els.mergeBold ? !!els.mergeBold.checked : true,
      color:
        els.mergeColorOn && els.mergeColorOn.checked ? els.mergeColor.value : "",
      logo: mergeState.logo,
      wrap: els.mergeWrap ? els.mergeWrap.value : "auto",
      allowRepeat: els.mergeAllowRepeat ? !!els.mergeAllowRepeat.checked : false,
      customFamily: uploadedFamily
    };
  }

  /* هل خط العنوان متاح فعليًا في المتصفح (Rockwell Condensed له فحص خاص) */
  function mergeFontLocallyAvailable(fKey, bold) {
    if (fontKey(fKey) === "rockwell") return hasLocalRockwellCondensed(bold);
    return true;
  }

  function mergeProjectFontEntry(key) {
    return PROJECT_FONT_SOURCES[fontKey(key)] || PROJECT_FONT_SOURCES.rockwell;
  }

  function updateMergeFontUI() {
    var key = fontKey(els.mergeFontSelect ? els.mergeFontSelect.value : state.font);
    var entry = mergeProjectFontEntry(key);
    var custom =
      mergeState.fontOrigin === "upload" &&
      !!(mergeState.fontBytes && mergeState.fontBytes.length) &&
      !!mergeState.customFamily;

    var shown = custom ? (mergeState.fontName || t("mergeFontNone")) : t("mergeFontNone");

    if (els.mergeFontName) {
      els.mergeFontName.textContent = shown;
      els.mergeFontName.title = custom ? shown : "";
    }
    if (els.mergeFontClear) els.mergeFontClear.hidden = !custom;
    if (!els.mergeFontNotice) return;

    var text = "";
    var cls = "cb-merge-font-note";
    if (custom) {
      text = t("mergeFontCustomOn").replace("{name}", mergeState.fontName);
      cls += " is-ok";
    } else {
      text = t("mergeFontProjectOn")
        .replace("{label}", entry.label)
        .replace("{file}", "PDF / Word");
      cls += " is-ok";
    }
    els.mergeFontNotice.textContent = text;
    els.mergeFontNotice.className = cls;
    els.mergeFontNotice.hidden = !text;
  }

  var mergeFontFaceSeq = 0;

  /* يسجّل ملف الخط المرفوع بوزن 400 فقط حتى يعمل خيار «خط عريض» بشكل طبيعي */
  function loadCustomFontFace(bytes) {
    if (typeof FontFace === "undefined" || !document.fonts || !document.fonts.add) {
      return Promise.resolve("");
    }
    mergeFontFaceSeq += 1;
    var family = "CBUserFont" + mergeFontFaceSeq;
    try {
      var source = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
      return new FontFace(family, source, {
        weight: "400",
        style: "normal"
      })
        .load()
        .then(function (face) {
          document.fonts.add(face);
          return document.fonts
            .load('400 20px "' + family + '"')
            .catch(function () { return []; });
        })
        .then(function () {
          return '"' + family + '"';
        })
        .catch(function () { return ""; });
    } catch (error) {
      return Promise.resolve("");
    }
  }

  function readProjectFontCandidate(candidate) {
    if (!candidate || !candidate.path) return Promise.reject(new Error("font path missing"));
    if (typeof window.fetch !== "function") return Promise.reject(new Error("fetch unavailable"));
    return window
      .fetch(candidate.path, { cache: "no-store" })
      .then(function (res) {
        if (!res || !res.ok) throw new Error("font not found");
        return res.arrayBuffer();
      })
      .then(function (buffer) {
        var bytes = new Uint8Array(buffer);
        if (!bytes.length || bytes.length > MERGE_FONT_MAX) {
          throw new Error("font size invalid");
        }
        return bytes;
      });
  }

  async function fetchProjectFont(key) {
    var entry = mergeProjectFontEntry(key);
    for (var i = 0; i < entry.candidates.length; i += 1) {
      var candidate = entry.candidates[i];
      try {
        var bytes = await readProjectFontCandidate(candidate);
        var family = await loadCustomFontFace(bytes);
        if (!family) continue;
        return {
          bytes: bytes,
          family: family,
          path: candidate.path,
          file: candidate.file,
          label: entry.label
        };
      } catch (error) {
        /* نجرّب الامتداد/المسار التالي داخل المستودع */
      }
    }
    return null;
  }

  function clearMergeFontState() {
    mergeState.fontBytes = null;
    mergeState.fontName = "";
    mergeState.customFamily = "";
    mergeState.fontOrigin = "";
    mergeState.fontKey = "";
    mergeState.fontPath = "";
    mergeState.fontLabel = "";
    mergeState.embedMode = "";
  }

  /* يضمن تحميل نفس خط الاستوديو (المطابق لتصدير PDF وWord) قبل المعاينة أو البناء */
  function ensureMergeActiveFont(fKey) {
    var key = fontKey(fKey || (els.mergeFontSelect ? els.mergeFontSelect.value : state.font));
    var bold = els.mergeBold ? !!els.mergeBold.checked : true;

    if (
      mergeState.fontOrigin === "upload" &&
      mergeState.fontBytes &&
      mergeState.customFamily
    ) {
      updateMergeFontUI();
      return Promise.resolve(true);
    }

    clearMergeFontState();
    updateMergeFontUI();
    return ensureFontsLoaded(key, bold).then(function () {
      updateMergeFontUI();
      scheduleMergePreview();
      return true;
    });
  }

  function syncMergeFontForSelection() {
    if (
      mergeState.fontOrigin === "upload" &&
      mergeState.fontBytes &&
      mergeState.customFamily
    ) {
      updateMergeFontUI();
      return Promise.resolve(true);
    }
    var key = fontKey(els.mergeFontSelect ? els.mergeFontSelect.value : state.font);
    return ensureMergeActiveFont(key);
  }

  function handleMergeFontFile(file) {
    if (!file) return;
    if (file.size > MERGE_FONT_MAX) {
      showToast(t("mergeToastFontBig"));
      if (els.mergeFontFile) els.mergeFontFile.value = "";
      return;
    }
    if (
      !MERGE_FONT_EXT_RE.test(file.name || "") &&
      !/font\/(ttf|otf|woff2?|sfnt)/i.test(file.type || "")
    ) {
      showToast(t("mergeToastFontType"));
      if (els.mergeFontFile) els.mergeFontFile.value = "";
      return;
    }

    var read;
    if (typeof file.arrayBuffer === "function") {
      read = file.arrayBuffer();
    } else {
      read = new Promise(function (resolve, reject) {
        var reader = new FileReader();
        reader.onload = function () { resolve(reader.result); };
        reader.onerror = function () { reject(reader.error || new Error("read failed")); };
        reader.readAsArrayBuffer(file);
      });
    }

    read
      .then(function (buffer) {
        var bytes = new Uint8Array(buffer);
        return loadCustomFontFace(bytes).then(function (family) {
          if (!family) throw new Error("font face failed");
          mergeState.fontToken += 1;
          mergeState.fontPromise = null;
          mergeState.fontBytes = bytes;
          mergeState.fontName = file.name || "font.ttf";
          mergeState.customFamily = family;
          mergeState.fontOrigin = "upload";
          mergeState.fontKey = "";
          mergeState.fontPath = "";
          mergeState.fontLabel = "";
          mergeState.fontLoadingKey = "";
          mergeState.fontErrorKey = "";
          mergeState.fontErrorMsg = "";
          mergeState.embedMode = "";
          if (els.mergeFontFile) els.mergeFontFile.value = "";
          updateMergeFontUI();
          scheduleMergePreview();
          if (previewState.open) markPreviewStale();
          showToast(t("mergeFontLoaded").replace("{name}", mergeState.fontName));
        });
      })
      .catch(function () {
        showToast(t("mergeToastFontFail"));
        if (els.mergeFontFile) els.mergeFontFile.value = "";
      });
  }

  function clearMergeFont() {
    mergeState.fontToken += 1;
    mergeState.fontPromise = null;
    clearMergeFontState();
    mergeState.fontLoadingKey = "";
    mergeState.fontErrorKey = "";
    mergeState.fontErrorMsg = "";
    if (els.mergeFontFile) els.mergeFontFile.value = "";
    updateMergeFontUI();
    scheduleMergePreview();
    if (previewState.open) markPreviewStale();
    syncMergeFontForSelection();
  }

  function mergeOrderedDesigns() {
    var def = getDesign(MERGE_DEFAULT_DESIGN);
    var rest = DESIGNS.filter(function (d) { return d.id !== def.id; });
    return [def].concat(rest);
  }

  function syncMergeDesignPickerUI() {
    var design = getDesign(
      (els.mergeDesign && els.mergeDesign.value) || mergeState.designChosen || MERGE_DEFAULT_DESIGN
    );
    mergeState.designChosen = design.id;
    if (els.mergeDesign && els.mergeDesign.value !== design.id) {
      els.mergeDesign.value = design.id;
    }
    if (els.mergeDesignThumb) {
      els.mergeDesignThumb.src = thumbSrc(design.n);
      els.mergeDesignThumb.alt = design.name[state.lang] || design.name.ar;
    }
    if (els.mergeDesignName) {
      els.mergeDesignName.textContent = design.name[state.lang] || design.name.ar;
    }
    if (els.mergeDesignDefaultBadge) {
      els.mergeDesignDefaultBadge.hidden = design.id !== MERGE_DEFAULT_DESIGN;
    }
    if (els.mergeDesignGrid) {
      Array.prototype.forEach.call(
        els.mergeDesignGrid.querySelectorAll(".cb-merge-design-opt"),
        function (btn) {
          var active = btn.getAttribute("data-design-id") === design.id;
          btn.classList.toggle("is-active", active);
          btn.setAttribute("aria-selected", active ? "true" : "false");
        }
      );
    }
  }

  function setMergeDesignDrawerOpen(open) {
    mergeState.designDrawerOpen = !!open;
    if (els.mergeDesignDrawer) els.mergeDesignDrawer.hidden = !mergeState.designDrawerOpen;
    if (els.mergeDesignPicker) {
      els.mergeDesignPicker.classList.toggle("is-open", mergeState.designDrawerOpen);
    }
    if (els.mergeDesignToggle) {
      els.mergeDesignToggle.setAttribute("aria-expanded", mergeState.designDrawerOpen ? "true" : "false");
    }
    if (els.mergeDesignToggleLabel) {
      els.mergeDesignToggleLabel.textContent = mergeState.designDrawerOpen
        ? t("mergeDesignHideBtn")
        : t("mergeDesignChangeBtn");
    }
  }

  function selectMergeDesign(id) {
    var design = getDesign(id || MERGE_DEFAULT_DESIGN);
    mergeState.designChosen = design.id;
    if (els.mergeDesign) els.mergeDesign.value = design.id;
    syncMergeDesignPickerUI();
    setMergeDesignDrawerOpen(false);
    invalidateMergedCache();
    scheduleMergePreview();
    if (previewState.open) refreshLivePreview({ keepPosition: true });
  }

  function buildMergeDesignOptions() {
    if (!els.mergeDesign) return;
    var current = els.mergeDesign.value || mergeState.designChosen || MERGE_DEFAULT_DESIGN;
    var ordered = mergeOrderedDesigns();
    els.mergeDesign.innerHTML = "";
    ordered.forEach(function (design) {
      var option = document.createElement("option");
      option.value = design.id;
      option.textContent = design.name[state.lang] || design.name.ar;
      els.mergeDesign.appendChild(option);
    });
    els.mergeDesign.value = getDesign(current).id;

    if (els.mergeDesignGrid) {
      els.mergeDesignGrid.innerHTML = "";
      ordered.forEach(function (design) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "cb-merge-design-opt";
        btn.setAttribute("role", "option");
        btn.setAttribute("data-design-id", design.id);

        var img = document.createElement("img");
        img.src = thumbSrc(design.n);
        img.alt = "";
        img.loading = "lazy";
        btn.appendChild(img);

        var label = document.createElement("span");
        label.className = "cb-merge-design-opt-name";
        label.textContent = design.name[state.lang] || design.name.ar;
        btn.appendChild(label);

        if (design.id === MERGE_DEFAULT_DESIGN) {
          var badge = document.createElement("span");
          badge.className = "cb-merge-design-opt-badge";
          badge.textContent = t("mergeDesignDefaultBadge");
          btn.appendChild(badge);
        }

        btn.addEventListener("click", function () {
          selectMergeDesign(design.id);
        });
        els.mergeDesignGrid.appendChild(btn);
      });
    }

    syncMergeDesignPickerUI();
    setMergeDesignDrawerOpen(mergeState.designDrawerOpen);
  }

  function mergeWrapLabelText(wrapValue) {
    if (wrapValue === "one") return t("mergeWrapOne");
    if (wrapValue === "two") return t("mergeWrapTwo");
    return t("mergeWrapAuto");
  }

  function updateMergeGlobalScaleUI() {
    var percent = Math.round((mergeState.globalScale || 1) * 100);
    var atMin = mergeState.globalScale <= SCALE_MIN + 0.0001;
    var atMax = mergeState.globalScale >= SCALE_MAX - 0.0001;

    if (els.mergeScaleValue) els.mergeScaleValue.textContent = percent + "%";
    if (els.mergeScaleDown) els.mergeScaleDown.disabled = atMin;
    if (els.mergeScaleUp) els.mergeScaleUp.disabled = atMax;

    if (els.mergePreviewUnifiedScaleVal) {
      els.mergePreviewUnifiedScaleVal.textContent = percent + "%";
    }
    if (els.mergePreviewUnifiedScaleDown) els.mergePreviewUnifiedScaleDown.disabled = atMin;
    if (els.mergePreviewUnifiedScaleUp) els.mergePreviewUnifiedScaleUp.disabled = atMax;
  }

  function setMergeGlobalScale(next) {
    var clamped = Math.min(SCALE_MAX, Math.max(SCALE_MIN, Math.round(next * 100) / 100));
    if (clamped === mergeState.globalScale) return;
    mergeState.globalScale = clamped;
    updateMergeGlobalScaleUI();
    invalidateMergedCache();
    scheduleMergePreview();
  }

  function syncMergeWrapSelects(value) {
    var v = (value === "one" || value === "two") ? value : "auto";
    if (els.mergeWrap && els.mergeWrap.value !== v) els.mergeWrap.value = v;
    if (els.mergePreviewUnifiedWrap && els.mergePreviewUnifiedWrap.value !== v) {
      els.mergePreviewUnifiedWrap.value = v;
    }
  }

  function applyUnifiedStyleToAllDividers() {
    var wrapVal = els.mergeWrap ? els.mergeWrap.value : "auto";
    var scaleVal = mergeState.globalScale || 1;
    syncMergeWrapSelects(wrapVal);
    updateMergeGlobalScaleUI();

    var count = mergeState.items.length;
    mergeState.items.forEach(function (item) {
      item.scale = null;
      item.wrap = "";
    });

    invalidateMergedCache();
    renderMergeRows();
    updateMergeSummary();
    scheduleMergePreview();
    if (previewState.open) {
      refreshLivePreview({ keepPosition: true });
    }

    var pct = Math.round(scaleVal * 100);
    var wrapLbl = mergeWrapLabelText(wrapVal);
    var msg = count > 0
      ? t("mergeUnifiedApplied")
          .replace("{scale}", fmtNum(pct))
          .replace("{wrap}", wrapLbl)
          .replace("{n}", fmtNum(count))
      : t("mergeUnifiedSaved")
          .replace("{scale}", fmtNum(pct))
          .replace("{wrap}", wrapLbl);
    showToast(msg);
    if (previewState.open) setPreviewStatus(msg, "ok");
  }

  function updateMergeLogoUI() {
    if (!els.mergeLogoName) return;
    var has = !!mergeState.logo;
    els.mergeLogoName.textContent = has
      ? mergeState.logoName || t("mergeLogoChoose")
      : t("mergeNoLogo");
    els.mergeLogoName.title = has ? mergeState.logoName : "";
    els.mergeLogoClear.hidden = !has;
  }

  function handleMergeLogo(file) {
    if (!file) return;
    if (file.size > MERGE_LOGO_MAX) {
      showToast(t("mergeToastLogoBig"));
      els.mergeLogo.value = "";
      return;
    }
    if (file.type && !/^image\//i.test(file.type)) {
      showToast(t("mergeToastLogoFail"));
      els.mergeLogo.value = "";
      return;
    }

    var url = URL.createObjectURL(file);
    var image = new Image();
    image.decoding = "async";
    image.onload = function () {
      if (mergeState.logoUrl) URL.revokeObjectURL(mergeState.logoUrl);
      mergeState.logo = image;
      mergeState.logoUrl = url;
      mergeState.logoName = file.name;
      updateMergeLogoUI();
      drawMergePreview();
    };
    image.onerror = function () {
      URL.revokeObjectURL(url);
      showToast(t("mergeToastLogoFail"));
      els.mergeLogo.value = "";
    };
    image.src = url;
  }

  function clearMergeLogo() {
    if (mergeState.logoUrl) URL.revokeObjectURL(mergeState.logoUrl);
    mergeState.logo = null;
    mergeState.logoUrl = "";
    mergeState.logoName = "";
    if (els.mergeLogo) els.mergeLogo.value = "";
    updateMergeLogoUI();
    drawMergePreview();
  }

  /* ------------------------- معاينة الفاصل ------------------------- */
  function drawMergePreview() {
    var canvas = els.mergePreview;
    if (!canvas) return;
    var design = getDesign((els.mergeDesign && els.mergeDesign.value) || MERGE_DEFAULT_DESIGN);
    var titles = mergeTitleValues();
    var title = titles[0] || t("mergePreviewSample");
    var fKey = fontKey(els.mergeFontSelect ? els.mergeFontSelect.value : state.font);
    var opts = mergeOptions();
    Promise.all([ensureArtAsync(design.n), ensureFontsLoaded(fKey, opts.bold)]).then(function () {
      paint(canvas, design, title, false, fKey, mergeState.globalScale || 1, opts);
    });
  }

  function scheduleMergePreview() {
    window.clearTimeout(mergePreviewTimer);
    mergePreviewTimer = window.setTimeout(drawMergePreview, 90);
    markPreviewStale();
  }

  /* ------------------------- جدول المراجعة ------------------------- */
  function mergeSourceLabel(source) {
    if (source === "header") return t("mergeSourceHeader");
    if (source === "center") return t("mergeSourceCenter");
    if (source === "heading") return t("mergeSourceHeading");
    if (source === "manual") return t("mergeSourceManual");
    return t("mergeSourceMissing");
  }

  function mergeSourceInfo(item) {
    if (item.page == null) return { cls: "is-missing", label: t("mergeSourceMissing") };
    if (item.manual) return { cls: "is-manual", label: t("mergeSourceManual") };
    if (item.edited) return { cls: "is-edited", label: t("mergeSourceEdited") };
    return { cls: "is-" + item.source, label: mergeSourceLabel(item.source) };
  }

  function applyMergeRowState(tr, item, badge, pageInput) {
    var info = mergeSourceInfo(item);
    if (badge) {
      badge.className = "cb-merge-source " + info.cls;
      badge.textContent = info.label;
      badge.title =
        item.edited && item.source !== "manual" && item.source !== "missing"
          ? mergeSourceLabel(item.source)
          : info.label;
    }
    var validPage =
      item.page != null && item.page >= 1 && item.page <= mergeState.pageCount;
    if (pageInput) pageInput.setAttribute("aria-invalid", validPage ? "false" : "true");
    tr.classList.toggle("is-missing", item.page == null);
    tr.classList.toggle("is-invalid", item.page != null && !validPage);
  }

  function markPreviewStale() {
    if (!previewState.open) return;
    previewState.stale = true;
    setPreviewStatus(t("mergePreviewStale"), "warn");
  }

  function itemDividerScale(item) {
    var raw =
      item && typeof item.scale === "number" && isFinite(item.scale)
        ? item.scale
        : mergeState.globalScale;
    var s = typeof raw === "number" && isFinite(raw) ? raw : 1;
    return Math.min(SCALE_MAX, Math.max(SCALE_MIN, Math.round(s * 100) / 100));
  }

  function buildDividerWrapSelect(item, onUpdate, cls) {
    var select = document.createElement("select");
    select.className = cls || "cb-merge-row-wrap";
    select.setAttribute(
      "aria-label",
      t("mergeRowWrapAria").replace("{name}", (item && item.name) || t("mergeDividerFallback"))
    );
    [
      { value: "", key: "mergeRowWrapInherit" },
      { value: "one", key: "mergeWrapOne" },
      { value: "two", key: "mergeWrapTwo" },
      { value: "auto", key: "mergeWrapAuto" }
    ].forEach(function (opt) {
      var option = document.createElement("option");
      option.value = opt.value;
      option.textContent = t(opt.key);
      select.appendChild(option);
    });
    select.value = (item && item.wrap) || "";
    select.addEventListener("change", function () {
      if (!item) return;
      item.wrap = select.value || "";
      if (!item.manual && item.source !== "missing") item.edited = true;
      if (onUpdate) onUpdate();
    });
    return select;
  }

  function buildDividerScaleStepper(item, onUpdate) {
    var wrap = document.createElement("div");
    wrap.className = "cb-merge-row-stepper";

    var down = document.createElement("button");
    down.type = "button";
    down.className = "cb-merge-row-step";
    down.textContent = "−";
    down.setAttribute("aria-label", t("mergeRowScaleDown"));

    var val = document.createElement("button");
    val.type = "button";
    val.className = "cb-merge-row-scale";
    val.setAttribute("aria-label", t("mergeRowScaleReset"));

    var up = document.createElement("button");
    up.type = "button";
    up.className = "cb-merge-row-step";
    up.textContent = "+";
    up.setAttribute("aria-label", t("mergeRowScaleUp"));

    var sync = function () {
      var cur = itemDividerScale(item);
      val.textContent = Math.round(cur * 100) + "%";
      down.disabled = cur <= SCALE_MIN + 0.0001;
      up.disabled = cur >= SCALE_MAX - 0.0001;
    };

    var setItemScale = function (next) {
      if (!item) return;
      var clamped = Math.min(SCALE_MAX, Math.max(SCALE_MIN, Math.round(next * 100) / 100));
      if (clamped === itemDividerScale(item)) return;
      item.scale = clamped;
      if (!item.manual && item.source !== "missing") item.edited = true;
      sync();
      if (onUpdate) onUpdate();
    };

    down.addEventListener("click", function () {
      setItemScale(itemDividerScale(item) - SCALE_STEP);
    });
    up.addEventListener("click", function () {
      setItemScale(itemDividerScale(item) + SCALE_STEP);
    });
    val.addEventListener("click", function () {
      setItemScale(1);
    });

    sync();
    wrap.appendChild(down);
    wrap.appendChild(val);
    wrap.appendChild(up);
    return wrap;
  }

  function buildMergeRow(item, index) {
    var tr = document.createElement("tr");
    tr.setAttribute("data-index", String(index));

    var tdIdx = document.createElement("td");
    tdIdx.className = "cb-merge-idx";
    tdIdx.textContent = fmtNum(index + 1);

    var tdName = document.createElement("td");
    var nameInput = document.createElement("textarea");
    nameInput.rows = 1;
    nameInput.className = "cb-merge-name-input";
    nameInput.value = item.name || "";
    nameInput.setAttribute("dir", "auto");
    nameInput.setAttribute(
      "aria-label",
      t("mergeNameAria").replace("{name}", String(item.name || t("mergeDividerFallback")).replace(/\s*\n+\s*/g, " "))
    );
    tdName.appendChild(nameInput);
    window.requestAnimationFrame(function () { autoGrow(nameInput); });

    var rowOpts = document.createElement("div");
    rowOpts.className = "cb-merge-row-opts";
    var refreshRowMeta = function () {
      applyMergeRowState(tr, item, badge, pageInput);
      updateMergeSummary();
      markPreviewStale();
    };
    rowOpts.appendChild(buildDividerWrapSelect(item, refreshRowMeta, "cb-merge-row-wrap"));
    rowOpts.appendChild(buildDividerScaleStepper(item, refreshRowMeta));
    tdName.appendChild(rowOpts);

    if (item.snippet) {
      var snippet = document.createElement("span");
      snippet.className = "cb-merge-snippet";
      snippet.textContent = item.snippet;
      snippet.title = item.snippet;
      tdName.appendChild(snippet);
    }
    var suggestSlot = document.createElement("div");
    suggestSlot.className = "cb-merge-suggest-slot";
    var suggestBox = buildMergeSuggestionBox(item);
    if (suggestBox) suggestSlot.appendChild(suggestBox);
    tdName.appendChild(suggestSlot);

    var tdPage = document.createElement("td");
    var pageInput = document.createElement("input");
    pageInput.type = "number";
    pageInput.min = "1";
    pageInput.step = "1";
    pageInput.inputMode = "numeric";
    pageInput.className = "cb-merge-page-input";
    if (item.page != null) pageInput.value = String(item.page);
    pageInput.setAttribute(
      "aria-label",
      t("mergePageAria").replace("{name}", item.name || t("mergeDividerFallback"))
    );
    tdPage.appendChild(pageInput);

    var tdSource = document.createElement("td");
    var badge = document.createElement("span");
    badge.className = "cb-merge-source";
    tdSource.appendChild(badge);

    var tdActions = document.createElement("td");
    var remove = document.createElement("button");
    remove.type = "button";
    remove.className = "cb-merge-remove";
    remove.setAttribute("data-action", "remove");
    remove.setAttribute(
      "aria-label",
      t("mergeRemoveAria").replace("{name}", item.name || t("mergeDividerFallback"))
    );
    remove.innerHTML =
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6l1 14h10L18 6"/></svg>';
    tdActions.appendChild(remove);

    tr.appendChild(tdIdx);
    tr.appendChild(tdName);
    tr.appendChild(tdPage);
    tr.appendChild(tdSource);
    tr.appendChild(tdActions);
    applyMergeRowState(tr, item, badge, pageInput);
    return tr;
  }

  function renderMergeRows() {
    if (!els.mergeRows) return;
    els.mergeRows.innerHTML = "";

    var items = mergeState.items;
    els.mergeReviewEmpty.hidden = items.length > 0;
    els.mergeTableWrap.hidden = items.length === 0;
    els.mergeAddForm.hidden = !mergeState.bytes;
    els.mergeReviewCount.hidden = items.length === 0;
    els.mergeReviewCount.textContent = fmtNum(items.length);

    var emptyText = els.mergeReviewEmpty.querySelector("p");
    if (emptyText) {
      emptyText.textContent = mergeState.scanned
        ? t("mergeScanNone")
        : t("mergeReviewEmpty");
    }

    items.forEach(function (item, index) {
      els.mergeRows.appendChild(buildMergeRow(item, index));
    });
  }

  function updateMergeSummary() {
    if (!els.mergeDownload) return;

    var items = mergeState.items;
    var missing = 0;
    var valid = 0;
    items.forEach(function (item) {
      if (item.page == null || item.page < 1 || item.page > mergeState.pageCount) {
        missing += 1;
      } else {
        valid += 1;
      }
    });

    var blankCount = countBlankPagesInSequence();
    var hasCustomOrder = isOriginalOrderChanged();
    var hasEdits = blankCount > 0 || hasCustomOrder;

    els.mergeDownload.disabled =
      mergeState.busy || !mergeState.bytes || (valid === 0 && !hasEdits) || missing > 0;
    if (els.mergeDownloadWord) {
      els.mergeDownloadWord.disabled = mergeState.busy || items.length === 0;
    }
    if (els.mergePreviewBtn) {
      els.mergePreviewBtn.disabled = mergeState.busy || !mergeState.bytes;
    }

    if (!items.length && !hasEdits) {
      els.mergeSummary.hidden = true;
      els.mergeSummary.textContent = "";
      els.mergeSummary.classList.remove("is-warn");
      return;
    }

    els.mergeSummary.hidden = false;
    if (missing > 0) {
      els.mergeSummary.textContent = t("mergeSummaryMissing").replace(
        "{n}",
        fmtNum(missing)
      );
      els.mergeSummary.classList.add("is-warn");
    } else if (blankCount > 0) {
      var seqTotal = ensurePageSequence().length;
      els.mergeSummary.textContent = t("mergeSummaryReadyWithBlanks")
        .replace("{n}", fmtNum(valid))
        .replace("{b}", fmtNum(blankCount))
        .replace("{total}", fmtNum(seqTotal));
      els.mergeSummary.classList.remove("is-warn");
    } else if (valid === 0 && hasCustomOrder) {
      els.mergeSummary.textContent = t("mergeSummaryReordered").replace(
        "{total}",
        fmtNum(ensurePageSequence().length)
      );
      els.mergeSummary.classList.remove("is-warn");
    } else {
      els.mergeSummary.textContent = t("mergeSummaryReady")
        .replace("{n}", fmtNum(valid))
        .replace("{pages}", fmtNum(mergeState.pageCount));
      els.mergeSummary.classList.remove("is-warn");
    }
  }

  function onMergeRowsInput(event) {
    var target = event.target;
    var tr = target.closest ? target.closest("tr[data-index]") : null;
    if (!tr) return;
    var item = mergeState.items[Number(tr.getAttribute("data-index"))];
    if (!item) return;

    var nameInput = tr.querySelector(".cb-merge-name-input");
    var pageInput = tr.querySelector(".cb-merge-page-input");
    var badge = tr.querySelector(".cb-merge-source");

    if (target === nameInput) {
      autoGrow(nameInput);
      var nextName = cleanTitle(nameInput.value);
      if (
        nextName &&
        mergeNormalize(nextName) !== mergeNormalize(item.name) &&
        !mergeOptions().allowRepeat &&
        mergeHasDuplicateName(nextName, item)
      ) {
        showToast(t("mergeToastDuplicate"));
        nameInput.value = item.name;
        autoGrow(nameInput);
        return;
      }
      if (nextName.indexOf("\n") >= 0) {
        var effWrap = item.wrap || mergeOptions().wrap;
        if (effWrap === "one") {
          item.wrap = "auto";
          var wrapSel = tr.querySelector(".cb-merge-row-wrap");
          if (wrapSel) wrapSel.value = "auto";
        }
      }
      item.name = nextName;
      if (!item.manual && item.source !== "missing") item.edited = true;
      syncMergeTitleLine(item, item.name);
      var slot = tr.querySelector(".cb-merge-suggest-slot");
      if (slot) {
        slot.innerHTML = "";
        var fresh = buildMergeSuggestionBox(item);
        if (fresh) slot.appendChild(fresh);
      }
      markPreviewStale();
    } else if (target === pageInput) {
      var raw = pageInput.value.trim();
      var value = raw ? Number(raw) : NaN;
      item.page = isFinite(value) && value >= 1 ? Math.round(value) : null;
      if (!item.manual) item.edited = true;
      if (mergeState.pageSequence) {
        if (item.page != null && item.page >= 1 && item.page <= mergeState.pageCount) {
          moveDividerEntryBeforeOriginal(item, item.page);
        } else {
          removeDividerEntryFromSequence(item);
        }
      }
      markPreviewStale();
    }

    applyMergeRowState(tr, item, badge, pageInput);
    updateMergeSummary();
  }

  function onMergeRowsClick(event) {
    var button = event.target.closest
      ? event.target.closest("[data-action='remove']")
      : null;
    if (!button) return;
    var tr = button.closest("tr[data-index]");
    if (!tr) return;
    var removed = mergeState.items.splice(Number(tr.getAttribute("data-index")), 1)[0];
    if (removed) removeDividerEntryFromSequence(removed);
    markPreviewStale();
    renderMergeRows();
    updateMergeSummary();
  }

  function onMergeAddSubmit(event) {
    event.preventDefault();
    var name = els.mergeAddName.value.replace(/\s+/g, " ").trim();
    if (!name) {
      showToast(t("mergeToastAddName"));
      els.mergeAddName.focus();
      return;
    }
    var page = Number(els.mergeAddPage.value);
    if (!isFinite(page) || page < 1 || page > mergeState.pageCount) {
      showToast(t("mergeToastPageInvalid"));
      els.mergeAddPage.focus();
      return;
    }

    if (!mergeOptions().allowRepeat && mergeHasDuplicateName(name, null)) {
      showToast(t("mergeToastDuplicate"));
      els.mergeAddName.focus();
      return;
    }

    var addedItem = {
      name: name,
      page: Math.round(page),
      source: "manual",
      snippet: "",
      edited: false,
      manual: true,
      titleIndex: null
    };
    mergeState.items.push(addedItem);
    if (mergeState.pageSequence) {
      insertDividerEntryInSequence(addedItem, null);
    }
    markPreviewStale();
    els.mergeAddName.value = "";
    els.mergeAddPage.value = "";
    renderMergeRows();
    updateMergeSummary();
    els.mergeAddName.focus();
    if (els.mergeTableWrap) els.mergeTableWrap.scrollTop = els.mergeTableWrap.scrollHeight;
  }

  /* ------------------------- قراءة النصوص والمطابقة ------------------------- */
  function mergeNormalize(text) {
    var value = mergeNfkc(text);
    return value
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
      .replace(/\u0640/g, "")
      .replace(/[\u0622\u0623\u0625\u0627\u0671]/g, "\u0627")
      .replace(/\u0649/g, "\u064A")
      .replace(/\u0629/g, "\u0647")
      .replace(/\u0624/g, "\u0648")
      .replace(/\u0626/g, "\u064A")
      .replace(/[\u0660-\u0669]/g, function (digit) {
        return String(digit.charCodeAt(0) - 0x0660);
      })
      .replace(/[\u06F0-\u06F9]/g, function (digit) {
        return String(digit.charCodeAt(0) - 0x06F0);
      })
      .toLowerCase()
      .replace(/[^\u0621-\u064Aa-z0-9\u0660-\u0669\u06F0-\u06F9]+/g, "");
  }

  function reverseText(text) {
    return Array.from(String(text || "")).reverse().join("");
  }

  function withoutAl(text) {
    return String(text || "").replace(/ال/g, "");
  }

  function buildMergeTitleNorms(name) {
    var base = mergeNormalize(name);
    var out = [];
    if (base.length >= 3) out.push(base);
    var light = withoutAl(base);
    if (light.length >= 3 && light !== base) out.push(light);
    return out;
  }

  /* ------------------- كشف أخطاء العناوين واقتراح تصحيح ------------------- */
  var MERGE_CANONICAL_AR = [
    "المقدمة", "مقدمة", "الملخص", "الملخص العربي", "ملخص عربي", "ملخص البحث", "شكر وتقدير",
    "الشكر والتقدير", "الإهداء", "فهرس المحتويات", "قائمة المحتويات", "قائمة الجداول",
    "قائمة الأشكال", "قائمة المختصرات", "الإطار النظري", "الدراسات السابقة",
    "منهجية البحث", "منهج البحث", "المنهج", "المواد والطرق", "أهداف البحث", "أهداف الدراسة",
    "أهمية البحث", "مشكلة البحث", "فروض البحث", "تساؤلات البحث", "النتائج", "المناقشة",
    "الخاتمة", "الخلاصة", "التوصيات", "المقترحات", "المراجع", "المصادر", "الملاحق", "الملحق"
  ];

  var MERGE_CANONICAL_EN = [
    "Introduction", "Abstract", "Arabic Summary", "English Summary", "Acknowledgements",
    "Acknowledgment", "Table of Contents", "List of Contents", "List of Tables", "List of Figures",
    "List of Abbreviations", "Significance of the Study", "Significance of Study",
    "Aim of the Study", "Aims of the Study", "Aim of the Work", "Objective", "Objectives",
    "Literature Review", "Review of Literature", "Review of the Literature", "Review of Related Literature",
    "Methodology", "Materials and Methods", "Subjects and Methods",
    "Patients and Methods", "Study Design", "Research Design", "Results", "Discussion",
    "Conclusion", "Conclusions", "Recommendations", "Recommendation", "Summary",
    "Limitations", "References", "Reference", "Bibliography", "Appendices", "Appendix"
  ];

  var MERGE_DIGIT_TOKEN = /^[\d\u0660-\u0669\u06F0-\u06F9]+$/;

  function levenshtein(a, b) {
    if (a === b) return 0;
    var al = a.length;
    var bl = b.length;
    if (!al) return bl;
    if (!bl) return al;

    var prev2 = null;
    var prev = new Array(bl + 1);
    var curr = new Array(bl + 1);
    for (var j = 0; j <= bl; j += 1) prev[j] = j;

    for (var i = 1; i <= al; i += 1) {
      curr[0] = i;
      for (var k = 1; k <= bl; k += 1) {
        var cost = a.charAt(i - 1) === b.charAt(k - 1) ? 0 : 1;
        var best = prev[k] + 1;
        if (curr[k - 1] + 1 < best) best = curr[k - 1] + 1;
        if (prev[k - 1] + cost < best) best = prev[k - 1] + cost;
        /* تبديل حرفين متجاورين يُحسب خطأً واحدًا */
        if (
          prev2 &&
          i > 1 &&
          k > 1 &&
          a.charAt(i - 1) === b.charAt(k - 2) &&
          a.charAt(i - 2) === b.charAt(k - 1)
        ) {
          var swapped = prev2[k - 2] + 1;
          if (swapped < best) best = swapped;
        }
        curr[k] = best;
      }
      prev2 = prev.slice();
      var swap = prev;
      prev = curr;
      curr = swap;
    }
    return prev[bl];
  }

  /* أفضل تشابه بين العنوان وأي مقطع داخل سطر طويل (لملفات بلا مسافات) */
  function substringSimilarity(titleNorm, lineNorm) {
    var n = titleNorm.length;
    var m = lineNorm.length;
    if (!n || !m) return 0;
    if (m <= n + 2) {
      return 1 - levenshtein(titleNorm, lineNorm) / Math.max(n, m, 1);
    }

    var prev2 = null;
    var prev = new Array(m + 1);
    var curr = new Array(m + 1);
    for (var j = 0; j <= m; j += 1) prev[j] = 0;

    for (var i = 1; i <= n; i += 1) {
      curr[0] = i;
      for (var k = 1; k <= m; k += 1) {
        var cost = titleNorm.charAt(i - 1) === lineNorm.charAt(k - 1) ? 0 : 1;
        var best = prev[k] + 1;
        if (curr[k - 1] + 1 < best) best = curr[k - 1] + 1;
        if (prev[k - 1] + cost < best) best = prev[k - 1] + cost;
        if (
          prev2 &&
          i > 1 &&
          k > 1 &&
          titleNorm.charAt(i - 1) === lineNorm.charAt(k - 2) &&
          titleNorm.charAt(i - 2) === lineNorm.charAt(k - 1)
        ) {
          var swapped = prev2[k - 2] + 1;
          if (swapped < best) best = swapped;
        }
        curr[k] = best;
      }
      prev2 = prev.slice();
      var swap = prev;
      prev = curr;
      curr = swap;
    }

    var minDist = Infinity;
    for (var q = 0; q <= m; q += 1) {
      if (prev[q] < minDist) minDist = prev[q];
    }
    return 1 - minDist / Math.max(n, 1);
  }

  function duplicatedHeadingFix(name) {
    var parts = String(name || "").trim().split(/\s+/);
    for (var i = 1; i < parts.length; i += 1) {
      var a = mergeNormalize(parts[i]);
      var b = mergeNormalize(parts[i - 1]);
      if (a && a.length >= 2 && a === b) {
        var copy = parts.slice();
        copy.splice(i, 1);
        return copy.join(" ");
      }
    }
    var triple = /([\u0621-\u064A])\1\1+/.exec(name);
    if (triple) {
      return String(name).replace(/([\u0621-\u064A])\1\1+/g, "$1");
    }
    /* حرف مكرر في نهاية كلمة عربية */
    var doubledEnd = /([\u0621-\u064A])\1(?![\u0621-\u064A])/.exec(name);
    if (doubledEnd) {
      return String(name).replace(/([\u0621-\u064A])\1(?![\u0621-\u064A])/g, "$1");
    }
    return null;
  }

  function cleanedHeadingFix(name) {
    var fixed = String(name || "")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/\s+([،,;؛:.!?])/g, "$1")
      .replace(/[،,;؛:.\-–—_]+$/g, "")
      .replace(/^[\-–—_]+/g, "")
      .trim();
    return fixed && fixed !== name ? fixed : null;
  }

  function bestCanonicalMatch(text, list) {
    var base = mergeNormalize(text);
    if (!base) return null;
    var light = withoutAl(base);
    var best = null;
    var bestScore = 0;

    list.forEach(function (canon) {
      var cBase = mergeNormalize(canon);
      if (!cBase || Math.abs(cBase.length - base.length) > 3) return;
      var cLight = withoutAl(cBase);
      var score = 1 - levenshtein(base, cBase) / Math.max(base.length, cBase.length, 1);
      if (light && light.length >= 3 && cLight.length >= 3) {
        var lightScore =
          1 - levenshtein(light, cLight) / Math.max(light.length, cLight.length, 1);
        if (lightScore > score) score = lightScore;
      }
      if (score > bestScore) {
        bestScore = score;
        best = canon;
      }
    });

    if (!best) return null;
    return { canon: best, score: bestScore };
  }

  function canonicalHeadingFix(name) {
    var list = hasArabic(name) ? MERGE_CANONICAL_AR : MERGE_CANONICAL_EN;
    var match = bestCanonicalMatch(name, list);
    if (!match || match.score < 0.82 || match.score > 0.999) return null;
    if (mergeNormalize(match.canon) === mergeNormalize(name)) return null;
    return match.canon;
  }

  /* يصحح كلمة أو عبارة داخل عنوان طويل مثل «الفصل الأول: المقمة» */
  function canonicalWindowFix(name) {
    var tokens = headingTokens(name);
    if (tokens.length < 2) return null;
    var list = hasArabic(name) ? MERGE_CANONICAL_AR : MERGE_CANONICAL_EN;
    var best = null;

    for (var size = 1; size <= 3; size += 1) {
      for (var start = 0; start + size <= tokens.length; start += 1) {
        if (size === tokens.length) continue;
        var windowText = tokens.slice(start, start + size).join(" ");
        if (mergeNormalize(windowText).length < 4) continue;
        var match = bestCanonicalMatch(windowText, list);
        if (!match || match.score < 0.82 || match.score > 0.999) continue;
        if (mergeNormalize(match.canon) === mergeNormalize(windowText)) continue;
        if (!best || match.score > best.score) {
          var copy = tokens
            .slice(0, start)
            .concat([match.canon], tokens.slice(start + size));
          best = {
            value: copy.join(" "),
            from: windowText,
            to: match.canon,
            score: match.score
          };
        }
      }
    }
    return best;
  }

  /* يقترح تصحيحًا واحدًا لأقوى إشارة متاحة مع سبب واضح */
  function headingTokens(text) {
    return String(text || "")
      .replace(/\s+/g, " ")
      .trim()
      .split(" ")
      .filter(Boolean);
  }

  function isNumberToken(token) {
    return (
      MERGE_DIGIT_TOKEN.test(token) ||
      /^[\d\u0660-\u0669\u06F0-\u06F9]+[.)\-–:]?$/.test(token)
    );
  }

  function matchWordCase(source, target) {
    if (!target || !/[A-Za-z]/.test(target)) return target;
    var upper = source === source.toUpperCase() && /[A-Za-z]/.test(source);
    if (upper && target !== target.toUpperCase()) return target.toUpperCase();
    if (
      !upper &&
      /^[A-Z]/.test(source) &&
      /^[a-z]/.test(target)
    ) {
      return target.charAt(0).toUpperCase() + target.slice(1);
    }
    return target;
  }

  /* يستبدل الكلمة المشتبه في خطئها من النص الفعلي الذي رُصد في الصفحة */
  function wordFixFromSnippet(name, snippet) {
    if (!snippet) return null;
    var nameTokens = headingTokens(name);
    var snipTokens = headingTokens(snippet).filter(function (token) {
      return !isNumberToken(token);
    });
    if (!nameTokens.length || !snipTokens.length) return null;

    var snipNorms = snipTokens.map(function (token) {
      return mergeNormalize(token);
    });

    var best = null;
    nameTokens.forEach(function (word, index) {
      if (isNumberToken(word)) return;
      var normWord = mergeNormalize(word);
      if (normWord.length < 3) return;
      /* الكلمة موجودة فعليًا كما هي في الصفحة: لا خطأ فيها */
      if (snipNorms.indexOf(normWord) >= 0) return;

      snipTokens.forEach(function (cand, ci) {
        var normCand = snipNorms[ci];
        if (!normCand || normCand.length < 3) return;
        if (Math.abs(normCand.length - normWord.length) > 2) return;
        var sim =
          1 -
          levenshtein(normWord, normCand) /
            Math.max(normWord.length, normCand.length, 1);
        if (sim >= 0.7 && sim < 1 && (!best || sim > best.sim)) {
          var shown = cand;
          try { shown = cand.normalize("NFKC"); } catch (error) { /* تجاهل */ }
          best = {
            index: index,
            word: word,
            cand: matchWordCase(word, shown),
            sim: sim
          };
        }
      });
    });

    if (!best) return null;
    var fixedTokens = nameTokens.slice();
    fixedTokens[best.index] = best.cand;
    return {
      value: fixedTokens.join(" "),
      from: best.word,
      to: best.cand
    };
  }

  function suggestMergeTitle(item) {
    var name = String((item && item.name) || "").replace(/\s+/g, " ").trim();
    if (name.length < 3) return null;

    var dup = duplicatedHeadingFix(name);
    if (dup && mergeNormalize(dup) && mergeNormalize(dup) !== mergeNormalize(name)) {
      return {
        type: "duplicate",
        value: dup,
        reason: t("mergeSuggestReasonDuplicate")
      };
    }

    var wordFix = wordFixFromSnippet(name, item.snippet);
    if (wordFix) {
      return {
        type: "snippet",
        value: wordFix.value,
        reason: t("mergeSuggestReasonWord")
          .replace("{from}", wordFix.from)
          .replace("{to}", wordFix.to)
          .replace("{n}", item.page != null ? fmtNum(item.page) : "—")
      };
    }

    var canon = canonicalHeadingFix(name);
    if (canon) {
      return {
        type: "canonical",
        value: canon,
        reason: t("mergeSuggestReasonCanonical").replace("{text}", canon)
      };
    }

    var windowFix = canonicalWindowFix(name);
    if (windowFix) {
      return {
        type: "canonical",
        value: windowFix.value,
        reason: t("mergeSuggestReasonCanonicalWord")
          .replace("{from}", windowFix.from)
          .replace("{to}", windowFix.to)
      };
    }

    var clean = cleanedHeadingFix(name);
    if (clean) {
      return {
        type: "clean",
        value: clean,
        reason: t("mergeSuggestReasonClean")
      };
    }

    return null;
  }

  function mergeSuggestKey(suggestion, item) {
    return (
      suggestion.type +
      "|" +
      mergeNormalize(suggestion.value) +
      "|" +
      mergeNormalize(item.name)
    );
  }

  function applyMergeSuggestion(item, suggestion) {
    if (!item || !suggestion || !suggestion.value) return;
    item.name = suggestion.value;
    if (!item.manual) item.edited = true;
    syncMergeTitleLine(item, suggestion.value);
    renderMergeRows();
    updateMergeSummary();
    renderTitleSuggestions();
    if (previewState.open) {
      previewState.stale = true;
      setPreviewStatus(t("mergePreviewStale"), "warn");
    }
    showToast(t("mergeSuggestApplied"));
  }

  /* يعكس التصحيح على سطر العنوان الأصلي حتى يبقى كل شيء متزامنًا */
  function syncMergeTitleLine(item, value) {
    if (!els.mergeTitles || item.titleIndex == null) return;
    var singleLine = String(value || "").replace(/\s*\n+\s*/g, " ").trim();
    var lines = String(els.mergeTitles.value || "").split(/\r?\n/);
    var count = 0;
    for (var i = 0; i < lines.length; i += 1) {
      var name = lines[i].replace(/\s+/g, " ").trim();
      if (!name) continue;
      if (count === item.titleIndex) {
        lines[i] = singleLine;
        els.mergeTitles.value = lines.join("\n");
        updateMergeTitlesCount();
        if (mergeState.scanned) {
          mergeState.scannedSignature = mergeTitleValues().join("\u0001");
        }
        return;
      }
      count += 1;
    }
  }

  function buildMergeSuggestionBox(item, onApplied) {
    if (!item) return null;
    var suggestion = suggestMergeTitle(item);
    if (!suggestion) return null;
    var key = mergeSuggestKey(suggestion, item);
    if (mergeState.dismissedSuggest[key]) return null;

    var box = document.createElement("div");
    box.className = "cb-merge-suggest";
    box.setAttribute("role", "note");

    var head = document.createElement("p");
    head.className = "cb-merge-suggest-head";

    var icon = document.createElement("span");
    icon.className = "cb-merge-suggest-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML =
      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>';

    var label = document.createElement("span");
    label.className = "cb-merge-suggest-label";
    label.textContent = t("mergeSuggestTitle");

    var value = document.createElement("span");
    value.className = "cb-merge-suggest-value";
    value.textContent = "«" + suggestion.value + "»";

    head.appendChild(icon);
    head.appendChild(label);
    head.appendChild(value);
    box.appendChild(head);

    var reason = document.createElement("p");
    reason.className = "cb-merge-suggest-reason";
    reason.textContent = suggestion.reason;
    box.appendChild(reason);

    var actions = document.createElement("div");
    actions.className = "cb-merge-suggest-actions";

    var apply = document.createElement("button");
    apply.type = "button";
    apply.className = "cb-merge-suggest-apply";
    apply.textContent = t("mergeSuggestApply");
    apply.addEventListener("click", function () {
      if (!suggestion.value) return;
      applyMergeSuggestion(item, suggestion);
      if (onApplied) onApplied(suggestion);
    });

    var skip = document.createElement("button");
    skip.type = "button";
    skip.className = "cb-merge-suggest-dismiss";
    skip.textContent = t("mergeSuggestDismiss");
    skip.addEventListener("click", function () {
      mergeState.dismissedSuggest[key] = 1;
      box.remove();
    });

    actions.appendChild(apply);
    actions.appendChild(skip);
    box.appendChild(actions);
    return box;
  }

  /* ملفات PDF العربية قد تستخرج ترتيب «ال» التعريف مع ألف/همزة بعدها معكوسًا
     (مثل «اإلهداء» أو «االستثمار» أو «األصول»)، فنعيده إلى ترتيبه الصحيح. */
  function fixArabicArticleOrder(text) {
    return mergeNfkc(text).replace(
      /(^|[\s([{"'\u2013\u2014:،؛.\-])(\u0627)([\u0623\u0625\u0622\u0627])\u0644/g,
      function (match, lead, alef, inner) {
        return lead + alef + "\u0644" + inner;
      }
    );
  }

  function buildMergeLine(items, baseline, width, height) {
    var asc = "";
    var minX = Infinity;
    var maxX = -Infinity;
    var top = Infinity;
    var size = 0;
    var bold = false;
    var rtl =
      items.some(function (item) { return item.dir === "rtl"; }) ||
      items.some(function (item) { return hasArabic(item.str); });
    /* في السطر العربي تأتي الكلمات من اليمين إلى اليسار: نرتّب العناصر
       تنازليًا حسب x حتى تُقرأ العناوين بترتيبها المنطقي الصحيح. */
    var sorted = items.slice().sort(function (a, b) {
      return rtl ? (b.x - a.x) : (a.x - b.x);
    });

    sorted.forEach(function (item, index) {
      if (index > 0) {
        var prev = sorted[index - 1];
        var joinSpace = Math.max(1.2, Math.min(prev.h, item.h) * 0.18);
        var gap = rtl
          ? prev.x - (item.x + item.w)
          : item.x - (prev.x + prev.w);
        var singleLetters =
          rtl &&
          Array.from(String(prev.str).trim()).length <= 1 &&
          Array.from(String(item.str).trim()).length <= 1;
        if (
          gap > joinSpace &&
          !singleLetters &&
          !/\s$/.test(asc) &&
          !/^\s/.test(item.str)
        ) {
          asc += " ";
        }
      }
      asc += item.str;
      if (item.x < minX) minX = item.x;
      if (item.x + item.w > maxX) maxX = item.x + item.w;
      if (item.top < top) top = item.top;
      if (item.h > size) size = item.h;
      if (item.bold) bold = true;
    });

    var desc = sorted
      .slice()
      .reverse()
      .map(function (item) { return item.str; })
      .join("");

    var compacts = [];
    [asc, fixArabicArticleOrder(asc), reverseText(asc), desc].forEach(function (raw) {
      var compact = mergeNormalize(raw);
      if (compact && compacts.indexOf(compact) < 0) compacts.push(compact);
    });

    var displayVariants = [];
    var seenVariants = {};
    function addDisplayVariant(raw) {
      var value = mergeNfkc(raw).replace(/\s+/g, " ").trim();
      if (!value) return;
      value = value.slice(0, 120);
      if (seenVariants[value]) return;
      seenVariants[value] = 1;
      displayVariants.push(value);
    }
    var ascFixed = rtl ? fixArabicArticleOrder(asc) : asc;
    var wordReversed = asc.trim().split(/\s+/).reverse().join(" ");
    var wordReversedFixed = rtl ? fixArabicArticleOrder(wordReversed) : wordReversed;
    var charReversed = reverseText(asc);
    var charWordsReversed = reverseText(wordReversed);
    if (!rtl) {
      addDisplayVariant(asc);
    } else {
      /* الترتيب المنطقي المتوقع (والمصحح) أولًا ثم البدائل؛ والاختيار النهائي
         يتم بالتقييم في autoReadableDisplay / mergeTocDisplay. */
      addDisplayVariant(ascFixed);
      addDisplayVariant(asc);
      addDisplayVariant(wordReversedFixed);
      addDisplayVariant(wordReversed);
      addDisplayVariant(charReversed);
      addDisplayVariant(charWordsReversed);
    }
    var display = (displayVariants[0] || asc).slice(0, 90);

    var wordBag = {};
    [asc, reverseText(asc), desc].forEach(function (raw) {
      String(raw)
        .split(/\s+/)
        .forEach(function (word) {
          var normalized = mergeNormalize(word);
          if (normalized.length >= 2) wordBag[normalized] = 1;
        });
    });

    return {
      compacts: compacts,
      words: Object.keys(wordBag),
      top: Math.max(0, top),
      baseline: baseline,
      center: (minX + maxX) / 2,
      width: Math.max(0, maxX - minX),
      left: minX,
      right: maxX,
      h: size,
      bold: bold,
      display: display,
      displayVariants: displayVariants,
      items: sorted,
      pageW: width,
      pageH: height
    };
  }

  function buildMergePage(textContent, viewport) {
    var width = viewport.width;
    var height = viewport.height;
    var items = [];

    (textContent.items || []).forEach(function (item) {
      if (!item || !item.str || !item.str.trim()) return;
      var tr = window.pdfjsLib.Util.transform(viewport.transform, item.transform);
      var size = Math.hypot(tr[2], tr[3]) || item.height || 10;
      var font = String(item.fontName || "");
      items.push({
        str: item.str,
        x: tr[4],
        w: item.width || 0,
        baseline: tr[5],
        h: size,
        top: tr[5] - size,
        dir: item.dir || "",
        bold: /bold|black|heavy|semibold|demi/i.test(font)
      });
    });

    items.sort(function (a, b) {
      return (a.baseline - b.baseline) || (a.x - b.x);
    });

    var groups = [];
    items.forEach(function (item) {
      var line = groups[groups.length - 1];
      var sameBaseline =
        line && Math.abs(item.baseline - line.baseline) <= Math.max(2.5, line.h * 0.5);
      /* فجوة أفقية كبيرة = عمود أو خلية جديدة داخل نفس السطر */
      var nearPrevious =
        line && item.x - line.right <= Math.max(28, line.h * 2.2);

      if (line && sameBaseline && nearPrevious) {
        line.items.push(item);
        line.h = Math.max(line.h, item.h);
        line.right = Math.max(line.right, item.x + item.w);
      } else {
        groups.push({
          items: [item],
          baseline: item.baseline,
          h: item.h,
          right: item.x + item.w
        });
      }
    });

    var lines = groups
      .map(function (group) { return buildMergeLine(group.items, group.baseline, width, height); })
      .filter(function (line) { return line.compacts.length && line.display; });

    /* تجميع المقاطع التي تشترك في نفس السطر (هيدر مقسوم بفجوة، أو أعمدة) */
    var rows = [];
    lines.forEach(function (line) {
      var row = rows[rows.length - 1];
      if (row && Math.abs(line.baseline - row.baseline) <= Math.max(2.5, row.h * 0.5)) {
        row.lines.push(line);
        row.h = Math.max(row.h, line.h);
      } else {
        rows.push({ lines: [line], baseline: line.baseline, h: line.h });
      }
    });

    var combined = [];
    rows.forEach(function (row) {
      var segments = row.lines.slice().sort(function (a, b) { return a.left - b.left; });
      for (var start = 0; start < segments.length; start += 1) {
        for (var count = 2; count <= 3 && start + count <= segments.length; count += 1) {
          var mergedItems = [];
          for (var index = start; index < start + count; index += 1) {
            mergedItems = mergedItems.concat(segments[index].items);
          }
          var merged = buildMergeLine(mergedItems, row.baseline, width, height);
          if (merged.compacts.length && merged.display) combined.push(merged);
        }
      }
    });

    var allLines = lines.concat(combined).sort(function (a, b) {
      return (a.top - b.top) || (a.left - b.left);
    });

    var totalChars = 0;
    lines.forEach(function (line) {
      totalChars += (line.compacts[0] || "").length;
    });

    /* الوسيط الموزون بعدد الحروف: سطر العنوان القصير لا يرفع الخط الأساسي */
    var median = 10;
    if (totalChars > 0) {
      var accumulated = 0;
      var byHeight = lines.slice().sort(function (a, b) { return a.h - b.h; });
      for (var i = 0; i < byHeight.length; i += 1) {
        accumulated += (byHeight[i].compacts[0] || "").length;
        if (accumulated >= totalChars / 2) {
          median = byHeight[i].h;
          break;
        }
      }
    }

    return { width: width, height: height, lines: allLines, median: median };
  }

  function titleWords(name) {
    return String(name || "")
      .split(/\s+/)
      .map(mergeNormalize)
      .filter(function (word) { return word.length >= 2; });
  }

  function lineMatchesTitle(line, norms, name) {
    for (var i = 0; i < line.compacts.length; i += 1) {
      var text = line.compacts[i];
      for (var j = 0; j < norms.length; j += 1) {
        var norm = norms[j];
        if (!norm || norm.length < 3) continue;
        if (text.indexOf(norm) >= 0 && text.length <= norm.length * 4 + 30) {
          return true;
        }
      }
    }

    /* مطابقة جزئية للعناوين الطويلة: تسمح بسقوط كلمة واحدة من الهيدر */
    if (!line.words || !line.words.length) return false;
    var words = titleWords(name);
    if (words.length < 4) return false;

    var hit = 0;
    words.forEach(function (word) {
      var found = line.words.some(function (lineWord) {
        if (lineWord === word) return true;
        return word.length >= 3 && lineWord.indexOf(word) >= 0;
      });
      if (found) hit += 1;
    });

    return hit >= words.length - 1;
  }

  function mergeLineRegion(line, page) {
    if (line.top > page.height * 0.36) return "";
    var nearCenter =
      line.center >= page.width * 0.28 && line.center <= page.width * 0.72;
    var big = line.h >= page.median * 1.3;
    var bold = line.bold;

    if (line.top <= page.height * 0.16 && !big) return "header";
    if (nearCenter || big || bold) return big || bold ? "heading" : "center";
    return "";
  }

  function lineLooksLikeTocEntry(line) {
    return (
      /[\d\u0660-\u0669\u06F0-\u06F9]\s*$/.test(line.display) ||
      /\.{3,}|…{2,}/.test(line.display)
    );
  }

  function detectMergePlacements(titles, pages) {
    var norms = titles.map(buildMergeTitleNorms);

    /* حماية من صفحات الفهرس: 3 عناوين أو أكثر مع أرقام صفحات أو نقاط قائدة */
    var tocPages = pages.map(function (page) {
      var seen = {};
      var count = 0;
      var entries = 0;
      page.lines.forEach(function (line) {
        var isEntry = lineLooksLikeTocEntry(line);
        for (var i = 0; i < norms.length; i += 1) {
          if (!seen[i] && lineMatchesTitle(line, norms[i], titles[i])) {
            seen[i] = 1;
            count += 1;
            if (isEntry) entries += 1;
          }
        }
      });
      return count >= 3 && entries >= 2;
    });

    var items = [];
    var cursor = 0;
    var usedPages = {};
    var searchFrom = function (name, index, from, skipUsed) {
      for (var p = from; p < pages.length; p += 1) {
        if (tocPages[p]) continue;
        if (skipUsed && usedPages[p + 1]) continue;
        var page = pages[p];
        for (var i = 0; i < page.lines.length; i += 1) {
          var line = page.lines[i];
          var region = mergeLineRegion(line, page);
          if (!region) continue;
          if (!lineMatchesTitle(line, norms[index], name)) continue;
          return { page: p + 1, source: region, snippet: line.display };
        }
      }
      return null;
    };

    /* مطابقة تقريبية قوية عندما يمنع خطأ إملائي بسيط المطابقة العادية */
    var lineScore = function (index, line) {
      var best = 0;
      var titleNorms = norms[index] || [];
      var compacts = line.compacts || [];
      for (var a = 0; a < titleNorms.length; a += 1) {
        var na = titleNorms[a];
        if (!na || na.length < 4) continue;
        for (var b = 0; b < compacts.length; b += 1) {
          var nb = compacts[b];
          if (!nb) continue;
          var ratio = nb.length / na.length;
          if (ratio < 0.6) continue;
          var sim = 1 - levenshtein(na, nb) / Math.max(na.length, nb.length, 1);
          var sub = substringSimilarity(na, nb);
          if (sub > sim) sim = sub;
          if (sim > best) best = sim;
        }
      }
      return best;
    };

    var closestHeading = function (index, fromPage, minScore, skipUsed) {
      var best = null;
      for (var p = Math.max(0, fromPage - 1); p < pages.length; p += 1) {
        if (tocPages[p]) continue;
        if (skipUsed && usedPages[p + 1]) continue;
        var page = pages[p];
        for (var i = 0; i < page.lines.length; i += 1) {
          var line = page.lines[i];
          var region = mergeLineRegion(line, page);
          if (!region) continue;
          var score = lineScore(index, line);
          if (score < minScore) continue;
          if (!best || score > best.score) {
            best = { page: p + 1, source: region, snippet: line.display, score: score };
          }
        }
      }
      return best;
    };

    titles.forEach(function (name, index) {
      var prevItem = index > 0 ? items[index - 1] : null;
      var allowSameAsPrev =
        !!(prevItem && prevItem.page != null && isAppendicesGroupHeading(prevItem.name));
      var startFrom = allowSameAsPrev ? Math.max(0, prevItem.page - 1) : cursor;
      /* البحث بالترتيب من موضع الفاصل السابق أولًا (مع السماح بفاصل ثانٍ على نفس صفحة Appendices) */
      var found = searchFrom(name, index, startFrom, false);
      /* إن لم يوجد (أسماء مكتوبة بترتيب مختلف) نعيد البحث من البداية بصفحات غير مستخدمة */
      if (!found) found = searchFrom(name, index, 0, true);
      /* محاولة أخيرة: أقرب عنوان ولو فيه خطأ إملائي بسيط، مع احترام الترتيب */
      if (!found) found = closestHeading(index, allowSameAsPrev ? prevItem.page : (cursor || 1), 0.86, !allowSameAsPrev);
      if (!found) found = closestHeading(index, 1, 0.94, true);
      if (found) {
        cursor = found.page;
        usedPages[found.page] = 1;
      }
      items.push({
        name: name,
        page: found ? found.page : null,
        source: found ? found.source : "missing",
        snippet: found ? found.snippet : "",
        edited: false,
        manual: false,
        titleIndex: index
      });
    });

    return items;
  }

  /* ------------------- اكتشاف الفواصل التي تحتاجها الرسالة ------------------- */
  var MERGE_AUTO_SECTION_RE = /^(chapter|section|part|unit|book|appendix|appendices|introduction|abstract|significance|aims?|objectives?|purpose|background|review of (?:the |related )?literature|literature review|methodology|materials and methods|subjects and methods|patients and methods|study design|research design|results?|discussion|conclusions?|summary|recommendations?|limitations|implications|declarations|references?|bibliography|conclusions and recommendations)\b/i;
  /* ملاحظة: لا نستخدم \b بعد الكلمات العربية لأن \b في JavaScript يعتمد على \w
     الإنجليزي فقط، فلا يتحقق الحد بين حرف عربي ومسافة. نستخدم lookahead بدلًا منه. */
  var MERGE_AUTO_SECTION_AR = /^(الفصل|الباب|القسم|المبحث|الملحق|الملاحق|المقدمة|مقدمة|الملخص|شكر|فهرس|قائمة|الإطار|الاطار|الدراسات|منهجية|منهج|المنهج|المواد|النتائج|المناقشة|الخاتمة|الخلاصة|التوصيات|المقترحات|المراجع|المصادر|أهداف|اهداف|هدف|أهمية|اهميه|مشكلة|فروض|تساؤلات|التمهيد|تمهيد|الخلفية|الخلفيه|(?:إجراءات|اجراءات|عينة|أدوات|ادوات)\s+(?:الدراسة|البحث|جمع\s+البيانات))(?![\u0621-\u064A])/;
  var MERGE_AUTO_SKIP_RE = /^(?:(?:figure|fig\.?|table|chart|diagram|image|source)\b|(?:شكل|جدول|رسم|صورة|مصدر|المرجع)(?=\s|$|[:：.\-–—(\d]))/i;
  /* صفحات وألقاب تمهيدية لا تحتاج فاصلًا داخل الرسالة */
  var MERGE_AUTO_FRONT_RE = /^(table of contents?|contents?|list of (tables?|figures?|illustrations?|abbreviations?|symbols?|appendices)|supervisors?(?:'s)?(?: (?:sheet|page))?|approval(?: sheet)?|acknowledg(?:e)?ments?|dedication|abstract|declaration|certificate(?: of approval)?|abbreviations?|symbols?|preface|foreword)\b/i;
  var MERGE_AUTO_FRONT_AR_RE = /^(فهرس|المحتويات|قائمة المحتويات|قائمة الجداول|قائمة الأشكال|قائمة المختصرات|قائمة الرموز|شكر وتقدير|الشكر والتقدير|الشكر|الاهداء|اهداء|الملخص|ملخص|ورقة المشرف|صحيفة المشرف|ورقة الاشراف|ورقة الموافقة|الموافقة|اقرار|إقرار|تصدير|تقديم)(?=\s|$)/;

  function mergeNfkc(text) {
    var value = String(text || "");
    try { value = value.normalize("NFKC"); } catch (error) { /* تجاهل */ }
    /* إزالة علامات الاتجاه والمحارف الخفية التي تخرج أحيانًا من pdf.js */
    return value.replace(/[\u061c\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, "");
  }

  function autoCleanText(raw) {
    var text = mergeNfkc(raw);
    /* تطويل وحركات عالقة داخل الكلمة (تظهر بكثرة في ملفات PDF العربية المصممة بصريًا):
       «المقـ ِّدمة» ← «المقدمة» بدل ترك فراغ في منتصف الاسم */
    text = text.replace(
      /([\u0621-\u064A])([\s\u0640\u064B-\u065F\u0670\u06D6-\u06ED]+)(?=[\u0621-\u064A])/g,
      function (match, before, mid) {
        if (/^\u0640/.test(mid) && /[\u0640\u064B-\u065F\u0670\u06D6-\u06ED]/.test(mid)) {
          return before;
        }
        return before + mid;
      }
    );
    text = text.replace(/[\u0640\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, "");
    text = text.replace(/\s+/g, " ").trim();
    text = text.replace(/^[\s•·▪◦*\-–—]+/, "");
    var parts = text.split(" ");
    if (
      parts.length >= 3 &&
      /^[\d\u0660-\u0669\u06F0-\u06F9]{1,4}$/.test(parts[parts.length - 1])
    ) {
      parts.pop();
      text = parts.join(" ");
    }
    return text.trim().slice(0, 80);
  }

  function autoCleanDisplay(line) {
    return autoCleanText(line && line.display);
  }

  /* يرجّح الشكل المقروء من نص عربي قد يصل معكوسًا أو بصيغة العرض */
  function autoTextScore(text) {
    if (!text) return 0;
    var score = 0;
    var list = hasArabic(text) ? MERGE_CANONICAL_AR : MERGE_CANONICAL_EN;
    var match = bestCanonicalMatch(text, list);
    if (match) score += match.score * 2;
    if (MERGE_AUTO_SECTION_RE.test(text) || MERGE_AUTO_SECTION_AR.test(text)) {
      score += 1.4;
    }
    if (hasArabic(text)) {
      if (autoIsBackSummary(text)) score += 1.8;
      text.split(/\s+/).forEach(function (token) {
        if (/^ال[\u0621-\u064A]{2,}/.test(token)) score += 0.16;
        else if (/[\u0621-\u064A]لا$/.test(token)) score -= 0.16;
      });
    }
    return score;
  }

  function autoReadableDisplay(line) {
    var sources =
      line && line.displayVariants && line.displayVariants.length
        ? line.displayVariants
        : [line && line.display];
    var best = "";
    var bestScore = -Infinity;
    sources.forEach(function (raw) {
      var text = autoCleanText(raw);
      if (!text) return;
      var score = autoTextScore(text);
      if (score > bestScore) {
        bestScore = score;
        best = text;
      }
    });
    return best;
  }

  /* مفتاح نظيف للمقارنة: يحذف التشكيل ويوحّد الهمزات والأقواس */
  function autoFrontKey(name) {
    return mergeNfkc(name)
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
      .toLowerCase()
      .replace(/[’‘`´]/g, "'")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/^[("'\[\-–—•\s]+/, "")
      .replace(/[)"'\]\-–—:.,\s]+$/, "");
  }

  /* «الملخص العربي» في نهاية الرسالة قسم أصلي وليس صفحة تمهيدية */
  function isArabicSummaryHeading(name) {
    var key = autoFrontKey(name);
    if (!key) return false;
    return /^(الملخص العربي|ملخص عربي|الملخص باللغه العربيه|ملخص باللغه العربيه|ملخص الرساله باللغه العربيه|الملخص العربي للرساله|ملخص الدراسه باللغه العربيه|الملخص العربي للدراسه)/.test(key);
  }

  function isEnglishArabicSummaryHeading(name) {
    var key = autoFrontKey(name);
    if (!key) return false;
    return /^(arabic summary|summary in arabic|arabic abstract)$/.test(key);
  }

  function autoIsBackSummary(name) {
    return isArabicSummaryHeading(name) || isEnglishArabicSummaryHeading(name);
  }

  /* عند وجود فاصل «الملخص العربي»، يُضاف بعده مباشرة فاصل ثانٍ باسم «Arabic Summary» */
  function ensureArabicSummaryPairedDividers(list) {
    if (!list || !list.length) return list;
    var hasEnglish = list.some(function (entry) {
      return entry && isEnglishArabicSummaryHeading(entry.name);
    });
    if (hasEnglish) return list;

    var out = list.slice();
    for (var i = 0; i < out.length; i += 1) {
      var entry = out[i];
      if (!entry || entry.page == null || !isArabicSummaryHeading(entry.name)) continue;
      out.splice(i + 1, 0, {
        key: "paired-ar-summary:" + entry.page,
        norm: mergeNormalize("Arabic Summary"),
        name: "Arabic Summary",
        page: entry.page,
        source: entry.source || "heading",
        autoSource: "canonical",
        score: 0.95,
        lineTop: (entry.lineTop || 0) + 1,
        hasAnchor: true,
        snippet: entry.snippet || "Arabic Summary"
      });
      break;
    }
    return out.slice(0, MAX_AUTO_TITLES);
  }

  function ensureArabicSummaryPairedItems(items) {
    if (!items || !items.length) return items;
    var hasEnglish = items.some(function (item) {
      return item && isEnglishArabicSummaryHeading(item.name);
    });
    if (hasEnglish) return items;

    var out = items.slice();
    for (var i = 0; i < out.length; i += 1) {
      var item = out[i];
      if (!item || item.page == null || !isArabicSummaryHeading(item.name)) continue;
      out.splice(i + 1, 0, {
        name: "Arabic Summary",
        page: item.page,
        source: item.source || "heading",
        snippet: item.snippet || "",
        edited: false,
        manual: false,
        titleIndex: null
      });
      break;
    }
    return out;
  }

  function autoIsFrontMatter(name) {
    var key = autoFrontKey(name);
    if (!key) return false;
    if (autoIsBackSummary(name)) return false;
    return MERGE_AUTO_FRONT_RE.test(key) || MERGE_AUTO_FRONT_AR_RE.test(key);
  }

  /* صفحة فهرس: عنوانها Contents/فهرس أو سطور بأرقام صفحات (حتى لو كانت أرقام
     الصفحات في عمود منفصل عن العناوين) */
  function autoLooksLikeTocPage(page) {
    var lines = page.lines || [];
    if (!lines.length) return false;

    var head = lines
      .filter(function (line) { return line.top <= page.height * 0.32; })
      .map(function (line) { return autoFrontKey(autoReadableDisplay(line)); })
      .join(" ");
    if (/(table of contents|list of contents|contents|فهرس|المحتويات)/.test(head)) return true;

    var entries = 0;
    var prose = 0;
    var marginNumbers = [];
    lines.forEach(function (line) {
      if (line.top > page.height * 0.94) return;
      var text = autoCleanDisplay(line);
      if (!text) return;
      var norm = mergeNormalize(text);
      if (!norm) return;
      /* عمود أرقام الصفحات المنفصل عن العناوين */
      if (
        /^[\d\u0660-\u0669\u06F0-\u06F9]{1,4}(?:\s*[-–—]\s*[\d\u0660-\u0669\u06F0-\u06F9]{1,4})?$/.test(text) &&
        (line.left >= page.width * 0.66 || line.right <= page.width * 0.34)
      ) {
        marginNumbers.push(line);
        return;
      }
      if (mergeLineRegion(line, page) && lineLooksLikeTocEntry(line)) {
        if (norm.length >= 3) entries += 1;
        return;
      }
      if (text.split(/\s+/).filter(Boolean).length > 16) prose += 1;
    });

    var pairedMargin = 0;
    marginNumbers.forEach(function (numLine) {
      var hasTitle = lines.some(function (line) {
        if (line === numLine) return false;
        if (Math.abs(line.top - numLine.top) > Math.max(3, line.h * 0.6)) return false;
        var text = autoCleanDisplay(line);
        if (!text) return false;
        if (/^[\d\u0660-\u0669\u06F0-\u06F9\s.,:;\-–—/()]+$/.test(text)) return false;
        return mergeNormalize(text).length >= 3;
      });
      if (hasTitle) pairedMargin += 1;
    });
    entries += pairedMargin;

    if (entries >= 4 && prose <= 1) return true;
    /* أرقام الصفحات في عمود جانبي منفصل تلتصق بسطور قريبة وليست بالضرورة على
       نفس خط الأساس؛ وجود 4 أرقام/نطاقات هامشية على الأقل يكفي لتمييز صفحة الفهرس */
    return pairedMargin >= 2 && marginNumbers.length >= 4 && prose <= 1;
  }

  /* صفحة تمهيدية كاملة (شكر/إهداء/ملخص/مختصرات/فهارس) لا تُنتج فواصل */
  function autoLooksLikeFrontPage(page) {
    if (autoLooksLikeTocPage(page)) return true;
    var lines = page.lines || [];
    for (var i = 0; i < lines.length; i += 1) {
      var line = lines[i];
      if (line.top > page.height * 0.6) break;
      var name = autoReadableDisplay(line);
      if (!name) continue;
      if (name.split(/\s+/).length > 8) continue;
      if (autoIsFrontMatter(name)) return true;
    }
    return false;
  }

  /* كلمات عربية معكوسة الحروف (نص بصيغة عرض) = لا تصلح اسم فاصل */
  function autoReversedArabic(name) {
    var tokens = name.split(/\s+/).filter(hasArabic);
    if (!tokens.length) return false;
    var weird = 0;
    tokens.forEach(function (token) {
      if (/^ة/.test(token) || /لا$/.test(token) || /^[A-Za-z]\u0621/.test(token)) {
        weird += 1;
      }
    });
    return weird * 2 >= tokens.length;
  }

  /* الخط الأساسي للرسالة: الوسيط الأكثر تكرارًا بين صفحات المستند.
     نأخذ الأكبر بينه وبين وسيط الصفحة حتى لا تتحول أسطر النص العادية في
     الصفحات المزدحمة بالجداول أو الحواشي إلى «عناوين بارزة». */
  function autoDocBaseSize(pages) {
    var counts = {};
    (pages || []).forEach(function (page) {
      if (!page || !page.median || !page.lines || !page.lines.length) return;
      var key = (Math.round(page.median * 20) / 20).toFixed(2);
      counts[key] = (counts[key] || 0) + 1;
    });
    var bestKey = null;
    var best = 0;
    Object.keys(counts).forEach(function (key) {
      var value = parseFloat(key);
      if (!bestKey || counts[key] > best || (counts[key] === best && value < parseFloat(bestKey))) {
        best = counts[key];
        bestKey = key;
      }
    });
    return bestKey != null ? parseFloat(bestKey) : 0;
  }

  function mergeAutoCandidate(line, page, pageIndex, sourceMode, docBase) {
    if (pageIndex === 0) return null;
    var region = mergeLineRegion(line, page);
    if (!region) return null;

    var name = autoReadableDisplay(line);
    if (!name) return null;
    var norm = mergeNormalize(name);
    if (norm.length < 3 || norm.length > 80) return null;
    if (MERGE_AUTO_SKIP_RE.test(name)) return null;
    /* تمهيد الرسالة (فهرس، شكر، إهداء، ملخص، أوراق المشرف والموافقة...) بلا فاصل */
    if (autoIsFrontMatter(name)) return null;
    /* أسطر إحصائية أو جداول وليست عناوين */
    if (/[=<>%]/.test(name)) return null;
    if ((name.match(/\d+/g) || []).length >= 5) return null;
    if (/^https?:|www\.|@/.test(name)) return null;
    if (/^[\d\u0660-\u0669\u06F0-\u06F9\s.,:;\-–—/()]+$/.test(name)) return null;

    var words = name.split(/\s+/).filter(Boolean);
    if (!words.length) return null;
    /* سطر عربي طويل بلا مسافات = نص مشوّه لا يصلح كاسم فاصل */
    if (words.length === 1 && norm.length > 24) return null;

    var list = hasArabic(name) ? MERGE_CANONICAL_AR : MERGE_CANONICAL_EN;
    var canon = bestCanonicalMatch(name, list);
    var canonical = !!(canon && canon.score >= 0.86);
    var sectionLike =
      MERGE_AUTO_SECTION_RE.test(name) || MERGE_AUTO_SECTION_AR.test(name);
    var baseSize = Math.max(page.median || 0, docBase || 0) || 10;
    var big = line.h >= baseSize * 1.16;
    var centered =
      line.center >= page.width * 0.3 &&
      line.center <= page.width * 0.7 &&
      line.width <= page.width * 0.62;
    var topShort =
      line.top <= page.height * 0.22 && line.width <= page.width * 0.65;
    var headingVisual = big || line.bold || centered || topShort;

    /* نطاق المصدر المختار: الهيدر العلوي أو العنوان العلوي في المنتصف أو الاثنان */
    var mode = sourceMode === "header" || sourceMode === "center" ? sourceMode : "both";
    var inHeaderZone = line.top <= page.height * 0.16 && !centered;
    var inCenterZone = centered && line.top <= page.height * 0.36;
    if (mode === "header" && !inHeaderZone) return null;
    if (mode === "center" && !inCenterZone) return null;

    /* كلمة قسم داخل جملة عادية ليست عنوانًا */
    if (!headingVisual && mode === "both") {
      canonical = false;
      sectionLike = false;
    }
    /* فاصلة/فاصلة منقوطة عربية أو نهاية نقطة = جملة عادية وليست اسم قسم */
    if (
      sectionLike &&
      (words.length > 10 || /[،؛]/.test(name) || /[.,;:]$/.test(name))
    ) {
      sectionLike = false;
    }
    if (sectionLike && /[.;]\s/.test(name)) sectionLike = false;
    /* عناوين فرعية مرقّمة بحرف مثل «B) omalizumab» ليست فواصل أقسام */
    if (/^[A-Za-z][).]\s*/.test(name) && !canonical && !sectionLike) return null;
    /* نص عربي معكوس الحروف أو غير مفهوم من ملفات مصممة بصريًا */
    if (hasArabic(name) && !canonical && !sectionLike) {
      if (autoReversedArabic(name) || autoTextScore(name) < 0.4) return null;
    }

    /* عند اختيار مصدر بعينه نبقى على نفس شروط جودة العناوين (اسم قسم أو عنوان بارز)
       حتى لا تتحول أسطر النص العادية في الهيدر أو المنتصف إلى فواصل مقترحة */
    var strong = canonical || sectionLike;
    if (!strong && !big) return null;
    if (!strong && line.top > page.height * 0.3) return null;
    if (line.top > page.height * 0.36) return null;
    /* في الوضع المزدوج: اسم قسم صغير غير متمركز يقع في أول سطر نصي أسفل
       منطقة العنوان (مثل «Study Design:») عنوان فرعي وليس فاصلًا رئيسيًا */
    if (
      mode === "both" &&
      !big &&
      !centered &&
      !line.bold &&
      line.top > page.height * 0.105
    ) {
      return null;
    }
    if (!/[A-Za-z\u0600-\u06FF]/.test(name)) return null;

    var score = 0;
    if (canonical) score += 3;
    if (sectionLike) score += 2;
    if (big) score += 1;
    if (line.bold) score += 1;
    if (line.top <= page.height * 0.2) score += 0.5;

    var source = inHeaderZone ? "header" : (big || line.bold ? "heading" : centered ? "center" : "header");
    if (mode === "center" && centered) source = "center";
    else if (mode === "header" && inHeaderZone) source = "header";

    return {
      name: name,
      norm: norm,
      source: source,
      inHeaderZone: !!inHeaderZone,
      autoSource: canonical ? "canonical" : sectionLike ? "chapter" : "heading",
      score: score,
      lineTop: line.top,
      hasAnchor: big && centered,
      visual: !!(big || line.bold || centered)
    };
  }

  function autoIsGenericChapter(name) {
    var core = autoFrontKey(name);
    return (
      /^(chapter|section|part|unit|book)\s+([ivxlcdm]+|\d+)\s*[:\-–]?\s*$/i.test(core) ||
      /^(الفصل|الباب|القسم|المبحث)\s+[^\s]+\s*[:\-–]?\s*$/.test(core)
    );
  }

  /* أول سطر عنوان فعلي أسفل عنوان فصل عام مثل «Chapter I» */
  function autoHeadingAfter(page, top, docBase) {
    var best = null;
    var bestGap = Infinity;

    (page.lines || []).forEach(function (line) {
      var gap = line.top - top;
      if (gap <= 1 || gap > 150) return;
      if (!mergeLineRegion(line, page)) return;

      var name = autoReadableDisplay(line);
      if (!name) return;
      if (MERGE_AUTO_SKIP_RE.test(name)) return;
      var norm = mergeNormalize(name);
      if (norm.length < 2 || norm.length > 80) return;

      var words = name.split(/\s+/).filter(Boolean);
      if (!words.length) return;
      if (words.length === 1 && norm.length > 24) return;
      if (line.width > page.width * 0.82) return;

      var headingBase = Math.max(page.median || 0, docBase || 0) || 10;
      var big = line.h >= headingBase * 1.16;
      var centered =
        line.center >= page.width * 0.3 &&
        line.center <= page.width * 0.7 &&
        line.width <= page.width * 0.62;
      if (!big && !line.bold && !centered) return;

      if (gap < bestGap) {
        bestGap = gap;
        best = { line: line, name: name };
      }
    });

    return best;
  }

  /* صفحة غلاف عربية/إنجليزية: جامعة + درجة علمية = ليست فاصلًا */
  function autoLooksLikeCoverPage(page) {
    var text = (page.lines || [])
      .map(function (line) { return autoReadableDisplay(line); })
      .join(" ");
    if (!text) return false;
    var place = /(جامعة|كلية|معهد|university|faculty|college|institute)/i.test(text);
    var kind = /(بحث|رسالة|أطروحة|مقدم|إشراف|درجة|بكالوريوس|ماجستير|دكتوراه|thesis|dissertation|submitted|supervisor|degree|bachelor|master|doctor)/i.test(text);
    return place && kind && (page.lines || []).length <= 40;
  }

  /* ------------------- مصدر «أول فهرس في الرسالة» ------------------- */
  var MERGE_TOC_HEAD_RE = /\b(table of contents?|contents?)\b/i;
  var MERGE_TOC_HEAD_AR_RE = /(فهرس\s+المحتويات|قائمة\s+المحتويات|جدول\s+المحتويات|فهرس|المحتويات)/;
  var MERGE_TOC_LIST_RE = /\b(list of (tables?|figures?|illustrations?|abbreviations?|symbols?))\b/i;
  var MERGE_TOC_LIST_AR_RE = /^(قائمة|قائمه)\s+(الجداول|الاشكال|الأشكال|المختصرات|الرموز|الاختصارات)/;
  var MERGE_TOC_ENTRY_START_RE = /^(chapter|section|part|unit|book|appendix|appendices|introduction|aim|objective|review|literature|patients?|materials?|methods?|subjects?|study|results?|discussion|summary|conclusion|recommendations?|references?|bibliography|abstract|arabic\s+summary|acknowledg(?:e)?ments?|dedication|preface|foreword|list\s+of|table\s+of\s+contents|contents?|الفصل|الباب|القسم|المبحث|الملحق|الملاحق|المقدمة|مقدمة|أهداف|اهداف|الهدف|هدف|الإطار|الاطار|الدراسات|منهجية|منهج|المواد|الطرق|طرق|النتائج|نتائج|المناقشة|مناقشة|الخلاصة|خلاصة|الملخص|ملخص|التوصيات|توصيات|المراجع|مراجع|شكر|قائمة|فهرس|المحتويات|التمهيد|تمهيد)(?=\s|$|[:：.\-–—])/i;
  var MERGE_TOC_STOP_EN = {
    of: 1, the: 1, and: 1, or: 1, for: 1, in: 1, on: 1, to: 1, a: 1, an: 1,
    with: 1, by: 1, at: 1, from: 1
  };
  var MERGE_TOC_STOP_AR = {
    "في": 1, "من": 1, "على": 1, "عن": 1, "الي": 1, "و": 1, "او": 1, "ثم": 1, "مع": 1
  };
  var MERGE_TOC_ALIASES = [
    ["arabicsummary", "summaryinarabic", "arabicabstract", "الملخصالعربي", "ملخصعربي", "الملخصباللغهالعربيه"]
  ];

  function mergeTocCleanRaw(raw) {
    return mergeNfkc(raw)
      .replace(/\s+/g, " ")
      .trim()
      .replace(/^[\s•·▪◦*\-–—●○■□◾◽❖✦✧➢➤▶►▸▹♦◊✓✔❑❒]+/, "");
  }

  function mergeTocDisplay(line) {
    var sources =
      line && line.displayVariants && line.displayVariants.length
        ? line.displayVariants
        : [line && line.display];
    var best = "";
    var bestScore = -Infinity;
    sources.forEach(function (raw) {
      var text = mergeTocCleanRaw(raw);
      if (!text) return;
      var score = hasArabic(text) ? autoTextScore(text) : 0.5;
      if (score > bestScore) {
        bestScore = score;
        best = text;
      }
    });
    return best;
  }

  function mergeTocContentNorm(text) {
    var tokens = mergeNfkc(text).split(/\s+/).filter(Boolean);
    var out = [];
    tokens.forEach(function (token) {
      var key = mergeNormalize(token);
      if (!key) return;
      if (MERGE_TOC_STOP_EN[key] || MERGE_TOC_STOP_AR[token] || MERGE_TOC_STOP_AR[key]) return;
      out.push(key);
    });
    return out.join("");
  }

  function mergeTocHeadText(page, ratio) {
    return (page.lines || [])
      .filter(function (line) {
        return line.top <= page.height * (ratio || 0.3);
      })
      .sort(function (a, b) { return (a.top - b.top) || (a.left - b.left); })
      .map(function (line) { return mergeTocDisplay(line); })
      .filter(Boolean)
      .join(" ");
  }

  /* عنوان صفحة الفهرس: Contents / Table of Contents / List of Contents / فهرس المحتويات */
  function mergeTocHeadIsContents(key) {
    if (!key) return false;
    var head = String(key).slice(0, 160);
    /* صفحات «قائمة الجداول/الأشكال/المختصرات» ليست فهرس المحتويات */
    if (
      /^(?:(?:list|table)\s+of\s+(?:tables?|figures?|illustrations?|abbreviations?|symbols?|appendices|plates?|charts?|diagrams?)\b|(?:فهرس|قا[ئي]م[هة]|جدول)\s+(?:ال)?(?:اشكال|جداول|صور|رسوم|مختصرات|رموز|اختصارات|ملاحق|مرفقات|بيانات|ايات|احاديث|اشعار|اعلام|قوافى|قوافي|مصادر|مراجع)(?=\s|$))/.test(head)
    ) {
      return false;
    }
    return /(?:table\s+of\s+contents?|list\s+of\s+contents?|\bcontents?\b|(?:^|\s)(?:ال)?فهرس(?:\s|$)|المحتويات|قا[ئي]م[هة]\s+(?:ال)?محتويات|جدول\s+(?:ال)?محتويات)/.test(head);
  }

  function mergeTocPageIsListPage(page) {
    var key = autoFrontKey(mergeTocHeadText(page, 0.2));
    if (mergeTocHeadIsContents(key)) return false;
    return (
      MERGE_TOC_LIST_RE.test(key) ||
      MERGE_TOC_LIST_AR_RE.test(key) ||
      /^list of\b/.test(key) ||
      /^قا[ئي]م[هة]|^قائمه|^قائمة/.test(key) ||
      /^(?:فهرس|جدول)\s+(?:ال)?(?:اشكال|جداول|صور|رسوم|مختصرات|رموز|اختصارات)/.test(key)
    );
  }

  function mergeTocPageHasHeading(page) {
    if (mergeTocPageIsListPage(page)) return false;
    var key = autoFrontKey(mergeTocHeadText(page, 0.2));
    return mergeTocHeadIsContents(key);
  }

  function mergeTocIsNoise(line, page) {
    var text = mergeTocDisplay(line);
    if (!text) return true;
    var key = autoFrontKey(text);
    if (!key) return true;
    if (MERGE_TOC_HEAD_RE.test(text) || MERGE_TOC_HEAD_RE.test(key)) return true;
    if (MERGE_TOC_HEAD_AR_RE.test(key)) return true;
    if (/^(page|p\.?|الصفحة|صفحه|رقم الصفحة)\s*\d*$/i.test(text)) return true;
    if (/^[\d\u0660-\u0669\u06F0-\u06F9\s.,:;\-–—/()]+$/.test(text)) return true;
    if (line.top > page.height * 0.94) return true;
    return false;
  }

  function mergeTocPageContinues(page) {
    if (mergeTocPageIsListPage(page)) return false;
    if (mergeTocPageHasHeading(page)) return true;
    var topLines = (page.lines || []).filter(function (line) {
      return line.top <= page.height * 0.2;
    });
    for (var i = 0; i < topLines.length; i += 1) {
      var name = autoReadableDisplay(topLines[i]);
      if (name && autoIsFrontMatter(name)) return false;
    }
    var lines = (page.lines || []).filter(function (line) {
      if (line.top <= page.height * 0.03 || line.top > page.height * 0.94) return false;
      return !mergeTocIsNoise(line, page);
    });
    if (lines.length < 5) return false;
    var prose = 0;
    lines.forEach(function (line) {
      var text = mergeTocDisplay(line);
      var words = text.split(/\s+/).filter(Boolean).length;
      if (words > 18 && !lineLooksLikeTocEntry(line)) prose += 1;
    });
    return prose <= 1;
  }

  function mergeTocFindStart(pages) {
    var total = pages ? pages.length : 0;
    if (!total) return -1;
    /* الفهرس الرئيسي يكون عادة في أول 35% من الرسالة؛ نتجاهل ما بعدها حتى لا تُلتقط
       صفحات عادية (شعر/حواشي/جداول) فيها سطور تنتهي بأرقام كأنها فهرس */
    var earlyLimit = Math.min(total, Math.max(15, Math.ceil(total * 0.35)));
    var i;
    for (i = 0; i < earlyLimit; i += 1) {
      if (mergeTocPageHasHeading(pages[i])) return i;
    }
    for (var j = 0; j < earlyLimit; j += 1) {
      var page = pages[j];
      if (mergeTocPageIsListPage(page)) continue;
      var count = 0;
      (page.lines || []).forEach(function (line) {
        if (line.top <= page.height * 0.03 || line.top > page.height * 0.96) return;
        if (mergeTocIsNoise(line, page)) return;
        if (!lineLooksLikeTocEntry(line)) return;
        if (mergeNormalize(mergeTocDisplay(line)).length >= 3) count += 1;
      });
      if (count >= 5) return j;
    }
    /* فهرس الموضوعات في نهاية الرسالة (شائع في الرسائل العربية) */
    for (i = earlyLimit; i < total; i += 1) {
      if (mergeTocPageHasHeading(pages[i])) return i;
    }
    return -1;
  }

  function mergeTocToLatinDigits(text) {
    return String(text || "")
      .replace(/[\u0660-\u0669]/g, function (digit) {
        return String(digit.charCodeAt(0) - 0x0660);
      })
      .replace(/[\u06F0-\u06F9]/g, function (digit) {
        return String(digit.charCodeAt(0) - 0x06F0);
      });
  }

  var MERGE_TOC_DIGIT_CLASS = "[\\d\\u0660-\\u0669\\u06F0-\\u06F9]";

  function mergeTocParseEntryText(raw) {
    var text = mergeNfkc(raw).replace(/\s+/g, " ").trim();
    if (!text) return null;
    var printed = null;
    var D = MERGE_TOC_DIGIT_CLASS;
    var digitRange = "(" + D + "{1,4}(?:\\s*[-–—]\\s*" + D + "{1,4})?)";
    var firstNumber = function (value) {
      var found = String(value || "").match(new RegExp(D + "{1,4}"));
      return found ? parseInt(mergeTocToLatinDigits(found[0]), 10) : null;
    };
    var lastNumber = function (value) {
      var found = String(value || "").match(new RegExp(D + "{1,4}", "g"));
      return found && found.length
        ? parseInt(mergeTocToLatinDigits(found[found.length - 1]), 10)
        : null;
    };
    var isMarkerOnly = function (value) {
      return /^(chapter|ch\.?|part|section|sec\.?|unit|book|volume|vol\.?|lesson|appendix|الفصل|الباب|القسم|المبحث|الوحدة|الجزء|الكتاب|الملحق)\s+([ivxlcdm]+|\d+|[\u0621-\u064A]+)\s*[:：\-–—]?$/i.test(value);
    };
    var match = new RegExp(
      "^(.*?)\\s*(?:\\.{3,}|…{2,}|·{2,}|_{3,})\\s*" + digitRange + "\\s*$"
    ).exec(text);
    if (match) {
      text = match[1].trim();
      printed = firstNumber(match[2]);
    } else {
      /* نطاق أو رقم صفحة في نهاية السطر: «29 - 37» أو «1-6» أو «التمهيد 1- 27» أو «... 27» */
      match = new RegExp(
        "^(.*\\S)\\s+(" + D + "{1,4})(\\s*)([-–—])(\\s*)(" + D + "{1,4})\\s*$"
      ).exec(text);
      if (match) {
        var head = match[1].trim();
        if (!isMarkerOnly(head)) {
          text = head;
          /* «1- 27» = رقم قسم ملتصق بالشرطة ثم رقم الصفحة؛ غير ذلك بداية النطاق */
          printed =
            !match[3] && /\s/.test(match[5])
              ? firstNumber(match[6])
              : firstNumber(match[2]);
        }
      } else {
        match = new RegExp("^(.*\\S)\\s+" + digitRange + "\\s*$").exec(text);
        if (match) {
          var singleHead = match[1].trim();
          if (!isMarkerOnly(singleHead)) {
            text = singleHead;
            printed = firstNumber(match[2]);
          }
        }
      }
    }
    /* في السطور العربية المستخرجة بترتيب RTL قد يتقدم رقم الصفحة (أو نطاقها) على العنوان */
    if (printed == null && hasArabic(text)) {
      var leadMatch = new RegExp(
        "^(" + D + "{1,4}(?:\\s*[-–—]\\s*" + D + "{1,4})?)\\s+(\\S.*)$"
      ).exec(text);
      if (
        leadMatch &&
        hasArabic(leadMatch[2]) &&
        !new RegExp("^" + D).test(leadMatch[2])
      ) {
        text = leadMatch[2].trim();
        /* الرقم الملاصق للعنوان هو بداية النطاق */
        printed = lastNumber(leadMatch[1]);
      }
    }
    text = text.replace(/\s*[.。]\s*$/, "").replace(/\s+([:：,;،؛])/g, "$1").replace(/\s+/g, " ").trim();
    if (!text) return null;
    return { name: text, printed: printed };
  }

  function mergeTocLineContinues(prev, line, text, page, avgH, isRtl) {
    var gap = line.top - prev.lastTop;
    if (gap < -2 || gap > Math.max(avgH * 2.05, 29)) return false;
    var prevText = prev.text;
    /* رقم صفحة منفصل في عمود الهامش ليس تكملة لعنوان السطر السابق */
    if (
      /^[\d\u0660-\u0669\u06F0-\u06F9]{1,4}(?:\s*[-–—]\s*[\d\u0660-\u0669\u06F0-\u06F9]{1,4})?$/.test(text)
    ) {
      return false;
    }
    if (/(\.{3,}|…{2,}|·{2,}|_{3,})\s*[\d\u0660-\u0669\u06F0-\u06F9]{1,4}\s*$/.test(prevText)) return false;
    /* عنوان انتهى برقم صفحته لا تُلحق به عناوين الصف التالي */
    if (
      /(?:^|\s)[\d\u0660-\u0669\u06F0-\u06F9]{1,4}(?:\s*[-–—]\s*[\d\u0660-\u0669\u06F0-\u06F9]{1,4})?\s*$/.test(prevText)
    ) {
      return false;
    }
    if (/[.!?؟]\s*$/.test(prevText)) return false;
    if (MERGE_TOC_ENTRY_START_RE.test(text)) return false;
    if (/^\d+(?:\.\d+)*[.)\-:]?\s+/.test(text)) return false;
    if (/^(?:[IVXLCDM]+|[ivxlcdm]+)[.)]\s+/.test(text)) return false;

    var prevLong =
      (prev.firstLine && prev.firstLine.width >= page.width * 0.36) ||
      (prev.firstLine && prev.firstLine.right >= page.width * 0.62);
    var genericPrefix = /^(chapter|part|section|unit|book|appendix|الفصل|الباب|القسم|المبحث|الملحق)\s+([ivxlcdm]+|\d+|[\u0621-\u064A]+)\s*[:：\-–—]?\s*$/i.test(prevText);
    var indent;
    if (isRtl) {
      if (line.right > prev.firstRight + 4) return false;
      indent = prev.firstRight - line.right;
    } else {
      if (line.left < prev.firstLeft - 4) return false;
      indent = line.left - prev.firstLeft;
    }
    if (indent > 14 && !prevLong) return false;
    if (indent > 4 && !prevLong && !genericPrefix) return false;
    if (gap > avgH * 1.55 && !prevLong && !genericPrefix) return false;
    return true;
  }

  function mergeTocPageEntries(page, pageIndex, rawCollector) {
    var raw = (page.lines || []).filter(function (line) {
      if (line.top <= page.height * 0.03 || line.top > page.height * 0.94) return false;
      return !mergeTocIsNoise(line, page);
    });
    if (!raw.length) return [];
    raw.sort(function (a, b) { return (a.top - b.top) || (a.left - b.left); });

    /* إزالة التكرار الناتج عن دمج أعمدة نفس الصف (عنوان + رقم صفحة) */
    var lines = [];
    raw.forEach(function (line) {
      var text = mergeTocDisplay(line);
      if (!text) return;
      var key = mergeNormalize(text);
      if (!key) return;
      var duplicate = false;
      for (var i = lines.length - 1; i >= 0; i -= 1) {
        var prev = lines[i];
        if (Math.abs(prev.top - line.top) > 2.5) continue;
        var prevText = mergeTocDisplay(prev);
        var prevKey = mergeNormalize(prevText);
        if (!prevKey) continue;
        if (prevKey === key) {
          duplicate = true;
          break;
        }
        if (key.indexOf(prevKey) >= 0) {
          var rest = mergeTocToLatinDigits(text.replace(prevText, "").trim());
          if (/^\d{1,4}(?:\s*[-–—]\s*\d{1,4})?$/.test(rest)) {
            lines[i] = line;
            duplicate = true;
            break;
          }
        }
        if (prevKey.indexOf(key) >= 0) {
          /* عمود عنوان مستقل بلا أرقام بجوار سطر عريض يحوي رقماً = نبقيه لدمج الصف */
          if (/\d/.test(prevText) && !/\d/.test(text)) continue;
          duplicate = true;
          break;
        }
      }
      if (!duplicate) lines.push(line);
    });
    if (!lines.length) return [];

    var totalH = 0;
    var rtlCount = 0;
    lines.forEach(function (line) {
      totalH += line.h || 10;
      if (hasArabic(mergeTocDisplay(line))) rtlCount += 1;
    });
    var avgH = totalH / lines.length || 10;
    var isRtl = rtlCount * 2 > lines.length;

    var groups = [];
    lines.forEach(function (line) {
      var text = mergeTocDisplay(line);
      var prev = groups[groups.length - 1];
      if (prev && mergeTocLineContinues(prev, line, text, page, avgH, isRtl)) {
        var joiner = /[\-‐‑]\s*$/.test(prev.text) ? "" : " ";
        prev.text = prev.text.replace(/[\-‐‑]\s*$/, "") + joiner + text;
        prev.lastTop = line.top;
        prev.lastLine = line;
        prev.lines.push(line);
      } else {
        groups.push({
          text: text,
          firstLine: line,
          lastLine: line,
          firstTop: line.top,
          lastTop: line.top,
          h: line.h || avgH,
          firstLeft: line.left,
          firstRight: line.right,
          lines: [line]
        });
      }
    });

    var parsed = [];
    groups.forEach(function (group) {
      var info = mergeTocParseEntryText(group.text);
      if (!info || !info.name) return;
      var norm = mergeNormalize(info.name);
      if (!norm || norm.length < 2 || norm.length > 120) return;
      if (autoIsFrontMatter(info.name)) return;
      if (MERGE_AUTO_SKIP_RE.test(info.name)) return;
      if (!/[A-Za-z\u0600-\u06FF]/.test(info.name)) return;
      parsed.push({
        name: info.name,
        norm: norm,
        contentNorm: mergeTocContentNorm(info.name),
        printed: info.printed,
        pageIndex: pageIndex,
        left: group.firstLeft,
        right: group.firstRight,
        top: group.firstTop,
        h: group.h
      });
    });

    /* توحيد أعمدة صف الفهرس: عمود عنوان مستقل + عمود نطاق/رقم صفحة */
    if (parsed.length > 1) {
      var parsedSorted = parsed.slice().sort(function (a, b) {
        return (a.top - b.top) || (a.left - b.left);
      });
      var rows = [];
      parsedSorted.forEach(function (item) {
        var last = rows[rows.length - 1];
        if (last && Math.abs(item.top - last.top) <= 3.5) last.items.push(item);
        else rows.push({ top: item.top, items: [item] });
      });
      var mergedParsed = [];
      rows.forEach(function (row) {
        if (row.items.length === 1) {
          mergedParsed.push(row.items[0]);
          return;
        }
        var printed = null;
        var widest = null;
        row.items.forEach(function (item) {
          if (item.printed != null && printed == null) printed = item.printed;
          if (!widest || item.norm.length > widest.norm.length) widest = item;
        });
        /* عمود العنوان فقط: بلا رقم صفحة، ومحتوى في السطر العريض */
        var titlePick = null;
        row.items.forEach(function (item) {
          if (item.printed != null || item.norm.length < 3) return;
          if (!titlePick) {
            titlePick = item;
            return;
          }
          var contained =
            widest && widest !== item && widest.norm.indexOf(item.norm) >= 0;
          var prevContained =
            widest && widest !== titlePick && widest.norm.indexOf(titlePick.norm) >= 0;
          if (contained && !prevContained) {
            titlePick = item;
          } else if (contained === prevContained) {
            var si = autoTextScore(item.name);
            var sp = autoTextScore(titlePick.name);
            if (
              si > sp + 0.001 ||
              (Math.abs(si - sp) <= 0.001 && item.norm.length > titlePick.norm.length)
            ) {
              titlePick = item;
            }
          }
        });
        if (titlePick) {
          mergedParsed.push({
            name: titlePick.name,
            norm: titlePick.norm,
            contentNorm: titlePick.contentNorm,
            printed: printed,
            pageIndex: titlePick.pageIndex,
            left: titlePick.left,
            right: titlePick.right,
            top: titlePick.top,
            h: titlePick.h
          });
          return;
        }
        mergedParsed.push({
          name: widest.name,
          norm: widest.norm,
          contentNorm: widest.contentNorm,
          printed: printed != null ? printed : widest.printed,
          pageIndex: widest.pageIndex,
          left: widest.left,
          right: widest.right,
          top: widest.top,
          h: widest.h
        });
      });
      parsed = mergedParsed;
    }

    if (rawCollector) {
      parsed.forEach(function (entry) { rawCollector.push(entry); });
    }

    /* عناوين المستوى الرئيسي فقط: الأقل إزاحة عن حافة الفهرس
       مع الإبقاء على الملاحق الفرعية (Appendix I / الملحق الأول) وأول عنصر يلي Appendices مباشرة */
    if (parsed.length <= 1) return parsed;
    var baseLeft = Math.min.apply(null, parsed.map(function (entry) { return entry.left; }));
    /* حد يمين الفهرس يُحسب من عمود العناوين الرئيسي فقط حتى لا ترفعه سطور
       الترويسة أو الأعمدة الجانبية وتُستبعد العناوين العربية المحاذية لليمين */
    var mainCol;
    if (isRtl) {
      mainCol = parsed;
    } else {
      var seedLimit = Math.max(18, (parsed[0].h || 12) * 1.4);
      mainCol = parsed.filter(function (entry) {
        return entry.left - baseLeft <= seedLimit || hasArabic(entry.name);
      });
    }
    var baseRight = Math.max.apply(null, mainCol.map(function (entry) { return entry.right; }));
    var afterAppendices = false;
    return parsed.filter(function (entry) {
      if (isAppendicesGroupHeading(entry.name)) {
        afterAppendices = true;
        return true;
      }
      var entryRtl = isRtl || hasArabic(entry.name);
      var indent = entryRtl ? baseRight - entry.right : entry.left - baseLeft;
      var topLevel = indent <= Math.max(18, entry.h * 1.4);
      if (topLevel) {
        afterAppendices = false;
        return true;
      }
      if (isSpecificAppendixHeading(entry.name)) {
        return true;
      }
      if (afterAppendices && !isMajorUnrelatedSection(entry.name)) {
        afterAppendices = false;
        entry.afterAppendices = true;
        return true;
      }
      return false;
    });
  }

  /* سطور الترويسة المتكررة (عنوان الرسالة أعلى كل صفحة) ليست عناوين أقسام.
     قد يتغير اقتطاع السطر بين صفحة وأخرى، لذلك نعدّ البادئات الطويلة لا السطر كاملًا */
  function mergeTocHeaderKeys(pages) {
    var counts = {};
    var keys = {};
    var total = pages ? pages.length : 0;
    if (total < 4) return keys;
    var prefixLens = [16, 20, 24, 30, 40, 56];
    pages.forEach(function (page) {
      var seen = {};
      (page.lines || []).forEach(function (line) {
        if (line.top > page.height * 0.17) return;
        if (line.h >= page.median * 1.3) return;
        var rawHeaderText = mergeTocDisplay(line);
        var norm = mergeNormalize(rawHeaderText);
        if (norm.length < 8) return;
        /* لا نعتبر أسماء الأقسام القياسية (مثل Review of literature) ترويسة ضوضاء متكررة */
        var canonList = hasArabic(rawHeaderText) ? MERGE_CANONICAL_AR : MERGE_CANONICAL_EN;
        var canonHit = bestCanonicalMatch(rawHeaderText, canonList);
        if (canonHit && canonHit.score >= 0.86) return;
        if (MERGE_AUTO_SECTION_RE.test(rawHeaderText) || MERGE_AUTO_SECTION_AR.test(rawHeaderText)) return;
        prefixLens.forEach(function (len) {
          if (norm.length < len) return;
          var prefix = norm.slice(0, len);
          if (seen[prefix]) return;
          seen[prefix] = 1;
          counts[prefix] = (counts[prefix] || 0) + 1;
        });
      });
    });
    var limit = Math.max(4, Math.ceil(total * 0.25));
    Object.keys(counts).forEach(function (key) {
      if (counts[key] >= limit) keys[key] = 1;
    });
    return keys;
  }

  function mergeTocIsHeaderLine(norm, headerKeys) {
    if (!norm || !headerKeys) return false;
    var prefixLens = [16, 20, 24, 30, 40, 56];
    for (var i = 0; i < prefixLens.length; i += 1) {
      var len = prefixLens[i];
      if (norm.length >= len && headerKeys[norm.slice(0, len)]) return true;
    }
    return false;
  }

  function mergeTocIsTableCaption(text) {
    return /^(?:contin\w*\s+table|continued\s+(?:table|figure)|table|figure|fig\.?|chart|diagram|graph|plate|جدول|شكل|رسم|مخطط|صورة|لوحة|تابع\s+(?:جدول|شكل))(?=\s|$|[(\d\u0660-\u0669.:\-–—])/i.test(String(text || ""));
  }

  function mergeTocBuildHeading(page, headerKeys) {
    var picked = [];
    var lines = (page.lines || []).filter(function (line) {
      return line.top <= page.height * 0.36;
    });
    lines.sort(function (a, b) { return (a.top - b.top) || (a.left - b.left); });
    for (var li = 0; li < lines.length; li += 1) {
      var line = lines[li];
      var region = mergeLineRegion(line, page);
      if (!region) continue;
      var text = mergeTocDisplay(line);
      if (!text) continue;
      var norm = mergeNormalize(text);
      if (mergeTocIsHeaderLine(norm, headerKeys)) continue;
      /* جدول/شكل في أعلى الصفحة: ما يليه خلايا جدول وليست عناوين أقسام */
      if (mergeTocIsTableCaption(text)) break;
      picked.push({ line: line, text: text, region: region });
    }
    if (!picked.length) return null;

    var unique = [];
    picked.forEach(function (item) {
      var key = mergeNormalize(item.text);
      if (!key) return;
      var last = unique[unique.length - 1];
      if (last && last.key === key && Math.abs(last.item.line.top - item.line.top) <= 2.5) return;
      unique.push({ item: item, key: key });
    });
    if (!unique.length) return null;

    var joined = unique.map(function (entry) { return entry.item.text; }).join(" ");
    var region = "header";
    unique.forEach(function (entry) {
      if (entry.item.region === "heading") region = "heading";
    });
    if (region !== "heading") {
      unique.forEach(function (entry) {
        if (entry.item.region === "center") region = "center";
      });
    }
    return {
      norm: mergeNormalize(joined),
      contentNorm: mergeTocContentNorm(joined),
      text: joined,
      lines: unique.map(function (entry) {
        return {
          text: entry.item.text,
          norm: entry.key,
          contentNorm: mergeTocContentNorm(entry.item.text),
          h: entry.item.line.h || 0,
          bold: !!entry.item.line.bold,
          region: entry.item.region || ""
        };
      }),
      region: region,
      lineTop: picked[0].line.top,
      median: page.median || 12
    };
  }

  function mergeTocRomanValue(token) {
    var t = String(token || "").toLowerCase();
    if (!/^[ivx]{1,5}$/.test(t)) return 0;
    var map = { i: 1, v: 5, x: 10 };
    var total = 0;
    for (var i = 0; i < t.length; i += 1) {
      var cur = map[t.charAt(i)] || 0;
      var next = map[t.charAt(i + 1)] || 0;
      total += cur < next ? -cur : cur;
    }
    return total;
  }

  /* «Appendix (I) ...» ← «Appendix (1) ...» لمطابقة الملاحق المرقّمة بالأرقام */
  function mergeTocRomanToDigitsName(name) {
    return String(name || "").replace(
      /\b(appendi(?:x|ces)|appndx)(\s*\(?\s*)([ivx]{1,5})(\s*\)?)(?=\s|$|[:：.\-–—])/gi,
      function (found, word, pre, roman, post) {
        var n = mergeTocRomanValue(roman);
        return n ? word + " " + n : found;
      }
    );
  }

  /* رقم الملحق من نص العنوان: Appendix (I) / Appendix 1 / الملحق (1) */
  function mergeTocAppendixMarker(text) {
    var raw = String(text || "");
    var m = /\b(appendi(?:x|ces)|appndx)\s*(?:no\.?\s*)?[\(\[]?\s*([0-9]{1,2}|[ivx]{1,5})(?![a-z])/i.exec(raw);
    var num = 0;
    if (m) {
      num = /^[0-9]/.test(m[2])
        ? parseInt(m[2], 10)
        : mergeTocRomanValue(m[2]);
    } else {
      m = /(الملاحق|الملحق|ملحق)\s*[\(\[]?\s*([0-9\u0660-\u0669\u06F0-\u06F9]{1,2}|[\u0621-\u064A]{1,3})/.exec(raw);
      if (m) {
        var tok = m[2];
        if (/^[0-9\u0660-\u0669\u06F0-\u06F9]/.test(tok)) {
          num = parseInt(mergeTocToLatinDigits(tok), 10);
        } else {
          var abjad = {
            "أ": 1, "ا": 1, "ب": 2, "ج": 3, "د": 4, "ه": 5, "ة": 5,
            "و": 6, "ز": 7, "ح": 8, "ط": 9, "ي": 10, "ى": 10
          };
          num = abjad[tok.charAt(0)] || 0;
        }
      }
    }
    return num > 0 ? num : 0;
  }

  function mergeTocAppendixScore(entry, info) {
    var marker = mergeTocAppendixMarker(entry.name);
    if (!marker) return 0;
    var samePage = false;
    (info.lines || []).forEach(function (line) {
      if (mergeTocAppendixMarker(line.text) === marker) samePage = true;
    });
    if (!samePage) return 0;
    var skip = /^(appendix|appendices|appndx|arabic|english|الملحق|الملاحق|ملحق|العربي|الانجليزي|عربي|انجليزي)$/;
    var body = String(entry.name || "")
      .split(/[^A-Za-z\u0621-\u064A]+/)
      .map(function (t) { return mergeNormalize(t); })
      .filter(function (t) {
        return t.length >= 3 && !MERGE_TOC_STOP_EN[t] && !MERGE_TOC_STOP_AR[t] && !skip.test(t);
      });
    if (!body.length) return 0.93;
    var hay = info.norm || "";
    var hits = body.filter(function (t) { return hay.indexOf(t) >= 0; }).length;
    if (!hits) return 0;
    return 0.9 + Math.min(0.04, (hits / body.length) * 0.04);
  }

  function mergeTocEntryVariants(entry) {
    var full = [];
    var content = [];
    function add(list, value) {
      if (value && list.indexOf(value) < 0) list.push(value);
    }
    add(full, entry.norm);
    add(content, entry.contentNorm);
    var romanName = mergeTocRomanToDigitsName(entry.name);
    if (romanName && romanName !== entry.name) {
      add(full, mergeNormalize(romanName));
      add(content, mergeTocContentNorm(romanName));
    }
    MERGE_TOC_ALIASES.forEach(function (group) {
      if (
        group.indexOf(entry.norm) >= 0 ||
        (entry.contentNorm && group.indexOf(entry.contentNorm) >= 0)
      ) {
        group.forEach(function (alias) {
          add(full, alias);
          add(content, alias);
        });
      }
    });
    return { full: full, content: content };
  }

  /* بقايا اسم عنوان بعد اقتطاع اسم الفهرس: ترقيم/ألقاب فصل فقط = نفس العنوان */
  function mergeTocGenericResidual(residual) {
    if (!residual) return true;
    var compact = String(residual)
      .replace(/[\d\u0660-\u0669\u06F0-\u06F9]+/g, "")
      .replace(/[\s\-–—_.:()]+/g, "");
    if (!compact) return true;
    return /^(?:(?:chapter|section|sec|part|unit|book|appendix|appendices|appndx|paper|lesson|باب|الباب|فصل|الفصل|قسم|القسم|مبحث|المبحث|ملحق|الملحق|الملاحق|وحدة|الوحدة|جزء|الجزء|الاول|الثاني|الثالث|الرابع|الخامس|السادس|السابع|الثامن|التاسع|العاشر|اولا|أولا|ثانيا|ثالثا|رابعا|خامسا|سادسا|سابعا|ثامنا|تاسعا|عاشرا|[ivxlcdm]+))+$/.test(compact) ||
      /^[ivxlcdm]+$/.test(compact);
  }

  function mergeTocNameScore(name, hay) {
    if (!name || !hay) return 0;
    if (hay === name) return 1;
    if (name.length < 5) return 0;
    var at = hay.indexOf(name);
    if (at >= 0) {
      var residual = hay.slice(0, at) + hay.slice(at + name.length);
      if (mergeTocGenericResidual(residual)) {
        return 0.9 + 0.08 * Math.min(1, name.length / Math.max(hay.length, name.length));
      }
      /* الاسم مجرد جزء من عنوان أطول مختلف (مثل «Creativity» داخل «Levels of creativity») */
      return 0.7;
    }
    if (hay.length >= name.length) {
      var sim = substringSimilarity(name, hay);
      if (sim >= 0.84) {
        /* تشابه تقريبي مع سطر أطول بكثير = عنوان مختلف يشبه الاسم جزئيًا */
        var ratio = hay.length / name.length;
        var extra = ratio > 1.35 ? Math.min(0.22, 0.08 + (ratio - 1.35) * 0.4) : 0;
        return Math.max(0, sim - 0.03 - extra);
      }
    }
    return 0;
  }

  /* سطر نثر عادي (ليس أكبر من المتن ولا عريضًا) وطويل جدًا مقارنة بالعنوان:
     ذكر عابر للعنوان داخل الفقرة وليس عنوانًا فعليًا */
  function mergeTocProsePenalty(line, name, info) {
    if (!line) return 1;
    var median = (info && info.median) || 12;
    if (line.bold || (line.h && line.h >= median * 1.12)) return 1;
    var nameLen = String(name || "").length;
    var lineLen = String(line.norm || "").length;
    if (lineLen > nameLen * 1.7 + 22) return 0.68;
    return 1;
  }

  function mergeTocMatchPage(entry, info) {
    if (!entry || !info) return 0;
    var variants = mergeTocEntryVariants(entry);
    var lines = info.lines || [];
    var best = 0;
    lines.forEach(function (line) {
      variants.full.forEach(function (name) {
        if (line.norm === name) {
          best = Math.max(best, 1);
        } else {
          var score = mergeTocNameScore(name, line.norm);
          if (score > 0) best = Math.max(best, score * mergeTocProsePenalty(line, name, info) * 0.97);
        }
      });
      variants.content.forEach(function (name) {
        if (name && line.contentNorm === name) {
          best = Math.max(best, 0.99);
        } else {
          var contentScore = mergeTocNameScore(name, line.contentNorm);
          if (contentScore > 0) best = Math.max(best, contentScore * mergeTocProsePenalty(line, name, info) * 0.95);
        }
      });
    });

    /* عنوان موزّع على عدة أسطر متتالية: نطابق نوافذ قصيرة من السطور فقط
       (وليس كل نص أعلى الصفحة) حتى لا تُطابق عبارة العنوان داخل فقرة طويلة */
    for (var s = 0; s < lines.length; s += 1) {
      var joinedNorm = "";
      var joinedContent = "";
      for (var span = 0; span < 3 && s + span < lines.length; span += 1) {
        joinedNorm += lines[s + span].norm || "";
        joinedContent += lines[s + span].contentNorm || "";
        variants.full.forEach(function (name) {
          if (!name || joinedNorm.length > name.length * 2.2 + 24) return;
          var score = mergeTocNameScore(name, joinedNorm);
          if (score > 0) best = Math.max(best, score * 0.96);
        });
        variants.content.forEach(function (name) {
          if (!name || joinedContent.length > name.length * 2.2 + 24) return;
          var score = mergeTocNameScore(name, joinedContent);
          if (score > 0) best = Math.max(best, score * 0.94);
        });
      }
    }

    var appendixScore = mergeTocAppendixScore(entry, info);
    if (appendixScore > best) best = appendixScore;
    return best;
  }

  /* هل العنوان هو الفاصل الجماعي للملاحق (Appendices / الملاحق) الذي يتلوه فاصل ثانٍ؟ */
  function isAppendicesGroupHeading(name) {
    var clean = String(name || "")
      .replace(/^\s*(?:[\d\u0660-\u0669\u06F0-\u06F9]+|[ivxlcdm]+)\s*[.)\-–—:]+\s*/i, "")
      .replace(/[\s:：.\-–—()[\]]+$/g, "")
      .trim();
    var norm = mergeNormalize(clean);
    return norm === "appendices" || norm === "الملاحق" || norm === "ملاحق";
  }

  /* هل العنوان يمثل ملحقًا محددًا (Appendix I / Appendix A / الملحق الأول / ملحق 1)؟ */
  function isSpecificAppendixHeading(name) {
    var raw = String(name || "").trim();
    if (!raw || isAppendicesGroupHeading(raw)) return false;
    if (mergeTocAppendixMarker(raw) > 0) return true;
    if (/^(?:appendix|appndx)\s*(?:[\(\[]?\s*(?:[a-z]\b|[ivx]+\b|\d+)\s*[\)\]]?|:|\-|\u2013|\u2014)/i.test(raw)) {
      return true;
    }
    if (/^(?:ال)?ملحق\s*(?:(?:ال)?(?:اول|أول|ثاني|ثالث|رابع|خامس|سادس|سابع|ثامن|تاسع|عاشر)|[\(\[]?\s*(?:[\d\u0660-\u0669\u06F0-\u06F9]+|[أابجدهوزحطي])\s*[\)\]]?|:|\-|\u2013|\u2014)/i.test(raw)) {
      return true;
    }
    return false;
  }

  /* عناوين أقسام رئيسية أخرى لا يمكن اعتبارها عنوانًا فرعيًا لملحق بعد Appendices */
  function isMajorUnrelatedSection(name) {
    var norm = mergeNormalize(name);
    if (!norm) return true;
    return /^(?:references?|bibliography|summary|arabicsummary|summaryinarabic|arabicabstract|englishsummary|abstract|conclusion|conclusions|recommendations?|acknowledg(?:e)?ments?|المراجع|المصادر|الملخص|الملخصالعربي|ملخصعربي|الملخصباللغهالعربيه|الخاتمه|التوصيات)$/.test(norm);
  }

  /* البحث عن اسم الفاصل الثاني في منتصف أعلى الصفحة (بعد فاصل Appendices) */
  function findTopCenterSecondDividerOnPage(page, appendicesNorm, docBase, headerKeys) {
    if (!page || !page.lines || !page.lines.length) return null;
    var headingBase = Math.max(page.median || 0, docBase || 0) || 10;
    var lines = page.lines
      .filter(function (line) {
        return line.top >= page.height * 0.03 && line.top <= page.height * 0.45;
      })
      .slice()
      .sort(function (a, b) { return (a.top - b.top) || (a.left - b.left); });

    var candidates = [];
    for (var i = 0; i < lines.length; i += 1) {
      var line = lines[i];
      var text = autoReadableDisplay(line) || mergeTocDisplay(line);
      if (!text) continue;
      if (mergeTocIsNoise(line, page) || mergeTocIsTableCaption(text)) continue;
      if (MERGE_AUTO_SKIP_RE.test(text)) continue;
      if (autoIsFrontMatter(text)) continue;
      var norm = mergeNormalize(text);
      if (!norm || norm.length < 3 || norm.length > 100) continue;
      if (norm === appendicesNorm || isAppendicesGroupHeading(text)) continue;
      if (mergeTocIsHeaderLine(norm, headerKeys)) continue;
      if (isMajorUnrelatedSection(text)) continue;

      var words = text.split(/\s+/).filter(Boolean);
      if (!words.length || words.length > 18) continue;
      if (/[.!?؟]\s*$/.test(text) && words.length > 10) continue;

      var centerRatio = (line.center || 0) / Math.max(1, page.width);
      var widthRatio = (line.width || 0) / Math.max(1, page.width);
      var centered = centerRatio >= 0.24 && centerRatio <= 0.76 && widthRatio <= 0.85;
      var big = (line.h || 0) >= headingBase * 1.08;
      var explicitApp = isSpecificAppendixHeading(text);

      if (!centered && !explicitApp && !(line.bold && big && line.top <= page.height * 0.28)) {
        continue;
      }

      var score = 0;
      if (explicitApp) score += 3.5;
      if (centered) score += 2.2;
      if (line.bold) score += 1.0;
      if (big) score += 0.9;
      if (line.top >= page.height * 0.06 && line.top <= page.height * 0.34) score += 0.8;
      /* تقليل الترجيح للنصوص الطويلة جدًا التي قد تكون سطر فقرة */
      if (words.length > 12) score -= 0.7;

      candidates.push({ index: i, line: line, text: text, norm: norm, score: score, explicitApp: explicitApp });
    }

    if (!candidates.length) return null;
    candidates.sort(function (a, b) {
      if (Math.abs(b.score - a.score) > 0.35) return b.score - a.score;
      return a.line.top - b.line.top;
    });

    var best = candidates[0];
    var finalName = best.text;
    /* لو العنوان الرئيسي مجرد «Appendix (I)» ويتبعه مباشرة في منتصف الصفحة سطر عنوان الملحق ندمجهما */
    var bareAppendix = /^(?:appendix|appndx)\s*[\(\[]?\s*(?:[a-z]|[ivx]{1,5}|\d{1,2})\s*[\)\]]?\s*[:：\-–—]?\s*$/i.test(finalName) ||
      /^(?:ال)?ملحق\s*(?:(?:ال)?(?:اول|أول|ثاني|ثالث|رابع|خامس|سادس|سابع|ثامن|تاسع|عاشر)|[\(\[]?\s*(?:[\d\u0660-\u0669]+|[أابجدهوزحطي])\s*[\)\]]?)\s*[:：\-–—]?\s*$/i.test(finalName);

    var nextIdx = best.index + 1;
    if (nextIdx < lines.length) {
      var nextLine = lines[nextIdx];
      var gap = nextLine.top - best.line.top;
      if (gap > 1 && gap <= Math.max((best.line.h || 12) * 2.5, 34)) {
        var nextText = autoReadableDisplay(nextLine) || mergeTocDisplay(nextLine);
        var nextNorm = mergeNormalize(nextText);
        var nextCenter = (nextLine.center || 0) / Math.max(1, page.width);
        var nextCentered = nextCenter >= 0.24 && nextCenter <= 0.76 && (nextLine.width || 0) <= page.width * 0.85;
        var nextWords = nextText ? nextText.split(/\s+/).filter(Boolean).length : 0;
        if (
          nextText &&
          nextNorm &&
          nextNorm.length >= 3 &&
          nextNorm !== best.norm &&
          nextNorm !== appendicesNorm &&
          !isAppendicesGroupHeading(nextText) &&
          !mergeTocIsNoise(nextLine, page) &&
          !mergeTocIsTableCaption(nextText) &&
          !mergeTocIsHeaderLine(nextNorm, headerKeys) &&
          nextWords <= 14 &&
          (nextCentered || nextLine.bold) &&
          (bareAppendix || (!/[.!?؟]\s*$/.test(finalName) && Math.abs((nextLine.h || 0) - (best.line.h || 0)) <= 2.5 && nextWords <= 8))
        ) {
          var cleanHead = finalName.replace(/\s*[:：\-–—]\s*$/, "").trim();
          finalName = bareAppendix ? (cleanHead + ": " + nextText) : (finalName + " " + nextText);
        }
      }
    }

    finalName = finalName.replace(/\s+/g, " ").trim();
    var finalNorm = mergeNormalize(finalName);
    if (!finalNorm || finalNorm === appendicesNorm) return null;
    return {
      key: "app2:" + finalNorm,
      norm: finalNorm,
      name: finalName,
      source: "center",
      autoSource: "heading",
      score: Math.max(0.9, best.score),
      lineTop: best.line.top || 0,
      hasAnchor: true,
      snippet: String(best.line.display || finalName).replace(/\s+/g, " ").slice(0, 90),
      visual: true
    };
  }

  /* ضمان وجود فاصل ثانٍ مباشر بعد فاصل «Appendices / الملاحق» من الفهرس أو من منتصف أعلى الصفحة */
  function ensureAppendicesPairedDividers(list, pages, rawTocEntries) {
    if (!list || !list.length || !pages || !pages.length) return list;
    var out = list.slice();
    var docBase = null;
    var headerKeys = null;
    var getDocBase = function () {
      if (docBase == null) docBase = autoDocBaseSize(pages);
      return docBase;
    };
    var getHeaderKeys = function () {
      if (!headerKeys) headerKeys = mergeTocHeaderKeys(pages);
      return headerKeys;
    };

    /* 1) فحص عكسي: إن وُجد ملحق محدد (مثل Appendix I) ولم يسبقه فاصل Appendices،
          لكن كلمة Appendices موجودة في الفهرس قبله مباشرة أو في أعلى نفس الصفحة → ندرج Appendices قبله */
    var hasAppendicesDivider = out.some(function (e) { return isAppendicesGroupHeading(e.name); });
    if (!hasAppendicesDivider) {
      var firstSpecIdx = -1;
      for (var s = 0; s < out.length; s += 1) {
        if (isSpecificAppendixHeading(out[s].name)) {
          firstSpecIdx = s;
          break;
        }
      }
      if (firstSpecIdx >= 0) {
        var firstSpec = out[firstSpecIdx];
        var foundGroupName = "";
        if (rawTocEntries && rawTocEntries.length) {
          for (var r = 0; r < rawTocEntries.length; r += 1) {
            if (isAppendicesGroupHeading(rawTocEntries[r].name)) {
              foundGroupName = rawTocEntries[r].name;
              break;
            }
          }
        }
        if (!foundGroupName && firstSpec.page >= 1 && firstSpec.page <= pages.length) {
          var specPage = pages[firstSpec.page - 1];
          var topLines = (specPage && specPage.lines) || [];
          for (var tl = 0; tl < topLines.length; tl += 1) {
            if (topLines[tl].top > specPage.height * 0.28) continue;
            var txt = autoReadableDisplay(topLines[tl]) || mergeTocDisplay(topLines[tl]);
            if (txt && isAppendicesGroupHeading(txt)) {
              foundGroupName = txt;
              break;
            }
          }
        }
        if (foundGroupName) {
          var groupNorm = mergeNormalize(foundGroupName);
          out.splice(firstSpecIdx, 0, {
            key: "appgrp:" + groupNorm,
            norm: groupNorm,
            name: foundGroupName,
            page: firstSpec.page,
            source: "header",
            autoSource: "canonical",
            score: 0.96,
            lineTop: 0,
            hasAnchor: true,
            snippet: foundGroupName
          });
        }
      }
    }

    /* 2) فحص أمامي: كل فاصل Appendices / الملاحق يجب أن يليه فاصل ثانٍ مباشرة على نفس الصفحة
          باسم الملحق الأول من الفهرس أو من منتصف أعلى الصفحة */
    var usedNorms = {};
    out.forEach(function (e) {
      if (e && e.norm) usedNorms[e.norm] = e.page;
    });

    for (var i = 0; i < out.length; i += 1) {
      var entry = out[i];
      if (!entry || entry.page == null || !isAppendicesGroupHeading(entry.name)) continue;

      /* هل يوجد بالفعل فاصل ثانٍ مباشر على نفس الصفحة بعد Appendices؟ */
      var next = out[i + 1];
      if (next && next.page === entry.page) continue;

      var second = null;

      /* أولًا: نبحث في الفهرس عن أول عنوان يلي Appendices مباشرة */
      if (rawTocEntries && rawTocEntries.length) {
        for (var tIdx = 0; tIdx < rawTocEntries.length; tIdx += 1) {
          if (!isAppendicesGroupHeading(rawTocEntries[tIdx].name)) continue;
          var tocNext = rawTocEntries[tIdx + 1];
          if (
            tocNext &&
            tocNext.name &&
            tocNext.norm &&
            tocNext.norm !== entry.norm &&
            !isAppendicesGroupHeading(tocNext.name) &&
            !isMajorUnrelatedSection(tocNext.name) &&
            !(usedNorms[tocNext.norm] && usedNorms[tocNext.norm] !== entry.page)
          ) {
            second = {
              key: "toc-app2:" + tocNext.norm,
              norm: tocNext.norm,
              name: tocNext.name,
              page: entry.page,
              source: "center",
              autoSource: "toc",
              score: 0.94,
              lineTop: (entry.lineTop || 0) + 1,
              hasAnchor: true,
              snippet: tocNext.name
            };
          }
          break;
        }
      }

      /* ثانيًا: إن لم يُوجد في الفهرس، نقرأ العنوان الظاهر في منتصف أعلى الصفحة */
      if (!second && entry.page >= 1 && entry.page <= pages.length) {
        var topPick = findTopCenterSecondDividerOnPage(
          pages[entry.page - 1],
          entry.norm,
          getDocBase(),
          getHeaderKeys()
        );
        if (topPick && !(usedNorms[topPick.norm] && usedNorms[topPick.norm] !== entry.page)) {
          topPick.page = entry.page;
          second = topPick;
        }
      }

      if (second && !usedNorms[second.norm]) {
        out.splice(i + 1, 0, second);
        usedNorms[second.norm] = second.page;
        i += 1;
      }
    }

    return out.slice(0, MAX_AUTO_TITLES);
  }

  function detectTocDividerCandidates(pages, outRawEntries) {
    if (!pages || !pages.length) {
      var missing = [];
      missing.autoIssue = "noToc";
      return missing;
    }
    var start = mergeTocFindStart(pages);
    if (start < 0) {
      var none = [];
      none.autoIssue = "noToc";
      return none;
    }
    var tocEnd = start;
    while (tocEnd + 1 < pages.length && mergeTocPageContinues(pages[tocEnd + 1])) {
      tocEnd += 1;
    }

    var entries = [];
    var rawToc = [];
    for (var p = start; p <= tocEnd; p += 1) {
      var pageEntries = mergeTocPageEntries(pages[p], p, rawToc);
      pageEntries.forEach(function (entry) {
        entry.tocOrder = entries.length;
        entries.push(entry);
      });
    }
    if (outRawEntries) {
      rawToc.forEach(function (item) { outRawEntries.push(item); });
    }
    if (!entries.length) {
      var empty = [];
      empty.autoIssue = "tocEmpty";
      return empty;
    }

    /* عنوان واحد لكل اسم بعد التطبيع */
    var seenTitles = {};
    entries = entries.filter(function (entry) {
      if (seenTitles[entry.norm]) return false;
      seenTitles[entry.norm] = 1;
      return true;
    });

    /* فهرس في نهاية الرسالة (فهرس الموضوعات): نبحث عن العناوين في الصفحات التي تسبقه */
    var tocAtEnd = start > pages.length * 0.5;
    var scanFrom = tocAtEnd ? 1 : tocEnd + 1;
    var scanTo = tocAtEnd ? start : pages.length;

    var headerKeys = mergeTocHeaderKeys(pages);
    var headings = pages.map(function (page, index) {
      if (tocAtEnd) {
        if (index === 0 || index >= start) return null;
      } else if (index <= tocEnd) {
        return null;
      }
      if (mergeTocPageIsListPage(page) || autoLooksLikeTocPage(page)) return null;
      return mergeTocBuildHeading(page, headerKeys);
    });

    entries.forEach(function (entry) {
      var bestPage = -1;
      var bestScore = 0;
      for (var i = scanFrom; i < scanTo; i += 1) {
        var info = headings[i];
        if (!info) continue;
        var score = mergeTocMatchPage(entry, info);
        if (score > bestScore + 0.001) {
          bestScore = score;
          bestPage = i;
        }
        if (bestScore >= 0.999) break;
      }
      if (bestPage >= 0 && bestScore >= 0.84) {
        entry.page = bestPage + 1;
        entry.score = bestScore;
        entry.source = headings[bestPage].region;
        entry.lineTop = headings[bestPage].lineTop;
      } else {
        entry.page = null;
        entry.score = 0;
      }
    });

    /* احتياطي: استخدام أرقام الصفحات المطبوعة في الفهرس مع فرق ثابت بين الترقيمين */
    var offsetCounts = {};
    entries.forEach(function (entry) {
      if (entry.page != null && entry.printed != null) {
        var offset = entry.page - entry.printed;
        offsetCounts[offset] = (offsetCounts[offset] || 0) + 1;
      }
    });
    var offset = null;
    var offsetBest = 0;
    Object.keys(offsetCounts).forEach(function (key) {
      var value = Number(key);
      if (
        offsetCounts[key] > offsetBest ||
        (offsetCounts[key] === offsetBest && offset != null && Math.abs(value) < Math.abs(offset))
      ) {
        offsetBest = offsetCounts[key];
        offset = value;
      }
    });
    entries.forEach(function (entry) {
      if (entry.page != null) return;
      if (entry.printed == null || offset == null) return;
      var guess = entry.printed + offset;
      var guessOk = tocAtEnd
        ? guess >= 1 && guess < start
        : guess >= tocEnd + 2 && guess <= pages.length;
      if (guessOk) {
        entry.page = guess;
        entry.score = 0.5;
        entry.source = "heading";
        entry.lineTop = 0;
      }
    });

    /* ربط فاصل Appendices بالعنوان الذي يليه مباشرة في الفهرس إذا افتقد أحدهما رقم صفحة */
    for (var ai = 0; ai < entries.length - 1; ai += 1) {
      var curE = entries[ai];
      var nextE = entries[ai + 1];
      if (!isAppendicesGroupHeading(curE.name)) continue;
      if (isMajorUnrelatedSection(nextE.name)) continue;
      if (curE.page == null && nextE.page != null) {
        curE.page = nextE.page;
        curE.score = Math.max(curE.score || 0, 0.88);
        curE.source = nextE.source || "heading";
        curE.lineTop = 0;
      } else if (curE.page != null && nextE.page == null) {
        nextE.page = curE.page;
        nextE.score = Math.max(nextE.score || 0, 0.88);
        nextE.source = "center";
        nextE.lineTop = (curE.lineTop || 0) + 1;
      }
    }

    entries = entries.filter(function (entry) { return entry.page != null; });
    entries.sort(function (a, b) {
      return a.page - b.page || a.tocOrder - b.tocOrder;
    });
    if (!entries.length) {
      var noMatch = [];
      noMatch.autoIssue = "tocEmpty";
      return noMatch;
    }

    /* فاصل واحد لكل صفحة — مع استثناء فاصل Appendices والفاصل التالي له على نفس الصفحة */
    function mergeTocEntryTier(entry) {
      var name = String(entry.name || "").trim();
      if (/^(chapter|section|part|unit|book|appendix|appendices|فصل|الفصل|باب|الباب|قسم|القسم|ملحق|الملحق|الملاحق)(?=\s|$|[:：.\-–—\d])/i.test(name)) {
        return 3;
      }
      var list = hasArabic(name) ? MERGE_CANONICAL_AR : MERGE_CANONICAL_EN;
      var canon = bestCanonicalMatch(name, list);
      if (canon && canon.score >= 0.9) return 2;
      return 1;
    }
    entries.forEach(function (entry) { entry.tier = mergeTocEntryTier(entry); });
    var appGroupByPage = {};
    var bestByPage = {};
    entries.forEach(function (entry) {
      if (isAppendicesGroupHeading(entry.name)) {
        if (!appGroupByPage[entry.page]) appGroupByPage[entry.page] = entry;
        return;
      }
      var prev = bestByPage[entry.page];
      if (!prev) {
        bestByPage[entry.page] = entry;
        return;
      }
      if (
        entry.tier > prev.tier ||
        (entry.tier === prev.tier && entry.score > prev.score + 0.001)
      ) {
        bestByPage[entry.page] = entry;
      }
    });
    entries = entries.filter(function (entry) {
      return appGroupByPage[entry.page] === entry || bestByPage[entry.page] === entry;
    });
    entries.sort(function (a, b) {
      if (a.page !== b.page) return a.page - b.page;
      var aApp = isAppendicesGroupHeading(a.name) ? 0 : 1;
      var bApp = isAppendicesGroupHeading(b.name) ? 0 : 1;
      if (aApp !== bApp) return aApp - bApp;
      return a.tocOrder - b.tocOrder;
    });

    var usedKeys = {};
    var candidates = entries.map(function (entry) {
      var baseKey = "toc:" + entry.norm;
      var key = baseKey;
      var n = 1;
      while (usedKeys[key]) {
        n += 1;
        key = baseKey + ":" + n;
      }
      usedKeys[key] = 1;
      return {
        key: key,
        norm: entry.norm,
        name: entry.name,
        page: entry.page,
        source: entry.source || "heading",
        autoSource: "toc",
        score: entry.score || 0.9,
        lineTop: entry.lineTop || 0,
        hasAnchor: true,
        snippet: ""
      };
    });
    return ensureAppendicesPairedDividers(candidates, pages, rawToc);
  }

  function detectVisualDividerCandidates(pages, sourceMode) {
    var docBase = autoDocBaseSize(pages);
    var byKey = {};
    var order = [];

    pages.forEach(function (page, p) {
      if (autoLooksLikeCoverPage(page) || autoLooksLikeFrontPage(page)) {
        return;
      }
      (page.lines || []).forEach(function (line) {
        var cand = mergeAutoCandidate(line, page, p, sourceMode, docBase);
        if (!cand) return;

        var entry = byKey[cand.norm];
        if (!entry) {
          entry = byKey[cand.norm] = {
            key: cand.norm,
            norm: cand.norm,
            name: cand.name,
            page: p + 1,
            source: cand.source,
            autoSource: cand.autoSource,
            snippet: String(line.display || "").replace(/\s+/g, " ").slice(0, 90),
            score: cand.score,
            lineTop: cand.lineTop,
            hasAnchor: !!cand.hasAnchor,
            visual: !!cand.visual,
            pagesSeen: {}
          };
          order.push(entry);
        } else if (cand.hasAnchor && !entry.hasAnchor) {
          entry.page = p + 1;
          entry.name = cand.name;
          entry.source = cand.source;
          entry.autoSource = cand.autoSource;
          entry.lineTop = cand.lineTop;
          entry.hasAnchor = true;
        }
        entry.pagesSeen[p + 1] = 1;
        if (cand.score > entry.score) entry.score = cand.score;
      });
    });

    /* دمج عنوان الفصل العام مع عنوانه الفعلي في نفس الصفحة */
    var consumed = {};
    order.forEach(function (entry) {
      if (!autoIsGenericChapter(entry.name)) return;
      var page = pages[entry.page - 1];
      if (!page) return;

      var next = autoHeadingAfter(page, entry.lineTop, docBase);
      if (!next) return;
      var nextName = next.name.replace(/\s*[:\-–]\s*$/, "").trim();
      var nextNorm = mergeNormalize(nextName);
      if (!nextNorm || nextNorm === entry.key) return;

      var baseName = entry.name
        .replace(/^\s*[(\[]+/, "")
        .replace(/[)\]]+\s*$/, "")
        .replace(/\s*[:\-–]\s*$/, "")
        .trim();
      entry.name = baseName + ": " + nextName;
      entry.key = mergeNormalize(entry.name);
      entry.norm = entry.key;
      entry.snippet = String(next.line.display || "")
        .replace(/\s+/g, " ")
        .slice(0, 90);
      entry.autoSource = "chapter";
      entry.score += 1;
      consumed[entry.page + "|" + nextNorm] = 1;
    });

    order = order.filter(function (entry) {
      return !consumed[entry.page + "|" + entry.key];
    });

    var maxRepeat = Math.max(3, Math.ceil(pages.length * 0.35));
    var list = order.filter(function (entry) {
      var repeated = Object.keys(entry.pagesSeen).length;
      if (entry.page === 1) return false;
      /* هيدر متكرر في أغلب الصفحات وليس اسم قسم = عنوان الرسالة أو الجامعة */
      if (
        repeated > maxRepeat &&
        !entry.hasAnchor &&
        entry.autoSource !== "canonical" &&
        entry.autoSource !== "chapter"
      ) {
        return false;
      }
      return true;
    });

    /* عنوان فرعي مكرر داخل عنوان قسم أوسع قريب منه:
       لا نحذف اسم قسم أصلي (canonical) ولا عنوانًا يسبق العنوان الأوسع في نفس الصفحة */
    list = list.filter(function (entry) {
      if (entry.norm.length < 8) return true;
      if (entry.autoSource === "canonical") return true;
      for (var i = 0; i < list.length; i += 1) {
        var parent = list[i];
        if (parent === entry) continue;
        if (parent.page > entry.page || entry.page - parent.page > 3) continue;
        if (
          parent.page === entry.page &&
          (parent.lineTop || 0) >= (entry.lineTop || 0)
        ) {
          continue;
        }
        if (parent.norm.length <= entry.norm.length + 3) continue;
        if (parent.norm.indexOf(entry.norm) >= 0) return false;
      }
      return true;
    });

    list.sort(function (a, b) {
      return a.page - b.page || (a.lineTop || 0) - (b.lineTop || 0);
    });

    /* عنوان واحد فقط لكل اسم قسم بعد كل عمليات الدمج (أول ظهور صحيح) */
    var seenFinal = {};
    list = list.filter(function (entry) {
      if (seenFinal[entry.norm]) return false;
      seenFinal[entry.norm] = 1;
      return true;
    });

    /* اسم قسم قياسي (مثل «Recommendation») يظهر كنص عادي غير بارز داخل القسم نفسه
       الذي بدأ سابقًا بصيغته الأوسع (مثل «Recommendations») = عنوان فرعي وليس فاصلًا */
    list = list.filter(function (entry) {
      if (entry.autoSource !== "canonical" || entry.visual) return true;
      for (var i = 0; i < list.length; i += 1) {
        var parent = list[i];
        if (parent === entry) continue;
        if (parent.page > entry.page || entry.page - parent.page > 30) continue;
        if (parent.page === entry.page && (parent.lineTop || 0) >= (entry.lineTop || 0)) continue;
        if (parent.norm === entry.norm) continue;
        var shorter = parent.norm.length <= entry.norm.length ? parent.norm : entry.norm;
        var longer = parent.norm.length <= entry.norm.length ? entry.norm : parent.norm;
        if (longer.length - shorter.length > 3) continue;
        var isStem = longer === shorter + "s" || longer === shorter + "es" || longer.indexOf(shorter) === 0;
        if (isStem) return false;
      }
      return true;
    });

    /* أكثر من عنوان في نفس الصفحة = فاصل واحد فقط (الأعلى ترجيحًا)،
       مع الإبقاء على زوج Appendices + الفاصل الثاني على نفس الصفحة */
    var appByPage = {};
    var bestByPage = {};
    list.forEach(function (entry) {
      if (isAppendicesGroupHeading(entry.name)) {
        if (!appByPage[entry.page] || entry.score > appByPage[entry.page].score) {
          appByPage[entry.page] = entry;
        }
        return;
      }
      var prev = bestByPage[entry.page];
      if (!prev || entry.score > prev.score) bestByPage[entry.page] = entry;
    });
    list = list.filter(function (entry) {
      return appByPage[entry.page] === entry || bestByPage[entry.page] === entry;
    });
    list.sort(function (a, b) {
      if (a.page !== b.page) return a.page - b.page;
      var aApp = isAppendicesGroupHeading(a.name) ? 0 : 1;
      var bApp = isAppendicesGroupHeading(b.name) ? 0 : 1;
      if (aApp !== bApp) return aApp - bApp;
      return (a.lineTop || 0) - (b.lineTop || 0);
    });

    list.forEach(function (entry) { delete entry.pagesSeen; });
    return list.slice(0, MAX_AUTO_TITLES);
  }

  /* هل اسمان (من الفهرس ومن الصفحة) يشيران لنفس العنوان رغم تشوّه استخراج النص؟ */
  function mergeTocNameTokens(text) {
    return String(text || "")
      .split(/[^\u0621-\u064Aa-zA-Z0-9\u0660-\u0669\u06F0-\u06F9]+/)
      .map(function (token) { return mergeNormalize(token); })
      .filter(function (token) {
        return token.length >= 3 && !MERGE_TOC_STOP_EN[token] && !MERGE_TOC_STOP_AR[token];
      });
  }

  function mergeTocTitlesOverlap(tocName, visualName) {
    var a = mergeTocNameTokens(tocName);
    var b = mergeTocNameTokens(visualName);
    if (!a.length || !b.length) return 0;
    var hits = 0;
    a.forEach(function (token) {
      var matched = b.some(function (other) {
        if (other === token) return true;
        if (token.length < 4 || other.length < 4) return false;
        return substringSimilarity(token, other) >= 0.74;
      });
      if (matched) hits += 1;
    });
    var smaller = Math.min(a.length, b.length);
    if (smaller === 1) return hits === 1 ? 0.75 : 0;
    return hits / smaller;
  }

  /* رصد ترويسات الأقسام الحقيقية في أعلى الصفحات (مثل Review of literature في الزاوية العليا)
     مع استبعاد عنوان الرسالة المتكرر على أغلب الصفحات */
  function detectPageSectionHeaders(pages) {
    var byPage = {};
    var firstPage = {};
    if (!pages || !pages.length) return { byPage: byPage, firstPage: firstPage };

    var rawByPage = {};
    var counts = {};
    var validPages = 0;

    pages.forEach(function (page, p) {
      if (p === 0) return;
      if (
        autoLooksLikeCoverPage(page) ||
        autoLooksLikeFrontPage(page) ||
        autoLooksLikeTocPage(page) ||
        mergeTocPageIsListPage(page)
      ) {
        return;
      }
      validPages += 1;

      var best = null;
      (page.lines || []).forEach(function (line) {
        if (line.top > page.height * 0.16) return;
        var centered =
          line.center >= page.width * 0.3 &&
          line.center <= page.width * 0.7 &&
          line.width <= page.width * 0.62;
        if (centered) return;
        if (line.width > page.width * 0.74) return;

        var name = autoReadableDisplay(line);
        if (!name) return;
        /* إزالة رقم الصفحة الملتصق بطرف الهيدر إن وُجد */
        name = name
          .replace(/^\s*[\d\u0660-\u0669\u06F0-\u06F9]{1,4}\s+/, "")
          .replace(/\s+[\d\u0660-\u0669\u06F0-\u06F9]{1,4}\s*$/, "")
          .trim();
        if (!name) return;
        if (MERGE_AUTO_SKIP_RE.test(name) || autoIsFrontMatter(name)) return;
        if (/[=<>%]|^https?:|www\.|@/i.test(name)) return;
        if (!/[A-Za-z\u0600-\u06FF]/.test(name)) return;

        var norm = mergeNormalize(name);
        if (!norm || norm.length < 3 || norm.length > 56) return;
        var words = name.split(/\s+/).filter(Boolean);
        if (!words.length || words.length > 9) return;
        if (/[.!?؟،؛]$/.test(name)) return;

        var list = hasArabic(name) ? MERGE_CANONICAL_AR : MERGE_CANONICAL_EN;
        var canon = bestCanonicalMatch(name, list);
        var canonical = !!(canon && canon.score >= 0.86);
        var sectionLike =
          MERGE_AUTO_SECTION_RE.test(name) || MERGE_AUTO_SECTION_AR.test(name);

        var rank = (canonical ? 4 : 0) + (sectionLike ? 2 : 0) + (1 - line.top / Math.max(1, page.height));
        if (!best || rank > best.rank) {
          best = {
            name: name,
            norm: norm,
            canonical: canonical,
            sectionLike: sectionLike,
            lineTop: line.top,
            words: words.length,
            rank: rank
          };
        }
      });

      if (best) {
        rawByPage[p + 1] = best;
        counts[best.norm] = (counts[best.norm] || 0) + 1;
      }
    });

    var distinct = Object.keys(counts).length;
    var docTitleLimit = Math.max(4, Math.ceil(Math.max(1, validPages) * 0.6));

    Object.keys(rawByPage).forEach(function (pageStr) {
      var pageNo = Number(pageStr);
      var h = rawByPage[pageStr];
      var rep = counts[h.norm] || 0;
      var isSectionHeader =
        h.canonical ||
        h.sectionLike ||
        (distinct >= 2 && rep < docTitleLimit && h.words <= 7);
      if (!isSectionHeader) return;
      byPage[pageNo] = h;
      if (firstPage[h.norm] == null || pageNo < firstPage[h.norm]) {
        firstPage[h.norm] = pageNo;
      }
    });

    return { byPage: byPage, firstPage: firstPage };
  }

  /* قاعدة أولوية الهيدر: إذا وُجد هيدر قسم أعلى الصفحة مع عنوان في المنتصف،
     نختار الهيدر فاصلًا ولا ننشئ فاصلًا للعنوان الذي في المنتصف (مع استثناء Appendices) */
  function applyHeaderPriorityFilter(candidates, pages) {
    if (!pages || !pages.length) return candidates || [];
    var headerInfo = detectPageSectionHeaders(pages);
    var headerPages = Object.keys(headerInfo.byPage);
    if (!headerPages.length) return candidates || [];

    var kept = [];
    var seenNorm = {};

    (candidates || []).forEach(function (entry) {
      if (!entry || entry.page == null) return;
      var h = headerInfo.byPage[entry.page];
      if (h && !isAppendicesGroupHeading(h.name)) {
        var matchesHeader =
          entry.norm === h.norm || mergeTocTitlesOverlap(entry.name, h.name) >= 0.75;
        if (!matchesHeader) {
          /* العنوان في المنتصف أسفل هيدر قسم حقيقي لا يُنشأ له فاصل */
          return;
        }
        /* نُبقي الفاصل على أول صفحة ظهر فيها هذا الهيدر فقط */
        if (seenNorm[h.norm]) return;
        seenNorm[h.norm] = 1;
        entry.page = headerInfo.firstPage[h.norm];
        entry.source = "header";
        kept.push(entry);
        return;
      }
      if (entry.norm && seenNorm[entry.norm]) return;
      if (entry.norm) seenNorm[entry.norm] = 1;
      kept.push(entry);
    });

    /* التأكد من إدراج كل هيدر قسم حقيقي على أول صفحة ظهر فيها */
    Object.keys(headerInfo.firstPage).forEach(function (norm) {
      if (seenNorm[norm]) return;
      var p = headerInfo.firstPage[norm];
      var h = headerInfo.byPage[p];
      if (!h) return;
      seenNorm[norm] = 1;
      kept.push({
        key: "hdr:" + h.norm,
        norm: h.norm,
        name: h.name,
        page: p,
        source: "header",
        autoSource: h.canonical ? "canonical" : h.sectionLike ? "chapter" : "header",
        score: 6,
        lineTop: h.lineTop || 0,
        hasAnchor: true,
        snippet: h.name
      });
    });

    kept.sort(function (a, b) {
      if (a.page !== b.page) return a.page - b.page;
      var aApp = isAppendicesGroupHeading(a.name) ? 0 : 1;
      var bApp = isAppendicesGroupHeading(b.name) ? 0 : 1;
      if (aApp !== bApp) return aApp - bApp;
      return (a.lineTop || 0) - (b.lineTop || 0);
    });

    return kept.slice(0, MAX_AUTO_TITLES);
  }

  /* الوضع التلقائي الشامل: الفهرس أولًا (لضمان التقاط كل العناوين الرئيسية
     ومنها ما يقع في منتصف صفحات الرسالة) ثم عناوين الهيدر/المنتصف غير المغطاة */
  function detectDividerCandidates(pages, sourceMode) {
    if (sourceMode === "toc") {
      var rawTocOnly = [];
      var tocOnly = detectTocDividerCandidates(pages, rawTocOnly);
      return ensureArabicSummaryPairedDividers(
        ensureAppendicesPairedDividers(
          applyHeaderPriorityFilter(tocOnly, pages),
          pages,
          rawTocOnly
        )
      );
    }
    var visual = detectVisualDividerCandidates(pages, sourceMode);
    if (sourceMode === "center") {
      return ensureArabicSummaryPairedDividers(
        ensureAppendicesPairedDividers(visual, pages, null)
      );
    }
    if (sourceMode !== "both") {
      return ensureArabicSummaryPairedDividers(
        ensureAppendicesPairedDividers(
          applyHeaderPriorityFilter(visual, pages),
          pages,
          null
        )
      );
    }

    var rawTocEntries = [];
    var toc = detectTocDividerCandidates(pages, rawTocEntries);
    if (!toc.length) {
      return ensureArabicSummaryPairedDividers(
        ensureAppendicesPairedDividers(
          applyHeaderPriorityFilter(visual, pages),
          pages,
          rawTocEntries
        )
      );
    }

    var byPage = {};
    var byName = {};
    var merged = [];
    toc.forEach(function (entry) {
      if (!entry || entry.page == null) return;
      if (!byPage[entry.page]) byPage[entry.page] = [];
      byPage[entry.page].push(entry);
      if (entry.norm) byName[entry.norm] = 1;
    });
    visual.forEach(function (entry) {
      if (!entry || entry.page == null) return;
      if (entry.norm && byName[entry.norm]) return;
      var group = byPage[entry.page];
      if (group && group.length) {
        /* لو على الصفحة فاصل Appendices فقط من الفهرس والعنوان المرئي هو عنوان الملحق الثاني نُبقيهما معًا */
        if (
          group.length === 1 &&
          isAppendicesGroupHeading(group[0].name) &&
          !isAppendicesGroupHeading(entry.name) &&
          !isMajorUnrelatedSection(entry.name)
        ) {
          group.push(entry);
          if (entry.norm) byName[entry.norm] = 1;
          return;
        }
        /* والعكس: لو على الصفحة ملحق محدد من الفهرس والعنوان المرئي هو Appendices نضعه قبله */
        if (
          group.length === 1 &&
          !isAppendicesGroupHeading(group[0].name) &&
          isAppendicesGroupHeading(entry.name)
        ) {
          group.unshift(entry);
          if (entry.norm) byName[entry.norm] = 1;
          return;
        }
        var existing = group[0];
        /* تقدير صفحة من أرقام الفهرس المطبوعة (ثقة منخفضة) لا يحجب عنوانًا مرئيًا مؤكدًا */
        if (existing.score >= 0.8 || entry.score <= existing.score) return;
        if (mergeTocTitlesOverlap(existing.name, entry.name) >= 0.6) {
          /* العنوان المرئي يؤكد أن تخمين صفحة الفهرس صحيح: نأخذ الاسم النظيف من الفهرس
             ونُبقي بيانات الالتقاط المرئي (المصدر وموضع السطر) */
          group[0] = {
            key: existing.key,
            norm: existing.norm,
            name: existing.name,
            page: entry.page,
            source: entry.source,
            autoSource: "toc",
            score: existing.score,
            lineTop: entry.lineTop || 0,
            hasAnchor: !!entry.hasAnchor,
            snippet: entry.snippet || "",
            visual: !!entry.visual
          };
          return;
        }
        group[0] = entry;
        return;
      }
      byPage[entry.page] = [entry];
      if (entry.norm) byName[entry.norm] = 1;
    });
    Object.keys(byPage).forEach(function (page) {
      byPage[page].forEach(function (item) { merged.push(item); });
    });
    merged.sort(function (a, b) {
      if (a.page !== b.page) return a.page - b.page;
      var aApp = isAppendicesGroupHeading(a.name) ? 0 : 1;
      var bApp = isAppendicesGroupHeading(b.name) ? 0 : 1;
      if (aApp !== bApp) return aApp - bApp;
      return (a.lineTop || 0) - (b.lineTop || 0);
    });
    return ensureArabicSummaryPairedDividers(
      ensureAppendicesPairedDividers(
        applyHeaderPriorityFilter(merged, pages),
        pages,
        rawTocEntries
      )
    );
  }

  async function loadMergePages(token) {
    if (mergeState.pages) return mergeState.pages;

    var doc = await getSharedMergePdfDoc(false);

    mergeState.pageCount = doc.numPages;
    var pages = [];

    for (var p = 1; p <= doc.numPages; p += 1) {
      if (token !== mergeState.scanToken) return null;
      mergeSetStatus(
        t("mergeScanning")
          .replace("{i}", fmtNum(p))
          .replace("{n}", fmtNum(doc.numPages))
      );
      var page = await doc.getPage(p);
      var viewport = page.getViewport({ scale: 1 });
      var content = await page.getTextContent();
      pages.push(buildMergePage(content, viewport));
      if (page.cleanup) page.cleanup();
      if (p % 2 === 0) await nextTick();
    }

    if (token !== mergeState.scanToken) return null;
    mergeState.pages = pages;
    return pages;
  }

  /* ------------------------- الفحص ------------------------- */
  async function scanMerge() {
    if (mergeState.busy) return;

    var titles = mergeTitleValues();
    if (!titles.length) {
      showToast(t("mergeToastNoTitles"));
      els.mergeTitles.focus();
      return;
    }
    if (!mergeState.bytes) {
      showToast(t("mergeToastNoFile"));
      return;
    }

    var token = ++mergeState.scanToken;
    setMergeBusy(true);
    mergeSetStatus(
      t("mergeScanning")
        .replace("{i}", fmtNum(1))
        .replace("{n}", fmtNum(mergeState.pageCount))
    );

    try {
      var pages = await loadMergePages(token);
      if (!pages) return;

      var items = detectMergePlacements(titles, pages);
      items = ensureArabicSummaryPairedItems(items);
      var deduped = dedupeMergeItems(items, mergeOptions().allowRepeat);
      items = deduped.items;
      mergeState.items = items;
      replaceDividersInSequence(items);
      mergeState.scanned = true;
      mergeState.scannedSignature = titles.join("\u0001");
      mergeState.foundCount = items.filter(function (item) {
        return item.page != null;
      }).length;

      updateMergeFileUI();
      renderMergeRows();
      updateMergeSummary();

      if (mergeState.foundCount) {
        var scanDoneMessage = t("mergeScanDone")
          .replace("{found}", fmtNum(mergeState.foundCount))
          .replace("{total}", fmtNum(titles.length));
        if (deduped.removed > 0) {
          scanDoneMessage +=
            " " + t("mergeDuplicateRemoved").replace("{n}", fmtNum(deduped.removed));
        }
        mergeSetStatus(scanDoneMessage, "ok");
      } else {
        mergeSetStatus(t("mergeScanNone"));
      }
    } catch (error) {
      var scanMessage = mergeFileLoadMessage(error);
      showToast(scanMessage);
      mergeSetStatus(scanMessage, "error");
    } finally {
      if (token === mergeState.scanToken) setMergeBusy(false);
    }
  }

  /* ------------------- واجهة الفواصل المقترحة ------------------- */
  function updateMergeAutoButton() {
    if (!els.mergeAutoDetect) return;
    els.mergeAutoDetect.disabled = mergeState.busy || !mergeState.bytes;
    if (mergeState.busy) els.mergeAutoDetect.setAttribute("aria-busy", "true");
    else els.mergeAutoDetect.removeAttribute("aria-busy");
  }

  function setMergeAutoStatus(text, kind) {
    if (!els.mergeAutoStatus) return;
    els.mergeAutoStatus.textContent = text || "";
    els.mergeAutoStatus.className = "cb-merge-auto-status" +
      (kind ? " is-" + kind : "");
  }

  function mergeAutoSourceLabel(candidate) {
    if (candidate.autoSource === "toc") return t("mergeAutoSourceToc");
    if (candidate.autoSource === "canonical") return t("mergeAutoSourceCanonical");
    if (candidate.autoSource === "chapter") return t("mergeAutoSourceChapter");
    return t("mergeAutoSourceHeading");
  }

  function remainingAutoCandidates() {
    return mergeState.autoCandidates.filter(function (candidate) {
      return !mergeState.autoDismissed[candidate.key];
    });
  }

  function mergeCaptureLabel(source) {
    if (source === "header") return t("mergeCaptureHeader");
    if (source === "center") return t("mergeCaptureCenter");
    return t("mergeCaptureHeading");
  }

  function buildMergeAutoItem(candidate) {
    var li = document.createElement("li");
    li.className = "cb-merge-auto-item";
    li.setAttribute("data-auto-key", candidate.key);

    var pageWrap = document.createElement("span");
    pageWrap.className = "cb-merge-auto-page";
    var pageLabel = document.createElement("span");
    pageLabel.textContent = t("mergeAutoPagePrefix");
    var pageInput = document.createElement("input");
    pageInput.type = "number";
    pageInput.min = "1";
    pageInput.max = String(mergeState.pageCount || 1);
    pageInput.step = "1";
    pageInput.inputMode = "numeric";
    pageInput.className = "cb-merge-auto-page-input";
    pageInput.setAttribute("data-auto-page", "1");
    pageInput.value = candidate.page != null ? String(candidate.page) : "";
    pageInput.setAttribute(
      "aria-label",
      t("mergeAutoPageAria").replace("{name}", candidate.name)
    );
    pageWrap.appendChild(pageLabel);
    pageWrap.appendChild(pageInput);
    li.appendChild(pageWrap);

    var copy = document.createElement("span");
    copy.className = "cb-merge-auto-copy";
    var name = document.createElement("strong");
    name.className = "cb-merge-auto-name";
    name.textContent = candidate.name;
    copy.appendChild(name);
    if (
      candidate.snippet &&
      mergeNormalize(candidate.snippet) !== candidate.key
    ) {
      var snippet = document.createElement("span");
      snippet.className = "cb-merge-auto-snippet";
      snippet.textContent = candidate.snippet;
      snippet.title = candidate.snippet;
      copy.appendChild(snippet);
    }
    li.appendChild(copy);

    var badge = document.createElement("span");
    badge.className = "cb-merge-source is-" + (candidate.source || "heading");
    badge.textContent =
      mergeAutoSourceLabel(candidate) + " · " + mergeCaptureLabel(candidate.source);
    li.appendChild(badge);

    var remove = document.createElement("button");
    remove.type = "button";
    remove.className = "cb-merge-remove";
    remove.setAttribute("data-auto-remove", "1");
    remove.setAttribute(
      "aria-label",
      t("mergeAutoRemove").replace("{name}", candidate.name)
    );
    remove.innerHTML =
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6l1 14h10L18 6"/></svg>';
    li.appendChild(remove);

    return li;
  }

  function renderMergeAutoPanel() {
    if (!els.mergeAutoPanel) return;
    els.mergeAutoPanel.hidden = !mergeState.autoOpen;
    if (!mergeState.autoOpen) return;

    var list = remainingAutoCandidates();
    if (els.mergeAutoCount) {
      els.mergeAutoCount.hidden = list.length === 0;
      els.mergeAutoCount.textContent = t("mergeAutoCount").replace(
        "{n}",
        fmtNum(list.length)
      );
    }
    if (els.mergeAutoEmpty) els.mergeAutoEmpty.hidden = list.length > 0;
    if (els.mergeAutoList) {
      els.mergeAutoList.innerHTML = "";
      list.forEach(function (candidate) {
        els.mergeAutoList.appendChild(buildMergeAutoItem(candidate));
      });
    }
    if (els.mergeAutoConfirm) els.mergeAutoConfirm.disabled = list.length === 0;
    if (els.mergeAutoRestore) {
      els.mergeAutoRestore.disabled =
        mergeState.busy || !Object.keys(mergeState.autoDismissed).length;
    }
  }

  async function detectMergeDividers() {
    if (mergeState.busy) return;
    if (!mergeState.bytes) {
      showToast(t("mergeAutoNeedFile"));
      return;
    }

    var token = ++mergeState.scanToken;
    setMergeBusy(true);
    mergeSetStatus(t("mergeAutoDetecting"));
    setMergeAutoStatus("");

    try {
      var pages = await loadMergePages(token);
      if (!pages) return;

      var mode = els.mergeAutoSource ? els.mergeAutoSource.value : "both";
      mergeState.autoDismissed = {};
      var autoList = detectDividerCandidates(pages, mode);
      mergeState.autoCandidates = autoList;
      mergeState.autoOpen = true;
      renderMergeAutoPanel();

      if (!mergeState.autoCandidates.length) {
        var emptyText = t("mergeAutoNone");
        if (autoList.autoIssue === "noToc") emptyText = t("mergeAutoTocNotFound");
        else if (autoList.autoIssue === "tocEmpty") emptyText = t("mergeAutoTocEmpty");
        /* عدم وجود فهرس/عناوين قابلة للالتقاط ليس خطأً في الملف: رسالة إرشادية محايدة */
        mergeSetStatus(emptyText, "");
      } else {
        mergeSetStatus(
          t("mergeAutoFound").replace(
            "{n}",
            fmtNum(remainingAutoCandidates().length)
          ),
          "ok"
        );
      }
    } catch (error) {
      var message = mergeFileLoadMessage(error);
      showToast(message);
      mergeSetStatus(message, "error");
    } finally {
      if (token === mergeState.scanToken) setMergeBusy(false);
      updateMergeAutoButton();
    }
  }

  function onMergeAutoListInput(event) {
    var input =
      event.target && event.target.closest
        ? event.target.closest("[data-auto-page]")
        : null;
    if (!input) return;
    var item = input.closest("[data-auto-key]");
    if (!item) return;
    var key = item.getAttribute("data-auto-key");
    var candidate = null;
    for (var i = 0; i < mergeState.autoCandidates.length; i += 1) {
      if (mergeState.autoCandidates[i].key === key) {
        candidate = mergeState.autoCandidates[i];
        break;
      }
    }
    if (!candidate) return;

    var raw = String(input.value || "").trim();
    var value = Number(raw);
    var valid =
      !!raw &&
      isFinite(value) &&
      Math.floor(value) === value &&
      value >= 1 &&
      value <= mergeState.pageCount;
    input.setAttribute("aria-invalid", valid ? "false" : "true");
    candidate.page = valid ? Math.round(value) : null;
    setMergeAutoStatus(
      valid ? "" : t("mergeToastPageInvalid"),
      valid ? "" : "error"
    );
  }

  function onMergeAutoListClick(event) {
    var button = event.target.closest
      ? event.target.closest("[data-auto-remove]")
      : null;
    if (!button) return;
    var item = button.closest("[data-auto-key]");
    if (!item) return;
    mergeState.autoDismissed[item.getAttribute("data-auto-key")] = 1;
    renderMergeAutoPanel();
    setMergeAutoStatus("");
    if (!remainingAutoCandidates().length) {
      mergeSetStatus(t("mergeAutoNone"));
    }
  }

  function restoreMergeAutoCandidates() {
    mergeState.autoDismissed = {};
    renderMergeAutoPanel();
    setMergeAutoStatus(t("mergeAutoRestored"), "ok");
    mergeSetStatus(
      t("mergeAutoFound").replace("{n}", fmtNum(remainingAutoCandidates().length)),
      "ok"
    );
  }

  function cancelMergeAuto() {
    mergeState.autoOpen = false;
    renderMergeAutoPanel();
    setMergeAutoStatus("");
  }

  function confirmMergeAutoDividers() {
    var list = remainingAutoCandidates();
    if (!list.length) {
      showToast(t("mergeAutoNone"));
      return;
    }

    var allowRepeat = mergeOptions().allowRepeat;
    var titles = [];
    var items = [];
    var seen = {};
    var invalidPage = false;
    var removedDup = 0;

    list.forEach(function (candidate) {
      if (titles.length >= MAX_AUTO_TITLES) return;
      var page = candidate.page;
      if (
        page == null ||
        !isFinite(page) ||
        Math.floor(page) !== page ||
        page < 1 ||
        page > mergeState.pageCount
      ) {
        invalidPage = true;
        return;
      }
      var nameKey = mergeNormalize(candidate.name);
      if (!allowRepeat && nameKey && seen[nameKey]) {
        removedDup += 1;
        return;
      }
      if (nameKey) seen[nameKey] = 1;
      var titleIndex = items.length;
      titles.push(candidate.name);
      items.push({
        name: candidate.name,
        page: page,
        source: candidate.source || "heading",
        snippet: candidate.snippet || "",
        edited: false,
        manual: false,
        titleIndex: titleIndex
      });
    });

    if (invalidPage) {
      showToast(t("mergeToastPageInvalid"));
      setMergeAutoStatus(t("mergeToastPageInvalid"), "error");
      var badInput = els.mergeAutoList
        ? els.mergeAutoList.querySelector('[aria-invalid="true"]')
        : null;
      if (badInput) badInput.focus();
      return;
    }
    if (!items.length) return;

    els.mergeTitles.value = titles.join("\n");
    mergeState.items = items;
    replaceDividersInSequence(items);
    mergeState.scanned = true;
    mergeState.scannedSignature = titles.join("\u0001");
    mergeState.foundCount = items.length;
    mergeState.autoOpen = false;

    updateMergeTitlesCount();
    renderTitleSuggestions();
    renderMergeRows();
    updateMergeSummary();
    renderMergeAutoPanel();

    var message = t("mergeAutoApplied").replace("{n}", fmtNum(items.length));
    if (removedDup > 0) {
      message += " " + t("mergeDuplicateRemoved").replace("{n}", fmtNum(removedDup));
    }
    mergeSetStatus(message, "ok");
    showToast(message);

    if (
      window.matchMedia &&
      window.matchMedia("(max-width: 980px)").matches &&
      els.mergeReview
    ) {
      try {
        els.mergeReview.scrollIntoView({ behavior: "smooth", block: "start" });
      } catch (error) { /* تجاهل */ }
    }
  }

  /* ------------------------- توليد الفاصل والدمج ------------------------- */
  /* أعمدة طبقات منفصلة (خلفية + عنوان) حتى تكون النصوص نقية بدون ضغط JPEG */
  function mergeLayerSize(widthPt, heightPt, dpi) {
    var factor = (dpi || MERGE_DPI) / 72;
    var maxSide = Math.max(widthPt, heightPt) * factor;
    var cap = Math.min(1, MERGE_MAX_SIDE / Math.max(1, maxSide));
    return {
      width: Math.max(1, Math.round(widthPt * factor * cap)),
      height: Math.max(1, Math.round(heightPt * factor * cap))
    };
  }

  function mergeLayerContext(canvas) {
    var k = Math.min(canvas.width / PREVIEW_W, canvas.height / PREVIEW_H);
    var ox = (canvas.width - PREVIEW_W * k) / 2;
    var oy = (canvas.height - PREVIEW_H * k) / 2;
    var ctx = canvas.getContext("2d");
    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(k, k);
    return ctx;
  }

  function paintMergeArtLayer(canvas, design) {
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    var layerCtx = mergeLayerContext(canvas);
    var source = artFull[design.n] || artPreview[design.n];
    if (source) {
      try { layerCtx.drawImage(source, 0, 0, PREVIEW_W, PREVIEW_H); } catch (error) { /* صورة غير جاهزة */ }
    }
    layerCtx.restore();
  }

  function paintMergeTitleLayer(canvas, design, title, fKey, opts, scale) {
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    var layerCtx = mergeLayerContext(canvas);
    paintTitle(layerCtx, design, title, fKey, scale || 1, opts);
    layerCtx.restore();
  }

  function paintDividerCardPreview(canvas, item) {
    if (!canvas || !item) return;
    var design = getDesign(els.mergeDesign ? els.mergeDesign.value : state.tpl);
    var fKey = fontKey(els.mergeFontSelect ? els.mergeFontSelect.value : state.font);
    var opts = mergeOptions();
    var itemOpts = {
      bold: opts.bold,
      color: opts.color,
      logo: opts.logo,
      wrap: item.wrap || opts.wrap,
      customFamily: opts.customFamily
    };
    var itemScale = itemDividerScale(item);
    var title = item.name || t("mergeDividerFallback");

    Promise.all([ensureArtAsync(design.n), ensureFontsLoaded(fKey, opts.bold)]).then(function () {
      if (!canvas.width || !canvas.height) {
        var base = mergeState.pageSize || { width: 595, height: 842 };
        var k = 380 / Math.max(1, base.width);
        canvas.width = Math.round(base.width * k);
        canvas.height = Math.round(base.height * k);
      } else if (canvas.width < 320) {
        var ratio = canvas.height / Math.max(1, canvas.width);
        canvas.width = 380;
        canvas.height = Math.round(380 * ratio);
      }
      paintMergeArtLayer(canvas, design);
      var layerCtx = mergeLayerContext(canvas);
      paintTitle(layerCtx, design, title, fKey, itemScale, itemOpts);
      layerCtx.restore();
    });
  }

  function mergedFileName() {
    var base = String(mergeState.fileName || "thesis").replace(/\.pdf$/i, "");
    return base + "-with-dividers.pdf";
  }

  /* الصفحات القابلة للدمج، أو null بعد عرض سبب الرفض */
  function mergeItemsOrToast() {
    var titles = mergeTitleValues();
    var hasEdits = hasCustomSequenceEdits();
    if (!titles.length && !mergeState.items.length && !hasEdits) {
      showToast(t("mergeToastNoTitles"));
      if (els.mergeTitles) els.mergeTitles.focus();
      return null;
    }
    if (!mergeState.bytes) {
      showToast(t("mergeToastNoFile"));
      return null;
    }
    return mergeItemsValid(true);
  }

  function mergeNameKey(name) {
    return mergeNormalize(name);
  }

  function mergeHasDuplicateName(name, exceptItem) {
    var key = mergeNameKey(name);
    if (!key) return false;
    for (var i = 0; i < mergeState.items.length; i += 1) {
      var item = mergeState.items[i];
      if (item === exceptItem) continue;
      if (mergeNameKey(item.name) === key) return true;
    }
    return false;
  }

  function dedupeMergeItems(items, allowRepeat) {
    if (allowRepeat) return { items: items.slice(), removed: 0 };
    var out = [];
    var seen = {};
    var removed = 0;
    items.forEach(function (item) {
      var key = mergeNameKey(item && item.name);
      if (key && seen[key]) {
        removed += 1;
        return;
      }
      if (key) seen[key] = 1;
      out.push(item);
    });
    return { items: out, removed: removed };
  }

  function mergeItemsValid(toast) {
    if (!mergeOptions().allowRepeat && dedupeMergeItems(mergeState.items, false).removed > 0) {
      if (toast) showToast(t("mergeToastDuplicate"));
      return null;
    }
    var items = mergeState.items.filter(function (item) {
      return (
        item.page != null &&
        item.page >= 1 &&
        item.page <= mergeState.pageCount
      );
    });
    if (items.length !== mergeState.items.length || (!items.length && !hasCustomSequenceEdits())) {
      if (toast) showToast(t("mergeToastPageInvalid"));
      return null;
    }
    return items;
  }

  /* ------------------------- تسلسل صفحات الملف النهائي الموحّد ------------------------- */
  function createOriginalSeqEntry(pageNo) {
    return { id: "orig-" + pageNo, kind: "original", source: pageNo };
  }

  function createDividerSeqEntry(item) {
    mergeState.dividerEntryCounter = (mergeState.dividerEntryCounter || 0) + 1;
    return { id: "div-" + mergeState.dividerEntryCounter, kind: "divider", item: item };
  }

  function createBlankSeqEntry() {
    mergeState.blankCounter = (mergeState.blankCounter || 0) + 1;
    return { id: "blank-" + mergeState.blankCounter, kind: "blank", blankId: mergeState.blankCounter };
  }

  function buildDefaultPageSequence() {
    var total = mergeState.pageCount || (previewState.doc ? previewState.doc.numPages : 0);
    if (!total) return [];
    var byPage = {};
    mergeState.items.forEach(function (item) {
      if (!item || item.page == null || item.page < 1 || item.page > total) return;
      if (!byPage[item.page]) byPage[item.page] = [];
      byPage[item.page].push(item);
    });
    var seq = [];
    for (var p = 1; p <= total; p += 1) {
      var group = byPage[p] || [];
      for (var g = 0; g < group.length; g += 1) {
        seq.push(createDividerSeqEntry(group[g]));
      }
      seq.push(createOriginalSeqEntry(p));
    }
    return seq;
  }

  function findOriginalIndexInSeq(seq, sourcePage) {
    for (var i = 0; i < seq.length; i += 1) {
      if (seq[i].kind === "original" && seq[i].source === sourcePage) return i;
    }
    return -1;
  }

  function findDividerIndexInSeq(seq, item) {
    for (var i = 0; i < seq.length; i += 1) {
      if (seq[i].kind === "divider" && seq[i].item === item) return i;
    }
    return -1;
  }

  function findEntryIndexById(seq, entryId) {
    if (!entryId || !seq) return -1;
    for (var i = 0; i < seq.length; i += 1) {
      if (seq[i].id === entryId) return i;
    }
    return -1;
  }

  function insertDividerEntryInSequence(item, afterItem) {
    var seq = ensurePageSequence();
    if (!item || item.page == null || item.page < 1 || item.page > mergeState.pageCount) return null;
    var existingIdx = findDividerIndexInSeq(seq, item);
    if (existingIdx >= 0) return seq[existingIdx];
    var entry = createDividerSeqEntry(item);
    if (afterItem) {
      var afterIdx = findDividerIndexInSeq(seq, afterItem);
      if (afterIdx >= 0) {
        seq.splice(afterIdx + 1, 0, entry);
        return entry;
      }
    }
    var origIdx = findOriginalIndexInSeq(seq, item.page);
    if (origIdx >= 0) {
      seq.splice(origIdx, 0, entry);
    } else {
      seq.push(entry);
    }
    return entry;
  }

  function removeDividerEntryFromSequence(item) {
    if (!Array.isArray(mergeState.pageSequence) || !item) return;
    var idx = findDividerIndexInSeq(mergeState.pageSequence, item);
    if (idx >= 0) mergeState.pageSequence.splice(idx, 1);
  }

  function moveDividerEntryBeforeOriginal(item, targetPage) {
    var seq = ensurePageSequence();
    if (!item || !seq.length) return;
    var existingIdx = findDividerIndexInSeq(seq, item);
    var entry = existingIdx >= 0 ? seq.splice(existingIdx, 1)[0] : createDividerSeqEntry(item);
    var origIdx = findOriginalIndexInSeq(seq, targetPage);
    if (origIdx >= 0) {
      seq.splice(origIdx, 0, entry);
    } else {
      seq.push(entry);
    }
  }

  function replaceDividersInSequence(newItems) {
    var total = mergeState.pageCount || 0;
    if (!total) {
      mergeState.pageSequence = null;
      return;
    }
    if (!Array.isArray(mergeState.pageSequence) || !mergeState.pageSequence.length) {
      mergeState.pageSequence = buildDefaultPageSequence();
      return;
    }
    mergeState.pageSequence = mergeState.pageSequence.filter(function (e) {
      return e.kind !== "divider";
    });
    (newItems || []).forEach(function (item) {
      if (!item || item.page == null || item.page < 1 || item.page > total) return;
      var origIdx = findOriginalIndexInSeq(mergeState.pageSequence, item.page);
      var entry = createDividerSeqEntry(item);
      if (origIdx >= 0) {
        mergeState.pageSequence.splice(origIdx, 0, entry);
      } else {
        mergeState.pageSequence.push(entry);
      }
    });
  }

  function ensurePageSequence() {
    var total = mergeState.pageCount || (previewState.doc ? previewState.doc.numPages : 0);
    if (!total) return [];
    if (!Array.isArray(mergeState.pageSequence) || !mergeState.pageSequence.length) {
      mergeState.pageSequence = buildDefaultPageSequence();
      return mergeState.pageSequence;
    }
    var seq = mergeState.pageSequence;
    /* إزالة الفواصل المحذوفة أو ذات الصفحات غير الصالحة */
    for (var i = seq.length - 1; i >= 0; i -= 1) {
      if (seq[i].kind === "divider") {
        var it = seq[i].item;
        if (
          !it ||
          mergeState.items.indexOf(it) < 0 ||
          it.page == null ||
          it.page < 1 ||
          it.page > total
        ) {
          seq.splice(i, 1);
        }
      }
    }
    /* إدراج أي فاصل جديد صالح لم يُضف بعد للتسلسل */
    mergeState.items.forEach(function (item) {
      if (!item || item.page == null || item.page < 1 || item.page > total) return;
      if (findDividerIndexInSeq(seq, item) < 0) {
        var origIdx = findOriginalIndexInSeq(seq, item.page);
        var entry = createDividerSeqEntry(item);
        if (origIdx >= 0) {
          seq.splice(origIdx, 0, entry);
        } else {
          seq.push(entry);
        }
      }
    });
    return seq;
  }

  function syncDividerPagesFromSequence() {
    if (!Array.isArray(mergeState.pageSequence)) return;
    var seq = mergeState.pageSequence;
    var orderedDivItems = [];
    for (var i = 0; i < seq.length; i += 1) {
      if (seq[i].kind !== "divider" || !seq[i].item) continue;
      var refOrig = null;
      for (var f = i + 1; f < seq.length; f += 1) {
        if (seq[f].kind === "original") {
          refOrig = seq[f].source;
          break;
        }
      }
      if (refOrig == null) {
        for (var b = i - 1; b >= 0; b -= 1) {
          if (seq[b].kind === "original") {
            refOrig = seq[b].source;
            break;
          }
        }
      }
      if (refOrig == null) refOrig = 1;
      if (seq[i].item.page !== refOrig) {
        seq[i].item.page = refOrig;
        if (!seq[i].item.manual && seq[i].item.source !== "missing") {
          seq[i].item.edited = true;
        }
      }
      orderedDivItems.push(seq[i].item);
    }
    /* الحفاظ على أي فواصل غير مرصودة في الجدول في نهايتها */
    mergeState.items.forEach(function (item) {
      if (orderedDivItems.indexOf(item) < 0) {
        orderedDivItems.push(item);
      }
    });
    mergeState.items = orderedDivItems;
  }

  function countBlankPagesInSequence() {
    if (!Array.isArray(mergeState.pageSequence)) return 0;
    var count = 0;
    for (var i = 0; i < mergeState.pageSequence.length; i += 1) {
      if (mergeState.pageSequence[i].kind === "blank") count += 1;
    }
    return count;
  }

  function isOriginalOrderChanged() {
    if (!Array.isArray(mergeState.pageSequence) || !mergeState.pageCount) return false;
    var expected = 1;
    for (var i = 0; i < mergeState.pageSequence.length; i += 1) {
      if (mergeState.pageSequence[i].kind !== "original") continue;
      if (mergeState.pageSequence[i].source !== expected) return true;
      expected += 1;
    }
    return expected !== mergeState.pageCount + 1;
  }

  function hasCustomSequenceEdits() {
    return countBlankPagesInSequence() > 0 || isOriginalOrderChanged();
  }

  function formatMergeDoneMessage(divCount, blankCount, totalPages) {
    if (blankCount > 0) {
      return t("mergeDoneWithBlanks")
        .replace("{n}", fmtNum(divCount))
        .replace("{b}", fmtNum(blankCount))
        .replace("{total}", fmtNum(totalPages));
    }
    if (divCount === 0) {
      return t("mergeDoneReordered").replace("{total}", fmtNum(totalPages));
    }
    return t("mergeDone")
      .replace("{n}", fmtNum(divCount))
      .replace("{total}", fmtNum(totalPages));
  }

  function pdfPageSize(page) {
    var size = page.getSize();
    var angle = page.getRotation ? page.getRotation().angle || 0 : 0;
    angle = ((angle % 360) + 360) % 360;
    if (angle === 90 || angle === 270) {
      return { width: size.height, height: size.width };
    }
    return { width: size.width, height: size.height };
  }

  function mergeErrorMessage(error) {
    var text = String((error && error.name) || "") + " " + String((error && error.message) || "");
    if (/download blocked/i.test(text)) return t("mergeToastDownloadBlocked");
    if (/art missing/i.test(text)) return t("mergeToastArtFail");
    if (location.protocol === "file:") return t("mergeToastFileUrl");
    if (/worker|importscripts|fake worker|failed to load|network/i.test(text)) {
      return t("mergeToastLibFail");
    }
    if (/encrypt|password/i.test(text)) return t("mergeToastPassword");
    if (/memory|allocation|array buffer|out of memory/i.test(text)) {
      return t("mergeToastMergeMemory");
    }
    if (/copy|page tree|xref|invalid|parse|expected/i.test(text)) {
      return t("mergeToastMergeUnsupported");
    }
    return t("mergeToastMergeFail");
  }

  /* تلوين نص متجهي داخل PDF بنفس ألوان المعاينة (تدرّج المعدن يُحاكى بطبقات ظل/حواف) */
  function paintMergeVectorTitle(page, design, title, fKey, itemOpts, scale, pageBox, font, PdfLib) {
    var fit = fitTitle(design, title, fKey, scale, itemOpts.bold, itemOpts.wrap, itemOpts);
    if (!fit.text) return true;
    /* الحروف العربية تحتاج تشكيلًا واتجاهًا معقدًا؛ نتركها لطبقة PNG عالية الدقة */
    if (fit.arabic) return false;

    var sx = pageBox.width / PREVIEW_W;
    var sy = pageBox.height / PREVIEW_H;
    var size = fit.size * sx;
    if (!(size > 0.5)) return false;
    var lineH = fit.lineH * sy;
    var cx = (design.cx || TITLE_CENTER_X) * sx;
    var firstY = (TITLE_CENTER_Y - ((fit.lines.length - 1) * fit.lineH) / 2) * sy;
    var st = fit.style;
    var stColor = itemOpts.color || st.color;

    function paintColor(hex) {
      var arr = parseHex(hex);
      return PdfLib.rgb(arr[0] / 255, arr[1] / 255, arr[2] / 255);
    }

    var mainColor = paintColor(stColor);
    var shadowColor = PdfLib.rgb(0, 0, 0);

    for (var j = 0; j < fit.lines.length; j += 1) {
      var line = fit.lines[j];
      if (!line) continue;
      var textW = font.widthOfTextAtSize(line, size);
      var x = cx - textW / 2;
      var yCenter = pageBox.height - (firstY + j * lineH);
      var baseline = yCenter - size * 0.34;

      if (st.kind === "metal") {
        /* نفس أسلوب Word: حروف مسطّحة سوداء مع ظل خفيف فقط (بدون بروز معدني) */
        var shadowDx = -size * 0.0424;
        var shadowDy = -size * 0.0424;
        for (var s = 1; s <= 3; s += 1) {
          var f = s / 3;
          page.drawText(line, {
            x: x + shadowDx * f,
            y: baseline + shadowDy * f,
            size: size,
            font: font,
            color: shadowColor,
            opacity: 0.2
          });
        }
      }
      page.drawText(line, {
        x: x,
        y: baseline,
        size: size,
        font: font,
        color: mainColor
      });
    }
    return true;
  }

  async function prepareMergeEmbeddedFont(out) {
    if (!mergeState.fontBytes || !mergeState.fontBytes.length) return null;
    try {
      await ensureMergeFontkit();
      if (!window.fontkit) return null;
      out.registerFontkit(window.fontkit);
      try {
        return await out.embedFont(mergeState.fontBytes, { subset: true });
      } catch (subsetError) {
        return await out.embedFont(mergeState.fontBytes);
      }
    } catch (error) {
      if (window.console && console.warn) {
        console.warn("custom font embed failed", error);
      }
      return null;
    }
  }

  /* ------------------------- مؤشر التقدم الأنيق ------------------------- */
  var progressHideTimer = 0;

  function showMergeProgress(titleText, stageText) {
    window.clearTimeout(progressHideTimer);
    if (!els.mergeProgressOverlay) return;
    if (els.mergeProgressTitle) els.mergeProgressTitle.textContent = titleText || t("mergeProgressTitle");
    els.mergeProgressOverlay.classList.remove("is-done");
    els.mergeProgressOverlay.hidden = false;
    updateMergeProgress(4, stageText || t("mergeProgressReading"), 1);
  }

  function updateMergeProgress(percent, stageText, activeStep) {
    if (!els.mergeProgressOverlay) return;
    var pct = Math.max(0, Math.min(100, Math.round(percent || 0)));
    if (els.mergeProgressFill) els.mergeProgressFill.style.width = pct + "%";
    if (els.mergeProgressPct) els.mergeProgressPct.textContent = pct + "%";
    if (stageText != null && els.mergeProgressStage) {
      els.mergeProgressStage.textContent = stageText;
    }
    if (els.mergeProgressSteps && activeStep) {
      Array.prototype.forEach.call(
        els.mergeProgressSteps.querySelectorAll("[data-pstep]"),
        function (node) {
          var stepNo = Number(node.getAttribute("data-pstep"));
          node.classList.toggle("is-done", stepNo < activeStep || pct >= 100);
          node.classList.toggle("is-active", stepNo === activeStep && pct < 100);
        }
      );
    }
    if (pct >= 100) els.mergeProgressOverlay.classList.add("is-done");
  }

  function hideMergeProgress(immediate) {
    window.clearTimeout(progressHideTimer);
    if (!els.mergeProgressOverlay) return;
    if (immediate) {
      els.mergeProgressOverlay.hidden = true;
      els.mergeProgressOverlay.classList.remove("is-done");
      return;
    }
    progressHideTimer = window.setTimeout(function () {
      if (els.mergeProgressOverlay) {
        els.mergeProgressOverlay.hidden = true;
        els.mergeProgressOverlay.classList.remove("is-done");
      }
    }, 420);
  }

  /* جودة JPEG الموحّدة لطبقة الخلفية ورقعة العنوان المقصوصة على حدود 16px (MCU)
     لضمان دمج سلس تمامًا بدون أي أثر حواف وبسرعة تضمين embedJpg الفائقة */
  var MERGE_JPEG_QUALITY = 0.93;
  var MERGE_BG_CACHE_MAX = 8;
  var MERGE_TITLE_CACHE_MAX = 64;
  var mergeBgJpegCache = {};
  var mergeBgJpegOrder = [];
  var mergeTitleJpegCache = {};
  var mergeTitleJpegOrder = [];

  function putMergeBgCache(key, bytes) {
    if (!mergeBgJpegCache[key]) mergeBgJpegOrder.push(key);
    mergeBgJpegCache[key] = bytes;
    while (mergeBgJpegOrder.length > MERGE_BG_CACHE_MAX) {
      var oldest = mergeBgJpegOrder.shift();
      if (oldest) delete mergeBgJpegCache[oldest];
    }
  }

  function putMergeTitleCache(key, entry) {
    if (!mergeTitleJpegCache[key]) mergeTitleJpegOrder.push(key);
    mergeTitleJpegCache[key] = entry;
    while (mergeTitleJpegOrder.length > MERGE_TITLE_CACHE_MAX) {
      var oldest = mergeTitleJpegOrder.shift();
      if (oldest) delete mergeTitleJpegCache[oldest];
    }
  }

  /* يقص رقعة العنوان أفقيًا وعموديًا حول النص (والشعار إن وُجد) على حدود 16px
     وينسخ خلفية القالب المطابقة تحتها مباشرة لتصديرها كـ JPEG عالي الدقة (300DPI)
     مما يتفادى بطء فك وضغط PNG بـ JavaScript داخل pdf-lib ويسرّع التنزيل أضعافًا */
  function renderCroppedTitleLayer(canvas, artCanvas, artSize, design, title, fKey, opts, scale) {
    var k = Math.min(artSize.width / PREVIEW_W, artSize.height / PREVIEW_H);
    var ox = (artSize.width - PREVIEW_W * k) / 2;
    var oy = (artSize.height - PREVIEW_H * k) / 2;

    var fit = fitTitle(design, title, fKey, scale || 1, opts.bold, opts.wrap, opts);
    var linesCount = Math.max(1, (fit.lines && fit.lines.length) || 1);
    var blockH = linesCount * fit.lineH;
    var cx = design.cx || TITLE_CENTER_X;
    var widest = fit.widest > 0 ? fit.widest : (design.w || TITLE_MAX_W);

    var padX = Math.max(96, Math.ceil(fit.size * 0.95));
    var padY = Math.max(76, Math.ceil(fit.size * 0.85));
    var minX = cx - widest * 0.5 - padX;
    var maxX = cx + widest * 0.5 + padX;
    var minY = TITLE_CENTER_Y - blockH * 0.5 - padY;
    var maxY = TITLE_CENTER_Y + blockH * 0.5 + padY;

    if (opts.logo && opts.logo.width && opts.logo.height) {
      var startY = TITLE_CENTER_Y - ((linesCount - 1) * fit.lineH) / 2;
      var logoMaxH = 100;
      var logoTop = Math.max(10, startY - fit.lineH / 2 - 205 - logoMaxH - 30);
      minY = Math.min(minY, logoTop);
      minX = Math.min(minX, cx - 210);
      maxX = Math.max(maxX, cx + 210);
    }

    minX = Math.max(0, Math.floor(minX));
    maxX = Math.min(PREVIEW_W, Math.ceil(maxX));
    minY = Math.max(0, Math.floor(minY));
    maxY = Math.min(PREVIEW_H, Math.ceil(maxY));

    var rawLeft = Math.max(0, Math.floor(ox + minX * k));
    var rawRight = Math.min(artSize.width, Math.ceil(ox + maxX * k));
    var rawTop = Math.max(0, Math.floor(oy + minY * k));
    var rawBot = Math.min(artSize.height, Math.ceil(oy + maxY * k));

    /* محاذاة حدود القص على مضاعفات 16px (حجم كتلة MCU في JPEG 4:2:0) لمنع أي فرق لوني عند الحواف */
    var cropLeftPx = artSize.width >= 16 ? Math.min(artSize.width - 16, rawLeft & ~15) : 0;
    var cropTopPx = artSize.height >= 16 ? Math.min(artSize.height - 16, rawTop & ~15) : 0;
    var cropRightPx = Math.min(artSize.width, (rawRight + 15) & ~15);
    var cropBotPx = Math.min(artSize.height, (rawBot + 15) & ~15);
    var cropWpx = Math.max(16, Math.min(artSize.width - cropLeftPx, cropRightPx - cropLeftPx));
    var cropHpx = Math.max(16, Math.min(artSize.height - cropTopPx, cropBotPx - cropTopPx));

    canvas.width = cropWpx;
    canvas.height = cropHpx;

    var ctx = canvas.getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (artCanvas) {
      ctx.drawImage(artCanvas, cropLeftPx, cropTopPx, cropWpx, cropHpx, 0, 0, cropWpx, cropHpx);
    } else {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, cropWpx, cropHpx);
    }
    ctx.save();
    ctx.translate(ox - cropLeftPx, oy - cropTopPx);
    ctx.scale(k, k);
    paintTitle(ctx, design, title, fKey, scale || 1, opts);
    ctx.restore();

    return {
      cropLeftPx: cropLeftPx,
      cropTopPx: cropTopPx,
      cropWpx: cropWpx,
      cropHpx: cropHpx
    };
  }

  /* يبني الملف النهائي في الذاكرة بأقصى سرعة:
     - قراءة PDF بالتوازي مع تحميل القالب والخطوط وبسرعة تحليل عالية دون نسخ مصفوفة البايتات
     - تخزين مؤقت لطبقة الخلفية ورقعة كل عنوان (JPEG بدقة 300DPI ومحاذاة 16px) لتفادي بطء embedPng
     - إدراج صفحات الفواصل مباشرة داخل المستند الأصلي عبر insertPage وحفظ سريع بـ objectsPerTick مرتفع */
  async function buildMergedPdf(items, onProgress) {
    var report = function (pct, stage, step) {
      if (onProgress) onProgress(pct, stage, step);
    };

    report(8, t("mergeProgressReading"), 1);
    var PdfLib = await ensureMergePdfLib();
    var design = getDesign((els.mergeDesign && els.mergeDesign.value) || MERGE_DEFAULT_DESIGN);
    var fKey = fontKey(
      els.mergeFontSelect ? els.mergeFontSelect.value : state.font
    );
    var opts = mergeOptions();
    var loadOpts = {
      updateMetadata: false,
      parseSpeed: 2500
    };

    /* تشغيل قراءة ملف الرسالة بالتوازي مع التأكد من جاهزية القالب والخط */
    var loadedPair = await Promise.all([
      PdfLib.PDFDocument.load(mergeState.bytes, loadOpts),
      ensureArtAsync(design.n),
      ensureFontsLoaded(fKey, opts.bold)
    ]);
    var srcDoc = loadedPair[0];

    if (!artFull[design.n] && !artPreview[design.n]) {
      artState[design.n] = -1;
      await ensureArtAsync(design.n);
    }
    if (!artFull[design.n] && !artPreview[design.n]) {
      throw new Error("art missing");
    }

    report(18, t("mergeProgressReading"), 1);

    var srcPages = srcDoc.getPages();
    var total = srcPages.length;
    var pageBoxes = [];
    for (var pIdx = 0; pIdx < total; pIdx += 1) {
      pageBoxes.push(pdfPageSize(srcPages[pIdx]));
    }

    if (mergeState.embedMode !== "raster") {
      mergeState.embedMode = "raster";
      updateMergeFontUI();
    }

    var sequence = ensurePageSequence().slice();
    var dividerEntries = [];
    var blankCount = 0;
    for (var sIdx = 0; sIdx < sequence.length; sIdx += 1) {
      if (sequence[sIdx].kind === "divider") {
        dividerEntries.push({ seqIdx: sIdx, item: sequence[sIdx].item });
      } else if (sequence[sIdx].kind === "blank") {
        blankCount += 1;
      }
    }

    var resolveSeqPageBox = function (seqIndex) {
      for (var f = seqIndex + 1; f < sequence.length; f += 1) {
        if (sequence[f].kind === "original") {
          return pageBoxes[sequence[f].source - 1] || pageBoxes[0];
        }
      }
      for (var b = seqIndex - 1; b >= 0; b -= 1) {
        if (sequence[b].kind === "original") {
          return pageBoxes[sequence[b].source - 1] || pageBoxes[0];
        }
      }
      return pageBoxes[0];
    };

    var bgBytesBySizeKey = {};
    var artCanvasBySizeKey = {};
    var preparedBySeqIdx = {};

    var getArtCanvasForSize = function (sizeKey, sizeObj) {
      if (!artCanvasBySizeKey[sizeKey]) {
        var ac = document.createElement("canvas");
        ac.width = sizeObj.width;
        ac.height = sizeObj.height;
        paintMergeArtLayer(ac, design);
        artCanvasBySizeKey[sizeKey] = ac;
      }
      return artCanvasBySizeKey[sizeKey];
    };

    if (dividerEntries.length > 0) {
      report(24, t("mergeBuilding").replace("{i}", fmtNum(1)).replace("{n}", fmtNum(dividerEntries.length)), 2);

      /* تجهيز طبقة الخلفية (تُحفظ مؤقتًا لكل قالب ومقاس، وتُرمز مرة واحدة فقط) */
      var bgEncodePromises = [];
      for (var u = 0; u < dividerEntries.length; u += 1) {
        var uBox = resolveSeqPageBox(dividerEntries[u].seqIdx);
        var uSize = mergeLayerSize(uBox.width, uBox.height, MERGE_DPI);
        var sizeKey = uSize.width + "x" + uSize.height;
        if (!bgBytesBySizeKey[sizeKey]) {
          var bgCacheKey = design.n + ":" + sizeKey;
          if (mergeBgJpegCache[bgCacheKey]) {
            bgBytesBySizeKey[sizeKey] = mergeBgJpegCache[bgCacheKey];
          } else {
            bgBytesBySizeKey[sizeKey] = true; /* حاجز مؤقت لمنع التكرار */
            (function (sk, ck, sz) {
              var ac = getArtCanvasForSize(sk, sz);
              bgEncodePromises.push(
                canvasJpegBytes(ac, MERGE_JPEG_QUALITY).then(function (jpgBytes) {
                  putMergeBgCache(ck, jpgBytes);
                  bgBytesBySizeKey[sk] = jpgBytes;
                })
              );
            })(sizeKey, bgCacheKey, uSize);
          }
        }
      }

      /* فحص الفواصل المخزّنة مؤقتًا مسبقًا وتجميع ما يحتاج ترميزًا فقط */
      var uncachedTasks = [];
      var logoSig = opts.logo ? (mergeState.logoUrl || "logo") : "";
      for (var dIdx = 0; dIdx < dividerEntries.length; dIdx += 1) {
        var dInfo0 = dividerEntries[dIdx];
        var dItem0 = dInfo0.item;
        var pBox0 = resolveSeqPageBox(dInfo0.seqIdx);
        var aSize0 = mergeLayerSize(pBox0.width, pBox0.height, MERGE_DPI);
        var sKey0 = aSize0.width + "x" + aSize0.height;
        var dName0 = dItem0.name || t("mergeDividerFallback");
        var iOpts0 = {
          bold: opts.bold,
          color: opts.color,
          logo: opts.logo,
          wrap: dItem0.wrap || opts.wrap,
          customFamily: opts.customFamily
        };
        var iScale0 = itemDividerScale(dItem0);
        var patchCacheKey = [
          design.n,
          sKey0,
          fKey,
          iOpts0.customFamily || "",
          iOpts0.bold ? 1 : 0,
          iOpts0.color || "",
          iOpts0.wrap || "",
          iScale0,
          logoSig,
          dName0
        ].join("|");

        var cachedPatch = mergeTitleJpegCache[patchCacheKey];
        if (cachedPatch) {
          preparedBySeqIdx[dInfo0.seqIdx] = {
            item: dItem0,
            name: dName0,
            pageBox: pBox0,
            artSize: aSize0,
            sizeKey: sKey0,
            crop: cachedPatch.crop,
            titleJpg: cachedPatch.titleJpg
          };
        } else {
          uncachedTasks.push({
            seqIdx: dInfo0.seqIdx,
            item: dItem0,
            name: dName0,
            pageBox: pBox0,
            artSize: aSize0,
            sizeKey: sKey0,
            itemOpts: iOpts0,
            itemScale: iScale0,
            patchCacheKey: patchCacheKey
          });
        }
      }

      /* تجهيز رقع النصوص بدفعات متوازية (6 في آنٍ واحد) باستخدام ترميز JPEG السريع */
      if (uncachedTasks.length > 0) {
        var BATCH_SIZE = 6;
        var poolCount = Math.min(BATCH_SIZE, uncachedTasks.length);
        var titleCanvases = [];
        for (var tc = 0; tc < poolCount; tc += 1) {
          titleCanvases.push(document.createElement("canvas"));
        }

        var doneCount = dividerEntries.length - uncachedTasks.length;
        for (var bStart = 0; bStart < uncachedTasks.length; bStart += BATCH_SIZE) {
          var bEnd = Math.min(uncachedTasks.length, bStart + BATCH_SIZE);
          var batchPromises = [];

          for (var bIdx = bStart; bIdx < bEnd; bIdx += 1) {
            (function (task, slot) {
              var ac = getArtCanvasForSize(task.sizeKey, task.artSize);
              var c = titleCanvases[slot];
              var crop = renderCroppedTitleLayer(
                c,
                ac,
                task.artSize,
                design,
                task.name,
                fKey,
                task.itemOpts,
                task.itemScale
              );
              var p = canvasJpegBytes(c, MERGE_JPEG_QUALITY).then(function (jpgBytes) {
                putMergeTitleCache(task.patchCacheKey, { crop: crop, titleJpg: jpgBytes });
                preparedBySeqIdx[task.seqIdx] = {
                  item: task.item,
                  name: task.name,
                  pageBox: task.pageBox,
                  artSize: task.artSize,
                  sizeKey: task.sizeKey,
                  crop: crop,
                  titleJpg: jpgBytes
                };
              });
              batchPromises.push(p);
            })(uncachedTasks[bIdx], bIdx - bStart);
          }

          await Promise.all(batchPromises);
          doneCount += bEnd - bStart;
          var buildMsg = t("mergeBuilding")
            .replace("{i}", fmtNum(doneCount))
            .replace("{n}", fmtNum(dividerEntries.length));
          mergeSetStatus(buildMsg);
          report(24 + Math.round((doneCount / Math.max(1, dividerEntries.length)) * 54), buildMsg, 2);
        }
      }

      if (bgEncodePromises.length > 0) {
        await Promise.all(bgEncodePromises);
      }
    }

    report(82, t("mergeMerging"), 3);
    mergeSetStatus(t("mergeMerging"));

    var drawDividerOnto = function (dividerPage, bgImage, titleImage, prep) {
      var pageBox = prep.pageBox;
      dividerPage.drawImage(bgImage, {
        x: 0,
        y: 0,
        width: pageBox.width,
        height: pageBox.height
      });
      var cropLeftPt = (prep.crop.cropLeftPx / prep.artSize.width) * pageBox.width;
      var cropWPt = (prep.crop.cropWpx / prep.artSize.width) * pageBox.width;
      var cropTopPt = (prep.crop.cropTopPx / prep.artSize.height) * pageBox.height;
      var cropHPt = (prep.crop.cropHpx / prep.artSize.height) * pageBox.height;
      var pdfY = pageBox.height - cropTopPt - cropHPt;
      dividerPage.drawImage(titleImage, {
        x: cropLeftPt,
        y: pdfY,
        width: cropWPt,
        height: cropHPt
      });
    };

    var originalsInOrder = !isOriginalOrderChanged();
    var outline = [];
    var targetDoc = null;
    var usedInPlace = false;

    /* المسار الأسرع: إدراج الفواصل والصفحات البيضاء مباشرة داخل srcDoc طالما لم يتغيّر ترتيب الصفحات الأصلية */
    if (originalsInOrder) {
      try {
        var bgEmbeddedInPlace = {};
        var bgKeys = Object.keys(bgBytesBySizeKey);
        for (var kIdx = 0; kIdx < bgKeys.length; kIdx += 1) {
          bgEmbeddedInPlace[bgKeys[kIdx]] = await srcDoc.embedJpg(bgBytesBySizeKey[bgKeys[kIdx]]);
        }

        var outPos = 0;
        for (var iSeq = 0; iSeq < sequence.length; iSeq += 1) {
          var seqItem = sequence[iSeq];
          if (seqItem.kind === "divider") {
            var prep = preparedBySeqIdx[iSeq];
            var dividerPage =
              outPos >= srcDoc.getPageCount()
                ? srcDoc.addPage([prep.pageBox.width, prep.pageBox.height])
                : srcDoc.insertPage(outPos, [prep.pageBox.width, prep.pageBox.height]);
            outPos += 1;
            var titleImage = await srcDoc.embedJpg(prep.titleJpg);
            drawDividerOnto(dividerPage, bgEmbeddedInPlace[prep.sizeKey], titleImage, prep);
            outline.push({
              kind: "divider",
              name: prep.name,
              item: prep.item,
              page: prep.item.page
            });
          } else if (seqItem.kind === "blank") {
            var blankBox = resolveSeqPageBox(iSeq);
            if (outPos >= srcDoc.getPageCount()) {
              srcDoc.addPage([blankBox.width, blankBox.height]);
            } else {
              srcDoc.insertPage(outPos, [blankBox.width, blankBox.height]);
            }
            outPos += 1;
            outline.push({ kind: "blank", blankId: seqItem.blankId });
          } else {
            outPos += 1;
            outline.push({ kind: "original", source: seqItem.source });
          }
        }
        targetDoc = srcDoc;
        usedInPlace = true;
      } catch (inPlaceError) {
        if (window.console && console.warn) {
          console.warn("in-place insertPage fallback to copyPages", inPlaceError);
        }
        outline = [];
      }
    }

    /* مسار نسخ الصفحات بالترتيب المخصص (يُستخدم عند نقل أي صفحة أصلية أو كاحتياطي آمن) */
    if (!usedInPlace) {
      var fallbackSrc = originalsInOrder
        ? await PdfLib.PDFDocument.load(mergeState.bytes, loadOpts)
        : srcDoc;
      var out = await PdfLib.PDFDocument.create();
      var bgEmbeddedOut = {};
      var bgKeysOut = Object.keys(bgBytesBySizeKey);
      for (var ko = 0; ko < bgKeysOut.length; ko += 1) {
        bgEmbeddedOut[bgKeysOut[ko]] = await out.embedJpg(bgBytesBySizeKey[bgKeysOut[ko]]);
      }

      var copied = null;
      var bulk = true;
      try {
        var indices = [];
        for (var ci = 0; ci < total; ci += 1) indices.push(ci);
        copied = await out.copyPages(fallbackSrc, indices);
      } catch (copyErr) {
        bulk = false;
        copied = null;
      }

      for (var iSeq2 = 0; iSeq2 < sequence.length; iSeq2 += 1) {
        var seqItem2 = sequence[iSeq2];
        if (seqItem2.kind === "divider") {
          var prep2 = preparedBySeqIdx[iSeq2];
          var divPage2 = out.addPage([prep2.pageBox.width, prep2.pageBox.height]);
          var titleImg2 = await out.embedJpg(prep2.titleJpg);
          drawDividerOnto(divPage2, bgEmbeddedOut[prep2.sizeKey], titleImg2, prep2);
          outline.push({
            kind: "divider",
            name: prep2.name,
            item: prep2.item,
            page: prep2.item.page
          });
        } else if (seqItem2.kind === "blank") {
          var blankBox2 = resolveSeqPageBox(iSeq2);
          out.addPage([blankBox2.width, blankBox2.height]);
          outline.push({ kind: "blank", blankId: seqItem2.blankId });
        } else {
          var origIdx0 = seqItem2.source - 1;
          var copiedPage = bulk
            ? copied[origIdx0]
            : (await out.copyPages(fallbackSrc, [origIdx0]))[0];
          out.addPage(copiedPage);
          outline.push({ kind: "original", source: seqItem2.source });
        }
      }
      targetDoc = out;
    }

    report(93, t("mergeMerging"), 3);

    var bytes = await targetDoc.save({
      useObjectStreams: false,
      objectsPerTick: 2000,
      updateFieldAppearances: false,
      addDefaultPage: false
    });
    report(100, t("mergeProgressDone"), 3);

    return {
      bytes: bytes,
      outline: outline,
      pages: targetDoc.getPageCount(),
      dividers: dividerEntries.length,
      blanks: blankCount
    };
  }

  function mergedWordFileName() {
    var base = String(mergeState.fileName || "thesis").replace(/\.pdf$/i, "");
    return base + "-dividers.docx";
  }

  function orderedMergeItemsForWord() {
    if (Array.isArray(mergeState.pageSequence) && mergeState.pageSequence.length) {
      var seq = ensurePageSequence();
      var fromSeq = [];
      for (var i = 0; i < seq.length; i += 1) {
        if (seq[i].kind === "divider" && seq[i].item && cleanTitle(seq[i].item.name)) {
          fromSeq.push(seq[i].item);
        }
      }
      mergeState.items.forEach(function (item) {
        if (item && cleanTitle(item.name) && fromSeq.indexOf(item) < 0) {
          fromSeq.push(item);
        }
      });
      return fromSeq;
    }
    return mergeState.items
      .map(function (item, idx) { return { item: item, idx: idx }; })
      .sort(function (a, b) {
        var pa = a.item && a.item.page != null ? a.item.page : 999999;
        var pb = b.item && b.item.page != null ? b.item.page : 999999;
        return (pa - pb) || (a.idx - b.idx);
      })
      .map(function (entry) { return entry.item; })
      .filter(function (item) { return item && cleanTitle(item.name); });
  }

  /* تنزيل الفواصل المرتّبة داخل الرسالة كملف Word منفصل قابل للتعديل */
  async function downloadMergeWord() {
    if (mergeState.busy) return;
    var ordered = orderedMergeItemsForWord();
    if (!ordered.length) {
      showToast(t("mergeWordNoItems"));
      return;
    }

    var design = getDesign((els.mergeDesign && els.mergeDesign.value) || MERGE_DEFAULT_DESIGN);
    var fKey = fontKey(els.mergeFontSelect ? els.mergeFontSelect.value : state.font);
    var opts = mergeOptions();
    var titles = ordered.map(function (item) { return item.name; });
    var itemOptsList = ordered.map(function (item) {
      return {
        scale: itemDividerScale(item),
        bold: opts.bold,
        wrap: item.wrap || opts.wrap,
        color: opts.color,
        logo: opts.logo,
        customFamily: opts.customFamily
      };
    });

    setMergeBusy(true);
    setPreviewBusy(true);
    var prepText = t("mergeWordPrep").replace("{n}", fmtNum(ordered.length));
    showMergeProgress(t("mergeProgressWordTitle"), prepText);

    try {
      updateMergeProgress(35, prepText, 2);
      await ensureFontsLoaded(fKey, opts.bold);

      var savedEditable = false;
      try {
        var tplBytes = await fetchWordTemplate(design.n);
        updateMergeProgress(65, prepText, 2);
        var entries = await unzipEntries(tplBytes);
        var documentEntry = null;
        for (var i = 0; i < entries.length; i += 1) {
          if (entries[i].name === "word/document.xml") {
            documentEntry = entries[i];
            break;
          }
        }
        if (!documentEntry) throw new Error("document missing");

        var xml = new TextDecoder("utf-8").decode(documentEntry.data);
        var editableXml = buildEditableDocumentXml(xml, titles, design, fKey, itemOptsList);
        updateMergeProgress(92, t("mergeProgressDone"), 3);
        saveBlob(buildEditableDocx(entries, editableXml), mergedWordFileName());
        savedEditable = true;
      } catch (editableErr) {
        if (window.console && console.warn) {
          console.warn("Merge Word editable path failed:", editableErr);
        }
        var imgBlob = await buildImageWord(titles, design, fKey, itemOptsList);
        updateMergeProgress(95, t("mergeProgressDone"), 3);
        saveBlob(imgBlob, mergedWordFileName());
      }

      updateMergeProgress(100, t("mergeProgressDone"), 3);
      var msg = savedEditable
        ? t("mergeWordDone").replace("{n}", fmtNum(ordered.length))
        : t("toastWordImages");
      showToast(msg);
      mergeSetStatus(msg, "ok");
      if (previewState.open) setPreviewStatus(msg, "ok");
      hideMergeProgress(false);
    } catch (error) {
      hideMergeProgress(true);
      showToast(t("toastWordFail"));
    } finally {
      setMergeBusy(false);
      setPreviewBusy(false);
    }
  }

  async function downloadMergedPdf() {
    if (mergeState.busy) return;

    var items = mergeItemsOrToast();
    if (!items) return;

    var token = ++mergeState.mergeToken;
    setMergeBusy(true);
    showMergeProgress(t("mergeProgressTitle"), t("mergeProgressReading"));

    try {
      var result = await buildMergedPdf(items, function (pct, stage, step) {
        if (token === mergeState.mergeToken) {
          updateMergeProgress(pct, stage, step);
        }
      });
      if (token !== mergeState.mergeToken) return;

      savePdfBytes(result.bytes, mergedFileName());
      var doneText = formatMergeDoneMessage(result.dividers, result.blanks || 0, result.pages);
      mergeSetStatus(doneText, "ok");
      hideMergeProgress(false);
    } catch (error) {
      hideMergeProgress(true);
      if (window.console && console.error) console.error("merge failed", error);
      var message = mergeErrorMessage(error);
      showToast(message);
      mergeSetStatus(message, "error");
    } finally {
      if (token === mergeState.mergeToken) setMergeBusy(false);
    }
  }

  /* ------------------------- معاينة الملف النهائي التفاعلية ------------------------- */
  function setPreviewStatus(text, tone) {
    if (!els.mergePreviewStatus) return;
    els.mergePreviewStatus.textContent = text || "";
    els.mergePreviewStatus.className =
      "cb-merge-status cb-modal-status" + (tone ? " is-" + tone : "");
  }

  function setPreviewBusy(busy) {
    [els.mergePreviewRefresh, els.mergePreviewDownload, els.mergePreviewDownloadWord].forEach(function (btn) {
      if (btn) btn.disabled = busy;
    });
  }

  function clampPreviewPage(page) {
    var max = Math.max(1, mergeState.pageCount || 1);
    var num = Math.round(Number(page) || 1);
    if (!isFinite(num) || num < 1) return 1;
    if (num > max) return max;
    return num;
  }

  function isCardViewMode() {
    return previewState.mode === "grid" || previewState.mode === "spread";
  }

  function buildPreviewOutline() {
    var seq = ensurePageSequence();
    var outline = [];
    for (var i = 0; i < seq.length; i += 1) {
      var s = seq[i];
      if (s.kind === "divider") {
        /* حساب مجموعة الفواصل المتتالية مباشرة في التسلسل */
        var runStart = i;
        while (runStart > 0 && seq[runStart - 1].kind === "divider") runStart -= 1;
        var runEnd = i;
        while (runEnd + 1 < seq.length && seq[runEnd + 1].kind === "divider") runEnd += 1;
        outline.push({
          id: s.id,
          kind: "divider",
          item: s.item,
          name: (s.item && s.item.name) || t("mergeDividerFallback"),
          page: s.item ? s.item.page : 1,
          groupSize: runEnd - runStart + 1,
          groupPos: i - runStart
        });
      } else if (s.kind === "blank") {
        outline.push({
          id: s.id,
          kind: "blank",
          blankId: s.blankId
        });
      } else {
        outline.push({
          id: s.id,
          kind: "original",
          source: s.source
        });
      }
    }
    return outline;
  }

  function computeVisibleOutlineIndices(outline) {
    var out = [];
    if (!outline.length) return out;
    if (previewState.filter === "dividers") {
      outline.forEach(function (entry, idx) {
        if (entry.kind === "divider") out.push(idx);
      });
      return out;
    }
    if (previewState.filter === "around") {
      var keep = {};
      var hasAny = false;
      outline.forEach(function (entry, idx) {
        if (entry.kind !== "divider" && entry.kind !== "blank") return;
        hasAny = true;
        for (var k = Math.max(0, idx - 2); k <= Math.min(outline.length - 1, idx + 2); k += 1) {
          keep[k] = 1;
        }
      });
      if (!hasAny) {
        for (var a = 0; a < outline.length; a += 1) out.push(a);
        return out;
      }
      for (var i = 0; i < outline.length; i += 1) {
        if (keep[i]) out.push(i);
      }
      return out;
    }
    for (var j = 0; j < outline.length; j += 1) out.push(j);
    return out;
  }

  function findOutlineIndexForEntryId(outline, entryId) {
    if (!entryId || !outline) return -1;
    for (var i = 0; i < outline.length; i += 1) {
      if (outline[i].id === entryId) return i;
    }
    return -1;
  }

  function paintBlankPageCanvas(canvas, targetWidth, thumbEl, setCssSize) {
    if (!canvas) return;
    var base = mergeState.pageSize || { width: 595, height: 842 };
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var cssW = Math.max(160, targetWidth || 340);
    var cssH = Math.max(1, Math.round(cssW * (base.height / Math.max(1, base.width))));
    canvas.width = Math.min(1800, Math.round(cssW * dpr));
    canvas.height = Math.max(1, Math.round(canvas.width * (base.height / Math.max(1, base.width))));
    if (setCssSize) {
      canvas.style.width = cssW + "px";
      canvas.style.height = cssH + "px";
    } else {
      canvas.style.width = "";
      canvas.style.height = "";
    }
    var ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    if (thumbEl) thumbEl.classList.remove("is-loading");
  }

  function findOutlineIndexForItem(outline, item) {
    if (!item || !outline) return -1;
    for (var i = 0; i < outline.length; i += 1) {
      if (outline[i].kind === "divider" && outline[i].item === item) return i;
    }
    return -1;
  }

  function findOutlineIndexForOriginalPage(outline, pageNo) {
    if (!outline) return -1;
    for (var i = 0; i < outline.length; i += 1) {
      if (outline[i].kind === "original" && outline[i].source === pageNo) return i;
    }
    return -1;
  }

  function paintDividerHighRes(canvas, item, targetWidth, thumbEl) {
    if (!canvas || !item) return;
    var design = getDesign(els.mergeDesign ? els.mergeDesign.value : state.tpl);
    var fKey = fontKey(els.mergeFontSelect ? els.mergeFontSelect.value : state.font);
    var opts = mergeOptions();
    var itemOpts = {
      bold: opts.bold,
      color: opts.color,
      logo: opts.logo,
      wrap: item.wrap || opts.wrap,
      customFamily: opts.customFamily
    };
    var itemScale = itemDividerScale(item);
    var title = item.name || t("mergeDividerFallback");
    var base = mergeState.pageSize || { width: 595, height: 842 };
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var cssW = Math.max(240, targetWidth || 380);
    var pxW = Math.min(1800, Math.round(cssW * dpr));
    var pxH = Math.max(1, Math.round(pxW * (base.height / Math.max(1, base.width))));

    Promise.all([ensureArtAsync(design.n), ensureFontsLoaded(fKey, opts.bold)]).then(function () {
      canvas.width = pxW;
      canvas.height = pxH;
      paintMergeArtLayer(canvas, design);
      var layerCtx = mergeLayerContext(canvas);
      paintTitle(layerCtx, design, title, fKey, itemScale, itemOpts);
      layerCtx.restore();
      if (thumbEl) thumbEl.classList.remove("is-loading");
    });
  }

  var readerRenderTask = null;
  var readerPrefetchTask = null;
  var readerBufferCanvas = null;
  var readerTextTask = null;
  var readerTextToken = 0;
  var PREVIEW_THUMB_CACHE_MAX = 260;
  var PREVIEW_READER_CACHE_MAX = 8;
  var PREVIEW_TEXT_CACHE_MAX = 120;
  var PREVIEW_RENDER_CONCURRENCY = Math.min(
    4,
    Math.max(3, Math.floor(((typeof navigator !== "undefined" && navigator.hardwareConcurrency) || 4) / 2) + 1)
  );

  function clearPreviewThumbCache() {
    previewState.thumbCache = {};
    previewState.thumbCacheOrder = [];
    previewState.readerCache = {};
    previewState.readerCacheOrder = [];
    previewState.textCache = {};
    previewState.textCacheOrder = [];
    previewState.textPending = {};
  }

  function cancelActiveGridJobs() {
    var active = previewState.activeJobs || [];
    for (var i = 0; i < active.length; i += 1) {
      var job = active[i];
      if (job && job.cancel) {
        try { job.cancel(); } catch (e) { /* تجاهل */ }
      }
    }
    previewState.activeJobs = [];
  }

  function cancelReaderPrefetch() {
    if (readerPrefetchTask && typeof readerPrefetchTask.cancel === "function") {
      try { readerPrefetchTask.cancel(); } catch (e) { /* تجاهل */ }
    }
    readerPrefetchTask = null;
  }

  function resetGridRenderQueue() {
    previewState.gridGeneration += 1;
    cancelActiveGridJobs();
    for (var i = 0; i < previewState.renderQueue.length; i += 1) {
      var q = previewState.renderQueue[i];
      if (q && q.built) {
        q.built.queued = false;
      }
    }
    previewState.renderQueue = [];
    if (previewState.scrollIdleTimer) {
      window.clearTimeout(previewState.scrollIdleTimer);
      previewState.scrollIdleTimer = 0;
    }
    if (previewState.prefetchTimer) {
      window.clearTimeout(previewState.prefetchTimer);
      previewState.prefetchTimer = 0;
    }
    if (previewState.spreadUpgradeTimer) {
      window.clearTimeout(previewState.spreadUpgradeTimer);
      previewState.spreadUpgradeTimer = 0;
    }
    previewState.isScrolling = false;
  }

  function touchLruKey(order, key) {
    var idx = order.indexOf(key);
    if (idx >= 0) {
      if (idx !== order.length - 1) {
        order.splice(idx, 1);
        order.push(key);
      }
    } else {
      order.push(key);
    }
  }

  /* كاش موحّد حسب رقم الصفحة الأصلية ومستقل عن وضع العرض أو الحجم
     حتى لا يُعاد رندر الصفحات عند التبديل بين الشبكة والصفحتين والأحجام أو إعادة فتح المعاينة */
  function getCachedThumb(pageNo) {
    var key = String(pageNo);
    var entry = previewState.thumbCache[key] || null;
    if (entry) {
      touchLruKey(previewState.thumbCacheOrder, key);
    }
    return entry;
  }

  function putCachedThumb(pageNo, sourceCanvas, reuseAsOwnCanvas) {
    if (!sourceCanvas || !sourceCanvas.width || !sourceCanvas.height) return;
    var key = String(pageNo);
    var existing = previewState.thumbCache[key];
    if (existing && existing.width > sourceCanvas.width) {
      touchLruKey(previewState.thumbCacheOrder, key);
      return;
    }
    var storedCanvas = sourceCanvas;
    if (!reuseAsOwnCanvas) {
      storedCanvas = document.createElement("canvas");
      storedCanvas.width = sourceCanvas.width;
      storedCanvas.height = sourceCanvas.height;
      var cctx = storedCanvas.getContext("2d", { alpha: false });
      if (!cctx) return;
      cctx.fillStyle = "#ffffff";
      cctx.fillRect(0, 0, storedCanvas.width, storedCanvas.height);
      cctx.drawImage(sourceCanvas, 0, 0);
    }
    previewState.thumbCache[key] = {
      canvas: storedCanvas,
      width: storedCanvas.width,
      height: storedCanvas.height
    };
    touchLruKey(previewState.thumbCacheOrder, key);
    while (previewState.thumbCacheOrder.length > PREVIEW_THUMB_CACHE_MAX) {
      var oldest = previewState.thumbCacheOrder.shift();
      if (oldest) delete previewState.thumbCache[oldest];
    }
  }

  function getCachedReaderPage(pageNo, targetPxW) {
    var key = String(pageNo);
    var entry = previewState.readerCache[key] || null;
    if (entry && entry.width >= Math.round(targetPxW * 0.9)) {
      touchLruKey(previewState.readerCacheOrder, key);
      return entry;
    }
    return null;
  }

  function putCachedReaderPage(pageNo, sourceCanvas) {
    if (!sourceCanvas || !sourceCanvas.width || !sourceCanvas.height) return;
    var key = String(pageNo);
    var copy = document.createElement("canvas");
    copy.width = sourceCanvas.width;
    copy.height = sourceCanvas.height;
    var ctx = copy.getContext("2d", { alpha: false });
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, copy.width, copy.height);
    ctx.drawImage(sourceCanvas, 0, 0);
    previewState.readerCache[key] = {
      canvas: copy,
      width: copy.width,
      height: copy.height
    };
    touchLruKey(previewState.readerCacheOrder, key);
    while (previewState.readerCacheOrder.length > PREVIEW_READER_CACHE_MAX) {
      var oldest = previewState.readerCacheOrder.shift();
      if (oldest) delete previewState.readerCache[oldest];
    }
  }

  /* ========================================================================
     طبقة النص القابلة للتحديد والنسخ بالماوس فوق صفحات PDF أثناء المعاينة
     ======================================================================== */
  function cleanSelectedPdfText(raw) {
    var text = mergeNfkc(raw);
    return text
      .replace(/\r\n?/g, "\n")
      .split("\n")
      .map(function (line) {
        return line.replace(/\s+/g, " ").trim();
      })
      .filter(Boolean)
      .join(" ");
  }

  function getCachedPageTextData(pageNo) {
    var doc = previewState.doc;
    if (!doc || !pageNo) return Promise.resolve(null);
    var key = String(pageNo);
    var cached = previewState.textCache[key];
    if (cached) {
      touchLruKey(previewState.textCacheOrder, key);
      return Promise.resolve(cached);
    }
    if (previewState.textPending[key]) {
      return previewState.textPending[key];
    }
    var reqDoc = doc;
    var p = reqDoc
      .getPage(pageNo)
      .then(function (page) {
        var baseViewport = page.getViewport({ scale: 1 });
        return page.getTextContent().then(function (textContent) {
          var entry = {
            textContent: textContent,
            baseViewport: baseViewport
          };
          if (previewState.doc === reqDoc) {
            previewState.textCache[key] = entry;
            touchLruKey(previewState.textCacheOrder, key);
            while (previewState.textCacheOrder.length > PREVIEW_TEXT_CACHE_MAX) {
              var oldest = previewState.textCacheOrder.shift();
              if (oldest) delete previewState.textCache[oldest];
            }
          }
          return entry;
        });
      })
      .catch(function () {
        return null;
      })
      .finally(function () {
        if (previewState.textPending[key] === p) {
          delete previewState.textPending[key];
        }
      });
    previewState.textPending[key] = p;
    return p;
  }

  function renderPdfTextLayerInto(container, pageNo, textContent, viewport, isValidFn) {
    if (
      !container ||
      !textContent ||
      !viewport ||
      !window.pdfjsLib ||
      typeof window.pdfjsLib.renderTextLayer !== "function"
    ) {
      return { task: null, promise: Promise.resolve(false) };
    }
    container.innerHTML = "";
    container.setAttribute("dir", "ltr");
    container.setAttribute("data-orig-page", String(pageNo));
    container.style.setProperty("--scale-factor", String(viewport.scale));

    var task = null;
    try {
      task = window.pdfjsLib.renderTextLayer({
        textContentSource: textContent,
        container: container,
        viewport: viewport,
        textDivs: []
      });
    } catch (e) {
      return { task: null, promise: Promise.resolve(false) };
    }

    var donePromise = task.promise
      .then(function () {
        if (isValidFn && !isValidFn()) return false;
        var eoc = document.createElement("div");
        eoc.className = "endOfContent";
        container.appendChild(eoc);
        return true;
      })
      .catch(function () {
        return false;
      });
    return { task: task, promise: donePromise };
  }

  function syncCardTextLayerBox(built) {
    if (!built || !built.textHost || !built.textLayer || !built.thumb || !built.textBaseViewport) {
      return null;
    }
    var thumbW = built.thumb.clientWidth;
    var thumbH = built.thumb.clientHeight;
    if (thumbW < 40 || thumbH < 40) return null;
    var base = built.textBaseViewport;
    var scale = Math.min(thumbW / Math.max(1, base.width), thumbH / Math.max(1, base.height));
    if (!isFinite(scale) || scale <= 0) return null;
    var pageW = base.width * scale;
    var pageH = base.height * scale;
    var left = (thumbW - pageW) * 0.5;
    var top = (thumbH - pageH) * 0.5;

    built.textHost.style.left = left + "px";
    built.textHost.style.top = top + "px";
    built.textHost.style.width = pageW + "px";
    built.textHost.style.height = pageH + "px";
    built.textLayer.style.setProperty("--scale-factor", String(scale));
    return { scale: scale, width: pageW, height: pageH };
  }

  function ensureCardTextLayer(built) {
    if (
      !built ||
      !built.textHost ||
      !built.textLayer ||
      !built.entry ||
      built.entry.kind !== "original"
    ) {
      return;
    }
    if (!previewState.open || !isCardViewMode() || !built.card || !built.card.isConnected) {
      return;
    }
    if (previewState.mode === "spread" && (previewState.spreadZoom || 1) <= 0.6) {
      return;
    }
    var pageNo = built.entry.source;
    if (built.textRenderedPage === pageNo && built.textBaseViewport) {
      syncCardTextLayerBox(built);
      return;
    }
    if (built.textLoading) return;
    built.textLoading = true;
    var gen = previewState.gridGeneration;

    getCachedPageTextData(pageNo).then(function (data) {
      built.textLoading = false;
      if (
        !data ||
        gen !== previewState.gridGeneration ||
        !previewState.open ||
        !isCardViewMode() ||
        !built.card ||
        !built.card.isConnected
      ) {
        return;
      }
      if (previewState.mode === "spread" && (previewState.spreadZoom || 1) <= 0.6) {
        return;
      }
      built.textBaseViewport = data.baseViewport;
      var box = syncCardTextLayerBox(built);
      if (!box) return;
      var viewport = data.baseViewport.clone({ scale: box.scale });
      if (built.textTask && typeof built.textTask.cancel === "function") {
        try { built.textTask.cancel(); } catch (e) { /* تجاهل */ }
      }
      var res = renderPdfTextLayerInto(
        built.textLayer,
        pageNo,
        data.textContent,
        viewport,
        function () {
          return (
            gen === previewState.gridGeneration &&
            previewState.open &&
            isCardViewMode() &&
            built.card &&
            built.card.isConnected
          );
        }
      );
      built.textTask = res.task;
      res.promise.then(function (ok) {
        if (built.textTask === res.task) built.textTask = null;
        if (ok && gen === previewState.gridGeneration) {
          built.textRenderedPage = pageNo;
          syncCardTextLayerBox(built);
        }
      });
    });
  }

  function syncAllCardTextLayerBoxes() {
    if (!previewState.open || !isCardViewMode()) return;
    var cards = previewState.builtCards || [];
    var allowText = !(previewState.mode === "spread" && (previewState.spreadZoom || 1) <= 0.6);
    for (var i = 0; i < cards.length; i += 1) {
      var b = cards[i];
      if (!b || !b.entry || b.entry.kind !== "original") continue;
      if (b.textRenderedPage === b.entry.source && b.textBaseViewport) {
        syncCardTextLayerBox(b);
      } else if (allowText && b.inView && b.renderedWidth > 0) {
        ensureCardTextLayer(b);
      }
    }
  }

  function clearReaderTextLayer() {
    readerTextToken += 1;
    if (readerTextTask && typeof readerTextTask.cancel === "function") {
      try { readerTextTask.cancel(); } catch (e) { /* تجاهل */ }
    }
    readerTextTask = null;
    if (els.mergePreviewReaderTextLayer) {
      els.mergePreviewReaderTextLayer.innerHTML = "";
      els.mergePreviewReaderTextLayer.hidden = true;
      els.mergePreviewReaderTextLayer.removeAttribute("data-orig-page");
      els.mergePreviewReaderTextLayer.removeAttribute("data-main-rotation");
      els.mergePreviewReaderTextLayer.style.width = "";
      els.mergePreviewReaderTextLayer.style.height = "";
      els.mergePreviewReaderTextLayer.style.removeProperty("--scale-factor");
    }
    if (els.mergePreviewReaderPage) {
      els.mergePreviewReaderPage.style.width = "";
      els.mergePreviewReaderPage.style.height = "";
    }
  }

  function renderReaderTextLayer(pageNo, targetCssW, renderToken) {
    var layer = els.mergePreviewReaderTextLayer;
    if (!layer || !pageNo) return;
    if (readerTextTask && typeof readerTextTask.cancel === "function") {
      try { readerTextTask.cancel(); } catch (e) { /* تجاهل */ }
      readerTextTask = null;
    }
    var myTextToken = ++readerTextToken;
    layer.innerHTML = "";
    layer.hidden = true;

    getCachedPageTextData(pageNo).then(function (data) {
      if (
        !data ||
        myTextToken !== readerTextToken ||
        renderToken !== previewState.renderToken ||
        !previewState.open ||
        previewState.mode !== "reader"
      ) {
        return;
      }
      var cssScale = targetCssW / Math.max(1, data.baseViewport.width);
      var viewport = data.baseViewport.clone({ scale: cssScale });
      var wPx = Math.max(1, Math.round(viewport.width));
      var hPx = Math.max(1, Math.round(viewport.height));
      if (els.mergePreviewReaderPage) {
        els.mergePreviewReaderPage.style.width = wPx + "px";
        els.mergePreviewReaderPage.style.height = hPx + "px";
      }
      if (els.mergePreviewReaderCanvas) {
        els.mergePreviewReaderCanvas.style.width = wPx + "px";
        els.mergePreviewReaderCanvas.style.height = hPx + "px";
      }
      layer.hidden = false;
      var res = renderPdfTextLayerInto(
        layer,
        pageNo,
        data.textContent,
        viewport,
        function () {
          return (
            myTextToken === readerTextToken &&
            renderToken === previewState.renderToken &&
            previewState.open &&
            previewState.mode === "reader"
          );
        }
      );
      readerTextTask = res.task;
      res.promise.then(function () {
        if (readerTextTask === res.task) readerTextTask = null;
      });
    });
  }

  function findSelectionTextLayer(sel) {
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed || !els.mergePreviewModal) return null;
    var range = sel.getRangeAt(0);
    var node = range.commonAncestorContainer;
    var el = node && node.nodeType === 1 ? node : (node ? node.parentElement : null);
    if (!el || !el.closest) return null;
    var layer = el.closest(".cb-pv-text-layer");
    if (layer && els.mergePreviewModal.contains(layer)) return layer;
    var aEl = sel.anchorNode && (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement);
    var fEl = sel.focusNode && (sel.focusNode.nodeType === 1 ? sel.focusNode : sel.focusNode.parentElement);
    var aLayer = aEl && aEl.closest ? aEl.closest(".cb-pv-text-layer") : null;
    var fLayer = fEl && fEl.closest ? fEl.closest(".cb-pv-text-layer") : null;
    if (aLayer && aLayer === fLayer && els.mergePreviewModal.contains(aLayer)) {
      return aLayer;
    }
    return null;
  }

  function hidePreviewSelBar() {
    if (previewState.selBarTimer) {
      window.clearTimeout(previewState.selBarTimer);
      previewState.selBarTimer = 0;
    }
    previewState.selBarText = "";
    previewState.selBarPage = 0;
    if (els.mergePreviewSelBar) {
      els.mergePreviewSelBar.hidden = true;
    }
  }

  function copyTextToClipboard(text) {
    if (!text) return Promise.resolve(false);
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      return navigator.clipboard.writeText(text).then(
        function () { return true; },
        function () { return fallbackCopyText(text); }
      );
    }
    return Promise.resolve(fallbackCopyText(text));
  }

  function fallbackCopyText(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      ta.style.left = "-9999px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return !!ok;
    } catch (e) {
      return false;
    }
  }

  function updatePreviewSelBar() {
    var bar = els.mergePreviewSelBar;
    if (!bar || !previewState.open || previewDragState.dragging) {
      hidePreviewSelBar();
      return;
    }
    var sel = window.getSelection ? window.getSelection() : null;
    var layer = findSelectionTextLayer(sel);
    if (!layer) {
      hidePreviewSelBar();
      return;
    }
    var cleaned = cleanSelectedPdfText(sel.toString());
    if (!cleaned) {
      hidePreviewSelBar();
      return;
    }
    var pageNo = Number(layer.getAttribute("data-orig-page")) || 0;
    if (!pageNo) {
      hidePreviewSelBar();
      return;
    }
    var rect = null;
    try {
      rect = sel.getRangeAt(0).getBoundingClientRect();
    } catch (e) {
      rect = null;
    }
    if (!rect || (rect.width === 0 && rect.height === 0)) {
      hidePreviewSelBar();
      return;
    }

    previewState.selBarText = cleaned;
    previewState.selBarPage = pageNo;
    if (els.mergePreviewSelAddLabel) {
      els.mergePreviewSelAddLabel.textContent = t("mergePreviewSelAddPage").replace(
        "{n}",
        fmtNum(pageNo)
      );
    }

    bar.hidden = false;
    var barW = bar.offsetWidth || 240;
    var barH = bar.offsetHeight || 38;
    var pad = 10;
    var left = rect.left + rect.width * 0.5 - barW * 0.5;
    left = Math.max(pad, Math.min(window.innerWidth - barW - pad, left));
    var top = rect.top - barH - 8;
    if (top < pad) {
      top = Math.min(window.innerHeight - barH - pad, rect.bottom + 8);
    }
    bar.style.left = Math.round(left) + "px";
    bar.style.top = Math.round(top) + "px";
  }

  function schedulePreviewSelBarUpdate() {
    if (!previewState.open) {
      hidePreviewSelBar();
      return;
    }
    if (previewState.selBarTimer) window.clearTimeout(previewState.selBarTimer);
    previewState.selBarTimer = window.setTimeout(function () {
      previewState.selBarTimer = 0;
      updatePreviewSelBar();
    }, 55);
  }

  var activeEndOfContentEl = null;

  function initPreviewTextSelection() {
    if (!els.mergePreviewModal) return;

    els.mergePreviewModal.addEventListener("mousedown", function (event) {
      if (!previewState.open) return;
      var target = event.target;
      if (!target || !target.closest) return;
      if (target.closest(".cb-pv-sel-bar")) return;
      var layer = target.closest(".cb-pv-text-layer");
      if (layer) {
        var eoc = layer.querySelector(".endOfContent");
        if (eoc) {
          eoc.classList.add("active");
          activeEndOfContentEl = eoc;
        }
      }
    });

    window.addEventListener("mouseup", function () {
      if (activeEndOfContentEl) {
        activeEndOfContentEl.classList.remove("active");
        activeEndOfContentEl = null;
      }
      if (previewState.open) {
        schedulePreviewSelBarUpdate();
      }
    });

    document.addEventListener("selectionchange", function () {
      if (!previewState.open) return;
      schedulePreviewSelBarUpdate();
    });

    document.addEventListener("copy", function (event) {
      if (!previewState.open) return;
      var sel = window.getSelection ? window.getSelection() : null;
      var layer = findSelectionTextLayer(sel);
      if (!layer) return;
      var cleaned = cleanSelectedPdfText(sel.toString());
      if (cleaned && event.clipboardData) {
        event.clipboardData.setData("text/plain", cleaned);
        event.preventDefault();
      }
    });

    if (els.mergePreviewSelBar) {
      var keepSel = function (event) {
        event.preventDefault();
        event.stopPropagation();
      };
      els.mergePreviewSelBar.addEventListener("mousedown", keepSel);
      els.mergePreviewSelBar.addEventListener("pointerdown", keepSel);
    }

    if (els.mergePreviewSelCopy) {
      els.mergePreviewSelCopy.addEventListener("click", function () {
        var text = previewState.selBarText;
        if (!text) return;
        copyTextToClipboard(text).then(function (ok) {
          showToast(ok ? t("mergePreviewSelCopied") : t("mergePreviewSelCopyFail"));
        });
        hidePreviewSelBar();
      });
    }

    if (els.mergePreviewSelAdd) {
      els.mergePreviewSelAdd.addEventListener("click", function () {
        var text = previewState.selBarText;
        var pageNo = previewState.selBarPage;
        if (!text || !pageNo) return;
        if (window.getSelection) {
          try { window.getSelection().removeAllRanges(); } catch (e) { /* تجاهل */ }
        }
        hidePreviewSelBar();
        addDividerInPreview(text, pageNo, null);
      });
    }

    if (els.mergePreviewReaderCanvasWrap) {
      els.mergePreviewReaderCanvasWrap.addEventListener(
        "scroll",
        function () {
          hidePreviewSelBar();
        },
        { passive: true }
      );
    }

    var resizeSyncTimer = 0;
    window.addEventListener("resize", function () {
      if (!previewState.open) return;
      hidePreviewSelBar();
      if (resizeSyncTimer) window.clearTimeout(resizeSyncTimer);
      resizeSyncTimer = window.setTimeout(function () {
        resizeSyncTimer = 0;
        if (!previewState.open) return;
        if (isCardViewMode()) {
          syncAllCardTextLayerBoxes();
        }
      }, 120);
    });
  }

  /* حساب دقة البكسل الفعلية المناسبة للمصغّرة حسب العرض الحقيقي على الشاشة
     (تقلّل عدد البكسلات المرسومة 3–10 مرات مع الحفاظ على وضوح النص) */
  function computeThumbPixelWidth(mode, sizeKey, thumbEl) {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var measuredW = thumbEl && thumbEl.clientWidth ? thumbEl.clientWidth : 0;

    if (mode === "spread") {
      var z = previewState.spreadZoom || 1;
      var fallbackW = z <= 0.40 ? 175 : (z <= 0.60 ? 235 : (z <= 0.80 ? 330 : 440));
      var cssW = measuredW > 40 ? measuredW : fallbackW;
      return Math.max(200, Math.min(680, Math.round(cssW * dpr)));
    }

    var gridFallback = sizeKey === "lg" ? 360 : (sizeKey === "sm" ? 175 : 250);
    var gridCssW = measuredW > 40 ? measuredW : gridFallback;
    var maxCap = sizeKey === "lg" ? 560 : (sizeKey === "sm" ? 270 : 400);
    var minCap = sizeKey === "lg" ? 360 : (sizeKey === "sm" ? 190 : 260);
    return Math.max(minCap, Math.min(maxCap, Math.round(gridCssW * dpr)));
  }

  function blitCanvasFromCache(targetCanvas, cachedCanvas, thumbEl) {
    if (!targetCanvas || !cachedCanvas) return false;
    targetCanvas.width = cachedCanvas.width;
    targetCanvas.height = cachedCanvas.height;
    var ctx = targetCanvas.getContext("2d", { alpha: false });
    if (!ctx) return false;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, targetCanvas.width, targetCanvas.height);
    ctx.drawImage(cachedCanvas, 0, 0);
    if (thumbEl) thumbEl.classList.remove("is-loading", "is-inview");
    return true;
  }

  function removeBuiltFromRenderQueue(built) {
    if (!built || !built.queued) return;
    built.queued = false;
    for (var i = previewState.renderQueue.length - 1; i >= 0; i -= 1) {
      if (previewState.renderQueue[i].built === built) {
        previewState.renderQueue.splice(i, 1);
      }
    }
  }

  function cancelOffscreenRenderIfNeeded() {
    if (!previewState.renderQueue.length || !previewState.activeJobs.length) return;
    var hasVisiblePending = false;
    for (var q = 0; q < previewState.renderQueue.length; q += 1) {
      if (!previewState.renderQueue[q].isPrefetch) {
        hasVisiblePending = true;
        break;
      }
    }
    if (!hasVisiblePending) return;
    for (var i = previewState.activeJobs.length - 1; i >= 0; i -= 1) {
      var activeJob = previewState.activeJobs[i];
      if (!activeJob || !activeJob.built) continue;
      if (!activeJob.built.inView || activeJob.isPrefetch) {
        if (activeJob.cancel) {
          try { activeJob.cancel(); } catch (e) { /* تجاهل */ }
        }
      }
    }
  }

  function scheduleIdlePrefetch() {
    if (previewState.prefetchTimer) {
      window.clearTimeout(previewState.prefetchTimer);
      previewState.prefetchTimer = 0;
    }
    if (
      !previewState.open ||
      !isCardViewMode() ||
      previewState.isScrolling ||
      previewState.exporting ||
      mergeState.busy ||
      previewDragState.dragging ||
      previewState.renderQueue.length > 0 ||
      previewState.activeRenders > 0
    ) {
      return;
    }
    var gen = previewState.gridGeneration;
    previewState.prefetchTimer = window.setTimeout(function () {
      previewState.prefetchTimer = 0;
      if (
        !previewState.open ||
        !isCardViewMode() ||
        gen !== previewState.gridGeneration ||
        previewState.isScrolling ||
        previewState.exporting ||
        mergeState.busy ||
        previewDragState.dragging ||
        previewState.renderQueue.length > 0 ||
        previewState.activeRenders > 0
      ) {
        return;
      }
      var cards = previewState.builtCards || [];
      if (!cards.length) return;

      /* نحدد آخر بطاقة ظاهرة حاليًا ثم نُجهّز 6 صفحات تالية وصفحتين سابقتين في الخلفية */
      var firstVis = -1;
      var lastVis = -1;
      for (var i = 0; i < cards.length; i += 1) {
        if (cards[i].inView) {
          if (firstVis < 0) firstVis = i;
          lastVis = i;
        }
      }
      if (lastVis < 0) {
        var body = els.mergePreviewBody;
        if (!body) return;
        var vTop = body.scrollTop;
        var vBottom = vTop + body.clientHeight;
        for (var j = 0; j < cards.length; j += 1) {
          var ot = cards[j].card.offsetTop;
          if (ot + 320 >= vTop && ot <= vBottom) {
            if (firstVis < 0) firstVis = j;
            lastVis = j;
          }
        }
      }
      if (lastVis < 0) return;

      var targets = [];
      for (var a = lastVis + 1; a < cards.length && targets.length < 6; a += 1) {
        targets.push(cards[a]);
      }
      for (var b = firstVis - 1; b >= 0 && targets.length < 8; b -= 1) {
        targets.push(cards[b]);
      }

      var modeKey = previewState.mode || "grid";
      var sizeKey = previewState.size || "md";
      var queuedAny = false;
      for (var tIdx = 0; tIdx < targets.length; tIdx += 1) {
        var built = targets[tIdx];
        if (!built || !built.entry || built.entry.kind !== "original") continue;
        if (!built.card || !built.card.isConnected || built.queued || built.rendering) continue;
        var targetPxW = computeThumbPixelWidth(modeKey, sizeKey, built.thumb);
        var cached = getCachedThumb(built.entry.source);
        if (cached && cached.width >= Math.round(targetPxW * 0.82)) {
          if (built.renderedWidth < cached.width) {
            blitCanvasFromCache(built.canvas, cached.canvas, built.thumb);
            built.renderedWidth = cached.width;
          }
          continue;
        }
        built.queued = true;
        previewState.renderQueue.push({
          generation: gen,
          built: built,
          pageNo: built.entry.source,
          canvas: built.canvas,
          thumbEl: built.thumb,
          card: built.card,
          targetPxW: targetPxW,
          isUpgrade: built.renderedWidth > 0,
          isPrefetch: true
        });
        queuedAny = true;
      }
      if (queuedAny) pumpGridRenderQueue();
    }, 45);
  }

  function pumpGridRenderQueue() {
    if (!previewState.open || !isCardViewMode()) return;
    if (
      previewState.isScrolling ||
      previewState.exporting ||
      mergeState.busy ||
      previewDragState.dragging
    ) {
      return;
    }
    var gen = previewState.gridGeneration;

    while (previewState.renderQueue.length > 0) {
      var body = els.mergePreviewBody;
      var centerY = body ? body.scrollTop + body.clientHeight * 0.5 : 0;
      var bestIdx = -1;
      var bestScore = Infinity;

      /* أولوية: 1) المرئي غير المرسوم، 2) المرئي لتحسين الدقة، 3) التحميل الاستباقي في الخلفية */
      for (var i = previewState.renderQueue.length - 1; i >= 0; i -= 1) {
        var qJob = previewState.renderQueue[i];
        if (
          !qJob ||
          qJob.generation !== gen ||
          !qJob.card ||
          !qJob.card.isConnected
        ) {
          if (qJob && qJob.built) qJob.built.queued = false;
          previewState.renderQueue.splice(i, 1);
          continue;
        }
        var tier = qJob.isPrefetch ? 2000000 : (qJob.isUpgrade ? 1000000 : 0);
        var dist = Math.abs((qJob.card.offsetTop || 0) + 160 - centerY);
        var score = tier + dist;
        if (score < bestScore) {
          bestScore = score;
          bestIdx = i;
        }
      }

      if (bestIdx < 0 || !previewState.renderQueue.length) break;

      var peek = previewState.renderQueue[bestIdx];
      var maxSlots = peek.isPrefetch ? 2 : PREVIEW_RENDER_CONCURRENCY;
      if (previewState.activeRenders >= maxSlots) break;

      var job = previewState.renderQueue.splice(bestIdx, 1)[0];
      if (!job || !job.built) continue;
      job.built.queued = false;

      if (job.generation !== gen || !job.card || !job.card.isConnected) continue;

      var cached = getCachedThumb(job.pageNo);
      if (cached && cached.width >= Math.round(job.targetPxW * 0.82)) {
        if (job.built.renderedWidth < cached.width) {
          blitCanvasFromCache(job.canvas, cached.canvas, job.thumbEl);
          job.built.renderedWidth = cached.width;
        } else if (job.thumbEl) {
          job.thumbEl.classList.remove("is-loading", "is-inview");
        }
        if (previewState.mode !== "spread" && previewState.observer) {
          previewState.observer.unobserve(job.card);
        }
        continue;
      }

      job.built.rendering = true;
      var handle = { cancelled: false, cancel: null };
      job.cancel = function () {
        handle.cancelled = true;
        if (handle.cancel) handle.cancel();
      };
      job.built.cancelFn = job.cancel;
      previewState.activeJobs.push(job);
      previewState.activeRenders += 1;

      (function (currentJob, renderHandle) {
        var useOffscreen = currentJob.built.renderedWidth > 0 || currentJob.isPrefetch;
        var targetCanvas = useOffscreen ? document.createElement("canvas") : currentJob.canvas;

        renderOriginalPageCanvasPx(currentJob.pageNo, targetCanvas, currentJob.targetPxW, false, false, renderHandle)
          .then(function (ok) {
            if (
              !ok ||
              renderHandle.cancelled ||
              currentJob.generation !== previewState.gridGeneration
            ) {
              return;
            }
            putCachedThumb(currentJob.pageNo, targetCanvas, useOffscreen);
            if (currentJob.card && currentJob.card.isConnected) {
              if (useOffscreen) {
                blitCanvasFromCache(currentJob.canvas, targetCanvas, currentJob.thumbEl);
              } else if (currentJob.thumbEl) {
                currentJob.thumbEl.classList.remove("is-loading", "is-inview");
              }
              currentJob.built.renderedWidth = targetCanvas.width;
              if (!currentJob.isPrefetch && currentJob.built.inView) {
                ensureCardTextLayer(currentJob.built);
              }
              if (previewState.mode !== "spread" && previewState.observer) {
                previewState.observer.unobserve(currentJob.card);
              }
            }
          })
          .finally(function () {
            currentJob.built.rendering = false;
            if (currentJob.built.cancelFn === currentJob.cancel) {
              currentJob.built.cancelFn = null;
            }
            var aIdx = previewState.activeJobs.indexOf(currentJob);
            if (aIdx >= 0) previewState.activeJobs.splice(aIdx, 1);
            previewState.activeRenders = Math.max(0, previewState.activeRenders - 1);

            if (
              !previewState.open ||
              !isCardViewMode() ||
              currentJob.generation !== previewState.gridGeneration
            ) {
              return;
            }
            if (
              !previewState.isScrolling &&
              !previewState.exporting &&
              !mergeState.busy &&
              !previewDragState.dragging
            ) {
              if (previewState.renderQueue.length > 0) {
                pumpGridRenderQueue();
              } else if (previewState.activeRenders === 0) {
                scheduleIdlePrefetch();
              }
            }
          });
      })(job, handle);
    }

    if (previewState.renderQueue.length === 0 && previewState.activeRenders === 0) {
      scheduleIdlePrefetch();
    }
  }

  function scheduleGridCanvasRender(built, modeKey, sizeKey) {
    if (!built || !built.entry) return;
    if (built.entry.kind === "divider") {
      if (built.renderedWidth > 0) return;
      built.renderedWidth = 1;
      var divW =
        modeKey === "spread"
          ? 440
          : (sizeKey === "lg" ? 380 : (sizeKey === "sm" ? 200 : 280));
      paintDividerHighRes(built.canvas, built.entry.item, divW, built.thumb);
      if (previewState.observer) previewState.observer.unobserve(built.card);
      return;
    }
    if (built.entry.kind === "blank") {
      if (built.renderedWidth > 0) return;
      built.renderedWidth = 1;
      paintBlankPageCanvas(built.canvas, 280, built.thumb, false);
      if (previewState.observer) previewState.observer.unobserve(built.card);
      return;
    }

    var targetPxW = computeThumbPixelWidth(modeKey, sizeKey, built.thumb);
    var cached = getCachedThumb(built.entry.source);
    if (cached) {
      if (built.renderedWidth < cached.width) {
        blitCanvasFromCache(built.canvas, cached.canvas, built.thumb);
        built.renderedWidth = cached.width;
      }
      if (cached.width >= Math.round(targetPxW * 0.82)) {
        if (built.thumb) built.thumb.classList.remove("is-loading", "is-inview");
        if (built.inView) ensureCardTextLayer(built);
        if (modeKey !== "spread" && previewState.observer) {
          previewState.observer.unobserve(built.card);
        }
        return;
      }
    }

    if (built.renderedWidth >= Math.round(targetPxW * 0.82)) {
      if (built.thumb) built.thumb.classList.remove("is-loading", "is-inview");
      if (built.inView) ensureCardTextLayer(built);
      return;
    }

    if (built.renderedWidth === 0 && built.thumb) {
      built.thumb.classList.add("is-inview");
    }

    if (built.queued) {
      /* إذا كانت الصفحة في طابور التحميل الاستباقي وأصبحت مرئية الآن نُرقّيها فورًا لأعلى أولوية */
      for (var qi = 0; qi < previewState.renderQueue.length; qi += 1) {
        var existingJob = previewState.renderQueue[qi];
        if (existingJob.built === built) {
          existingJob.isPrefetch = false;
          if (targetPxW > existingJob.targetPxW) existingJob.targetPxW = targetPxW;
          break;
        }
      }
      if (
        !previewState.isScrolling &&
        !previewState.exporting &&
        !mergeState.busy &&
        !previewDragState.dragging
      ) {
        cancelOffscreenRenderIfNeeded();
        pumpGridRenderQueue();
      }
      return;
    }

    if (built.rendering) return;

    built.queued = true;
    previewState.renderQueue.push({
      generation: previewState.gridGeneration,
      built: built,
      pageNo: built.entry.source,
      canvas: built.canvas,
      thumbEl: built.thumb,
      card: built.card,
      targetPxW: targetPxW,
      isUpgrade: built.renderedWidth > 0,
      isPrefetch: false
    });

    if (
      !previewState.isScrolling &&
      !previewState.exporting &&
      !mergeState.busy &&
      !previewDragState.dragging
    ) {
      cancelOffscreenRenderIfNeeded();
      pumpGridRenderQueue();
    }
  }

  function updatePreviewScrollDock() {
    var dock = els.mergePreviewScrollDock;
    var body = els.mergePreviewBody;
    if (!dock || !body) return;
    if (!previewState.open || !isCardViewMode()) {
      dock.hidden = true;
      return;
    }
    var maxScroll = body.scrollHeight - body.clientHeight;
    if (maxScroll < 140) {
      dock.hidden = true;
      return;
    }
    dock.hidden = false;
    if (els.mergePreviewScrollTop) {
      els.mergePreviewScrollTop.disabled = body.scrollTop <= 24;
      els.mergePreviewScrollTop.title = t("mergePreviewScrollTop");
    }
    if (els.mergePreviewScrollBottom) {
      els.mergePreviewScrollBottom.disabled = body.scrollTop >= maxScroll - 24;
      els.mergePreviewScrollBottom.title = t("mergePreviewScrollBottom");
    }
  }

  function renderOriginalPageCanvasPx(pageNo, canvas, targetPixelWidth, setCssSize, isReader, cancelHandle) {
    var doc = previewState.doc;
    if (!doc || !canvas) return Promise.resolve(false);
    canvas.setAttribute("dir", "ltr");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (isReader && readerRenderTask && typeof readerRenderTask.cancel === "function") {
      try { readerRenderTask.cancel(); } catch (e) { /* تجاهل */ }
      readerRenderTask = null;
    }
    var myRenderToken = isReader ? ++previewState.renderToken : 0;
    var activeTask = null;
    var aborted = false;
    if (cancelHandle) {
      cancelHandle.cancel = function () {
        aborted = true;
        if (activeTask && typeof activeTask.cancel === "function") {
          try { activeTask.cancel(); } catch (e) { /* تجاهل */ }
        }
      };
    }

    return doc
      .getPage(pageNo)
      .then(function (page) {
        if (aborted || (cancelHandle && cancelHandle.cancelled)) return false;
        if (isReader && myRenderToken !== previewState.renderToken) return false;
        var base = page.getViewport({ scale: 1 });
        var pxW = Math.max(160, targetPixelWidth || 340);
        var scale = Math.min(3, pxW / Math.max(1, base.width));
        var viewport = page.getViewport({ scale: scale });
        canvas.width = Math.max(1, Math.round(viewport.width));
        canvas.height = Math.max(1, Math.round(viewport.height));
        if (setCssSize) {
          canvas.style.width = Math.round(viewport.width / dpr) + "px";
          canvas.style.height = Math.round(viewport.height / dpr) + "px";
        } else {
          canvas.style.width = "";
          canvas.style.height = "";
        }
        var ctx = canvas.getContext("2d", { alpha: false });
        if (!ctx) return false;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.direction = "ltr";
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        var task = page.render({
          canvasContext: ctx,
          viewport: viewport,
          background: "#ffffff"
        });
        activeTask = task;
        if (isReader) readerRenderTask = task;
        return task.promise
          .then(function () {
            if (!isReader && page.cleanup) {
              try { page.cleanup(); } catch (e) { /* تجاهل */ }
            }
            return !aborted && !(cancelHandle && cancelHandle.cancelled);
          })
          .catch(function () {
            return false;
          });
      })
      .catch(function () { return false; });
  }

  function renderOriginalPageCanvas(pageNo, canvas, targetCssWidth, setCssSize, isReader) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var cssW = Math.max(160, targetCssWidth || 320);
    return renderOriginalPageCanvasPx(pageNo, canvas, Math.round(cssW * dpr), setCssSize, isReader, null);
  }

  function spreadPagesClassName() {
    var z = previewState.spreadZoom || 1;
    var cls = "cb-merge-pages cb-merge-pages--spread";
    if (z <= 0.75) cls += " cb-spread-compact";
    if (z <= 0.60) cls += " cb-spread-far";
    if (z <= 0.40) cls += " cb-spread-cols-6";
    else if (z <= 0.60) cls += " cb-spread-cols-4";
    return cls;
  }

  function syncSpreadZoomUI() {
    var z = previewState.spreadZoom || 1;
    if (els.mergePreviewSpreadZoomVal) {
      els.mergePreviewSpreadZoomVal.textContent = Math.round(z * 100) + "%";
    }
    if (els.mergePreviewSpreadZoomOut) {
      els.mergePreviewSpreadZoomOut.disabled = z <= 0.31;
    }
    if (els.mergePreviewSpreadZoomIn) {
      els.mergePreviewSpreadZoomIn.disabled = z >= 1.29;
    }
    if (els.mergePreviewPages && previewState.mode === "spread") {
      els.mergePreviewPages.style.setProperty("--cb-spread-zoom", String(z));
      els.mergePreviewPages.className = spreadPagesClassName();
    }
  }

  function upgradeVisibleSpreadCards() {
    if (!previewState.open || previewState.mode !== "spread") return;
    var cards = previewState.builtCards || [];
    var sizeKey = previewState.size || "md";
    for (var i = 0; i < cards.length; i += 1) {
      var b = cards[i];
      if (!b || !b.inView || !b.entry || b.entry.kind !== "original") continue;
      scheduleGridCanvasRender(b, "spread", sizeKey);
    }
    syncAllCardTextLayerBoxes();
  }

  function applySpreadZoom(nextZoom) {
    var clamped = Math.max(0.3, Math.min(1.3, Math.round((Number(nextZoom) || 1) * 10) / 10));
    previewState.spreadZoom = clamped;
    hidePreviewSelBar();
    syncSpreadZoomUI();
    if (previewState.spreadUpgradeTimer) {
      window.clearTimeout(previewState.spreadUpgradeTimer);
    }
    previewState.spreadUpgradeTimer = window.setTimeout(function () {
      previewState.spreadUpgradeTimer = 0;
      upgradeVisibleSpreadCards();
      syncAllCardTextLayerBoxes();
    }, 170);
    window.requestAnimationFrame(function () {
      syncAllCardTextLayerBoxes();
      updatePreviewScrollDock();
      pumpGridRenderQueue();
    });
  }

  function selectPreviewEntry(entryId) {
    previewState.selectedEntryId = entryId || "";
    if (!els.mergePreviewPages) return;
    Array.prototype.forEach.call(
      els.mergePreviewPages.querySelectorAll(".cb-merge-page"),
      function (card) {
        var cid = card.getAttribute("data-entry-id") || "";
        card.classList.toggle("is-selected", !!previewState.selectedEntryId && cid === previewState.selectedEntryId);
      }
    );
  }

  function syncPreviewToolbar() {
    var outline = previewState.outline || [];
    var cardMode = isCardViewMode();
    if (els.mergePreviewModeGrid) {
      els.mergePreviewModeGrid.classList.toggle("is-active", previewState.mode === "grid");
    }
    if (els.mergePreviewModeSpread) {
      els.mergePreviewModeSpread.classList.toggle("is-active", previewState.mode === "spread");
    }
    if (els.mergePreviewModeReader) {
      els.mergePreviewModeReader.classList.toggle("is-active", previewState.mode === "reader");
    }
    if (els.mergePreviewPages) {
      els.mergePreviewPages.hidden = !cardMode;
      els.mergePreviewPages.setAttribute("dir", "ltr");
      if (previewState.mode === "spread") {
        els.mergePreviewPages.style.setProperty("--cb-spread-zoom", String(previewState.spreadZoom || 1));
        els.mergePreviewPages.className = spreadPagesClassName();
      } else {
        els.mergePreviewPages.style.removeProperty("--cb-spread-zoom");
        els.mergePreviewPages.className = "cb-merge-pages cb-merge-pages--" + previewState.size;
      }
    }
    if (els.mergePreviewReader) {
      els.mergePreviewReader.hidden = previewState.mode !== "reader";
    }
    if (els.mergePreviewSizeGroup) {
      els.mergePreviewSizeGroup.hidden = previewState.mode !== "grid";
      Array.prototype.forEach.call(
        els.mergePreviewSizeGroup.querySelectorAll("[data-size]"),
        function (btn) {
          btn.classList.toggle("is-active", btn.getAttribute("data-size") === previewState.size);
        }
      );
    }
    if (els.mergePreviewSpreadZoomGroup) {
      els.mergePreviewSpreadZoomGroup.hidden = previewState.mode !== "spread";
      syncSpreadZoomUI();
    }
    if (els.mergePreviewFilterGroup) {
      els.mergePreviewFilterGroup.hidden = !cardMode;
      Array.prototype.forEach.call(
        els.mergePreviewFilterGroup.querySelectorAll("[data-filter]"),
        function (btn) {
          btn.classList.toggle("is-active", btn.getAttribute("data-filter") === previewState.filter);
        }
      );
    }
    if (els.mergePreviewJumpPage) {
      els.mergePreviewJumpPage.max = String(Math.max(1, mergeState.pageCount || 1));
    }
    if (els.mergePreviewAddPage) {
      els.mergePreviewAddPage.max = String(Math.max(1, mergeState.pageCount || 1));
    }

    if (els.mergePreviewJumpDivider) {
      els.mergePreviewJumpDivider.innerHTML = "";
      var placeholder = document.createElement("option");
      placeholder.value = "";
      placeholder.textContent = t("mergePreviewJumpDividerPlaceholder");
      els.mergePreviewJumpDivider.appendChild(placeholder);

      var divCount = 0;
      outline.forEach(function (entry, idx) {
        if (entry.kind !== "divider") return;
        divCount += 1;
        var opt = document.createElement("option");
        opt.value = String(idx);
        opt.textContent =
          fmtNum(divCount) +
          ". " +
          String(entry.name || t("mergeDividerFallback")).replace(/\s*\n+\s*/g, " ") +
          " (" +
          t("mergePreviewPageTag").replace("{n}", fmtNum(entry.page)) +
          ")";
        els.mergePreviewJumpDivider.appendChild(opt);
      });
      els.mergePreviewJumpDivider.disabled = divCount === 0;
    }

    syncMergeWrapSelects(els.mergeWrap ? els.mergeWrap.value : "auto");
    updateMergeGlobalScaleUI();
    if (els.mergePreviewDownloadWord) {
      els.mergePreviewDownloadWord.disabled = mergeState.busy || mergeState.items.length === 0;
    }
  }

  function invalidateMergedCache() {
    previewState.bytes = null;
    previewState.stale = true;
  }

  function moveDividerInPreview(item, nextPage) {
    if (!item) return;
    var clamped = clampPreviewPage(nextPage);
    if (clamped === item.page) return;
    item.page = clamped;
    if (!item.manual && item.source !== "missing") item.edited = true;
    moveDividerEntryBeforeOriginal(item, clamped);
    syncDividerPagesFromSequence();
    invalidateMergedCache();
    renderMergeRows();
    updateMergeSummary();
    previewState.highlightItem = item;
    var seq = ensurePageSequence();
    var idx = findDividerIndexInSeq(seq, item);
    previewState.highlightEntryId = idx >= 0 ? seq[idx].id : "";
    refreshLivePreview({ focusItem: item });
    setPreviewStatus(
      t("mergePreviewDividerMoved")
        .replace("{name}", item.name || t("mergeDividerFallback"))
        .replace("{n}", fmtNum(clamped)),
      "ok"
    );
  }

  function swapConsecutiveDivider(item, dir) {
    if (!item) return;
    var seq = ensurePageSequence();
    var pos = findDividerIndexInSeq(seq, item);
    var targetPos = pos + dir;
    if (pos < 0 || targetPos < 0 || targetPos >= seq.length) return;
    if (seq[targetPos].kind !== "divider") return;
    var tmp = seq[pos];
    seq[pos] = seq[targetPos];
    seq[targetPos] = tmp;

    syncDividerPagesFromSequence();
    invalidateMergedCache();
    renderMergeRows();
    updateMergeSummary();
    previewState.highlightItem = item;
    previewState.highlightEntryId = tmp.id;
    refreshLivePreview({ focusItem: item });
    setPreviewStatus(
      t("mergePreviewMovedOrder").replace("{n}", fmtNum(item.page)),
      "ok"
    );
  }

  var deferredMergeRowsTimer = 0;

  function scheduleDeferredMergeRowsRender() {
    if (!previewState.open) {
      renderMergeRows();
      return;
    }
    if (deferredMergeRowsTimer) window.clearTimeout(deferredMergeRowsTimer);
    deferredMergeRowsTimer = window.setTimeout(function () {
      deferredMergeRowsTimer = 0;
      renderMergeRows();
    }, 60);
  }

  function getCardOutlineIndex(card) {
    if (!card) return -1;
    var idx = Number(card.getAttribute("data-outline-index"));
    return isFinite(idx) ? idx : -1;
  }

  function tryReorderGridCardInPlace(src, dst, oldOutline, newOutline, options) {
    if (!previewState.open || !isCardViewMode()) return false;
    if (previewState.filter !== "all") return false;
    var container = els.mergePreviewPages;
    if (!container) return false;
    var children = container.children;
    if (
      !children ||
      children.length !== newOutline.length ||
      src < 0 ||
      src >= children.length ||
      dst < 0 ||
      dst >= children.length
    ) {
      return false;
    }

    var movedCard = children[src];
    if (!movedCard) return false;

    /* نقل بطاقة واحدة في DOM بدون هدم أو إعادة رسم أي Canvas للرسالة */
    if (dst > src) {
      var afterRef = children[dst + 1] || null;
      container.insertBefore(movedCard, afterRef);
    } else {
      var beforeRef = children[dst] || null;
      container.insertBefore(movedCard, beforeRef);
    }

    previewState.outline = newOutline;
    var visible = new Array(newOutline.length);
    for (var vi = 0; vi < newOutline.length; vi += 1) visible[vi] = vi;
    previewState.visibleIndices = visible;
    if (previewState.builtCards && previewState.builtCards.length === newOutline.length) {
      var movedBuilt = previewState.builtCards.splice(src, 1)[0];
      if (movedBuilt) previewState.builtCards.splice(dst, 0, movedBuilt);
    }

    /* إزالة التمييز القديم عن أي بطاقة أخرى ثم تحديث البطاقات المتأثرة فقط */
    var oldHighlighted = container.querySelectorAll(".cb-merge-page.is-highlight");
    for (var hi = 0; hi < oldHighlighted.length; hi += 1) {
      oldHighlighted[hi].classList.remove("is-highlight");
    }

    var totalCount = newOutline.length;
    var oldById = {};
    for (var oi = 0; oi < oldOutline.length; oi += 1) {
      oldById[oldOutline[oi].id] = oldOutline[oi];
    }

    var rangeStart = Math.min(src, dst);
    var rangeEnd = Math.max(src, dst);
    /* تحديث أرقام الصفحات ومؤشرات الفهرسة في النطاق المتأثر + بطاقات الأطراف إن تبدلت */
    var updateStart = Math.max(0, rangeStart - 1);
    var updateEnd = Math.min(totalCount - 1, rangeEnd + 1);
    for (var ci = updateStart; ci <= updateEnd; ci += 1) {
      var card = container.children[ci];
      if (!card) continue;
      card.setAttribute("data-outline-index", String(ci));
      var numEl = card.querySelector(".cb-merge-page-num");
      if (numEl) numEl.textContent = fmtNum(ci + 1);
      var canvasEl = card.querySelector(".cb-merge-page-thumb canvas");
      if (canvasEl) {
        canvasEl.setAttribute(
          "aria-label",
          t("mergePreviewCanvasAria").replace("{n}", fmtNum(ci + 1))
        );
      }
      var orderBtns = card.querySelectorAll(".cb-pv-order-btn");
      if (orderBtns.length >= 2) {
        orderBtns[0].disabled = ci <= 0;
        orderBtns[1].disabled = ci >= totalCount - 1;
      }
    }

    movedCard.classList.add("is-highlight");

    /* تحديث حقول بطاقات الفواصل التي تغيّر رقم صفحتها أو ترتيبها المتتالي فقط دون مساس بـ Canvas */
    for (var di = 0; di < newOutline.length; di += 1) {
      var nEntry = newOutline[di];
      if (nEntry.kind !== "divider") continue;
      var prevEntry = oldById[nEntry.id];
      var changed =
        !prevEntry ||
        prevEntry.page !== nEntry.page ||
        prevEntry.groupSize !== nEntry.groupSize ||
        prevEntry.groupPos !== nEntry.groupPos;
      if (!changed) continue;
      var dCard = container.children[di];
      if (!dCard) continue;
      var oldFields = dCard.querySelector(".cb-merge-page-fields");
      if (oldFields) {
        var newFields = buildDividerControls(nEntry, dCard._cbDividerRepaint || null);
        oldFields.parentNode.replaceChild(newFields, oldFields);
      }
    }

    syncPreviewToolbar();
    if (options && options.focusMoved && movedCard.scrollIntoView) {
      window.requestAnimationFrame(function () {
        try {
          movedCard.scrollIntoView({ behavior: "smooth", block: "center" });
        } catch (e) { /* تجاهل */ }
      });
    }
    return true;
  }

  /* نقل أي صفحة في التسلسل (فاصل أو صفحة أصلية أو صفحة بيضاء) لأي موضع */
  function moveSequenceEntry(fromIndex, toIndex, options) {
    var seq = ensurePageSequence();
    if (!seq.length) return false;
    var src = Math.max(0, Math.min(seq.length - 1, Math.round(fromIndex)));
    var dst = Math.max(0, Math.min(seq.length - 1, Math.round(toIndex)));
    if (src === dst) return false;

    var prevOutline = previewState.outline || [];
    var moved = seq.splice(src, 1)[0];
    seq.splice(dst, 0, moved);

    syncDividerPagesFromSequence();
    invalidateMergedCache();
    scheduleDeferredMergeRowsRender();
    updateMergeSummary();

    previewState.highlightEntryId = moved.id;
    previewState.highlightItem = moved.kind === "divider" ? moved.item : null;

    var newOutline = buildPreviewOutline();
    var didInPlace = tryReorderGridCardInPlace(src, dst, prevOutline, newOutline, options);
    if (!didInPlace) {
      var refreshOpts = options && options.focusMoved
        ? { focusEntryId: moved.id }
        : { keepPosition: true };
      if (previewState.mode === "reader") {
        refreshOpts = { focusOutlineIndex: dst };
      }
      refreshLivePreview(refreshOpts);
    }

    setPreviewStatus(
      t("mergePreviewPageMoved").replace("{n}", fmtNum(dst + 1)),
      "ok"
    );
    return true;
  }

  /* إضافة صفحة بيضاء فارغة في أي موضع داخل التسلسل */
  function insertBlankPageAt(insertIndex, options) {
    var seq = ensurePageSequence();
    if (!seq.length) return null;
    var clamped = Math.max(0, Math.min(seq.length, Math.round(insertIndex)));
    var blankEntry = createBlankSeqEntry();
    seq.splice(clamped, 0, blankEntry);

    if (isCardViewMode() && previewState.filter === "dividers") {
      previewState.filter = "all";
    }

    invalidateMergedCache();
    updateMergeSummary();
    previewState.highlightEntryId = blankEntry.id;
    previewState.selectedEntryId = blankEntry.id;
    previewState.highlightItem = null;
    var refreshOpts =
      options && options.keepScroll && previewState.mode !== "reader"
        ? { keepPosition: true }
        : { focusEntryId: blankEntry.id };
    refreshLivePreview(refreshOpts);
    setPreviewStatus(
      t("mergePreviewBlankAdded").replace("{n}", fmtNum(clamped + 1)),
      "ok"
    );
    return blankEntry;
  }

  function removeBlankPageById(entryId) {
    var seq = ensurePageSequence();
    var idx = findEntryIndexById(seq, entryId);
    if (idx < 0 || seq[idx].kind !== "blank") return;
    seq.splice(idx, 1);

    invalidateMergedCache();
    updateMergeSummary();
    if (previewState.highlightEntryId === entryId) {
      previewState.highlightEntryId = "";
    }
    refreshLivePreview({ keepPosition: true });
    setPreviewStatus(t("mergePreviewBlankRemoved"), "ok");
  }

  function addDividerInPreview(rawName, rawPage, afterItem) {
    var name = String(rawName || "").replace(/\s+/g, " ").trim();
    if (!name) {
      showToast(t("mergeToastAddName"));
      return null;
    }
    var page = Number(rawPage);
    if (!isFinite(page) || page < 1 || page > mergeState.pageCount) {
      showToast(t("mergeToastPageInvalid"));
      return null;
    }
    page = Math.round(page);

    if (!mergeOptions().allowRepeat && mergeHasDuplicateName(name, null)) {
      showToast(t("mergeToastDuplicate"));
      return null;
    }

    var newItem = {
      name: name,
      page: page,
      source: "manual",
      snippet: "",
      edited: false,
      manual: true,
      titleIndex: null
    };

    if (afterItem) {
      var afterIdx = mergeState.items.indexOf(afterItem);
      if (afterIdx >= 0) {
        mergeState.items.splice(afterIdx + 1, 0, newItem);
      } else {
        mergeState.items.push(newItem);
      }
    } else {
      mergeState.items.push(newItem);
    }

    var addedEntry = insertDividerEntryInSequence(newItem, afterItem);
    syncDividerPagesFromSequence();
    invalidateMergedCache();
    renderMergeRows();
    updateMergeSummary();
    previewState.highlightItem = newItem;
    previewState.highlightEntryId = addedEntry ? addedEntry.id : "";
    refreshLivePreview({ focusItem: newItem });
    setPreviewStatus(
      t("mergePreviewDividerAdded")
        .replace("{name}", name)
        .replace("{n}", fmtNum(page)),
      "ok"
    );
    return newItem;
  }

  function removeDividerInPreview(item) {
    if (!item) return;
    var idx = mergeState.items.indexOf(item);
    if (idx >= 0) mergeState.items.splice(idx, 1);
    removeDividerEntryFromSequence(item);
    invalidateMergedCache();
    renderMergeRows();
    updateMergeSummary();
    refreshLivePreview({ keepPosition: true });
  }

  /* بناء عناصر التحكم الكاملة للفاصل (تُستخدم في بطاقة الشبكة وفي لوحة وضع القراءة) */
  function buildDividerControls(entry, onVisualRepaint) {
    var item = entry.item;
    var wrap = document.createElement("div");
    wrap.className = "cb-merge-page-fields";

    var nameLabel = document.createElement("label");
    nameLabel.appendChild(document.createTextNode(t("mergePreviewNameLabel")));
    var nameInput = document.createElement("textarea");
    nameInput.rows = 2;
    nameInput.className = "cb-input cb-pv-name-textarea";
    nameInput.value = item.name || entry.name || "";
    nameInput.setAttribute("dir", "auto");
    nameLabel.appendChild(nameInput);
    var nameHint = document.createElement("span");
    nameHint.className = "cb-pv-name-hint";
    nameHint.textContent = t("mergePreviewNameHint");
    nameLabel.appendChild(nameHint);
    window.requestAnimationFrame(function () { autoGrow(nameInput); });

    /* أزرار تحريك الفاصل بسرعة: -2 / -1 / رقم الصفحة / +1 / +2 */
    var moveLabel = document.createElement("label");
    moveLabel.appendChild(document.createTextNode(t("mergePreviewPageLabel")));
    var moveRow = document.createElement("div");
    moveRow.className = "cb-pv-move-row";

    var makeStepBtn = function (label, delta, titleKey) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cb-pv-move-btn";
      btn.textContent = label;
      btn.title = t(titleKey);
      btn.setAttribute("aria-label", t(titleKey));
      if (delta < 0 && item.page <= 1) btn.disabled = true;
      if (delta > 0 && item.page >= mergeState.pageCount) btn.disabled = true;
      btn.addEventListener("click", function () {
        moveDividerInPreview(item, item.page + delta);
      });
      return btn;
    };

    var pageInput = document.createElement("input");
    pageInput.type = "number";
    pageInput.className = "cb-input cb-pv-move-input";
    pageInput.min = "1";
    pageInput.max = String(mergeState.pageCount);
    pageInput.step = "1";
    pageInput.value = String(item.page || "");
    pageInput.setAttribute(
      "aria-label",
      t("mergePageAria").replace("{name}", item.name || t("mergeDividerFallback"))
    );

    moveRow.appendChild(makeStepBtn("−2", -2, "mergePreviewMoveBack2"));
    moveRow.appendChild(makeStepBtn("−1", -1, "mergePreviewMoveBack1"));
    moveRow.appendChild(pageInput);
    moveRow.appendChild(makeStepBtn("+1", 1, "mergePreviewMoveFwd1"));
    moveRow.appendChild(makeStepBtn("+2", 2, "mergePreviewMoveFwd2"));
    moveLabel.appendChild(moveRow);

    /* أزرار الفواصل المتتالية (تبديل ترتيب على نفس الصفحة + إضافة فاصل بعده مباشرة) */
    var divActions = document.createElement("div");
    divActions.className = "cb-pv-div-actions";

    if (entry.groupSize > 1) {
      var upBtn = document.createElement("button");
      upBtn.type = "button";
      upBtn.className = "cb-pv-mini-btn";
      upBtn.textContent = "↑ " + t("mergePreviewSwapUp");
      upBtn.disabled = entry.groupPos === 0;
      upBtn.addEventListener("click", function () {
        swapConsecutiveDivider(item, -1);
      });

      var downBtn = document.createElement("button");
      downBtn.type = "button";
      downBtn.className = "cb-pv-mini-btn";
      downBtn.textContent = "↓ " + t("mergePreviewSwapDown");
      downBtn.disabled = entry.groupPos >= entry.groupSize - 1;
      downBtn.addEventListener("click", function () {
        swapConsecutiveDivider(item, 1);
      });

      divActions.appendChild(upBtn);
      divActions.appendChild(downBtn);
    }

    var addAfterBtn = document.createElement("button");
    addAfterBtn.type = "button";
    addAfterBtn.className = "cb-pv-mini-btn cb-pv-mini-btn--accent";
    addAfterBtn.textContent = t("mergePreviewAddAfter");
    divActions.appendChild(addAfterBtn);

    var addBlankAfterBtn = document.createElement("button");
    addBlankAfterBtn.type = "button";
    addBlankAfterBtn.className = "cb-pv-mini-btn cb-pv-mini-btn--blank";
    addBlankAfterBtn.textContent = t("mergePreviewAddBlankAfter");
    addBlankAfterBtn.addEventListener("click", function () {
      var seq = ensurePageSequence();
      var curIdx = findDividerIndexInSeq(seq, item);
      if (curIdx >= 0) insertBlankPageAt(curIdx + 1);
    });
    divActions.appendChild(addBlankAfterBtn);

    /* نموذج سريع لإضافة فاصل متتالٍ مباشرة بعد هذا الفاصل (مثل فاصل ثانٍ بعد Appendices) */
    var inlineAfterForm = document.createElement("form");
    inlineAfterForm.className = "cb-pv-inline-add";
    inlineAfterForm.hidden = true;
    inlineAfterForm.noValidate = true;
    var afterInput = document.createElement("input");
    afterInput.type = "text";
    afterInput.className = "cb-input";
    afterInput.placeholder = t("mergePreviewAddNamePlaceholder");
    afterInput.setAttribute("dir", "auto");
    var afterBtns = document.createElement("div");
    afterBtns.className = "cb-pv-inline-add-btns";
    var afterConfirm = document.createElement("button");
    afterConfirm.type = "submit";
    afterConfirm.className = "cb-pv-mini-btn cb-pv-mini-btn--accent";
    afterConfirm.textContent = t("mergePreviewAddConfirm");
    var afterCancel = document.createElement("button");
    afterCancel.type = "button";
    afterCancel.className = "cb-pv-mini-btn";
    afterCancel.textContent = t("mergePreviewAddCancel");
    afterBtns.appendChild(afterConfirm);
    afterBtns.appendChild(afterCancel);
    inlineAfterForm.appendChild(afterInput);
    inlineAfterForm.appendChild(afterBtns);

    addAfterBtn.addEventListener("click", function () {
      inlineAfterForm.hidden = !inlineAfterForm.hidden;
      if (!inlineAfterForm.hidden) afterInput.focus();
    });
    afterCancel.addEventListener("click", function () {
      inlineAfterForm.hidden = true;
      afterInput.value = "";
    });
    inlineAfterForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var added = addDividerInPreview(afterInput.value, item.page, item);
      if (added) {
        afterInput.value = "";
        inlineAfterForm.hidden = true;
      }
    });

    var wrapLabel = document.createElement("label");
    wrapLabel.appendChild(document.createTextNode(t("mergePreviewWrapLabel")));
    var repaint = function () {
      invalidateMergedCache();
      if (onVisualRepaint) onVisualRepaint();
      renderMergeRows();
      updateMergeSummary();
    };
    var wrapSelectEl = buildDividerWrapSelect(item, repaint, "cb-input cb-select");
    wrapLabel.appendChild(wrapSelectEl);

    var optsBar = document.createElement("div");
    optsBar.className = "cb-merge-page-opts";
    var scaleLabel = document.createElement("span");
    scaleLabel.className = "cb-merge-row-scale-lbl";
    scaleLabel.textContent = t("mergePreviewScaleLabel");
    optsBar.appendChild(scaleLabel);
    optsBar.appendChild(buildDividerScaleStepper(item, repaint));

    wrap.appendChild(nameLabel);
    wrap.appendChild(moveLabel);
    wrap.appendChild(divActions);
    wrap.appendChild(inlineAfterForm);
    wrap.appendChild(wrapLabel);
    wrap.appendChild(optsBar);

    var nameSyncTimer = 0;
    var namePaintRaf = 0;
    var onNameChange = function () {
      autoGrow(nameInput);
      var clean = cleanTitle(nameInput.value);
      if (clean) {
        if (clean.indexOf("\n") >= 0) {
          var effectiveWrap = item.wrap || mergeOptions().wrap;
          if (effectiveWrap === "one") {
            item.wrap = "auto";
            if (wrapSelectEl) wrapSelectEl.value = "auto";
          }
        }
        item.name = clean;
        if (!item.manual && item.source !== "missing") item.edited = true;
        syncMergeTitleLine(item, item.name);
      }
      invalidateMergedCache();
      if (onVisualRepaint && !namePaintRaf) {
        namePaintRaf = window.requestAnimationFrame(function () {
          namePaintRaf = 0;
          onVisualRepaint();
        });
      }
      if (nameSyncTimer) window.clearTimeout(nameSyncTimer);
      nameSyncTimer = window.setTimeout(function () {
        nameSyncTimer = 0;
        renderMergeRows();
        updateMergeSummary();
        syncPreviewToolbar();
      }, 180);
    };
    var onPageChange = function () {
      var raw = pageInput.value.trim();
      var next = raw ? Number(raw) : NaN;
      if (!isFinite(next) || next < 1) {
        pageInput.value = String(item.page || 1);
        return;
      }
      moveDividerInPreview(item, next);
    };
    nameInput.addEventListener("input", onNameChange);
    nameInput.addEventListener("change", onNameChange);
    pageInput.addEventListener("change", onPageChange);
    pageInput.addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        event.preventDefault();
        onPageChange();
      }
    });

    var suggestBox = buildMergeSuggestionBox(item, function () {
      nameInput.value = item.name;
      invalidateMergedCache();
      if (onVisualRepaint) onVisualRepaint();
      syncPreviewToolbar();
    });
    if (suggestBox) {
      suggestBox.classList.add("cb-merge-suggest--compact");
      wrap.appendChild(suggestBox);
    }

    return wrap;
  }

  /* سحب أي صفحة (فاصل أو صفحة أصلية أو صفحة بيضاء) بالماوس وإفلاتها في أي موضع داخل الرسالة */
  var previewDragState = {
    active: false,
    dragging: false,
    pointerId: null,
    entry: null,
    sourceIndex: -1,
    sourceCard: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    threshold: 7,
    ghost: null,
    ghostDest: null,
    ghostW: 220,
    ghostH: 72,
    lastDestNum: -1,
    dropInfo: null,
    dropCard: null,
    dropSide: "",
    bodyRect: null,
    maxScroll: 0,
    winW: 0,
    winH: 0,
    cardMetrics: null,
    maxCardH: 0,
    dragRaf: 0,
    lastScrollTime: 0,
    pointerDirty: false,
    suppressClickUntil: 0
  };

  function clearPreviewDropVisual() {
    if (previewDragState.dropCard) {
      previewDragState.dropCard.classList.remove("is-drop-before", "is-drop-after");
      previewDragState.dropCard = null;
      previewDragState.dropSide = "";
    }
    previewDragState.dropInfo = null;
  }

  function previewEntryLabel(entry) {
    if (!entry) return "";
    if (entry.kind === "divider") {
      return String((entry.item && entry.item.name) || entry.name || t("mergeDividerFallback")).replace(/\s*\n+\s*/g, " ");
    }
    if (entry.kind === "blank") {
      return t("mergePreviewTagBlank");
    }
    return t("mergePreviewTagOriginal") + " (" + t("mergePreviewPageTag").replace("{n}", fmtNum(entry.source)) + ")";
  }

  /* التقاط هندسة البطاقات مرة واحدة فقط عند بدء السحب بإحداثيات المحتوى
     لمنع قراءة getBoundingClientRect على 200+ بطاقة في كل حركة ماوس */
  function capturePreviewDragGeometry() {
    var body = els.mergePreviewBody;
    var pages = els.mergePreviewPages;
    if (!body || !pages) return;

    var bodyRect = body.getBoundingClientRect();
    var scrollTop = body.scrollTop;
    var scrollLeft = body.scrollLeft;
    var children = pages.children;
    var metrics = [];
    var maxH = 0;

    for (var i = 0; i < children.length; i += 1) {
      var card = children[i];
      if (!card || !card.classList || !card.classList.contains("cb-merge-page")) continue;
      var r = card.getBoundingClientRect();
      var top = r.top - bodyRect.top + scrollTop;
      var bottom = r.bottom - bodyRect.top + scrollTop;
      var left = r.left - bodyRect.left + scrollLeft;
      var right = r.right - bodyRect.left + scrollLeft;
      var h = bottom - top;
      if (h > maxH) maxH = h;
      metrics.push({
        card: card,
        outlineIndex: Number(card.getAttribute("data-outline-index")),
        left: left,
        right: right,
        midX: (left + right) * 0.5,
        top: top,
        bottom: bottom
      });
    }

    previewDragState.bodyRect = bodyRect;
    previewDragState.maxScroll = Math.max(0, body.scrollHeight - body.clientHeight);
    previewDragState.winW = window.innerWidth;
    previewDragState.winH = window.innerHeight;
    previewDragState.cardMetrics = metrics;
    previewDragState.maxCardH = maxH || 360;
    if (previewDragState.ghost) {
      previewDragState.ghostW = previewDragState.ghost.offsetWidth || 220;
      previewDragState.ghostH = previewDragState.ghost.offsetHeight || 72;
    }
  }

  function computePreviewDropTarget(clientX, clientY, scrollTop, scrollLeft) {
    var bodyRect = previewDragState.bodyRect;
    var metrics = previewDragState.cardMetrics;
    if (!bodyRect || !metrics || !metrics.length) return null;

    if (
      clientX < bodyRect.left - 40 ||
      clientX > bodyRect.right + 40 ||
      clientY < bodyRect.top - 40 ||
      clientY > bodyRect.bottom + 40
    ) {
      return null;
    }

    var contentX = clientX - bodyRect.left + scrollLeft;
    var contentY = clientY - bodyRect.top + scrollTop;
    var visTop = scrollTop - 60;
    var visBottom = scrollTop + bodyRect.height + 60;

    /* بحث ثنائي للبدء من أول بطاقة قريبة من المنطقة المرئية بدل مسح كل البطاقات */
    var minStartTop = visTop - previewDragState.maxCardH - 40;
    var lo = 0;
    var hi = metrics.length;
    while (lo < hi) {
      var mid = (lo + hi) >> 1;
      if (metrics[mid].top < minStartTop) {
        lo = mid + 1;
      } else {
        hi = mid;
      }
    }

    var hitMetric = null;
    var rowBest = null;
    var rowBestDist = Infinity;
    var anyBest = null;
    var anyBestDist = Infinity;

    for (var i = lo; i < metrics.length; i += 1) {
      var m = metrics[i];
      if (m.top > visBottom) break;
      if (m.bottom < visTop) continue;

      if (
        contentX >= m.left &&
        contentX <= m.right &&
        contentY >= m.top &&
        contentY <= m.bottom
      ) {
        hitMetric = m;
        break;
      }

      var dx = contentX < m.left ? m.left - contentX : (contentX > m.right ? contentX - m.right : 0);
      var dy = contentY < m.top ? m.top - contentY : (contentY > m.bottom ? contentY - m.bottom : 0);
      var distSq = dx * dx + dy * dy;

      if (contentY >= m.top - 12 && contentY <= m.bottom + 12) {
        if (dx < rowBestDist) {
          rowBestDist = dx;
          rowBest = m;
        }
      }
      if (distSq < anyBestDist) {
        anyBestDist = distSq;
        anyBest = m;
      }
    }

    var target = hitMetric || rowBest || anyBest;
    if (!target || target.card === previewDragState.sourceCard) return null;

    var idx = target.outlineIndex;
    var entry = previewState.outline && previewState.outline[idx];
    if (!entry) return null;

    /* الترتيب دائمًا من الشمال لليمين: النصف الأيسر = قبل البطاقة، النصف الأيمن = بعد البطاقة */
    var side = contentX <= target.midX ? "before" : "after";

    var sourceIndex = previewDragState.sourceIndex;
    var rawInsert = side === "after" ? idx + 1 : idx;
    var destIndex = sourceIndex >= 0 && sourceIndex < rawInsert ? rawInsert - 1 : rawInsert;
    var maxIdx = Math.max(0, (previewState.outline ? previewState.outline.length : 1) - 1);
    destIndex = Math.max(0, Math.min(maxIdx, destIndex));

    return {
      card: target.card,
      side: side,
      targetIndex: idx,
      destIndex: destIndex
    };
  }

  function updatePreviewDragAt(clientX, clientY, scrollTop, scrollLeft) {
    if (previewDragState.ghost) {
      var gw = previewDragState.ghostW || 220;
      var gh = previewDragState.ghostH || 72;
      var winW = previewDragState.winW || window.innerWidth;
      var winH = previewDragState.winH || window.innerHeight;
      var gx = Math.min(winW - gw - 12, Math.max(12, clientX - gw * 0.5));
      var gy = Math.min(winH - gh - 12, Math.max(12, clientY - gh - 14));
      previewDragState.ghost.style.transform =
        "translate3d(" + Math.round(gx) + "px," + Math.round(gy) + "px,0)";
    }

    var next = computePreviewDropTarget(clientX, clientY, scrollTop, scrollLeft);
    if (!next) {
      clearPreviewDropVisual();
      if (previewDragState.ghostDest && previewDragState.sourceIndex >= 0) {
        var fallbackPos = previewDragState.sourceIndex + 1;
        if (previewDragState.lastDestNum !== fallbackPos) {
          previewDragState.lastDestNum = fallbackPos;
          previewDragState.ghostDest.textContent = t("mergePreviewDropAtPos").replace(
            "{n}",
            fmtNum(fallbackPos)
          );
        }
      }
      return;
    }

    if (previewDragState.dropCard !== next.card || previewDragState.dropSide !== next.side) {
      if (previewDragState.dropCard) {
        previewDragState.dropCard.classList.remove("is-drop-before", "is-drop-after");
      }
      next.card.classList.add(next.side === "before" ? "is-drop-before" : "is-drop-after");
      previewDragState.dropCard = next.card;
      previewDragState.dropSide = next.side;
    }
    previewDragState.dropInfo = next;

    if (previewDragState.ghostDest) {
      var destPos = next.destIndex + 1;
      if (previewDragState.lastDestNum !== destPos) {
        previewDragState.lastDestNum = destPos;
        previewDragState.ghostDest.textContent = t("mergePreviewDropAtPos").replace(
          "{n}",
          fmtNum(destPos)
        );
      }
    }
  }

  function schedulePreviewDragFrame() {
    if (!previewDragState.dragging || previewDragState.dragRaf) return;
    previewDragState.dragRaf = window.requestAnimationFrame(tickPreviewDragFrame);
  }

  function tickPreviewDragFrame(now) {
    previewDragState.dragRaf = 0;
    if (!previewDragState.dragging || !els.mergePreviewBody) return;

    var body = els.mergePreviewBody;
    var rect = previewDragState.bodyRect || body.getBoundingClientRect();
    var zone = Math.min(120, Math.max(60, rect.height * 0.22));
    var y = previewDragState.lastY;
    var dt = previewDragState.lastScrollTime ? Math.min(48, Math.max(4, now - previewDragState.lastScrollTime)) : 16;
    var scale60 = dt / 16.67;
    var delta = 0;

    if (y < rect.top + zone) {
      var upRatio = Math.min(1.5, Math.max(0, (rect.top + zone - y) / zone));
      delta = -(4 + upRatio * upRatio * 24) * scale60;
    } else if (y > rect.bottom - zone) {
      var downRatio = Math.min(1.5, Math.max(0, (y - (rect.bottom - zone)) / zone));
      delta = (4 + downRatio * downRatio * 24) * scale60;
    }

    var scrolled = false;
    var curScrollTop = body.scrollTop;
    var curScrollLeft = body.scrollLeft;

    if (delta !== 0) {
      var maxScroll = previewDragState.maxScroll;
      var nextScroll = Math.max(0, Math.min(maxScroll, curScrollTop + delta));
      if (Math.abs(nextScroll - curScrollTop) >= 0.5) {
        body.scrollTop = nextScroll;
        curScrollTop = body.scrollTop;
        scrolled = true;
      }
    }

    if (previewDragState.pointerDirty || scrolled) {
      previewDragState.pointerDirty = false;
      updatePreviewDragAt(previewDragState.lastX, previewDragState.lastY, curScrollTop, curScrollLeft);
    }

    if (delta !== 0) {
      previewDragState.lastScrollTime = now;
      previewDragState.dragRaf = window.requestAnimationFrame(tickPreviewDragFrame);
    } else {
      previewDragState.lastScrollTime = 0;
    }
  }

  function onPreviewDragResize() {
    if (previewDragState.dragging) {
      capturePreviewDragGeometry();
      previewDragState.pointerDirty = true;
      schedulePreviewDragFrame();
    }
  }

  function buildPreviewDragGhost(entry, sourceIndex, sourceCard) {
    var ghost = document.createElement("div");
    ghost.className = "cb-pv-drag-ghost";

    var srcCanvas = sourceCard ? sourceCard.querySelector("canvas") : null;
    if (srcCanvas && srcCanvas.width && srcCanvas.height) {
      var mini = document.createElement("canvas");
      mini.className = "cb-pv-drag-ghost-thumb";
      mini.width = 80;
      mini.height = Math.max(80, Math.round(80 * (srcCanvas.height / Math.max(1, srcCanvas.width))));
      var mctx = mini.getContext("2d");
      if (mctx) mctx.drawImage(srcCanvas, 0, 0, mini.width, mini.height);
      ghost.appendChild(mini);
    }

    var info = document.createElement("div");
    info.className = "cb-pv-drag-ghost-info";

    var title = document.createElement("span");
    title.className = "cb-pv-drag-ghost-title";
    title.textContent = previewEntryLabel(entry);

    var dest = document.createElement("span");
    dest.className = "cb-pv-drag-ghost-dest";
    dest.textContent = t("mergePreviewDropAtPos").replace("{n}", fmtNum(sourceIndex + 1));

    info.appendChild(title);
    info.appendChild(dest);
    ghost.appendChild(info);
    document.body.appendChild(ghost);
    return { ghost: ghost, dest: dest };
  }

  function endPreviewDrag(commit) {
    var wasDragging = previewDragState.dragging;
    var sourceIndex = previewDragState.sourceIndex;
    var dropInfo = previewDragState.dropInfo;

    if (previewDragState.dragRaf) {
      window.cancelAnimationFrame(previewDragState.dragRaf);
      previewDragState.dragRaf = 0;
    }
    if (previewDragState.ghost && previewDragState.ghost.parentNode) {
      previewDragState.ghost.parentNode.removeChild(previewDragState.ghost);
    }
    if (previewDragState.sourceCard) {
      previewDragState.sourceCard.classList.remove("is-dragging");
    }
    clearPreviewDropVisual();
    if (els.mergePreviewBody) {
      els.mergePreviewBody.classList.remove("is-dragging");
    }
    document.body.classList.remove("cb-pv-dragging-active");

    window.removeEventListener("pointermove", onPreviewDragMove);
    window.removeEventListener("pointerup", onPreviewDragUp);
    window.removeEventListener("pointercancel", onPreviewDragCancel);
    window.removeEventListener("resize", onPreviewDragResize);

    previewDragState.active = false;
    previewDragState.dragging = false;
    previewDragState.pointerId = null;
    previewDragState.entry = null;
    previewDragState.sourceIndex = -1;
    previewDragState.sourceCard = null;
    previewDragState.ghost = null;
    previewDragState.ghostDest = null;
    previewDragState.lastDestNum = -1;
    previewDragState.bodyRect = null;
    previewDragState.cardMetrics = null;
    previewDragState.lastScrollTime = 0;
    previewDragState.pointerDirty = false;

    if (wasDragging) {
      previewDragState.suppressClickUntil = Date.now() + 350;
      if (commit && sourceIndex >= 0 && dropInfo && dropInfo.destIndex !== sourceIndex) {
        moveSequenceEntry(sourceIndex, dropInfo.destIndex, { focusMoved: false });
      }
      window.requestAnimationFrame(function () {
        updatePreviewScrollDock();
        pumpGridRenderQueue();
      });
    }
  }

  function cancelPreviewDrag() {
    if (previewDragState.active || previewDragState.dragging) {
      endPreviewDrag(false);
    }
  }

  function onPreviewDragMove(event) {
    if (!previewDragState.active || event.pointerId !== previewDragState.pointerId) return;
    var dx = event.clientX - previewDragState.startX;
    var dy = event.clientY - previewDragState.startY;

    if (!previewDragState.dragging) {
      if (dx * dx + dy * dy < previewDragState.threshold * previewDragState.threshold) return;
      previewDragState.dragging = true;
      hidePreviewSelBar();
      var builtGhost = buildPreviewDragGhost(
        previewDragState.entry,
        previewDragState.sourceIndex,
        previewDragState.sourceCard
      );
      previewDragState.ghost = builtGhost.ghost;
      previewDragState.ghostDest = builtGhost.dest;
      previewDragState.lastDestNum = previewDragState.sourceIndex + 1;
      /* قراءة هندسة البطاقات في دفعة واحدة قبل تطبيق أنماط السحب */
      capturePreviewDragGeometry();
      if (previewDragState.sourceCard) {
        previewDragState.sourceCard.classList.add("is-dragging");
      }
      if (els.mergePreviewBody) {
        els.mergePreviewBody.classList.add("is-dragging");
      }
      document.body.classList.add("cb-pv-dragging-active");
      window.addEventListener("resize", onPreviewDragResize);
    }

    event.preventDefault();
    previewDragState.lastX = event.clientX;
    previewDragState.lastY = event.clientY;
    previewDragState.pointerDirty = true;
    schedulePreviewDragFrame();
  }

  function onPreviewDragUp(event) {
    if (!previewDragState.active || event.pointerId !== previewDragState.pointerId) return;
    endPreviewDrag(true);
  }

  function onPreviewDragCancel(event) {
    if (!previewDragState.active || event.pointerId !== previewDragState.pointerId) return;
    endPreviewDrag(false);
  }

  function initPreviewDragAndDrop() {
    if (!els.mergePreviewPages) return;
    els.mergePreviewPages.addEventListener("pointerdown", function (event) {
      if (!previewState.open || !isCardViewMode()) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;

      var target = event.target;
      if (!target || !target.closest) return;

      var handle = target.closest(".cb-pv-drag-handle");
      /* لا نبدأ السحب أبدًا عند الضغط داخل حقول الكتابة أو الأزرار أو طبقة النص القابل للنسخ */
      if (!handle && target.closest("input, textarea, select, option, button, a, label, .cb-pv-text-layer")) {
        return;
      }

      /* على اللمس نسمح بالتمرير الطبيعي للبطاقة ولا نسحب إلا من مقبض السحب */
      if (event.pointerType === "touch" && !handle) {
        return;
      }

      var card = target.closest(".cb-merge-page");
      if (!card) return;

      var outlineIdx = Number(card.getAttribute("data-outline-index"));
      var entry = previewState.outline && previewState.outline[outlineIdx];
      if (!entry) return;

      if (handle) event.preventDefault();

      previewDragState.active = true;
      previewDragState.dragging = false;
      previewDragState.pointerId = event.pointerId;
      previewDragState.entry = entry;
      previewDragState.sourceIndex = outlineIdx;
      previewDragState.sourceCard = card;
      previewDragState.startX = event.clientX;
      previewDragState.startY = event.clientY;
      previewDragState.lastX = event.clientX;
      previewDragState.lastY = event.clientY;
      previewDragState.threshold = handle ? 3 : 7;

      window.addEventListener("pointermove", onPreviewDragMove, { passive: false });
      window.addEventListener("pointerup", onPreviewDragUp);
      window.addEventListener("pointercancel", onPreviewDragCancel);
    });
  }

  function openReaderAt(outlineIndex) {
    var outline = previewState.outline || [];
    if (!outline.length) return;
    cancelPreviewDrag();
    var clamped = Math.max(0, Math.min(outline.length - 1, outlineIndex));
    previewState.mode = "reader";
    previewState.readerIndex = clamped;
    syncPreviewToolbar();
    renderReaderCurrent();
    updatePreviewScrollDock();
  }

  function buildDragHandleEl() {
    var dragHandle = document.createElement("span");
    dragHandle.className = "cb-pv-drag-handle";
    dragHandle.title = t("mergePreviewDragPageHint");
    dragHandle.setAttribute("role", "button");
    dragHandle.setAttribute("aria-label", t("mergePreviewDragHandle"));
    dragHandle.innerHTML =
      '<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/></svg>' +
      "<span>" + t("mergePreviewDragHandle") + "</span>";
    return dragHandle;
  }

  function buildQuickOrderButtons(card, outlineIndex, totalCount) {
    var wrap = document.createElement("div");
    wrap.className = "cb-pv-order-btns";

    var prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "cb-pv-order-btn";
    prevBtn.textContent = "←";
    prevBtn.title = t("mergePreviewMoveSlotPrev");
    prevBtn.setAttribute("aria-label", t("mergePreviewMoveSlotPrev"));
    prevBtn.disabled = outlineIndex <= 0;
    prevBtn.addEventListener("click", function () {
      var curIdx = getCardOutlineIndex(card);
      if (curIdx > 0) moveSequenceEntry(curIdx, curIdx - 1, { focusMoved: false });
    });

    var nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "cb-pv-order-btn";
    nextBtn.textContent = "→";
    nextBtn.title = t("mergePreviewMoveSlotNext");
    nextBtn.setAttribute("aria-label", t("mergePreviewMoveSlotNext"));
    nextBtn.disabled = outlineIndex >= totalCount - 1;
    nextBtn.addEventListener("click", function () {
      var curIdx = getCardOutlineIndex(card);
      if (curIdx >= 0) moveSequenceEntry(curIdx, curIdx + 1, { focusMoved: false });
    });

    wrap.appendChild(prevBtn);
    wrap.appendChild(nextBtn);
    return wrap;
  }

  function buildPreviewCard(entry, outlineIndex, totalCount) {
    var card = document.createElement("article");
    card.className = "cb-merge-page";
    card.setAttribute("data-kind", entry.kind);
    card.setAttribute("data-outline-index", String(outlineIndex));
    if (entry.id) card.setAttribute("data-entry-id", entry.id);
    if (
      (previewState.highlightEntryId && entry.id === previewState.highlightEntryId) ||
      (entry.kind === "divider" && entry.item === previewState.highlightItem)
    ) {
      card.classList.add("is-highlight");
    }
    if (previewState.selectedEntryId && entry.id === previewState.selectedEntryId) {
      card.classList.add("is-selected");
    }

    card.addEventListener("click", function (event) {
      if (Date.now() < previewDragState.suppressClickUntil) return;
      selectPreviewEntry(entry.id);
      var selText = window.getSelection ? window.getSelection().toString().trim() : "";
      if (selText) return;
      var targetTag = event.target && event.target.tagName ? event.target.tagName.toUpperCase() : "";
      if (
        targetTag !== "INPUT" &&
        targetTag !== "TEXTAREA" &&
        targetTag !== "SELECT" &&
        document.activeElement &&
        document.activeElement.blur &&
        /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName || "")
      ) {
        document.activeElement.blur();
      }
    });

    var thumb = document.createElement("div");
    thumb.className = "cb-merge-page-thumb is-loading";
    thumb.title = entry.kind === "original" ? t("mergePreviewSelectTextHint") : t("mergePreviewDragPageHint");

    var canvas = document.createElement("canvas");
    canvas.setAttribute("dir", "ltr");
    canvas.setAttribute(
      "aria-label",
      t("mergePreviewCanvasAria").replace("{n}", fmtNum(outlineIndex + 1))
    );
    canvas.setAttribute("role", "img");

    var num = document.createElement("span");
    num.className = "cb-merge-page-num";
    num.textContent = fmtNum(outlineIndex + 1);

    var openBadge = document.createElement("button");
    openBadge.type = "button";
    openBadge.className = "cb-pv-open-badge";
    openBadge.textContent = t("mergePreviewOpenReader");
    openBadge.addEventListener("click", function (event) {
      event.stopPropagation();
      if (Date.now() < previewDragState.suppressClickUntil) return;
      selectPreviewEntry(entry.id);
      var curIdx = getCardOutlineIndex(card);
      openReaderAt(curIdx >= 0 ? curIdx : outlineIndex);
    });

    thumb.appendChild(canvas);
    var textHost = null;
    var textLayer = null;
    if (entry.kind === "original") {
      textHost = document.createElement("div");
      textHost.className = "cb-pv-thumb-text-host";
      textHost.setAttribute("dir", "ltr");
      textLayer = document.createElement("div");
      textLayer.className = "cb-pv-text-layer";
      textLayer.setAttribute("dir", "ltr");
      textHost.appendChild(textLayer);
      thumb.appendChild(textHost);
    }
    if (entry.kind === "blank") {
      var wm = document.createElement("span");
      wm.className = "cb-pv-blank-watermark";
      wm.setAttribute("aria-hidden", "true");
      wm.innerHTML =
        '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>' +
        "<span>" + t("mergePreviewBlankWatermark") + "</span>";
      thumb.appendChild(wm);
    }
    thumb.appendChild(num);
    thumb.appendChild(openBadge);
    thumb.addEventListener("dblclick", function (event) {
      if (entry.kind === "original" && event.target && event.target.closest && event.target.closest(".cb-pv-text-layer")) {
        return;
      }
      event.preventDefault();
      if (Date.now() < previewDragState.suppressClickUntil) return;
      selectPreviewEntry(entry.id);
      var curIdx = getCardOutlineIndex(card);
      openReaderAt(curIdx >= 0 ? curIdx : outlineIndex);
    });
    card.appendChild(thumb);

    var tag = document.createElement("span");
    tag.className = "cb-merge-page-tag";
    tag.textContent =
      entry.kind === "divider"
        ? t("mergePreviewTagDivider")
        : entry.kind === "blank"
          ? t("mergePreviewTagBlank")
          : t("mergePreviewTagOriginal");

    if (entry.kind === "divider") {
      var item = entry.item;
      var head = document.createElement("div");
      head.className = "cb-merge-page-head";

      var headStart = document.createElement("div");
      headStart.className = "cb-merge-page-head-start";
      headStart.appendChild(tag);
      headStart.appendChild(buildDragHandleEl());
      head.appendChild(headStart);

      var headEnd = document.createElement("div");
      headEnd.className = "cb-merge-page-head-start";
      headEnd.appendChild(buildQuickOrderButtons(card, outlineIndex, totalCount));

      var removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "cb-merge-page-remove";
      removeBtn.setAttribute(
        "aria-label",
        t("mergeRemoveAria").replace("{name}", (item && item.name) || entry.name || t("mergeDividerFallback"))
      );
      removeBtn.innerHTML =
        '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6l1 14h10L18 6"/></svg>';
      removeBtn.addEventListener("click", function () {
        removeDividerInPreview(item);
      });
      headEnd.appendChild(removeBtn);
      head.appendChild(headEnd);
      card.appendChild(head);

      var divGridW =
        previewState.mode === "spread"
          ? 540
          : (previewState.size === "lg" ? 480 : (previewState.size === "sm" ? 240 : 340));
      var compactTitle = document.createElement("span");
      compactTitle.className = "cb-pv-divider-compact-title";
      compactTitle.textContent = String((item && item.name) || entry.name || t("mergeDividerFallback")).replace(/\s*\n+\s*/g, " ");
      card.appendChild(compactTitle);
      var dividerRepaintFn = function () {
        compactTitle.textContent = String((item && item.name) || entry.name || t("mergeDividerFallback")).replace(/\s*\n+\s*/g, " ");
        paintDividerHighRes(canvas, item, divGridW, thumb);
      };
      card._cbDividerRepaint = dividerRepaintFn;
      card.appendChild(buildDividerControls(entry, dividerRepaintFn));
    } else if (entry.kind === "blank") {
      var blankHead = document.createElement("div");
      blankHead.className = "cb-merge-page-head";

      var blankHeadStart = document.createElement("div");
      blankHeadStart.className = "cb-merge-page-head-start";
      blankHeadStart.appendChild(tag);
      blankHeadStart.appendChild(buildDragHandleEl());
      blankHead.appendChild(blankHeadStart);

      var blankHeadEnd = document.createElement("div");
      blankHeadEnd.className = "cb-merge-page-head-start";
      blankHeadEnd.appendChild(buildQuickOrderButtons(card, outlineIndex, totalCount));

      var removeBlankBtn = document.createElement("button");
      removeBlankBtn.type = "button";
      removeBlankBtn.className = "cb-merge-page-remove";
      removeBlankBtn.setAttribute("aria-label", t("mergePreviewRemoveBlankAria"));
      removeBlankBtn.title = t("mergePreviewRemoveBlankAria");
      removeBlankBtn.innerHTML =
        '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6l1 14h10L18 6"/></svg>';
      removeBlankBtn.addEventListener("click", function () {
        removeBlankPageById(entry.id);
      });
      blankHeadEnd.appendChild(removeBlankBtn);
      blankHead.appendChild(blankHeadEnd);
      card.appendChild(blankHead);

      var blankActions = document.createElement("div");
      blankActions.className = "cb-pv-orig-actions";
      var addBlankAfter = document.createElement("button");
      addBlankAfter.type = "button";
      addBlankAfter.className = "cb-pv-mini-btn cb-pv-mini-btn--blank";
      addBlankAfter.textContent = t("mergePreviewAddBlankAfter");
      addBlankAfter.addEventListener("click", function () {
        var curIdx = getCardOutlineIndex(card);
        insertBlankPageAt((curIdx >= 0 ? curIdx : outlineIndex) + 1);
      });
      blankActions.appendChild(addBlankAfter);
      card.appendChild(blankActions);
    } else {
      var origHead = document.createElement("div");
      origHead.className = "cb-merge-page-head";

      var origHeadStart = document.createElement("div");
      origHeadStart.className = "cb-merge-page-head-start";
      origHeadStart.appendChild(tag);
      origHeadStart.appendChild(buildDragHandleEl());
      origHead.appendChild(origHeadStart);

      origHead.appendChild(buildQuickOrderButtons(card, outlineIndex, totalCount));
      card.appendChild(origHead);

      var origFoot = document.createElement("div");
      origFoot.className = "cb-pv-orig-foot";
      var meta = document.createElement("span");
      meta.className = "cb-merge-page-count";
      meta.textContent = t("mergePreviewOrigSourceTag").replace("{n}", fmtNum(entry.source));
      origFoot.appendChild(meta);
      card.appendChild(origFoot);

      /* أزرار سريعة لإضافة فاصل أو صفحة بيضاء قبل هذه الصفحة مباشرة وقت المعاينة */
      var origActions = document.createElement("div");
      origActions.className = "cb-pv-orig-actions";

      var addHereBtn = document.createElement("button");
      addHereBtn.type = "button";
      addHereBtn.className = "cb-pv-mini-btn cb-pv-mini-btn--accent";
      addHereBtn.textContent = t("mergePreviewAddBeforeHere");
      origActions.appendChild(addHereBtn);

      var addBlankBeforeBtn = document.createElement("button");
      addBlankBeforeBtn.type = "button";
      addBlankBeforeBtn.className = "cb-pv-mini-btn cb-pv-mini-btn--blank";
      addBlankBeforeBtn.textContent = t("mergePreviewAddBlankShort");
      addBlankBeforeBtn.title = t("mergePreviewAddBlankBefore");
      addBlankBeforeBtn.addEventListener("click", function () {
        var curIdx = getCardOutlineIndex(card);
        insertBlankPageAt(curIdx >= 0 ? curIdx : outlineIndex);
      });
      origActions.appendChild(addBlankBeforeBtn);
      card.appendChild(origActions);

      var inlineForm = document.createElement("form");
      inlineForm.className = "cb-pv-inline-add";
      inlineForm.hidden = true;
      inlineForm.noValidate = true;

      var inlineInput = document.createElement("input");
      inlineInput.type = "text";
      inlineInput.className = "cb-input";
      inlineInput.placeholder = t("mergePreviewAddNamePlaceholder");
      inlineInput.setAttribute("dir", "auto");

      var inlineBtns = document.createElement("div");
      inlineBtns.className = "cb-pv-inline-add-btns";
      var okBtn = document.createElement("button");
      okBtn.type = "submit";
      okBtn.className = "cb-pv-mini-btn cb-pv-mini-btn--accent";
      okBtn.textContent = t("mergePreviewAddConfirm");
      var cancelBtn = document.createElement("button");
      cancelBtn.type = "button";
      cancelBtn.className = "cb-pv-mini-btn";
      cancelBtn.textContent = t("mergePreviewAddCancel");
      inlineBtns.appendChild(okBtn);
      inlineBtns.appendChild(cancelBtn);

      inlineForm.appendChild(inlineInput);
      inlineForm.appendChild(inlineBtns);
      card.appendChild(inlineForm);

      addHereBtn.addEventListener("click", function () {
        inlineForm.hidden = !inlineForm.hidden;
        if (!inlineForm.hidden) inlineInput.focus();
      });
      cancelBtn.addEventListener("click", function () {
        inlineForm.hidden = true;
        inlineInput.value = "";
      });
      inlineForm.addEventListener("submit", function (event) {
        event.preventDefault();
        var added = addDividerInPreview(inlineInput.value, entry.source, null);
        if (added) {
          inlineInput.value = "";
          inlineForm.hidden = true;
        }
      });
    }

    return {
      card: card,
      thumb: thumb,
      canvas: canvas,
      textHost: textHost,
      textLayer: textLayer,
      textRenderedPage: 0,
      textBaseViewport: null,
      textLoading: false,
      textTask: null,
      entry: entry,
      outlineIndex: outlineIndex,
      inView: false,
      renderedWidth: 0,
      queued: false,
      rendering: false,
      cancelFn: null
    };
  }

  function renderGridView(scrollTargetIndex, keepScrollTop) {
    if (!els.mergePreviewPages) return;
    cancelPreviewDrag();
    hidePreviewSelBar();
    clearReaderTextLayer();
    resetGridRenderQueue();
    cancelReaderPrefetch();
    if (readerRenderTask && typeof readerRenderTask.cancel === "function") {
      try { readerRenderTask.cancel(); } catch (e) { /* تجاهل */ }
      readerRenderTask = null;
    }
    if (previewState.observer) {
      previewState.observer.disconnect();
      previewState.observer = null;
    }

    var base = mergeState.pageSize || { width: 595, height: 842 };
    if (base.width > 0 && base.height > 0) {
      els.mergePreviewPages.style.setProperty(
        "--cb-page-ratio",
        Math.round(base.width) + " / " + Math.round(base.height)
      );
    }

    var outline = previewState.outline || [];
    var visible = computeVisibleOutlineIndices(outline);
    previewState.visibleIndices = visible;

    els.mergePreviewPages.innerHTML = "";
    els.mergePreviewEmpty.hidden = visible.length > 0;

    var modeKey = previewState.mode || "grid";
    var sizeKey = previewState.size || "md";
    var builtCards = [];
    var builtByEntryId = {};
    var targetCard = null;
    var targetBuiltIdx = -1;
    var frag = document.createDocumentFragment();

    visible.forEach(function (outlineIndex, listIdx) {
      var entry = outline[outlineIndex];
      var built = buildPreviewCard(entry, outlineIndex, outline.length);
      frag.appendChild(built.card);
      builtCards.push(built);
      if (entry && entry.id) builtByEntryId[entry.id] = built;
      if (outlineIndex === scrollTargetIndex) {
        targetCard = built.card;
        targetBuiltIdx = listIdx;
      }
    });
    previewState.builtCards = builtCards;
    previewState.builtByEntryId = builtByEntryId;
    els.mergePreviewPages.appendChild(frag);

    if (typeof keepScrollTop === "number" && keepScrollTop >= 0 && els.mergePreviewBody) {
      var prevBehavior = els.mergePreviewBody.style.scrollBehavior;
      els.mergePreviewBody.style.scrollBehavior = "auto";
      els.mergePreviewBody.scrollTop = keepScrollTop;
      els.mergePreviewBody.style.scrollBehavior = prevBehavior;
    }

    if ("IntersectionObserver" in window && els.mergePreviewBody) {
      previewState.observer = new IntersectionObserver(
        function (entries) {
          var curMode = previewState.mode || "grid";
          var curSize = previewState.size || "md";
          var leftAny = false;
          entries.forEach(function (obs) {
            var eid = obs.target.getAttribute("data-entry-id") || "";
            var built = builtByEntryId[eid];
            if (!built) return;
            if (obs.isIntersecting) {
              built.inView = true;
              scheduleGridCanvasRender(built, curMode, curSize);
            } else {
              built.inView = false;
              if (built.thumb) built.thumb.classList.remove("is-inview");
              removeBuiltFromRenderQueue(built);
              leftAny = true;
            }
          });
          if (leftAny) {
            cancelOffscreenRenderIfNeeded();
          }
        },
        { root: els.mergePreviewBody, rootMargin: "420px 0px" }
      );
      builtCards.forEach(function (b) {
        previewState.observer.observe(b.card);
      });
    } else {
      builtCards.forEach(function (b) {
        b.inView = true;
        scheduleGridCanvasRender(b, modeKey, sizeKey);
      });
    }

    /* رسم فوري للبطاقات القريبة من الموضع المستهدف أو موضع التمرير الحالي دون انتظار أول دورة لـ IntersectionObserver */
    if (builtCards.length > 0 && "IntersectionObserver" in window && els.mergePreviewBody) {
      var seedCenter = targetBuiltIdx >= 0 ? targetBuiltIdx : 0;
      if (targetBuiltIdx < 0 && typeof keepScrollTop === "number" && keepScrollTop > 40 && els.mergePreviewBody) {
        var viewMid = keepScrollTop + els.mergePreviewBody.clientHeight * 0.5;
        var bestIdx = 0;
        var bestDist = Infinity;
        for (var k = 0; k < builtCards.length; k += 1) {
          var d = Math.abs((builtCards[k].card.offsetTop || 0) + 160 - viewMid);
          if (d < bestDist) {
            bestDist = d;
            bestIdx = k;
          }
        }
        seedCenter = bestIdx;
      }
      var seedStart = Math.max(0, seedCenter - 3);
      var seedEnd = Math.min(builtCards.length - 1, seedCenter + 7);
      for (var sIdx = seedStart; sIdx <= seedEnd; sIdx += 1) {
        builtCards[sIdx].inView = true;
        scheduleGridCanvasRender(builtCards[sIdx], modeKey, sizeKey);
      }
    }

    if (targetCard && targetCard.scrollIntoView) {
      window.requestAnimationFrame(function () {
        try {
          var body = els.mergePreviewBody;
          var farJump =
            body &&
            Math.abs((targetCard.offsetTop || 0) - body.scrollTop) > Math.max(1400, body.clientHeight * 2);
          targetCard.scrollIntoView({
            behavior: farJump ? "auto" : "smooth",
            block: "center"
          });
        } catch (e) { /* تجاهل */ }
        updatePreviewScrollDock();
      });
    } else {
      window.requestAnimationFrame(updatePreviewScrollDock);
    }
  }

  function prefetchReaderAdjacent(outline, currentIdx, targetCssW) {
    cancelReaderPrefetch();
    if (!previewState.open || previewState.mode !== "reader" || !previewState.doc) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var targetPxW = Math.round(targetCssW * dpr);
    var candidates = [];
    if (currentIdx + 1 < outline.length && outline[currentIdx + 1].kind === "original") {
      candidates.push(outline[currentIdx + 1].source);
    }
    if (currentIdx - 1 >= 0 && outline[currentIdx - 1].kind === "original") {
      candidates.push(outline[currentIdx - 1].source);
    }
    var toLoad = candidates.filter(function (pNo) {
      return !getCachedReaderPage(pNo, targetPxW);
    });
    if (!toLoad.length) return;

    var myToken = previewState.renderToken;
    var idx = 0;
    function nextPrefetch() {
      if (
        !previewState.open ||
        previewState.mode !== "reader" ||
        myToken !== previewState.renderToken ||
        idx >= toLoad.length
      ) {
        readerPrefetchTask = null;
        return;
      }
      var pageNo = toLoad[idx];
      idx += 1;
      var off = document.createElement("canvas");
      var handle = { cancelled: false, cancel: null };
      readerPrefetchTask = {
        cancel: function () {
          handle.cancelled = true;
          if (handle.cancel) handle.cancel();
        }
      };
      renderOriginalPageCanvasPx(pageNo, off, targetPxW, false, false, handle).then(function (ok) {
        if (ok && !handle.cancelled && myToken === previewState.renderToken) {
          putCachedReaderPage(pageNo, off);
          nextPrefetch();
        }
      });
    }
    nextPrefetch();
  }

  function renderReaderOriginalWithCache(pageNo, canvas, targetCssW, outline, idx) {
    cancelReaderPrefetch();
    if (readerRenderTask && typeof readerRenderTask.cancel === "function") {
      try { readerRenderTask.cancel(); } catch (e) { /* تجاهل */ }
      readerRenderTask = null;
    }
    var myToken = ++previewState.renderToken;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var targetPxW = Math.round(targetCssW * dpr);

    /* 1) عرض فوري من كاش القارئ إن وُجد بنفس الدقة */
    var cachedHi = getCachedReaderPage(pageNo, targetPxW);
    if (cachedHi) {
      var hiCssH = Math.max(1, Math.round(targetCssW * (cachedHi.height / Math.max(1, cachedHi.width))));
      canvas.style.width = targetCssW + "px";
      canvas.style.height = hiCssH + "px";
      if (els.mergePreviewReaderPage) {
        els.mergePreviewReaderPage.style.width = targetCssW + "px";
        els.mergePreviewReaderPage.style.height = hiCssH + "px";
      }
      blitCanvasFromCache(canvas, cachedHi.canvas, null);
      renderReaderTextLayer(pageNo, targetCssW, myToken);
      prefetchReaderAdjacent(outline, idx, targetCssW);
      return;
    }

    /* 2) عرض المصغّرة المخزّنة فورًا (0ms) بدون وميض أبيض ريثما يكتمل الرسم عالي الدقة */
    var cachedThumb = getCachedThumb(pageNo);
    if (cachedThumb) {
      var thumbCssH = Math.max(1, Math.round(targetCssW * (cachedThumb.height / Math.max(1, cachedThumb.width))));
      canvas.style.width = targetCssW + "px";
      canvas.style.height = thumbCssH + "px";
      if (els.mergePreviewReaderPage) {
        els.mergePreviewReaderPage.style.width = targetCssW + "px";
        els.mergePreviewReaderPage.style.height = thumbCssH + "px";
      }
      blitCanvasFromCache(canvas, cachedThumb.canvas, null);
    }

    renderReaderTextLayer(pageNo, targetCssW, myToken);

    if (!readerBufferCanvas) {
      readerBufferCanvas = document.createElement("canvas");
    }
    var offCanvas = readerBufferCanvas;
    var handle = { cancelled: false, cancel: null };
    readerRenderTask = {
      cancel: function () {
        handle.cancelled = true;
        if (handle.cancel) handle.cancel();
      }
    };

    renderOriginalPageCanvasPx(pageNo, offCanvas, targetPxW, false, false, handle).then(function (ok) {
      if (!ok || handle.cancelled || myToken !== previewState.renderToken) return;
      if (!previewState.open || previewState.mode !== "reader") return;
      readerRenderTask = null;
      var cssH = Math.max(1, Math.round(targetCssW * (offCanvas.height / Math.max(1, offCanvas.width))));
      canvas.style.width = targetCssW + "px";
      canvas.style.height = cssH + "px";
      if (els.mergePreviewReaderPage) {
        els.mergePreviewReaderPage.style.width = targetCssW + "px";
        els.mergePreviewReaderPage.style.height = cssH + "px";
      }
      blitCanvasFromCache(canvas, offCanvas, null);
      putCachedReaderPage(pageNo, offCanvas);
      prefetchReaderAdjacent(outline, idx, targetCssW);
    });
  }

  function renderReaderCurrent() {
    var outline = previewState.outline || [];
    if (!outline.length || !els.mergePreviewReaderCanvas || !els.mergePreviewReaderSide) return;
    hidePreviewSelBar();
    if (
      previewState.renderQueue.length > 0 ||
      previewState.activeRenders > 0 ||
      previewState.prefetchTimer
    ) {
      resetGridRenderQueue();
    }

    var idx = Math.max(0, Math.min(outline.length - 1, previewState.readerIndex));
    previewState.readerIndex = idx;
    var entry = outline[idx];

    if (els.mergePreviewReaderCounter) {
      els.mergePreviewReaderCounter.textContent = fmtNum(idx + 1) + " / " + fmtNum(outline.length);
    }
    if (els.mergePreviewReaderPrev) els.mergePreviewReaderPrev.disabled = idx <= 0;
    if (els.mergePreviewReaderNext) els.mergePreviewReaderNext.disabled = idx >= outline.length - 1;
    if (els.mergePreviewZoomVal) {
      els.mergePreviewZoomVal.textContent = Math.round(previewState.readerZoom * 100) + "%";
    }
    if (els.mergePreviewZoomOut) els.mergePreviewZoomOut.disabled = previewState.readerZoom <= 0.76;
    if (els.mergePreviewZoomIn) els.mergePreviewZoomIn.disabled = previewState.readerZoom >= 1.74;

    var canvas = els.mergePreviewReaderCanvas;
    var wrapW =
      els.mergePreviewReaderCanvasWrap && els.mergePreviewReaderCanvasWrap.clientWidth
        ? els.mergePreviewReaderCanvasWrap.clientWidth - 32
        : 680;
    var baseFitW = Math.min(680, Math.max(300, wrapW));
    var targetCssW = Math.round(baseFitW * previewState.readerZoom);

    if (entry.kind === "divider") {
      cancelReaderPrefetch();
      clearReaderTextLayer();
      if (readerRenderTask && typeof readerRenderTask.cancel === "function") {
        try { readerRenderTask.cancel(); } catch (e) { /* تجاهل */ }
        readerRenderTask = null;
      }
      previewState.renderToken += 1;
      var base = mergeState.pageSize || { width: 595, height: 842 };
      canvas.style.width = targetCssW + "px";
      canvas.style.height = Math.round(targetCssW * (base.height / Math.max(1, base.width))) + "px";
      paintDividerHighRes(canvas, entry.item, targetCssW);
      prefetchReaderAdjacent(outline, idx, targetCssW);
    } else if (entry.kind === "blank") {
      cancelReaderPrefetch();
      clearReaderTextLayer();
      if (readerRenderTask && typeof readerRenderTask.cancel === "function") {
        try { readerRenderTask.cancel(); } catch (e) { /* تجاهل */ }
        readerRenderTask = null;
      }
      previewState.renderToken += 1;
      paintBlankPageCanvas(canvas, targetCssW, null, true);
      prefetchReaderAdjacent(outline, idx, targetCssW);
    } else {
      renderReaderOriginalWithCache(entry.source, canvas, targetCssW, outline, idx);
    }

    /* تحديث الشريط الجانبي لوضع القراءة */
    var side = els.mergePreviewReaderSide;
    side.innerHTML = "";

    var head = document.createElement("div");
    head.className = "cb-merge-page-head";
    var badge = document.createElement("span");
    badge.className = "cb-merge-page-tag";
    badge.textContent =
      entry.kind === "divider"
        ? t("mergePreviewTagDivider") + " • " + t("mergePreviewPageTag").replace("{n}", fmtNum(idx + 1))
        : entry.kind === "blank"
          ? t("mergePreviewTagBlank") + " • " + t("mergePreviewPageTag").replace("{n}", fmtNum(idx + 1))
          : t("mergePreviewTagOriginal") + " • " + t("mergePreviewPageTag").replace("{n}", fmtNum(entry.source));
    head.appendChild(badge);

    /* صندوق نقل الصفحة الحالية لأي موضع + إضافة صفحة بيضاء قبلها/بعدها (متاح لكل أنواع الصفحات) */
    var buildReaderOrderAndBlankTools = function () {
      var frag = document.createDocumentFragment();
      var orderBox = document.createElement("div");
      orderBox.className = "cb-pv-reader-order-box";

      var orderLbl = document.createElement("span");
      orderLbl.className = "cb-pv-reader-order-label";
      orderLbl.textContent = t("mergePreviewReaderPosLabel");
      orderBox.appendChild(orderLbl);

      var orderRow = document.createElement("div");
      orderRow.className = "cb-pv-reader-order-row";

      var stepPrev = document.createElement("button");
      stepPrev.type = "button";
      stepPrev.className = "cb-pv-move-btn";
      stepPrev.textContent = "←";
      stepPrev.title = t("mergePreviewMoveSlotPrev");
      stepPrev.disabled = idx <= 0;
      stepPrev.addEventListener("click", function () {
        moveSequenceEntry(idx, idx - 1, { focusMoved: true });
      });

      var posInput = document.createElement("input");
      posInput.type = "number";
      posInput.className = "cb-input cb-pv-move-input";
      posInput.min = "1";
      posInput.max = String(outline.length);
      posInput.step = "1";
      posInput.value = String(idx + 1);
      posInput.setAttribute("aria-label", t("mergePreviewReaderPosLabel"));

      var applyPos = function () {
        var nextPos = Math.round(Number(posInput.value));
        if (!isFinite(nextPos) || nextPos < 1 || nextPos > outline.length) {
          posInput.value = String(idx + 1);
          return;
        }
        if (nextPos - 1 !== idx) {
          moveSequenceEntry(idx, nextPos - 1, { focusMoved: true });
        }
      };
      posInput.addEventListener("change", applyPos);
      posInput.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter") {
          ev.preventDefault();
          applyPos();
        }
      });

      var stepNext = document.createElement("button");
      stepNext.type = "button";
      stepNext.className = "cb-pv-move-btn";
      stepNext.textContent = "→";
      stepNext.title = t("mergePreviewMoveSlotNext");
      stepNext.disabled = idx >= outline.length - 1;
      stepNext.addEventListener("click", function () {
        moveSequenceEntry(idx, idx + 1, { focusMoved: true });
      });

      orderRow.appendChild(stepPrev);
      orderRow.appendChild(posInput);
      orderRow.appendChild(stepNext);
      orderBox.appendChild(orderRow);
      frag.appendChild(orderBox);

      var blankRow = document.createElement("div");
      blankRow.className = "cb-pv-reader-blank-row";

      var bBefore = document.createElement("button");
      bBefore.type = "button";
      bBefore.className = "cb-pv-mini-btn cb-pv-mini-btn--blank";
      bBefore.textContent = t("mergePreviewAddBlankBefore");
      bBefore.addEventListener("click", function () {
        insertBlankPageAt(idx);
      });

      var bAfter = document.createElement("button");
      bAfter.type = "button";
      bAfter.className = "cb-pv-mini-btn cb-pv-mini-btn--blank";
      bAfter.textContent = t("mergePreviewAddBlankAfter");
      bAfter.addEventListener("click", function () {
        insertBlankPageAt(idx + 1);
      });

      blankRow.appendChild(bBefore);
      blankRow.appendChild(bAfter);
      frag.appendChild(blankRow);
      return frag;
    };

    if (entry.kind === "divider") {
      var delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "cb-merge-page-remove";
      delBtn.setAttribute(
        "aria-label",
        t("mergeRemoveAria").replace("{name}", entry.name || t("mergeDividerFallback"))
      );
      delBtn.innerHTML =
        '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6l1 14h10L18 6"/></svg>';
      delBtn.addEventListener("click", function () {
        removeDividerInPreview(entry.item);
      });
      head.appendChild(delBtn);
      side.appendChild(head);

      var divHint = document.createElement("p");
      divHint.textContent = t("mergePreviewReaderDivHint");
      side.appendChild(divHint);

      side.appendChild(buildReaderOrderAndBlankTools());

      side.appendChild(
        buildDividerControls(entry, function () {
          paintDividerHighRes(canvas, entry.item, targetCssW);
        })
      );
    } else if (entry.kind === "blank") {
      var delBlankBtn = document.createElement("button");
      delBlankBtn.type = "button";
      delBlankBtn.className = "cb-merge-page-remove";
      delBlankBtn.setAttribute("aria-label", t("mergePreviewRemoveBlankAria"));
      delBlankBtn.innerHTML =
        '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6l1 14h10L18 6"/></svg>';
      delBlankBtn.addEventListener("click", function () {
        removeBlankPageById(entry.id);
      });
      head.appendChild(delBlankBtn);
      side.appendChild(head);

      var blankTitle = document.createElement("h3");
      blankTitle.textContent = t("mergePreviewBlankWatermark");
      side.appendChild(blankTitle);

      var blankHint = document.createElement("p");
      blankHint.textContent = t("mergePreviewReaderBlankHint");
      side.appendChild(blankHint);

      side.appendChild(buildReaderOrderAndBlankTools());
    } else {
      side.appendChild(head);
      var origTitle = document.createElement("h3");
      origTitle.textContent = t("mergePreviewPageTag").replace("{n}", fmtNum(entry.source));
      side.appendChild(origTitle);

      var origHint = document.createElement("p");
      origHint.textContent = t("mergePreviewReaderOrigHint");
      side.appendChild(origHint);

      side.appendChild(buildReaderOrderAndBlankTools());

      /* نموذج إضافة فاصل زيادة قبل هذه الصفحة مباشرة */
      var readerAdd = document.createElement("form");
      readerAdd.className = "cb-pv-inline-add";
      readerAdd.noValidate = true;

      var rLabel = document.createElement("span");
      rLabel.className = "cb-pv-add-label";
      rLabel.textContent = t("mergePreviewAddBeforeHere");

      var rInput = document.createElement("input");
      rInput.type = "text";
      rInput.className = "cb-input";
      rInput.placeholder = t("mergePreviewAddNamePlaceholder");
      rInput.setAttribute("dir", "auto");

      var rSubmit = document.createElement("button");
      rSubmit.type = "submit";
      rSubmit.className = "btn btn-primary cb-pv-add-submit";
      rSubmit.textContent = t("mergePreviewAddSubmit");

      readerAdd.appendChild(rLabel);
      readerAdd.appendChild(rInput);
      readerAdd.appendChild(rSubmit);
      readerAdd.addEventListener("submit", function (event) {
        event.preventDefault();
        var added = addDividerInPreview(rInput.value, entry.source, null);
        if (added) rInput.value = "";
      });
      side.appendChild(readerAdd);

      /* عرض الفواصل الموجودة قبل هذه الصفحة لسهولة التعديل السريع */
      var hereDividers = [];
      outline.forEach(function (e, i) {
        if (e.kind === "divider" && e.page === entry.source) {
          hereDividers.push({ entry: e, outlineIndex: i });
        }
      });
      if (hereDividers.length) {
        var listTitle = document.createElement("p");
        listTitle.style.fontWeight = "700";
        listTitle.textContent = t("mergePreviewDividersHere");
        side.appendChild(listTitle);

        hereDividers.forEach(function (d) {
          var jumpBtn = document.createElement("button");
          jumpBtn.type = "button";
          jumpBtn.className = "cb-pv-mini-btn cb-pv-mini-btn--accent";
          jumpBtn.textContent = d.entry.name;
          jumpBtn.addEventListener("click", function () {
            openReaderAt(d.outlineIndex);
          });
          side.appendChild(jumpBtn);
        });
      }
    }
  }

  function refreshLivePreview(options) {
    if (!previewState.open) return;
    options = options || {};
    var prevScroll = els.mergePreviewBody ? els.mergePreviewBody.scrollTop : 0;

    var outline = buildPreviewOutline();
    previewState.outline = outline;

    var focusIndex = -1;
    if (options.focusEntryId) {
      focusIndex = findOutlineIndexForEntryId(outline, options.focusEntryId);
    } else if (options.focusItem) {
      focusIndex = findOutlineIndexForItem(outline, options.focusItem);
    } else if (options.focusOriginalPage) {
      focusIndex = findOutlineIndexForOriginalPage(outline, options.focusOriginalPage);
    } else if (typeof options.focusOutlineIndex === "number") {
      focusIndex = options.focusOutlineIndex;
    }

    if (previewState.mode === "reader") {
      if (focusIndex >= 0) {
        previewState.readerIndex = focusIndex;
      } else {
        previewState.readerIndex = Math.max(
          0,
          Math.min(outline.length - 1, previewState.readerIndex)
        );
      }
    }

    syncPreviewToolbar();

    if (previewState.mode === "reader") {
      renderReaderCurrent();
      updatePreviewScrollDock();
    } else {
      var keepTop = focusIndex < 0 && options.keepPosition ? prevScroll : -1;
      renderGridView(focusIndex, keepTop);
    }

    var divCount = outline.filter(function (e) { return e.kind === "divider"; }).length;
    var blankCount = outline.filter(function (e) { return e.kind === "blank"; }).length;
    var readyMsg = blankCount > 0
      ? t("mergePreviewReadyWithBlanks")
          .replace("{n}", fmtNum(divCount))
          .replace("{b}", fmtNum(blankCount))
          .replace("{total}", fmtNum(outline.length))
      : t("mergePreviewReady")
          .replace("{n}", fmtNum(divCount))
          .replace("{total}", fmtNum(outline.length));
    setPreviewStatus(readyMsg, "ok");
    setPreviewBusy(false);
  }

  function openMergePreview() {
    if (!els.mergePreviewModal) return;
    if (!mergeState.bytes) {
      showToast(t("mergeToastNoFile"));
      return;
    }

    previewState.lastFocus = document.activeElement;
    previewState.open = true;
    previewState.stale = false;
    previewState.bytes = null;
    previewState.highlightItem = null;
    previewState.highlightEntryId = "";
    previewState.selectedEntryId = "";
    previewState.spreadZoom = 1;
    previewState.mode = "grid";
    previewState.filter = "all";
    previewState.readerIndex = 0;
    els.mergePreviewModal.hidden = false;
    document.body.classList.add("cb-modal-open");
    if (els.mergePreviewClose) els.mergePreviewClose.focus();
    renderMergePreview(false);
  }

  function closeMergePreview() {
    if (!els.mergePreviewModal) return;
    cancelPreviewDrag();
    hidePreviewSelBar();
    clearReaderTextLayer();
    resetGridRenderQueue();
    cancelReaderPrefetch();
    if (readerRenderTask && typeof readerRenderTask.cancel === "function") {
      try { readerRenderTask.cancel(); } catch (e) { /* تجاهل */ }
      readerRenderTask = null;
    }
    previewState.open = false;
    previewState.token += 1;
    previewState.renderToken += 1;
    previewState.stale = false;
    previewState.highlightItem = null;
    previewState.highlightEntryId = "";
    previewState.selectedEntryId = "";
    previewState.builtCards = [];
    previewState.builtByEntryId = {};
    if (previewState.observer) {
      previewState.observer.disconnect();
      previewState.observer = null;
    }
    /* نُبقي مستند PDF المشترك وكاش المصغّرات دافئَين طالما نفس الرسالة مرفوعة
       فيكون إعادة فتح المعاينة فوريًا بدون إعادة قراءة الملف أو إعادة رسم الصفحات */
    els.mergePreviewModal.hidden = true;
    if (els.mergePreviewScrollDock) els.mergePreviewScrollDock.hidden = true;
    if (els.mergePreviewPages) els.mergePreviewPages.innerHTML = "";
    if (els.mergePreviewReaderSide) els.mergePreviewReaderSide.innerHTML = "";
    document.body.classList.remove("cb-modal-open");

    var target = previewState.lastFocus;
    if (!target || target === document.body) target = els.mergePreviewBtn;
    if (target && target.focus) {
      try { target.focus(); } catch (error) { /* تجاهل */ }
    }
  }

  async function renderMergePreview(reloadDoc) {
    if (!previewState.open) return;
    if (!mergeState.bytes) {
      setPreviewStatus(t("mergeToastNoFile"), "error");
      return;
    }

    var token = ++previewState.token;
    setPreviewBusy(true);
    setPreviewStatus(t("mergePreviewRendering"));

    try {
      var design = getDesign(els.mergeDesign ? els.mergeDesign.value : state.tpl);
      var fKey = fontKey(els.mergeFontSelect ? els.mergeFontSelect.value : state.font);
      var opts = mergeOptions();
      /* نُطلق تحميل قالب الفاصل والخط في الخلفية بدون حجب عرض صفحات الرسالة الأصلية */
      ensureArtAsync(design.n);
      ensureFontsLoaded(fKey, opts.bold);

      if (reloadDoc) {
        clearPreviewThumbCache();
      }
      var doc = await getSharedMergePdfDoc(!!reloadDoc);
      if (token !== previewState.token || !previewState.open) return;
      previewState.doc = doc;

      refreshLivePreview({});
    } catch (error) {
      if (window.console && console.error) console.error("preview failed", error);
      if (token !== previewState.token) return;
      var message = mergeErrorMessage(error);
      setPreviewStatus(message, "error");
      setPreviewBusy(false);
    }
  }

  async function downloadFromPreview() {
    var items = mergeItemsOrToast();
    if (!items) return;

    if (previewState.bytes && !previewState.stale) {
      var bytes = previewState.bytes;
      var outline = previewState.outline || [];
      savePdfBytes(bytes, mergedFileName());
      var cachedMsg = formatMergeDoneMessage(
        outline.filter(function (e) { return e.kind === "divider"; }).length,
        outline.filter(function (e) { return e.kind === "blank"; }).length,
        outline.length
      );
      setPreviewStatus(cachedMsg, "ok");
      mergeSetStatus(cachedMsg, "ok");
      return;
    }

    previewState.exporting = true;
    setPreviewBusy(true);
    setPreviewStatus(t("mergePreviewBuilding"));
    showMergeProgress(t("mergeProgressTitle"), t("mergeProgressReading"));
    try {
      var result = await buildMergedPdf(items, function (pct, stage, step) {
        updateMergeProgress(pct, stage, step);
      });
      previewState.bytes = result.bytes;
      previewState.stale = false;
      savePdfBytes(result.bytes, mergedFileName());
      var doneMsg = formatMergeDoneMessage(result.dividers, result.blanks || 0, result.pages);
      setPreviewStatus(doneMsg, "ok");
      mergeSetStatus(doneMsg, "ok");
      hideMergeProgress(false);
    } catch (error) {
      hideMergeProgress(true);
      if (window.console && console.error) console.error("merge from preview failed", error);
      var msg = mergeErrorMessage(error);
      showToast(msg);
      setPreviewStatus(msg, "error");
    } finally {
      previewState.exporting = false;
      setPreviewBusy(false);
      if (previewState.open) {
        window.requestAnimationFrame(pumpGridRenderQueue);
      }
    }
  }

  /* ------------------------- ربط أحداث القسم ------------------------- */
  function bindMergeEvents() {
    els.mergeTitles.addEventListener("input", function () {
      syncMergeTitles();
      scheduleMergePreview();
    });

    els.mergeFromStudio.addEventListener("click", function () {
      var titles = state.titles
        .map(function (name) {
          return String(name || "").replace(/\s*\n+\s*/g, " ").trim();
        })
        .filter(Boolean);

      if (!titles.length) {
        showToast(t("mergeToastNoTitles"));
        return;
      }
      els.mergeTitles.value = titles.join("\n");
      syncMergeTitles();
      scheduleMergePreview();
    });

    els.mergeDesign.addEventListener("change", function () {
      mergeState.designChosen = els.mergeDesign.value || MERGE_DEFAULT_DESIGN;
      syncMergeDesignPickerUI();
      scheduleMergePreview();
    });
    if (els.mergeDesignToggle) {
      els.mergeDesignToggle.addEventListener("click", function () {
        setMergeDesignDrawerOpen(!mergeState.designDrawerOpen);
      });
    }
    if (els.mergeScaleDown) {
      els.mergeScaleDown.addEventListener("click", function () {
        setMergeGlobalScale((mergeState.globalScale || 1) - SCALE_STEP);
      });
    }
    if (els.mergeScaleUp) {
      els.mergeScaleUp.addEventListener("click", function () {
        setMergeGlobalScale((mergeState.globalScale || 1) + SCALE_STEP);
      });
    }
    if (els.mergeScaleValue) {
      els.mergeScaleValue.addEventListener("click", function () {
        setMergeGlobalScale(1);
      });
    }
    if (els.mergeApplyUnified) {
      els.mergeApplyUnified.addEventListener("click", applyUnifiedStyleToAllDividers);
    }
    if (els.mergePreviewUnifiedWrap) {
      els.mergePreviewUnifiedWrap.addEventListener("change", function () {
        syncMergeWrapSelects(els.mergePreviewUnifiedWrap.value);
        scheduleMergePreview();
      });
    }
    if (els.mergePreviewUnifiedScaleDown) {
      els.mergePreviewUnifiedScaleDown.addEventListener("click", function () {
        setMergeGlobalScale((mergeState.globalScale || 1) - SCALE_STEP);
      });
    }
    if (els.mergePreviewUnifiedScaleUp) {
      els.mergePreviewUnifiedScaleUp.addEventListener("click", function () {
        setMergeGlobalScale((mergeState.globalScale || 1) + SCALE_STEP);
      });
    }
    if (els.mergePreviewUnifiedScaleVal) {
      els.mergePreviewUnifiedScaleVal.addEventListener("click", function () {
        setMergeGlobalScale(1);
      });
    }
    if (els.mergePreviewApplyUnified) {
      els.mergePreviewApplyUnified.addEventListener("click", applyUnifiedStyleToAllDividers);
    }
    els.mergeFontSelect.addEventListener("change", function () {
      updateMergeFontUI();
      syncMergeFontForSelection();
      scheduleMergePreview();
    });
    if (els.mergeFontFile) {
      els.mergeFontFile.addEventListener("change", function () {
        var file = els.mergeFontFile.files && els.mergeFontFile.files[0];
        if (file) handleMergeFontFile(file);
      });
    }
    if (els.mergeFontClear) {
      els.mergeFontClear.addEventListener("click", clearMergeFont);
    }
    if (els.mergeWrap) {
      els.mergeWrap.addEventListener("change", function () {
        syncMergeWrapSelects(els.mergeWrap.value);
        scheduleMergePreview();
      });
    }
    els.mergeBold.addEventListener("change", function () {
      updateMergeFontUI();
      scheduleMergePreview();
    });
    if (els.mergeAllowRepeat) {
      els.mergeAllowRepeat.addEventListener("change", function () {
        updateMergeSummary();
        if (previewState.open) markPreviewStale();
      });
    }
    if (els.mergeAutoSource) {
      els.mergeAutoSource.addEventListener("change", function () {
        if (mergeState.autoOpen && mergeState.pages) {
          detectMergeDividers();
        }
      });
    }

    els.mergeColorOn.addEventListener("change", function () {
      els.mergeColor.disabled = !els.mergeColorOn.checked;
      scheduleMergePreview();
    });
    els.mergeColor.addEventListener("input", scheduleMergePreview);

    els.mergeFile.addEventListener("change", function () {
      var file = els.mergeFile.files && els.mergeFile.files[0];
      if (file) handleMergeFile(file);
    });

    ["dragenter", "dragover"].forEach(function (type) {
      els.mergeDrop.addEventListener(type, function (event) {
        event.preventDefault();
        els.mergeDrop.classList.add("is-dragover");
      });
    });

    ["dragleave", "dragend", "drop"].forEach(function (type) {
      els.mergeDrop.addEventListener(type, function (event) {
        if (type === "drop") event.preventDefault();
        els.mergeDrop.classList.remove("is-dragover");
      });
    });

    els.mergeDrop.addEventListener("drop", function (event) {
      var files = event.dataTransfer && event.dataTransfer.files;
      var file = files && files[0];
      if (file) handleMergeFile(file);
    });

    els.mergeLogo.addEventListener("change", function () {
      var file = els.mergeLogo.files && els.mergeLogo.files[0];
      if (file) handleMergeLogo(file);
    });
    els.mergeLogoClear.addEventListener("click", clearMergeLogo);

    els.mergeScan.addEventListener("click", scanMerge);
    if (els.mergeAutoDetect) {
      els.mergeAutoDetect.addEventListener("click", detectMergeDividers);
    }
    if (els.mergeAutoList) {
      els.mergeAutoList.addEventListener("click", onMergeAutoListClick);
      els.mergeAutoList.addEventListener("input", onMergeAutoListInput);
    }
    if (els.mergeAutoConfirm) {
      els.mergeAutoConfirm.addEventListener("click", confirmMergeAutoDividers);
    }
    if (els.mergeAutoRestore) {
      els.mergeAutoRestore.addEventListener("click", restoreMergeAutoCandidates);
    }
    if (els.mergeAutoCancel) {
      els.mergeAutoCancel.addEventListener("click", cancelMergeAuto);
    }
    els.mergeDownload.addEventListener("click", downloadMergedPdf);
    if (els.mergeDownloadWord) {
      els.mergeDownloadWord.addEventListener("click", downloadMergeWord);
    }
    if (els.mergePreviewDownloadWord) {
      els.mergePreviewDownloadWord.addEventListener("click", downloadMergeWord);
    }
    els.mergeRows.addEventListener("input", onMergeRowsInput);
    els.mergeRows.addEventListener("click", onMergeRowsClick);
    els.mergeAddForm.addEventListener("submit", onMergeAddSubmit);

    if (els.mergePreviewBtn) {
      els.mergePreviewBtn.addEventListener("click", openMergePreview);
    }
    if (els.mergePreviewClose) {
      els.mergePreviewClose.addEventListener("click", closeMergePreview);
    }
    if (els.mergePreviewModal) {
      els.mergePreviewModal.addEventListener("click", function (event) {
        if (event.target && event.target.hasAttribute("data-merge-modal-close")) {
          closeMergePreview();
        }
      });
    }
    if (els.mergePreviewRefresh) {
      els.mergePreviewRefresh.addEventListener("click", function () {
        renderMergePreview(false);
      });
    }
    if (els.mergePreviewDownload) {
      els.mergePreviewDownload.addEventListener("click", downloadFromPreview);
    }
    if (els.mergePreviewModeGrid) {
      els.mergePreviewModeGrid.addEventListener("click", function () {
        var wasReader = previewState.mode === "reader";
        previewState.mode = "grid";
        refreshLivePreview(wasReader ? { focusOutlineIndex: previewState.readerIndex } : { keepPosition: true });
      });
    }
    if (els.mergePreviewModeSpread) {
      els.mergePreviewModeSpread.addEventListener("click", function () {
        var wasReader = previewState.mode === "reader";
        previewState.mode = "spread";
        refreshLivePreview(wasReader ? { focusOutlineIndex: previewState.readerIndex } : { keepPosition: true });
      });
    }
    if (els.mergePreviewModeReader) {
      els.mergePreviewModeReader.addEventListener("click", function () {
        previewState.mode = "reader";
        refreshLivePreview({});
      });
    }
    if (els.mergePreviewFilterGroup) {
      els.mergePreviewFilterGroup.addEventListener("click", function (event) {
        var btn = event.target.closest ? event.target.closest("[data-filter]") : null;
        if (!btn) return;
        previewState.filter = btn.getAttribute("data-filter") || "all";
        refreshLivePreview({});
      });
    }
    if (els.mergePreviewSizeGroup) {
      els.mergePreviewSizeGroup.addEventListener("click", function (event) {
        var btn = event.target.closest ? event.target.closest("[data-size]") : null;
        if (!btn) return;
        previewState.size = btn.getAttribute("data-size") || "md";
        refreshLivePreview({ keepPosition: true });
      });
    }
    if (els.mergePreviewSpreadZoomOut) {
      els.mergePreviewSpreadZoomOut.addEventListener("click", function () {
        applySpreadZoom((previewState.spreadZoom || 1) - 0.1);
      });
    }
    if (els.mergePreviewSpreadZoomIn) {
      els.mergePreviewSpreadZoomIn.addEventListener("click", function () {
        applySpreadZoom((previewState.spreadZoom || 1) + 0.1);
      });
    }
    if (els.mergePreviewSpreadZoomVal) {
      els.mergePreviewSpreadZoomVal.addEventListener("click", function () {
        applySpreadZoom(1);
      });
    }
    if (els.mergePreviewJumpDivider) {
      els.mergePreviewJumpDivider.addEventListener("change", function () {
        var raw = els.mergePreviewJumpDivider.value;
        if (!raw) return;
        var idx = Number(raw);
        if (!isFinite(idx)) return;
        var entry = previewState.outline && previewState.outline[idx];
        previewState.highlightItem = entry && entry.kind === "divider" ? entry.item : null;
        previewState.highlightEntryId = entry ? entry.id : "";
        if (previewState.mode === "reader") {
          openReaderAt(idx);
        } else {
          refreshLivePreview({ focusOutlineIndex: idx });
        }
        els.mergePreviewJumpDivider.value = "";
      });
    }
    if (els.mergePreviewJumpForm) {
      els.mergePreviewJumpForm.addEventListener("submit", function (event) {
        event.preventDefault();
        var raw = els.mergePreviewJumpPage ? els.mergePreviewJumpPage.value : "";
        var pageNo = Number(raw);
        if (!isFinite(pageNo) || pageNo < 1 || pageNo > mergeState.pageCount) {
          showToast(t("mergeToastPageInvalid"));
          return;
        }
        pageNo = Math.round(pageNo);
        if (isCardViewMode() && previewState.filter !== "all") {
          previewState.filter = "all";
        }
        refreshLivePreview({ focusOriginalPage: pageNo });
      });
    }
    if (els.mergePreviewAddForm) {
      els.mergePreviewAddForm.addEventListener("submit", function (event) {
        event.preventDefault();
        var name = els.mergePreviewAddName ? els.mergePreviewAddName.value : "";
        var page = els.mergePreviewAddPage ? els.mergePreviewAddPage.value : "";
        var added = addDividerInPreview(name, page, null);
        if (added) {
          if (els.mergePreviewAddName) els.mergePreviewAddName.value = "";
          if (els.mergePreviewAddPage) els.mergePreviewAddPage.value = "";
          if (els.mergePreviewAddName) els.mergePreviewAddName.focus();
        }
      });
    }
    if (els.mergePreviewAddBlankBtn) {
      els.mergePreviewAddBlankBtn.addEventListener("click", function () {
        var seq = ensurePageSequence();
        if (!seq.length) return;
        var raw = els.mergePreviewAddPage ? els.mergePreviewAddPage.value.trim() : "";
        var insertAt = 0;
        if (raw) {
          var pageNo = Math.round(Number(raw));
          if (!isFinite(pageNo) || pageNo < 1 || pageNo > mergeState.pageCount) {
            showToast(t("mergeToastPageInvalid"));
            return;
          }
          var origIdx = findOriginalIndexInSeq(seq, pageNo);
          insertAt = origIdx >= 0 ? origIdx : seq.length;
        } else if (previewState.mode === "reader") {
          insertAt = previewState.readerIndex;
        } else {
          insertAt = 0;
        }
        insertBlankPageAt(insertAt);
      });
    }
    if (els.mergePreviewReaderPrev) {
      els.mergePreviewReaderPrev.addEventListener("click", function () {
        openReaderAt(previewState.readerIndex - 1);
      });
    }
    if (els.mergePreviewReaderNext) {
      els.mergePreviewReaderNext.addEventListener("click", function () {
        openReaderAt(previewState.readerIndex + 1);
      });
    }
    if (els.mergePreviewZoomOut) {
      els.mergePreviewZoomOut.addEventListener("click", function () {
        previewState.readerZoom = Math.max(0.75, Math.round((previewState.readerZoom - 0.15) * 100) / 100);
        renderReaderCurrent();
      });
    }
    if (els.mergePreviewZoomIn) {
      els.mergePreviewZoomIn.addEventListener("click", function () {
        previewState.readerZoom = Math.min(1.75, Math.round((previewState.readerZoom + 0.15) * 100) / 100);
        renderReaderCurrent();
      });
    }
    if (els.mergePreviewBody) {
      els.mergePreviewBody.addEventListener(
        "wheel",
        function (event) {
          if (!previewState.open || previewState.mode !== "spread") return;
          if (!event.ctrlKey && !event.metaKey) return;
          event.preventDefault();
          var step = event.deltaY > 0 ? -0.1 : 0.1;
          applySpreadZoom((previewState.spreadZoom || 1) + step);
        },
        { passive: false }
      );
      els.mergePreviewBody.addEventListener(
        "scroll",
        function () {
          if (!previewState.open) return;
          hidePreviewSelBar();
          if (previewDragState.dragging) {
            /* أثناء السحب: نحدّث هدف الإفلات فقط عند التمرير بعجلة الماوس دون تشغيل رندر PDF في الخلفية */
            previewDragState.pointerDirty = true;
            schedulePreviewDragFrame();
            return;
          }
          var now = performance.now ? performance.now() : Date.now();
          var curTop = els.mergePreviewBody.scrollTop;
          var dt = Math.max(1, now - (previewState.lastScrollTime || 0));
          var velocity = Math.abs(curTop - (previewState.lastScrollTop || 0)) / dt;
          previewState.lastScrollTop = curTop;
          previewState.lastScrollTime = now;

          /* نوقف ضخ الرندر فقط أثناء التمرير السريع جدًا، أما التمرير العادي فيستمر الرندر فورًا */
          if (velocity > 2.2) {
            previewState.isScrolling = true;
            if (previewState.scrollIdleTimer) {
              window.clearTimeout(previewState.scrollIdleTimer);
            }
            previewState.scrollIdleTimer = window.setTimeout(function () {
              previewState.scrollIdleTimer = 0;
              previewState.isScrolling = false;
              cancelOffscreenRenderIfNeeded();
              pumpGridRenderQueue();
            }, 45);
          } else {
            if (previewState.scrollIdleTimer) {
              window.clearTimeout(previewState.scrollIdleTimer);
              previewState.scrollIdleTimer = 0;
            }
            previewState.isScrolling = false;
            pumpGridRenderQueue();
          }
          if (!previewState.scrollDockRaf) {
            previewState.scrollDockRaf = window.requestAnimationFrame(function () {
              previewState.scrollDockRaf = 0;
              updatePreviewScrollDock();
            });
          }
        },
        { passive: true }
      );
    }
    if (els.mergePreviewScrollTop) {
      els.mergePreviewScrollTop.addEventListener("click", function () {
        if (!els.mergePreviewBody) return;
        els.mergePreviewBody.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
    if (els.mergePreviewScrollBottom) {
      els.mergePreviewScrollBottom.addEventListener("click", function () {
        if (!els.mergePreviewBody) return;
        els.mergePreviewBody.scrollTo({
          top: els.mergePreviewBody.scrollHeight,
          behavior: "smooth"
        });
      });
    }
    initPreviewDragAndDrop();
    initPreviewTextSelection();
    document.addEventListener("keydown", function (event) {
      if (!previewState.open) return;
      if (event.key === "Escape") {
        if (previewDragState.dragging || previewDragState.active) {
          cancelPreviewDrag();
          return;
        }
        closeMergePreview();
        return;
      }

      var tag = event.target && event.target.tagName ? event.target.tagName.toUpperCase() : "";
      var isTextField = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

      /* زر Insert: إضافة صفحة بيضاء فارغة مباشرة بعد الصفحة المحددة (في الشبكة أو الصفحتين أو القراءة) */
      if ((event.key === "Insert" || event.code === "Insert") && !isTextField) {
        event.preventDefault();
        if (previewState.mode === "reader") {
          insertBlankPageAt(previewState.readerIndex + 1);
          return;
        }
        var selIdx = findOutlineIndexForEntryId(previewState.outline, previewState.selectedEntryId);
        if (selIdx >= 0) {
          insertBlankPageAt(selIdx + 1, { keepScroll: true });
        } else {
          showToast(t("mergePreviewInsertNeedSelect"));
        }
        return;
      }

      /* اختصارات التكبير/التصغير (Ctrl + / - / 0) في نظام الصفحتين */
      if (previewState.mode === "spread" && (event.ctrlKey || event.metaKey)) {
        if (event.key === "-" || event.key === "_") {
          event.preventDefault();
          applySpreadZoom((previewState.spreadZoom || 1) - 0.1);
          return;
        }
        if (event.key === "+" || event.key === "=") {
          event.preventDefault();
          applySpreadZoom((previewState.spreadZoom || 1) + 0.1);
          return;
        }
        if (event.key === "0") {
          event.preventDefault();
          applySpreadZoom(1);
          return;
        }
      }

      if (previewState.mode !== "reader") return;
      if (isTextField) return;
      /* ترتيب الرسالة دائمًا من الشمال لليمين: سهم اليسار = الصفحة السابقة، سهم اليمين = الصفحة التالية */
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        openReaderAt(previewState.readerIndex - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        openReaderAt(previewState.readerIndex + 1);
      }
    });
  }

  function initMerge() {
    if (!els.mergeScan || !els.mergePreview || !els.mergeDesign) return;
    mergeState.designChosen = MERGE_DEFAULT_DESIGN;
    buildMergeDesignOptions();
    updateMergeGlobalScaleUI();
    syncMergeWrapSelects(els.mergeWrap ? els.mergeWrap.value : "auto");
    bindMergeEvents();
    updateMergeTitlesCount();
    updateMergeFileUI();
    updateMergeLogoUI();
    updateMergeFontUI();
    renderMergeRows();
    renderMergeAutoPanel();
    updateMergeAutoButton();
    updateMergeSummary();
    ensureArt(getDesign(MERGE_DEFAULT_DESIGN).n);
    drawMergePreview();
    syncMergeFontForSelection();
  }

  /* إعادة ترجمة نصوص قسم الدمج بعد تبديل اللغة */
  function refreshMergeLanguage() {
    if (!els.mergeTitles) return;
    if (previewState.open) closeMergePreview();
    if (!mergeState.busy) mergeSetStatus("");
    buildMergeDesignOptions();
    updateMergeTitlesCount();
    updateMergeFileUI();
    updateMergeLogoUI();
    updateMergeFontUI();
    renderMergeRows();
    renderMergeAutoPanel();
    updateMergeAutoButton();
    updateMergeSummary();
    renderTitleSuggestions();
    if (els.mergeScan) {
      els.mergeScan.disabled =
        mergeState.busy || !mergeState.bytes || !mergeTitleValues().length;
    }
    scheduleMergePreview();
  }

  /* ========================================================================
     14) اللغة
     ======================================================================== */
  function applyTexts(lang) {
    var dict = I18N[lang] || I18N.ar;

    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n]"), function (node) {
      var key = node.getAttribute("data-i18n");
      if (dict[key] != null) node.textContent = dict[key];
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n-placeholder]"), function (node) {
      var key = node.getAttribute("data-i18n-placeholder");
      if (dict[key] != null) node.setAttribute("placeholder", dict[key]);
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n-aria]"), function (node) {
      var key = node.getAttribute("data-i18n-aria");
      if (dict[key] != null) node.setAttribute("aria-label", dict[key]);
    });

    document.title = dict.pageTitle;

    els.langLabel.textContent = lang === "ar" ? "English" : "العربية";
    els.langToggle.setAttribute(
      "aria-label",
      lang === "ar" ? "Switch to English" : "التبديل إلى العربية"
    );

    updateScaleUI();
    syncCollapseUI();
    refreshMergeLanguage();
  }

  function updateStats() {
    if (els.year) els.year.textContent = fmtNum(new Date().getFullYear());
    if (els.statTemplates) els.statTemplates.textContent = fmtNum(DESIGNS.length);
    if (els.statFormats) els.statFormats.textContent = fmtNum(2);
    if (els.statDpi) els.statDpi.textContent = fmtNum(300);
  }

  function setLang(lang) {
    if (lang !== "ar" && lang !== "en") return;

    var prevDefaults = I18N[state.lang] || I18N.ar;
    var values = rowInputs().map(function (input) { return input.value; });
    var focusIndex = state.activeRow;

    if (
      values.length &&
      state.titles.length === 1 &&
      cleanTitle(values[0]) === prevDefaults.defaultTitle
    ) {
      values[0] = I18N[lang].defaultTitle;
    }

    state.lang = lang;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

    applyTexts(lang);
    renderRows(values, focusIndex, false);
    updateStats();
    buildGallery();
    drawPreview();
    updateWa();

    try { window.localStorage.setItem(LANG_KEY, lang); } catch (e) { /* وضع خاص */ }
  }

  /* ========================================================================
     15) الأحداث
     ======================================================================== */
  function rowIndexFromEvent(event) {
    var input = event.target.closest ? event.target.closest(".cb-title-input") : null;
    if (!input) return -1;
    return rowInputs().indexOf(input);
  }

  function onRowFocus(event) {
    var index = rowIndexFromEvent(event);
    if (index < 0) return;
    state.activeRow = index;
    syncFromRows();
    schedulePreview();
  }

  function onRowInput(event) {
    var index = rowIndexFromEvent(event);
    if (index < 0) return;
    state.activeRow = index;
    autoGrow(event.target);
    ensureTail();
    syncFromRows();
    schedulePreview();
  }

  function onRowKeydown(event) {
    var index = rowIndexFromEvent(event);
    if (index < 0) return;
    if (event.isComposing) return;

    if (event.key === "Enter" && event.shiftKey) {
      event.preventDefault();
      var rows = rowInputs();
      if (index < rows.length - 1) {
        focusTitle(index + 1);
        return;
      }
      if (!cleanTitle(event.target.value)) return;
      addBreak();
      return;
    }

    if (
      event.key === "Backspace" &&
      !event.target.value &&
      rowInputs().length > 1
    ) {
      event.preventDefault();
      removeRowAt(index);
    }
  }

  function onRowClick(event) {
    var remove = event.target.closest ? event.target.closest(".cb-title-remove") : null;
    if (!remove) return;
    var rows = Array.prototype.slice.call(
      els.titleList.querySelectorAll(".cb-title-row")
    );
    var index = rows.indexOf(remove.closest(".cb-title-row"));
    if (index >= 0) removeRowAt(index);
  }

  function redrawThumbs() {
    Array.prototype.forEach.call(
      document.querySelectorAll("#templateGrid .cb-tpl"),
      function (btn) {
        var design = getDesign(btn.getAttribute("data-id"));
        var canvas = btn.querySelector("canvas");
        if (design && canvas) drawThumbTitle(canvas, design, state.font);
      }
    );
  }

  function goToPage(nextPage, skipFocus) {
    if (!state.titles.length) return;
    var page = Math.max(0, Math.min(nextPage, state.titles.length - 1));
    state.page = page;
    var row = state.titleRows[page];
    if (row != null) {
      state.activeRow = row;
      if (!skipFocus) {
        focusTitle(row);
      } else {
        updateRowNumbers();
      }
    }
    /* نرسم مباشرة أيضًا حتى لا تعلق المعاينة لو لم يُطلق المتصفح حدث focusin */
    drawPreview();
  }

  function bindEvents() {
    els.titleList.addEventListener("focusin", onRowFocus);
    els.titleList.addEventListener("input", onRowInput);
    els.titleList.addEventListener("keydown", onRowKeydown);
    els.titleList.addEventListener("click", onRowClick);

    els.fontSelect.addEventListener("change", function () {
      state.font = fontKey(els.fontSelect.value);
      redrawThumbs();
      schedulePreview();
    });

    if (els.boldToggle) {
      els.boldToggle.addEventListener("change", function () {
        state.bold = !!els.boldToggle.checked;
        redrawThumbs();
        schedulePreview();
        updateWa();
      });
    }

    if (els.sizeDown) {
      els.sizeDown.addEventListener("click", function () {
        setScale(state.scale - SCALE_STEP);
      });
    }

    if (els.sizeUp) {
      els.sizeUp.addEventListener("click", function () {
        setScale(state.scale + SCALE_STEP);
      });
    }

    if (els.sizeValue) {
      els.sizeValue.addEventListener("click", function () {
        setScale(1);
      });
    }

    if (els.wrapSelect) {
      els.wrapSelect.addEventListener("change", function () {
        state.wrap = els.wrapSelect.value || "auto";
        schedulePreview();
      });
    }

    if (els.addRowBtn) {
      els.addRowBtn.addEventListener("click", addBreak);
    }

    els.grid.addEventListener("click", function (event) {
      var btn = event.target.closest ? event.target.closest(".cb-tpl") : null;
      if (!btn) return;
      var id = btn.getAttribute("data-id");
      if (!id || id === state.tpl) return;
      state.tpl = id;
      syncTemplates();
      drawPreview();
      updateWa();
    });

    els.filters.addEventListener("click", function (event) {
      var btn = event.target.closest ? event.target.closest(".cb-filter") : null;
      if (!btn) return;
      state.filter = btn.getAttribute("data-cat") || "all";
      Array.prototype.forEach.call(els.filters.querySelectorAll(".cb-filter"), function (item) {
        var active = item === btn;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      buildGallery();
    });

    els.langToggle.addEventListener("click", function () {
      setLang(state.lang === "ar" ? "en" : "ar");
    });

    els.resetBtn.addEventListener("click", function () {
      state.page = 0;
      state.activeRow = 0;
      state.tpl = DESIGNS[0].id;
      state.filter = "all";
      state.font = "rockwell";
      state.bold = true;
      state.scale = 1;
      state.wrap = "auto";
      els.fontSelect.value = "rockwell";
      if (els.boldToggle) els.boldToggle.checked = true;
      if (els.wrapSelect) els.wrapSelect.value = "auto";
      updateScaleUI();
      Array.prototype.forEach.call(els.filters.querySelectorAll(".cb-filter"), function (item) {
        var active = item.getAttribute("data-cat") === "all";
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      renderRows([t("defaultTitle")], 0);
      buildGallery();
      drawPreview();
      updateWa();
    });

    els.pdfBtn.addEventListener("click", downloadPdf);
    els.wordBtn.addEventListener("click", downloadWord);

    els.prevBtn.addEventListener("click", function () {
      goToPage(state.page - 1);
    });

    els.nextBtn.addEventListener("click", function () {
      goToPage(state.page + 1);
    });

    window.addEventListener("resize", function () {
      rowInputs().forEach(autoGrow);
    });
  }

  /* ========================================================================
     16) التشغيل
     ======================================================================== */
  /* إذا وُصل السكربت الجديد بصفحة قديمة محفوظة في الكاش (بلا #titleList)،
     نعيد تحميل الصفحة مرة واحدة بمعامل يكسر الكاش بدل ترك المعرض فارغًا. */
  function recoverFromStalePage() {
    try {
      var url = new URL(window.location.href);
      if (url.searchParams.has("fix")) return;
      url.searchParams.set("fix", "1");
      window.location.replace(url.toString());
    } catch (e) { /* تجاهل */ }
  }

  function init() {
    cacheEls();
    if (!els.grid || !els.preview) return;

    if (!els.titleList || !els.fontSelect || !els.boldToggle || !els.wordBtn) {
      recoverFromStalePage();
      return;
    }

    updateStats();
    bindEvents();

    var saved = "ar";
    try {
      if (window.localStorage.getItem(LANG_KEY) === "en") saved = "en";
    } catch (e) { /* تخزين غير متاح */ }

    state.lang = saved;
    document.documentElement.lang = saved;
    document.documentElement.dir = saved === "ar" ? "rtl" : "ltr";

    applyTexts(saved);
    els.boldToggle.checked = state.bold;
    renderRows([t("defaultTitle")], 0, false);
    buildGallery();
    drawPreview();
    initMerge();
    updateWa();
    watchLivePreview();
    initScrollReveal();
  }

  function initScrollReveal() {
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    var selectors = [
      ".cb-card",
      ".cb-gallery",
      ".cb-how-head",
      ".cb-how-card",
      ".cb-note-card"
    ];
    var targets = [];

    selectors.forEach(function (sel) {
      Array.prototype.forEach.call(document.querySelectorAll(sel), function (el, idx) {
        if (el.classList.contains("cb-reveal")) return;
        el.classList.add("cb-reveal");
        el.style.setProperty("--reveal-delay", ((idx % 3) * 70) + "ms");
        targets.push(el);
      });
    });

    if (!targets.length) return;

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );

    targets.forEach(function (el) {
      observer.observe(el);
    });

    function revealIfInView() {
      targets.forEach(function (el) {
        if (el.classList.contains("is-visible")) return;
        var rect = el.getBoundingClientRect();
        var vh = window.innerHeight || document.documentElement.clientHeight;
        if (rect.top < vh - 40 && rect.bottom > 0) {
          el.classList.add("is-visible");
          observer.unobserve(el);
        }
      });
    }

    revealIfInView();
    window.addEventListener("load", revealIfInView, { once: true });
    window.setTimeout(function () {
      targets.forEach(function (el) {
        if (el.classList.contains("is-visible")) return;
        if (el.getBoundingClientRect().top < (window.innerHeight || 0)) {
          el.classList.add("is-visible");
          observer.unobserve(el);
        }
      });
    }, 2500);
  }

  /* إعادة الرسم بعد تحميل الخطوط لضمان دقة التصدير */
  function whenFontsReady() {
    var run = function () {
      rockwellLocalCache = {};
      drawPreview();
      drawMergePreview();
      Array.prototype.forEach.call(
        document.querySelectorAll("#templateGrid .cb-tpl"),
        function (btn) {
          var design = getDesign(btn.getAttribute("data-id"));
          var canvas = btn.querySelector("canvas");
          if (design && canvas) drawThumbTitle(canvas, design, state.font);
        }
      );
    };
    if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
      document.fonts.ready.then(run).catch(run);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      init();
      whenFontsReady();
    });
  } else {
    init();
    whenFontsReady();
  }
})();
