/**
 * ============================================================================
 * Smart Excel to PDF Formatter
 * ----------------------------------------------------------------------------
 * - قراءة ملفات xlsx / xls / csv داخل المتصفح عبر SheetJS (محفوظة محلياً).
 * - تحليل ذكي لعدد الأعمدة والعرض التقديري لاقتراح المقاس والاتجاه.
 * - محرك تنسيق يرسم الصفحات على Canvas (عربي/إنجليزي، RTL/LTR) ثم يبني PDF
 *   عبر pdf-lib — كل شيء محلياً دون أي خادم.
 * - لا يتم تخزين أو رفع أي بيانات.
 * ============================================================================
 */
(function () {
  "use strict";

  /* ============================== ثوابت عامة ============================== */

  var MM = 96 / 25.4; // بكسل عند 96dpi لكل مليمتر
  var PAPER = {
    a4: { w: 210, h: 297 },
    a3: { w: 297, h: 420 },
  };
  var MARGINS = { narrow: 8, normal: 14, wide: 22 };
  var FONT_PT = { small: 8, normal: 9.5, large: 11 };
  var MAX_FILE = 30 * 1024 * 1024;
  var PREVIEW_LIMIT = 30;
  var EXPORT_DPI = 300;
  var LANG_KEY = "ko-excel-pdf-lang";

  var FONT_STACK = "Cairo, 'Segoe UI', Tahoma, Arial, sans-serif";

  /* ================================ الترجمة ================================ */

  var DICT = {
    ar: {
      htmlTitle: "تحويل Excel إلى PDF منسّق | Mr/ Karim Osama",
      toggleAria: "التبديل إلى الإنجليزية",
      backHome: "العودة للموقع",
      waShort: "واتساب",
      brandAria: "Mr/ Karim Osama — العودة إلى الموقع الرئيسي",
      dropAria: "اختيار ملف Excel أو CSV من الجهاز",
      controlsAria: "إعدادات التحويل",
      waAria: "تواصل عبر واتساب",

      heroBadge: "يعمل 100% داخل متصفحك • ملفاتك لا تُرفع",
      heroTitle1: "Excel",
      heroTitle2: "إلى PDF منسّق",
      heroLead:
        "ارفع ملف Excel أو CSV، اختر ورقة العمل، ودع الأداة تقترح المقاس والاتجاه الأنسب — ثم حمّل PDF عالي الدقة بعناوين متكررة وأعمدة متكيفة وجاهز للطباعة.",
      heroPoint1:
        "قراءة xlsx وxls وcsv بالعربية والإنجليزية، مع اختيار شيت واحد أو كل الشيتات",
      heroPoint2:
        "اقتراح ذكي (A4 طولي / A4 عرضي / A3 عرضي) مع سبب واضح وإمكانية التغيير اليدوي",
      heroPoint3:
        "تكرار العناوين، ملاءمة الأعمدة في صفحة واحدة، تلوين الصفوف، وهوامش وحجم خط قابلان للضبط",

      privacyTitle: "خصوصيتك أولًا",
      privacyItem1: "الملف يُقرأ ويُعالج داخل متصفحك فقط.",
      privacyItem2: "لا رفع لأي خادم، ولا تسجيل، ولا تثبيت.",
      privacyItem3: "PDF بدقة طباعة عالية بمقاس A4 أو A3.",
      privacyNote:
        "أنت المسؤول الوحيد عن ملفك؛ لا نحتفظ بأي نسخة ولا نستطيع الوصول إليها.",

      studioKicker: "استوديو التحويل",
      studioTitle: "جدولك إلى PDF منسّق في خطوات",
      studioLead:
        "ارفع الملف، راجع الاقتراح، ثم عدّل الإعدادات حتى تصل للمعاينة المطلوبة — كل شيء فوري داخل المتصفح.",

      dropTitle: "اسحب ملف Excel هنا أو اختره من جهازك",
      dropHint: "xlsx • xls • csv — حتى 30 ميجابايت",
      dropCta: "اختر ملفاً",
      dropFormats: "يمكنك أيضاً سحب الملف وإفلاته في هذه المساحة",

      fileTooBig: "حجم الملف أكبر من 30 ميجابايت.",
      unsupported: "صيغة غير مدعومة. استخدم xlsx أو xls أو csv.",
      readError: "تعذر قراءة الملف. تأكد أنه غير تالف أو محمي بكلمة مرور.",
      emptyWorkbook: "لا توجد بيانات قابلة للتحويل في هذا الملف.",
      preparing: "جارٍ تجهيز أدوات التحليل…",
      reading: "جارٍ قراءة الملف…",
      building: "جارٍ تجهيز المعاينة…",
      layoutError: "تعذر تجهيز المعاينة. جرّب إعدادات أخرى.",

      changeFile: "تغيير الملف",
      removeFile: "إزالة",
      sheetsCount: "{n} ورقة عمل",
      rowsCount: "{n} صفاً",
      colsCount: "{n} عموداً",
      countSheet: ["ورقة عمل", "ورقتا عمل", "أوراق عمل", "ورقة عمل"],
      countRow: ["صف واحد", "صفان", "صفوف", "صفًا"],
      countCol: ["عمود واحد", "عمودان", "أعمدة", "عمودًا"],
      countPage: ["صفحة واحدة", "صفحتان", "صفحات", "صفحة"],

      sheetLabel: "ورقة العمل",
      sheetAll: "كل أوراق العمل ({n})",

      optionsTitle: "إعدادات الإخراج",
      paperLabel: "مقاس الورقة",
      paperA4: "A4",
      paperA3: "A3",
      orientationLabel: "الاتجاه",
      portrait: "طولي",
      landscape: "عرضي",
      directionLabel: "اتجاه الجدول",
      dirAuto: "تلقائي حسب المحتوى",
      dirRtl: "عربي (RTL)",
      dirLtr: "إنجليزي (LTR)",
      marginsLabel: "الهوامش",
      marginNarrow: "ضيقة",
      marginNormal: "عادية",
      marginWide: "واسعة",
      fontLabel: "حجم الخط",
      fontSmall: "صغير",
      fontNormal: "عادي",
      fontLarge: "كبير",
      fitLabel: "ملاءمة جميع الأعمدة في صفحة واحدة",
      fitHint: "يمنع انقسام الأعمدة على صفحتين.",
      repeatLabel: "تكرار صف العناوين في كل صفحة",
      repeatHint: "عند امتداد الجدول لأكثر من صفحة.",
      zebraLabel: "تلوين الصفوف المتبادلة (Zebra)",
      zebraHint: "يسهّل تتبّع الصفوف الطويلة.",

      advisorTitle: "الاقتراح الذكي",
      applySuggest: "تطبيق الاقتراح",
      suggestApplied: "تم تطبيق الاقتراح.",
      reasonFew:
        "{cols} فقط — A4 طولي يمنح خطاً أكبر ومساحة قراءة مريحة.",
      reasonMid:
        "{cols} — A4 عرضي يمنح عرضاً كافياً ويمنع ضغط الأعمدة.",
      reasonMany:
        "{cols} — جدول عريض؛ A3 عرضي يحافظ على وضوح الخط ويمنع التداخل.",
      reasonDirRtl: "اتجاه المحتوى عربي (RTL) تلقائياً.",
      reasonDirLtr: "اتجاه المحتوى إنجليزي (LTR) تلقائياً.",
      reasonFit: "مع ملاءمة الأعمدة ستظهر جميع الأعمدة في عرض صفحة واحدة.",

      previewTitle: "معاينة مباشرة",
      previewNote:
        "المعاينة مطابقة لملف PDF الناتج؛ قد تختلف قليلاً في متصفحات أخرى.",
      pageCount: "{n} صفحة",
      pageLabel: "صفحة {n} من {total}",
      pagesLimited: "تُعرض أول {n} صفحة من أصل {total} لتسريع المعاينة.",
      emptyPreview: "ارفع ملف Excel لعرض المعاينة.",
      emptyPreviewHint: "ستظهر هنا الصفحات بالمقاس والاتجاه المختارين.",

      downloadPdf: "تحميل ملف PDF المنسّق",
      downloadHint: "PDF بدقة طباعة عالية • A4/A3 • جاهز للطباعة والمشاركة",
      preparingLib: "جارٍ تحميل مكوّن PDF…",
      rendering: "جارٍ إنشاء الصفحات… ({n}/{total})",
      exporting: "جارٍ تجميع ملف PDF…",
      exportDone: "تم إنشاء الملف ({size}). راجع المعاينة قبل الطباعة.",
      exportError: "تعذر إنشاء ملف PDF. جرّب ملفاً أصغر أو أعد المحاولة.",
      noFile: "ارفع ملف Excel أولاً.",
      statusReady: "جاهز — {pages} بالمقاس المختار.",

      bannerKicker: "خدمة التنسيق الاحترافي",
      bannerTitle:
        "لديك جداول معقدة، تقارير مالية، أو بيانات رسالة ماجستير/دكتوراه تحتاج لتنسيق احترافي؟ تواصل معنا لتجهيزها بدقة",
      bannerText:
        "ننسّق الجداول والملاحق والتقارير بمعايير الجامعات ونعيد بناءها داخل المستند — تسليم PDF وWord جاهز للطباعة.",
      bannerBtn: "تواصل عبر واتساب",

      noteTitle: "تنبيه قبل الاعتماد على الناتج",
      noteText:
        "يُبنى الملف من القيم الظاهرة في الشيت بعد تنسيق الخلايا، وقد تختلف بعض التفاصيل مثل المعادلات والرسوم البيانية والصور المدمجة. راجع الملف الناتج قبل الطباعة أو الإرسال، واحتفظ دائماً بنسخة أصلية.",

      footerAbout:
        "أدوات مجانية تعمل داخل المتصفح لتحويل جداول Excel إلى PDF منسّق وجاهز للطباعة.",
      footerLinksTitle: "روابط سريعة",
      footerLinkHome: "الموقع الرئيسي",
      footerLinkPdf: "أدوات PDF",
      footerLinkAts: "فحص جاهزية ATS",
      footerLinkBreaks: "فواصل الرسالة",
      footerContactTitle: "تواصل مباشر",
      footerContactText: "محتاج تنسيق جدول أو ملحق داخل رسالتك؟",
      footerWa: "تواصل عبر واتساب",
      footerRights: "جميع الحقوق محفوظة.",
    },

    en: {
      htmlTitle: "Smart Excel to PDF Formatter | Mr/ Karim Osama",
      toggleAria: "Switch to Arabic",
      backHome: "Back to site",
      waShort: "WhatsApp",
      brandAria: "Mr/ Karim Osama — back to the main site",
      dropAria: "Choose an Excel or CSV file from your device",
      controlsAria: "Conversion settings",
      waAria: "Chat on WhatsApp",

      heroBadge: "100% in your browser • Files never uploaded",
      heroTitle1: "Excel",
      heroTitle2: "to a formatted PDF",
      heroLead:
        "Upload an Excel or CSV file, pick a worksheet, and let the tool suggest the best paper size and orientation — then download a high-resolution, print-ready PDF with repeating headers and fitted columns.",
      heroPoint1:
        "Read xlsx, xls, and csv in Arabic and English, with one sheet or all sheets",
      heroPoint2:
        "Smart advice (A4 portrait / A4 landscape / A3 landscape) with a clear reason, fully overridable",
      heroPoint3:
        "Repeat headers, fit all columns on one page, zebra striping, and adjustable margins and font size",

      privacyTitle: "Your privacy first",
      privacyItem1: "Files are read and processed only inside your browser.",
      privacyItem2: "No server uploads, no sign-up, no installation.",
      privacyItem3: "High-resolution A4 or A3 print-ready PDF.",
      privacyNote:
        "You alone are responsible for your file; we keep no copy and cannot access it.",

      studioKicker: "Conversion studio",
      studioTitle: "From spreadsheet to a formatted PDF",
      studioLead:
        "Upload, review the suggestion, then fine-tune the settings until the preview looks right — all instantly, in your browser.",

      dropTitle: "Drag an Excel file here or choose it from your device",
      dropHint: "xlsx • xls • csv — up to 30 MB",
      dropCta: "Choose a file",
      dropFormats: "You can also drop the file anywhere in this area",

      fileTooBig: "The file is larger than 30 MB.",
      unsupported: "Unsupported format. Use xlsx, xls, or csv.",
      readError: "Could not read the file. Make sure it is not damaged or password-protected.",
      emptyWorkbook: "No convertible data was found in this file.",
      preparing: "Preparing the analysis engine…",
      reading: "Reading the file…",
      building: "Building the preview…",
      layoutError: "Could not build the preview. Try different settings.",

      changeFile: "Change file",
      removeFile: "Remove",
      sheetsCount: "{n} sheet(s)",
      rowsCount: "{n} rows",
      colsCount: "{n} columns",
      countSheet: ["sheet", "sheets", "sheets", "sheets"],
      countRow: ["row", "rows", "rows", "rows"],
      countCol: ["column", "columns", "columns", "columns"],
      countPage: ["page", "pages", "pages", "pages"],

      sheetLabel: "Worksheet",
      sheetAll: "All worksheets ({n})",

      optionsTitle: "Output settings",
      paperLabel: "Paper size",
      paperA4: "A4",
      paperA3: "A3",
      orientationLabel: "Orientation",
      portrait: "Portrait",
      landscape: "Landscape",
      directionLabel: "Table direction",
      dirAuto: "Auto from content",
      dirRtl: "Arabic (RTL)",
      dirLtr: "English (LTR)",
      marginsLabel: "Margins",
      marginNarrow: "Narrow",
      marginNormal: "Normal",
      marginWide: "Wide",
      fontLabel: "Font size",
      fontSmall: "Small",
      fontNormal: "Normal",
      fontLarge: "Large",
      fitLabel: "Fit all columns on one page",
      fitHint: "Prevents columns from splitting across pages.",
      repeatLabel: "Repeat the header row on every page",
      repeatHint: "When the table spans more than one page.",
      zebraLabel: "Zebra striping",
      zebraHint: "Makes long tables easier to follow.",

      advisorTitle: "Smart advice",
      applySuggest: "Apply suggestion",
      suggestApplied: "Suggestion applied.",
      reasonFew: "{cols} — few enough for A4 portrait with larger, clearer text.",
      reasonMid:
        "{cols} — A4 landscape gives the width needed and avoids cramped columns.",
      reasonMany:
        "{cols} — a wide table; A3 landscape keeps the text legible and prevents overlap.",
      reasonDirRtl: "Content direction detected as Arabic (RTL).",
      reasonDirLtr: "Content direction detected as English (LTR).",
      reasonFit: "With column fitting, all columns stay on one page width.",

      previewTitle: "Live preview",
      previewNote: "The preview matches the generated PDF; minor differences may appear in other browsers.",
      pageCount: "{n} page(s)",
      pageLabel: "Page {n} of {total}",
      pagesLimited: "Showing the first {n} of {total} pages to keep the preview fast.",
      emptyPreview: "Upload an Excel file to see the preview.",
      emptyPreviewHint: "Pages will appear here with the chosen size and orientation.",

      downloadPdf: "Download the formatted PDF",
      downloadHint: "High print resolution • A4/A3 • Ready to print and share",
      preparingLib: "Loading the PDF engine…",
      rendering: "Rendering pages… ({n}/{total})",
      exporting: "Assembling the PDF…",
      exportDone: "PDF created ({size}). Review it before printing.",
      exportError: "Could not create the PDF. Try a smaller file or retry.",
      noFile: "Upload an Excel file first.",
      statusReady: "Ready — {pages} with the selected settings.",

      bannerKicker: "Professional formatting service",
      bannerTitle:
        "Complex tables, financial reports, or thesis data that need professional formatting? Talk to us to prepare them precisely",
      bannerText:
        "We format tables and appendices to university standards and rebuild them inside your document — delivered as print-ready PDF and Word.",
      bannerBtn: "Chat on WhatsApp",

      noteTitle: "Before you rely on the output",
      noteText:
        "The file is built from the displayed cell values after cell formatting; some details such as formulas, charts, and embedded images may differ. Review the output before printing or sending, and always keep the original file.",

      footerAbout:
        "Free browser-based tools that turn Excel tables into formatted, print-ready PDFs.",
      footerLinksTitle: "Quick links",
      footerLinkHome: "Main site",
      footerLinkPdf: "PDF tools",
      footerLinkAts: "ATS checker",
      footerLinkBreaks: "Thesis breaks",
      footerContactTitle: "Direct contact",
      footerContactText: "Need a table or appendix formatted inside your thesis?",
      footerWa: "Chat on WhatsApp",
      footerRights: "All rights reserved.",
    },
  };

  /* ================================ الحالة ================================ */

  var state = {
    lang: "ar",
    file: null,
    sheets: [],
    sheetKey: "all",
    layout: {
      paper: "a4",
      orientation: "portrait",
      fitAll: true,
      repeatHeader: true,
      zebra: true,
      margins: "normal",
      fontSize: "normal",
      dir: "auto",
    },
    touched: false,
    suggestion: null,
    pages: [],
    exporting: false,
    renderToken: 0,
    rebuildTimer: 0,
    toastTimer: 0,
  };

  var el = {};
  var measureCanvas = document.createElement("canvas");
  var measureCtx = measureCanvas.getContext("2d");
  var scriptCache = {};

  /* =============================== أدوات عامة =============================== */

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $$(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function on(node, event, handler) {
    if (node) node.addEventListener(event, handler);
  }

  function sum(list) {
    var total = 0;
    for (var i = 0; i < list.length; i++) total += list[i];
    return total;
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function t(key, vars) {
    var dict = DICT[state.lang] || DICT.ar;
    var text = dict[key] != null ? dict[key] : DICT.ar[key];
    if (text == null) return key;
    if (vars) {
      text = String(text).replace(/\{(\w+)\}/g, function (match, name) {
        return vars[name] != null ? vars[name] : match;
      });
    }
    return text;
  }

  /**
   * صياغة عددية عربية سليمة (مفرد/مثنى/جمع قلة/تمييز مفرد)
   * ثم إضافة الرقم نفسه، مع صيغة إنجليزية بسيطة.
   */
  function arPlural(n, forms) {
    var rest = Math.abs(n) % 100;
    if (rest === 1) return forms[0];
    if (rest === 2) return forms[1];
    if (rest >= 3 && rest <= 10) return forms[2];
    return forms[3];
  }

  function countLabel(kind, n) {
    var key =
      kind === "sheet"
        ? "countSheet"
        : kind === "row"
        ? "countRow"
        : kind === "col"
        ? "countCol"
        : "countPage";
    var forms = t(key);
    var word;
    if (state.lang === "ar") {
      word = arPlural(n, forms);
      if (n === 1 || n === 2) return word;
    } else {
      word = n === 1 ? forms[0] : forms[1];
    }
    return n + " " + word;
  }

  function track(name, data) {
    try {
      if (window.umami && typeof window.umami.track === "function") {
        window.umami.track(name, data || {});
      }
    } catch (e) {
      /* تجاهل */
    }
  }

  function toast(message, kind) {
    if (!el.toast) return;
    el.toast.textContent = message;
    el.toast.className = "xp-toast is-show" + (kind ? " is-" + kind : "");
    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(function () {
      el.toast.className = "xp-toast";
    }, 4200);
  }

  function setStatus(message, kind) {
    if (!el.status) return;
    el.status.textContent = message || "";
    el.status.className = "xp-status" + (kind ? " is-" + kind : "");
  }

  function setProgress(value) {
    if (!el.progress) return;
    if (value == null) {
      el.progress.hidden = true;
      el.progress.value = 0;
      return;
    }
    el.progress.hidden = false;
    el.progress.value = clamp(value, 0, 100);
  }

  function formatSize(bytes) {
    if (!bytes) return "0 KB";
    if (bytes < 1024 * 1024) return Math.max(1, Math.round(bytes / 1024)) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  }

  function extensionOf(name) {
    var match = /\.([a-z0-9]+)$/i.exec(name || "");
    return match ? match[1].toLowerCase() : "";
  }

  function tick() {
    return new Promise(function (resolve) {
      window.setTimeout(resolve, 0);
    });
  }

  /* ============================== تحميل المكتبات ============================== */

  function loadScript(src) {
    if (scriptCache[src]) return scriptCache[src];
    scriptCache[src] = new Promise(function (resolve, reject) {
      var script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.onload = function () {
        resolve();
      };
      script.onerror = function () {
        reject(new Error("Failed to load " + src));
      };
      document.head.appendChild(script);
    });
    return scriptCache[src];
  }

  function ensureXLSX() {
    if (window.XLSX) return Promise.resolve(window.XLSX);
    return loadScript("vendor/xlsx.full.min.js").then(function () {
      return window.XLSX;
    });
  }

  function ensurePdfLib() {
    if (window.PDFLib) return Promise.resolve(window.PDFLib);
    return loadScript("vendor/pdf-lib.min.js").then(function () {
      return window.PDFLib;
    });
  }

  function fontsReady() {
    if (document.fonts && document.fonts.ready) {
      return document.fonts.ready.then(function () {
        return true;
      });
    }
    return Promise.resolve(true);
  }

  /* ============================ قراءة الملف ============================ */

  function handleFile(file) {
    if (!file) return;
    var ext = extensionOf(file.name);
    if (["xlsx", "xls", "csv"].indexOf(ext) === -1) {
      toast(t("unsupported"), "error");
      return;
    }
    if (file.size > MAX_FILE) {
      toast(t("fileTooBig"), "error");
      return;
    }

    state.file = file;
    setStatus(t("preparing"));
    fontsReady()
      .then(function () {
        return ensureXLSX();
      })
      .then(function () {
        return readWorkbook(file);
      })
      .then(function (workbook) {
        afterWorkbook(workbook, file);
      })
      .catch(function (error) {
        console.error(error);
        setStatus(t("readError"), "error");
        toast(t("readError"), "error");
      });
  }

  function readWorkbook(file) {
    var ext = extensionOf(file.name);
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = function () {
        reject(reader.error || new Error("FileReader error"));
      };
      reader.onload = function () {
        try {
          var buffer = reader.result;
          var workbook;
          if (ext === "csv") {
            var text = decodeCsv(buffer);
            workbook = window.XLSX.read(text, {
              type: "string",
              cellDates: true,
              raw: false,
            });
          } else {
            workbook = window.XLSX.read(new Uint8Array(buffer), {
              type: "array",
              cellDates: true,
              cellFormula: false,
              cellNF: false,
              cellText: false,
            });
          }
          resolve(workbook);
        } catch (error) {
          reject(error);
        }
      };
      reader.readAsArrayBuffer(file);
    });
  }

  /**
   * CSV قد يأتي UTF-8 أو بترميز عربي قديم (Windows-1256).
   * نجرّب UTF-8 أولاً، وإذا ظهرت رموز تالفة نعيد القراءة بالترميز العربي.
   */
  function decodeCsv(buffer) {
    var bytes = new Uint8Array(buffer);
    var text = "";
    try {
      text = new TextDecoder("utf-8").decode(bytes);
    } catch (e) {
      text = "";
    }
    if (text && text.indexOf("\uFFFD") === -1) {
      return text.replace(/^\uFEFF/, "");
    }
    try {
      return new TextDecoder("windows-1256").decode(bytes);
    } catch (e) {
      return text.replace(/^\uFEFF/, "");
    }
  }

  function afterWorkbook(workbook, file) {
    var names = workbook.SheetNames || [];
    var sheets = [];

    names.forEach(function (name) {
      var worksheet = workbook.Sheets[name];
      if (!worksheet) return;
      var aoa;
      try {
        aoa = window.XLSX.utils.sheet_to_json(worksheet, {
          header: 1,
          raw: false,
          defval: "",
          blankrows: false,
        });
      } catch (e) {
        return;
      }
      var model = buildSheetModel(name, aoa);
      if (model) sheets.push(model);
    });

    if (!sheets.length) {
      resetFile();
      toast(t("emptyWorkbook"), "error");
      setStatus(t("emptyWorkbook"), "error");
      return;
    }

    state.sheets = sheets;
    state.sheetKey = sheets.length > 1 ? "all" : "0";
    state.touched = false;

    el.drop.hidden = true;
    el.fileInfo.hidden = false;
    el.options.hidden = false;

    renderSheetSelect();
    updateFileInfo();
    computeSuggestion();
    applySuggestion(true);
    rebuild(true);

    track("Excel_PDF_File_Loaded", {
      type: extensionOf(file.name),
      sheets: sheets.length,
      size_kb: Math.round(file.size / 1024),
    });
  }

  function cellText(value) {
    if (value == null) return "";
    if (value instanceof Date) {
      try {
        return value.toISOString().slice(0, 10);
      } catch (e) {
        return String(value);
      }
    }
    return String(value).replace(/^\s+/, "").replace(/\s+$/, "");
  }

  function isNumericValue(value) {
    var text = String(value == null ? "" : value)
      .replace(/[\u0660-\u0669]/g, function (digit) {
        return String(digit.charCodeAt(0) - 0x0660);
      })
      .trim();
    if (!text || !/\d/.test(text)) return false;
    var cleaned = text.replace(
      /[(),.%\-\u2013\u2014+\s\u00A0\u066B\u066C\u060C\u066A$€£¥]/g,
      ""
    );
    return /^\d+$/.test(cleaned) || /^\d+\/\d+$/.test(cleaned) || /^\d+:\d+$/.test(cleaned);
  }

  function buildSheetModel(name, aoa) {
    if (!aoa || !aoa.length) return null;

    // إزالة الصفوف الفارغة تماماً
    var rows = [];
    for (var r = 0; r < aoa.length; r++) {
      var row = aoa[r] || [];
      var hasValue = false;
      for (var c = 0; c < row.length; c++) {
        if (cellText(row[c]) !== "") {
          hasValue = true;
          break;
        }
      }
      if (hasValue) rows.push(row);
    }
    if (!rows.length) return null;

    // أقصى عدد أعمدة + تقليم الأعمدة الفارغة من الحافة
    var width = 0;
    rows.forEach(function (row) {
      if (row.length > width) width = row.length;
    });
    while (width > 0) {
      var used = false;
      for (var i = 0; i < rows.length; i++) {
        if (cellText(rows[i][width - 1]) !== "") {
          used = true;
          break;
        }
      }
      if (used) break;
      width--;
    }
    if (!width) return null;

    var normalized = rows.map(function (row) {
      var out = [];
      for (var c = 0; c < width; c++) out.push(cellText(row[c]));
      return out;
    });

    // اكتشاف اتجاه المحتوى من القيم الفعلية (عينة من الصفوف)
    var arabic = 0;
    var latin = 0;
    var sampleRows = Math.min(normalized.length, 200);
    for (var s = 0; s < sampleRows; s++) {
      for (var q = 0; q < width; q++) {
        var text = normalized[s][q];
        if (!text) continue;
        arabic += (text.match(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g) || []).length;
        latin += (text.match(/[A-Za-z]/g) || []).length;
      }
    }
    var rtl = arabic > 0 && arabic >= latin * 0.6;

    // هل الصف الأول بيانات رقمية بلا عناوين؟
    var headerless = true;
    var nonEmpty = 0;
    for (var h = 0; h < width; h++) {
      var cell = normalized[0][h];
      if (cell === "") continue;
      nonEmpty++;
      if (!isNumericValue(cell)) {
        headerless = false;
        break;
      }
    }
    if (!nonEmpty) headerless = false;

    var header;
    var data;
    if (headerless) {
      header = [];
      for (var k = 0; k < width; k++) header.push(columnLabel(k + 1));
      data = normalized;
    } else {
      header = normalized[0];
      data = normalized.slice(1);
    }

    // أعمدة رقمية (لمحاذاة القيم في المنتصف)
    var numeric = [];
    for (var n = 0; n < width; n++) {
      var numericCells = 0;
      var counted = 0;
      var step = Math.max(1, Math.ceil(data.length / 120));
      for (var d = 0; d < data.length; d += step) {
        var value = data[d][n];
        if (value === "") continue;
        counted++;
        if (isNumericValue(value)) numericCells++;
      }
      numeric.push(counted > 0 && numericCells / counted >= 0.7);
    }

    return {
      name: name || "Sheet",
      header: header,
      rows: data,
      cols: width,
      rtl: rtl,
      numeric: numeric,
    };
  }

  /* ============================ معلومات الملف ============================ */

  function activeSheets() {
    if (!state.sheets.length) return [];
    if (state.sheetKey === "all") return state.sheets;
    var index = parseInt(state.sheetKey, 10);
    return state.sheets[index] ? [state.sheets[index]] : state.sheets;
  }

  function renderSheetSelect() {
    if (!el.sheet) return;
    var previous = state.sheetKey;
    el.sheet.innerHTML = "";

    if (state.sheets.length > 1) {
      var allOption = document.createElement("option");
      allOption.value = "all";
      allOption.textContent = t("sheetAll", { n: state.sheets.length });
      el.sheet.appendChild(allOption);
    }

    state.sheets.forEach(function (sheet, index) {
      var option = document.createElement("option");
      option.value = String(index);
      option.textContent =
        sheet.name + " — " + countLabel("row", sheet.rows.length) + " × " + countLabel("col", sheet.cols);
      el.sheet.appendChild(option);
    });

    var hasPrevious = $$("option", el.sheet).some(function (option) {
      return option.value === previous;
    });
    el.sheet.value = hasPrevious ? previous : $$("option", el.sheet)[0].value;
    state.sheetKey = el.sheet.value;
  }

  function updateFileInfo() {
    if (!state.file || !el.fileName) return;
    var rows = 0;
    var cols = 0;
    state.sheets.forEach(function (sheet) {
      rows += sheet.rows.length;
      cols = Math.max(cols, sheet.cols);
    });
    el.fileName.textContent = state.file.name;
    el.fileMeta.textContent = [
      formatSize(state.file.size),
      countLabel("sheet", state.sheets.length),
      countLabel("row", rows),
      countLabel("col", cols),
    ].join(" • ");
  }

  /* ============================ الاقتراح الذكي ============================ */

  function setMeasureFont(weight, size) {
    measureCtx.font = weight + " " + size + "px " + FONT_STACK;
  }

  function measureText(text) {
    return measureCtx.measureText(text || "").width;
  }

  function suggestLayout() {
    var sheets = activeSheets();
    if (!sheets.length) return null;

    var cols = 0;
    var rtl = false;
    sheets.forEach(function (sheet) {
      cols = Math.max(cols, sheet.cols);
      rtl = rtl || sheet.rtl;
    });

    // القاعدة المعتمدة: 1–6 أعمدة → A4 طولي، 7–10 → A4 عرضي، أكثر من 10 → A3 عرضي
    var paper = "a4";
    var orientation = "portrait";
    var reason = "few";

    if (cols > 10) {
      paper = "a3";
      orientation = "landscape";
      reason = "many";
    } else if (cols >= 7) {
      paper = "a4";
      orientation = "landscape";
      reason = "mid";
    }

    return {
      paper: paper,
      orientation: orientation,
      direction: rtl ? "rtl" : "ltr",
      reason: reason,
      cols: cols,
    };
  }

  function computeSuggestion() {
    state.suggestion = suggestLayout();
    updateSuggestionUI();
  }

  function paperLabel(paper) {
    return paper === "a3" ? "A3" : "A4";
  }

  function columnLabel(index) {
    return (state.lang === "ar" ? "عمود " : "Column ") + index;
  }

  function orientationLabel(orientation) {
    return orientation === "landscape" ? t("landscape") : t("portrait");
  }

  function suggestionMatches() {
    var suggestion = state.suggestion;
    if (!suggestion) return true;
    return (
      state.layout.paper === suggestion.paper &&
      state.layout.orientation === suggestion.orientation
    );
  }

  function updateSuggestionUI() {
    if (!el.suggest) return;
    var suggestion = state.suggestion;
    if (!suggestion || !state.sheets.length) {
      el.suggest.hidden = true;
      return;
    }
    el.suggest.hidden = false;
    el.suggestChip.textContent =
      paperLabel(suggestion.paper) + " • " + orientationLabel(suggestion.orientation);

    var reason = t("reason" + suggestion.reason.charAt(0).toUpperCase() + suggestion.reason.slice(1), {
      cols: countLabel("col", suggestion.cols),
    });
    reason += " " + (suggestion.direction === "rtl" ? t("reasonDirRtl") : t("reasonDirLtr"));
    if (state.layout.fitAll) reason += " " + t("reasonFit");
    el.suggestReason.textContent = reason;
    el.applySuggest.hidden = suggestionMatches();
  }

  function applySuggestion(silent) {
    var suggestion = state.suggestion;
    if (!suggestion) return;
    state.layout.paper = suggestion.paper;
    state.layout.orientation = suggestion.orientation;
    state.layout.dir = "auto";
    syncControls();
    updateSuggestionUI();
    if (!silent) {
      toast(t("suggestApplied"), "success");
      track("Excel_PDF_Suggestion_Applied", {
        paper: suggestion.paper,
        orientation: suggestion.orientation,
        columns: suggestion.cols,
      });
    }
  }

  /* ============================ قياس النصوص ============================ */

  function wrapText(text, maxWidth) {
    var output = [];
    var paragraphs = String(text == null ? "" : text).split(/\r?\n/);
    for (var p = 0; p < paragraphs.length; p++) {
      var paragraph = paragraphs[p];
      if (paragraph === "") {
        output.push("");
        continue;
      }
      var words = paragraph.split(" ");
      var line = "";
      for (var w = 0; w < words.length; w++) {
        var word = words[w];
        if (word === "") continue;
        var candidate = line ? line + " " + word : word;
        if (measureText(candidate) <= maxWidth || !line) {
          if (!line && measureText(word) > maxWidth) {
            // كلمة طويلة جداً: نقسمها بالحروف
            var chunk = "";
            for (var ch = 0; ch < word.length; ch++) {
              var next = chunk + word.charAt(ch);
              if (measureText(next) > maxWidth && chunk) {
                output.push(chunk);
                chunk = word.charAt(ch);
              } else {
                chunk = next;
              }
            }
            line = chunk;
          } else {
            line = candidate;
          }
        } else {
          output.push(line);
          line = word;
        }
      }
      if (line) output.push(line);
    }
    return output.length ? output : [""];
  }

  function wrapCells(cells, widths, fontPx, padX, bold, maxLines) {
    setMeasureFont(bold ? "700" : "400", fontPx);
    var lines = [];
    var maxCount = 1;
    for (var c = 0; c < widths.length; c++) {
      var inner = Math.max(8, widths[c] - padX * 2);
      var cellLines = wrapText(cells[c], inner);
      if (maxLines && cellLines.length > maxLines) {
        cellLines = cellLines.slice(0, maxLines);
        cellLines[maxLines - 1] = cellLines[maxLines - 1] + "…";
      }
      lines.push(cellLines);
      if (cellLines.length > maxCount) maxCount = cellLines.length;
    }
    return { lines: lines, count: maxCount };
  }

  function measureNaturalWidths(sheet, fontPx, padX) {
    var widths = [];
    for (var c = 0; c < sheet.cols; c++) {
      var maxWidth = 0;
      setMeasureFont("700", fontPx);
      maxWidth = Math.max(maxWidth, measureText(sheet.header[c] || ""));
      setMeasureFont("400", fontPx);
      var step = Math.max(1, Math.ceil(sheet.rows.length / 300));
      for (var r = 0; r < sheet.rows.length; r += step) {
        var value = sheet.rows[r][c];
        if (!value) continue;
        var width = measureText(value);
        if (width > maxWidth) maxWidth = width;
        if (maxWidth > 420) break;
      }
      widths.push(Math.max(maxWidth + padX * 2 + 2, fontPx * 1.8));
    }
    return widths;
  }

  /* ============================ محرك التنسيق ============================ */

  function fitWidths(widths, contentW, minimums) {
    var total = sum(widths);
    if (!total) return widths;

    var minTotal = minimums ? sum(minimums) : 0;
    if (minimums && minTotal > 0 && minTotal < contentW) {
      var extraTotal = Math.max(0, total - minTotal);
      var available = contentW - minTotal;
      return widths.map(function (width, index) {
        var min = Math.min(minimums[index] || 0, contentW);
        var extra = Math.max(0, width - min);
        return extraTotal > 0 ? min + extra * (available / extraTotal) : min;
      });
    }

    var ratio = contentW / total;
    return widths.map(function (width) {
      return width * ratio;
    });
  }

  function splitColumns(widths, contentW) {
    var groups = [];
    var current = [];
    var used = 0;
    for (var i = 0; i < widths.length; i++) {
      var width = Math.min(widths[i], contentW);
      if (current.length && used + width > contentW) {
        groups.push(current);
        current = [];
        used = 0;
      }
      current.push(i);
      used += width;
    }
    if (current.length) groups.push(current);
    if (!groups.length) {
      groups.push(
        widths.map(function (_, index) {
          return index;
        })
      );
    }
    return groups;
  }

  function layoutSheet(sheet, opts) {
    var paper = PAPER[opts.paper] || PAPER.a4;
    var landscape = opts.orientation === "landscape";
    var pageW = (landscape ? paper.h : paper.w) * MM;
    var pageH = (landscape ? paper.w : paper.h) * MM;
    var margin = MARGINS[opts.margins] * MM;
    var dir = opts.dir === "auto" ? (sheet.rtl ? "rtl" : "ltr") : opts.dir;

    var fontPx = FONT_PT[opts.fontSize] * (96 / 72);
    var contentW = pageW - margin * 2;

    // جداول عريضة جداً: تصغير الخط تلقائياً حتى تبقى الأعمدة قابلة للقراءة
    if (opts.fitAll) {
      var minimum = fontPx * 2.2;
      if (sheet.cols * minimum > contentW) {
        fontPx = Math.max(6.5, contentW / (sheet.cols * 2.2));
      }
    }

    var padX = Math.max(3, fontPx * 0.55);
    var padY = Math.max(2.2, fontPx * 0.34);
    var lineH = fontPx * 1.42;
    var footerH = Math.max(16, fontPx * 1.4);
    var titleH = Math.max(22, fontPx * 1.9);
    var contentH = pageH - margin * 2 - footerH;

    var naturalWidths = measureNaturalWidths(sheet, fontPx, padX);
    var groups;
    if (opts.fitAll) {
      groups = [
        naturalWidths.map(function (_, index) {
          return index;
        }),
      ];
    } else {
      groups = splitColumns(naturalWidths, contentW);
    }

    var pages = [];
    var within = 0;

    groups.forEach(function (group) {
      var widths = group.map(function (index) {
        return naturalWidths[index];
      });
      if (opts.fitAll) {
        var minimums = group.map(function (index) {
          setMeasureFont("700", fontPx);
          var words = String(sheet.header[index] || "").split(/\s+/);
          var longest = 0;
          for (var w = 0; w < words.length; w++) {
            var wordWidth = measureText(words[w]);
            if (wordWidth > longest) longest = wordWidth;
          }
          return Math.max(longest + padX * 2 + 2, fontPx * 1.6);
        });
        widths = fitWidths(widths, contentW, minimums);
      } else {
        widths = widths.map(function (width) {
          return Math.min(width, contentW);
        });
      }

      var cols = group.slice();
      var numeric = group.map(function (index) {
        return sheet.numeric[index];
      });
      var headerCells = group.map(function (index) {
        return sheet.header[index];
      });

      var headerWrap = wrapCells(headerCells, widths, fontPx, padX, true, 4);
      var headerH = headerWrap.count * lineH + padY * 2;

      var rowModels = sheet.rows.map(function (row, index) {
        var cells = group.map(function (column) {
          return row[column];
        });
        var wrapped = wrapCells(cells, widths, fontPx, padX, false, 0);
        return { index: index, lines: wrapped.lines, lineCount: wrapped.count };
      });

      var built = paginate(
        {
          sheetName: sheet.name,
          dir: dir,
          widths: widths,
          numeric: numeric,
          headerLines: headerWrap.lines,
          headerH: headerH,
          rows: rowModels,
          contentH: contentH,
          titleH: titleH,
          repeatHeader: opts.repeatHeader,
          zebra: opts.zebra,
          pageW: pageW,
          pageH: pageH,
          margin: margin,
          fontPx: fontPx,
          padX: padX,
          padY: padY,
          lineH: lineH,
          footerH: footerH,
          tableW: sum(widths),
        },
        within
      );

      within += built.length;
      pages = pages.concat(built);
    });

    return pages;
  }

  function paginate(config, startIndex) {
    var pages = [];
    var pageIndex = 0;
    var current = null;

    function makePage() {
      var showHeader = config.repeatHeader || pageIndex === 0;
      var capacity =
        config.contentH - config.titleH - (showHeader ? config.headerH : 0);
      var page = {
        sheetName: config.sheetName,
        dir: config.dir,
        widths: config.widths,
        numeric: config.numeric,
        headerLines: config.headerLines,
        headerH: config.headerH,
        showHeader: showHeader,
        rows: [],
        used: 0,
        capacity: Math.max(48, capacity),
        pageW: config.pageW,
        pageH: config.pageH,
        margin: config.margin,
        fontPx: config.fontPx,
        padX: config.padX,
        padY: config.padY,
        lineH: config.lineH,
        footerH: config.footerH,
        titleH: config.titleH,
        zebra: config.zebra,
        tableW: config.tableW,
        pageNumber: 0,
        totalPages: 0,
        footerText: "",
      };
      pages.push(page);
      pageIndex++;
      return page;
    }

    current = makePage();

    config.rows.forEach(function (row) {
      var from = 0;
      while (from < row.lineCount) {
        var remaining = current.capacity - current.used;
        var fit = Math.floor((remaining - config.padY * 2) / config.lineH);

        if (fit < 1) {
          if (!current.rows.length && current.used === 0) {
            fit = 1; // صفحة صغيرة جداً: نضع سطراً واحداً تجنباً للتكرار اللانهائي
          } else {
            current = makePage();
            continue;
          }
        }

        var take = Math.min(row.lineCount - from, fit);
        var height = take * config.lineH + config.padY * 2;
        current.rows.push({ row: row, from: from, to: from + take, height: height });
        current.used += height;
        from += take;

        if (from < row.lineCount) current = makePage();
      }
    });

    return pages;
  }

  function buildLayout() {
    var opts = state.layout;
    var pages = [];

    activeSheets().forEach(function (sheet) {
      pages = pages.concat(layoutSheet(sheet, opts));
    });

    var total = pages.length;
    pages.forEach(function (page, index) {
      page.pageNumber = index + 1;
      page.totalPages = total;
      page.footerText = t("pageLabel", { n: index + 1, total: total });
    });

    return pages;
  }

  /* ============================== الرسم ============================== */

  function setCanvasFont(ctx, weight, size) {
    ctx.font = weight + " " + size + "px " + FONT_STACK;
  }

  function ellipsize(ctx, text, maxWidth) {
    if (ctx.measureText(text).width <= maxWidth) return text;
    var output = String(text);
    while (output.length > 1 && ctx.measureText(output + "…").width > maxWidth) {
      output = output.slice(0, -1);
    }
    return output + "…";
  }

  function drawCellText(ctx, page, lines, from, to, x, width, top, height, align, color, bold) {
    var padX = page.padX;
    var padY = page.padY;
    var lineH = page.lineH;

    ctx.save();
    ctx.beginPath();
    ctx.rect(x, top, width, height);
    ctx.clip();
    setCanvasFont(ctx, bold ? "700" : "400", page.fontPx);
    ctx.fillStyle = color;
    ctx.textBaseline = "middle";

    var textX;
    if (align === "center") {
      ctx.textAlign = "center";
      textX = x + width / 2;
    } else if (page.dir === "rtl") {
      ctx.textAlign = "right";
      textX = x + width - padX;
    } else {
      ctx.textAlign = "left";
      textX = x + padX;
    }

    var last = Math.min(to, lines.length);
    var visible = Math.max(1, last - from);
    var blockTop = top + Math.max(padY, (height - visible * lineH) / 2);
    for (var i = from; i < last; i++) {
      var lineY = blockTop + (i - from) * lineH + lineH / 2;
      if (lineY > top + height) break;
      ctx.fillText(lines[i], textX, lineY);
    }
    ctx.restore();
  }

  function drawGrid(ctx, page, tableX, tableTop, tableBottom) {
    var left = tableX;
    var right = tableX + page.tableW;

    ctx.strokeStyle = "#d9e2ec";
    ctx.lineWidth = 1;
    ctx.beginPath();

    var x = left;
    for (var i = 0; i <= page.widths.length; i++) {
      ctx.moveTo(Math.round(x) + 0.5, tableTop);
      ctx.lineTo(Math.round(x) + 0.5, tableBottom);
      if (i < page.widths.length) x += page.widths[i];
    }

    var y = tableTop;
    if (page.showHeader) {
      y += page.headerH;
      ctx.moveTo(left, Math.round(y) + 0.5);
      ctx.lineTo(right, Math.round(y) + 0.5);
    }
    page.rows.forEach(function (part) {
      y += part.height;
      ctx.moveTo(left, Math.round(y) + 0.5);
      ctx.lineTo(right, Math.round(y) + 0.5);
    });

    ctx.stroke();

    ctx.strokeStyle = "#b9c8d9";
    ctx.strokeRect(
      Math.round(left) + 0.5,
      Math.round(tableTop) + 0.5,
      Math.round(page.tableW),
      Math.round(tableBottom - tableTop)
    );
  }

  function drawPage(ctx, page) {
    var pageW = page.pageW;
    var pageH = page.pageH;
    var margin = page.margin;

    function columnX(index) {
      if (page.dir === "rtl") {
        var right = pageW - margin;
        for (var i = 0; i < index; i++) right -= page.widths[i];
        return right - page.widths[index];
      }
      var left = margin;
      for (var j = 0; j < index; j++) left += page.widths[j];
      return left;
    }

    ctx.save();
    ctx.direction = page.dir;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, pageW, pageH);

    // عنوان الورقة أعلى الصفحة
    var titleSize = Math.max(10, page.fontPx * 1.05);
    setCanvasFont(ctx, "700", titleSize);
    ctx.fillStyle = "#0f2942";
    ctx.textBaseline = "middle";
    ctx.textAlign = page.dir === "rtl" ? "right" : "left";
    var titleX = page.dir === "rtl" ? pageW - margin : margin;
    var titleY = margin + page.titleH / 2;
    ctx.fillText(ellipsize(ctx, page.sheetName, pageW - margin * 2 - 8), titleX, titleY);

    var tableX = page.dir === "rtl" ? pageW - margin - page.tableW : margin;
    var tableTop = margin + page.titleH;
    var y = tableTop;

    // صف العناوين
    if (page.showHeader) {
      ctx.fillStyle = "#0f2942";
      ctx.fillRect(tableX, y, page.tableW, page.headerH);

      var headerX = tableX;
      for (var c = 0; c < page.widths.length; c++) {
        headerX = columnX(c);
        drawCellText(
          ctx,
          page,
          page.headerLines[c],
          0,
          page.headerLines[c].length,
          headerX,
          page.widths[c],
          y,
          page.headerH,
          "center",
          "#ffffff",
          true
        );
      }
      y += page.headerH;
    }

    var bodyTop = y;

    // الصفوف
    page.rows.forEach(function (part) {
      if (page.zebra && part.row.index % 2 === 1) {
        ctx.fillStyle = "#f3f7fb";
        ctx.fillRect(tableX, y, page.tableW, part.height);
      }

      var cellX = tableX;
      for (var i = 0; i < page.widths.length; i++) {
        cellX = columnX(i);
        drawCellText(
          ctx,
          page,
          part.row.lines[i],
          part.from,
          part.to,
          cellX,
          page.widths[i],
          y,
          part.height,
          page.numeric[i] ? "center" : "start",
          "#1e293b",
          false
        );
      }
      y += part.height;
    });

    var tableBottom = y;
    drawGrid(ctx, page, tableX, tableTop, tableBottom);

    // الفوتر: رقم الصفحة
    var footerTop = pageH - margin - page.footerH;
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(margin, Math.round(footerTop) + 0.5);
    ctx.lineTo(pageW - margin, Math.round(footerTop) + 0.5);
    ctx.stroke();

    setCanvasFont(ctx, "600", Math.max(8, page.fontPx * 0.78));
    ctx.fillStyle = "#64748b";
    ctx.textAlign = "center";
    ctx.fillText(page.footerText, pageW / 2, footerTop + page.footerH / 2 + 1);

    ctx.restore();
  }

  function renderPageToCanvas(page, scale) {
    var canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(page.pageW * scale));
    canvas.height = Math.max(1, Math.round(page.pageH * scale));
    var ctx = canvas.getContext("2d");
    ctx.scale(scale, scale);
    drawPage(ctx, page);
    return canvas;
  }

  function canvasToBlob(canvas, type, quality) {
    return new Promise(function (resolve, reject) {
      canvas.toBlob(
        function (blob) {
          if (blob) resolve(blob);
          else reject(new Error("Canvas export failed"));
        },
        type,
        quality
      );
    });
  }

  /* ============================ المعاينة ============================ */

  function updatePageCount() {
    if (!el.pageCount) return;
    el.pageCount.textContent = state.pages.length
      ? countLabel("page", state.pages.length)
      : "";
  }

  function renderEmpty() {
    if (!el.pages) return;
    el.pages.innerHTML = "";
    el.pages.appendChild(el.empty);
    el.empty.hidden = false;
    if (el.pageCount) el.pageCount.textContent = "";
    if (el.previewLimit) {
      el.previewLimit.hidden = true;
      el.previewLimit.textContent = "";
    }
  }

  function renderPreview(token) {
    if (!el.pages) return;
    if (!state.pages.length) {
      renderEmpty();
      return;
    }
    if (token && token !== state.renderToken) return;

    el.pages.innerHTML = "";
    el.empty.hidden = true;

    var limit = Math.min(state.pages.length, PREVIEW_LIMIT);
    var fragment = document.createDocumentFragment();

    for (var i = 0; i < limit; i++) {
      var page = state.pages[i];
      var scale = page.pageW > 1000 ? 0.9 : 1.25;

      var wrap = document.createElement("div");
      wrap.className = "xp-sheet-wrap";

      var frame = document.createElement("div");
      frame.className = "xp-sheet";
      frame.appendChild(renderPageToCanvas(page, scale));

      var label = document.createElement("span");
      label.className = "xp-sheet-label";
      label.textContent = t("pageLabel", {
        n: page.pageNumber,
        total: page.totalPages,
      });

      wrap.appendChild(frame);
      wrap.appendChild(label);
      fragment.appendChild(wrap);
    }

    el.pages.appendChild(fragment);
    el.pages.style.direction = state.pages[0] ? state.pages[0].dir : "ltr";

    if (el.previewLimit) {
      if (state.pages.length > limit) {
        el.previewLimit.hidden = false;
        el.previewLimit.textContent = t("pagesLimited", {
          n: limit,
          total: state.pages.length,
        });
      } else {
        el.previewLimit.hidden = true;
        el.previewLimit.textContent = "";
      }
    }
  }

  function rebuild(immediate) {
    if (!state.sheets.length) {
      renderEmpty();
      return;
    }

    window.clearTimeout(state.rebuildTimer);
    state.rebuildTimer = window.setTimeout(
      function () {
        var token = ++state.renderToken;
        setStatus(t("building"));

        fontsReady().then(function () {
          if (token !== state.renderToken) return;
          try {
            state.pages = buildLayout();
            renderPreview(token);
            updatePageCount();
            if (state.pages.length) {
              setStatus(t("statusReady", { pages: countLabel("page", state.pages.length) }));
            } else {
              setStatus(t("emptyWorkbook"), "error");
            }
          } catch (error) {
            console.error(error);
            setStatus(t("layoutError"), "error");
          }
        });
      },
      immediate ? 0 : 170
    );
  }

  function resetFile() {
    state.renderToken++;
    window.clearTimeout(state.rebuildTimer);
    state.file = null;
    state.sheets = [];
    state.pages = [];
    state.sheetKey = "all";
    state.suggestion = null;
    state.touched = false;

    if (el.fileInput) el.fileInput.value = "";
    if (el.drop) el.drop.hidden = false;
    if (el.fileInfo) el.fileInfo.hidden = true;
    if (el.options) el.options.hidden = true;
    if (el.suggest) el.suggest.hidden = true;
    if (el.sheet) el.sheet.innerHTML = "";
    if (el.download) el.download.disabled = false;

    setProgress(null);
    setStatus("");
    renderEmpty();
  }

  /* ============================ تصدير PDF ============================ */

  function checkedValue(name, fallback) {
    var input = document.querySelector('input[name="' + name + '"]:checked');
    return input ? input.value : fallback;
  }

  function syncControls() {
    $$('input[name="xpPaper"]').forEach(function (input) {
      input.checked = input.value === state.layout.paper;
    });
    $$('input[name="xpOrientation"]').forEach(function (input) {
      input.checked = input.value === state.layout.orientation;
    });
    if (el.direction) el.direction.value = state.layout.dir;
    if (el.margins) el.margins.value = state.layout.margins;
    if (el.font) el.font.value = state.layout.fontSize;
    if (el.fitAll) el.fitAll.checked = state.layout.fitAll;
    if (el.repeatHeader) el.repeatHeader.checked = state.layout.repeatHeader;
    if (el.zebra) el.zebra.checked = state.layout.zebra;
  }

  function pdfTitle() {
    var parts = [];
    if (state.file) parts.push(state.file.name.replace(/\.[^.]+$/, ""));
    if (state.sheetKey !== "all") {
      var sheet = state.sheets[parseInt(state.sheetKey, 10)];
      if (sheet) parts.push(sheet.name);
    }
    parts.push(paperLabel(state.layout.paper));
    parts.push(orientationLabel(state.layout.orientation));
    return parts.join(" — ");
  }

  function pdfFileName() {
    var base = state.file ? state.file.name.replace(/\.[^.]+$/, "") : "excel";
    if (state.sheetKey !== "all") {
      var sheet = state.sheets[parseInt(state.sheetKey, 10)];
      if (sheet) base += "-" + sheet.name;
    }
    base +=
      "-" +
      paperLabel(state.layout.paper) +
      "-" +
      (state.layout.orientation === "landscape" ? "landscape" : "portrait");
    base = String(base)
      .replace(/[\\/:*?"<>|]+/g, "-")
      .replace(/\s+/g, " ")
      .trim();
    return (base || "excel") + ".pdf";
  }

  function downloadBlob(blob, fileName) {
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.rel = "noopener";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 5000);
  }

  async function exportPdf() {
    if (!state.pages.length) {
      toast(t("noFile"), "error");
      return;
    }
    if (state.exporting) return;

    state.exporting = true;
    el.download.disabled = true;
    setProgress(0);
    setStatus(t("preparingLib"));

    try {
      await ensurePdfLib();
      var PDFLib = window.PDFLib;
      var doc = await PDFLib.PDFDocument.create();
      doc.setTitle(pdfTitle());
      doc.setCreator("Mr/ Karim Osama — Excel to PDF");
      doc.setProducer("Mr/ Karim Osama");
      doc.setSubject("Formatted Excel table exported from the browser");

      var pages = state.pages;

      for (var i = 0; i < pages.length; i++) {
        var page = pages[i];
        setStatus(t("rendering", { n: i + 1, total: pages.length }));
        setProgress(Math.round((i / pages.length) * 80));
        await tick();

        var baseScale = EXPORT_DPI / 96;
        var scale = page.pageW > 1200 ? baseScale * 0.86 : baseScale;
        var canvas = renderPageToCanvas(page, scale);
        var blob = await canvasToBlob(canvas, "image/jpeg", 0.93);
        canvas.width = 0;
        canvas.height = 0;

        var bytes = new Uint8Array(await blob.arrayBuffer());
        var image = await doc.embedJpg(bytes);

        var width = page.pageW * 0.75;
        var height = page.pageH * 0.75;
        var pdfPage = doc.addPage([width, height]);
        pdfPage.drawImage(image, { x: 0, y: 0, width: width, height: height });
      }

      setStatus(t("exporting"));
      setProgress(90);
      await tick();

      var pdfBytes = await doc.save();
      setProgress(100);

      var pdfBlob = new Blob([pdfBytes], { type: "application/pdf" });
      downloadBlob(pdfBlob, pdfFileName());

      var message = t("exportDone", { size: formatSize(pdfBlob.size) });
      setStatus(message, "ok");
      toast(message, "success");

      track("Excel_PDF_Export", {
        pages: pages.length,
        paper: state.layout.paper,
        orientation: state.layout.orientation,
        size_kb: Math.round(pdfBlob.size / 1024),
      });
    } catch (error) {
      console.error(error);
      setStatus(t("exportError"), "error");
      toast(t("exportError"), "error");
    } finally {
      state.exporting = false;
      if (el.download) el.download.disabled = false;
      setProgress(null);
    }
  }

  /* ============================== اللغة ============================== */

  function applyTexts() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
    document.title = t("htmlTitle");

    $$("[data-i18n]").forEach(function (node) {
      node.textContent = t(node.getAttribute("data-i18n"));
    });

    $$("[data-i18n-aria]").forEach(function (node) {
      node.setAttribute("aria-label", t(node.getAttribute("data-i18n-aria")));
    });

    if (el.langToggleLabel) {
      el.langToggleLabel.textContent = state.lang === "ar" ? "English" : "العربية";
    }
    if (el.langToggle) {
      el.langToggle.setAttribute("aria-label", t("toggleAria"));
    }

    updateFileInfo();

    if (state.sheets.length) {
      renderSheetSelect();
      updateSuggestionUI();
    }

    updatePageCount();
  }

  function setLanguage(lang) {
    state.lang = lang === "en" ? "en" : "ar";
    try {
      window.localStorage.setItem(LANG_KEY, state.lang);
    } catch (e) {
      /* تجاهل */
    }
    applyTexts();
  }

  /* ============================== التهيئة ============================== */

  function cacheElements() {
    el.langToggle = document.getElementById("xpLangToggle");
    el.langToggleLabel = document.getElementById("xpLangToggleLabel");
    el.drop = document.getElementById("xpDrop");
    el.fileInput = document.getElementById("xpFile");
    el.fileInfo = document.getElementById("xpFileInfo");
    el.fileName = document.getElementById("xpFileName");
    el.fileMeta = document.getElementById("xpFileMeta");
    el.changeFile = document.getElementById("xpChangeFile");
    el.removeFile = document.getElementById("xpRemoveFile");
    el.options = document.getElementById("xpOptions");
    el.sheet = document.getElementById("xpSheet");
    el.direction = document.getElementById("xpDirection");
    el.margins = document.getElementById("xpMargins");
    el.font = document.getElementById("xpFont");
    el.fitAll = document.getElementById("xpFitAll");
    el.repeatHeader = document.getElementById("xpRepeatHeader");
    el.zebra = document.getElementById("xpZebra");
    el.suggest = document.getElementById("xpSuggest");
    el.suggestChip = document.getElementById("xpSuggestChip");
    el.suggestReason = document.getElementById("xpSuggestReason");
    el.applySuggest = document.getElementById("xpApplySuggest");
    el.download = document.getElementById("xpDownload");
    el.progress = document.getElementById("xpProgress");
    el.status = document.getElementById("xpStatus");
    el.pages = document.getElementById("xpPages");
    el.empty = document.getElementById("xpEmpty");
    el.pageCount = document.getElementById("xpPageCount");
    el.previewLimit = document.getElementById("xpPreviewLimit");
    el.toast = document.getElementById("xpToast");
    el.year = document.getElementById("xpYear");
  }

  function onLayoutChange(event) {
    if (!state.sheets.length) return;

    state.layout.paper = checkedValue("xpPaper", "a4");
    state.layout.orientation = checkedValue("xpOrientation", "portrait");
    state.layout.dir = el.direction.value;
    state.layout.margins = el.margins.value;
    state.layout.fontSize = el.font.value;
    state.layout.fitAll = el.fitAll.checked;
    state.layout.repeatHeader = el.repeatHeader.checked;
    state.layout.zebra = el.zebra.checked;
    state.touched = true;

    updateSuggestionUI();
    rebuild();

    var target = event && event.target;
    if (target && (target.type === "radio" || target.tagName === "SELECT")) {
      track("Excel_PDF_Layout_Change", {
        paper: state.layout.paper,
        orientation: state.layout.orientation,
        margins: state.layout.margins,
        font: state.layout.fontSize,
        direction: state.layout.dir,
        fit_all: state.layout.fitAll ? 1 : 0,
      });
    }
  }

  function bindEvents() {
    if (el.langToggle) {
      el.langToggle.addEventListener("click", function () {
        setLanguage(state.lang === "ar" ? "en" : "ar");
        if (state.pages.length) rebuild(true);
      });
    }

    // رفع الملف
    if (el.drop) {
      el.drop.addEventListener("click", function (event) {
        if (event.target === el.fileInput) return;
        el.fileInput.click();
      });

      el.drop.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
          event.preventDefault();
          el.fileInput.click();
        }
      });

      ["dragenter", "dragover"].forEach(function (type) {
        el.drop.addEventListener(type, function (event) {
          event.preventDefault();
          event.stopPropagation();
          el.drop.classList.add("is-drag");
        });
      });

      ["dragleave", "dragend"].forEach(function (type) {
        el.drop.addEventListener(type, function (event) {
          event.preventDefault();
          el.drop.classList.remove("is-drag");
        });
      });

      el.drop.addEventListener("drop", function (event) {
        event.preventDefault();
        event.stopPropagation();
        el.drop.classList.remove("is-drag");
        var files = event.dataTransfer && event.dataTransfer.files;
        if (files && files.length) handleFile(files[0]);
      });
    }

    on(el.fileInput, "change", function () {
      var file = el.fileInput.files && el.fileInput.files[0];
      el.fileInput.value = "";
      if (file) handleFile(file);
    });

    on(el.changeFile, "click", function () {
      if (el.fileInput) el.fileInput.click();
    });

    on(el.removeFile, "click", resetFile);

    on(el.sheet, "change", function () {
      state.sheetKey = el.sheet.value;
      computeSuggestion();
      if (!state.touched) applySuggestion(true);
      rebuild(true);
      track("Excel_PDF_Sheet_Select", { sheets: state.sheetKey === "all" ? "all" : 1 });
    });

    $$('input[name="xpPaper"], input[name="xpOrientation"]').forEach(function (input) {
      input.addEventListener("change", onLayoutChange);
    });

    [el.direction, el.margins, el.font].forEach(function (select) {
      on(select, "change", onLayoutChange);
    });

    [el.fitAll, el.repeatHeader, el.zebra].forEach(function (toggle) {
      on(toggle, "change", onLayoutChange);
    });

    on(el.applySuggest, "click", function () {
      applySuggestion(false);
      rebuild(true);
    });

    on(el.download, "click", exportPdf);

    if (el.year) el.year.textContent = new Date().getFullYear();
  }

  function init() {
    cacheElements();

    try {
      if (window.localStorage.getItem(LANG_KEY) === "en") state.lang = "en";
    } catch (e) {
      /* تجاهل */
    }

    applyTexts();
    bindEvents();
    syncControls();
    renderEmpty();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
