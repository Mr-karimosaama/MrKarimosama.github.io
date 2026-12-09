/* ==========================================================================
   استوديو فواصل الفصول والرسائل العلمية
   --------------------------------------------------------------------------
   - 14 تصميمًا مأخوذة من ملفات Word الأصلية (خلفية مطبوعة + عنوان يُرسم حيًا).
   - إدخال دفعة واحدة: كل فقرة = فاصل، والسطر الفارغ يفصل بين الفواصل.
   - معاينة A4 حية + ملف PDF واحد (صفحة لكل فاصل) بدقة 300DPI.
   - خط العناوين: Rockwell Condensed (مع بديل عربي Amiri عند غياب الحروف اللاتينية).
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

  /* خط واحد للعناوين: Rockwell Condensed. لا تُضاف بدائل لاتينية أخرى،
     أما الحروف العربية فتستخدم Amiri تلقائيًا لأن Rockwell لا يدعمها. */
  var ROCKWELL = '"Rockwell Condensed", serif';
  var ROCKWELL_AR = '"Rockwell Condensed", "Amiri", "Traditional Arabic", serif';
  var FONT = {
    latinSlab: ROCKWELL,
    latinScript: ROCKWELL,
    arabic: ROCKWELL_AR,
    arabicAlt: ROCKWELL_AR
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
      pageTitle: "استوديو فواصل الرسالة والرسائل العلمية | Mr/ Karim Osama",
      backHome: "العودة للموقع",
      waShort: "واتساب",
      heroBadge: "14 تصميمًا حصريًا • ملف PDF واحد لكل الفواصل",
      heroTitle1: "استوديو فواصل الرسالة",
      heroTitle2: "والرسائل العلمية",
      heroLead: "اكتب عناوين فصولك كلها مرة واحدة، اختر واحدًا من 14 تصميمًا أصليًا، وشاهد معاينة A4 حية، ثم نزّل ملف PDF واحدًا بمقاس الطباعة — كل شيء داخل متصفحك.",
      heroPoint1: "14 تصميم فاصل مأخوذة من تصميمات Word الأصلية",
      heroPoint2: "اكتب كل العناوين دفعة واحدة مع معاينة A4 فورية",
      heroPoint3: "ملف PDF واحد: صفحة لكل فاصل بنفس التصميم",
      heroStatsTitle: "الأداة في أرقام",
      statTemplates: "تصميم فاصل",
      statFormats: "صيغة تصدير",
      statDpi: "DPI للتصدير",
      heroCardNote: "لا تسجيل، ولا رفع، ولا يُرسل تصميمك لأي سيرفر.",
      toolKicker: "استوديو مستقل",
      toolTitle: "اكتب كل فواصلك مرة واحدة",
      toolSubtitle: "اكتب عناوين الفصول، افصل بينها بسطر فارغ، واختر التصميم — ثم نزّل ملف PDF واحدًا.",
      titleLabel: "عناوين الفواصل",
      titlePlaceholder: "المقدمة\n\nالفصل الأول: الإطار النظري\n\nالفصل الثاني:\nمنهجية البحث",
      sampleTitle: "الفصل الأول",
      autoHint: "اكتب كل فاصل في فقرة، وافصل بين الفواصل بسطر فارغ. زر Enter ينزل سطرًا جديدًا داخل نفس العنوان، والعنوان الطويل يلتف تلقائيًا داخل مساحة التصميم.",
      titlesCountOne: "فاصل واحد",
      titlesCountMany: "{n} فواصل",
      pageOf: "صفحة {i} من {n}",
      noTitles: "لا توجد عناوين بعد",
      resetBtn: "إعادة الضبط",
      liveNote: "المعاينة تتحدث تلقائيًا",
      downloadPdf: "تحميل PDF لكل الفواصل",
      waRequest: "اطلب هذا التصميم عبر واتساب",
      exportNote: "ملف PDF واحد بمقاس A4 (210×297 مم) ودقة 300DPI — صفحة لكل فاصل، بنفس التصميم، يُنزَّل مباشرة دون نافذة طباعة.",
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
      previewNote: "المعاينة تعرض صفحة واحدة في كل مرة؛ ملف PDF يشمل كل الصفحات بدقة الطباعة.",
      howKicker: "كيف تعمل؟",
      howTitle: "ثلاث خطوات وملف PDF واحد",
      howLead: "لا تسجيل ولا رفع ملفات؛ التصميم والتصدير يتمان داخل متصفحك.",
      how1Title: "اكتب كل العناوين مرة واحدة",
      how1Text: "فاصل لكل فقرة، وسطر فارغ بين الفواصل. Enter ينزل سطرًا داخل نفس العنوان.",
      how2Title: "اختر تصميم الفاصل",
      how2Text: "تصفّح 14 تصميمًا؛ كل تصميم يحتفظ بلونه واتجاهه الأصلي ويُطبَّق على كل الصفحات.",
      how3Title: "نزّل ملف PDF واحدًا",
      how3Text: "صفحة A4 لكل عنوان، بنفس التصميم، تُنزَّل مباشرة دون نافذة طباعة.",
      noteTitle: "قبل التسليم",
      noteText: "ملف PDF يُنشأ داخل متصفحك بمقاس A4 ودقة 300DPI، صفحة لكل فاصل. راجع عدد الصفحات في المعاينة وتأكد من ترتيب العناوين قبل التنزيل؛ الملف النهائي جاهز للطباعة أو الإدراج في الرسالة.",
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
      toastEmpty: "اكتب عنوان فاصل واحد على الأقل",
      toastPdfFail: "تعذّر إنشاء ملف PDF — جرّب متصفحًا آخر.",
      toastLibFail: "تعذّر تحميل مولّد PDF — تحقق من اتصال الإنترنت.",
      waHeader: "مرحبًا أستاذ كريم، أرغب في طلب تصميم فاصل فصل لرسالتي العلمية:",
      waTemplate: "التصميم",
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
      heroBadge: "14 original designs • one PDF for all breaks",
      heroTitle1: "Chapter Break Studio",
      heroTitle2: "for Academic Theses",
      heroLead: "Type all your chapter titles at once, choose one of 14 original designs, watch a live A4 preview, then download a single print-ready PDF — all inside your browser.",
      heroPoint1: "14 break designs taken from the original Word files",
      heroPoint2: "Type every title in one batch with an instant A4 preview",
      heroPoint3: "One PDF: a page per break in the same design",
      heroStatsTitle: "Tool at a glance",
      statTemplates: "Break designs",
      statFormats: "Export format",
      statDpi: "DPI export",
      heroCardNote: "No sign-up, no uploads, nothing is sent to any server.",
      toolKicker: "Standalone studio",
      toolTitle: "Type all your breaks at once",
      toolSubtitle: "Write the chapter titles, separate them with a blank line, pick a design — then download one PDF.",
      titleLabel: "Break titles",
      titlePlaceholder: "Introduction\n\nChapter One: Theoretical Framework\n\nChapter Two:\nResearch Methodology",
      sampleTitle: "Chapter One",
      autoHint: "Write each break as a paragraph and separate breaks with a blank line. Enter adds a new line inside the same title, and long titles wrap automatically inside the design area.",
      titlesCountOne: "1 break",
      titlesCountMany: "{n} breaks",
      pageOf: "Page {i} of {n}",
      noTitles: "No titles yet",
      resetBtn: "Restore defaults",
      liveNote: "Preview updates automatically",
      downloadPdf: "Download PDF for all breaks",
      waRequest: "Request this design on WhatsApp",
      exportNote: "One A4 PDF (210×297 mm) at 300DPI — a page per break, in the same design, downloaded directly with no print dialog.",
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
      previewNote: "The preview shows one page at a time; the PDF includes every page at print resolution.",
      howKicker: "How it works",
      howTitle: "Three steps and one PDF",
      howLead: "No sign-up and no file uploads; design and export happen in your browser.",
      how1Title: "Type all the titles at once",
      how1Text: "One break per paragraph, with a blank line between breaks. Enter adds a line inside the same title.",
      how2Title: "Pick the break design",
      how2Text: "Browse 14 designs; each keeps its original colour and direction and applies to every page.",
      how3Title: "Download one PDF",
      how3Text: "An A4 page per title, in the same design, downloaded directly with no print dialog.",
      noteTitle: "Before submission",
      noteText: "The PDF is generated in your browser at A4 and 300DPI, one page per break. Check the page count in the preview and confirm the title order before downloading; the final file is ready to print or insert into the thesis.",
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
      toastEmpty: "Type at least one break title",
      toastPdfFail: "Could not create the PDF — try another browser.",
      toastLibFail: "Could not load the PDF generator — check your connection.",
      waHeader: "Hello Mr. Karim, I would like to request a chapter-break design for my thesis:",
      waTemplate: "Design",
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
    var manualLines = String(text || "").split(/\n+/).length;
    var maxLines = manualLines > 1 ? 4 : 3;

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
        (lines.length <= maxLines && widest <= maxW && blockHeight <= TITLE_MAX_H) ||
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
  var MAX_TITLES = 40;

  var state = {
    lang: "ar",
    tpl: DESIGNS[0].id,
    filter: "all",
    titles: [],
    page: 0
  };

  var els = {};
  var toastTimer = 0;
  var rafId = 0;
  var pdfBusy = false;

  function t(key) {
    var dict = I18N[state.lang] || I18N.ar;
    return dict[key] != null ? dict[key] : (I18N.ar[key] || key);
  }

  /* كل فقرة = فاصل. السطر الفارغ يفصل بين الفواصل،
     وأي أسطر متتالية داخل الفقرة تُحفظ كأسطر يدوية داخل نفس العنوان. */
  function parseTitles(raw) {
    var text = String(raw || "").replace(/\r\n?/g, "\n");
    var blocks = text.split(/\n[ \t]*\n+/);
    var out = [];

    for (var i = 0; i < blocks.length; i += 1) {
      var lines = blocks[i]
        .split("\n")
        .map(function (line) { return line.trim(); })
        .filter(Boolean);
      if (lines.length) out.push(lines.join("\n"));
    }

    return out.slice(0, MAX_TITLES);
  }

  function currentTitle() {
    return state.titles[state.page] || "";
  }

  function cacheEls() {
    els.langToggle = document.getElementById("langToggle");
    els.langLabel = document.getElementById("langToggleLabel");
    els.titles = document.getElementById("chapterTitles");
    els.resetBtn = document.getElementById("resetBtn");
    els.pdfBtn = document.getElementById("pdfBtn");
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

  function captureInputs() {
    state.titles = parseTitles(els.titles.value);
    if (state.page >= state.titles.length) {
      state.page = Math.max(0, state.titles.length - 1);
    }
    updateTitlesCount();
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
    paint(els.preview, design, currentTitle(), false);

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

    els.nav.hidden = total <= 1;
    els.pageCounter.textContent =
      fmtNum(total ? state.page + 1 : 0) + " / " + fmtNum(total);
    els.prevBtn.disabled = state.page <= 0;
    els.nextBtn.disabled = total === 0 || state.page >= total - 1;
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
     11) التصدير بصيغة PDF فقط (ملف واحد يضم كل الفواصل)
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

  function pdfFileName() {
    return "chapter-breaks-" + state.tpl + "-" + state.titles.length + "-pages.pdf";
  }

  function downloadPdf() {
    if (pdfBusy) return;

    var titles = state.titles.slice();
    if (!titles.length) {
      showToast(t("toastEmpty"));
      els.titles.focus();
      return;
    }

    var JsPDF = window.jspdf && window.jspdf.jsPDF;
    if (!JsPDF) {
      showToast(t("toastLibFail"));
      return;
    }

    var design = getDesign(state.tpl);
    pdfBusy = true;
    els.pdfBtn.disabled = true;
    els.pdfBtn.setAttribute("aria-busy", "true");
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
            paint(canvas, design, title, true);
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
        pdfBusy = false;
        els.pdfBtn.disabled = false;
        els.pdfBtn.removeAttribute("aria-busy");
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
  }

  function setLang(lang) {
    if (lang !== "ar" && lang !== "en") return;

    var prevDefaults = I18N[state.lang] || I18N.ar;
    if (els.titles.value.trim() === prevDefaults.defaultTitle) {
      els.titles.value = I18N[lang].defaultTitle;
    }

    state.lang = lang;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

    applyTexts(lang);
    captureInputs();
    els.year.textContent = fmtNum(new Date().getFullYear());
    els.statTemplates.textContent = fmtNum(DESIGNS.length);
    els.statFormats.textContent = fmtNum(1);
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
    els.titles.addEventListener("input", function () {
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
      els.titles.value = t("defaultTitle");
      state.page = 0;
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
      els.titles.focus();
    });

    els.pdfBtn.addEventListener("click", downloadPdf);

    els.prevBtn.addEventListener("click", function () {
      if (state.page <= 0) return;
      state.page -= 1;
      drawPreview();
    });

    els.nextBtn.addEventListener("click", function () {
      if (state.page >= state.titles.length - 1) return;
      state.page += 1;
      drawPreview();
    });
  }

  /* ========================================================================
     16) التشغيل
     ======================================================================== */
  function init() {
    cacheEls();
    if (!els.grid || !els.preview) return;

    els.year.textContent = fmtNum(new Date().getFullYear());
    els.statTemplates.textContent = fmtNum(DESIGNS.length);
    els.statFormats.textContent = fmtNum(1);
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
      els.titles.value = I18N.en.defaultTitle;
    }

    captureInputs();
    applyTexts(saved);
    buildGallery();
    drawPreview();
    updateWa();
    initScrollReveal();
  }

  function initScrollReveal() {
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    var selectors = [
      ".cb-card",
      ".cb-gallery",
      ".cb-preview-card",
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
