/* ==========================================================================
   مستشار طباعة Excel الذكي إلى PDF — يعمل 100% داخل المتصفح
   --------------------------------------------------------------------------
   - قراءة ملفات Excel وCSV (xlsx / xls / xlsm / ods / csv) محليًا عبر SheetJS.
   - تحليل شامل لعدد الأوراق والصفوف والأعمدة والخلايا الممتلئة وطول النصوص.
   - محرك اقتراح متعدد الأشكال يختبر عدة تخطيطات طباعة فعلية (A4 طولي/عرضي،
     تقسيم ذكي للأعمدة مع تثبيت العمود الأول، A3 عرضي، وضع موفّر للورق والحبر،
     أو بطاقات السجلات للنصوص الطويلة) ويعرض عدد الصفحات ودرجة الوضوح لكل خيار.
   - معاينة فورية صفحة بصفحة (سريعة حتى لملفات بمئات الصفحات) + تصدير PDF جاهز للطباعة.
   ========================================================================== */
(function () {
  "use strict";

  var WA_NUMBER = "201158430402";
  var MAX_FILE_BYTES = 50 * 1024 * 1024;
  var MM = 96 / 25.4;
  var PAPER = {
    a4: { w: 210, h: 297, label: "A4" },
    a3: { w: 297, h: 420, label: "A3" }
  };
  var MARGINS = { tight: 6, narrow: 9, normal: 14, wide: 20 };
  var FONT_PT = { xs: 7, small: 8, normal: 9.5, large: 11 };
  var FONT_STACK = "Cairo, 'Segoe UI', Tahoma, Arial, sans-serif";
  var THEMES = {
    navy: {
      title: "#0f2942",
      headerBg: "#0f2942",
      headerText: "#ffffff",
      freezeBg: "#eef5ff",
      freezeLine: "#2563eb",
      zebra: "#f3f7fb",
      text: "#1e293b",
      grid: "#d5e0ec",
      border: "#94a3b8",
      cardHeadBg: "#0f2942",
      cardHeadText: "#ffffff",
      cardBorder: "#cbd5e1",
      cardLabel: "#475569",
      footer: "#64748b"
    },
    ink: {
      title: "#111827",
      headerBg: "#e5e7eb",
      headerText: "#111827",
      freezeBg: "#f3f4f6",
      freezeLine: "#374151",
      zebra: "#f9fafb",
      text: "#111827",
      grid: "#d1d5db",
      border: "#4b5563",
      cardHeadBg: "#e5e7eb",
      cardHeadText: "#111827",
      cardBorder: "#9ca3af",
      cardLabel: "#374151",
      footer: "#4b5563"
    },
    emerald: {
      title: "#14532d",
      headerBg: "#166534",
      headerText: "#ffffff",
      freezeBg: "#f0fdf4",
      freezeLine: "#16a34a",
      zebra: "#f0fdf4",
      text: "#1e293b",
      grid: "#cce8d5",
      border: "#86efac",
      cardHeadBg: "#166534",
      cardHeadText: "#ffffff",
      cardBorder: "#bbf7d0",
      cardLabel: "#166534",
      footer: "#4b5563"
    }
  };

  var I18N = {
    ar: {
      excelKicker: "مستشار طباعة Excel إلى PDF",
      excelTitle: "قراءة ملفات Excel الكبيرة واقتراح أفضل أشكال الطباعة",
      excelSubtitle:
        "ارفع ملف Excel أو CSV مهما كان عدد أعمدته أو خلاياه، وستحلل الأداة حجم الجدول وكثافة النصوص وتقترح لك عدة أشكال طباعة عملية (A4 عرضي، تقسيم ذكي للأعمدة مع تثبيت العمود الأول، A3 عريض، توفير الورق، أو بطاقات السجلات) مع معاينة حية وتصدير PDF فوري داخل المتصفح.",
      excelDropTitle: "اسحب ملف Excel أو CSV هنا أو اضغط للاختيار",
      excelDropHint: "يدعم xlsx • xls • xlsm • ods • csv — حتى 50 ميجابايت",
      excelChangeFile: "تغيير الملف",
      excelDiagKicker: "تحليل بنية الملف",
      excelPropKicker: "اقتراحات ذكية حسب حجم ملفك",
      excelPropTitle: "اختر شكل الطباعة الأنسب",
      excelSheetLabel: "ورقة العمل:",
      excelAllSheets: "كل أوراق العمل ({n})",
      excelCustomTitle: "تخصيص دقيق (اختياري)",
      excelModeLabel: "أسلوب توزيع الأعمدة",
      excelModeFit: "ملاءمة كل الأعمدة في عرض الورقة",
      excelModeSplit: "تقسيم الأعمدة على صفحات (مع تثبيت العمود الأول)",
      excelModeCards: "بطاقات السجلات (للجداول العريضة والنصوص الطويلة)",
      excelFreezeLabel: "تثبيت الأعمدة الأولى عند التقسيم",
      excelFreeze0: "بدون تثبيت",
      excelFreeze1: "تثبيت أول عمود (الاسم / الكود)",
      excelFreeze2: "تثبيت أول عمودين",
      excelPaperLabel: "مقاس الورق",
      excelOrientLabel: "اتجاه الورق",
      excelPortrait: "طولي",
      excelLandscape: "عرضي",
      excelFontLabel: "حجم الخط",
      excelFontXs: "مضغوط جدًا (7pt)",
      excelFontSm: "صغير (8pt)",
      excelFontMd: "عادي (9.5pt)",
      excelFontLg: "كبير (11pt)",
      excelMarginLabel: "الهوامش",
      excelMarginTight: "ضيقة جدًا (6 مم)",
      excelMarginNarrow: "ضيقة (9 مم)",
      excelMarginNormal: "عادية (14 مم)",
      excelMarginWide: "واسعة (20 مم)",
      excelThemeLabel: "نمط الطباعة",
      excelThemeNavy: "رسمي كحلي",
      excelThemeInk: "توفير الحبر (أبيض وأسود)",
      excelThemeEmerald: "أخضر إكسل",
      excelDirLabel: "اتجاه الجدول",
      excelDirAuto: "تلقائي حسب النص",
      excelDirRtl: "عربي (RTL)",
      excelDirLtr: "إنجليزي (LTR)",
      excelRepeatHeader: "تكرار صف العناوين في كل صفحة",
      excelZebra: "تلوين الصفوف المتبادلة (Zebra)",
      excelRowNums: "إضافة عمود تسلسل الصفوف (#)",
      excelDense: "وضع كثيف لتقليل عدد الأوراق",
      excelGrid: "إظهار خطوط الشبكة بين الخلايا",
      excelPreviewTitle: "معاينة الطباعة الحية",
      excelZoomIn: "تكبير",
      excelZoomOut: "ملاءمة العرض",
      excelRun: "تصدير ملف PDF للطباعة",
      excelCancel: "إلغاء التصدير",
      excelStatLayout: "شكل الطباعة",

      metricSheets: "أوراق العمل",
      metricRows: "الصفوف",
      metricCols: "الأعمدة",
      metricCells: "خلايا ممتلئة",
      metricAvgLen: "متوسط طول الخلية",
      charsUnit: "{n} حرف",

      tierSmall: "ملف خفيف",
      tierMedium: "ملف متوسط",
      tierLarge: "ملف كبير وكثيف",
      tierHuge: "ملف ضخم (خلايا كثيرة جدًا)",

      diagTitle: "ملخص «{name}» — {rows} صف × {cols} عمود",
      diagNoteSmall:
        "حجم الجدول مريح ({cells} خلية)؛ يمكنك الطباعة مباشرة على A4 طولي بخط واضح وكبير.",
      diagNoteMedium:
        "الملف متوسط الحجم ({cols} عمودًا و{cells} خلية)؛ نقترح العرض الأفقي لـ A4 لمنع ضغط الأعمدة مع بدائل لتقليل الورق.",
      diagNoteLarge:
        "هذا الملف كبير ({cols} عمودًا و{cells} خلية ممتلئة)؛ ضغطه في صفحة طولية سيصغّر الخط جدًا — اختر من الاقتراحات بالأسفل بين تقسيم الأعمدة مع تثبيت «{keyCol}» أو مقاس A3 العريض أو وضع توفير الورق.",
      diagNoteHuge:
        "ملف ضخم جدًا ({rows} صفًا، {cols} عمودًا، {cells} خلية)! أفضل طباعة واضحة تكون عبر تقسيم الأعمدة مع تثبيت «{keyCol}» على A4 أو طباعة A3 عريضة، ويمكنك استخدام الوضع الكثيف لتقليل عدد الأوراق المطبوعة.",
      diagNoteLongText:
        " لاحظنا أيضًا وجود خلايا نصية طويلة (حتى {maxLen} حرفًا)، لذلك أضفنا خيار «بطاقات السجلات» لعرض كل صف بوضوح تام دون قص أو تداخل.",

      badgeBest: "الأنسب لملفك ★",
      badgeA4Clear: "أوضح طباعة A4",
      badgeWideA3: "كل الأعمدة في ورقة",
      badgeSaver: "أقل عدد أوراق",
      badgeCards: "مثالي للنصوص الطويلة",
      badgeStandard: "مريح للقراءة",

      propA4PortraitTitle: "A4 طولي قياسي ومريح",
      propA4PortraitReason:
        "يناسب {cols} عمودًا بخط كبير ومريح للقراءة، ومثالي للتقارير والمرفقات الرسمية.",
      propA4LandFitTitle: "A4 عرضي — كامل الأعمدة",
      propA4LandFitReason:
        "يجمع جميع الأعمدة ({cols}) في عرض ورقة A4 أفقية واحدة دون تقسيم الأعمدة.",
      propA4SplitTitle: "تقسيم ذكي على A4 + تثبيت العمود الأول",
      propA4SplitReason:
        "يقسّم {cols} عمودًا إلى {bands} مجموعات واضحة على A4 عرضي مع تكرار عمود «{keyCol}» في كل صفحة لطباعة واضحة على أي طابعة عادية.",
      propA3FitTitle: "A3 عرضي واسع (بدون تقسيم)",
      propA3FitReason:
        "مقاس A3 الأفقي يضاعف عرض الورقة ليجمع {cols} عمودًا معًا بخط مقروء — ممتاز لمكاتب الطباعة.",
      propCompactTitle: "مضغوط موفّر للورق والحبر",
      propCompactReason:
        "هوامش ضيقة وخط مضغوط واضح ونمط أبيض وأسود لتقليل عدد الأوراق المطبوعة وتوفير الحبر مع الملفات الكثيفة ({cells} خلية).",
      propCardsTitle: "بطاقات السجلات العمودية",
      propCardsReason:
        "يحوّل كل صف إلى بطاقة منظّمة (العنوان : القيمة) على A4 طولي — يمنع تداخل الخلايا النصية الطويلة في الجداول العريضة.",

      chipPages: "{n} صفحة",
      chipBands: "{n} مجموعات أعمدة",
      chipFontPt: "خط فعلي {pt}pt",
      chipReadExcellent: "وضوح ممتاز",
      chipReadGood: "وضوح جيد",
      chipReadCompact: "خط مضغوط",

      liveSpecsFmt: "{paper} {orient} • {pages} صفحة • خط فعلي {pt}pt{bands}",
      liveBandsFmt: " • {n} مجموعات أعمدة",
      bandHeaderFmt: "مجموعة الأعمدة {i} من {n}",
      pageFooterFmt: "صفحة {i} من {n}",
      recordCardTitle: "السجل #{n}",
      readWarnSmallFont:
        "تنبيه وضوح: حجم الخط الفعلي انخفض إلى {pt}pt بسبب كثرة الأعمدة ({cols}). لطباعة أوضح اختر «تقسيم الأعمدة مع تثبيت العمود الأول» أو «مقاس A3 عرضي» أو «بطاقات السجلات».",
      readWarnManyPages:
        "ملاحظة: التخطيط الحالي ينتج {n} صفحة — يمكنك تفعيل «وضع كثيف لتقليل عدد الأوراق» أو اختيار بطاقة «مضغوط موفّر للورق» لتقليل الورق.",

      errUnsupported: "صيغة الملف غير مدعومة. ارفع xlsx أو xls أو xlsm أو ods أو csv.",
      errTooBig: "حجم الملف أكبر من 50 ميجابايت.",
      errEmpty: "لم نجد خلايا بيانات صالحة داخل هذا الملف.",
      errRead: "تعذّر قراءة ملف Excel — تأكد أنه سليم وغير محمي بكلمة مرور.",
      errLib: "تعذّر تحميل مكتبة قراءة Excel أو إنشاء PDF.",
      errExport: "حدث خطأ أثناء إنشاء ملف PDF. جرّب تحديد ورقة عمل واحدة أو إعادة المحاولة.",
      statusLoadingLib: "جارٍ تجهيز محرك قراءة Excel…",
      statusReading: "جارٍ قراءة وتحليل خلايا الملف…",
      statusRendering: "جارٍ تجهيز الصفحة {i} من {n} للطباعة…",
      statusSaving: "جارٍ حفظ وتجميع ملف PDF النهائي…",
      statusCancelled: "تم إلغاء التصدير.",
      resultText: "تم إنشاء ملف PDF جاهز للطباعة بنجاح ({pages} صفحة • {layout}).",
      toastApplied: "تم تطبيق شكل الطباعة المقترح.",
      toastExportDone: "تم تجهيز ملف PDF بنجاح ({size}).",
      waMsgExcel:
        "مرحبًا أستاذ كريم، استخدمت أداة طباعة ملفات Excel إلى PDF وأحتاج مساعدة في تنسيق جدول كبير للطباعة."
    },
    en: {
      excelKicker: "Smart Excel to PDF Print Advisor",
      excelTitle: "Read large Excel workbooks & suggest the best print layouts",
      excelSubtitle:
        "Upload any Excel or CSV file regardless of column or cell count. The tool analyzes table geometry and text density, then suggests practical print styles (A4 landscape, smart column splitting with frozen key column, wide A3, paper-saver, or record cards) with live preview and instant PDF export inside your browser.",
      excelDropTitle: "Drop an Excel or CSV file here or click to choose",
      excelDropHint: "Supports xlsx • xls • xlsm • ods • csv — up to 50 MB",
      excelChangeFile: "Change file",
      excelDiagKicker: "Workbook structure analysis",
      excelPropKicker: "Smart print layouts tailored to your file",
      excelPropTitle: "Choose the print layout that fits best",
      excelSheetLabel: "Worksheet:",
      excelAllSheets: "All worksheets ({n})",
      excelCustomTitle: "Fine-tune layout (optional)",
      excelModeLabel: "Column distribution mode",
      excelModeFit: "Fit all columns across one page width",
      excelModeSplit: "Split columns across pages (freeze key column)",
      excelModeCards: "Record cards (ideal for wide / text-heavy rows)",
      excelFreezeLabel: "Freeze leading column(s) when splitting",
      excelFreeze0: "No frozen column",
      excelFreeze1: "Freeze 1st column (Name / ID)",
      excelFreeze2: "Freeze first 2 columns",
      excelPaperLabel: "Paper size",
      excelOrientLabel: "Orientation",
      excelPortrait: "Portrait",
      excelLandscape: "Landscape",
      excelFontLabel: "Font size",
      excelFontXs: "Extra compact (7pt)",
      excelFontSm: "Small (8pt)",
      excelFontMd: "Normal (9.5pt)",
      excelFontLg: "Large (11pt)",
      excelMarginLabel: "Margins",
      excelMarginTight: "Ultra-tight (6 mm)",
      excelMarginNarrow: "Narrow (9 mm)",
      excelMarginNormal: "Normal (14 mm)",
      excelMarginWide: "Wide (20 mm)",
      excelThemeLabel: "Print theme",
      excelThemeNavy: "Classic Navy",
      excelThemeInk: "Ink-Saver (B&W)",
      excelThemeEmerald: "Excel Green",
      excelDirLabel: "Table direction",
      excelDirAuto: "Auto from content",
      excelDirRtl: "Arabic (RTL)",
      excelDirLtr: "English (LTR)",
      excelRepeatHeader: "Repeat header row on every page",
      excelZebra: "Zebra row striping",
      excelRowNums: "Show row numbers column (#)",
      excelDense: "Dense paper-saving spacing",
      excelGrid: "Show cell gridlines",
      excelPreviewTitle: "Live print preview",
      excelZoomIn: "Zoom in",
      excelZoomOut: "Fit width",
      excelRun: "Export print-ready PDF",
      excelCancel: "Cancel export",
      excelStatLayout: "Print layout",

      metricSheets: "Worksheets",
      metricRows: "Rows",
      metricCols: "Columns",
      metricCells: "Filled cells",
      metricAvgLen: "Avg cell length",
      charsUnit: "{n} chars",

      tierSmall: "Compact file",
      tierMedium: "Medium file",
      tierLarge: "Large dense file",
      tierHuge: "Very large (many cells)",

      diagTitle: "Profile of “{name}” — {rows} rows × {cols} cols",
      diagNoteSmall:
        "This sheet is compact ({cells} filled cells); A4 portrait gives crisp, generous readability.",
      diagNoteMedium:
        "Medium table ({cols} columns, {cells} cells); A4 landscape keeps columns uncramped with paper-saving alternatives below.",
      diagNoteLarge:
        "Large workbook ({cols} columns, {cells} filled cells). Fitting onto portrait A4 would make text tiny — choose from smart column splitting (freezing “{keyCol}”), wide A3 landscape, or high-density ink-saver below.",
      diagNoteHuge:
        "Huge spreadsheet ({rows} rows, {cols} columns, {cells} cells)! For the cleanest printout, split columns on A4 with “{keyCol}” frozen on every page, print on wide A3, or use the dense paper-saver mode.",
      diagNoteLongText:
        " Long text cells were also detected (up to {maxLen} chars), so a Record Cards layout is included to prevent squished paragraphs.",

      badgeBest: "Best fit ★",
      badgeA4Clear: "Clearest A4 print",
      badgeWideA3: "All cols together",
      badgeSaver: "Fewest sheets",
      badgeCards: "Best for long text",
      badgeStandard: "Easy reading",

      propA4PortraitTitle: "Standard A4 Portrait",
      propA4PortraitReason:
        "Fits {cols} columns with comfortable, legible text for standard reports and appendices.",
      propA4LandFitTitle: "A4 Landscape — All Columns",
      propA4LandFitReason:
        "Keeps all {cols} columns side-by-side on a single A4 landscape width without splitting.",
      propA4SplitTitle: "Smart A4 Split + Frozen Key Column",
      propA4SplitReason:
        "Splits {cols} columns into {bands} crisp A4 landscape bands while repeating “{keyCol}” on every page — ideal for standard A4 printers.",
      propA3FitTitle: "Wide A3 Landscape (No Split)",
      propA3FitReason:
        "A3 landscape doubles printable width so all {cols} columns stay together clearly — ideal for print shops.",
      propCompactTitle: "Compact Paper & Ink Saver",
      propCompactReason:
        "Tight margins, compact legible font, and grayscale ink-saver styling to minimize printed pages for dense data ({cells} cells).",
      propCardsTitle: "Vertical Record Cards",
      propCardsReason:
        "Turns each wide row into a structured Label : Value card on A4 portrait — eliminates squished text in wide sheets.",

      chipPages: "{n} pages",
      chipBands: "{n} col bands",
      chipFontPt: "Actual {pt}pt",
      chipReadExcellent: "Excellent clarity",
      chipReadGood: "Good clarity",
      chipReadCompact: "Compact text",

      liveSpecsFmt: "{paper} {orient} • {pages} pages • {pt}pt actual{bands}",
      liveBandsFmt: " • {n} column bands",
      bandHeaderFmt: "Column group {i} of {n}",
      pageFooterFmt: "Page {i} of {n}",
      recordCardTitle: "Record #{n}",
      readWarnSmallFont:
        "Readability notice: actual font size dropped to {pt}pt due to {cols} columns. For sharper printouts, try “Split columns + freeze 1st column”, “Wide A3”, or “Record cards”.",
      readWarnManyPages:
        "Note: this layout produces {n} pages — enable “Dense paper-saving spacing” or pick the “Compact Paper & Ink Saver” preset to cut sheet count.",

      errUnsupported: "Unsupported file format. Upload xlsx, xls, xlsm, ods, or csv.",
      errTooBig: "File is larger than 50 MB.",
      errEmpty: "No usable data cells were found in this file.",
      errRead: "Could not read this Excel file — make sure it is valid and not password-protected.",
      errLib: "Could not load the Excel or PDF library.",
      errExport: "Failed to build the PDF. Try selecting a single worksheet or retrying.",
      statusLoadingLib: "Loading Excel reader engine…",
      statusReading: "Reading and analyzing spreadsheet cells…",
      statusRendering: "Rendering page {i} of {n} for print…",
      statusSaving: "Assembling final PDF file…",
      statusCancelled: "Export cancelled.",
      resultText: "Print-ready PDF created successfully ({pages} pages • {layout}).",
      toastApplied: "Print layout applied.",
      toastExportDone: "PDF ready ({size}).",
      waMsgExcel:
        "Hello Mr. Karim, I used the Excel to PDF Smart Print tool and need help formatting a large table for printing."
    }
  };

  var state = {
    lang: "ar",
    file: null,
    sheets: [],
    sheetKey: "all",
    profile: null,
    proposals: [],
    activeProposalId: "",
    opts: {
      mode: "fit",
      freezeCols: 1,
      paper: "a4",
      orientation: "portrait",
      fontSize: "normal",
      margins: "normal",
      theme: "navy",
      dir: "auto",
      repeatHeader: true,
      zebra: true,
      rowNums: false,
      dense: false,
      grid: true
    },
    pages: [],
    layoutMeta: { effectiveFontPt: 9.5, maxBands: 1 },
    previewPage: 0,
    zoomed: false,
    exporting: false,
    cancelExport: false,
    result: null,
    rebuildTimer: 0
  };

  var els = {};
  var scriptPromises = {};
  var measureCanvas = document.createElement("canvas");
  var measureCtx = measureCanvas.getContext("2d");

  function t(key, vars) {
    var dict = I18N[state.lang] || I18N.ar;
    var text = dict[key] != null ? dict[key] : (I18N.ar[key] || key);
    if (vars) {
      text = String(text).replace(/\{(\w+)\}/g, function (m, k) {
        return vars[k] != null ? vars[k] : m;
      });
    }
    return text;
  }

  function fmtNum(n) {
    try {
      return Number(n).toLocaleString(state.lang === "ar" ? "ar-EG" : "en-US");
    } catch (e) {
      return String(n);
    }
  }

  function fmtBytes(bytes) {
    if (!bytes) return "0 KB";
    if (bytes < 1024 * 1024) return Math.max(1, Math.round(bytes / 1024)) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  }

  function notify(msg) {
    if (window.__pdfToolsBridge && typeof window.__pdfToolsBridge.toast === "function") {
      window.__pdfToolsBridge.toast(msg);
    }
  }

  function tick() {
    return new Promise(function (resolve) {
      window.setTimeout(resolve, 0);
    });
  }

  function sum(arr) {
    var s = 0;
    for (var i = 0; i < arr.length; i += 1) s += arr[i];
    return s;
  }

  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function loadScript(src) {
    if (scriptPromises[src]) return scriptPromises[src];
    scriptPromises[src] = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.onload = resolve;
      s.onerror = function () { reject(new Error("Failed to load " + src)); };
      document.head.appendChild(s);
    });
    return scriptPromises[src];
  }

  function ensureXLSX() {
    if (window.XLSX) return Promise.resolve(window.XLSX);
    return loadScript("vendor/xlsx.full.min.js").then(function () {
      if (!window.XLSX) throw new Error("XLSX unavailable");
      return window.XLSX;
    });
  }

  function ensurePdfLib() {
    if (window.PDFLib) return Promise.resolve(window.PDFLib);
    return loadScript("vendor/pdf-lib.min.js").then(function () {
      if (!window.PDFLib) throw new Error("PDFLib unavailable");
      return window.PDFLib;
    });
  }

  function fontsReady() {
    if (document.fonts && document.fonts.ready) {
      return document.fonts.ready.catch(function () { return null; });
    }
    return Promise.resolve();
  }

  /* ============================ قراءة وتحليل ملف Excel ============================ */
  function extOf(name) {
    var m = /\.([a-z0-9]+)$/i.exec(name || "");
    return m ? m[1].toLowerCase() : "";
  }

  function decodeCsv(buffer) {
    var bytes = new Uint8Array(buffer);
    var text = "";
    try {
      text = new TextDecoder("utf-8").decode(bytes);
    } catch (e) { text = ""; }
    if (text && text.indexOf("\uFFFD") === -1) return text.replace(/^\uFEFF/, "");
    try {
      return new TextDecoder("windows-1256").decode(bytes);
    } catch (e) {
      return text.replace(/^\uFEFF/, "");
    }
  }

  function cellToText(val) {
    if (val == null) return "";
    if (val instanceof Date) {
      try { return val.toISOString().slice(0, 10); } catch (e) { return String(val); }
    }
    return String(val).replace(/\r\n?/g, "\n").trim();
  }

  function isNumericStr(v) {
    var s = String(v == null ? "" : v)
      .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .trim();
    if (!s || !/\d/.test(s)) return false;
    var cleaned = s.replace(/[(),.%\-\u2013\u2014+\s\u00A0\u066B\u066C\u060C\u066A$€£¥]/g, "");
    return /^\d+$/.test(cleaned) || /^\d+\/\d+$/.test(cleaned) || /^\d+:\d+$/.test(cleaned);
  }

  function buildSheetModel(name, aoa) {
    if (!aoa || !aoa.length) return null;
    var rows = [];
    for (var r = 0; r < aoa.length; r += 1) {
      var raw = aoa[r] || [];
      var hasVal = false;
      for (var c = 0; c < raw.length; c += 1) {
        if (cellToText(raw[c]) !== "") { hasVal = true; break; }
      }
      if (hasVal) rows.push(raw);
    }
    if (!rows.length) return null;

    var cols = 0;
    for (var i = 0; i < rows.length; i += 1) {
      if (rows[i].length > cols) cols = rows[i].length;
    }
    while (cols > 0) {
      var used = false;
      for (var j = 0; j < rows.length; j += 1) {
        if (cellToText(rows[j][cols - 1]) !== "") { used = true; break; }
      }
      if (used) break;
      cols -= 1;
    }
    if (!cols) return null;

    var nonEmptyCells = 0;
    var totalChars = 0;
    var maxCellLen = 0;
    var lengths = [];
    var arabicCount = 0;
    var latinCount = 0;
    var sampleStep = Math.max(1, Math.ceil(rows.length / 260));

    var normalized = new Array(rows.length);
    for (var ri = 0; ri < rows.length; ri += 1) {
      var out = new Array(cols);
      var sampleRow = ri % sampleStep === 0;
      for (var ci = 0; ci < cols; ci += 1) {
        var txt = cellToText(rows[ri][ci]);
        out[ci] = txt;
        if (txt !== "") {
          nonEmptyCells += 1;
          var len = txt.length;
          totalChars += len;
          if (len > maxCellLen) maxCellLen = len;
          if (sampleRow) {
            lengths.push(len);
            arabicCount += (txt.match(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g) || []).length;
            latinCount += (txt.match(/[A-Za-z]/g) || []).length;
          }
        }
      }
      normalized[ri] = out;
    }

    lengths.sort(function (a, b) { return a - b; });
    var p90Len = lengths.length ? lengths[Math.min(lengths.length - 1, Math.floor(lengths.length * 0.9))] : 0;
    var avgLen = nonEmptyCells ? Math.round((totalChars / nonEmptyCells) * 10) / 10 : 0;
    var rtl = arabicCount > 0 && arabicCount >= latinCount * 0.55;

    /* فحص إن كان الصف الأول عناوين أو بيانات رقمية فقط */
    var headerless = true;
    var firstNonEmpty = 0;
    for (var h = 0; h < cols; h += 1) {
      var hv = normalized[0][h];
      if (!hv) continue;
      firstNonEmpty += 1;
      if (!isNumericStr(hv)) { headerless = false; break; }
    }
    if (!firstNonEmpty) headerless = false;

    var header;
    var data;
    if (headerless) {
      header = [];
      for (var k = 0; k < cols; k += 1) {
        header.push((state.lang === "ar" ? "عمود " : "Col ") + (k + 1));
      }
      data = normalized;
    } else {
      header = normalized[0];
      data = normalized.slice(1);
    }

    var numeric = [];
    var numericCols = 0;
    for (var nc = 0; nc < cols; nc += 1) {
      var numHits = 0;
      var checked = 0;
      var step = Math.max(1, Math.ceil(data.length / 120));
      for (var nr = 0; nr < data.length; nr += step) {
        var val = data[nr][nc];
        if (!val) continue;
        checked += 1;
        if (isNumericStr(val)) numHits += 1;
      }
      var isNum = checked > 0 && numHits / checked >= 0.7;
      numeric.push(isNum);
      if (isNum) numericCols += 1;
    }

    return {
      name: name || "Sheet",
      header: header,
      rows: data,
      cols: cols,
      nonEmptyCells: nonEmptyCells,
      avgLen: avgLen,
      p90Len: p90Len,
      maxCellLen: maxCellLen,
      rtl: rtl,
      numeric: numeric,
      numericRatio: cols ? numericCols / cols : 0,
      keyColName: header[0] || (state.lang === "ar" ? "العمود الأول" : "1st Column")
    };
  }

  function activeSheets() {
    if (!state.sheets.length) return [];
    if (state.sheetKey === "all") return state.sheets;
    var idx = parseInt(state.sheetKey, 10);
    return state.sheets[idx] ? [state.sheets[idx]] : state.sheets;
  }

  function analyzeActiveSheets() {
    var sheets = activeSheets();
    if (!sheets.length) return null;
    var totalRows = 0;
    var maxCols = 0;
    var nonEmptyCells = 0;
    var weightedLen = 0;
    var p90Len = 0;
    var maxCellLen = 0;
    var rtl = false;
    var keyColName = sheets[0].keyColName;

    sheets.forEach(function (s) {
      totalRows += s.rows.length;
      if (s.cols > maxCols) {
        maxCols = s.cols;
        keyColName = s.keyColName;
      }
      nonEmptyCells += s.nonEmptyCells;
      weightedLen += s.avgLen * s.nonEmptyCells;
      p90Len = Math.max(p90Len, s.p90Len);
      maxCellLen = Math.max(maxCellLen, s.maxCellLen);
      if (s.rtl) rtl = true;
    });

    var avgLen = nonEmptyCells ? Math.round((weightedLen / nonEmptyCells) * 10) / 10 : 0;
    var hasLongText = maxCellLen >= 70 || p90Len >= 34;

    var scaleTier = "small";
    if (maxCols >= 17 || nonEmptyCells >= 12000 || totalRows >= 600) {
      scaleTier = "huge";
    } else if (maxCols >= 11 || nonEmptyCells >= 2200 || totalRows >= 180) {
      scaleTier = "large";
    } else if (maxCols >= 7 || nonEmptyCells >= 300 || totalRows >= 45) {
      scaleTier = "medium";
    }

    return {
      sheetsCount: sheets.length,
      totalRows: totalRows,
      maxCols: maxCols,
      nonEmptyCells: nonEmptyCells,
      avgLen: avgLen,
      p90Len: p90Len,
      maxCellLen: maxCellLen,
      hasLongText: hasLongText,
      rtl: rtl,
      keyColName: keyColName,
      scaleTier: scaleTier
    };
  }

  /* ============================ قياس النصوص وتوزيع الأعمدة ============================ */
  function setMeasureFont(weight, sizePx) {
    measureCtx.font = weight + " " + sizePx + "px " + FONT_STACK;
  }

  function measureW(txt) {
    return measureCtx.measureText(txt || "").width;
  }

  function wrapCellLines(text, maxW, maxLines) {
    var out = [];
    var paras = String(text == null ? "" : text).split("\n");
    for (var p = 0; p < paras.length; p += 1) {
      var para = paras[p];
      if (!para) { out.push(""); continue; }
      var words = para.split(/\s+/);
      var line = "";
      for (var w = 0; w < words.length; w += 1) {
        var word = words[w];
        if (!word) continue;
        var cand = line ? line + " " + word : word;
        if (measureW(cand) <= maxW || !line) {
          if (!line && measureW(word) > maxW) {
            var chunk = "";
            for (var ch = 0; ch < word.length; ch += 1) {
              var nxt = chunk + word.charAt(ch);
              if (measureW(nxt) > maxW && chunk) {
                out.push(chunk);
                chunk = word.charAt(ch);
              } else {
                chunk = nxt;
              }
            }
            line = chunk;
          } else {
            line = cand;
          }
        } else {
          out.push(line);
          line = word;
        }
      }
      if (line) out.push(line);
    }
    if (!out.length) out.push("");
    if (maxLines && out.length > maxLines) {
      out = out.slice(0, maxLines);
      out[maxLines - 1] = out[maxLines - 1] + "…";
    }
    return out;
  }

  function measureNaturalColWidths(sheet, fontPx, padX, includeRowNums) {
    var widths = [];
    if (includeRowNums) {
      setMeasureFont("700", fontPx);
      var maxIdxW = measureW(String(Math.max(10, sheet.rows.length)));
      widths.push(Math.max(24, maxIdxW + padX * 2 + 4));
    }
    var step = Math.max(1, Math.ceil(sheet.rows.length / 200));
    for (var c = 0; c < sheet.cols; c += 1) {
      setMeasureFont("700", fontPx);
      var mw = measureW(sheet.header[c] || "");
      setMeasureFont("400", fontPx);
      for (var r = 0; r < sheet.rows.length; r += step) {
        var val = sheet.rows[r][c];
        if (!val) continue;
        var w = measureW(val);
        if (w > mw) mw = w;
        if (mw > 320) { mw = 320; break; }
      }
      widths.push(Math.max(fontPx * 2.4, Math.min(320, mw) + padX * 2 + 4));
    }
    return widths;
  }

  function fitWidthsToBox(widths, contentW, mins) {
    var total = sum(widths);
    if (!total) return widths;
    if (total <= contentW) {
      /* نوسّع قليلاً حتى يمتلئ عرض الجدول بشكل أنيق دون مبالغة */
      var stretch = Math.min(1.35, contentW / total);
      return widths.map(function (w) { return w * stretch; });
    }
    var minSum = mins ? sum(mins) : 0;
    if (mins && minSum > 0 && minSum < contentW) {
      var extraTotal = Math.max(0, total - minSum);
      var avail = contentW - minSum;
      return widths.map(function (w, idx) {
        var m = Math.min(mins[idx] || 0, contentW);
        var extra = Math.max(0, w - m);
        return extraTotal > 0 ? m + extra * (avail / extraTotal) : m;
      });
    }
    var ratio = contentW / total;
    return widths.map(function (w) { return w * ratio; });
  }

  /* تقسيم الأعمدة إلى مجموعات أفقية مع تكرار الأعمدة المثبتة في بداية كل مجموعة */
  function buildColumnBands(naturalWidths, contentW, freezeCount) {
    var totalCols = naturalWidths.length;
    var freeze = Math.max(0, Math.min(freezeCount || 0, Math.max(0, totalCols - 1)));
    var frozenIndices = [];
    var frozenW = 0;
    for (var f = 0; f < freeze; f += 1) {
      var fw = Math.min(naturalWidths[f], contentW * 0.28);
      frozenIndices.push(f);
      frozenW += fw;
    }

    var availW = Math.max(contentW * 0.45, contentW - frozenW);
    var bands = [];
    var cur = [];
    var used = 0;

    for (var c = freeze; c < totalCols; c += 1) {
      var cw = Math.min(naturalWidths[c], availW);
      if (cur.length && used + cw > availW) {
        bands.push({ indices: frozenIndices.concat(cur), frozenCount: freeze });
        cur = [];
        used = 0;
      }
      cur.push(c);
      used += cw;
    }
    if (cur.length) {
      bands.push({ indices: frozenIndices.concat(cur), frozenCount: freeze });
    }
    if (!bands.length) {
      var allIdx = [];
      for (var a = 0; a < totalCols; a += 1) allIdx.push(a);
      bands.push({ indices: allIdx, frozenCount: 0 });
    }
    return bands;
  }

  /* ============================ محرك التخطيط (3 أوضاع) ============================ */
  function computeSheetPages(sheet, opts, fastEstimateOnly) {
    var paper = PAPER[opts.paper] || PAPER.a4;
    var landscape = opts.orientation === "landscape";
    var pageW = (landscape ? paper.h : paper.w) * MM;
    var pageH = (landscape ? paper.w : paper.h) * MM;
    var margin = (MARGINS[opts.margins] || 14) * MM;
    var dir = opts.dir === "auto" ? (sheet.rtl ? "rtl" : "ltr") : opts.dir;
    var basePt = FONT_PT[opts.fontSize] || 9.5;
    var fontPx = basePt * (96 / 72);
    var contentW = pageW - margin * 2;
    var footerH = Math.max(15, fontPx * 1.4);
    var titleH = Math.max(20, fontPx * 1.85);
    var contentH = pageH - margin * 2 - footerH;

    /* وضع بطاقات السجلات العمودية */
    if (opts.mode === "cards") {
      var padXCard = opts.dense ? 6 : 9;
      var padYCard = opts.dense ? 3.5 : 5;
      var lineHCard = fontPx * (opts.dense ? 1.32 : 1.45);
      var cardGap = opts.dense ? 8 : 12;
      var cardHeadH = fontPx * 1.9 + 6;
      var pairCols = contentW >= 540 ? 2 : 1;
      var pairW = (contentW - (pairCols - 1) * 10 - padXCard * 2) / pairCols;
      var labelW = Math.min(135, pairW * 0.36);
      var valW = Math.max(40, pairW - labelW - 8);

      if (fastEstimateOnly) {
        var avgFields = Math.max(1, sheet.cols);
        var rowsPerCard = Math.ceil(avgFields / pairCols);
        var estCardH = cardHeadH + rowsPerCard * (lineHCard * (sheet.avgLen > 28 ? 1.8 : 1.25) + padYCard) + cardGap;
        var cardsPerPage = Math.max(1, Math.floor((contentH - titleH) / Math.max(40, estCardH)));
        return {
          pages: [],
          estPages: Math.max(1, Math.ceil(Math.max(1, sheet.rows.length) / cardsPerPage)),
          effectiveFontPt: Math.round(basePt * 10) / 10,
          bands: 1
        };
      }

      var cardPages = [];
      var curPage = null;
      function pushCardPage() {
        curPage = {
          kind: "cards",
          sheetName: sheet.name,
          dir: dir,
          pageW: pageW,
          pageH: pageH,
          margin: margin,
          fontPx: fontPx,
          lineH: lineHCard,
          titleH: titleH,
          footerH: footerH,
          theme: opts.theme || "navy",
          cards: [],
          used: 0,
          capacity: Math.max(80, contentH - titleH),
          pairCols: pairCols,
          pairW: pairW,
          labelW: labelW,
          valW: valW,
          padX: padXCard,
          padY: padYCard,
          cardHeadH: cardHeadH,
          cardGap: cardGap
        };
        cardPages.push(curPage);
      }
      pushCardPage();

      for (var ri = 0; ri < sheet.rows.length; ri += 1) {
        var rowData = sheet.rows[ri];
        var fields = [];
        for (var ci = 0; ci < sheet.cols; ci += 1) {
          var vStr = rowData[ci] || "—";
          setMeasureFont("700", fontPx * 0.9);
          var lblLines = wrapCellLines(sheet.header[ci] || "", labelW, 2);
          setMeasureFont("400", fontPx);
          var valLines = wrapCellLines(vStr, valW, 8);
          var fLines = Math.max(lblLines.length, valLines.length);
          fields.push({
            labelLines: lblLines,
            valLines: valLines,
            height: fLines * lineHCard + padYCard
          });
        }

        /* حساب ارتفاع صفوف البطاقة بعمودين */
        var rowsHeights = [];
        var bodyH = padYCard;
        for (var fi = 0; fi < fields.length; fi += pairCols) {
          var rh = fields[fi].height;
          if (pairCols === 2 && fi + 1 < fields.length) {
            rh = Math.max(rh, fields[fi + 1].height);
          }
          rowsHeights.push(rh);
          bodyH += rh;
        }
        var totalCardH = cardHeadH + bodyH + padYCard;
        if (curPage.cards.length > 0 && curPage.used + totalCardH > curPage.capacity) {
          pushCardPage();
        }
        var leadVal = rowData[0] ? " — " + rowData[0] : "";
        curPage.cards.push({
          title: t("recordCardTitle", { n: fmtNum(ri + 1) }) + leadVal,
          fields: fields,
          rowsHeights: rowsHeights,
          height: totalCardH
        });
        curPage.used += totalCardH + cardGap;
      }

      return {
        pages: cardPages,
        estPages: cardPages.length,
        effectiveFontPt: Math.round(basePt * 10) / 10,
        bands: 1
      };
    }

    /* وضع الجدول (fit أو split) */
    var includeNums = !!opts.rowNums;
    var totalCols = sheet.cols + (includeNums ? 1 : 0);

    if (opts.mode === "fit") {
      var minColW = fontPx * (opts.dense ? 2.0 : 2.35);
      if (totalCols * minColW > contentW) {
        fontPx = Math.max(5.4, contentW / (totalCols * (opts.dense ? 2.0 : 2.35)));
      }
    }

    var effectivePt = Math.round((fontPx * 72 / 96) * 10) / 10;
    var padX = Math.max(2.2, fontPx * (opts.dense ? 0.36 : 0.52));
    var padY = Math.max(1.6, fontPx * (opts.dense ? 0.2 : 0.34));
    var lineH = fontPx * (opts.dense ? 1.26 : 1.4);

    var naturalWidths = measureNaturalColWidths(sheet, fontPx, padX, includeNums);

    var bands;
    if (opts.mode === "split") {
      var freezeTotal = Math.max(0, opts.freezeCols || 0) + (includeNums ? 1 : 0);
      bands = buildColumnBands(naturalWidths, contentW, freezeTotal);
    } else {
      var allIdx = [];
      for (var i = 0; i < naturalWidths.length; i += 1) allIdx.push(i);
      bands = [{ indices: allIdx, frozenCount: 0 }];
    }

    /* تقدير سريع دقيق لبطاقات الاقتراحات دون تقطيع 10,000 صف */
    if (fastEstimateOnly) {
      var totalEst = 0;
      bands.forEach(function (band) {
        var bWidths = band.indices.map(function (idx) { return naturalWidths[idx]; });
        bWidths = fitWidthsToBox(bWidths, contentW, null);
        var avgColW = Math.max(18, sum(bWidths) / Math.max(1, bWidths.length));
        var charsPerLine = Math.max(4, Math.floor((avgColW - padX * 2) / Math.max(3.5, fontPx * 0.52)));
        var avgLines = Math.max(1, Math.min(4, Math.ceil((sheet.p90Len || 10) / charsPerLine) * 0.72));
        var rowH = avgLines * lineH + padY * 2;
        var headerH = 2 * lineH + padY * 2;
        var availH = Math.max(48, contentH - titleH - (opts.repeatHeader ? headerH : 0));
        var rowsPerPage = Math.max(1, Math.floor(availH / Math.max(10, rowH)));
        totalEst += Math.max(1, Math.ceil(Math.max(1, sheet.rows.length) / rowsPerPage));
      });
      return {
        pages: [],
        estPages: totalEst,
        effectiveFontPt: effectivePt,
        bands: bands.length
      };
    }

    var allPages = [];
    var bandTotal = bands.length;

    bands.forEach(function (band, bIdx) {
      var bIndices = band.indices;
      var rawWidths = bIndices.map(function (idx) { return naturalWidths[idx]; });
      var mins = bIndices.map(function (idx) {
        if (includeNums && idx === 0) return Math.min(34, naturalWidths[0]);
        var colIdx = includeNums ? idx - 1 : idx;
        setMeasureFont("700", fontPx);
        var hWords = String(sheet.header[colIdx] || "").split(/\s+/);
        var longest = 0;
        for (var w = 0; w < hWords.length; w += 1) {
          var ww = measureW(hWords[w]);
          if (ww > longest) longest = ww;
        }
        return Math.min(contentW * 0.35, Math.max(longest + padX * 2 + 2, fontPx * 1.6));
      });

      var widths = opts.mode === "fit"
        ? fitWidthsToBox(rawWidths, contentW, mins)
        : fitWidthsToBox(rawWidths, contentW, null);
      var tableW = Math.min(contentW, sum(widths));

      var headerTexts = bIndices.map(function (idx) {
        if (includeNums && idx === 0) return "#";
        return sheet.header[includeNums ? idx - 1 : idx] || "";
      });
      var numericFlags = bIndices.map(function (idx) {
        if (includeNums && idx === 0) return true;
        return !!sheet.numeric[includeNums ? idx - 1 : idx];
      });

      setMeasureFont("700", fontPx);
      var headerLines = [];
      var headerMaxLines = 1;
      for (var hc = 0; hc < headerTexts.length; hc += 1) {
        var hl = wrapCellLines(headerTexts[hc], Math.max(8, widths[hc] - padX * 2), 4);
        headerLines.push(hl);
        if (hl.length > headerMaxLines) headerMaxLines = hl.length;
      }
      var headerH = headerMaxLines * lineH + padY * 2;

      var bandLabel = bandTotal > 1
        ? t("bandHeaderFmt", { i: fmtNum(bIdx + 1), n: fmtNum(bandTotal) })
        : "";

      var bandPages = [];
      var cur = null;
      function makeTablePage() {
        var showHeader = opts.repeatHeader || bandPages.length === 0;
        var cap = Math.max(48, contentH - titleH - (showHeader ? headerH : 0));
        cur = {
          kind: "table",
          sheetName: sheet.name,
          bandLabel: bandLabel,
          dir: dir,
          widths: widths,
          tableW: tableW,
          numeric: numericFlags,
          frozenCount: band.frozenCount || 0,
          headerLines: headerLines,
          headerH: headerH,
          showHeader: showHeader,
          rows: [],
          used: 0,
          capacity: cap,
          pageW: pageW,
          pageH: pageH,
          margin: margin,
          fontPx: fontPx,
          padX: padX,
          padY: padY,
          lineH: lineH,
          titleH: titleH,
          footerH: footerH,
          zebra: !!opts.zebra,
          grid: !!opts.grid,
          theme: opts.theme || "navy"
        };
        bandPages.push(cur);
      }
      makeTablePage();

      setMeasureFont("400", fontPx);
      for (var r = 0; r < sheet.rows.length; r += 1) {
        var srcRow = sheet.rows[r];
        var rLines = new Array(bIndices.length);
        var maxLines = 1;
        for (var c = 0; c < bIndices.length; c += 1) {
          var ci = bIndices[c];
          var val = (includeNums && ci === 0) ? String(r + 1) : (srcRow[includeNums ? ci - 1 : ci] || "");
          var wrapped = wrapCellLines(val, Math.max(8, widths[c] - padX * 2), 18);
          rLines[c] = wrapped;
          if (wrapped.length > maxLines) maxLines = wrapped.length;
        }

        var from = 0;
        while (from < maxLines) {
          var rem = cur.capacity - cur.used;
          var canFit = Math.floor((rem - padY * 2) / lineH);
          if (canFit < 1) {
            if (!cur.rows.length && cur.used === 0) {
              canFit = 1;
            } else {
              makeTablePage();
              continue;
            }
          }
          var take = Math.min(maxLines - from, canFit);
          var rowH = take * lineH + padY * 2;
          cur.rows.push({ index: r, lines: rLines, from: from, to: from + take, height: rowH });
          cur.used += rowH;
          from += take;
          if (from < maxLines) makeTablePage();
        }
      }

      allPages = allPages.concat(bandPages);
    });

    return {
      pages: allPages,
      estPages: allPages.length,
      effectiveFontPt: effectivePt,
      bands: bandTotal
    };
  }

  function estimatePreset(sheets, presetOpts) {
    var totalPages = 0;
    var minPt = 99;
    var maxBands = 1;
    sheets.forEach(function (s) {
      var res = computeSheetPages(s, presetOpts, true);
      totalPages += res.estPages;
      if (res.effectiveFontPt < minPt) minPt = res.effectiveFontPt;
      if (res.bands > maxBands) maxBands = res.bands;
    });
    return {
      estPages: Math.max(1, totalPages),
      effectiveFontPt: minPt === 99 ? 9.5 : minPt,
      bands: maxBands
    };
  }

  /* ============================ محرك اقتراح أشكال الطباعة ============================ */
  function buildProposals() {
    var sheets = activeSheets();
    var prof = state.profile;
    if (!sheets.length || !prof) return [];

    var cols = prof.maxCols;
    var isBig = prof.scaleTier === "large" || prof.scaleTier === "huge";

    var candidates = {
      a4Portrait: {
        id: "a4Portrait",
        visual: "portrait",
        titleKey: "propA4PortraitTitle",
        reasonKey: "propA4PortraitReason",
        badgeKey: "badgeStandard",
        opts: {
          mode: "fit", freezeCols: 0, paper: "a4", orientation: "portrait",
          fontSize: "normal", margins: "normal", theme: "navy", dir: "auto",
          repeatHeader: true, zebra: true, rowNums: false, dense: false, grid: true
        }
      },
      a4LandFit: {
        id: "a4LandFit",
        visual: "landscape",
        titleKey: "propA4LandFitTitle",
        reasonKey: "propA4LandFitReason",
        badgeKey: "badgeA4Clear",
        opts: {
          mode: "fit", freezeCols: 0, paper: "a4", orientation: "landscape",
          fontSize: cols >= 10 ? "small" : "normal", margins: "narrow", theme: "navy", dir: "auto",
          repeatHeader: true, zebra: true, rowNums: false, dense: prof.totalRows > 150, grid: true
        }
      },
      a4Split: {
        id: "a4Split",
        visual: "split",
        titleKey: "propA4SplitTitle",
        reasonKey: "propA4SplitReason",
        badgeKey: "badgeA4Clear",
        opts: {
          mode: "split", freezeCols: cols >= 4 ? 1 : 0, paper: "a4", orientation: "landscape",
          fontSize: isBig ? "small" : "normal", margins: "narrow", theme: "navy", dir: "auto",
          repeatHeader: true, zebra: true, rowNums: prof.totalRows >= 80, dense: prof.totalRows >= 200, grid: true
        }
      },
      a3Fit: {
        id: "a3Fit",
        visual: "a3",
        titleKey: "propA3FitTitle",
        reasonKey: "propA3FitReason",
        badgeKey: "badgeWideA3",
        opts: {
          mode: "fit", freezeCols: 0, paper: "a3", orientation: "landscape",
          fontSize: cols >= 16 ? "small" : "normal", margins: "narrow", theme: "navy", dir: "auto",
          repeatHeader: true, zebra: true, rowNums: false, dense: prof.totalRows >= 200, grid: true
        }
      },
      compact: {
        id: "compact",
        visual: cols <= 6 ? "portrait" : "landscape",
        titleKey: "propCompactTitle",
        reasonKey: "propCompactReason",
        badgeKey: "badgeSaver",
        opts: {
          mode: cols > 18 ? "split" : "fit",
          freezeCols: cols > 18 ? 1 : 0,
          paper: cols >= 13 && cols <= 18 ? "a3" : "a4",
          orientation: cols <= 6 ? "portrait" : "landscape",
          fontSize: "xs", margins: "tight", theme: "ink", dir: "auto",
          repeatHeader: true, zebra: true, rowNums: false, dense: true, grid: true
        }
      },
      cards: {
        id: "cards",
        visual: "cards",
        titleKey: "propCardsTitle",
        reasonKey: "propCardsReason",
        badgeKey: "badgeCards",
        opts: {
          mode: "cards", freezeCols: 0, paper: "a4", orientation: "portrait",
          fontSize: "normal", margins: "normal", theme: "navy", dir: "auto",
          repeatHeader: true, zebra: false, rowNums: false, dense: prof.totalRows > 60, grid: true
        }
      }
    };

    /* اختيار وترتيب أفضل 4 أشكال طباعة حسب خصائص الملف الفعلية */
    var order;
    if (cols <= 6) {
      if (prof.hasLongText && prof.p90Len >= 55) {
        order = ["a4LandFit", "a4Portrait", "cards", "compact"];
      } else if (prof.totalRows >= 160) {
        order = ["compact", "a4Portrait", "a4LandFit", "cards"];
      } else {
        order = ["a4Portrait", "a4LandFit", "compact", "cards"];
      }
    } else if (cols <= 10) {
      var landStats = estimatePreset(sheets, candidates.a4LandFit.opts);
      if (prof.hasLongText && prof.p90Len >= 50) {
        order = ["a4Split", "cards", "a3Fit", "compact"];
      } else if (landStats.effectiveFontPt < 7.2) {
        order = ["a4Split", "a3Fit", "a4LandFit", "compact"];
      } else {
        order = ["a4LandFit", "a4Split", "a3Fit", "compact"];
      }
    } else if (cols <= 15) {
      var a3Stats = estimatePreset(sheets, candidates.a3Fit.opts);
      if (prof.hasLongText) {
        order = ["a4Split", "cards", "a3Fit", "compact"];
      } else if (a3Stats.effectiveFontPt >= 7.4) {
        order = ["a3Fit", "a4Split", "compact", "a4LandFit"];
      } else {
        order = ["a4Split", "a3Fit", "compact", "cards"];
      }
    } else {
      /* جداول ضخمة جدًا (16+ عمودًا أو آلاف الخلايا) */
      order = ["a4Split", "a3Fit", "compact", "cards"];
    }

    return order.map(function (id, idx) {
      var item = candidates[id];
      var stats = estimatePreset(sheets, item.opts);
      return {
        id: item.id,
        isBest: idx === 0,
        visual: item.visual,
        titleKey: item.titleKey,
        reasonKey: item.reasonKey,
        badgeKey: idx === 0 ? "badgeBest" : item.badgeKey,
        opts: item.opts,
        estPages: stats.estPages,
        effectiveFontPt: stats.effectiveFontPt,
        bands: stats.bands
      };
    });
  }

  /* ============================ رسم الصفحة على Canvas ============================ */
  function setCtxFont(ctx, weight, px) {
    ctx.font = weight + " " + px + "px " + FONT_STACK;
  }

  function ellipsize(ctx, txt, maxW) {
    var s = String(txt || "");
    if (ctx.measureText(s).width <= maxW) return s;
    while (s.length > 1 && ctx.measureText(s + "…").width > maxW) s = s.slice(0, -1);
    return s + "…";
  }

  function drawTablePage(ctx, page) {
    var th = THEMES[page.theme] || THEMES.navy;
    var pageW = page.pageW;
    var pageH = page.pageH;
    var margin = page.margin;
    var dir = page.dir;

    function colX(index) {
      if (dir === "rtl") {
        var right = pageW - margin;
        for (var i = 0; i < index; i += 1) right -= page.widths[i];
        return right - page.widths[index];
      }
      var left = margin;
      for (var j = 0; j < index; j += 1) left += page.widths[j];
      return left;
    }

    ctx.save();
    ctx.direction = dir;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, pageW, pageH);

    /* عنوان الورقة + اسم مجموعة الأعمدة إن وُجد */
    var titlePx = Math.max(9.5, page.fontPx * 1.06);
    setCtxFont(ctx, "700", titlePx);
    ctx.fillStyle = th.title;
    ctx.textBaseline = "middle";
    ctx.textAlign = dir === "rtl" ? "right" : "left";
    var titleX = dir === "rtl" ? pageW - margin : margin;
    var titleY = margin + page.titleH * 0.5;
    var titleStr = page.bandLabel ? page.sheetName + "  •  " + page.bandLabel : page.sheetName;
    ctx.fillText(ellipsize(ctx, titleStr, pageW - margin * 2), titleX, titleY);

    var tableX = dir === "rtl" ? pageW - margin - page.tableW : margin;
    var tableTop = margin + page.titleH;
    var y = tableTop;

    function drawCell(lines, from, to, x, w, top, h, align, color, bold) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, top, w, h);
      ctx.clip();
      setCtxFont(ctx, bold ? "700" : "400", page.fontPx);
      ctx.fillStyle = color;
      ctx.textBaseline = "middle";
      var tx;
      if (align === "center") {
        ctx.textAlign = "center";
        tx = x + w * 0.5;
      } else if (dir === "rtl") {
        ctx.textAlign = "right";
        tx = x + w - page.padX;
      } else {
        ctx.textAlign = "left";
        tx = x + page.padX;
      }
      var last = Math.min(to, lines.length);
      var vis = Math.max(1, last - from);
      var blockTop = top + Math.max(page.padY, (h - vis * page.lineH) * 0.5);
      for (var li = from; li < last; li += 1) {
        var ly = blockTop + (li - from) * page.lineH + page.lineH * 0.5;
        if (ly > top + h) break;
        ctx.fillText(lines[li], tx, ly);
      }
      ctx.restore();
    }

    /* صف العناوين */
    if (page.showHeader) {
      ctx.fillStyle = th.headerBg;
      ctx.fillRect(tableX, y, page.tableW, page.headerH);
      for (var hc = 0; hc < page.widths.length; hc += 1) {
        drawCell(
          page.headerLines[hc], 0, page.headerLines[hc].length,
          colX(hc), page.widths[hc], y, page.headerH,
          "center", th.headerText, true
        );
      }
      y += page.headerH;
    }

    /* صفوف البيانات */
    for (var ri = 0; ri < page.rows.length; ri += 1) {
      var part = page.rows[ri];
      if (page.zebra && part.index % 2 === 1) {
        ctx.fillStyle = th.zebra;
        ctx.fillRect(tableX, y, page.tableW, part.height);
      }
      /* تظليل خفيف للعمود المثبت عند تقسيم الأعمدة لتمييزه بوضوح */
      if (page.frozenCount > 0) {
        for (var f = 0; f < page.frozenCount && f < page.widths.length; f += 1) {
          ctx.fillStyle = th.freezeBg;
          ctx.fillRect(colX(f), y, page.widths[f], part.height);
        }
      }
      for (var ci = 0; ci < page.widths.length; ci += 1) {
        var isFrozen = ci < page.frozenCount;
        drawCell(
          part.lines[ci], part.from, part.to,
          colX(ci), page.widths[ci], y, part.height,
          page.numeric[ci] ? "center" : "start",
          th.text, isFrozen
        );
      }
      y += part.height;
    }

    var tableBottom = y;

    /* خطوط الشبكة */
    if (page.grid) {
      ctx.strokeStyle = th.grid;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      var gx = tableX;
      for (var vc = 0; vc <= page.widths.length; vc += 1) {
        ctx.moveTo(Math.round(gx) + 0.5, tableTop);
        ctx.lineTo(Math.round(gx) + 0.5, tableBottom);
        if (vc < page.widths.length) gx += page.widths[vc];
      }
      var gy = tableTop;
      if (page.showHeader) {
        gy += page.headerH;
        ctx.moveTo(tableX, Math.round(gy) + 0.5);
        ctx.lineTo(tableX + page.tableW, Math.round(gy) + 0.5);
      }
      for (var hr = 0; hr < page.rows.length; hr += 1) {
        gy += page.rows[hr].height;
        ctx.moveTo(tableX, Math.round(gy) + 0.5);
        ctx.lineTo(tableX + page.tableW, Math.round(gy) + 0.5);
      }
      ctx.stroke();
    }

    /* خط فاصل بارز بعد الأعمدة المثبتة */
    if (page.frozenCount > 0 && page.frozenCount < page.widths.length) {
      var sepX = dir === "rtl"
        ? colX(page.frozenCount - 1)
        : colX(page.frozenCount);
      ctx.strokeStyle = th.freezeLine;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(Math.round(sepX) + 0.5, tableTop);
      ctx.lineTo(Math.round(sepX) + 0.5, tableBottom);
      ctx.stroke();
    }

    /* الإطار الخارجي */
    ctx.strokeStyle = th.border;
    ctx.lineWidth = 1.1;
    ctx.strokeRect(
      Math.round(tableX) + 0.5,
      Math.round(tableTop) + 0.5,
      Math.round(page.tableW),
      Math.round(tableBottom - tableTop)
    );

    drawFooter(ctx, page, th);
    ctx.restore();
  }

  function drawCardsPage(ctx, page) {
    var th = THEMES[page.theme] || THEMES.navy;
    var pageW = page.pageW;
    var pageH = page.pageH;
    var margin = page.margin;
    var dir = page.dir;
    var contentW = pageW - margin * 2;

    ctx.save();
    ctx.direction = dir;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, pageW, pageH);

    /* عنوان الورقة */
    setCtxFont(ctx, "700", Math.max(10, page.fontPx * 1.1));
    ctx.fillStyle = th.title;
    ctx.textBaseline = "middle";
    ctx.textAlign = dir === "rtl" ? "right" : "left";
    ctx.fillText(
      ellipsize(ctx, page.sheetName, contentW),
      dir === "rtl" ? pageW - margin : margin,
      margin + page.titleH * 0.5
    );

    var y = margin + page.titleH;

    page.cards.forEach(function (card) {
      /* إطار البطاقة */
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(margin, y, contentW, card.height);
      ctx.fillStyle = th.cardHeadBg;
      ctx.fillRect(margin, y, contentW, page.cardHeadH);

      setCtxFont(ctx, "700", page.fontPx * 1.02);
      ctx.fillStyle = th.cardHeadText;
      ctx.textBaseline = "middle";
      ctx.textAlign = dir === "rtl" ? "right" : "left";
      ctx.fillText(
        ellipsize(ctx, card.title, contentW - page.padX * 2),
        dir === "rtl" ? pageW - margin - page.padX : margin + page.padX,
        y + page.cardHeadH * 0.5
      );

      var fy = y + page.cardHeadH + page.padY;
      var pairCols = page.pairCols;
      for (var i = 0, rIdx = 0; i < card.fields.length; i += pairCols, rIdx += 1) {
        var rowH = card.rowsHeights[rIdx];
        for (var p = 0; p < pairCols && i + p < card.fields.length; p += 1) {
          var field = card.fields[i + p];
          var cellX = dir === "rtl"
            ? pageW - margin - page.padX - (p + 1) * page.pairW - p * 10
            : margin + page.padX + p * (page.pairW + 10);

          var lblX = dir === "rtl" ? cellX + page.pairW : cellX;
          var valX = dir === "rtl" ? cellX + page.pairW - page.labelW - 8 : cellX + page.labelW + 8;

          ctx.textAlign = dir === "rtl" ? "right" : "left";
          ctx.textBaseline = "top";
          setCtxFont(ctx, "700", page.fontPx * 0.9);
          ctx.fillStyle = th.cardLabel;
          field.labelLines.forEach(function (ln, li) {
            ctx.fillText(ln, lblX, fy + li * page.lineH);
          });

          setCtxFont(ctx, "400", page.fontPx);
          ctx.fillStyle = th.text;
          field.valLines.forEach(function (ln, li) {
            ctx.fillText(ln, valX, fy + li * page.lineH);
          });
        }
        fy += rowH;
      }

      ctx.strokeStyle = th.cardBorder;
      ctx.lineWidth = 1;
      ctx.strokeRect(
        Math.round(margin) + 0.5,
        Math.round(y) + 0.5,
        Math.round(contentW),
        Math.round(card.height)
      );

      y += card.height + page.cardGap;
    });

    drawFooter(ctx, page, th);
    ctx.restore();
  }

  function drawFooter(ctx, page, th) {
    var footerTop = page.pageH - page.margin - page.footerH;
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(page.margin, Math.round(footerTop) + 0.5);
    ctx.lineTo(page.pageW - page.margin, Math.round(footerTop) + 0.5);
    ctx.stroke();

    setCtxFont(ctx, "600", Math.max(7.5, page.fontPx * 0.78));
    ctx.fillStyle = th.footer;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(page.footerText || "", page.pageW * 0.5, footerTop + page.footerH * 0.5 + 1);
  }

  function renderPageCanvas(page, scale, targetCanvas) {
    var canvas = targetCanvas || document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(page.pageW * scale));
    canvas.height = Math.max(1, Math.round(page.pageH * scale));
    var ctx = canvas.getContext("2d");
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    if (page.kind === "cards") drawCardsPage(ctx, page);
    else drawTablePage(ctx, page);
    return canvas;
  }

  /* ============================ تحديث الواجهة والمعاينة ============================ */
  function buildVisualSchematic(kind) {
    if (kind === "split") {
      return (
        '<div class="pt-x-mini-split">' +
          '<div class="pt-x-mini-sheet"><div class="pt-x-mini-freeze"><span class="pt-x-mini-freeze-col"></span><div class="pt-x-mini-freeze-body"><span class="pt-x-mini-hdr"></span><span class="pt-x-mini-row"></span><span class="pt-x-mini-row"></span><span class="pt-x-mini-row"></span></div></div></div>' +
          '<div class="pt-x-mini-sheet"><div class="pt-x-mini-freeze"><span class="pt-x-mini-freeze-col"></span><div class="pt-x-mini-freeze-body"><span class="pt-x-mini-hdr"></span><span class="pt-x-mini-row"></span><span class="pt-x-mini-row"></span><span class="pt-x-mini-row"></span></div></div></div>' +
        "</div>"
      );
    }
    if (kind === "cards") {
      return (
        '<div class="pt-x-mini-sheet pt-x-mini-sheet--portrait">' +
          '<div class="pt-x-mini-cards">' +
            '<span class="pt-x-mini-card-item"></span>' +
            '<span class="pt-x-mini-card-item"></span>' +
            '<span class="pt-x-mini-card-item"></span>' +
          "</div>" +
        "</div>"
      );
    }
    var cls = kind === "a3"
      ? "pt-x-mini-sheet pt-x-mini-sheet--a3"
      : (kind === "landscape" ? "pt-x-mini-sheet pt-x-mini-sheet--landscape" : "pt-x-mini-sheet pt-x-mini-sheet--portrait");
    return (
      '<div class="' + cls + '">' +
        '<span class="pt-x-mini-hdr"></span>' +
        '<span class="pt-x-mini-row"></span>' +
        '<span class="pt-x-mini-row"></span>' +
        '<span class="pt-x-mini-row"></span>' +
        '<span class="pt-x-mini-row"></span>' +
      "</div>"
    );
  }

  function renderDiagnostics() {
    var prof = state.profile;
    if (!prof || !els.diag) {
      if (els.diag) els.diag.hidden = true;
      return;
    }
    els.diag.hidden = false;
    els.diagTitle.textContent = t("diagTitle", {
      name: state.file ? state.file.name : "",
      rows: fmtNum(prof.totalRows),
      cols: fmtNum(prof.maxCols)
    });

    var tierMap = {
      small: "tierSmall",
      medium: "tierMedium",
      large: "tierLarge",
      huge: "tierHuge"
    };
    els.tierBadge.textContent = t(tierMap[prof.scaleTier] || "tierMedium");
    els.tierBadge.setAttribute("data-tier", prof.scaleTier);

    var metrics = [
      { val: fmtNum(prof.sheetsCount), lbl: t("metricSheets") },
      { val: fmtNum(prof.totalRows), lbl: t("metricRows") },
      { val: fmtNum(prof.maxCols), lbl: t("metricCols") },
      { val: fmtNum(prof.nonEmptyCells), lbl: t("metricCells") },
      { val: t("charsUnit", { n: fmtNum(Math.round(prof.avgLen)) }), lbl: t("metricAvgLen") }
    ];
    els.metrics.innerHTML = metrics.map(function (m) {
      return (
        '<div class="pt-x-metric">' +
          '<span class="pt-x-metric-val">' + m.val + "</span>" +
          '<span class="pt-x-metric-lbl">' + m.lbl + "</span>" +
        "</div>"
      );
    }).join("");

    var noteKey = prof.scaleTier === "huge"
      ? "diagNoteHuge"
      : (prof.scaleTier === "large" ? "diagNoteLarge" : (prof.scaleTier === "medium" ? "diagNoteMedium" : "diagNoteSmall"));
    var note = t(noteKey, {
      rows: fmtNum(prof.totalRows),
      cols: fmtNum(prof.maxCols),
      cells: fmtNum(prof.nonEmptyCells),
      keyCol: prof.keyColName
    });
    if (prof.hasLongText) {
      note += t("diagNoteLongText", { maxLen: fmtNum(prof.maxCellLen) });
    }
    els.diagNote.textContent = note;
  }

  function renderProposals() {
    if (!els.proposalGrid || !els.proposalsSection) return;
    if (!state.proposals.length) {
      els.proposalsSection.hidden = true;
      return;
    }
    els.proposalsSection.hidden = false;
    var prof = state.profile;
    els.proposalGrid.innerHTML = "";

    state.proposals.forEach(function (prop) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pt-x-prop-card" + (prop.id === state.activeProposalId ? " is-active" : "");
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", prop.id === state.activeProposalId ? "true" : "false");
      btn.setAttribute("data-proposal-id", prop.id);

      var readClass = prop.effectiveFontPt >= 8.0
        ? "pt-x-chip--good"
        : (prop.effectiveFontPt >= 6.8 ? "" : "pt-x-chip--warn");
      var readText = prop.effectiveFontPt >= 8.0
        ? t("chipReadExcellent")
        : (prop.effectiveFontPt >= 6.8 ? t("chipReadGood") : t("chipReadCompact"));

      var reason = t(prop.reasonKey, {
        cols: fmtNum(prof.maxCols),
        cells: fmtNum(prof.nonEmptyCells),
        bands: fmtNum(prop.bands),
        keyCol: prof.keyColName
      });

      var chipsHtml =
        '<span class="pt-x-chip">' + t("chipPages", { n: fmtNum(prop.estPages) }) + "</span>" +
        '<span class="pt-x-chip ' + readClass + '">' + readText + " (" + prop.effectiveFontPt + "pt)</span>";
      if (prop.bands > 1) {
        chipsHtml += '<span class="pt-x-chip">' + t("chipBands", { n: fmtNum(prop.bands) }) + "</span>";
      }

      btn.innerHTML =
        '<div class="pt-x-prop-visual" aria-hidden="true">' + buildVisualSchematic(prop.visual) + "</div>" +
        '<div class="pt-x-prop-body">' +
          '<div class="pt-x-prop-top">' +
            '<span class="pt-x-prop-title">' + escapeHtml(t(prop.titleKey)) + "</span>" +
            '<span class="pt-x-prop-badge' + (prop.isBest ? " pt-x-prop-badge--best" : "") + '">' + escapeHtml(t(prop.badgeKey)) + "</span>" +
          "</div>" +
          '<p class="pt-x-prop-reason">' + escapeHtml(reason) + "</p>" +
          '<div class="pt-x-prop-chips">' + chipsHtml + "</div>" +
        "</div>";

      btn.addEventListener("click", function () {
        applyProposal(prop, false);
      });
      els.proposalGrid.appendChild(btn);
    });
  }

  function renderSheetSelect() {
    if (!els.sheetSelect) return;
    els.sheetSelect.innerHTML = "";
    if (state.sheets.length > 1) {
      var allOpt = document.createElement("option");
      allOpt.value = "all";
      allOpt.textContent = t("excelAllSheets", { n: fmtNum(state.sheets.length) });
      els.sheetSelect.appendChild(allOpt);
    }
    state.sheets.forEach(function (s, idx) {
      var opt = document.createElement("option");
      opt.value = String(idx);
      opt.textContent = s.name + " (" + fmtNum(s.rows.length) + " × " + fmtNum(s.cols) + ")";
      els.sheetSelect.appendChild(opt);
    });
    els.sheetSelect.value = state.sheetKey;
  }

  function syncControlsFromOpts() {
    if (els.mode) els.mode.value = state.opts.mode;
    if (els.freezeWrap) els.freezeWrap.hidden = state.opts.mode !== "split";
    if (els.freezeCols) els.freezeCols.value = String(state.opts.freezeCols);
    if (els.paper) els.paper.value = state.opts.paper;
    if (els.orient) els.orient.value = state.opts.orientation;
    if (els.fontSize) els.fontSize.value = state.opts.fontSize;
    if (els.margins) els.margins.value = state.opts.margins;
    if (els.theme) els.theme.value = state.opts.theme;
    if (els.dir) els.dir.value = state.opts.dir;
    if (els.repeatHeader) els.repeatHeader.checked = !!state.opts.repeatHeader;
    if (els.zebra) els.zebra.checked = !!state.opts.zebra;
    if (els.rowNums) els.rowNums.checked = !!state.opts.rowNums;
    if (els.dense) els.dense.checked = !!state.opts.dense;
    if (els.grid) els.grid.checked = !!state.opts.grid;
  }

  function readOptsFromControls() {
    state.opts.mode = els.mode ? els.mode.value : "fit";
    state.opts.freezeCols = els.freezeCols ? parseInt(els.freezeCols.value, 10) || 0 : 0;
    state.opts.paper = els.paper ? els.paper.value : "a4";
    state.opts.orientation = els.orient ? els.orient.value : "portrait";
    state.opts.fontSize = els.fontSize ? els.fontSize.value : "normal";
    state.opts.margins = els.margins ? els.margins.value : "normal";
    state.opts.theme = els.theme ? els.theme.value : "navy";
    state.opts.dir = els.dir ? els.dir.value : "auto";
    state.opts.repeatHeader = els.repeatHeader ? els.repeatHeader.checked : true;
    state.opts.zebra = els.zebra ? els.zebra.checked : true;
    state.opts.rowNums = els.rowNums ? els.rowNums.checked : false;
    state.opts.dense = els.dense ? els.dense.checked : false;
    state.opts.grid = els.grid ? els.grid.checked : true;
    if (els.freezeWrap) els.freezeWrap.hidden = state.opts.mode !== "split";
  }

  function applyProposal(prop, silent) {
    if (!prop) return;
    state.activeProposalId = prop.id;
    state.opts = Object.assign({}, prop.opts);
    syncControlsFromOpts();
    renderProposals();
    rebuildPages(true);
    if (!silent) notify(t("toastApplied"));
  }

  function rebuildPages(immediate) {
    if (!state.sheets.length) return;
    window.clearTimeout(state.rebuildTimer);
    state.rebuildTimer = window.setTimeout(function () {
      fontsReady().then(function () {
        var sheets = activeSheets();
        var pages = [];
        var minPt = 99;
        var maxBands = 1;
        sheets.forEach(function (s) {
          var res = computeSheetPages(s, state.opts, false);
          pages = pages.concat(res.pages);
          if (res.effectiveFontPt < minPt) minPt = res.effectiveFontPt;
          if (res.bands > maxBands) maxBands = res.bands;
        });

        var total = pages.length;
        pages.forEach(function (p, idx) {
          p.pageNumber = idx + 1;
          p.totalPages = total;
          p.footerText = t("pageFooterFmt", { i: fmtNum(idx + 1), n: fmtNum(total) });
        });

        state.pages = pages;
        state.layoutMeta = {
          effectiveFontPt: minPt === 99 ? 9.5 : minPt,
          maxBands: maxBands
        };
        state.previewPage = Math.min(state.previewPage, Math.max(0, total - 1));
        state.result = null;
        if (els.result) els.result.hidden = true;
        if (els.run) els.run.disabled = total === 0 || state.exporting;

        renderLivePreview();
      });
    }, immediate ? 0 : 120);
  }

  function renderLivePreview() {
    var total = state.pages.length;
    if (!total || !els.previewCanvas) return;
    var idx = clamp(state.previewPage, 0, total - 1);
    state.previewPage = idx;
    var page = state.pages[idx];

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var stageW = els.stage && els.stage.clientWidth ? els.stage.clientWidth - 36 : 640;
    var fitScale = Math.min(1.35, Math.max(0.55, stageW / page.pageW));
    var cssScale = state.zoomed ? fitScale * 1.45 : fitScale;

    renderPageCanvas(page, cssScale * dpr, els.previewCanvas);
    els.previewCanvas.style.width = Math.round(page.pageW * cssScale) + "px";
    els.previewCanvas.style.height = Math.round(page.pageH * cssScale) + "px";

    if (els.stage) els.stage.classList.toggle("is-zoomed", state.zoomed);
    if (els.zoomToggle) els.zoomToggle.textContent = t(state.zoomed ? "excelZoomOut" : "excelZoomIn");
    if (els.pagerLabel) els.pagerLabel.textContent = fmtNum(idx + 1) + " / " + fmtNum(total);
    if (els.prevPage) els.prevPage.disabled = idx <= 0;
    if (els.nextPage) els.nextPage.disabled = idx >= total - 1;

    if (els.liveSpecs) {
      var paperLbl = (PAPER[state.opts.paper] || PAPER.a4).label;
      var orientLbl = t(state.opts.orientation === "landscape" ? "excelLandscape" : "excelPortrait");
      var bandsStr = state.layoutMeta.maxBands > 1
        ? t("liveBandsFmt", { n: fmtNum(state.layoutMeta.maxBands) })
        : "";
      els.liveSpecs.textContent = t("liveSpecsFmt", {
        paper: paperLbl,
        orient: orientLbl,
        pages: fmtNum(total),
        pt: state.layoutMeta.effectiveFontPt,
        bands: bandsStr
      });
    }

    if (els.readabilityWarn) {
      if (state.layoutMeta.effectiveFontPt < 6.6 && state.opts.mode === "fit") {
        els.readabilityWarn.hidden = false;
        els.readabilityWarn.textContent = t("readWarnSmallFont", {
          pt: state.layoutMeta.effectiveFontPt,
          cols: fmtNum(state.profile ? state.profile.maxCols : 0)
        });
      } else if (total >= 80 && !state.opts.dense) {
        els.readabilityWarn.hidden = false;
        els.readabilityWarn.textContent = t("readWarnManyPages", { n: fmtNum(total) });
      } else {
        els.readabilityWarn.hidden = true;
      }
    }

    renderPageStrip(total, idx);
  }

  function renderPageStrip(total, activeIdx) {
    if (!els.thumbStrip) return;
    els.thumbStrip.innerHTML = "";
    if (total <= 1) {
      els.thumbStrip.hidden = true;
      return;
    }
    els.thumbStrip.hidden = false;

    /* عرض ذكي لأرقام الصفحات حتى لا ينتفخ الشريط مع 200+ صفحة */
    var indices = [];
    if (total <= 18) {
      for (var i = 0; i < total; i += 1) indices.push(i);
    } else {
      var set = {};
      [0, 1, total - 2, total - 1].forEach(function (n) { set[n] = 1; });
      for (var j = Math.max(0, activeIdx - 4); j <= Math.min(total - 1, activeIdx + 4); j += 1) {
        set[j] = 1;
      }
      indices = Object.keys(set).map(Number).sort(function (a, b) { return a - b; });
    }

    var prev = -1;
    indices.forEach(function (pageIdx) {
      if (prev >= 0 && pageIdx - prev > 1) {
        var dots = document.createElement("span");
        dots.textContent = "…";
        dots.style.padding = "0 4px";
        dots.style.color = "#64748b";
        els.thumbStrip.appendChild(dots);
      }
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pt-x-strip-btn" + (pageIdx === activeIdx ? " is-active" : "");
      btn.textContent = fmtNum(pageIdx + 1);
      btn.addEventListener("click", function () {
        state.previewPage = pageIdx;
        renderLivePreview();
      });
      els.thumbStrip.appendChild(btn);
      prev = pageIdx;
    });
  }

  /* ============================ قراءة الملف المرفوع ============================ */
  function setProgressUI(show, pct, status) {
    if (!els.progress) return;
    els.progress.hidden = !show;
    if (els.status) els.status.textContent = status || "";
    if (els.percent) els.percent.textContent = Math.round(pct || 0) + "%";
    if (els.bar) {
      els.bar.style.width = clamp(pct || 0, 0, 100) + "%";
      els.bar.setAttribute("aria-valuenow", String(Math.round(pct || 0)));
    }
  }

  function handleFile(file) {
    if (!file || state.exporting) return;
    var ext = extOf(file.name);
    if (["xlsx", "xls", "xlsm", "ods", "csv"].indexOf(ext) === -1) {
      notify(t("errUnsupported"));
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      notify(t("errTooBig"));
      return;
    }

    setProgressUI(true, 18, t("statusLoadingLib"));
    if (els.cancelExport) els.cancelExport.hidden = true;

    Promise.all([fontsReady(), ensureXLSX()])
      .then(function () {
        setProgressUI(true, 48, t("statusReading"));
        return new Promise(function (resolve, reject) {
          var reader = new FileReader();
          reader.onerror = function () { reject(reader.error || new Error("Read failed")); };
          reader.onload = function () {
            try {
              var wb;
              if (ext === "csv") {
                wb = window.XLSX.read(decodeCsv(reader.result), { type: "string", cellDates: true, raw: false });
              } else {
                wb = window.XLSX.read(new Uint8Array(reader.result), {
                  type: "array",
                  cellDates: true,
                  cellFormula: false,
                  cellNF: false,
                  cellText: false
                });
              }
              resolve(wb);
            } catch (e) { reject(e); }
          };
          reader.readAsArrayBuffer(file);
        });
      })
      .then(function (workbook) {
        var names = workbook.SheetNames || [];
        var sheets = [];
        names.forEach(function (sName) {
          var ws = workbook.Sheets[sName];
          if (!ws) return;
          var aoa;
          try {
            aoa = window.XLSX.utils.sheet_to_json(ws, {
              header: 1, raw: false, defval: "", blankrows: false
            });
          } catch (e) { return; }
          var model = buildSheetModel(sName, aoa);
          if (model) sheets.push(model);
        });

        setProgressUI(false, 0, "");
        if (!sheets.length) {
          notify(t("errEmpty"));
          return;
        }

        state.file = file;
        state.sheets = sheets;
        state.sheetKey = sheets.length > 1 ? "all" : "0";
        state.previewPage = 0;
        state.result = null;

        if (els.uploadWrap) els.uploadWrap.hidden = true;
        if (els.fileCard) els.fileCard.hidden = false;
        if (els.fileName) els.fileName.textContent = file.name;
        if (els.workspace) els.workspace.hidden = false;
        if (els.result) els.result.hidden = true;

        refreshAnalysisAndProposals();
      })
      .catch(function (err) {
        console.error(err);
        setProgressUI(false, 0, "");
        notify(t("errRead"));
      });
  }

  function refreshAnalysisAndProposals() {
    if (!state.sheets.length) return;
    renderSheetSelect();
    state.profile = analyzeActiveSheets();
    if (els.fileMeta && state.file && state.profile) {
      els.fileMeta.textContent = [
        fmtBytes(state.file.size),
        fmtNum(state.profile.sheetsCount) + " " + t("metricSheets"),
        fmtNum(state.profile.totalRows) + " × " + fmtNum(state.profile.maxCols),
        fmtNum(state.profile.nonEmptyCells) + " " + t("metricCells")
      ].join(" • ");
    }
    renderDiagnostics();
    state.proposals = buildProposals();
    if (state.proposals.length) {
      applyProposal(state.proposals[0], true);
    }
  }

  /* ============================ تصدير PDF جاهز للطباعة ============================ */
  function canvasToJpegBytes(canvas, quality) {
    return new Promise(function (resolve, reject) {
      canvas.toBlob(function (blob) {
        if (!blob) { reject(new Error("Canvas blob failed")); return; }
        blob.arrayBuffer().then(function (ab) { resolve(new Uint8Array(ab)); }, reject);
      }, "image/jpeg", quality);
    });
  }

  function outputFilename() {
    var base = state.file ? state.file.name.replace(/\.[^.]+$/, "") : "excel-print";
    var paper = (PAPER[state.opts.paper] || PAPER.a4).label;
    var orient = state.opts.orientation === "landscape" ? "landscape" : "portrait";
    return (base.replace(/[\\/:*?"<>|]+/g, "-") + "-" + paper + "-" + orient + ".pdf");
  }

  function saveBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 6000);
  }

  async function runExport() {
    if (!state.pages.length || state.exporting) return;
    state.exporting = true;
    state.cancelExport = false;
    if (els.run) els.run.disabled = true;
    if (els.result) els.result.hidden = true;
    if (els.cancelExport) els.cancelExport.hidden = false;
    setProgressUI(true, 4, t("statusLoadingLib"));

    try {
      var PDFLib = await ensurePdfLib();
      var doc = await PDFLib.PDFDocument.create();
      doc.setTitle(outputFilename().replace(/\.pdf$/i, ""));
      doc.setCreator("Mr/ Karim Osama — Smart Excel Print to PDF");

      var pages = state.pages;
      /* دقة ذكية تحافظ على الوضوح وتحمي الذاكرة في الملفات الضخمة */
      var exportDpi = pages.length > 90 ? 155 : (pages.length > 35 ? 195 : 240);
      var baseScale = exportDpi / 96;
      var jpegQuality = pages.length > 90 ? 0.86 : 0.92;

      for (var i = 0; i < pages.length; i += 1) {
        if (state.cancelExport) {
          setProgressUI(false, 0, "");
          notify(t("statusCancelled"));
          return;
        }
        var page = pages[i];
        var pct = Math.round(((i + 0.5) / pages.length) * 86);
        setProgressUI(true, pct, t("statusRendering", { i: fmtNum(i + 1), n: fmtNum(pages.length) }));
        await tick();

        var scale = page.pageW > 1200 ? baseScale * 0.85 : baseScale;
        var canvas = renderPageCanvas(page, scale, null);
        var jpgBytes = await canvasToJpegBytes(canvas, jpegQuality);
        canvas.width = 0;
        canvas.height = 0;

        var img = await doc.embedJpg(jpgBytes);
        var ptW = page.pageW * 0.75;
        var ptH = page.pageH * 0.75;
        var pdfPage = doc.addPage([ptW, ptH]);
        pdfPage.drawImage(img, { x: 0, y: 0, width: ptW, height: ptH });
      }

      setProgressUI(true, 94, t("statusSaving"));
      await tick();

      var bytes = await doc.save();
      var blob = new Blob([bytes], { type: "application/pdf" });
      var filename = outputFilename();
      var layoutLabel =
        (PAPER[state.opts.paper] || PAPER.a4).label + " " +
        t(state.opts.orientation === "landscape" ? "excelLandscape" : "excelPortrait");

      state.result = { blob: blob, filename: filename, pages: pages.length, layout: layoutLabel };
      setProgressUI(false, 0, "");

      if (els.result) els.result.hidden = false;
      if (els.resultText) {
        els.resultText.textContent = t("resultText", {
          pages: fmtNum(pages.length),
          layout: layoutLabel
        });
      }
      if (els.statLayout) els.statLayout.textContent = layoutLabel;
      if (els.statPages) els.statPages.textContent = fmtNum(pages.length);
      if (els.statSize) els.statSize.textContent = fmtBytes(blob.size);
      if (els.wa) {
        els.wa.href = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(t("waMsgExcel"));
      }

      saveBlob(blob, filename);
      notify(t("toastExportDone", { size: fmtBytes(blob.size) }));
    } catch (err) {
      console.error(err);
      setProgressUI(false, 0, "");
      notify(t("errExport"));
    } finally {
      state.exporting = false;
      state.cancelExport = false;
      if (els.run) els.run.disabled = state.pages.length === 0;
    }
  }

  function resetAll() {
    if (state.exporting) {
      state.cancelExport = true;
      return;
    }
    state.file = null;
    state.sheets = [];
    state.sheetKey = "all";
    state.profile = null;
    state.proposals = [];
    state.activeProposalId = "";
    state.pages = [];
    state.previewPage = 0;
    state.zoomed = false;
    state.result = null;

    if (els.input) els.input.value = "";
    if (els.uploadWrap) els.uploadWrap.hidden = false;
    if (els.fileCard) els.fileCard.hidden = true;
    if (els.diag) els.diag.hidden = true;
    if (els.proposalsSection) els.proposalsSection.hidden = true;
    if (els.workspace) els.workspace.hidden = true;
    if (els.result) els.result.hidden = true;
    if (els.run) els.run.disabled = true;
    setProgressUI(false, 0, "");
  }

  /* ============================ اللغة والربط بالأحداث ============================ */
  function applyLang(lang) {
    state.lang = lang === "en" ? "en" : "ar";
    Array.prototype.forEach.call(document.querySelectorAll("[data-x-i18n]"), function (node) {
      var key = node.getAttribute("data-x-i18n");
      node.textContent = t(key);
    });
    if (els.wa) {
      els.wa.href = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(t("waMsgExcel"));
    }
    if (state.sheets.length) {
      renderSheetSelect();
      renderDiagnostics();
      renderProposals();
      rebuildPages(true);
    }
  }

  function cacheEls() {
    els.panel = document.getElementById("panel-excel");
    els.uploadWrap = document.getElementById("xUploadWrap");
    els.drop = document.getElementById("xDrop");
    els.input = document.getElementById("xInput");
    els.fileCard = document.getElementById("xFileCard");
    els.fileName = document.getElementById("xFileName");
    els.fileMeta = document.getElementById("xFileMeta");
    els.changeFile = document.getElementById("xChangeFile");
    els.fileRemove = document.getElementById("xFileRemove");
    els.diag = document.getElementById("xDiag");
    els.diagTitle = document.getElementById("xDiagTitle");
    els.tierBadge = document.getElementById("xTierBadge");
    els.metrics = document.getElementById("xMetrics");
    els.diagNote = document.getElementById("xDiagNote");
    els.proposalsSection = document.getElementById("xProposalsSection");
    els.sheetSelect = document.getElementById("xSheetSelect");
    els.proposalGrid = document.getElementById("xProposalGrid");
    els.workspace = document.getElementById("xWorkspace");
    els.mode = document.getElementById("xMode");
    els.freezeWrap = document.getElementById("xFreezeWrap");
    els.freezeCols = document.getElementById("xFreezeCols");
    els.paper = document.getElementById("xPaper");
    els.orient = document.getElementById("xOrient");
    els.fontSize = document.getElementById("xFontSize");
    els.margins = document.getElementById("xMargins");
    els.theme = document.getElementById("xTheme");
    els.dir = document.getElementById("xDir");
    els.repeatHeader = document.getElementById("xRepeatHeader");
    els.zebra = document.getElementById("xZebra");
    els.rowNums = document.getElementById("xRowNums");
    els.dense = document.getElementById("xDense");
    els.grid = document.getElementById("xGrid");
    els.liveSpecs = document.getElementById("xLiveSpecs");
    els.prevPage = document.getElementById("xPrevPage");
    els.nextPage = document.getElementById("xNextPage");
    els.pagerLabel = document.getElementById("xPagerLabel");
    els.zoomToggle = document.getElementById("xZoomToggle");
    els.readabilityWarn = document.getElementById("xReadabilityWarn");
    els.stage = document.getElementById("xStage");
    els.previewCanvas = document.getElementById("xPreviewCanvas");
    els.thumbStrip = document.getElementById("xThumbStrip");
    els.run = document.getElementById("xRun");
    els.reset = document.getElementById("xReset");
    els.progress = document.getElementById("xProgress");
    els.status = document.getElementById("xStatus");
    els.percent = document.getElementById("xPercent");
    els.bar = document.getElementById("xBar");
    els.cancelExport = document.getElementById("xCancelExport");
    els.result = document.getElementById("xResult");
    els.resultText = document.getElementById("xResultText");
    els.statLayout = document.getElementById("xStatLayout");
    els.statPages = document.getElementById("xStatPages");
    els.statSize = document.getElementById("xStatSize");
    els.download = document.getElementById("xDownload");
    els.wa = document.getElementById("xWa");
  }

  function bindEvents() {
    if (els.drop) {
      els.drop.addEventListener("click", function () { if (els.input) els.input.click(); });
      ["dragenter", "dragover"].forEach(function (ev) {
        els.drop.addEventListener(ev, function (e) {
          e.preventDefault();
          els.drop.classList.add("is-dragover");
        });
      });
      ["dragleave", "dragend", "drop"].forEach(function (ev) {
        els.drop.addEventListener(ev, function (e) {
          e.preventDefault();
          els.drop.classList.remove("is-dragover");
        });
      });
      els.drop.addEventListener("drop", function (e) {
        var files = e.dataTransfer && e.dataTransfer.files;
        if (files && files.length) handleFile(files[0]);
      });
    }

    if (els.input) {
      els.input.addEventListener("change", function () {
        var f = els.input.files && els.input.files[0];
        els.input.value = "";
        if (f) handleFile(f);
      });
    }
    if (els.changeFile) els.changeFile.addEventListener("click", function () { if (els.input) els.input.click(); });
    if (els.fileRemove) els.fileRemove.addEventListener("click", resetAll);

    if (els.sheetSelect) {
      els.sheetSelect.addEventListener("change", function () {
        state.sheetKey = els.sheetSelect.value;
        state.previewPage = 0;
        refreshAnalysisAndProposals();
      });
    }

    function onManualChange() {
      state.activeProposalId = "";
      readOptsFromControls();
      renderProposals();
      rebuildPages(false);
    }

    [els.mode, els.freezeCols, els.paper, els.orient, els.fontSize, els.margins, els.theme, els.dir]
      .forEach(function (sel) { if (sel) sel.addEventListener("change", onManualChange); });

    [els.repeatHeader, els.zebra, els.rowNums, els.dense, els.grid]
      .forEach(function (chk) { if (chk) chk.addEventListener("change", onManualChange); });

    if (els.prevPage) {
      els.prevPage.addEventListener("click", function () {
        if (state.previewPage > 0) {
          state.previewPage -= 1;
          renderLivePreview();
        }
      });
    }
    if (els.nextPage) {
      els.nextPage.addEventListener("click", function () {
        if (state.previewPage < state.pages.length - 1) {
          state.previewPage += 1;
          renderLivePreview();
        }
      });
    }
    if (els.zoomToggle) {
      els.zoomToggle.addEventListener("click", function () {
        state.zoomed = !state.zoomed;
        renderLivePreview();
      });
    }

    if (els.run) els.run.addEventListener("click", runExport);
    if (els.reset) els.reset.addEventListener("click", resetAll);
    if (els.cancelExport) {
      els.cancelExport.addEventListener("click", function () {
        state.cancelExport = true;
      });
    }
    if (els.download) {
      els.download.addEventListener("click", function () {
        if (state.result) saveBlob(state.result.blob, state.result.filename);
      });
    }

    window.addEventListener("pt:langchange", function (e) {
      applyLang((e && e.detail && e.detail.lang) || "ar");
    });
    window.addEventListener("pt:tabchange", function (e) {
      if (e && e.detail && e.detail.tab === "excel" && state.pages.length) {
        window.requestAnimationFrame(renderLivePreview);
      }
    });
    window.addEventListener("resize", function () {
      if (state.pages.length && els.panel && !els.panel.hidden) {
        renderLivePreview();
      }
    });
  }

  function init() {
    cacheEls();
    if (!els.panel) return;
    bindEvents();
    var lang = window.__pdfToolsBridge ? window.__pdfToolsBridge.getLang() : (document.documentElement.lang || "ar");
    applyLang(lang);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
