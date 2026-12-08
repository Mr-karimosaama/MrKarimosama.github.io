/* ==========================================================================
   استوديو فواصل الفصول والرسائل العلمية
   --------------------------------------------------------------------------
   - 14 تصميمًا مأخوذة من ملفات Word الأصلية (خلفية مطبوعة + عنوان يُرسم حيًا).
   - معاينة A4 حية + تصدير PNG بدقة 300DPI + طباعة A4 + Word قابل للتعديل.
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

  var DOCX_MIME =
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

  var AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

  /* الخطوط: خطوط النظام أولًا مع بدائل جوجل المجانية */
  var FONT = {
    latinSlab:
      '"Rockwell Condensed", "Rockwell", "Roboto Slab", Georgia, "Times New Roman", serif',
    latinScript:
      '"Monotype Corsiva", "Segoe Script", "Brush Script MT", "Great Vibes", cursive',
    arabic:
      '"Microsoft Uighur", "Amiri", "Traditional Arabic", "Segoe UI", serif',
    arabicAlt:
      '"AGA Aladdin Regular", "Microsoft Uighur", "Amiri", "Traditional Arabic", serif'
  };

  /* ========================================================================
     2) أنماط العنوان لكل تصميم (مطابقة لخصائص Word الأصلية)
     ======================================================================== */
  var TITLE_STYLES = {
    metal:       { kind: "metal", family: "slab",   sizePt: 50, color: "#141414" },
    metalScript: { kind: "metal", family: "script", sizePt: 50, color: "#141414" },
    metalBlue:   { kind: "metal", family: "slab",   sizePt: 50, color: "#0070C0" },
    plainRed:    { kind: "plain", family: "script", sizePt: 44, color: "#C00000" }
  };

  /* ========================================================================
     3) التصميمات الـ14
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
    { id: "blue-flourish",    n: 13, cat: "modern",  style: "metalBlue",   name: { ar: "زخرفة زرقاء",        en: "Blue Flourish" } },
    { id: "rose-frame",       n: 14, cat: "classic", style: "plainRed",    name: { ar: "إطار زهري",          en: "Rose Frame" }, w: 680, cx: 613 }
  ];

  /* ========================================================================
     4) نصوص الواجهة (عربي / إنجليزي)
     ======================================================================== */
  var I18N = {
    ar: {
      pageTitle: "استوديو فواصل الفصول والرسائل العلمية | Mr/ Karim Osama",
      backHome: "العودة للموقع",
      waShort: "واتساب",
      heroBadge: "14 تصميمًا حصريًا • PNG وPDF وWord",
      heroTitle1: "استوديو فواصل الفصول",
      heroTitle2: "والرسائل العلمية",
      heroLead: "اكتب عنوان الفصل، اختر واحدًا من 14 تصميمًا أصليًا، وشاهد معاينة A4 حية، ثم نزّل PNG عالي الجودة أو PDF جاهزًا للطباعة أو ملف Word يحتفظ بنفس التصميم — كل شيء داخل متصفحك.",
      heroPoint1: "14 تصميم فاصل مأخوذة من تصميمات Word الأصلية",
      heroPoint2: "معاينة A4 فورية وضبط تلقائي لاتجاه العنوان",
      heroPoint3: "PNG بدقة الطباعة + PDF جاهز + Word قابل للتعديل",
      heroStatsTitle: "الأداة في أرقام",
      statTemplates: "تصميم فاصل",
      statFormats: "صيغ تصدير",
      statDpi: "DPI للتصدير",
      heroCardNote: "لا تسجيل، ولا رفع، ولا يُرسل تصميمك لأي سيرفر.",
      toolKicker: "استوديو مستقل",
      toolTitle: "صمّم فاصل فصلك في دقيقة",
      toolSubtitle: "اكتب عنوان الفصل واختر التصميم — المعاينة تتحدث فورًا.",
      titleLabel: "عنوان الفصل",
      titlePlaceholder: "المقدمة",
      sampleTitle: "الفصل الأول",
      autoHint: "ألوان التصميم واتجاهه جزء ثابت من كل قالب. اتجاه العنوان يُضبط تلقائيًا حسب لغته (عربي RTL أو إنجليزي LTR).",
      resetBtn: "إعادة الضبط",
      liveNote: "المعاينة تتحدث تلقائيًا",
      downloadPng: "تحميل PNG عالي الجودة",
      downloadPdf: "تحميل PDF",
      downloadWord: "تحميل Word",
      waRequest: "اطلب هذا التصميم عبر واتساب",
      exportNote: "PNG بدقة 300DPI (2480×3508 بكسل)، وPDF بمقاس A4 بدون هوامش، وWord بنفس تصميم القالب مع عنوان قابل للتعديل — كل شيء داخل المتصفح.",
      galleryKicker: "مكتبة القوالب",
      galleryTitle: "اختر تصميم الفاصل",
      countTemplates: "{n} تصميمًا",
      catAll: "الكل",
      catClassic: "رسمي وكلاسيك",
      catModern: "مودرن وهندسي",
      catMinimal: "بسيط جدًا",
      catSpecial: "مميز",
      previewKicker: "معاينة حية",
      previewTitle: "معاينة A4",
      editBtn: "تعديل العنوان",
      previewNote: "المعاينة مصغّرة للعرض فقط؛ الملف المصدَّر بدقة الطباعة.",
      howKicker: "كيف تعمل؟",
      howTitle: "ثلاث خطوات وتحمّل الفاصل",
      howLead: "لا تسجيل ولا رفع ملفات؛ التصميم والتصدير يتمان داخل متصفحك.",
      how1Title: "اكتب عنوان الفصل",
      how1Text: "عنوان واحد فقط — بدون عنوان رئيسي أو فرعي منفصل.",
      how2Title: "اختر تصميم الفاصل",
      how2Text: "تصفّح 14 تصميمًا؛ كل تصميم يحتفظ بلونه واتجاهه الأصلي.",
      how3Title: "نزّل PNG أو PDF أو Word",
      how3Text: "Word يفتح بنفس التصميم ويظل العنوان قابلًا للتعديل.",
      noteTitle: "قبل الطباعة أو التسليم",
      noteText: "زر PDF يفتح نافذة الطباعة بهوامش صفر — اختر «Save as PDF» وفعّل «Background graphics» واضبط الهوامش على «None». ملف Word يُنزَّل بنفس تصميم القالب ويظل العنوان نصًا قابلًا للتعديل، وصورة PNG جاهزة بدقة الطباعة. تأكد فقط من مقاس A4 داخل الرسالة النهائية.",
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
      toastPng: "تم تحميل الصورة بدقة الطباعة",
      toastPdf: "جارٍ تجهيز نسخة الطباعة...",
      toastWordPrep: "جارٍ تجهيز ملف Word...",
      toastWord: "تم تحميل ملف Word بنفس التصميم",
      toastWordFail: "تعذّر إنشاء ملف Word — جرّب متصفحًا آخر.",
      toastFail: "تعذّر إنشاء الصورة — جرّب متصفحًا آخر.",
      waHeader: "مرحبًا أستاذ كريم، أرغب في طلب تصميم فاصل فصل لرسالتي العلمية:",
      waTemplate: "التصميم",
      waTitle: "العنوان",
      waLanguage: "لغة العنوان",
      waFooter: "أرفقت لكم لقطة من المعاينة، وأحتاج التصدير النهائي المناسب للطباعة.",
      defaultTitle: "المقدمة"
    },

    en: {
      pageTitle: "Chapter Breaks Studio for Academic Theses | Mr/ Karim Osama",
      backHome: "Back to site",
      waShort: "WhatsApp",
      heroBadge: "14 original designs • PNG, PDF & Word",
      heroTitle1: "Chapter Breaks",
      heroTitle2: "for Academic Theses",
      heroLead: "Type the chapter title, choose one of 14 original designs, watch a live A4 preview, then download a high-quality PNG, a print-ready PDF, or a Word file that keeps the same design — all inside your browser.",
      heroPoint1: "14 break designs taken from the original Word files",
      heroPoint2: "Instant A4 preview with automatic title direction",
      heroPoint3: "Print-grade PNG + ready PDF + editable Word file",
      heroStatsTitle: "Tool at a glance",
      statTemplates: "Break designs",
      statFormats: "Export formats",
      statDpi: "DPI export",
      heroCardNote: "No sign-up, no uploads, nothing is sent to any server.",
      toolKicker: "Standalone studio",
      toolTitle: "Design your chapter break in a minute",
      toolSubtitle: "Type the chapter title, then pick a design — the preview updates instantly.",
      titleLabel: "Chapter title",
      titlePlaceholder: "Introduction",
      sampleTitle: "Chapter One",
      autoHint: "Each design has fixed colours and direction. The title direction is detected automatically from its language (Arabic RTL or English LTR).",
      resetBtn: "Restore defaults",
      liveNote: "Preview updates automatically",
      downloadPng: "Download high-quality PNG",
      downloadPdf: "Download PDF",
      downloadWord: "Download Word",
      waRequest: "Request this design on WhatsApp",
      exportNote: "PNG exports at 300DPI (2480×3508 px), PDF is borderless A4, and Word keeps the exact template design with an editable title — all inside your browser.",
      galleryKicker: "Template library",
      galleryTitle: "Choose the break design",
      countTemplates: "{n} designs",
      catAll: "All",
      catClassic: "Classic academic",
      catModern: "Modern geometric",
      catMinimal: "Minimalist",
      catSpecial: "Signature",
      previewKicker: "Live preview",
      previewTitle: "A4 preview",
      editBtn: "Edit title",
      previewNote: "The on-screen preview is scaled down; the exported file is print resolution.",
      howKicker: "How it works",
      howTitle: "Three steps to your chapter break",
      howLead: "No sign-up and no file uploads; design and export happen in your browser.",
      how1Title: "Type the chapter title",
      how1Text: "One title only — no separate main title or subtitle.",
      how2Title: "Pick the break design",
      how2Text: "Browse 14 designs; each keeps its original colour and direction.",
      how3Title: "Download PNG, PDF or Word",
      how3Text: "Word opens with the same design and keeps the title editable.",
      noteTitle: "Before printing or submission",
      noteText: "The PDF button opens a zero-margin print dialog — choose “Save as PDF”, enable “Background graphics”, and set margins to “None”. The Word file downloads with the exact template design and an editable title, and the PNG is print resolution. Just confirm A4 paper size inside the final thesis file.",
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
      toastPng: "Image downloaded at print resolution",
      toastPdf: "Preparing the print sheet...",
      toastWordPrep: "Preparing the Word file...",
      toastWord: "Word file downloaded with the same design",
      toastWordFail: "Could not create the Word file — try another browser.",
      toastFail: "Could not create the image — try another browser.",
      waHeader: "Hello Mr. Karim, I would like to request a chapter-break design for my thesis:",
      waTemplate: "Design",
      waTitle: "Title",
      waLanguage: "Title language",
      waFooter: "I have attached a preview screenshot; I need the final export ready for printing.",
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

  var AR_ORDINALS = {
    "الأول": "1", "الاول": "1", "أول": "1",
    "الثاني": "2", "الثانى": "2", "ثان": "2",
    "الثالث": "3", "ثالث": "3",
    "الرابع": "4", "رابع": "4",
    "الخامس": "5", "خامس": "5",
    "السادس": "6", "سادس": "6",
    "السابع": "7", "سابع": "7",
    "الثامن": "8", "ثامن": "8",
    "التاسع": "9", "تاسع": "9",
    "العاشر": "10", "عاشر": "10",
    "one": "1", "two": "2", "three": "3", "four": "4", "five": "5",
    "six": "6", "seven": "7", "eight": "8", "nine": "9", "ten": "10"
  };

  function chapterNum(text) {
    var raw = String(text || "").trim();
    var digits = raw.match(/[0-9٠-٩]+/);
    if (digits) return digits[0];
    var lower = raw.toLowerCase();
    for (var key in AR_ORDINALS) {
      if (!Object.prototype.hasOwnProperty.call(AR_ORDINALS, key)) continue;
      if (lower.indexOf(key.toLowerCase()) !== -1) return AR_ORDINALS[key];
    }
    return "";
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
    var words = splitWords(text);
    if (words.length < 2) return [words.join(" ")];

    var lines = greedyWrap(ctx, words, maxW);
    if (lines.length > 1 && lines.length <= 3) {
      var balanced = balancedWrap(ctx, words, lines.length, maxW);
      if (balanced) return balanced;
    }
    return lines;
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

  /* يحسب حجم الخط وتقسيم الأسطر الأنسب ليبقى العنوان داخل المنطقة الآمنة */
  function fitTitle(design, text) {
    text = String(text || "").trim();

    var st = TITLE_STYLES[design.style] || TITLE_STYLES.metal;
    var arabic = hasArabic(text);
    var family = arabic
      ? (design.n === 14 ? FONT.arabicAlt : FONT.arabic)
      : (st.family === "script" ? FONT.latinScript : FONT.latinSlab);
    var maxW = design.w || TITLE_MAX_W;
    var lineFactor = arabic ? 1.34 : st.family === "script" ? 1.14 : 1.2;

    var base = (st.sizePt * 150) / 72;
    var size = base;
    var lines = text ? [text] : [""];
    var widest = 0;
    var ctx = measureContext();

    for (var guard = 0; guard < 90; guard += 1) {
      ctx.font = "700 " + size + "px " + family;
      lines = wrapText(ctx, text, maxW);
      widest = 0;
      for (var i = 0; i < lines.length; i += 1) {
        widest = Math.max(widest, ctx.measureText(lines[i]).width);
      }
      var blockHeight = lines.length * size * lineFactor;
      if (
        (lines.length <= 3 && widest <= maxW && blockHeight <= TITLE_MAX_H) ||
        size <= base * 0.46
      ) {
        break;
      }
      size -= 1.5;
    }

    return {
      text: text,
      style: st,
      arabic: arabic,
      family: family,
      font: "700 " + size + "px " + family,
      size: size,
      lineH: size * lineFactor,
      lines: lines
    };
  }

  function paintTitle(ctx, design, text) {
    var fit = fitTitle(design, text);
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

  function paint(canvas, design, title, hires) {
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

    paintTitle(ctx, design, title);
    ctx.restore();
  }

  /* ========================================================================
     9) حالة الواجهة والعناصر
     ======================================================================== */
  var state = {
    lang: "ar",
    tpl: DESIGNS[0].id,
    filter: "all",
    title: ""
  };

  var els = {};
  var toastTimer = 0;
  var rafId = 0;

  function t(key) {
    var dict = I18N[state.lang] || I18N.ar;
    return dict[key] != null ? dict[key] : (I18N.ar[key] || key);
  }

  function cacheEls() {
    els.langToggle = document.getElementById("langToggle");
    els.langLabel = document.getElementById("langToggleLabel");
    els.title = document.getElementById("chapterTitle");
    els.resetBtn = document.getElementById("resetBtn");
    els.pngBtn = document.getElementById("pngBtn");
    els.printBtn = document.getElementById("printBtn");
    els.wordBtn = document.getElementById("wordBtn");
    els.wa = document.getElementById("waCta");
    els.filters = document.getElementById("filterGroup");
    els.grid = document.getElementById("templateGrid");
    els.count = document.getElementById("galleryCount");
    els.preview = document.getElementById("previewCanvas");
    els.previewTemplate = document.getElementById("previewTemplate");
    els.previewMeta = document.getElementById("previewMeta");
    els.editBtn = document.getElementById("previewTopBtn");
    els.form = document.getElementById("customizer");
    els.toast = document.getElementById("toast");
    els.printArea = document.getElementById("printArea");
    els.printImage = document.getElementById("printImage");
    els.year = document.getElementById("cbYear");
    els.statTemplates = document.getElementById("statTemplates");
    els.statFormats = document.getElementById("statFormats");
    els.statDpi = document.getElementById("statDpi");
  }

  function captureInputs() {
    state.title = els.title.value.trim();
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
    paint(els.preview, design, state.title, false);

    els.previewTemplate.textContent = design.name[state.lang] || design.name.ar;
    els.previewMeta.textContent = t("cat" + cap(design.cat));
  }

  function schedulePreview() {
    if (rafId) return;
    rafId = window.requestAnimationFrame(function () {
      rafId = 0;
      drawPreview();
      updateWa();
    });
  }

  /* ========================================================================
     10) معرض التصميمات
     ======================================================================== */
  var THUMB_W = 300;
  var THUMB_H = 424;

  /* يرسم عنوانًا تجريبيًا فوق الصورة المصغّرة ليوضّح موضع العنوان */
  function drawThumbTitle(canvas, design) {
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    var k = canvas.width / PREVIEW_W;
    ctx.save();
    ctx.scale(k, k);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    paintTitle(ctx, design, t("sampleTitle"));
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
        drawThumbTitle(overlay, design);
      });
      img.src = thumbSrc(design.n);
      if (img.complete && img.naturalWidth) {
        drawThumbTitle(overlay, design);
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
     11) التصدير والطباعة
     ======================================================================== */
  function renderExportCanvas() {
    var canvas = document.createElement("canvas");
    canvas.width = EXPORT_W;
    canvas.height = EXPORT_H;
    paint(canvas, getDesign(state.tpl), state.title, true);
    return canvas;
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      els.toast.classList.remove("is-visible");
    }, 2800);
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

  function canvasBlob(canvas, type) {
    return new Promise(function (resolve, reject) {
      if (!canvas.toBlob) {
        reject(new Error("toBlob unavailable"));
        return;
      }
      canvas.toBlob(function (blob) {
        if (blob) resolve(blob);
        else reject(new Error("empty blob"));
      }, type);
    });
  }

  function downloadPng() {
    var design = getDesign(state.tpl);
    ensureArt(design.n, function () {
      canvasBlob(renderExportCanvas(), "image/png")
        .then(function (blob) {
          saveBlob(blob, fileBase() + ".png");
          showToast(t("toastPng"));
        })
        .catch(function () {
          showToast(t("toastFail"));
        });
    });
  }

  function printSheet() {
    var design = getDesign(state.tpl);
    ensureArt(design.n, function () {
      var dataUrl;
      try {
        dataUrl = renderExportCanvas().toDataURL("image/png");
      } catch (error) {
        showToast(t("toastFail"));
        return;
      }

      els.printArea.setAttribute("aria-hidden", "false");
      showToast(t("toastPdf"));

      var triggerPrint = function () {
        window.setTimeout(function () {
          window.print();
          window.setTimeout(function () {
            els.printArea.setAttribute("aria-hidden", "true");
          }, 400);
        }, 80);
      };

      if (els.printImage.getAttribute("src") === dataUrl && els.printImage.complete) {
        triggerPrint();
        return;
      }

      els.printImage.onload = triggerPrint;
      els.printImage.src = dataUrl;
    });
  }

  /* ========================================================================
     12) تصدير Word
     ------------------------------------------------------------------------
     الأساس: نسخة من ملف التصميم الأصلي مع استبدال {{TITLE}} بالعنوان.
     احتياطي: صورة A4 كاملة داخل ملف Word لو تعذّر تحميل JSZip/الملف.
     ======================================================================== */
  function fileBase() {
    var num = chapterNum(state.title);
    return "chapter-break-" + (num ? "ch" + num + "-" : "") + state.tpl;
  }

  function xmlEscape(text) {
    return String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  var CRC_TABLE = null;

  function crc32(bytes) {
    if (!CRC_TABLE) {
      CRC_TABLE = [];
      for (var n = 0; n < 256; n += 1) {
        var c = n;
        for (var k = 0; k < 8; k += 1) {
          c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        }
        CRC_TABLE[n] = c >>> 0;
      }
    }
    var crc = 0xffffffff;
    for (var i = 0; i < bytes.length; i += 1) {
      crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function utf8Bytes(text) {
    return new TextEncoder().encode(text);
  }

  function base64ToBytes(dataUrl) {
    var comma = dataUrl.indexOf(",");
    var binary = window.atob(comma >= 0 ? dataUrl.slice(comma + 1) : dataUrl);
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }

  /* ZIP بدون ضغط (Store) — للنسخة الاحتياطية فقط */
  function zipStore(entries) {
    var chunks = [];
    var central = [];
    var offset = 0;

    entries.forEach(function (entry) {
      var name = utf8Bytes(entry.name);
      var data = entry.data;
      var crc = crc32(data);

      var local = new Uint8Array(30 + name.length);
      var lv = new DataView(local.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true);
      lv.setUint16(8, 0, true);
      lv.setUint16(10, 0, true);
      lv.setUint16(12, 0x21, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, data.length, true);
      lv.setUint32(22, data.length, true);
      lv.setUint16(26, name.length, true);
      lv.setUint16(28, 0, true);
      local.set(name, 30);
      chunks.push(local, data);

      var cen = new Uint8Array(46 + name.length);
      var cv = new DataView(cen.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0x21, true);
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
      cen.set(name, 46);
      central.push(cen);

      offset += local.length + data.length;
    });

    var centralSize = central.reduce(function (sum, part) {
      return sum + part.length;
    }, 0);

    var eocd = new Uint8Array(22);
    var ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    return new Blob(chunks.concat(central, [eocd]), { type: DOCX_MIME });
  }

  function buildDocxBlob(dataUrl, title) {
    var documentXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"' +
      ' xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"' +
      ' xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"' +
      ' xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"' +
      ' xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">' +
      "<w:body>" +
      '<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/>' +
      '<w:jc w:val="center"/><w:rPr><w:sz w:val="2"/><w:szCs w:val="2"/></w:rPr></w:pPr>' +
      '<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0">' +
      '<wp:extent cx="7560000" cy="10692000"/>' +
      '<wp:docPr id="1" name="Chapter Break" descr="' + xmlEscape(title) + '"/>' +
      '<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">' +
      '<pic:pic><pic:nvPicPr><pic:cNvPr id="1" name="chapter-break.png"/><pic:cNvPicPr/></pic:nvPicPr>' +
      '<pic:blipFill><a:blip r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>' +
      '<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="7560000" cy="10692000"/></a:xfrm>' +
      '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic>' +
      "</a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>" +
      '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/>' +
      '<w:pgMar w:top="0" w:right="0" w:bottom="0" w:left="0" w:header="0" w:footer="0" w:gutter="0"/>' +
      "</w:sectPr></w:body></w:document>";

    var contentTypes =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      '<Default Extension="png" ContentType="image/png"/>' +
      '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
      '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' +
      "</Types>";

    var rootRels =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
      '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>' +
      "</Relationships>";

    var documentRels =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/image1.png"/>' +
      "</Relationships>";

    var coreXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties"' +
      ' xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/"' +
      ' xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">' +
      "<dc:title>" + xmlEscape(title) + "</dc:title>" +
      "<dc:creator>Mr/ Karim Osama</dc:creator>" +
      "<cp:lastModifiedBy>Mr/ Karim Osama</cp:lastModifiedBy>" +
      "</cp:coreProperties>";

    return zipStore([
      { name: "[Content_Types].xml", data: utf8Bytes(contentTypes) },
      { name: "_rels/.rels", data: utf8Bytes(rootRels) },
      { name: "docProps/core.xml", data: utf8Bytes(coreXml) },
      { name: "word/document.xml", data: utf8Bytes(documentXml) },
      { name: "word/_rels/document.xml.rels", data: utf8Bytes(documentRels) },
      { name: "word/media/image1.png", data: base64ToBytes(dataUrl) }
    ]);
  }

  /* يضبط فقرة العنوان فقط: اتجاه RTL للعربية، وحجمًا مناسبًا لطول العنوان */
  function shapeTitleParagraph(xml, title, design) {
    var arabic = hasArabic(title);
    var fit = fitTitle(design, title);
    var halfPts = Math.max(12, Math.round(fit.size * 0.96)); /* px@150 → half-points */

    return xml.replace(
      /<w:p\b[^>]*>(?:(?!<\/w:p>)[\s\S])*?\{\{TITLE\}\}(?:(?!<\/w:p>)[\s\S])*?<\/w:p>/,
      function (par) {
        var out = par;

        if (arabic) {
          if (!/<w:bidi\b/.test(out)) {
            if (/<w:spacing\b/.test(out)) out = out.replace(/<w:spacing\b/, "<w:bidi/><w:spacing");
            else if (/<w:jc\b/.test(out)) out = out.replace(/<w:jc\b/, "<w:bidi/><w:jc");
            else if (/<w:rPr\b/.test(out)) out = out.replace(/<w:rPr\b/, "<w:bidi/><w:rPr");
            else out = out.replace(/<\/w:pPr>/, "<w:bidi/></w:pPr>");
          }
          out = out.replace(/<w:rPr>([\s\S]*?)<\/w:rPr>/g, function (all, inner) {
            if (/<w:rtl\b/.test(inner)) return all;
            var at = inner.search(/<w14:|<w:cs\b|<w:lang\b/);
            if (at < 0) return "<w:rPr>" + inner + "<w:rtl/></w:rPr>";
            return "<w:rPr>" + inner.slice(0, at) + "<w:rtl/>" + inner.slice(at) + "</w:rPr>";
          });
        } else {
          out = out.replace(/<w:bidi\/>/g, "").replace(/<w:rtl\/>/g, "");
        }

        /* حجم الخط المحسوب ليبقى العنوان داخل تصميم الفاصل */
        out = out
          .replace(/<w:sz\b[^>]*\/>/g, '<w:sz w:val="' + halfPts + '"/>')
          .replace(/<w:szCs\b[^>]*\/>/g, '<w:szCs w:val="' + halfPts + '"/>');

        return out;
      }
    );
  }

  function buildWordFromTemplate(design, title) {
    return fetch("break-templates/break-" + design.n + ".docx", { cache: "force-cache" })
      .then(function (response) {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.arrayBuffer();
      })
      .then(function (buffer) {
        return window.JSZip.loadAsync(buffer);
      })
      .then(function (zip) {
        var file = zip.file("word/document.xml");
        if (!file) throw new Error("document.xml missing");
        return file.async("string").then(function (xml) {
          xml = shapeTitleParagraph(xml, title, design);
          xml = xml.replace(/\{\{TITLE\}\}/g, xmlEscape(title));
          zip.file("word/document.xml", xml);
          return zip.generateAsync({
            type: "blob",
            mimeType: DOCX_MIME,
            compression: "DEFLATE",
            compressionOptions: { level: 6 }
          });
        });
      });
  }

  function fallbackImageWord() {
    ensureArt(getDesign(state.tpl).n, function () {
      try {
        var dataUrl = renderExportCanvas().toDataURL("image/png");
        saveBlob(buildDocxBlob(dataUrl, state.title || t("defaultTitle")), fileBase() + ".docx");
        showToast(t("toastWord"));
      } catch (error) {
        showToast(t("toastWordFail"));
      }
    });
  }

  function downloadWord() {
    var design = getDesign(state.tpl);
    var title = state.title || t("defaultTitle");

    if (!window.JSZip) {
      fallbackImageWord();
      return;
    }

    showToast(t("toastWordPrep"));
    buildWordFromTemplate(design, title)
      .then(function (blob) {
        saveBlob(blob, fileBase() + ".docx");
        showToast(t("toastWord"));
      })
      .catch(function (error) {
        if (window.console && console.warn) console.warn("Word export fallback:", error);
        fallbackImageWord();
      });
  }

  /* ========================================================================
     13) رسالة واتساب
     ======================================================================== */
  function updateWa() {
    var design = getDesign(state.tpl);
    var lines = [
      t("waHeader"),
      "",
      "• " + t("waTemplate") + ": " + (design.name[state.lang] || design.name.ar)
    ];
    if (state.title) lines.push("• " + t("waTitle") + ": " + state.title);
    lines.push("• " + t("waLanguage") + ": " + (hasArabic(state.title || t("defaultTitle")) ? "العربية RTL" : "English LTR"));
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
  }

  function setLang(lang) {
    if (lang !== "ar" && lang !== "en") return;

    var prevDefaults = I18N[state.lang] || I18N.ar;
    if (els.title.value.trim() === prevDefaults.defaultTitle) {
      els.title.value = I18N[lang].defaultTitle;
    }

    state.lang = lang;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

    applyTexts(lang);
    captureInputs();
    els.year.textContent = fmtNum(new Date().getFullYear());
    els.statTemplates.textContent = fmtNum(DESIGNS.length);
    els.statFormats.textContent = fmtNum(3);
    els.statDpi.textContent = fmtNum(300);
    buildGallery();
    drawPreview();
    updateWa();

    try { window.localStorage.setItem(LANG_KEY, lang); } catch (e) { /* وضع خاص */ }
  }

  /* ========================================================================
     15) الأحداث
     ======================================================================== */
  function bindEvents() {
    els.title.addEventListener("input", function () {
      captureInputs();
      updateWa();
      schedulePreview();
    });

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
      els.title.value = t("defaultTitle");
      state.tpl = DESIGNS[0].id;
      state.filter = "all";
      Array.prototype.forEach.call(els.filters.querySelectorAll(".cb-filter"), function (item) {
        var active = item.getAttribute("data-cat") === "all";
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      captureInputs();
      buildGallery();
      drawPreview();
      updateWa();
      els.title.focus();
    });

    els.pngBtn.addEventListener("click", downloadPng);
    els.printBtn.addEventListener("click", printSheet);
    els.wordBtn.addEventListener("click", downloadWord);

    els.editBtn.addEventListener("click", function () {
      if (els.form && els.form.scrollIntoView) {
        els.form.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      window.setTimeout(function () { els.title.focus(); }, 320);
    });
  }

  /* ========================================================================
     16) التشغيل
     ======================================================================== */
  function init() {
    cacheEls();
    if (!els.grid || !els.preview) return;

    state.title = els.title.value.trim();

    els.year.textContent = fmtNum(new Date().getFullYear());
    els.statTemplates.textContent = fmtNum(DESIGNS.length);
    els.statFormats.textContent = fmtNum(3);
    els.statDpi.textContent = fmtNum(300);

    bindEvents();

    var saved = "ar";
    try {
      if (window.localStorage.getItem(LANG_KEY) === "en") saved = "en";
    } catch (e) { /* تخزين غير متاح */ }

    state.lang = saved;
    document.documentElement.lang = saved;
    document.documentElement.dir = saved === "ar" ? "rtl" : "ltr";

    if (saved === "en") {
      els.title.value = I18N.en.defaultTitle;
      state.title = els.title.value.trim();
    }

    applyTexts(saved);
    buildGallery();
    drawPreview();
    updateWa();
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
          if (design && canvas) drawThumbTitle(canvas, design);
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
