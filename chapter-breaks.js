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
      ar: '"Rockwell Condensed", "Amiri", "Times New Roman", serif',
      en: '"Rockwell Condensed", "Times New Roman", serif',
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
    metal:       { kind: "metal", sizePt: 50, color: "#141414" },
    metalScript: { kind: "metal", sizePt: 50, color: "#141414" },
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
      pageTitle: "استوديو فواصل الرسالة والرسائل العلمية | Mr/ Karim Osama",
      backHome: "العودة للموقع",
      waShort: "واتساب",
      heroBadge: "13 تصميمًا حصريًا • تصدير PDF وWord",
      heroTitle1: "استوديو فواصل الرسالة",
      heroTitle2: "والرسائل العلمية",
      heroLead: "اكتب كل فاصل في خانته، اختر واحدًا من 13 تصميمًا أصليًا وخطًا للعنوان، وشاهد معاينة A4 حية تتبع الخانة التي تكتب فيها، ثم نزّل كل الفواصل بصيغة PDF أو Word — كل شيء داخل متصفحك.",
      heroPoint1: "13 تصميم فاصل مأخوذة من تصميمات Word الأصلية",
      heroPoint2: "خانة لكل فاصل: تظهر التالية تلقائيًا والمعاينة تتبع ما تكتبه",
      heroPoint3: "تصدير PDF أو Word: صفحة A4 لكل فاصل بنفس التصميم",
      heroStatsTitle: "الأداة في أرقام",
      statTemplates: "تصميم فاصل",
      statFormats: "صيغتا تصدير",
      statDpi: "DPI للتصدير",
      heroCardNote: "لا تسجيل، ولا رفع، ولا يُرسل تصميمك لأي سيرفر.",
      toolKicker: "استوديو مستقل",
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
      footerLinkChecker: "فحص ملفات Word وPDF",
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
      defaultTitle: "المقدمة"
    },

    en: {
      pageTitle: "Chapter Break Studio for Academic Theses | Mr/ Karim Osama",
      backHome: "Back to site",
      waShort: "WhatsApp",
      heroBadge: "13 original designs • PDF and Word export",
      heroTitle1: "Chapter Break Studio",
      heroTitle2: "for Academic Theses",
      heroLead: "Type each break in its own field, choose one of 13 original designs and a title font, watch a live A4 preview that follows what you type, then download all breaks as PDF or Word — all inside your browser.",
      heroPoint1: "13 break designs taken from the original Word files",
      heroPoint2: "One field per break: the next appears automatically and the preview follows it",
      heroPoint3: "PDF or Word export: an A4 page per break in the same design",
      heroStatsTitle: "Tool at a glance",
      statTemplates: "Break designs",
      statFormats: "Export formats",
      statDpi: "DPI export",
      heroCardNote: "No sign-up, no uploads, nothing is sent to any server.",
      toolKicker: "Standalone studio",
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
      footerLinkChecker: "Word & PDF file checker",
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
    var depth = size * 0.085;
    var blur = size * 0.075;

    /* ظل ناعم */
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.shadowColor = "rgba(0,0,0,0.55)";
    ctx.shadowBlur = blur;
    ctx.shadowOffsetX = depth * 0.85;
    ctx.shadowOffsetY = depth * 0.85;
    ctx.fillText(text, x, y);
    ctx.restore();

    /* بروز معدني خلف الحروف */
    ctx.save();
    ctx.fillStyle = mix(color, "#9a9a9a", 0.42);
    var steps = Math.max(3, Math.round(depth));
    for (var i = steps; i >= 1; i -= 1) {
      var o = (depth * i) / steps;
      ctx.fillText(text, x + o * 0.86, y + o * 0.86);
    }
    ctx.restore();

    /* وجه الحرف بتدرّج معدني */
    var g = ctx.createLinearGradient(0, y - size * 0.62, 0, y + size * 0.62);
    g.addColorStop(0, shade(color, 0.58));
    g.addColorStop(0.22, shade(color, 0.08));
    g.addColorStop(0.46, shade(color, -0.42));
    g.addColorStop(0.62, shade(color, 0.32));
    g.addColorStop(0.82, shade(color, -0.2));
    g.addColorStop(1, shade(color, -0.56));

    ctx.save();
    ctx.fillStyle = g;
    ctx.fillText(text, x, y);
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

  /* يحسب حجم الخط وتقسيم الأسطر الأنسب ليبقى العنوان داخل المنطقة الآمنة.
     scale معامل تكبير/تصغير يدوي يطبّقه المستخدم على حجم النص (1 = الحجم التلقائي). */
  function fitTitle(design, text, fKey, scale) {
    text = String(text || "").trim();

    var st = TITLE_STYLES[design.style] || TITLE_STYLES.metal;
    var arabic = hasArabic(text);
    var key = fontKey(fKey);
    var family = fontFamily(key, arabic);
    var maxW = design.w || TITLE_MAX_W;
    var lineFactor = arabic ? FONT_OPTIONS[key].lineAr : FONT_OPTIONS[key].lineEn;
    var manualLines = String(text || "").split(/\n+/).length;
    var maxLines = manualLines > 1 ? 4 : 3;

    var base = (st.sizePt * 150) / 72;
    var size = base;
    var lines = text ? [text] : [""];
    var widest = 0;
    var ctx = measureContext();
    var weight = state.bold ? 700 : 400;

    for (var guard = 0; guard < 90; guard += 1) {
      ctx.font = weight + " " + size + "px " + family;
      lines = wrapText(ctx, text, maxW);
      widest = 0;
      for (var i = 0; i < lines.length; i += 1) {
        widest = Math.max(widest, ctx.measureText(lines[i]).width);
      }
      var blockHeight = lines.length * size * lineFactor;
      if (
        (lines.length <= maxLines && widest <= maxW && blockHeight <= TITLE_MAX_H) ||
        size <= base * 0.46
      ) {
        break;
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
      var floorSize = Math.max(6, size * 0.5);

      for (var guard2 = 0; guard2 < 140; guard2 += 1) {
        ctx.font = weight + " " + size + "px " + family;
        lines = text ? wrapText(ctx, text, maxW) : [""];
        widest = 0;
        for (var i2 = 0; i2 < lines.length; i2 += 1) {
          widest = Math.max(widest, ctx.measureText(lines[i2]).width);
        }
        var blockH = lines.length * size * lineFactor;
        if (
          lines.length <= maxLines &&
          widest <= maxW &&
          blockH <= limitH
        ) {
          break;
        }
        if (size <= floorSize) break;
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
      lines: lines
    };
  }

  function paintTitle(ctx, design, text, fKey, scale) {
    var fit = fitTitle(design, text, fKey, scale);
    if (!fit.text) return;

    var st = fit.style;
    var lines = fit.lines;
    var size = fit.size;
    var lineH = fit.lineH;
    var cx = design.cx || TITLE_CENTER_X;
    var startY = TITLE_CENTER_Y - ((lines.length - 1) * lineH) / 2;

    ctx.font = fit.font;
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.direction = fit.arabic ? "rtl" : "ltr";
    ctx.lineJoin = "round";

    for (var j = 0; j < lines.length; j += 1) {
      var ly = startY + j * lineH;
      if (st.kind === "metal") {
        drawMetal(ctx, lines[j], cx, ly, size, st.color);
      } else {
        drawPlain(ctx, lines[j], cx, ly, st.color);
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

  function paint(canvas, design, title, hires, fKey, scale) {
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

    paintTitle(ctx, design, title, fKey || state.font, scale);
    ctx.restore();
  }

  /* ========================================================================
     9) حالة الواجهة والعناصر
     ======================================================================== */
  var MAX_TITLES = 40;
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
    paint(els.preview, design, currentTitle(), false, state.font, state.scale);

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
    paint(els.zoomCanvas, design, currentTitle(), false, state.font, state.scale);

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

    ensureArtAsync(design.n)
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
            paint(canvas, design, title, true, fKey, state.scale);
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

  function wordTitleParagraph(template, title, design, fKey, isFirst) {
    var text = cleanTitle(title);
    var lines = text ? text.split("\n") : [""];
    var runText = lines
      .map(xmlEscape)
      .join('</w:t><w:br/><w:t xml:space="preserve">');
    var paragraph = template.replace("{{TITLE}}", runText);
    var fit = fitTitle(design, text, fKey, state.scale);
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

    if (state.bold) {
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

  function buildEditableDocumentXml(xml, titles, design, fKey) {
    var bodyOpen = xml.indexOf("<w:body>");
    if (bodyOpen < 0) throw new Error("body missing");
    var bodyStart = bodyOpen + "<w:body>".length;
    var sectStart = xml.lastIndexOf("<w:sectPr");
    if (sectStart < bodyStart) throw new Error("sectPr missing");

    var template = xml.slice(bodyStart, sectStart).trim();
    if (template.indexOf("{{TITLE}}") < 0) throw new Error("title missing");

    var body = titles
      .map(function (title, index) {
        return wordTitleParagraph(template, title, design, fKey, index === 0);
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

  function buildImageWord(titles, design, fKey) {
    return ensureArtAsync(design.n).then(function () {
      if (artState[design.n] === 2) throw new Error("art missing");

      var canvas = document.createElement("canvas");
      canvas.width = EXPORT_W;
      canvas.height = EXPORT_H;
      var media = [];

      var chain = Promise.resolve();
      titles.forEach(function (title) {
        chain = chain.then(function () {
          paint(canvas, design, title, true, fKey, state.scale);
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

    document.title = dict.pageTitle;

    els.langLabel.textContent = lang === "ar" ? "English" : "العربية";
    els.langToggle.setAttribute(
      "aria-label",
      lang === "ar" ? "Switch to English" : "التبديل إلى العربية"
    );

    updateScaleUI();
    syncCollapseUI();
  }

  function updateStats() {
    els.year.textContent = fmtNum(new Date().getFullYear());
    els.statTemplates.textContent = fmtNum(DESIGNS.length);
    els.statFormats.textContent = fmtNum(2);
    els.statDpi.textContent = fmtNum(300);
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
      els.fontSelect.value = "rockwell";
      if (els.boldToggle) els.boldToggle.checked = true;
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
      drawPreview();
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
