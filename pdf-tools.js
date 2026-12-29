/* ==========================================================================
   حزمة أدوات PDF الجاهزة للطباعة — كل شيء داخل المتصفح
   --------------------------------------------------------------------------
   - ضغط PDF: تصيير كل صفحة عبر pdf.js بمستوى DPI/جودة مختار، ثم بناء PDF
     جديد عبر pdf-lib. ثلاث مستويات: خفيف / متوسط / قوي.
   - دمج: دمج عدة ملفات بترتيب يحدده المستخدم (سحب أو أسهم).
   - تقسيم/استخراج: نطاقات مثل 1-5, 8, 12-15 أو ملف مستقل لكل صفحة (ZIP).
   - N-up: تخطيط 2 أو 4 صفحات في ورقة A4 مع RTL/LTR وإطار اختياري.
   - لا يُرفع أي ملف إلى أي خادم؛ كل القراءة والكتابة تتم محليًا.
   ========================================================================== */
(function () {
  "use strict";

  var WA_NUMBER = "201158430402";
  var LANG_KEY = "ko-pdf-tools-lang";
  var MAX_FILE_BYTES = 100 * 1024 * 1024;
  var MAX_MERGE_FILES = 20;
  var MAX_MERGE_BYTES = 200 * 1024 * 1024;
  var MAX_SPLIT_PAGES = 600;
  var MAX_NUP_FILES = 100;
  var MAX_NUP_SLOTS = 1200;
  var MAX_COMPRESS_PAGES = 500;
  var PDFJS_WORKER =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

  /* مستويات الضغط: dpi للتصيير وjpeg للجودة — قيم ملموسة لكل مستوى */
  var COMPRESS_LEVELS = {
    light: { dpi: 150, quality: 0.86 },
    balanced: { dpi: 110, quality: 0.7 },
    strong: { dpi: 84, quality: 0.45 }
  };
  var COMPRESS_CUSTOM = { dpiMin: 72, dpiMax: 220, qualityMin: 30, qualityMax: 95 };
  var COMPRESS_LEVEL_ORDER = ["light", "balanced", "strong"];

  var I18N = {
    ar: {
      pageTitle: "أدوات PDF الجاهزة للطباعة | ضغط ودمج وتقسيم | Mr/ Karim Osama",
      backHome: "العودة للموقع",
      waShort: "واتساب",
      heroBadge: "يعمل 100% داخل متصفحك • بدون رفع ملفات",
      heroTitle1: "أدوات PDF",
      heroTitle2: "الجاهزة للطباعة",
      heroLead:
        "اضغط ملفاتك بثلاثة مستويات، ادمج عدة ملفات أو رتّبها، استخرج صفحات محددة بالنطاقات، واطبع صفحتين أو أربع صفحات في ورقة واحدة — بدعم كامل للعربية والإنجليزية وداخل متصفحك فقط.",
      heroPoint1: "ضغط خفيف للطباعة، متوسط متوازن، وقوي لأقصى تصغير",
      heroPoint2: "دمج ومعاينة الصفحات، إعادة ترتيبها، إضافة صفحة بيضاء، القص، والرسم والكتابة",
      heroPoint3: "تخطيط طباعة 2، 3، 4، 6، 8، 9، 16، 25 صفحة/صورة في الورقة أو شبكة مخصصة",
      heroPoint4: "قراءة ملفات Excel الكبيرة واقتراح أفضل أشكال الطباعة وتقسيم الأعمدة تلقائيًا",
      privacyTitle: "خصوصيتك أولًا",
      privacyItem1: "ملفاتك لا تترك جهازك ولا تُرفع لأي خادم.",
      privacyItem2: "لا تثبيت ولا تسجيل — كل شيء يعمل داخل المتصفح.",
      privacyItem3: "ملفات ناتجة بمقاس A4 جاهزة للطباعة والرفع.",
      privacyNote: "أنت المسؤول الوحيد عن ملفاتك؛ لا نحتفظ بأي نسخة ولا نستطيع الوصول إليها.",

      tabCompress: "ضغط PDF",
      tabCompressHint: "تقليل الحجم مع الحفاظ على الجودة",
      tabMerge: "دمج وتنظيم وتعديل",
      tabMergeHint: "معاينة، ترتيب، صفحة بيضاء، قص، ورسم/كتابة",
      tabNup: "تخطيط الطباعة المتعدد",
      tabNupHint: "2 إلى 25+ صفحة أو صورة في ورقة واحدة",
      tabExcel: "طباعة Excel إلى PDF",
      tabExcelHint: "تحليل الجداول الكبيرة واقتراح أشكال طباعة",

      compressKicker: "ضغط ملفات PDF",
      compressTitle: "قلّل حجم الملف مع الحفاظ على وضوح الطباعة",
      compressSubtitle:
        "اختر مستوى الضغط المناسب: خفيف لجودة الطباعة، متوسط للتوازن، أو قوي لأقصى تصغير قبل الرفع والإرسال. تتم إعادة بناء الصفحات داخل متصفحك.",
      singleDropTitle: "اسحب ملف PDF هنا أو اضغط للاختيار",
      singleDropHint: "PDF فقط — حتى 100 ميجابايت",
      localNote: "جميع الملفات تُعالج محلياً على جهازك ولا تُرفع لأي خادم.",
      compressLevel: "مستوى الضغط",
      levelLight: "خفيف — للطباعة",
      levelLightHint: "جودة عالية للصور والنصوص، تصغير معتدل.",
      levelBalanced: "متوسط — متوازن",
      levelBalancedHint: "أفضل توازن بين الحجم والوضوح اليومي.",
      levelStrong: "قوي — أصغر حجم",
      levelStrongHint: "لأقصى تصغير قبل الإرسال أو الرفع.",
      compressRun: "ضغط الملف الآن",
      resetBtn: "إعادة الضبط",
      resultTitle: "تمت المعالجة بنجاح",
      compressResultText: "ملفك المضغوط جاهز للتحميل.",
      statOriginal: "الحجم الأصلي",
      statNew: "الحجم الجديد",
      statSaved: "نسبة التوفير",
      downloadPdf: "تحميل ملف PDF",
      resultWa: "جاهز للطباعة أو تحتاج تنسيقاً احترافياً؟ تواصل معنا عبر واتساب",
      compressDisclaimer:
        "الضغط يعيد بناء الصفحات كصور عالية الجودة داخل المتصفح، لذلك قد لا يبقى النص قابلاً للتحديد بعد الضغط. احتفظ بالنسخة الأصلية دائمًا.",
      compressNoGain: "الملف الجديد ليس أصغر من الأصل — الملف مضغوط بالفعل أو جرّب مستوى ضغط أقوى.",
      compressLosslessNote: "تم الحفاظ على النصوص كعناصر متجهة نظيفة وتنظيف بيانات الملف دون إعادة تصيير الصور.",
      compressSaved: "تم توفير {percent}% من حجم الملف الأصلي.",
      compressFinalNote: "الأصلي {a} • الناتج {b} • عدد الصفحات {pages}.",
      specLight: "الدقة {dpi} DPI • جودة الصور {q}% • الأفضل للطباعة",
      specBalanced: "الدقة {dpi} DPI • جودة الصور {q}% • توازن مثالي للمذكرات",
      specStrong: "الدقة {dpi} DPI • جودة الصور {q}% • أقصى تصغير للإرسال",
      specCustom: "إعداد مخصص • الدقة {dpi} DPI • جودة الصور {q}%",
      advToggle: "إعدادات متقدمة (اختياري)",
      advEnable: "استخدام إعدادات مخصصة بدل المستوى المختار",
      advResolution: "دقة التصيير (DPI)",
      advResolutionHint: "أعلى = وضوح أكبر وحجم أكبر. 96–120 مناسب للمذكرات، و150+ للطباعة.",
      advQuality: "جودة ضغط الصور (JPEG)",
      advQualityHint: "أقل = حجم أصغر وجودة أقل. 55–75% توازن جيد للملفات المليئة بالصور.",
      advReset: "إعادة القيم للمستوى المختار",
      levelShortLight: "خفيف",
      levelShortBalanced: "متوسط",
      levelShortStrong: "قوي",
      levelShortCustom: "مخصص",
      compressSettingsNote: "المستوى: {level} • الدقة {dpi} DPI • جودة الصور {q}%.",
      resultWarnTitle: "الملف الناتج ليس أصغر",
      resultWarnHeadText: "جرّبنا التصيير والتنظيف لكن الحجم لم ينقص. اختر أحد الخيارين بالأسفل.",
      resultWarnText: "الملف مضغوط مسبقًا أو يحتوي صورًا وعناصر عالية الجودة. جرّب مستوى أقوى، أو احتفظ بالنسخة الأصلية.",
      resultSmallTitle: "تم الضغط — توفير محدود",
      smallGainText: "التوفير محدود ({percent}%) — جرّب مستوى أقوى للحصول على حجم أقل.",
      tryStronger: "جرّب ضغطًا أقوى",
      keepOriginal: "تحميل الملف الأصلي",
      toastNoGain: "لم ينكمش الملف — جرّب مستوى أقوى أو احتفظ بالأصل.",
      toastRetryStronger: "جارٍ إعادة الضغط بمستوى أقوى…",

      mergeKicker: "دمج وتقسيم PDF",
      mergeTitle: "اجمع ملفاتك في ملف واحد أو استخرج صفحات محددة",
      mergeSubtitle:
        "أضف ملفات متعددة ورتّبها كما تشاء ثم ادمجها، أو ارفع ملفاً واحداً وحدّد الصفحات المطلوبة بنطاقات مثل 1-5, 8, 12-15 أو افصل كل صفحة في ملف مستقل.",
      modeMerge: "دمج ملفات",
      modeSplit: "تقسيم / استخراج",
      multiDropTitle: "أضف ملفات PDF للدمج والتنظيم",
      multiDropHint: "ملف واحد أو حتى 20 ملفاً — معاينة فورية وترتيب وقص ورسم وإضافة صفحات بيضاء",
      mergeListTitle: "مساحة المعاينة وتنظيم الصفحات",
      mergeReorderHint: "اسحب أي صفحة لنقلها بين الملفات، أو اضغط عليها للمعاينة والقص والرسم والكتابة.",
      addBlankBtn: "إضافة صفحة بيضاء",
      blankPageLabel: "صفحة بيضاء",
      pageClickHint: "معاينة / قص / رسم",
      loadingThumb: "جارٍ العرض…",
      editPageBtn: "معاينة وتحرير (قص / رسم / كتابة)",
      insertBlankAfter: "إضافة صفحة بيضاء بعدها",
      rotatePage: "تدوير 90°",
      movePrev: "نقل للخلف",
      moveNext: "نقل للأمام",
      flagCropped: "مقصوصة",
      flagEdited: "معدّلة",
      flagRotated: "مدوّرة",
      removeSourceFile: "إزالة جميع صفحات هذا الملف",
      mergeRun: "إنشاء الملف النهائي",
      mergeTotal: "الملفات: {files} • الصفحات: {pages}",
      statFiles: "عدد الملفات",
      statPages: "عدد الصفحات",
      statSize: "حجم الملف",
      mergeResultText: "تم إنشاء الملف النهائي بنجاح ({pages} صفحة).",
      edTitleFmt: "تحرير الصفحة {n}",
      edSubBlank: "صفحة بيضاء A4 — يمكنك القص أو الرسم أو الكتابة عليها",
      edSubPdf: "{name} • صفحة أصلية {orig}",
      edClose: "إغلاق المحرر",
      edModeView: "معاينة",
      edModeCrop: "قص الصفحة",
      edModePen: "رسم / قلم",
      edModeHighlight: "تحديد",
      edModeText: "كتابة نص",
      edModeEraser: "ممحاة",
      edUndo: "تراجع",
      edClearAnno: "مسح الرسوم",
      edSizeLabel: "الحجم",
      edTextPlaceholder: "اكتب النص هنا ثم اضغط إضافة…",
      edAddTextBtn: "إضافة نص",
      edTextHint: "اسحب النص لتغيير مكانه على الصفحة",
      edCropReset: "إلغاء القص",
      edCropInfoFmt: "منطقة القص: {w}% عرض × {h}% ارتفاع — اسحب الحواف للضبط",
      edCropFull: "الصفحة كاملة بدون قص — اسحب الحواف لتحديد منطقة القص",
      edCancel: "إلغاء",
      edSave: "حفظ التعديلات على الصفحة",
      toastBlankAdded: "تمت إضافة صفحة بيضاء.",
      toastPageSaved: "تم حفظ تعديلات الصفحة.",
      toastEnterText: "اكتب النص أولاً قبل الإضافة.",
      splitMode: "طريقة التقسيم",
      splitExtract: "استخراج صفحات محددة",
      splitExtractHint: "ملف PDF واحد يحتوي الصفحات المطلوبة بالترتيب.",
      splitEvery: "فصل كل صفحة",
      splitEveryHint: "ملف PDF مستقل لكل صفحة داخل ملف ZIP واحد.",
      rangesLabel: "الصفحات المطلوبة",
      rangesHint: "اكتب أرقام الصفحات أو نطاقات مفصولة بفاصلة. مثال: 1-5, 8, 12-15",
      splitRun: "تقسيم الملف",
      statOutput: "الناتج",
      splitResultExtract: "تم استخراج الصفحات المطلوبة في ملف PDF واحد ({pages} صفحة).",
      splitResultEvery: "تم فصل الملف إلى ملفات PDF مستقلة داخل ملف ZIP ({pages} ملفاً).",
      kindPdf: "PDF",
      kindZip: "ZIP",
      downloadZip: "تحميل ملف ZIP",
      moveUp: "نقل لأعلى",
      moveDown: "نقل لأسفل",
      removeFile: "إزالة الملف",

      nupKicker: "تخطيط الصفحات والصور للطباعة",
      nupTitle: "رتّب 2، 3، 4، 6، 8، 9، 16، 25 أو أي شبكة مخصصة في ورقة واحدة",
      nupSubtitle:
        "ارفع ملف PDF أو عدة ملفات PDF أو صور (JPG / PNG / WEBP)، واختر عدد الصفحات أو الصور في الورقة (بما فيها 3، 8، 9، 25 صورة أو شبكة أعمدة × صفوف مخصصة)، مع إمكانية التكرار واتجاه الورقة وترتيب RTL/LTR وإطار فاصل اختياري.",
      nupDropTitle: "اسحب ملفات PDF أو صور هنا أو اضغط للاختيار",
      nupDropHint: "يدعم عدة ملفات PDF وصور JPG / PNG / WEBP معاً",
      nupItemsTitle: "الملفات والصور المضافة",
      nupItemsTotal: "الملفات: {files} • العناصر: {units}",
      nupLayout: "عدد الصفحات أو الصور في الورقة",
      nupOpt2: "2 في الورقة (صفحتان)",
      nupOpt3: "3 في الورقة",
      nupOpt4: "4 في الورقة (2×2)",
      nupOpt6: "6 في الورقة (2×3)",
      nupOpt8: "8 في الورقة (2×4)",
      nupOpt9: "9 في الورقة (3×3)",
      nupOpt16: "16 في الورقة (4×4)",
      nupOpt25: "25 في الورقة (5×5)",
      nupOptCustom: "مخصص (أعمدة × صفوف)",
      nup2Hint: "صفحتان",
      nup3Hint: "3 في الورقة",
      nup4Hint: "أربع صفحات",
      nupCustom: "مخصص",
      nupCustomHint: "أعمدة × صفوف",
      nupCols: "الأعمدة",
      nupRows: "الصفوف",
      nupCustomBadge: "{cols} × {rows} = {total} في الورقة",
      nupOrient: "اتجاه الورقة",
      orientPortrait: "رأسي",
      orientLandscape: "أفقي",
      nupOrder: "ترتيب الصفحات",
      orderRtl: "من اليمين لليسار",
      orderLtr: "من اليسار لليمين",
      nupCopiesLabel: "تكرار كل صفحة/صورة:",
      nupFillSheet: "تكرار تلقائي لملء الورقة كاملة",
      nupBorder: "إضافة إطار فاصل خفيف حول كل خانة",
      nupPreviewLabel: "معاينة الورقة الفعلية",
      nupSheetCountBadge: "إجمالي الأوراق: {sheets}",
      nupPagerFmt: "ورقة {i} من {n}",
      nupPrevSheet: "الورقة السابقة",
      nupNextSheet: "الورقة التالية",
      nupRun: "إنشاء ملف الطباعة",
      statSheets: "عدد الأوراق",
      nupResultText: "تم إنشاء ملف الطباعة: الأوراق {sheets} • العناصر المطبوعة {pages}.",
      nupSheetNote: "الشبكة {cols}×{rows} ({cells} في الورقة) • العناصر: {items} • الأوراق: {sheets}",
      nupNoFile: "الشبكة {cols}×{rows} ({cells} في الورقة) — أضف PDF أو صوراً لعرض عدد الأوراق.",
      imgMeta: "صورة • {size}",
      toastNotPdfOrImg: "اختر ملفات PDF أو صور (JPG / PNG / WEBP) فقط.",
      toastNupLimit: "عدد العناصر بعد التكرار يتجاوز الحد المسموح (1200 عنصر).",
      toastNupTooMany: "الحد الأقصى 100 ملف/صورة في هذه الأداة.",

      howKicker: "كيف تعمل؟",
      howTitle: "ثلاث خطوات — وملفك جاهز للطباعة",
      howLead: "لا رفع ولا انتظار رفع؛ المعالجة تحدث على جهازك أنت.",
      how1Title: "اختر الأداة والملفات",
      how1Text: "اضغط أو اسحب ملفات PDF إلى الأداة المطلوبة: ضغط، دمج، تقسيم، أو تخطيط طباعة.",
      how2Title: "اضبط الخيارات",
      how2Text: "حدّد مستوى الضغط أو نطاق الصفحات أو تخطيط الورقة واتجاهها وترتيب الصفحات.",
      how3Title: "حمّل الملف الناتج",
      how3Text: "تابع شريط التقدم، ثم نزّل الملف مباشرة واطبعه أو أرفقه كما هو.",
      noteTitle: "تنبيه قبل الاعتماد على الناتج",
      noteText:
        "الضغط يعيد بناء الصفحات كصور عالية الجودة، لذا قد لا يبقى النص قابلاً للتحديد بعد الضغط. أدوات الدمج والتقسيم والتخطيط تحافظ على محتوى الصفحات كما هو. راجع الملف الناتج قبل الطباعة أو الإرسال، واحتفظ دائمًا بنسخة أصلية.",

      footerAbout:
        "أدوات مجانية تعمل داخل المتصفح لمساعدة الباحثين على تقديم رسائل علمية أنيقة ومنظمة.",
      footerLinksTitle: "روابط سريعة",
      footerLinkHome: "الموقع الرئيسي",
      footerLinkAts: "فحص جاهزية السيرة ATS",
      footerLinkBreaks: "قسم فواصل الرسالة",
      footerLinkWord: "تحويل الصور وPDF إلى Word",
      footerContactTitle: "تواصل مباشر",
      footerContactText: "محتاج تنسيق الرسالة كاملة أو مراجعة الملف بعد المعالجة؟",
      footerWa: "تواصل عبر واتساب",
      footerRights: "جميع الحقوق محفوظة.",

      pdfMeta: "عدد الصفحات: {pages} • {size}",
      progressCompress: "جارٍ ضغط الصفحة {i} من {n}…",
      progressMerge: "جارٍ دمج الملف {i} من {n}…",
      progressSplit: "جارٍ استخراج الصفحة {i} من {n}…",
      progressSplitEvery: "جارٍ إنشاء الملف {i} من {n}…",
      progressNup: "جارٍ تجهيز الصفحة {i} من {n}…",
      progressFinal: "جارٍ إنهاء الملف…",

      toastNotPdf: "اختر ملف PDF فقط.",
      toastTooBig: "حجم الملف أكبر من 100 ميجابايت.",
      toastTooMany: "الحد الأقصى 20 ملفاً للدمج.",
      toastMergeBytes: "الحجم الإجمالي لملفات الدمج أكبر من 200 ميجابايت.",
      toastNoFile: "أضف ملف PDF أولاً.",
      toastPagesLimit: "عدد الصفحات أكبر من الحد المسموح لهذه الأداة.",
      toastBusy: "انتظر انتهاء العملية الحالية.",
      toastEncrypted: "ملف PDF محمي بكلمة مرور — أزل الحماية أولاً ثم أعد المحاولة.",
      toastReadError: "تعذّر قراءة الملف — تأكد أنه PDF سليم غير تالف.",
      toastLibError: "تعذّر تحميل مكتبات PDF. تحقق من اتصال الإنترنت وأعد تحميل الصفحة.",
      toastDone: "تم إنشاء الملف بنجاح.",
      toastRunError: "حدث خطأ أثناء المعالجة. جرّب ملفاً آخر أو مستوى مختلفاً.",
      splitRangeError: "صيغة النطاق غير صحيحة. استخدم أرقاماً مثل 1-5, 8, 12-15.",
      splitRangeOut: "الصفحة {n} خارج نطاق الملف (١–{max}).",
      splitRangeEmpty: "اكتب صفحة واحدة على الأقل.",
      splitTooMany: "عدد الصفحات المطلوبة أكبر من الحد المسموح.",

      waMsgCompress:
        "مرحبًا أستاذ كريم، استخدمت أداة ضغط PDF وأحتاج مساعدة في تجهيز الملف للطباعة أو التنسيق الاحترافي.",
      waMsgMerge:
        "مرحبًا أستاذ كريم، استخدمت أداة دمج PDF وأحتاج مساعدة في ترتيب الملفات أو تجهيزها للطباعة.",
      waMsgSplit:
        "مرحبًا أستاذ كريم، استخدمت أداة تقسيم PDF وأحتاج مساعدة في استخراج الصفحات أو تنسيق الملف.",
      waMsgNup:
        "مرحبًا أستاذ كريم، استخدمت أداة تخطيط الصفحات للطباعة (N-up) وأحتاج مساعدة في تجهيز الملف للطباعة."
    },

    en: {
      pageTitle: "Print-Ready PDF Tools | Compress, Merge & N-up | Mr/ Karim Osama",
      backHome: "Back to site",
      waShort: "WhatsApp",
      heroBadge: "Runs 100% in your browser • No uploads",
      heroTitle1: "PDF tools",
      heroTitle2: "ready for print",
      heroLead:
        "Compress your files with three levels, merge and reorder multiple PDFs, extract selected pages with ranges, or print two or four pages per sheet — fully bilingual and entirely inside your browser.",
      heroPoint1: "Light for print, balanced for everyday, strong for maximum reduction",
      heroPoint2: "Merge with live page preview, reorder pages, insert blank pages, crop, draw & add text",
      heroPoint3: "Flexible N-up print layouts: 2, 3, 4, 6, 8, 9, 16, 25 per sheet or custom grids (PDF + images)",
      heroPoint4: "Read large Excel workbooks and suggest smart print layouts & column splitting automatically",
      privacyTitle: "Your privacy first",
      privacyItem1: "Your files never leave your device or reach any server.",
      privacyItem2: "No installs and no sign-up — everything runs in the browser.",
      privacyItem3: "A4 output files ready to print or upload.",
      privacyNote: "You alone control your files; we keep no copy and cannot access them.",

      tabCompress: "Compress PDF",
      tabCompressHint: "Reduce file size while keeping quality",
      tabMerge: "Merge, organize & edit",
      tabMergeHint: "Preview, reorder, blank page, crop & draw/text",
      tabNup: "Multi-page & photo print",
      tabNupHint: "2 to 25+ pages or photos per sheet",
      tabExcel: "Excel Smart Print",
      tabExcelHint: "Analyze large sheets & suggest print layouts",

      compressKicker: "Compress PDF files",
      compressTitle: "Cut the file size while keeping print clarity",
      compressSubtitle:
        "Pick the level you need: light for print quality, balanced for everyday use, or strong for the smallest size before uploading or sending. Pages are rebuilt inside your browser.",
      singleDropTitle: "Drop a PDF here or click to choose",
      singleDropHint: "PDF only — up to 100 MB",
      localNote: "All files are processed locally on your device and never uploaded to any server.",
      compressLevel: "Compression level",
      levelLight: "Light — for print",
      levelLightHint: "High image and text quality with a moderate reduction.",
      levelBalanced: "Balanced — recommended",
      levelBalancedHint: "The best trade-off between size and everyday clarity.",
      levelStrong: "Strong — smallest size",
      levelStrongHint: "Maximum reduction before sending or uploading.",
      compressRun: "Compress this PDF",
      resetBtn: "Reset",
      resultTitle: "Done successfully",
      compressResultText: "Your compressed file is ready to download.",
      statOriginal: "Original size",
      statNew: "New size",
      statSaved: "Space saved",
      downloadPdf: "Download PDF",
      resultWa: "Ready to print or need professional formatting? Message us on WhatsApp",
      compressDisclaimer:
        "Compression rebuilds pages as high-quality images in the browser, so text may no longer be selectable. Always keep the original file.",
      compressNoGain: "The new file is not smaller — it is already optimised, or try a stronger compression level.",
      compressLosslessNote: "Text and vectors were kept intact while cleaning unused PDF structure.",
      compressSaved: "Saved {percent}% of the original file size.",
      compressFinalNote: "Original {a} → new {b} • {pages} pages.",
      specLight: "{dpi} DPI • JPEG {q}% • best for print",
      specBalanced: "{dpi} DPI • JPEG {q}% • ideal balance for documents",
      specStrong: "{dpi} DPI • JPEG {q}% • maximum reduction for sharing",
      specCustom: "Custom • {dpi} DPI • JPEG {q}%",
      advToggle: "Advanced settings (optional)",
      advEnable: "Use custom values instead of the selected level",
      advResolution: "Render resolution (DPI)",
      advResolutionHint: "Higher = sharper and larger. 96–120 suits documents, 150+ for print.",
      advQuality: "Image compression quality (JPEG)",
      advQualityHint: "Lower = smaller and softer. 55–75% is a good balance for image-heavy files.",
      advReset: "Reset to the selected level",
      levelShortLight: "Light",
      levelShortBalanced: "Balanced",
      levelShortStrong: "Strong",
      levelShortCustom: "Custom",
      compressSettingsNote: "Level: {level} • {dpi} DPI • JPEG {q}%.",
      resultWarnTitle: "The output is not smaller",
      resultWarnHeadText: "Rendering and cleaning did not reduce the size. Pick one of the options below.",
      resultWarnText: "The file is already optimised or holds very high-quality images. Try a stronger level, or keep the original.",
      resultSmallTitle: "Compressed — limited savings",
      smallGainText: "Savings are limited ({percent}%) — try a stronger level for a smaller file.",
      tryStronger: "Try stronger compression",
      keepOriginal: "Download original file",
      toastNoGain: "The file did not shrink — try a stronger level or keep the original.",
      toastRetryStronger: "Re-compressing at a stronger level…",

      mergeKicker: "Merge and split PDF",
      mergeTitle: "Combine your files into one, or extract selected pages",
      mergeSubtitle:
        "Add multiple files, reorder them as you like and merge, or upload one file and extract ranges such as 1-5, 8, 12-15 — or split every page into its own file.",
      modeMerge: "Merge files",
      modeSplit: "Split / extract",
      multiDropTitle: "Add PDF files to merge & organize",
      multiDropHint: "1 to 20 files — live page previews, reorder, blank pages, crop & annotate",
      mergeListTitle: "Live page preview & organizer",
      mergeReorderHint: "Drag any page across files to reorder, or click a page to preview, crop, draw, or write text.",
      addBlankBtn: "Insert blank page",
      blankPageLabel: "Blank page",
      pageClickHint: "Preview / Crop / Draw",
      loadingThumb: "Rendering…",
      editPageBtn: "Preview & edit (crop / draw / text)",
      insertBlankAfter: "Insert blank page after",
      rotatePage: "Rotate 90°",
      movePrev: "Move backward",
      moveNext: "Move forward",
      flagCropped: "Cropped",
      flagEdited: "Annotated",
      flagRotated: "Rotated",
      removeSourceFile: "Remove all pages from this file",
      mergeRun: "Build final PDF",
      mergeTotal: "{files} files • {pages} pages",
      statFiles: "Files",
      statPages: "Pages",
      statSize: "File size",
      mergeResultText: "Final PDF created successfully ({pages} pages).",
      edTitleFmt: "Edit page {n}",
      edSubBlank: "Blank A4 page — crop, draw, or write text on it",
      edSubPdf: "{name} • original page {orig}",
      edClose: "Close editor",
      edModeView: "Preview",
      edModeCrop: "Crop page",
      edModePen: "Draw / Pen",
      edModeHighlight: "Highlight",
      edModeText: "Add text",
      edModeEraser: "Eraser",
      edUndo: "Undo",
      edClearAnno: "Clear ink",
      edSizeLabel: "Size",
      edTextPlaceholder: "Type text here then click Add…",
      edAddTextBtn: "Add text",
      edTextHint: "Drag text anywhere on the page to reposition",
      edCropReset: "Reset crop",
      edCropInfoFmt: "Crop area: {w}% width × {h}% height — drag edges to adjust",
      edCropFull: "Full page (no crop) — drag edges to select crop region",
      edCancel: "Cancel",
      edSave: "Save page changes",
      toastBlankAdded: "Blank page inserted.",
      toastPageSaved: "Page edits saved.",
      toastEnterText: "Type some text first before adding.",
      splitMode: "Split method",
      splitExtract: "Extract selected pages",
      splitExtractHint: "One PDF containing the requested pages in order.",
      splitEvery: "Split every page",
      splitEveryHint: "Each page as a separate PDF inside one ZIP file.",
      rangesLabel: "Pages to extract",
      rangesHint: "Enter page numbers or ranges separated by commas. Example: 1-5, 8, 12-15",
      splitRun: "Split this PDF",
      statOutput: "Output",
      splitResultExtract: "Extracted {pages} pages into one PDF.",
      splitResultEvery: "Split the file into {pages} PDFs inside one ZIP.",
      kindPdf: "PDF",
      kindZip: "ZIP",
      downloadZip: "Download ZIP",
      moveUp: "Move up",
      moveDown: "Move down",
      removeFile: "Remove file",

      nupKicker: "Multi-page & photo print layout",
      nupTitle: "Arrange 2, 3, 4, 6, 8, 9, 16, 25 or any custom grid on one sheet",
      nupSubtitle:
        "Upload one or more PDFs and/or images (JPG / PNG / WEBP), choose 2, 3, 4, 6, 8, 9, 16, 25 per sheet or a custom columns × rows grid, optionally repeat items to fill a sheet, pick orientation & RTL/LTR order, and download ready for print.",
      nupDropTitle: "Drop PDFs or images here, or click to choose",
      nupDropHint: "Supports multiple PDFs and JPG / PNG / WEBP images together",
      nupItemsTitle: "Added files & images",
      nupItemsTotal: "{files} files • {units} items",
      nupLayout: "Pages or photos per sheet",
      nupOpt2: "2 per sheet",
      nupOpt3: "3 per sheet",
      nupOpt4: "4 per sheet (2×2)",
      nupOpt6: "6 per sheet (2×3)",
      nupOpt8: "8 per sheet (2×4)",
      nupOpt9: "9 per sheet (3×3)",
      nupOpt16: "16 per sheet (4×4)",
      nupOpt25: "25 per sheet (5×5)",
      nupOptCustom: "Custom (Cols × Rows)",
      nup2Hint: "2 pages",
      nup3Hint: "3 per sheet",
      nup4Hint: "4 pages",
      nupCustom: "Custom",
      nupCustomHint: "Cols × Rows",
      nupCols: "Columns",
      nupRows: "Rows",
      nupCustomBadge: "{cols} × {rows} = {total} per sheet",
      nupOrient: "Sheet orientation",
      orientPortrait: "Portrait",
      orientLandscape: "Landscape",
      nupOrder: "Page order",
      orderRtl: "Right to left",
      orderLtr: "Left to right",
      nupCopiesLabel: "Copies per page/photo:",
      nupFillSheet: "Auto-repeat to fill the entire sheet",
      nupBorder: "Draw a light border around each cell",
      nupPreviewLabel: "Live sheet preview",
      nupSheetCountBadge: "Total sheets: {sheets}",
      nupPagerFmt: "Sheet {i} of {n}",
      nupPrevSheet: "Previous sheet",
      nupNextSheet: "Next sheet",
      nupRun: "Create print file",
      statSheets: "Sheets",
      nupResultText: "Print file created: {sheets} sheets • {pages} placed items.",
      nupSheetNote: "Grid {cols}×{rows} ({cells}/sheet) • Items: {items} • Sheets: {sheets}",
      nupNoFile: "Grid {cols}×{rows} ({cells}/sheet) — add PDFs or images to calculate sheets.",
      imgMeta: "Image • {size}",
      toastNotPdfOrImg: "Please choose PDF or image files (JPG / PNG / WEBP) only.",
      toastNupLimit: "Total items after repeating exceed the 1,200-item limit.",
      toastNupTooMany: "You can add up to 100 files/images in this tool.",

      howKicker: "How it works",
      howTitle: "Three steps to a print-ready file",
      howLead: "No uploads and no waiting for uploads — the work happens on your device.",
      how1Title: "Pick a tool and files",
      how1Text: "Click or drag PDFs into the tool you need: compress, merge, split, or print layout.",
      how2Title: "Adjust the options",
      how2Text: "Choose the compression level, page ranges, or sheet layout, orientation and page order.",
      how3Title: "Download the result",
      how3Text: "Watch the progress bar, then download the file and print or attach it directly.",
      noteTitle: "Before you rely on the output",
      noteText:
        "Compression rebuilds pages as high-quality images, so text may no longer be selectable. Merge, split and layout tools keep page content intact. Review the output before printing or sending, and always keep an original copy.",

      footerAbout:
        "Free browser-based tools that help researchers submit clean, well-organised academic work.",
      footerLinksTitle: "Quick links",
      footerLinkHome: "Main site",
      footerLinkAts: "ATS resume check",
      footerLinkBreaks: "Thesis chapter-break studio",
      footerLinkWord: "Images and PDF to Word",
      footerContactTitle: "Direct contact",
      footerContactText: "Need the whole thesis formatted or the output reviewed?",
      footerWa: "Chat on WhatsApp",
      footerRights: "All rights reserved.",

      pdfMeta: "{pages} pages • {size}",
      progressCompress: "Compressing page {i} of {n}…",
      progressMerge: "Merging file {i} of {n}…",
      progressSplit: "Extracting page {i} of {n}…",
      progressSplitEvery: "Building file {i} of {n}…",
      progressNup: "Preparing page {i} of {n}…",
      progressFinal: "Finalising the file…",

      toastNotPdf: "Please choose a PDF file only.",
      toastTooBig: "The file is larger than 100 MB.",
      toastTooMany: "You can merge up to 20 files.",
      toastMergeBytes: "The total size of merge files exceeds 200 MB.",
      toastNoFile: "Add a PDF file first.",
      toastPagesLimit: "The page count exceeds the limit for this tool.",
      toastBusy: "Please wait for the current operation to finish.",
      toastEncrypted: "This PDF is password-protected — remove the protection and try again.",
      toastReadError: "Could not read the file — make sure it is a valid PDF.",
      toastLibError: "Could not load the PDF libraries. Check your connection and reload.",
      toastDone: "The file was created successfully.",
      toastRunError: "Something went wrong while processing. Try another file or level.",
      splitRangeError: "Invalid range format. Use numbers like 1-5, 8, 12-15.",
      splitRangeOut: "Page {n} is outside the file range (1–{max}).",
      splitRangeEmpty: "Enter at least one page.",
      splitTooMany: "Too many pages were requested.",

      waMsgCompress:
        "Hello Mr. Karim, I used the PDF compression tool and need help preparing the file for print or professional formatting.",
      waMsgMerge:
        "Hello Mr. Karim, I used the PDF merge tool and need help arranging the files or preparing them for print.",
      waMsgSplit:
        "Hello Mr. Karim, I used the PDF split tool and need help extracting pages or formatting the file.",
      waMsgNup:
        "Hello Mr. Karim, I used the N-up print layout tool and need help preparing the file for print."
    }
  };

  var state = {
    lang: "ar",
    tab: "compress",
    mergeMode: "merge",
    compress: { file: null, pages: 0, busy: false, result: null, useCustom: false },
    merge: { sources: [], pages: [], nextSourceId: 1, nextPageId: 1, loadingCount: 0, busy: false, result: null },
    split: { file: null, pages: 0, busy: false, result: null },
    nup: { items: [], nextId: 1, loadingCount: 0, previewSheet: 0, busy: false, result: null }
  };

  var editor = {
    open: false,
    pageUid: null,
    mode: "view",
    color: "#0f2942",
    size: 5,
    baseW: 595,
    baseH: 842,
    crop: { x: 0, y: 0, w: 1, h: 1 },
    strokes: [],
    texts: [],
    nextTextId: 1,
    history: [],
    drawing: false,
    activeStroke: null
  };

  var els = {};
  var toastTimer = null;

  /* ========================================================================
     أدوات مساعدة
     ======================================================================== */
  function t(key) {
    var dict = I18N[state.lang] || I18N.ar;
    return dict[key] != null ? dict[key] : key;
  }

  function fill(template, params) {
    return String(template).replace(/\{(\w+)\}/g, function (m, name) {
      return params && params[name] != null ? params[name] : m;
    });
  }

  function fmtNum(value) {
    var str = String(value);
    if (state.lang !== "ar") return str;
    return str.replace(/[0-9]/g, function (d) {
      return "٠١٢٣٤٥٦٧٨٩".charAt(Number(d));
    });
  }

  function formatBytes(bytes) {
    if (!bytes) return "0 KB";
    if (bytes < 1024) return bytes + " B";
    var kb = bytes / 1024;
    if (kb < 10) return kb.toFixed(1) + " KB";
    if (kb < 1024) return Math.round(kb) + " KB";
    return (kb / 1024).toFixed(2) + " MB";
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(message, tone) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.dataset.tone = tone || "info";
    els.toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      els.toast.classList.remove("show");
    }, 4200);
  }

  function nextPaint() {
    return new Promise(function (resolve) {
      window.setTimeout(resolve, 16);
    });
  }

  function isPdf(file) {
    if (!file) return false;
    var name = String(file.name || "").toLowerCase();
    var type = String(file.type || "").toLowerCase();
    return type === "application/pdf" || /\.pdf$/.test(name);
  }

  function isImageFile(file) {
    if (!file) return false;
    var name = String(file.name || "").toLowerCase();
    var type = String(file.type || "").toLowerCase();
    return /^image\/(jpeg|jpg|png|webp)$/.test(type) || /\.(jpe?g|png|webp)$/.test(name);
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  /* يرسم صفحة pdf-lib مضمّنة داخل مستطيل بصري (tx, ty, drawVisW, drawVisH) مع احترام الدوران rot */
  function drawEmbeddedPageInBox(targetPage, embedded, rot, tx, ty, drawVisW, drawVisH) {
    var swapped = rot === 90 || rot === 270;
    var uW = swapped ? drawVisH : drawVisW;
    var uH = swapped ? drawVisW : drawVisH;
    var opts = { width: uW, height: uH };

    if (rot === 90) {
      opts.x = tx;
      opts.y = ty + uW;
      opts.rotate = window.PDFLib.degrees(-90);
    } else if (rot === 180) {
      opts.x = tx + uW;
      opts.y = ty + uH;
      opts.rotate = window.PDFLib.degrees(180);
    } else if (rot === 270) {
      opts.x = tx + uH;
      opts.y = ty;
      opts.rotate = window.PDFLib.degrees(90);
    } else {
      opts.x = tx;
      opts.y = ty;
    }

    targetPage.drawPage(embedded, opts);
  }

  function baseName(name) {
    return String(name || "file.pdf")
      .replace(/\.pdf$/i, "")
      .replace(/[\\/:*?"<>|]+/g, "-")
      .slice(0, 90) || "file";
  }

  function ensureLibs() {
    if (!window.PDFLib || !window.pdfjsLib) {
      showToast(t("toastLibError"), "error");
      return false;
    }
    return true;
  }

  function normalizeDigits(text) {
    return String(text || "")
      .replace(/[٠-٩]/g, function (d) {
        return String("٠١٢٣٤٥٦٧٨٩".indexOf(d));
      })
      .replace(/[۰-۹]/g, function (d) {
        return String("۰۱۲۳۴۵۶۷۸۹".indexOf(d));
      });
  }

  function parseRanges(input, maxPages) {
    var text = normalizeDigits(input)
      .replace(/\s*([-–—])\s*/g, "$1")
      .trim();
    if (!text) throw { code: "empty" };

    var parts = text.split(/[,،;؛\s]+/).filter(Boolean);
    var out = [];
    var seen = {};

    function add(n) {
      if (n < 1 || n > maxPages) throw { code: "out", page: n };
      if (!seen[n]) {
        seen[n] = true;
        out.push(n);
      }
    }

    parts.forEach(function (part) {
      var m = part.match(/^(\d+)\s*[-–—]\s*(\d+)$/);
      if (m) {
        var a = parseInt(m[1], 10);
        var b = parseInt(m[2], 10);
        if (a > b) {
          var tmp = a;
          a = b;
          b = tmp;
        }
        if (b - a + 1 > MAX_SPLIT_PAGES) throw { code: "many" };
        for (var i = a; i <= b; i += 1) add(i);
        return;
      }
      if (/^\d+$/.test(part)) {
        add(parseInt(part, 10));
        return;
      }
      throw { code: "format" };
    });

    if (!out.length) throw { code: "empty" };
    if (out.length > MAX_SPLIT_PAGES) throw { code: "many" };
    return out;
  }

  function rangeErrorText(code, page) {
    if (code === "out") {
      return fill(t("splitRangeOut"), {
        n: fmtNum(page),
        max: fmtNum(state.split.pages || 0)
      });
    }
    if (code === "many") return t("splitTooMany");
    if (code === "empty") return t("splitRangeEmpty");
    return t("splitRangeError");
  }

  function waHref(kind) {
    var msg = t("waMsg" + kind.charAt(0).toUpperCase() + kind.slice(1));
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg);
  }

  function saveBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 6000);
  }

  /* ========================================================================
     قراءة معلومات PDF وتصيير الصفحات
     ======================================================================== */
  function openPdfJs(file) {
    return Promise.resolve()
      .then(function () {
        if (!ensureLibs()) throw new Error("libs");
        return file.arrayBuffer();
      })
      .then(function (buffer) {
        return window.pdfjsLib.getDocument({
          data: new Uint8Array(buffer),
          isEvalSupported: false
        }).promise;
      });
  }

  function pdfPages(file) {
    return openPdfJs(file).then(function (doc) {
      var pages = doc.numPages;
      doc.destroy();
      return pages;
    });
  }

  function errorFromPdf(err) {
    var name = err && (err.name || err.code);
    var message = String((err && err.message) || "");
    if (name === "PasswordException" || /password/i.test(message)) {
      return "encrypted";
    }
    return "read";
  }

  function canvasToBlob(canvas, type, quality) {
    return new Promise(function (resolve, reject) {
      canvas.toBlob(
        function (blob) {
          if (blob) resolve(blob);
          else reject(new Error("canvas"));
        },
        type,
        quality
      );
    });
  }

  /* يصيّر صفحة pdf.js على canvas ويعيد الأبعاد بالنقاط */
  function renderPage(page, dpi, canvas) {
    var base = page.getViewport({ scale: 1 });
    var scale = dpi / 72;
    var longEdge = Math.max(base.width, base.height) * scale;
    var cap = 2800;
    if (longEdge > cap) scale *= cap / longEdge;

    var viewport = page.getViewport({ scale: scale });
    canvas.width = Math.max(1, Math.round(viewport.width));
    canvas.height = Math.max(1, Math.round(viewport.height));

    var ctx = canvas.getContext("2d", { alpha: false });
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    return page
      .render({ canvasContext: ctx, viewport: viewport, background: "#ffffff" })
      .promise.then(function () {
        return {
          widthPt: viewport.width / scale,
          heightPt: viewport.height / scale,
          width: canvas.width,
          height: canvas.height
        };
      });
  }

  /* ========================================================================
     الحالة والواجهة
     ======================================================================== */
  function cacheEls() {
    els.toast = document.getElementById("toast");
    els.langToggle = document.getElementById("langToggle");
    els.langToggleLabel = document.getElementById("langToggleLabel");
    els.year = document.getElementById("ptYear");
    els.tabs = Array.prototype.slice.call(document.querySelectorAll(".pt-tab"));
    els.panels = Array.prototype.slice.call(document.querySelectorAll(".pt-panel"));

    /* ضغط */
    els.cDrop = document.getElementById("cDrop");
    els.cInput = document.getElementById("cInput");
    els.cFileCard = document.getElementById("cFileCard");
    els.cFileName = document.getElementById("cFileName");
    els.cFileMeta = document.getElementById("cFileMeta");
    els.cFileRemove = document.getElementById("cFileRemove");
    els.cRun = document.getElementById("cRun");
    els.cReset = document.getElementById("cReset");
    els.cProgress = document.getElementById("cProgress");
    els.cStatus = document.getElementById("cStatus");
    els.cPercent = document.getElementById("cPercent");
    els.cBar = document.getElementById("cBar");
    els.cResult = document.getElementById("cResult");
    els.cResultTitle = document.getElementById("cResultTitle");
    els.cResultText = document.getElementById("cResultText");
    els.cOrig = document.getElementById("cOrig");
    els.cNew = document.getElementById("cNew");
    els.cSaved = document.getElementById("cSaved");
    els.cResultNote = document.getElementById("cResultNote");
    els.cDownload = document.getElementById("cDownload");
    els.cWa = document.getElementById("cWa");
    els.cLevelSpecs = document.getElementById("cLevelSpecs");
    els.cAdvToggle = document.getElementById("cAdvToggle");
    els.cAdvPanel = document.getElementById("cAdvPanel");
    els.cCustom = document.getElementById("cCustom");
    els.cDpi = document.getElementById("cDpi");
    els.cDpiOut = document.getElementById("cDpiOut");
    els.cDpiField = document.getElementById("cDpiField");
    els.cQuality = document.getElementById("cQuality");
    els.cQualityOut = document.getElementById("cQualityOut");
    els.cQualityField = document.getElementById("cQualityField");
    els.cAdvReset = document.getElementById("cAdvReset");
    els.cWarn = document.getElementById("cWarn");
    els.cWarnText = document.getElementById("cWarnText");
    els.cStronger = document.getElementById("cStronger");
    els.cKeepOrig = document.getElementById("cKeepOrig");
    els.cCompareOrig = document.getElementById("cCompareOrig");
    els.cCompareNew = document.getElementById("cCompareNew");
    els.cCompareOrigVal = document.getElementById("cCompareOrigVal");
    els.cCompareNewVal = document.getElementById("cCompareNewVal");

    /* دمج وتنظيم */
    els.mDrop = document.getElementById("mDrop");
    els.mInput = document.getElementById("mInput");
    els.mPanel = document.getElementById("mPanel");
    els.mSourceBar = document.getElementById("mSourceBar");
    els.mGrid = document.getElementById("mGrid");
    els.mAddBlank = document.getElementById("mAddBlank");
    els.mTotal = document.getElementById("mTotal");
    els.mRun = document.getElementById("mRun");
    els.mReset = document.getElementById("mReset");
    els.mProgress = document.getElementById("mProgress");
    els.mStatus = document.getElementById("mStatus");
    els.mPercent = document.getElementById("mPercent");
    els.mBar = document.getElementById("mBar");
    els.mResult = document.getElementById("mResult");
    els.mResultText = document.getElementById("mResultText");
    els.mStatFiles = document.getElementById("mStatFiles");
    els.mStatPages = document.getElementById("mStatPages");
    els.mStatSize = document.getElementById("mStatSize");
    els.mDownload = document.getElementById("mDownload");
    els.mWa = document.getElementById("mWa");

    /* محرر الصفحة */
    els.edModal = document.getElementById("ptEditorModal");
    els.edBackdrop = document.getElementById("edBackdrop");
    els.edTitle = document.getElementById("edTitle");
    els.edSub = document.getElementById("edSub");
    els.edClose = document.getElementById("edClose");
    els.edUndo = document.getElementById("edUndo");
    els.edClearAnno = document.getElementById("edClearAnno");
    els.edDrawOpts = document.getElementById("edDrawOpts");
    els.edColors = document.getElementById("edColors");
    els.edSize = document.getElementById("edSize");
    els.edSizeVal = document.getElementById("edSizeVal");
    els.edTextOpts = document.getElementById("edTextOpts");
    els.edTextInput = document.getElementById("edTextInput");
    els.edAddText = document.getElementById("edAddText");
    els.edCropOpts = document.getElementById("edCropOpts");
    els.edCropInfo = document.getElementById("edCropInfo");
    els.edCropReset = document.getElementById("edCropReset");
    els.edStage = document.getElementById("edStage");
    els.edCanvasWrap = document.getElementById("edCanvasWrap");
    els.edBaseCanvas = document.getElementById("edBaseCanvas");
    els.edDrawCanvas = document.getElementById("edDrawCanvas");
    els.edTextLayer = document.getElementById("edTextLayer");
    els.edCropLayer = document.getElementById("edCropLayer");
    els.edCropBox = document.getElementById("edCropBox");
    els.edCancel = document.getElementById("edCancel");
    els.edSave = document.getElementById("edSave");

    /* تقسيم */
    els.sDrop = document.getElementById("sDrop");
    els.sInput = document.getElementById("sInput");
    els.sFileCard = document.getElementById("sFileCard");
    els.sFileName = document.getElementById("sFileName");
    els.sFileMeta = document.getElementById("sFileMeta");
    els.sFileRemove = document.getElementById("sFileRemove");
    els.sRanges = document.getElementById("sRanges");
    els.sRangesWrap = document.getElementById("sRangesWrap");
    els.sRangeHint = document.getElementById("sRangeHint");
    els.sRun = document.getElementById("sRun");
    els.sReset = document.getElementById("sReset");
    els.sProgress = document.getElementById("sProgress");
    els.sStatus = document.getElementById("sStatus");
    els.sPercent = document.getElementById("sPercent");
    els.sBar = document.getElementById("sBar");
    els.sResult = document.getElementById("sResult");
    els.sResultText = document.getElementById("sResultText");
    els.sStatKind = document.getElementById("sStatKind");
    els.sStatPages = document.getElementById("sStatPages");
    els.sStatSize = document.getElementById("sStatSize");
    els.sDownload = document.getElementById("sDownload");
    els.sWa = document.getElementById("sWa");

    /* N-up */
    els.nDrop = document.getElementById("nDrop");
    els.nInput = document.getElementById("nInput");
    els.nListPanel = document.getElementById("nListPanel");
    els.nList = document.getElementById("nList");
    els.nItemsTotal = document.getElementById("nItemsTotal");
    els.nLayoutSelect = document.getElementById("nLayoutSelect");
    els.nCustomWrap = document.getElementById("nCustomWrap");
    els.nCols = document.getElementById("nCols");
    els.nRows = document.getElementById("nRows");
    els.nCustomBadge = document.getElementById("nCustomBadge");
    els.nCopies = document.getElementById("nCopies");
    els.nFillSheet = document.getElementById("nFillSheet");
    els.nSheet = document.getElementById("nSheet");
    els.nSheetCells = document.getElementById("nSheetCells");
    els.nSheetCountBadge = document.getElementById("nSheetCountBadge");
    els.nSheetPager = document.getElementById("nSheetPager");
    els.nPrevSheet = document.getElementById("nPrevSheet");
    els.nNextSheet = document.getElementById("nNextSheet");
    els.nSheetPagerLabel = document.getElementById("nSheetPagerLabel");
    els.nSheetNote = document.getElementById("nSheetNote");
    els.nRun = document.getElementById("nRun");
    els.nReset = document.getElementById("nReset");
    els.nProgress = document.getElementById("nProgress");
    els.nStatus = document.getElementById("nStatus");
    els.nPercent = document.getElementById("nPercent");
    els.nBar = document.getElementById("nBar");
    els.nResult = document.getElementById("nResult");
    els.nResultText = document.getElementById("nResultText");
    els.nStatSheets = document.getElementById("nStatSheets");
    els.nStatPages = document.getElementById("nStatPages");
    els.nStatSize = document.getElementById("nStatSize");
    els.nDownload = document.getElementById("nDownload");
    els.nWa = document.getElementById("nWa");

    els.mergeSub = document.getElementById("mergeSub");
    els.splitSub = document.getElementById("splitSub");
  }

  function setProgress(tool, percent, status) {
    var map = {
      compress: { panel: els.cProgress, status: els.cStatus, percent: els.cPercent, bar: els.cBar },
      merge: { panel: els.mProgress, status: els.mStatus, percent: els.mPercent, bar: els.mBar },
      split: { panel: els.sProgress, status: els.sStatus, percent: els.sPercent, bar: els.sBar },
      nup: { panel: els.nProgress, status: els.nStatus, percent: els.nPercent, bar: els.nBar }
    };
    var refs = map[tool];
    if (!refs) return;
    var value = Math.max(0, Math.min(100, Math.round(percent)));
    if (status != null) refs.status.textContent = status;
    refs.percent.textContent = fmtNum(value) + "%";
    refs.bar.style.width = value + "%";
    refs.bar.setAttribute("aria-valuenow", String(value));
  }

  function showProgress(tool, visible) {
    var panel =
      tool === "compress" ? els.cProgress :
      tool === "merge" ? els.mProgress :
      tool === "split" ? els.sProgress : els.nProgress;
    if (panel) panel.hidden = !visible;
  }

  function setBusy(tool, busy) {
    state[tool].busy = busy;
    if (tool === "compress") {
      els.cRun.disabled = busy || !state.compress.file || !state.compress.pages;
      els.cDrop.disabled = busy;
      els.cInput.disabled = busy;
      if (els.cFileRemove) els.cFileRemove.disabled = busy;
      Array.prototype.forEach.call(document.querySelectorAll('input[name="cLevel"]'), function (el) {
        el.disabled = busy;
      });
      if (els.cAdvToggle) els.cAdvToggle.disabled = busy;
      if (els.cCustom) els.cCustom.disabled = busy;
      if (els.cAdvReset) els.cAdvReset.disabled = busy;
      if (els.cStronger) els.cStronger.disabled = busy;
      if (els.cKeepOrig) els.cKeepOrig.disabled = busy;
      syncCompressControls();
    } else if (tool === "merge") {
      els.mRun.disabled = busy || !mergeReady();
      els.mDrop.disabled = busy;
      els.mInput.disabled = busy;
      if (els.mAddBlank) els.mAddBlank.disabled = busy;
    } else if (tool === "split") {
      els.sRun.disabled = busy || !splitReady();
      els.sDrop.disabled = busy;
      els.sInput.disabled = busy;
      els.sRanges.disabled = busy;
      if (els.sFileRemove) els.sFileRemove.disabled = busy;
      Array.prototype.forEach.call(document.querySelectorAll('input[name="sMode"]'), function (el) {
        el.disabled = busy;
      });
    } else if (tool === "nup") {
      els.nRun.disabled = busy || !nupReady();
      els.nDrop.disabled = busy;
      els.nInput.disabled = busy;
      Array.prototype.forEach.call(
        document.querySelectorAll('#nLayoutSelect, input[name="nOrient"], input[name="nOrder"], #nCols, #nRows, #nCopies, #nFillSheet, #nBorder'),
        function (el) {
          el.disabled = busy;
        }
      );
    }
  }

  /* ========================================================================
     حالة الملفات
     ======================================================================== */
  function renderCompressFile() {
    var item = state.compress;
    if (!item.file) {
      els.cFileCard.hidden = true;
      els.cRun.disabled = true;
      return;
    }
    els.cFileCard.hidden = false;
    els.cFileName.textContent = item.file.name;
    els.cFileMeta.textContent = item.pages
      ? fill(t("pdfMeta"), { pages: fmtNum(item.pages), size: formatBytes(item.file.size) })
      : "…";
    els.cRun.disabled = item.busy || !item.pages;
  }

  function setCompressFile(file) {
    var item = state.compress;
    item.file = file;
    item.pages = 0;
    item.result = null;
    els.cResult.hidden = true;

    if (!file) {
      renderCompressFile();
      return;
    }
    if (!isPdf(file)) {
      item.file = null;
      showToast(t("toastNotPdf"), "error");
      renderCompressFile();
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      item.file = null;
      showToast(t("toastTooBig"), "error");
      renderCompressFile();
      return;
    }

    renderCompressFile();
    pdfPages(file)
      .then(function (pages) {
        if (state.compress.file !== file) return;
        if (pages > MAX_COMPRESS_PAGES) {
          state.compress.file = null;
          showToast(t("toastPagesLimit"), "error");
        } else {
          state.compress.pages = pages;
        }
        renderCompressFile();
      })
      .catch(function (err) {
        if (state.compress.file !== file) return;
        state.compress.file = null;
        showToast(t(errorFromPdf(err) === "encrypted" ? "toastEncrypted" : "toastReadError"), "error");
        renderCompressFile();
      });
  }

  function getMergeSource(sourceId) {
    for (var i = 0; i < state.merge.sources.length; i += 1) {
      if (state.merge.sources[i].id === sourceId) return state.merge.sources[i];
    }
    return null;
  }

  function getMergePage(uid) {
    for (var i = 0; i < state.merge.pages.length; i += 1) {
      if (state.merge.pages[i].uid === uid) return state.merge.pages[i];
    }
    return null;
  }

  function isCropped(crop) {
    if (!crop) return false;
    return crop.x > 0.005 || crop.y > 0.005 || crop.w < 0.995 || crop.h < 0.995;
  }

  function hasAnnotations(pageItem) {
    return (pageItem.strokes && pageItem.strokes.length > 0) ||
      (pageItem.texts && pageItem.texts.length > 0);
  }

  function mergeReady() {
    return state.merge.pages.length >= 1 && state.merge.loadingCount === 0;
  }

  function clearMergeResult() {
    if (state.merge.result) {
      state.merge.result = null;
      els.mResult.hidden = true;
    }
  }

  function pruneUnusedSources() {
    state.merge.sources = state.merge.sources.filter(function (src) {
      var used = state.merge.pages.some(function (p) { return p.sourceId === src.id; });
      if (!used && src.pdfDoc && src.pdfDoc.destroy) {
        try { src.pdfDoc.destroy(); } catch (e) { /* تجاهل */ }
        src.pdfDoc = null;
      }
      return used;
    });
  }

  /* يرسم الشخبطة والهايلايتر والممحاة على سياق 2D بأبعاد (w, h) */
  function drawStrokesOnCtx(ctx, strokes, w, h) {
    if (!strokes || !strokes.length) return;
    strokes.forEach(function (stroke) {
      if (!stroke.points || !stroke.points.length) return;
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      var baseUnit = Math.max(w, h) / 700;
      if (stroke.tool === "eraser") {
        ctx.globalCompositeOperation = "destination-out";
        ctx.strokeStyle = "rgba(0,0,0,1)";
        ctx.lineWidth = Math.max(4, stroke.size * 2.2 * baseUnit);
      } else if (stroke.tool === "highlight") {
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 0.34;
        ctx.strokeStyle = stroke.color || "#eab308";
        ctx.lineWidth = Math.max(6, stroke.size * 2.8 * baseUnit);
      } else {
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
        ctx.strokeStyle = stroke.color || "#0f2942";
        ctx.lineWidth = Math.max(1.5, stroke.size * baseUnit);
      }

      ctx.beginPath();
      var p0 = stroke.points[0];
      ctx.moveTo(p0.x * w, p0.y * h);
      if (stroke.points.length === 1) {
        ctx.lineTo(p0.x * w + 0.1, p0.y * h + 0.1);
      } else {
        for (var i = 1; i < stroke.points.length; i += 1) {
          ctx.lineTo(stroke.points[i].x * w, stroke.points[i].y * h);
        }
      }
      ctx.stroke();
      ctx.restore();
    });
  }

  /* يرسم النصوص المضافة (عربي وإنجليزي) على سياق 2D بأبعاد (w, h) */
  function drawTextsOnCtx(ctx, texts, w, h) {
    if (!texts || !texts.length) return;
    var baseUnit = Math.max(w, h) / 700;
    texts.forEach(function (item) {
      if (!item.text) return;
      ctx.save();
      var fontSize = Math.max(12, Math.round((item.size || 20) * baseUnit));
      ctx.font = "700 " + fontSize + 'px "Cairo", system-ui, sans-serif';
      ctx.fillStyle = item.color || "#0f2942";
      ctx.textBaseline = "top";
      var isArabic = /[\u0600-\u06FF]/.test(item.text);
      try {
        ctx.direction = isArabic ? "rtl" : "ltr";
      } catch (e) { /* تجاهل */ }
      ctx.textAlign = isArabic ? "right" : "left";
      var tx = item.x * w;
      var ty = item.y * h;
      var lines = String(item.text).split(/\r?\n/);
      var lineH = fontSize * 1.35;
      lines.forEach(function (line, idx) {
        ctx.fillText(line, isArabic ? tx + ctx.measureText(line).width : tx, ty + idx * lineH);
      });
      ctx.restore();
    });
  }

  /* يبني Canvas شفاف يحتوي الرسوم والنصوص مقصوصاً حسب crop */
  function buildAnnotationCanvas(pageItem, fullW, fullH) {
    var full = document.createElement("canvas");
    full.width = Math.max(1, Math.round(fullW));
    full.height = Math.max(1, Math.round(fullH));
    var fctx = full.getContext("2d");
    drawStrokesOnCtx(fctx, pageItem.strokes, full.width, full.height);
    drawTextsOnCtx(fctx, pageItem.texts, full.width, full.height);

    var crop = pageItem.crop;
    if (!isCropped(crop)) return full;

    var sx = Math.round(crop.x * full.width);
    var sy = Math.round(crop.y * full.height);
    var sw = Math.max(1, Math.round(crop.w * full.width));
    var sh = Math.max(1, Math.round(crop.h * full.height));
    var out = document.createElement("canvas");
    out.width = sw;
    out.height = sh;
    out.getContext("2d").drawImage(full, sx, sy, sw, sh, 0, 0, sw, sh);
    full.width = 1;
    full.height = 1;
    return out;
  }

  /* يرسم صفحة واحدة (PDF أو بيضاء) على Canvas مع احترام الدوران والقص والرسوم والنصوص */
  function renderMergePageCanvas(pageItem, maxLongEdge, applyCropAndAnno) {
    return Promise.resolve().then(function () {
      var baseCanvas = document.createElement("canvas");
      var renderBase;

      if (pageItem.kind === "blank") {
        var swapped = pageItem.rotation === 90 || pageItem.rotation === 270;
        var bw = swapped ? 841.89 : 595.28;
        var bh = swapped ? 595.28 : 841.89;
        var scale = maxLongEdge / Math.max(bw, bh);
        baseCanvas.width = Math.max(1, Math.round(bw * scale));
        baseCanvas.height = Math.max(1, Math.round(bh * scale));
        var bctx = baseCanvas.getContext("2d", { alpha: false });
        bctx.fillStyle = "#ffffff";
        bctx.fillRect(0, 0, baseCanvas.width, baseCanvas.height);
        renderBase = Promise.resolve(baseCanvas);
      } else {
        var src = getMergeSource(pageItem.sourceId);
        if (!src) return Promise.reject(new Error("source"));
        var docPromise = src.pdfDoc ? Promise.resolve(src.pdfDoc) : openPdfJs(src.file).then(function (doc) {
          src.pdfDoc = doc;
          return doc;
        });
        renderBase = docPromise.then(function (doc) {
          return doc.getPage(pageItem.pageNumber).then(function (pdfPage) {
            var totalRot = ((pdfPage.rotate || 0) + (pageItem.rotation || 0)) % 360;
            var baseVp = pdfPage.getViewport({ scale: 1, rotation: totalRot });
            var sc = maxLongEdge / Math.max(baseVp.width, baseVp.height);
            var vp = pdfPage.getViewport({ scale: sc, rotation: totalRot });
            baseCanvas.width = Math.max(1, Math.round(vp.width));
            baseCanvas.height = Math.max(1, Math.round(vp.height));
            var ctx = baseCanvas.getContext("2d", { alpha: false });
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, baseCanvas.width, baseCanvas.height);
            return pdfPage.render({ canvasContext: ctx, viewport: vp, background: "#ffffff" }).promise.then(function () {
              pdfPage.cleanup();
              return baseCanvas;
            });
          });
        });
      }

      return renderBase.then(function (canvas) {
        if (!applyCropAndAnno) return canvas;

        if (hasAnnotations(pageItem)) {
          var annoCanvas = document.createElement("canvas");
          annoCanvas.width = canvas.width;
          annoCanvas.height = canvas.height;
          var actx = annoCanvas.getContext("2d");
          drawStrokesOnCtx(actx, pageItem.strokes, annoCanvas.width, annoCanvas.height);
          drawTextsOnCtx(actx, pageItem.texts, annoCanvas.width, annoCanvas.height);
          canvas.getContext("2d").drawImage(annoCanvas, 0, 0);
          annoCanvas.width = 1;
          annoCanvas.height = 1;
        }

        if (isCropped(pageItem.crop)) {
          var c = pageItem.crop;
          var sx = Math.round(c.x * canvas.width);
          var sy = Math.round(c.y * canvas.height);
          var sw = Math.max(1, Math.round(c.w * canvas.width));
          var sh = Math.max(1, Math.round(c.h * canvas.height));
          var cropped = document.createElement("canvas");
          cropped.width = sw;
          cropped.height = sh;
          cropped.getContext("2d", { alpha: false }).drawImage(canvas, sx, sy, sw, sh, 0, 0, sw, sh);
          canvas.width = 1;
          canvas.height = 1;
          return cropped;
        }
        return canvas;
      });
    });
  }

  function refreshPageThumb(pageItem) {
    if (!pageItem) return Promise.resolve();
    return renderMergePageCanvas(pageItem, 260, true)
      .then(function (canvas) {
        pageItem.thumbUrl = canvas.toDataURL("image/jpeg", 0.8);
        canvas.width = 1;
        canvas.height = 1;
        updatePageThumbDom(pageItem);
      })
      .catch(function () { /* تجاهل خطأ مصغر */ });
  }

  function updatePageThumbDom(pageItem) {
    if (!els.mGrid) return;
    var card = els.mGrid.querySelector('[data-uid="' + pageItem.uid + '"]');
    if (!card) return;
    var thumbBtn = card.querySelector(".pt-page-thumb-btn");
    if (!thumbBtn) return;
    var existingImg = thumbBtn.querySelector(".pt-page-thumb-img");
    var placeholder = thumbBtn.querySelector(".pt-page-thumb-loading, .pt-page-thumb-blank");
    if (pageItem.thumbUrl) {
      if (existingImg) {
        existingImg.src = pageItem.thumbUrl;
      } else {
        if (placeholder) placeholder.remove();
        var img = document.createElement("img");
        img.className = "pt-page-thumb-img";
        img.alt = "";
        img.src = pageItem.thumbUrl;
        thumbBtn.insertBefore(img, thumbBtn.firstChild);
      }
    }
  }

  function renderMergeList() {
    var pages = state.merge.pages;
    var sources = state.merge.sources;
    els.mPanel.hidden = pages.length === 0 && sources.length === 0;

    /* شريط الملفات المحمّلة */
    if (els.mSourceBar) {
      els.mSourceBar.hidden = sources.length === 0;
      els.mSourceBar.innerHTML = "";
      sources.forEach(function (src) {
        var count = pages.filter(function (p) { return p.sourceId === src.id; }).length;
        var chip = document.createElement("span");
        chip.className = "pt-source-chip";
        chip.dataset.srcColor = String(src.colorIdx);
        chip.innerHTML =
          '<span class="pt-source-dot" aria-hidden="true"></span>' +
          '<span class="pt-source-name" title="' + escapeHtml(src.name) + '">' + escapeHtml(src.name) + "</span>" +
          '<span class="pt-source-count">(' + fmtNum(count) + ")</span>" +
          '<button type="button" class="pt-source-rm" data-remove-src="' + src.id + '" aria-label="' + escapeHtml(t("removeSourceFile")) + '">' +
          '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>' +
          "</button>";
        els.mSourceBar.appendChild(chip);
      });
    }

    /* شبكة معاينة وتنظيم الصفحات */
    els.mGrid.innerHTML = "";
    pages.forEach(function (pageItem, index) {
      var li = document.createElement("li");
      li.className = "pt-page-card";
      li.draggable = true;
      li.dataset.index = String(index);
      li.dataset.uid = String(pageItem.uid);

      var src = pageItem.kind === "pdf" ? getMergeSource(pageItem.sourceId) : null;
      var srcLabel = src
        ? src.name
        : t("blankPageLabel");
      var srcAttr = src ? ' data-src-color="' + src.colorIdx + '"' : "";
      var srcCls = src ? "pt-page-src" : "pt-page-src is-blank";

      var flags = "";
      if (isCropped(pageItem.crop)) {
        flags += '<span class="pt-page-flag pt-page-flag--crop">' + escapeHtml(t("flagCropped")) + "</span>";
      }
      if (hasAnnotations(pageItem)) {
        flags += '<span class="pt-page-flag">' + escapeHtml(t("flagEdited")) + "</span>";
      }
      if (pageItem.rotation) {
        flags += '<span class="pt-page-flag">' + fmtNum(pageItem.rotation) + "°</span>";
      }

      var thumbBody;
      if (pageItem.thumbUrl) {
        thumbBody = '<img class="pt-page-thumb-img" src="' + pageItem.thumbUrl + '" alt="" />';
      } else if (pageItem.kind === "blank") {
        thumbBody = '<span class="pt-page-thumb-blank">' + escapeHtml(t("blankPageLabel")) + "</span>";
      } else {
        thumbBody = '<span class="pt-page-thumb-loading">' + escapeHtml(t("loadingThumb")) + "</span>";
      }

      li.innerHTML =
        '<div class="pt-page-top">' +
        '<span class="pt-page-num">' + fmtNum(index + 1) + "</span>" +
        '<span class="' + srcCls + '"' + srcAttr + ' title="' + escapeHtml(srcLabel) + '">' + escapeHtml(srcLabel) + "</span>" +
        "</div>" +
        '<button type="button" class="pt-page-thumb-btn" data-act="edit" aria-label="' + escapeHtml(t("editPageBtn")) + '">' +
        thumbBody +
        (flags ? '<span class="pt-page-flags">' + flags + "</span>" : "") +
        '<span class="pt-page-hover-cta">' + escapeHtml(t("pageClickHint")) + "</span>" +
        "</button>" +
        '<div class="pt-page-bar">' +
        '<button type="button" class="pt-icon-btn" data-act="prev" aria-label="' + escapeHtml(t("movePrev")) + '"' + (index === 0 ? " disabled" : "") + ">" +
        '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>' +
        "</button>" +
        '<button type="button" class="pt-icon-btn" data-act="next" aria-label="' + escapeHtml(t("moveNext")) + '"' + (index === pages.length - 1 ? " disabled" : "") + ">" +
        '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>' +
        "</button>" +
        '<button type="button" class="pt-icon-btn pt-icon-btn--accent" data-act="edit" title="' + escapeHtml(t("editPageBtn")) + '" aria-label="' + escapeHtml(t("editPageBtn")) + '">' +
        '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>' +
        "</button>" +
        '<button type="button" class="pt-icon-btn" data-act="blankAfter" title="' + escapeHtml(t("insertBlankAfter")) + '" aria-label="' + escapeHtml(t("insertBlankAfter")) + '">' +
        '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>' +
        "</button>" +
        '<button type="button" class="pt-icon-btn" data-act="rotate" title="' + escapeHtml(t("rotatePage")) + '" aria-label="' + escapeHtml(t("rotatePage")) + '">' +
        '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 2v6h-6"/><path d="M3 12a9 9 0 0 1 15-6.7L21 8"/></svg>' +
        "</button>" +
        '<button type="button" class="pt-icon-btn pt-icon-btn--danger" data-act="remove" title="' + escapeHtml(t("removeFile")) + '" aria-label="' + escapeHtml(t("removeFile")) + '">' +
        '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>' +
        "</button>" +
        "</div>";

      els.mGrid.appendChild(li);
    });

    els.mTotal.textContent = pages.length
      ? fill(t("mergeTotal"), {
          files: fmtNum(sources.length),
          pages: fmtNum(pages.length)
        })
      : "";
    els.mRun.disabled = state.merge.busy || !mergeReady();
  }

  function addMergeFiles(fileList) {
    var incoming = Array.prototype.slice.call(fileList || []);
    if (!incoming.length) return;

    var totalBytes = state.merge.sources.reduce(function (sum, src) {
      return sum + src.file.size;
    }, 0);

    var added = 0;
    incoming.forEach(function (file) {
      if (state.merge.sources.length >= MAX_MERGE_FILES) {
        showToast(t("toastTooMany"), "error");
        return;
      }
      if (!isPdf(file)) {
        showToast(t("toastNotPdf"), "error");
        return;
      }
      if (file.size > MAX_FILE_BYTES) {
        showToast(t("toastTooBig"), "error");
        return;
      }
      if (totalBytes + file.size > MAX_MERGE_BYTES) {
        showToast(t("toastMergeBytes"), "error");
        return;
      }
      totalBytes += file.size;
      added += 1;

      var srcId = state.merge.nextSourceId++;
      var src = {
        id: srcId,
        file: file,
        name: file.name,
        pages: 0,
        colorIdx: (srcId - 1) % 6,
        pdfDoc: null
      };
      state.merge.sources.push(src);
      state.merge.loadingCount += 1;
      renderMergeList();

      openPdfJs(file)
        .then(function (doc) {
          src.pdfDoc = doc;
          src.pages = doc.numPages;
          var newPages = [];
          for (var p = 1; p <= doc.numPages; p += 1) {
            var item = {
              uid: state.merge.nextPageId++,
              kind: "pdf",
              sourceId: src.id,
              pageNumber: p,
              rotation: 0,
              crop: null,
              strokes: [],
              texts: [],
              thumbUrl: ""
            };
            state.merge.pages.push(item);
            newPages.push(item);
          }
          state.merge.loadingCount = Math.max(0, state.merge.loadingCount - 1);
          renderMergeList();

          /* تصيير المصغّرات بالتتابع في الخلفية ليبقى التصفح سلساً */
          var thumbChain = Promise.resolve();
          newPages.forEach(function (pageItem) {
            thumbChain = thumbChain.then(function () {
              if (!getMergePage(pageItem.uid)) return;
              return refreshPageThumb(pageItem).then(nextPaint);
            });
          });
        })
        .catch(function (err) {
          state.merge.loadingCount = Math.max(0, state.merge.loadingCount - 1);
          var idx = state.merge.sources.indexOf(src);
          if (idx > -1) state.merge.sources.splice(idx, 1);
          renderMergeList();
          showToast(t(errorFromPdf(err) === "encrypted" ? "toastEncrypted" : "toastReadError"), "error");
        });
    });

    if (added) clearMergeResult();
  }

  function addBlankPage(afterIndex) {
    if (state.merge.busy) return;
    var item = {
      uid: state.merge.nextPageId++,
      kind: "blank",
      sourceId: null,
      pageNumber: 0,
      rotation: 0,
      crop: null,
      strokes: [],
      texts: [],
      thumbUrl: ""
    };
    if (typeof afterIndex === "number" && afterIndex >= 0 && afterIndex < state.merge.pages.length) {
      state.merge.pages.splice(afterIndex + 1, 0, item);
    } else {
      state.merge.pages.push(item);
    }
    clearMergeResult();
    renderMergeList();
    showToast(t("toastBlankAdded"), "info");
  }

  function moveMergePage(from, to) {
    if (state.merge.busy) return;
    if (to < 0 || to >= state.merge.pages.length) return;
    var item = state.merge.pages.splice(from, 1)[0];
    state.merge.pages.splice(to, 0, item);
    clearMergeResult();
    renderMergeList();
  }

  function removeMergeSource(sourceId) {
    if (state.merge.busy) return;
    state.merge.pages = state.merge.pages.filter(function (p) { return p.sourceId !== sourceId; });
    pruneUnusedSources();
    clearMergeResult();
    renderMergeList();
  }

  /* ========================================================================
     محرر الصفحة (معاينة / قص / رسم وشخبطة / كتابة نص)
     ======================================================================== */
  function cloneStrokes(list) {
    return (list || []).map(function (s) {
      return {
        tool: s.tool,
        color: s.color,
        size: s.size,
        points: s.points.map(function (pt) { return { x: pt.x, y: pt.y }; })
      };
    });
  }

  function cloneTexts(list) {
    return (list || []).map(function (tx) {
      return { id: tx.id, text: tx.text, x: tx.x, y: tx.y, color: tx.color, size: tx.size };
    });
  }

  function openPageEditor(uid) {
    var pageItem = getMergePage(uid);
    if (!pageItem || state.merge.busy) return;

    var idx = state.merge.pages.indexOf(pageItem);
    editor.open = true;
    editor.pageUid = uid;
    editor.mode = "view";
    editor.strokes = cloneStrokes(pageItem.strokes);
    editor.texts = cloneTexts(pageItem.texts);
    editor.nextTextId = editor.texts.reduce(function (m, tx) { return Math.max(m, tx.id || 0); }, 0) + 1;
    editor.history = [];
    editor.crop = pageItem.crop
      ? { x: pageItem.crop.x, y: pageItem.crop.y, w: pageItem.crop.w, h: pageItem.crop.h }
      : { x: 0, y: 0, w: 1, h: 1 };

    els.edTitle.textContent = fill(t("edTitleFmt"), { n: fmtNum(idx + 1) });
    if (pageItem.kind === "blank") {
      els.edSub.textContent = t("edSubBlank");
    } else {
      var src = getMergeSource(pageItem.sourceId);
      els.edSub.textContent = fill(t("edSubPdf"), {
        name: src ? src.name : "",
        orig: fmtNum(pageItem.pageNumber)
      });
    }

    els.edModal.hidden = false;
    document.body.classList.add("modal-open");
    setEditorMode("view");
    updateEditorUndo();

    renderMergePageCanvas(pageItem, 1050, false)
      .then(function (canvas) {
        if (!editor.open || editor.pageUid !== uid) {
          canvas.width = 1;
          canvas.height = 1;
          return;
        }
        editor.baseW = canvas.width;
        editor.baseH = canvas.height;
        els.edBaseCanvas.width = canvas.width;
        els.edBaseCanvas.height = canvas.height;
        els.edBaseCanvas.getContext("2d", { alpha: false }).drawImage(canvas, 0, 0);
        canvas.width = 1;
        canvas.height = 1;

        els.edDrawCanvas.width = editor.baseW;
        els.edDrawCanvas.height = editor.baseH;
        redrawEditorInk();
        renderEditorTexts();
        updateCropBoxUi();
      })
      .catch(function () {
        showToast(t("toastReadError"), "error");
        closePageEditor();
      });
  }

  function closePageEditor() {
    editor.open = false;
    editor.pageUid = null;
    editor.drawing = false;
    editor.activeStroke = null;
    if (els.edModal) els.edModal.hidden = true;
    document.body.classList.remove("modal-open");
  }

  function setEditorMode(mode) {
    editor.mode = mode;
    Array.prototype.forEach.call(document.querySelectorAll("[data-ed-mode]"), function (btn) {
      btn.classList.toggle("is-active", btn.dataset.edMode === mode);
    });

    var isDraw = mode === "pen" || mode === "highlight" || mode === "eraser";
    els.edDrawOpts.hidden = !(isDraw || mode === "text");
    els.edTextOpts.hidden = mode !== "text";
    els.edCropOpts.hidden = mode !== "crop";
    els.edCropLayer.hidden = mode !== "crop";

    els.edCanvasWrap.classList.toggle("is-drawing", isDraw);
    els.edCanvasWrap.classList.toggle("is-text-mode", mode === "text");

    if (mode === "text") {
      els.edSize.min = "14";
      els.edSize.max = "52";
      if (editor.size < 14) editor.size = 24;
    } else if (mode === "highlight") {
      els.edSize.min = "4";
      els.edSize.max = "28";
      if (editor.size < 6 || editor.size > 28) editor.size = 12;
    } else {
      els.edSize.min = "2";
      els.edSize.max = "30";
      if (editor.size > 30) editor.size = 5;
    }
    els.edSize.value = String(editor.size);
    els.edSizeVal.textContent = editor.size + "px";

    if (mode === "crop") updateCropBoxUi();
  }

  function updateEditorUndo() {
    if (els.edUndo) {
      els.edUndo.disabled = editor.history.length === 0;
    }
  }

  function redrawEditorInk() {
    var ctx = els.edDrawCanvas.getContext("2d");
    ctx.clearRect(0, 0, els.edDrawCanvas.width, els.edDrawCanvas.height);
    drawStrokesOnCtx(ctx, editor.strokes, els.edDrawCanvas.width, els.edDrawCanvas.height);
  }

  function renderEditorTexts() {
    els.edTextLayer.innerHTML = "";
    var rect = els.edBaseCanvas.getBoundingClientRect();
    var displayScale = rect.width > 0 ? rect.width / Math.max(1, editor.baseW) : 0.7;

    editor.texts.forEach(function (item) {
      var node = document.createElement("div");
      var isLight = String(item.color || "").toLowerCase() === "#ffffff";
      node.className = "pt-ed-text-item" + (isLight ? " is-light-text" : "");
      node.dataset.textId = String(item.id);
      node.style.left = (item.x * 100) + "%";
      node.style.top = (item.y * 100) + "%";
      node.style.color = item.color || "#0f2942";
      var baseUnit = Math.max(editor.baseW, editor.baseH) / 700;
      node.style.fontSize = Math.max(11, Math.round((item.size || 24) * baseUnit * displayScale)) + "px";
      node.dir = /[\u0600-\u06FF]/.test(item.text) ? "rtl" : "ltr";

      var span = document.createElement("span");
      span.textContent = item.text;
      var del = document.createElement("button");
      del.type = "button";
      del.className = "pt-ed-text-del";
      del.textContent = "×";
      del.dataset.delText = String(item.id);
      del.setAttribute("aria-label", t("removeFile"));

      node.appendChild(span);
      node.appendChild(del);
      els.edTextLayer.appendChild(node);
    });
  }

  function updateCropBoxUi() {
    var c = editor.crop;
    els.edCropBox.style.left = (c.x * 100) + "%";
    els.edCropBox.style.top = (c.y * 100) + "%";
    els.edCropBox.style.width = (c.w * 100) + "%";
    els.edCropBox.style.height = (c.h * 100) + "%";

    if (isCropped(c)) {
      els.edCropInfo.textContent = fill(t("edCropInfoFmt"), {
        w: fmtNum(Math.round(c.w * 100)),
        h: fmtNum(Math.round(c.h * 100))
      });
    } else {
      els.edCropInfo.textContent = t("edCropFull");
    }
  }

  function addEditorTextAt(nx, ny) {
    var val = (els.edTextInput.value || "").trim();
    if (!val) {
      showToast(t("toastEnterText"), "error");
      els.edTextInput.focus();
      return;
    }
    var item = {
      id: editor.nextTextId++,
      text: val,
      x: clamp(nx, 0.02, 0.88),
      y: clamp(ny, 0.02, 0.92),
      color: editor.color,
      size: Math.max(14, editor.size)
    };
    editor.texts.push(item);
    editor.history.push({ type: "text", id: item.id });
    els.edTextInput.value = "";
    renderEditorTexts();
    updateEditorUndo();
  }

  function undoEditorAction() {
    if (!editor.history.length) return;
    var last = editor.history.pop();
    if (last.type === "stroke") {
      editor.strokes.pop();
      redrawEditorInk();
    } else if (last.type === "text") {
      editor.texts = editor.texts.filter(function (tx) { return tx.id !== last.id; });
      renderEditorTexts();
    }
    updateEditorUndo();
  }

  function savePageEditor() {
    var pageItem = getMergePage(editor.pageUid);
    if (!pageItem) {
      closePageEditor();
      return;
    }
    pageItem.strokes = cloneStrokes(editor.strokes);
    pageItem.texts = cloneTexts(editor.texts);
    pageItem.crop = isCropped(editor.crop)
      ? { x: editor.crop.x, y: editor.crop.y, w: editor.crop.w, h: editor.crop.h }
      : null;

    clearMergeResult();
    closePageEditor();
    renderMergeList();
    refreshPageThumb(pageItem);
    showToast(t("toastPageSaved"), "success");
  }

  function renderSplitFile() {
    var item = state.split;
    if (!item.file) {
      els.sFileCard.hidden = true;
    } else {
      els.sFileCard.hidden = false;
      els.sFileName.textContent = item.file.name;
      els.sFileMeta.textContent = item.pages
        ? fill(t("pdfMeta"), { pages: fmtNum(item.pages), size: formatBytes(item.file.size) })
        : "…";
    }
    updateSplitValidity();
  }

  function setSplitFile(file) {
    var item = state.split;
    item.file = file;
    item.pages = 0;
    item.result = null;
    els.sResult.hidden = true;
    els.sRanges.value = "";
    els.sRanges.classList.remove("is-invalid");
    els.sRangeHint.textContent = t("rangesHint");

    if (!file) {
      renderSplitFile();
      return;
    }
    if (!isPdf(file)) {
      item.file = null;
      showToast(t("toastNotPdf"), "error");
      renderSplitFile();
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      item.file = null;
      showToast(t("toastTooBig"), "error");
      renderSplitFile();
      return;
    }

    renderSplitFile();
    pdfPages(file)
      .then(function (pages) {
        if (state.split.file !== file) return;
        if (pages > MAX_SPLIT_PAGES) {
          state.split.file = null;
          showToast(t("toastPagesLimit"), "error");
        } else {
          state.split.pages = pages;
        }
        renderSplitFile();
      })
      .catch(function (err) {
        if (state.split.file !== file) return;
        state.split.file = null;
        showToast(t(errorFromPdf(err) === "encrypted" ? "toastEncrypted" : "toastReadError"), "error");
        renderSplitFile();
      });
  }

  function splitMode() {
    var input = document.querySelector('input[name="sMode"]:checked');
    return input ? input.value : "extract";
  }

  function updateSplitValidity() {
    var item = state.split;
    var every = splitMode() === "every";
    els.sRangesWrap.hidden = every;

    var valid = !!item.file && !!item.pages;
    if (!every && valid) {
      var raw = els.sRanges.value.trim();
      if (!raw) {
        valid = false;
        els.sRanges.classList.remove("is-invalid");
        els.sRangeHint.textContent = t("rangesHint");
      } else {
        try {
          parseRanges(raw, item.pages);
          els.sRanges.classList.remove("is-invalid");
          els.sRangeHint.textContent = t("rangesHint");
        } catch (err) {
          valid = false;
          els.sRanges.classList.add("is-invalid");
          els.sRangeHint.textContent = rangeErrorText(err.code, err.page);
        }
      }
    } else {
      els.sRanges.classList.remove("is-invalid");
    }

    if (els.sRun) els.sRun.disabled = item.busy || !valid;
    return valid;
  }

  function splitReady() {
    var item = state.split;
    if (!item.file || !item.pages) return false;
    if (splitMode() === "every") return true;
    var raw = els.sRanges.value.trim();
    if (!raw) return false;
    try {
      parseRanges(raw, item.pages);
      return true;
    } catch (err) {
      return false;
    }
  }

  function nupLayoutValue() {
    return els.nLayoutSelect ? els.nLayoutSelect.value : "2";
  }

  function nupOrient() {
    var input = document.querySelector('input[name="nOrient"]:checked');
    return input ? input.value : "portrait";
  }

  function nupOrder() {
    var input = document.querySelector('input[name="nOrder"]:checked');
    return input ? input.value : "rtl";
  }

  function nupCells() {
    var val = nupLayoutValue();
    var orient = nupOrient();
    if (val === "custom") {
      var cols = clamp(parseInt(els.nCols && els.nCols.value, 10) || 1, 1, 10);
      var rows = clamp(parseInt(els.nRows && els.nRows.value, 10) || 1, 1, 10);
      return { cols: cols, rows: rows, count: cols * rows, label: cols + "x" + rows };
    }
    var n = Number(val) || 2;
    var pair;
    if (n === 2) pair = orient === "landscape" ? [2, 1] : [1, 2];
    else if (n === 3) pair = orient === "landscape" ? [3, 1] : [1, 3];
    else if (n === 4) pair = [2, 2];
    else if (n === 6) pair = orient === "landscape" ? [3, 2] : [2, 3];
    else if (n === 8) pair = orient === "landscape" ? [4, 2] : [2, 4];
    else if (n === 9) pair = [3, 3];
    else if (n === 16) pair = [4, 4];
    else if (n === 25) pair = [5, 5];
    else pair = [2, 2];
    return { cols: pair[0], rows: pair[1], count: pair[0] * pair[1], label: String(n) + "up" };
  }

  function nupBaseUnitCount() {
    return state.nup.items.reduce(function (sum, entry) {
      return sum + (entry.pages || 0);
    }, 0);
  }

  function nupCopiesCount() {
    return clamp(parseInt(els.nCopies && els.nCopies.value, 10) || 1, 1, 100);
  }

  function nupFillSheetEnabled() {
    return !!(els.nFillSheet && els.nFillSheet.checked);
  }

  function nupExpandedUnits(grid) {
    var baseUnits = [];
    state.nup.items.forEach(function (entry) {
      if (entry.kind === "image") {
        baseUnits.push({ kind: "image", entry: entry, pageIndex: 0 });
      } else if (entry.pages > 0) {
        for (var p = 0; p < entry.pages; p += 1) {
          baseUnits.push({ kind: "pdf", entry: entry, pageIndex: p });
        }
      }
    });
    if (!baseUnits.length) return [];

    var units = [];
    if (nupFillSheetEnabled()) {
      var targetCount = Math.ceil(baseUnits.length / grid.count) * grid.count;
      var capped = Math.min(targetCount, MAX_NUP_SLOTS + grid.count);
      for (var k = 0; k < capped; k += 1) {
        units.push(baseUnits[k % baseUnits.length]);
      }
    } else {
      var copies = nupCopiesCount();
      for (var i = 0; i < baseUnits.length; i += 1) {
        for (var c = 0; c < copies; c += 1) {
          units.push(baseUnits[i]);
          if (units.length >= MAX_NUP_SLOTS + grid.count) return units;
        }
      }
    }
    return units;
  }

  function nupReady() {
    return state.nup.items.length > 0 && state.nup.loadingCount === 0 && nupBaseUnitCount() > 0;
  }

  function makeImageThumb(file) {
    return new Promise(function (resolve) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        URL.revokeObjectURL(url);
        var canvas = document.createElement("canvas");
        var maxEdge = 240;
        var sc = Math.min(1, maxEdge / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
        canvas.width = Math.max(1, Math.round((img.naturalWidth || 1) * sc));
        canvas.height = Math.max(1, Math.round((img.naturalHeight || 1) * sc));
        var ctx = canvas.getContext("2d", { alpha: false });
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        var dataUrl = canvas.toDataURL("image/jpeg", 0.78);
        canvas.width = 1;
        canvas.height = 1;
        resolve(dataUrl);
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        resolve("");
      };
      img.src = url;
    });
  }

  function ensureNupSheetThumbs(sheetUnits) {
    var pending = [];
    var seen = {};
    sheetUnits.forEach(function (u) {
      if (!u || u.kind !== "pdf") return;
      var entry = u.entry;
      if (!entry.thumbs) entry.thumbs = {};
      var key = entry.id + ":" + u.pageIndex;
      if (entry.thumbs[u.pageIndex] || entry.thumbsPending && entry.thumbsPending[u.pageIndex] || seen[key]) return;
      seen[key] = true;
      if (!entry.thumbsPending) entry.thumbsPending = {};
      entry.thumbsPending[u.pageIndex] = true;
      pending.push(u);
    });
    if (!pending.length) return;

    var chain = Promise.resolve();
    pending.forEach(function (u) {
      chain = chain.then(function () {
        var entry = u.entry;
        if (state.nup.items.indexOf(entry) === -1) return;
        var docPromise = entry.pdfDoc
          ? Promise.resolve(entry.pdfDoc)
          : openPdfJs(entry.file).then(function (doc) {
              entry.pdfDoc = doc;
              return doc;
            });
        return docPromise
          .then(function (doc) { return doc.getPage(u.pageIndex + 1); })
          .then(function (pdfPage) {
            var baseVp = pdfPage.getViewport({ scale: 1 });
            var sc = 220 / Math.max(baseVp.width, baseVp.height);
            var vp = pdfPage.getViewport({ scale: sc });
            var c = document.createElement("canvas");
            c.width = Math.max(1, Math.round(vp.width));
            c.height = Math.max(1, Math.round(vp.height));
            var ctx = c.getContext("2d", { alpha: false });
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, c.width, c.height);
            return pdfPage.render({ canvasContext: ctx, viewport: vp, background: "#ffffff" }).promise.then(function () {
              entry.thumbs[u.pageIndex] = c.toDataURL("image/jpeg", 0.78);
              pdfPage.cleanup();
              c.width = 1;
              c.height = 1;
              if (entry.thumbsPending) delete entry.thumbsPending[u.pageIndex];
              renderNupPreview();
              return nextPaint();
            });
          })
          .catch(function () {
            if (entry.thumbsPending) delete entry.thumbsPending[u.pageIndex];
          });
      });
    });
  }

  function renderNupPreview() {
    var val = nupLayoutValue();
    if (els.nCustomWrap) els.nCustomWrap.hidden = val !== "custom";

    var grid = nupCells();
    if (els.nCustomBadge && val === "custom") {
      els.nCustomBadge.textContent = fill(t("nupCustomBadge"), {
        cols: fmtNum(grid.cols),
        rows: fmtNum(grid.rows),
        total: fmtNum(grid.count)
      });
    }
    if (els.nCopies) {
      els.nCopies.disabled = state.nup.busy || nupFillSheetEnabled();
    }

    var borderEl = document.getElementById("nBorder");
    var hasBorder = borderEl ? !!borderEl.checked : true;
    els.nSheet.dataset.orient = nupOrient();
    els.nSheet.dataset.layout = String(grid.count);
    els.nSheet.dataset.border = hasBorder ? "on" : "off";
    els.nSheetCells.style.direction = nupOrder() === "rtl" ? "rtl" : "ltr";
    els.nSheetCells.style.gridTemplateColumns = "repeat(" + grid.cols + ", minmax(0, 1fr))";
    els.nSheetCells.style.gridTemplateRows = "repeat(" + grid.rows + ", minmax(0, 1fr))";
    els.nSheetCells.classList.toggle("is-dense", grid.count >= 12 && grid.count <= 36);
    els.nSheetCells.classList.toggle("is-ultra-dense", grid.count > 36);
    els.nSheetCells.innerHTML = "";

    var units = nupExpandedUnits(grid);
    var totalSlots = units.length;
    var totalSheets = totalSlots > 0 ? Math.ceil(totalSlots / grid.count) : 0;

    if (totalSheets > 0) {
      state.nup.previewSheet = clamp(state.nup.previewSheet, 0, totalSheets - 1);
    } else {
      state.nup.previewSheet = 0;
    }

    var startIdx = state.nup.previewSheet * grid.count;
    var sheetUnits = [];

    for (var i = 0; i < grid.count; i += 1) {
      var unitIdx = startIdx + i;
      var unit = totalSlots > 0 && unitIdx < totalSlots ? units[unitIdx] : null;
      var cell = document.createElement("span");

      if (unit) {
        sheetUnits.push(unit);
        var thumb = unit.kind === "image"
          ? (unit.entry.thumbs && unit.entry.thumbs[0])
          : (unit.entry.thumbs && unit.entry.thumbs[unit.pageIndex]);

        cell.className = "pt-cell is-filled" + (thumb ? " has-img" : "");
        if (thumb) {
          var img = document.createElement("img");
          img.className = "pt-cell-img";
          img.alt = "";
          img.src = thumb;
          cell.appendChild(img);
          if (grid.count <= 9) {
            var badge = document.createElement("span");
            badge.className = "pt-cell-badge";
            badge.textContent = fmtNum(unitIdx + 1);
            cell.appendChild(badge);
          }
        } else if (grid.count <= 36) {
          cell.textContent = fmtNum(unitIdx + 1);
        }
      } else {
        cell.className = "pt-cell";
        if (totalSlots === 0 && grid.count <= 36) {
          cell.textContent = fmtNum(i + 1);
        }
      }
      els.nSheetCells.appendChild(cell);
    }

    if (els.nSheetCountBadge) {
      els.nSheetCountBadge.hidden = totalSheets === 0;
      if (totalSheets > 0) {
        els.nSheetCountBadge.textContent = fill(t("nupSheetCountBadge"), {
          sheets: fmtNum(totalSheets)
        });
      }
    }

    if (els.nSheetPager) {
      els.nSheetPager.hidden = totalSheets <= 1;
      if (totalSheets > 1) {
        els.nSheetPagerLabel.textContent = fill(t("nupPagerFmt"), {
          i: fmtNum(state.nup.previewSheet + 1),
          n: fmtNum(totalSheets)
        });
        els.nPrevSheet.disabled = state.nup.previewSheet <= 0;
        els.nNextSheet.disabled = state.nup.previewSheet >= totalSheets - 1;
      }
    }

    if (totalSlots > 0) {
      els.nSheetNote.textContent = fill(t("nupSheetNote"), {
        cols: fmtNum(grid.cols),
        rows: fmtNum(grid.rows),
        cells: fmtNum(grid.count),
        items: fmtNum(totalSlots),
        sheets: fmtNum(totalSheets)
      });
      ensureNupSheetThumbs(sheetUnits);
    } else {
      els.nSheetNote.textContent = fill(t("nupNoFile"), {
        cols: fmtNum(grid.cols),
        rows: fmtNum(grid.rows),
        cells: fmtNum(grid.count)
      });
    }
  }

  function renderNupFile() {
    var items = state.nup.items;
    if (els.nListPanel) els.nListPanel.hidden = items.length === 0;
    if (els.nList) {
      els.nList.innerHTML = "";
      items.forEach(function (entry, index) {
        var li = document.createElement("li");
        li.className = "pt-merge-item";
        li.dataset.index = String(index);

        var kindCls = entry.kind === "image" ? "pt-file-kind pt-file-kind--img" : "pt-file-kind";
        var kindTxt = entry.kind === "image" ? "IMG" : "PDF";
        var metaText = entry.kind === "image"
          ? fill(t("imgMeta"), { size: formatBytes(entry.file.size) })
          : (entry.pages
              ? fill(t("pdfMeta"), { pages: fmtNum(entry.pages), size: formatBytes(entry.file.size) })
              : "…");

        li.innerHTML =
          '<span class="' + kindCls + '">' + kindTxt + "</span>" +
          '<span class="pt-merge-body">' +
          '<span class="pt-merge-name" title="' + escapeHtml(entry.file.name) + '">' + escapeHtml(entry.file.name) + "</span>" +
          '<span class="pt-merge-meta">' + metaText + "</span>" +
          "</span>" +
          '<span class="pt-merge-actions">' +
          '<button type="button" class="pt-icon-btn" data-nact="up" aria-label="' + escapeHtml(t("moveUp")) + '"' + (index === 0 ? " disabled" : "") + ">" +
          '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 15l-6-6-6 6"/></svg>' +
          "</button>" +
          '<button type="button" class="pt-icon-btn" data-nact="down" aria-label="' + escapeHtml(t("moveDown")) + '"' + (index === items.length - 1 ? " disabled" : "") + ">" +
          '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>' +
          "</button>" +
          '<button type="button" class="pt-icon-btn" data-nact="remove" aria-label="' + escapeHtml(t("removeFile")) + '">' +
          '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>' +
          "</button>" +
          "</span>";
        els.nList.appendChild(li);
      });
    }

    if (els.nItemsTotal) {
      els.nItemsTotal.textContent = items.length
        ? fill(t("nupItemsTotal"), {
            files: fmtNum(items.length),
            units: fmtNum(nupBaseUnitCount())
          })
        : "";
    }
    els.nRun.disabled = state.nup.busy || !nupReady();
    renderNupPreview();
  }

  function addNupFiles(fileList) {
    var incoming = Array.prototype.slice.call(fileList || []);
    if (!incoming.length) return;

    var added = 0;
    incoming.forEach(function (file) {
      if (state.nup.items.length >= MAX_NUP_FILES) {
        showToast(t("toastNupTooMany"), "error");
        return;
      }
      var pdf = isPdf(file);
      var img = isImageFile(file);
      if (!pdf && !img) {
        showToast(t("toastNotPdfOrImg"), "error");
        return;
      }
      if (file.size > MAX_FILE_BYTES) {
        showToast(t("toastTooBig"), "error");
        return;
      }
      added += 1;

      var entry = {
        id: state.nup.nextId++,
        kind: img ? "image" : "pdf",
        file: file,
        pages: img ? 1 : 0,
        thumbs: {},
        pdfDoc: null
      };
      state.nup.items.push(entry);

      if (img) {
        makeImageThumb(file).then(function (dataUrl) {
          if (state.nup.items.indexOf(entry) === -1) return;
          entry.thumbs[0] = dataUrl;
          renderNupPreview();
        });
      } else {
        state.nup.loadingCount += 1;
        renderNupFile();
        openPdfJs(file)
          .then(function (doc) {
            state.nup.loadingCount = Math.max(0, state.nup.loadingCount - 1);
            entry.pdfDoc = doc;
            entry.pages = doc.numPages;
            renderNupFile();
          })
          .catch(function (err) {
            state.nup.loadingCount = Math.max(0, state.nup.loadingCount - 1);
            var idx = state.nup.items.indexOf(entry);
            if (idx > -1) state.nup.items.splice(idx, 1);
            renderNupFile();
            showToast(t(errorFromPdf(err) === "encrypted" ? "toastEncrypted" : "toastReadError"), "error");
          });
      }
    });

    if (added) {
      state.nup.result = null;
      els.nResult.hidden = true;
      renderNupFile();
    }
  }

  function moveNupItem(from, to) {
    if (state.nup.busy) return;
    if (to < 0 || to >= state.nup.items.length) return;
    var entry = state.nup.items.splice(from, 1)[0];
    state.nup.items.splice(to, 0, entry);
    state.nup.result = null;
    els.nResult.hidden = true;
    renderNupFile();
  }

  /* ========================================================================
     1) الضغط
     ======================================================================== */
  function compressLevel() {
    var input = document.querySelector('input[name="cLevel"]:checked');
    return input ? input.value : "balanced";
  }

  function compressPreset() {
    var name = compressLevel();
    var preset = COMPRESS_LEVELS[name];
    if (!preset) {
      name = "balanced";
      preset = COMPRESS_LEVELS.balanced;
    }
    return { name: name, dpi: preset.dpi, quality: preset.quality };
  }

  function levelKey(name) {
    return name.charAt(0).toUpperCase() + name.slice(1);
  }

  function currentCompressSettings() {
    var preset = compressPreset();
    if (!state.compress.useCustom) {
      return { level: preset.name, dpi: preset.dpi, quality: preset.quality, custom: false };
    }
    var dpi = clamp(
      parseInt(els.cDpi.value, 10) || preset.dpi,
      COMPRESS_CUSTOM.dpiMin,
      COMPRESS_CUSTOM.dpiMax
    );
    var quality = clamp(
      parseInt(els.cQuality.value, 10) || Math.round(preset.quality * 100),
      COMPRESS_CUSTOM.qualityMin,
      COMPRESS_CUSTOM.qualityMax
    );
    return { level: preset.name, dpi: dpi, quality: quality / 100, custom: true };
  }

  function syncCompressControls() {
    if (!els.cDpi || !els.cQuality) return;
    var preset = compressPreset();
    var custom = !!state.compress.useCustom;
    var busy = !!state.compress.busy;

    if (!custom) {
      els.cDpi.value = String(preset.dpi);
      els.cQuality.value = String(Math.round(preset.quality * 100));
    }

    var dpi = clamp(
      parseInt(els.cDpi.value, 10) || preset.dpi,
      COMPRESS_CUSTOM.dpiMin,
      COMPRESS_CUSTOM.dpiMax
    );
    var quality = clamp(
      parseInt(els.cQuality.value, 10) || Math.round(preset.quality * 100),
      COMPRESS_CUSTOM.qualityMin,
      COMPRESS_CUSTOM.qualityMax
    );

    els.cDpi.disabled = busy || !custom;
    els.cQuality.disabled = busy || !custom;
    if (els.cDpiField) els.cDpiField.classList.toggle("is-disabled", !custom);
    if (els.cQualityField) els.cQualityField.classList.toggle("is-disabled", !custom);
    if (els.cDpiOut) els.cDpiOut.textContent = String(dpi);
    if (els.cQualityOut) els.cQualityOut.textContent = quality + "%";

    if (els.cLevelSpecs) {
      var specKey = custom ? "specCustom" : "spec" + levelKey(preset.name);
      els.cLevelSpecs.textContent = fill(t(specKey), {
        dpi: fmtNum(dpi),
        q: fmtNum(quality)
      });
    }
  }

  function selectCompressLevel(name) {
    var radio = document.querySelector('input[name="cLevel"][value="' + name + '"]');
    if (radio) radio.checked = true;
    state.compress.useCustom = false;
    if (els.cCustom) els.cCustom.checked = false;
    syncCompressControls();
  }

  function clearCompressResult() {
    if (!state.compress.result) return;
    state.compress.result = null;
    if (els.cResult) els.cResult.hidden = true;
  }

  function tryStrongerCompress() {
    if (state.compress.busy) return;
    if (!state.compress.file) {
      showToast(t("toastNoFile"), "error");
      return;
    }
    if (state.compress.useCustom) {
      var dpi = clamp(
        (parseInt(els.cDpi.value, 10) || 96) - 16,
        COMPRESS_CUSTOM.dpiMin,
        COMPRESS_CUSTOM.dpiMax
      );
      var quality = clamp(
        (parseInt(els.cQuality.value, 10) || 55) - 8,
        COMPRESS_CUSTOM.qualityMin,
        COMPRESS_CUSTOM.qualityMax
      );
      els.cDpi.value = String(dpi);
      els.cQuality.value = String(quality);
      syncCompressControls();
    } else {
      var index = COMPRESS_LEVEL_ORDER.indexOf(compressLevel());
      if (index < COMPRESS_LEVEL_ORDER.length - 1) {
        selectCompressLevel(COMPRESS_LEVEL_ORDER[index + 1]);
      } else {
        state.compress.useCustom = true;
        if (els.cCustom) els.cCustom.checked = true;
        els.cDpi.value = "84";
        els.cQuality.value = "42";
        syncCompressControls();
      }
    }
    clearCompressResult();
    showToast(t("toastRetryStronger"), "info");
    runCompress();
  }

  function runCompress() {
    var item = state.compress;
    if (item.busy) return;
    if (!item.file) {
      showToast(t("toastNoFile"), "error");
      return;
    }
    if (!ensureLibs()) return;

    var settings = currentCompressSettings();
    var file = item.file;
    var pagesTotal = item.pages;
    var outDoc = null;
    var source = null;
    var canvas = document.createElement("canvas");

    state.compress.result = null;
    setBusy("compress", true);
    els.cResult.hidden = true;
    showProgress("compress", true);
    setProgress("compress", 1, t("progressCompress").replace("{i}", fmtNum(1)).replace("{n}", fmtNum(pagesTotal)));

    openPdfJs(file)
      .then(function (doc) {
        source = doc;
        return window.PDFLib.PDFDocument.create();
      })
      .then(function (doc) {
        outDoc = doc;
        outDoc.setTitle("");
        outDoc.setAuthor("");
        outDoc.setSubject("");
        outDoc.setKeywords([]);
        outDoc.setProducer("");
        outDoc.setCreator("");
        var chain = Promise.resolve();

        for (var i = 1; i <= pagesTotal; i += 1) {
          (function (index) {
            chain = chain.then(function () {
              setProgress(
                "compress",
                ((index - 1) / pagesTotal) * 92,
                t("progressCompress")
                  .replace("{i}", fmtNum(index))
                  .replace("{n}", fmtNum(pagesTotal))
              );
              return source.getPage(index).then(function (page) {
                return renderPage(page, settings.dpi, canvas)
                  .then(function (info) {
                    return canvasToBlob(canvas, "image/jpeg", settings.quality)
                      .then(function (blob) {
                        return blob.arrayBuffer();
                      })
                      .then(function (buffer) {
                        return outDoc.embedJpg(new Uint8Array(buffer)).then(function (image) {
                          var outPage = outDoc.addPage([info.widthPt, info.heightPt]);
                          outPage.drawImage(image, {
                            x: 0,
                            y: 0,
                            width: info.widthPt,
                            height: info.heightPt
                          });
                          page.cleanup();
                          return nextPaint();
                        });
                      });
                  });
              });
            });
          })(i);
        }

        return chain;
      })
      .then(function () {
        setProgress("compress", 95, t("progressFinal"));
        return outDoc.save({ useObjectStreams: true });
      })
      .then(function (bytes) {
        var rasterBlob = new Blob([bytes], { type: "application/pdf" });
        /* نبني أيضًا نسخة متجهة نظيفة، ثم نختار الأصغر بين النسختين */
        return file.arrayBuffer()
          .then(function (buffer) {
            return window.PDFLib.PDFDocument.load(buffer, { ignoreEncryption: true });
          })
          .then(function (srcDoc) {
            return window.PDFLib.PDFDocument.create().then(function (cleanDoc) {
              return cleanDoc.copyPages(srcDoc, srcDoc.getPageIndices()).then(function (copied) {
                copied.forEach(function (p) { cleanDoc.addPage(p); });
                cleanDoc.setTitle("");
                cleanDoc.setAuthor("");
                cleanDoc.setSubject("");
                cleanDoc.setKeywords([]);
                cleanDoc.setProducer("");
                cleanDoc.setCreator("");
                return cleanDoc.save({ useObjectStreams: true });
              });
            });
          })
          .then(function (cleanBytes) {
            var cleanBlob = new Blob([cleanBytes], { type: "application/pdf" });
            /* نختار النسخة النظيفة فقط إن كانت أصغر من الأصل ومن نسخة التصيير معًا */
            if (cleanBlob.size < rasterBlob.size && cleanBlob.size < file.size) {
              return { blob: cleanBlob, lossless: true };
            }
            return { blob: rasterBlob, lossless: false };
          })
          .catch(function () {
            return { blob: rasterBlob, lossless: false };
          });
      })
      .then(function (chosen) {
        var blob = chosen.blob;
        var gain = Math.round((1 - blob.size / file.size) * 100);
        var result = {
          blob: blob,
          filename: baseName(file.name) + "-compressed.pdf",
          original: file.size,
          size: blob.size,
          pages: pagesTotal,
          gain: gain,
          lossless: !!chosen.lossless,
          level: settings.level,
          custom: settings.custom,
          dpi: settings.dpi,
          quality: Math.round(settings.quality * 100)
        };
        state.compress.result = result;
        setProgress("compress", 100, t("progressFinal"));
        showProgress("compress", false);
        renderCompressResult(result);
        showToast(
          result.size >= result.original ? t("toastNoGain") : t("toastDone"),
          result.size >= result.original ? "info" : "success"
        );
      })
      .catch(function (err) {
        showProgress("compress", false);
        showToast(t("toastRunError"), "error");
        if (window.console && console.error) console.error(err);
      })
      .then(function () {
        if (source && source.destroy) source.destroy();
        canvas.width = 1;
        canvas.height = 1;
        setBusy("compress", false);
      });
  }

  function renderCompressResult(result) {
    if (!els.cResult) return;
    var warn = result.size >= result.original;
    var smallGain = !warn && !result.lossless && result.gain < 8;

    els.cResult.hidden = false;
    els.cResult.classList.toggle("is-warning", warn);

    if (els.cResultTitle) {
      els.cResultTitle.textContent = warn
        ? t("resultWarnTitle")
        : smallGain
          ? t("resultSmallTitle")
          : t("resultTitle");
    }
    if (els.cResultText) {
      els.cResultText.textContent = warn ? t("resultWarnHeadText") : t("compressResultText");
    }

    els.cOrig.textContent = formatBytes(result.original);
    els.cNew.textContent = formatBytes(result.size);
    var gainText = result.gain < 0
      ? "−" + fmtNum(Math.abs(result.gain))
      : fmtNum(result.gain);
    els.cSaved.textContent = gainText + "%";

    var savedCard = els.cSaved.closest(".pt-stat");
    if (savedCard) {
      savedCard.classList.toggle("pt-stat--accent", result.gain > 0);
      savedCard.classList.toggle("pt-stat--neutral", result.gain === 0);
      savedCard.classList.toggle("pt-stat--warn", result.gain < 0);
    }

    var compareBase = Math.max(result.original, result.size) || 1;
    if (els.cCompareOrig) {
      els.cCompareOrig.style.width = Math.max(3, (result.original / compareBase) * 100) + "%";
    }
    if (els.cCompareNew) {
      els.cCompareNew.style.width = Math.max(3, (result.size / compareBase) * 100) + "%";
    }
    if (els.cCompareOrigVal) els.cCompareOrigVal.textContent = formatBytes(result.original);
    if (els.cCompareNewVal) els.cCompareNewVal.textContent = formatBytes(result.size);

    var note = result.gain > 0
      ? fill(t("compressSaved"), { percent: fmtNum(result.gain) }) + " " +
        fill(t("compressFinalNote"), {
          a: formatBytes(result.original),
          b: formatBytes(result.size),
          pages: fmtNum(result.pages)
        })
      : t("compressNoGain");

    if (!result.lossless && result.level && result.dpi) {
      note += " " + fill(t("compressSettingsNote"), {
        level: t(result.custom ? "levelShortCustom" : "levelShort" + levelKey(result.level)),
        dpi: fmtNum(result.dpi),
        q: fmtNum(result.quality)
      });
    }

    if (result.lossless) {
      note += " " + t("compressLosslessNote");
    }
    els.cResultNote.textContent = note;

    if (els.cWarn) {
      els.cWarn.hidden = !(warn || smallGain);
      if (!els.cWarn.hidden && els.cWarnText) {
        els.cWarnText.textContent = warn
          ? t("resultWarnText")
          : fill(t("smallGainText"), { percent: fmtNum(result.gain) });
      }
    }
    if (els.cDownload) els.cDownload.hidden = warn;
  }

  /* ========================================================================
     2) الدمج والتنظيم والتعديل (صفحات بيضاء + ترتيب + قص + رسم وكتابة)
     ======================================================================== */
  function runMerge() {
    var item = state.merge;
    if (item.busy) return;
    if (!mergeReady()) {
      showToast(t("toastNoFile"), "error");
      return;
    }
    if (!ensureLibs()) return;

    var pagesList = item.pages.slice();
    var sourcesCount = item.sources.length;
    var outDoc = null;
    var pdfLibCache = {};

    function loadSourcePdfLib(sourceId) {
      if (pdfLibCache[sourceId]) return Promise.resolve(pdfLibCache[sourceId]);
      var src = getMergeSource(sourceId);
      if (!src) return Promise.reject(new Error("source"));
      return src.file.arrayBuffer()
        .then(function (buffer) {
          return window.PDFLib.PDFDocument.load(buffer, { ignoreEncryption: true });
        })
        .then(function (doc) {
          pdfLibCache[sourceId] = doc;
          return doc;
        });
    }

    function overlayAnnotations(targetPage, pageItem, fullW, fullH, outW, outH) {
      if (!hasAnnotations(pageItem)) return Promise.resolve();
      var scale = 1400 / Math.max(fullW, fullH);
      var annoCanvas = buildAnnotationCanvas(pageItem, fullW * scale, fullH * scale);
      return canvasToBlob(annoCanvas, "image/png", 1)
        .then(function (blob) { return blob.arrayBuffer(); })
        .then(function (buffer) {
          annoCanvas.width = 1;
          annoCanvas.height = 1;
          return outDoc.embedPng(new Uint8Array(buffer)).then(function (pngImg) {
            targetPage.drawImage(pngImg, { x: 0, y: 0, width: outW, height: outH });
          });
        });
    }

    setBusy("merge", true);
    els.mResult.hidden = true;
    showProgress("merge", true);
    setProgress("merge", 1, t("progressNup").replace("{i}", fmtNum(1)).replace("{n}", fmtNum(pagesList.length)));

    window.PDFLib.PDFDocument.create()
      .then(function (doc) {
        outDoc = doc;
        var chain = Promise.resolve();

        pagesList.forEach(function (pageItem, index) {
          chain = chain.then(function () {
            setProgress(
              "merge",
              (index / pagesList.length) * 94,
              t("progressNup")
                .replace("{i}", fmtNum(index + 1))
                .replace("{n}", fmtNum(pagesList.length))
            );

            var crop = isCropped(pageItem.crop) ? pageItem.crop : null;
            var anno = hasAnnotations(pageItem);

            /* صفحة بيضاء */
            if (pageItem.kind === "blank") {
              var swappedB = pageItem.rotation === 90 || pageItem.rotation === 270;
              var fullBW = swappedB ? 841.89 : 595.28;
              var fullBH = swappedB ? 595.28 : 841.89;
              var outBW = crop ? fullBW * crop.w : fullBW;
              var outBH = crop ? fullBH * crop.h : fullBH;
              var blankPage = outDoc.addPage([outBW, outBH]);
              return overlayAnnotations(blankPage, pageItem, fullBW, fullBH, outBW, outBH).then(nextPaint);
            }

            /* صفحة PDF */
            return loadSourcePdfLib(pageItem.sourceId).then(function (srcDoc) {
              var srcIdx = pageItem.pageNumber - 1;
              if (!crop && !anno && !pageItem.rotation) {
                return outDoc.copyPages(srcDoc, [srcIdx]).then(function (copied) {
                  outDoc.addPage(copied[0]);
                  if (index % 4 === 3) return nextPaint();
                });
              }

              var srcPage = srcDoc.getPage(srcIdx);
              var srcRot = 0;
              try {
                srcRot = ((srcPage.getRotation().angle % 360) + 360) % 360;
              } catch (e) {
                srcRot = 0;
              }
              var totalRot = (srcRot + (pageItem.rotation || 0)) % 360;
              var box = srcPage.getSize();
              var w0 = box.width;
              var h0 = box.height;
              var swapped = totalRot === 90 || totalRot === 270;
              var visW = swapped ? h0 : w0;
              var visH = swapped ? w0 : h0;
              var c = crop || { x: 0, y: 0, w: 1, h: 1 };
              var cropLeft = c.x * visW;
              var cropBottom = (1 - c.y - c.h) * visH;
              var outW = Math.max(10, c.w * visW);
              var outH = Math.max(10, c.h * visH);

              var targetPage = outDoc.addPage([outW, outH]);
              var hasContents = true;
              try {
                if (srcPage.node && typeof srcPage.node.Contents === "function" && !srcPage.node.Contents()) {
                  hasContents = false;
                }
              } catch (e) { /* تجاهل */ }

              var drawBase = hasContents
                ? outDoc.embedPage(srcPage).then(function (embedded) {
                    drawEmbeddedPageInBox(targetPage, embedded, totalRot, -cropLeft, -cropBottom, visW, visH);
                  }).catch(function (err) {
                    var msg = String((err && err.message) || "");
                    if (!/missing\s+contents/i.test(msg)) throw err;
                  })
                : Promise.resolve();

              return drawBase
                .then(function () {
                  return overlayAnnotations(targetPage, pageItem, visW, visH, outW, outH);
                })
                .then(nextPaint);
            });
          });
        });

        return chain;
      })
      .then(function () {
        setProgress("merge", 96, t("progressFinal"));
        return outDoc.save({ useObjectStreams: true });
      })
      .then(function (bytes) {
        var blob = new Blob([bytes], { type: "application/pdf" });
        var result = {
          blob: blob,
          filename: "organized-" + pagesList.length + "-pages.pdf",
          files: sourcesCount,
          pages: pagesList.length,
          size: blob.size
        };
        state.merge.result = result;
        setProgress("merge", 100, t("progressFinal"));
        showProgress("merge", false);
        els.mResult.hidden = false;
        els.mResultText.textContent = fill(t("mergeResultText"), {
          files: fmtNum(result.files),
          pages: fmtNum(result.pages)
        });
        els.mStatFiles.textContent = fmtNum(result.files);
        els.mStatPages.textContent = fmtNum(result.pages);
        els.mStatSize.textContent = formatBytes(result.size);
        showToast(t("toastDone"), "success");
      })
      .catch(function (err) {
        showProgress("merge", false);
        showToast(t("toastRunError"), "error");
        if (window.console && console.error) console.error(err);
      })
      .then(function () {
        setBusy("merge", false);
      });
  }

  /* ========================================================================
     3) التقسيم والاستخراج
     ======================================================================== */
  function runSplit() {
    var item = state.split;
    if (item.busy) return;
    if (!item.file || !item.pages) {
      showToast(t("toastNoFile"), "error");
      return;
    }
    if (!ensureLibs()) return;

    var file = item.file;
    var maxPages = item.pages;
    var mode = splitMode();
    var selected = [];

    if (mode === "extract") {
      try {
        selected = parseRanges(els.sRanges.value, maxPages);
      } catch (err) {
        showToast(rangeErrorText(err.code, err.page), "error");
        updateSplitValidity();
        return;
      }
    } else {
      selected = [];
      for (var p = 1; p <= maxPages; p += 1) selected.push(p);
    }

    setBusy("split", true);
    els.sResult.hidden = true;
    showProgress("split", true);
    setProgress("split", 1, t(mode === "every" ? "progressSplitEvery" : "progressSplit")
      .replace("{i}", fmtNum(1))
      .replace("{n}", fmtNum(selected.length)));

    var work;

    if (mode === "extract") {
      work = file.arrayBuffer()
        .then(function (buffer) {
          return window.PDFLib.PDFDocument.load(buffer, { ignoreEncryption: true });
        })
        .then(function (source) {
          return window.PDFLib.PDFDocument.create().then(function (outDoc) {
            var indices = selected.map(function (n) { return n - 1; });
            return outDoc.copyPages(source, indices).then(function (copied) {
              copied.forEach(function (page) { outDoc.addPage(page); });
              setProgress("split", 96, t("progressFinal"));
              return outDoc.save({ useObjectStreams: true }).then(function (bytes) {
                return {
                  blob: new Blob([bytes], { type: "application/pdf" }),
                  filename: baseName(file.name) + "-extract.pdf",
                  kind: "pdf",
                  pages: selected.length
                };
              });
            });
          });
        });
    } else {
      work = file.arrayBuffer()
        .then(function (buffer) {
          return window.PDFLib.PDFDocument.load(buffer, { ignoreEncryption: true });
        })
        .then(function (source) {
          var entries = [];
          var chain = Promise.resolve();

          selected.forEach(function (pageNumber, index) {
            chain = chain.then(function () {
              setProgress(
                "split",
                (index / selected.length) * 92,
                t("progressSplitEvery")
                  .replace("{i}", fmtNum(index + 1))
                  .replace("{n}", fmtNum(selected.length))
              );
              return window.PDFLib.PDFDocument.create()
                .then(function (single) {
                  return single.copyPages(source, [pageNumber - 1]).then(function (copied) {
                    single.addPage(copied[0]);
                    return single.save({ useObjectStreams: true });
                  });
                })
                .then(function (bytes) {
                  entries.push({
                    name: baseName(file.name) + "-page-" + String(pageNumber).padStart(3, "0") + ".pdf",
                    data: bytes
                  });
                  return nextPaint();
                });
            });
          });

          return chain.then(function () {
            setProgress("split", 95, t("progressFinal"));
            if (entries.length === 1) {
              return {
                blob: new Blob([entries[0].data], { type: "application/pdf" }),
                filename: baseName(file.name) + "-page-001.pdf",
                kind: "pdf",
                pages: 1
              };
            }
            var zip = zipStore(entries, "application/zip");
            return {
              blob: zip,
              filename: baseName(file.name) + "-" + selected.length + "-pages.zip",
              kind: "zip",
              pages: selected.length
            };
          });
        });
    }

    work
      .then(function (result) {
        state.split.result = result;
        setProgress("split", 100, t("progressFinal"));
        showProgress("split", false);
        els.sResult.hidden = false;
        els.sResultText.textContent = fill(
          t(result.kind === "zip" ? "splitResultEvery" : "splitResultExtract"),
          { pages: fmtNum(result.pages) }
        );
        els.sStatKind.textContent = result.kind === "zip" ? t("kindZip") : t("kindPdf");
        els.sStatPages.textContent = fmtNum(result.pages);
        els.sStatSize.textContent = formatBytes(result.blob.size);
        els.sDownload.querySelector("span").textContent = result.kind === "zip" ? t("downloadZip") : t("downloadPdf");
        showToast(t("toastDone"), "success");
      })
      .catch(function (err) {
        showProgress("split", false);
        showToast(t("toastRunError"), "error");
        if (window.console && console.error) console.error(err);
      })
      .then(function () {
        setBusy("split", false);
      });
  }

  /* ========================================================================
     4) تخطيط N-up المرن (2، 3، 4، 6، 8، 9، 16، 25، مخصص • PDF وصور معاً)
     ======================================================================== */
  function embedImageSmart(outDoc, file) {
    var name = String(file.name || "").toLowerCase();
    var type = String(file.type || "").toLowerCase();
    var isPng = type === "image/png" || /\.png$/.test(name);
    var isJpg = type === "image/jpeg" || type === "image/jpg" || /\.jpe?g$/.test(name);

    function viaCanvas() {
      return new Promise(function (resolve, reject) {
        var url = URL.createObjectURL(file);
        var img = new Image();
        img.onload = function () {
          URL.revokeObjectURL(url);
          var canvas = document.createElement("canvas");
          var maxEdge = 2400;
          var scale = Math.min(1, maxEdge / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
          canvas.width = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
          canvas.height = Math.max(1, Math.round((img.naturalHeight || 1) * scale));
          var ctx = canvas.getContext("2d", { alpha: false });
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          canvasToBlob(canvas, "image/jpeg", 0.92)
            .then(function (blob) { return blob.arrayBuffer(); })
            .then(function (buf) {
              canvas.width = 1;
              canvas.height = 1;
              return outDoc.embedJpg(new Uint8Array(buf));
            })
            .then(resolve, reject);
        };
        img.onerror = function () {
          URL.revokeObjectURL(url);
          reject(new Error("img"));
        };
        img.src = url;
      });
    }

    if (isPng || isJpg) {
      return file.arrayBuffer()
        .then(function (buf) {
          var u8 = new Uint8Array(buf);
          return isPng ? outDoc.embedPng(u8) : outDoc.embedJpg(u8);
        })
        .catch(viaCanvas);
    }
    return viaCanvas();
  }

  function runNup() {
    var itemState = state.nup;
    if (itemState.busy) return;
    if (!nupReady()) {
      showToast(t("toastNoFile"), "error");
      return;
    }
    if (!ensureLibs()) return;

    var grid = nupCells();
    var orient = nupOrient();
    var order = nupOrder();
    var border = !!document.getElementById("nBorder").checked;
    var fillSheet = nupFillSheetEnabled();
    var copies = nupCopiesCount();

    /* بناء قائمة الوحدات الأساسية ثم تطبيق التكرار */
    var baseUnits = [];
    itemState.items.forEach(function (entry) {
      if (entry.kind === "image") {
        baseUnits.push({ kind: "image", entry: entry });
      } else {
        for (var p = 0; p < entry.pages; p += 1) {
          baseUnits.push({ kind: "pdf", entry: entry, pageIndex: p });
        }
      }
    });

    var units = [];
    if (fillSheet) {
      var targetCount = Math.ceil(baseUnits.length / grid.count) * grid.count;
      for (var k = 0; k < targetCount; k += 1) {
        units.push(baseUnits[k % baseUnits.length]);
      }
    } else {
      baseUnits.forEach(function (u) {
        for (var c = 0; c < copies; c += 1) units.push(u);
      });
    }

    if (units.length > MAX_NUP_SLOTS) {
      showToast(t("toastNupLimit"), "error");
      return;
    }

    var sheetW = orient === "landscape" ? 841.89 : 595.28;
    var sheetH = orient === "landscape" ? 595.28 : 841.89;
    var margin = grid.count <= 4 ? 16 : grid.count <= 9 ? 14 : grid.count <= 25 ? 12 : 10;
    var gap = grid.count <= 4 ? 8 : grid.count <= 9 ? 6 : grid.count <= 25 ? 4 : 2.5;
    var cellW = (sheetW - margin * 2 - gap * (grid.cols - 1)) / grid.cols;
    var cellH = (sheetH - margin * 2 - gap * (grid.rows - 1)) / grid.rows;
    var sheetCount = Math.ceil(units.length / grid.count);

    var outDoc = null;
    var pdfLibDocs = {};
    var pdfJsDocs = {};
    var embeddedPageCache = {};
    var embeddedImgCache = {};
    var rasterCanvas = document.createElement("canvas");

    function getSourcePdfDoc(entry) {
      if (pdfLibDocs[entry.id]) return Promise.resolve(pdfLibDocs[entry.id]);
      return entry.file.arrayBuffer()
        .then(function (buf) {
          return window.PDFLib.PDFDocument.load(buf, { ignoreEncryption: true });
        })
        .then(function (doc) {
          pdfLibDocs[entry.id] = doc;
          return doc;
        });
    }

    function getSourcePdfJs(entry) {
      if (pdfJsDocs[entry.id]) return Promise.resolve(pdfJsDocs[entry.id]);
      return openPdfJs(entry.file).then(function (doc) {
        pdfJsDocs[entry.id] = doc;
        return doc;
      });
    }

    function getEmbeddedPdfAsset(entry, pageIndex) {
      var key = entry.id + ":" + pageIndex;
      if (embeddedPageCache[key]) return Promise.resolve(embeddedPageCache[key]);

      return getSourcePdfDoc(entry)
        .then(function (srcDoc) {
          var srcPage = srcDoc.getPage(pageIndex);
          var hasContents = true;
          try {
            if (srcPage.node && typeof srcPage.node.Contents === "function" && !srcPage.node.Contents()) {
              hasContents = false;
            }
          } catch (e) { /* تجاهل */ }
          if (!hasContents) {
            var emptyAsset = { kind: "empty" };
            embeddedPageCache[key] = emptyAsset;
            return emptyAsset;
          }
          var rot = 0;
          try {
            rot = ((srcPage.getRotation().angle % 360) + 360) % 360;
          } catch (e) {
            rot = 0;
          }
          return outDoc.embedPage(srcPage).then(function (embedded) {
            var swapped = rot === 90 || rot === 270;
            var asset = {
              kind: "page",
              embedded: embedded,
              rot: rot,
              visW: swapped ? embedded.height : embedded.width,
              visH: swapped ? embedded.width : embedded.height
            };
            embeddedPageCache[key] = asset;
            return asset;
          });
        })
        .catch(function (err) {
          var msg = String((err && err.message) || "");
          if (/missing\s+contents/i.test(msg)) {
            var emptyAsset = { kind: "empty" };
            embeddedPageCache[key] = emptyAsset;
            return emptyAsset;
          }
          /* بديل pdf.js للصفحات غير القياسية */
          return getSourcePdfJs(entry)
            .then(function (doc) { return doc.getPage(pageIndex + 1); })
            .then(function (page) {
              return renderPage(page, 180, rasterCanvas).then(function (info) {
                return canvasToBlob(rasterCanvas, "image/jpeg", 0.9)
                  .then(function (blob) { return blob.arrayBuffer(); })
                  .then(function (buf) {
                    page.cleanup();
                    return outDoc.embedJpg(new Uint8Array(buf)).then(function (img) {
                      var asset = { kind: "image", img: img, visW: info.widthPt, visH: info.heightPt };
                      embeddedPageCache[key] = asset;
                      return asset;
                    });
                  });
              });
            });
        });
    }

    function getEmbeddedImageAsset(entry) {
      if (embeddedImgCache[entry.id]) return Promise.resolve(embeddedImgCache[entry.id]);
      return embedImageSmart(outDoc, entry.file).then(function (img) {
        var asset = { kind: "image", img: img, visW: img.width, visH: img.height };
        embeddedImgCache[entry.id] = asset;
        return asset;
      });
    }

    setBusy("nup", true);
    els.nResult.hidden = true;
    showProgress("nup", true);
    setProgress("nup", 1, t("progressNup").replace("{i}", fmtNum(1)).replace("{n}", fmtNum(units.length)));

    window.PDFLib.PDFDocument.create()
      .then(function (doc) {
        outDoc = doc;
        var chain = Promise.resolve();

        units.forEach(function (unit, idx) {
          chain = chain.then(function () {
            if (idx === 0 || idx % 3 === 0 || idx === units.length - 1) {
              setProgress(
                "nup",
                (idx / units.length) * 95,
                t("progressNup")
                  .replace("{i}", fmtNum(idx + 1))
                  .replace("{n}", fmtNum(units.length))
              );
            }

            var slot = idx % grid.count;
            var row = Math.floor(slot / grid.cols);
            var col = slot % grid.cols;
            var visualCol = order === "rtl" ? grid.cols - 1 - col : col;

            if (slot === 0) {
              outDoc.addPage([sheetW, sheetH]);
            }
            var sheet = outDoc.getPage(outDoc.getPageCount() - 1);
            var bx = margin + visualCol * (cellW + gap);
            var by = sheetH - margin - (row + 1) * cellH - row * gap;

            if (border) {
              sheet.drawRectangle({
                x: bx,
                y: by,
                width: cellW,
                height: cellH,
                borderColor: window.PDFLib.rgb(0.78, 0.82, 0.87),
                borderWidth: grid.count > 16 ? 0.45 : 0.7
              });
            }

            var assetPromise = unit.kind === "image"
              ? getEmbeddedImageAsset(unit.entry)
              : getEmbeddedPdfAsset(unit.entry, unit.pageIndex);

            return assetPromise.then(function (asset) {
              if (!asset || asset.kind === "empty") return;
              var scale = Math.min(cellW / asset.visW, cellH / asset.visH);
              var drawW = asset.visW * scale;
              var drawH = asset.visH * scale;
              var tx = bx + (cellW - drawW) / 2;
              var ty = by + (cellH - drawH) / 2;

              if (asset.kind === "page") {
                drawEmbeddedPageInBox(sheet, asset.embedded, asset.rot, tx, ty, drawW, drawH);
              } else if (asset.kind === "image") {
                sheet.drawImage(asset.img, { x: tx, y: ty, width: drawW, height: drawH });
              }
              if (idx % 10 === 9) return nextPaint();
            });
          });
        });

        return chain;
      })
      .then(function () {
        setProgress("nup", 97, t("progressFinal"));
        return outDoc.save({ useObjectStreams: true });
      })
      .then(function (bytes) {
        var blob = new Blob([bytes], { type: "application/pdf" });
        var firstName = itemState.items[0] ? baseName(itemState.items[0].file.name) : "print";
        var result = {
          blob: blob,
          filename:
            firstName + "-" + grid.label + "-" +
            (orient === "landscape" ? "landscape" : "portrait") + "-" + sheetCount + "sheets.pdf",
          pages: units.length,
          sheets: sheetCount,
          size: blob.size
        };
        state.nup.result = result;
        setProgress("nup", 100, t("progressFinal"));
        showProgress("nup", false);
        els.nResult.hidden = false;
        els.nResultText.textContent = fill(t("nupResultText"), {
          sheets: fmtNum(result.sheets),
          pages: fmtNum(result.pages)
        });
        els.nStatSheets.textContent = fmtNum(result.sheets);
        els.nStatPages.textContent = fmtNum(result.pages);
        els.nStatSize.textContent = formatBytes(result.size);
        showToast(t("toastDone"), "success");
      })
      .catch(function (err) {
        showProgress("nup", false);
        showToast(t("toastRunError"), "error");
        if (window.console && console.error) console.error(err);
      })
      .then(function () {
        Object.keys(pdfJsDocs).forEach(function (k) {
          try { if (pdfJsDocs[k] && pdfJsDocs[k].destroy) pdfJsDocs[k].destroy(); } catch (e) { /* تجاهل */ }
        });
        rasterCanvas.width = 1;
        rasterCanvas.height = 1;
        setBusy("nup", false);
      });
  }

  /* ========================================================================
     ZIP (store) لملفات الصفحات المفصولة
     ======================================================================== */
  var crcTable = (function () {
    var table = new Uint32Array(256);
    for (var n = 0; n < 256; n += 1) {
      var c = n;
      for (var k = 0; k < 8; k += 1) {
        c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      }
      table[n] = c >>> 0;
    }
    return table;
  })();

  function crc32(bytes) {
    var crc = 0xffffffff;
    for (var i = 0; i < bytes.length; i += 1) {
      crc = crcTable[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function zipStore(entries, mime) {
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

      chunks.push(local, data);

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
      type: mime || "application/zip"
    });
  }

  /* ========================================================================
     التبويبات واللغة
     ======================================================================== */
  function switchTab(name) {
    state.tab = name;
    els.tabs.forEach(function (tab) {
      var active = tab.dataset.tab === name;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
      tab.tabIndex = active ? 0 : -1;
    });
    els.panels.forEach(function (panel) {
      panel.hidden = panel.dataset.panel !== name;
    });
    if (name === "nup") renderNupPreview();
    try {
      window.dispatchEvent(new CustomEvent("pt:tabchange", { detail: { tab: name } }));
    } catch (e) { /* تجاهل */ }
  }

  function switchMergeMode(mode) {
    state.mergeMode = mode === "split" ? "split" : "merge";
    Array.prototype.forEach.call(document.querySelectorAll("[data-merge-mode]"), function (btn) {
      btn.classList.toggle("is-active", btn.dataset.mergeMode === state.mergeMode);
    });
    els.mergeSub.hidden = state.mergeMode !== "merge";
    els.splitSub.hidden = state.mergeMode !== "split";
    updateSplitValidity();
  }

  function applyTexts() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
    document.title = t("pageTitle");

    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n]"), function (node) {
      var key = node.getAttribute("data-i18n");
      var value = t(key);
      if (value != null) node.textContent = value;
    });

    Array.prototype.forEach.call(
      document.querySelectorAll("[data-i18n-placeholder]"),
      function (node) {
        var key = node.getAttribute("data-i18n-placeholder");
        var value = t(key);
        if (value != null) node.setAttribute("placeholder", value);
      }
    );

    Array.prototype.forEach.call(
      document.querySelectorAll("[data-i18n-aria]"),
      function (node) {
        var key = node.getAttribute("data-i18n-aria");
        var value = t(key);
        if (value != null) node.setAttribute("aria-label", value);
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
    if (els.year) els.year.textContent = fmtNum(2026);

    /* أزرار وروابط واتساب */
    [["compress", els.cWa], ["merge", els.mWa], ["split", els.sWa], ["nup", els.nWa]]
      .forEach(function (pair) {
        if (pair[1]) pair[1].href = waHref(pair[0]);
      });

    syncCompressControls();
    renderCompressFile();
    renderMergeList();
    renderSplitFile();
    renderNupFile();
    if (state.compress.result) renderCompressResult(state.compress.result);
    if (state.merge.result) {
      els.mResultText.textContent = fill(t("mergeResultText"), {
        files: fmtNum(state.merge.result.files),
        pages: fmtNum(state.merge.result.pages)
      });
      els.mStatFiles.textContent = fmtNum(state.merge.result.files);
      els.mStatPages.textContent = fmtNum(state.merge.result.pages);
      els.mStatSize.textContent = formatBytes(state.merge.result.size);
    }
    if (state.split.result) {
      els.sResultText.textContent = fill(
        t(state.split.result.kind === "zip" ? "splitResultEvery" : "splitResultExtract"),
        { pages: fmtNum(state.split.result.pages) }
      );
      els.sStatKind.textContent =
        state.split.result.kind === "zip" ? t("kindZip") : t("kindPdf");
      els.sStatPages.textContent = fmtNum(state.split.result.pages);
      els.sStatSize.textContent = formatBytes(state.split.result.blob.size);
      els.sDownload.querySelector("span").textContent =
        state.split.result.kind === "zip" ? t("downloadZip") : t("downloadPdf");
    }
    if (state.nup.result) {
      els.nResultText.textContent = fill(t("nupResultText"), {
        sheets: fmtNum(state.nup.result.sheets),
        pages: fmtNum(state.nup.result.pages)
      });
      els.nStatSheets.textContent = fmtNum(state.nup.result.sheets);
      els.nStatPages.textContent = fmtNum(state.nup.result.pages);
      els.nStatSize.textContent = formatBytes(state.nup.result.size);
    }
    try {
      window.dispatchEvent(new CustomEvent("pt:langchange", { detail: { lang: state.lang } }));
    } catch (e) { /* تجاهل */ }
  }

  function setLang(lang) {
    state.lang = lang === "en" ? "en" : "ar";
    try {
      window.localStorage.setItem(LANG_KEY, state.lang);
    } catch (e) { /* تخزين غير متاح */ }
    applyTexts();
  }

  /* ========================================================================
     إعادة الضبط
     ======================================================================== */
  function resetCompress() {
    if (state.compress.busy) {
      showToast(t("toastBusy"));
      return;
    }
    state.compress.file = null;
    state.compress.pages = 0;
    state.compress.result = null;
    els.cInput.value = "";
    els.cResult.hidden = true;
    showProgress("compress", false);
    setProgress("compress", 0, "");
    renderCompressFile();
  }

  function resetMerge() {
    if (state.merge.busy) {
      showToast(t("toastBusy"));
      return;
    }
    state.merge.sources.forEach(function (src) {
      if (src.pdfDoc && src.pdfDoc.destroy) {
        try { src.pdfDoc.destroy(); } catch (e) { /* تجاهل */ }
      }
    });
    state.merge.sources = [];
    state.merge.pages = [];
    state.merge.loadingCount = 0;
    state.merge.result = null;
    els.mInput.value = "";
    els.mResult.hidden = true;
    showProgress("merge", false);
    setProgress("merge", 0, "");
    renderMergeList();
  }

  function resetSplit() {
    if (state.split.busy) {
      showToast(t("toastBusy"));
      return;
    }
    state.split.file = null;
    state.split.pages = 0;
    state.split.result = null;
    els.sInput.value = "";
    els.sRanges.value = "";
    els.sResult.hidden = true;
    showProgress("split", false);
    setProgress("split", 0, "");
    renderSplitFile();
  }

  function resetNup() {
    if (state.nup.busy) {
      showToast(t("toastBusy"));
      return;
    }
    state.nup.items.forEach(function (entry) {
      if (entry.pdfDoc && entry.pdfDoc.destroy) {
        try { entry.pdfDoc.destroy(); } catch (e) { /* تجاهل */ }
      }
    });
    state.nup.items = [];
    state.nup.loadingCount = 0;
    state.nup.previewSheet = 0;
    state.nup.result = null;
    els.nInput.value = "";
    if (els.nCopies) els.nCopies.value = "1";
    if (els.nFillSheet) els.nFillSheet.checked = false;
    els.nResult.hidden = true;
    showProgress("nup", false);
    setProgress("nup", 0, "");
    renderNupFile();
  }

  /* ========================================================================
     الأحداث
     ======================================================================== */
  function bindDropzone(zone, input, onFiles) {
    if (!zone || !input) return;

    zone.addEventListener("click", function () {
      if (!input.disabled) input.click();
    });

    zone.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        if (!input.disabled) input.click();
      }
    });

    input.addEventListener("change", function () {
      onFiles(input.files);
      input.value = "";
    });

    ["dragenter", "dragover"].forEach(function (name) {
      zone.addEventListener(name, function (event) {
        event.preventDefault();
        zone.classList.add("is-dragging");
      });
    });

    ["dragleave", "dragend", "drop"].forEach(function (name) {
      zone.addEventListener(name, function (event) {
        event.preventDefault();
        zone.classList.remove("is-dragging");
      });
    });

    zone.addEventListener("drop", function (event) {
      if (event.dataTransfer && event.dataTransfer.files) {
        onFiles(event.dataTransfer.files);
      }
    });
  }

  function bindEvents() {
    els.tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        switchTab(tab.dataset.tab);
      });
    });

    var tablist = els.tabs.length ? els.tabs[0].parentNode : null;
    if (tablist) {
      tablist.addEventListener("keydown", function (event) {
        var keys = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"];
        if (keys.indexOf(event.key) === -1) return;
        var index = els.tabs.indexOf(document.activeElement);
        if (index === -1) return;
        event.preventDefault();
        var next = index;
        var isRtl = document.documentElement.dir === "rtl";
        if (event.key === "Home") next = 0;
        else if (event.key === "End") next = els.tabs.length - 1;
        else if (event.key === "ArrowUp" || (event.key === "ArrowLeft" && !isRtl) || (event.key === "ArrowRight" && isRtl)) {
          next = (index - 1 + els.tabs.length) % els.tabs.length;
        } else {
          next = (index + 1) % els.tabs.length;
        }
        var target = els.tabs[next];
        target.focus();
        switchTab(target.dataset.tab);
      });
    }

    Array.prototype.forEach.call(document.querySelectorAll("[data-merge-mode]"), function (btn) {
      btn.addEventListener("click", function () {
        switchMergeMode(btn.dataset.mergeMode);
      });
    });

    els.langToggle.addEventListener("click", function () {
      setLang(state.lang === "ar" ? "en" : "ar");
    });

    /* ضغط */
    bindDropzone(els.cDrop, els.cInput, function (files) {
      if (files && files[0]) setCompressFile(files[0]);
    });
    els.cFileRemove.addEventListener("click", function () {
      if (!state.compress.busy) setCompressFile(null);
    });
    Array.prototype.forEach.call(document.querySelectorAll('input[name="cLevel"]'), function (radio) {
      radio.addEventListener("change", function () {
        state.compress.useCustom = false;
        if (els.cCustom) els.cCustom.checked = false;
        syncCompressControls();
        clearCompressResult();
      });
    });

    if (els.cAdvToggle) {
      els.cAdvToggle.addEventListener("click", function () {
        var open = els.cAdvToggle.getAttribute("aria-expanded") === "true";
        els.cAdvToggle.setAttribute("aria-expanded", open ? "false" : "true");
        if (els.cAdvPanel) els.cAdvPanel.hidden = open;
      });
    }

    if (els.cCustom) {
      els.cCustom.addEventListener("change", function () {
        state.compress.useCustom = !!els.cCustom.checked;
        syncCompressControls();
        clearCompressResult();
      });
    }

    function onCustomCompressInput() {
      if (!state.compress.useCustom) return;
      syncCompressControls();
      clearCompressResult();
    }
    if (els.cDpi) els.cDpi.addEventListener("input", onCustomCompressInput);
    if (els.cQuality) els.cQuality.addEventListener("input", onCustomCompressInput);

    if (els.cAdvReset) {
      els.cAdvReset.addEventListener("click", function () {
        state.compress.useCustom = false;
        if (els.cCustom) els.cCustom.checked = false;
        syncCompressControls();
        clearCompressResult();
      });
    }

    els.cRun.addEventListener("click", runCompress);
    els.cReset.addEventListener("click", resetCompress);
    els.cDownload.addEventListener("click", function () {
      if (state.compress.result) {
        saveBlob(state.compress.result.blob, state.compress.result.filename);
      }
    });
    if (els.cStronger) els.cStronger.addEventListener("click", tryStrongerCompress);
    if (els.cKeepOrig) {
      els.cKeepOrig.addEventListener("click", function () {
        if (!state.compress.file) {
          showToast(t("toastNoFile"), "error");
          return;
        }
        saveBlob(state.compress.file, state.compress.file.name);
      });
    }

    /* دمج وتنظيم الصفحات */
    bindDropzone(els.mDrop, els.mInput, addMergeFiles);

    if (els.mAddBlank) {
      els.mAddBlank.addEventListener("click", function () {
        addBlankPage();
      });
    }

    if (els.mSourceBar) {
      els.mSourceBar.addEventListener("click", function (event) {
        var btn = event.target.closest("[data-remove-src]");
        if (!btn) return;
        removeMergeSource(Number(btn.dataset.removeSrc));
      });
    }

    els.mGrid.addEventListener("click", function (event) {
      if (state.merge.busy) return;
      var button = event.target.closest("[data-act]");
      if (!button) return;
      var card = button.closest(".pt-page-card");
      if (!card) return;
      var index = Number(card.dataset.index);
      var uid = Number(card.dataset.uid);
      var act = button.dataset.act;
      if (act === "prev") moveMergePage(index, index - 1);
      else if (act === "next") moveMergePage(index, index + 1);
      else if (act === "edit") openPageEditor(uid);
      else if (act === "blankAfter") addBlankPage(index);
      else if (act === "rotate") {
        var pageItem = getMergePage(uid);
        if (pageItem) {
          pageItem.rotation = (pageItem.rotation + 90) % 360;
          clearMergeResult();
          renderMergeList();
          refreshPageThumb(pageItem);
        }
      } else if (act === "remove") {
        state.merge.pages.splice(index, 1);
        pruneUnusedSources();
        clearMergeResult();
        renderMergeList();
      }
    });

    var dragIndex = -1;
    els.mGrid.addEventListener("dragstart", function (event) {
      if (state.merge.busy) {
        event.preventDefault();
        return;
      }
      var card = event.target.closest(".pt-page-card");
      if (!card) return;
      dragIndex = Number(card.dataset.index);
      card.classList.add("is-dragging");
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = "move";
        try { event.dataTransfer.setData("text/plain", String(dragIndex)); } catch (e) { /* تجاهل */ }
      }
    });

    els.mGrid.addEventListener("dragover", function (event) {
      var card = event.target.closest(".pt-page-card");
      if (!card || dragIndex < 0) return;
      event.preventDefault();
      Array.prototype.forEach.call(els.mGrid.children, function (item) {
        item.classList.remove("is-over");
      });
      card.classList.add("is-over");
    });

    els.mGrid.addEventListener("drop", function (event) {
      var card = event.target.closest(".pt-page-card");
      if (!card || dragIndex < 0) return;
      event.preventDefault();
      var to = Number(card.dataset.index);
      if (to !== dragIndex) moveMergePage(dragIndex, to);
      dragIndex = -1;
      Array.prototype.forEach.call(els.mGrid.children, function (item) {
        item.classList.remove("is-over", "is-dragging");
      });
    });

    els.mGrid.addEventListener("dragend", function () {
      dragIndex = -1;
      Array.prototype.forEach.call(els.mGrid.children, function (item) {
        item.classList.remove("is-over", "is-dragging");
      });
    });

    els.mRun.addEventListener("click", runMerge);
    els.mReset.addEventListener("click", resetMerge);
    els.mDownload.addEventListener("click", function () {
      if (state.merge.result) {
        saveBlob(state.merge.result.blob, state.merge.result.filename);
      }
    });

    /* أحداث محرر الصفحة (قص / رسم / كتابة) */
    if (els.edModal) {
      els.edClose.addEventListener("click", closePageEditor);
      els.edCancel.addEventListener("click", closePageEditor);
      els.edBackdrop.addEventListener("click", closePageEditor);
      els.edSave.addEventListener("click", savePageEditor);

      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && editor.open) closePageEditor();
      });

      Array.prototype.forEach.call(document.querySelectorAll("[data-ed-mode]"), function (btn) {
        btn.addEventListener("click", function () {
          setEditorMode(btn.dataset.edMode);
        });
      });

      els.edColors.addEventListener("click", function (event) {
        var sw = event.target.closest("[data-color]");
        if (!sw) return;
        editor.color = sw.dataset.color;
        Array.prototype.forEach.call(els.edColors.querySelectorAll("[data-color]"), function (b) {
          b.classList.toggle("is-active", b === sw);
        });
      });

      els.edSize.addEventListener("input", function () {
        editor.size = Number(els.edSize.value) || 5;
        els.edSizeVal.textContent = editor.size + "px";
      });

      els.edUndo.addEventListener("click", undoEditorAction);
      els.edClearAnno.addEventListener("click", function () {
        editor.strokes = [];
        editor.texts = [];
        editor.history = [];
        redrawEditorInk();
        renderEditorTexts();
        updateEditorUndo();
      });

      els.edCropReset.addEventListener("click", function () {
        editor.crop = { x: 0, y: 0, w: 1, h: 1 };
        updateCropBoxUi();
      });

      els.edAddText.addEventListener("click", function () {
        addEditorTextAt(0.15, 0.15);
      });

      els.edTextInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
          event.preventDefault();
          addEditorTextAt(0.15, 0.15);
        }
      });

      /* النقر المباشر لوضع النص في وضع الكتابة */
      els.edCanvasWrap.addEventListener("click", function (event) {
        if (editor.mode !== "text") return;
        if (event.target.closest(".pt-ed-text-item")) return;
        var val = (els.edTextInput.value || "").trim();
        if (!val) {
          els.edTextInput.focus();
          return;
        }
        var rect = els.edBaseCanvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        addEditorTextAt(
          (event.clientX - rect.left) / rect.width,
          (event.clientY - rect.top) / rect.height
        );
      });

      /* الرسم والشخبطة والممحاة عبر Pointer Events */
      function canvasPoint(event) {
        var rect = els.edDrawCanvas.getBoundingClientRect();
        return {
          x: clamp((event.clientX - rect.left) / Math.max(1, rect.width), 0, 1),
          y: clamp((event.clientY - rect.top) / Math.max(1, rect.height), 0, 1)
        };
      }

      els.edDrawCanvas.addEventListener("pointerdown", function (event) {
        if (editor.mode !== "pen" && editor.mode !== "highlight" && editor.mode !== "eraser") return;
        event.preventDefault();
        if (els.edDrawCanvas.setPointerCapture) {
          try { els.edDrawCanvas.setPointerCapture(event.pointerId); } catch (e) { /* تجاهل */ }
        }
        editor.drawing = true;
        var pt = canvasPoint(event);
        editor.activeStroke = {
          tool: editor.mode,
          color: editor.color,
          size: editor.size,
          points: [pt]
        };
        editor.strokes.push(editor.activeStroke);
        redrawEditorInk();
      });

      els.edDrawCanvas.addEventListener("pointermove", function (event) {
        if (!editor.drawing || !editor.activeStroke) return;
        event.preventDefault();
        editor.activeStroke.points.push(canvasPoint(event));
        redrawEditorInk();
      });

      function endStroke() {
        if (!editor.drawing) return;
        editor.drawing = false;
        editor.activeStroke = null;
        editor.history.push({ type: "stroke" });
        updateEditorUndo();
      }
      els.edDrawCanvas.addEventListener("pointerup", endStroke);
      els.edDrawCanvas.addEventListener("pointercancel", endStroke);

      /* سحب وحذف عناصر النص */
      var dragText = null;
      els.edTextLayer.addEventListener("pointerdown", function (event) {
        var delBtn = event.target.closest("[data-del-text]");
        if (delBtn) {
          var delId = Number(delBtn.dataset.delText);
          editor.texts = editor.texts.filter(function (tx) { return tx.id !== delId; });
          renderEditorTexts();
          return;
        }
        var node = event.target.closest(".pt-ed-text-item");
        if (!node) return;
        event.preventDefault();
        var id = Number(node.dataset.textId);
        var found = null;
        for (var i = 0; i < editor.texts.length; i += 1) {
          if (editor.texts[i].id === id) { found = editor.texts[i]; break; }
        }
        if (!found) return;
        var rect = els.edBaseCanvas.getBoundingClientRect();
        dragText = {
          item: found,
          node: node,
          startX: event.clientX,
          startY: event.clientY,
          origX: found.x,
          origY: found.y,
          w: Math.max(1, rect.width),
          h: Math.max(1, rect.height)
        };
        if (node.setPointerCapture) {
          try { node.setPointerCapture(event.pointerId); } catch (e) { /* تجاهل */ }
        }
      });

      els.edTextLayer.addEventListener("pointermove", function (event) {
        if (!dragText) return;
        event.preventDefault();
        dragText.item.x = clamp(dragText.origX + (event.clientX - dragText.startX) / dragText.w, 0.01, 0.92);
        dragText.item.y = clamp(dragText.origY + (event.clientY - dragText.startY) / dragText.h, 0.01, 0.94);
        dragText.node.style.left = (dragText.item.x * 100) + "%";
        dragText.node.style.top = (dragText.item.y * 100) + "%";
      });

      function endTextDrag() { dragText = null; }
      els.edTextLayer.addEventListener("pointerup", endTextDrag);
      els.edTextLayer.addEventListener("pointercancel", endTextDrag);

      /* سحب وتغيير حجم مربع القص */
      var cropDrag = null;
      els.edCropBox.addEventListener("pointerdown", function (event) {
        event.preventDefault();
        var handleEl = event.target.closest("[data-handle]");
        var rect = els.edBaseCanvas.getBoundingClientRect();
        cropDrag = {
          handle: handleEl ? handleEl.dataset.handle : "move",
          startX: event.clientX,
          startY: event.clientY,
          orig: { x: editor.crop.x, y: editor.crop.y, w: editor.crop.w, h: editor.crop.h },
          w: Math.max(1, rect.width),
          h: Math.max(1, rect.height)
        };
        if (els.edCropBox.setPointerCapture) {
          try { els.edCropBox.setPointerCapture(event.pointerId); } catch (e) { /* تجاهل */ }
        }
      });

      els.edCropBox.addEventListener("pointermove", function (event) {
        if (!cropDrag) return;
        event.preventDefault();
        var dx = (event.clientX - cropDrag.startX) / cropDrag.w;
        var dy = (event.clientY - cropDrag.startY) / cropDrag.h;
        var o = cropDrag.orig;
        var minSize = 0.1;
        var left = o.x;
        var top = o.y;
        var right = o.x + o.w;
        var bottom = o.y + o.h;
        var h = cropDrag.handle;

        if (h === "move") {
          var nx = clamp(o.x + dx, 0, 1 - o.w);
          var ny = clamp(o.y + dy, 0, 1 - o.h);
          editor.crop = { x: nx, y: ny, w: o.w, h: o.h };
        } else {
          if (h.indexOf("w") > -1) left = clamp(o.x + dx, 0, right - minSize);
          if (h.indexOf("e") > -1) right = clamp(right + dx, left + minSize, 1);
          if (h.indexOf("n") > -1) top = clamp(o.y + dy, 0, bottom - minSize);
          if (h.indexOf("s") > -1) bottom = clamp(bottom + dy, top + minSize, 1);
          editor.crop = { x: left, y: top, w: right - left, h: bottom - top };
        }
        updateCropBoxUi();
      });

      function endCropDrag() { cropDrag = null; }
      els.edCropBox.addEventListener("pointerup", endCropDrag);
      els.edCropBox.addEventListener("pointercancel", endCropDrag);
    }

    /* تقسيم */
    bindDropzone(els.sDrop, els.sInput, function (files) {
      if (files && files[0]) setSplitFile(files[0]);
    });
    els.sFileRemove.addEventListener("click", function () {
      if (!state.split.busy) setSplitFile(null);
    });
    els.sRanges.addEventListener("input", function () {
      if (state.split.result) {
        state.split.result = null;
        els.sResult.hidden = true;
      }
      updateSplitValidity();
    });
    Array.prototype.forEach.call(document.querySelectorAll('input[name="sMode"]'), function (radio) {
      radio.addEventListener("change", function () {
        state.split.result = null;
        updateSplitValidity();
        els.sResult.hidden = true;
      });
    });
    els.sRun.addEventListener("click", runSplit);
    els.sReset.addEventListener("click", resetSplit);
    els.sDownload.addEventListener("click", function () {
      if (state.split.result) {
        saveBlob(state.split.result.blob, state.split.result.filename);
      }
    });

    /* N-up المرن */
    bindDropzone(els.nDrop, els.nInput, addNupFiles);

    if (els.nList) {
      els.nList.addEventListener("click", function (event) {
        if (state.nup.busy) return;
        var btn = event.target.closest("[data-nact]");
        if (!btn) return;
        var row = btn.closest(".pt-merge-item");
        if (!row) return;
        var index = Number(row.dataset.index);
        var act = btn.dataset.nact;
        if (act === "up") moveNupItem(index, index - 1);
        else if (act === "down") moveNupItem(index, index + 1);
        else if (act === "remove") {
          var removed = state.nup.items.splice(index, 1)[0];
          if (removed && removed.pdfDoc && removed.pdfDoc.destroy) {
            try { removed.pdfDoc.destroy(); } catch (e) { /* تجاهل */ }
          }
          state.nup.previewSheet = 0;
          state.nup.result = null;
          els.nResult.hidden = true;
          renderNupFile();
        }
      });
    }

    function onNupOptionChange() {
      if (state.nup.result) {
        state.nup.result = null;
        els.nResult.hidden = true;
      }
      renderNupPreview();
    }
    if (els.nLayoutSelect) els.nLayoutSelect.addEventListener("change", onNupOptionChange);
    Array.prototype.forEach.call(
      document.querySelectorAll('input[name="nOrient"], input[name="nOrder"]'),
      function (radio) {
        radio.addEventListener("change", onNupOptionChange);
      }
    );
    if (els.nCols) els.nCols.addEventListener("input", onNupOptionChange);
    if (els.nRows) els.nRows.addEventListener("input", onNupOptionChange);
    if (els.nCopies) els.nCopies.addEventListener("input", onNupOptionChange);
    if (els.nFillSheet) els.nFillSheet.addEventListener("change", onNupOptionChange);
    if (els.nPrevSheet) {
      els.nPrevSheet.addEventListener("click", function () {
        if (state.nup.previewSheet > 0) {
          state.nup.previewSheet -= 1;
          renderNupPreview();
        }
      });
    }
    if (els.nNextSheet) {
      els.nNextSheet.addEventListener("click", function () {
        state.nup.previewSheet += 1;
        renderNupPreview();
      });
    }
    document.getElementById("nBorder").addEventListener("change", onNupOptionChange);
    els.nRun.addEventListener("click", runNup);
    els.nReset.addEventListener("click", resetNup);
    els.nDownload.addEventListener("click", function () {
      if (state.nup.result) {
        saveBlob(state.nup.result.blob, state.nup.result.filename);
      }
    });
  }

  /* ========================================================================
     التشغيل
     ======================================================================== */
  function init() {
    cacheEls();
    if (!els.tabs.length) return;

    bindEvents();
    ensureLibraries();

    var saved = "ar";
    try {
      if (window.localStorage.getItem(LANG_KEY) === "en") saved = "en";
    } catch (e) { /* تخزين غير متاح */ }
    state.lang = saved;

    var initialTab = "compress";
    var rawHash = (window.location.hash || "").replace(/^#/, "").toLowerCase();
    if (["compress", "merge", "nup", "excel"].indexOf(rawHash) !== -1) {
      initialTab = rawHash;
    }

    window.__pdfToolsBridge = {
      getLang: function () { return state.lang; },
      toast: showToast,
      switchTab: switchTab
    };

    switchTab(initialTab);
    switchMergeMode("merge");
    applyTexts();
    renderNupPreview();
    setProgress("compress", 0, "");
    setProgress("merge", 0, "");
    setProgress("split", 0, "");
    setProgress("nup", 0, "");
  }

  function ensureLibraries() {
    if (window.pdfjsLib && window.pdfjsLib.GlobalWorkerOptions) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
