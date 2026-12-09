/* ==========================================================================
   محوّل الصور وPDF إلى Word — كل شيء داخل المتصفح
   --------------------------------------------------------------------------
   - صور JPG/PNG/WEBP: OCR عبر Tesseract.js (عربي/إنجليزي/الاثنان).
   - PDF نصي: استخراج مباشر عبر pdf.js مع تجميع الأسطر والفقرات والجداول.
   - PDF ممسوح: تحويل الصفحة إلى صورة ثم OCR.
   - ملف Word: توليد OOXML (.docx) يدويًا وضغطه كـ ZIP بدون أي مكتبة خارجية،
     بمقاس A4 وهوامش 2.5 سم ونص 14pt وتباعد 1.5 واتجاه تلقائي لكل فقرة.
   - لا رفع لأي ملف؛ كل المعالجة محلية داخل المتصفح.
   ========================================================================== */
(function () {
  "use strict";

  var WA_NUMBER = "201158430402";
  var LANG_KEY = "ko-i2w-lang";
  var MAX_FILES = 10;
  var MAX_FILE_BYTES = 25 * 1024 * 1024;
  var MAX_TOTAL_BYTES = 80 * 1024 * 1024;
  var OCR_TARGET_WIDTH = 2000;

  var I18N = {
    ar: {
      pageTitle: "تحويل الصور وPDF إلى Word منسّق | Mr/ Karim Osama",
      backHome: "العودة للموقع",
      waShort: "واتساب",
      heroBadge: "يعمل 100% داخل متصفحك • بدون رفع ملفات",
      heroTitle1: "حوّل الصور وملفات PDF",
      heroTitle2: "إلى Word منسّق",
      heroLead:
        "ارفع صور JPG وPNG وWEBP أو ملفات PDF، واستخرج النص عبر OCR عربي/إنجليزي، ثم نزّل مستند Word بمقاس A4 وهوامش 2.5 سم وخط 14pt وتباعد 1.5 — جاهزًا للتعديل في Microsoft Word.",
      heroPoint1: "PDF نصي مباشر + OCR للصور والملفات الممسوحة",
      heroPoint2: "تنسيق A4 دقيق مع اتجاه تلقائي عربي/إنجليزي",
      heroPoint3: "محاولة استخراج الجداول وتحويلها إلى جداول Word قابلة للتعديل",
      specTitle: "مواصفات الملف الناتج",
      spec1Label: "مقاس الصفحة",
      spec2Label: "الهوامش",
      spec2Value: "2.5 سم من كل جهة",
      spec3Label: "النص الأساسي",
      spec3Value: "14pt • تباعد 1.5",
      spec4Label: "لغات OCR",
      spec4Value: "العربية • الإنجليزية • الاثنان",
      specNote: "لا تسجيل، ولا اشتراك، ولا يُرفع ملفك أو أي بيانات إلى أي سيرفر.",
      toolKicker: "محوّل الصور وPDF إلى Word",
      toolTitle: "ارفع ملفاتك، راجع النص، ثم نزّل ملف Word",
      toolSubtitle:
        "كل شيء يتم داخل متصفحك: قراءة PDF النصي مباشرة، أو تشغيل OCR للصور والملفات الممسوحة ضوئيًا. راجع النص المستخرج قبل التنزيل؛ الجودة تعتمد على وضوح المصدر.",
      uploadStepTitle: "اختر الصور أو ملفات PDF",
      uploadStepHint: "يمكنك إضافة أكثر من ملف — حتى 10 ملفات في المرة الواحدة.",
      dropTitle: "اسحب ملفاتك هنا أو اضغط للاختيار",
      dropHint: "JPG • PNG • WEBP • PDF — بحد أقصى 25 ميجابايت للملف",
      dropFormats:
        "الصور والملفات الممسوحة تُقرأ عبر OCR، وملفات PDF النصية تُقرأ مباشرة.",
      privacyNote: "ملفاتك لا تترك جهازك: التحليل والتحويل يتمان داخل المتصفح فقط.",
      filesTitle: "الملفات المضافة",
      settingsStepTitle: "اختر لغة OCR وطريقة القراءة",
      settingsStepHint:
        "الوضع التلقائي يقرأ PDF النصي مباشرة ويستخدم OCR فقط عند الحاجة.",
      langLabel: "لغة النص داخل الملفات",
      langAr: "العربية",
      langEn: "الإنجليزية",
      langBoth: "العربية + الإنجليزية",
      langHint: "اختر «العربية + الإنجليزية» عند اختلاط اللغتين؛ قد يكون أبطأ قليلًا.",
      modeLabel: "طريقة القراءة",
      modeAuto: "تلقائي (موصى به)",
      modeAutoHint: "نص PDF مباشر عند توفره، وOCR عند غياب النص.",
      modeOcr: "OCR دائمًا",
      modeOcrHint: "يفيد مع الملفات الممسوحة أو النص غير القابل للتحديد.",
      modeText: "نص PDF فقط",
      modeTextHint: "أسرع، لكنه لا يعمل مع الصور أو الملفات الممسوحة.",
      convertBtn: "استخراج النص وتحويله",
      resetBtn: "إعادة الضبط",
      progressIdle: "جارٍ التجهيز…",
      progressNote:
        "قد يستغرق OCR بعض الوقت حسب عدد الصفحات وحجم الملفات. لا تغلق الصفحة أثناء التحويل.",
      warnTitle: "اقرأ هذا قبل الاعتماد على الملف",
      previewStepTitle: "راجع النص المستخرج قبل التنزيل",
      previewStepHint:
        "يمكنك التعديل مباشرة في المربعات. أسطر الجداول تظهر مفصولة بعلامة Tab، وكل سطر يبدأ بـ # يُحوَّل إلى عنوان عريض.",
      previewEmpty: "لا توجد صفحات بعد — أضف ملفات ثم اضغط «استخراج النص».",
      previewLegend: "لأعمدة الجداول",
      downloadBtn: "تنزيل ملف Word (.docx)",
      waCta: "تحتاج تنسيقًا احترافيًا؟ تواصل عبر واتساب",
      downloadHint:
        "الملف الناتج Word قابل للتعديل؛ راجعه في Microsoft Word واضبط أي جدول أو تنسيق يحتاج تصحيحًا يدويًا.",
      howKicker: "كيف تعمل؟",
      howTitle: "من ملف ممسوح إلى Word منسّق في ثلاث خطوات",
      howLead: "لا رفع لأي ملف، ولا حاجة لتثبيت برامج OCR على جهازك.",
      how1Title: "أضف الصور أو ملفات PDF",
      how1Text:
        "اسحب الملفات أو اخترها من جهازك. يمكن خلط الصور وPDF في نفس الدفعة.",
      how2Title: "اختر اللغة وطريقة القراءة",
      how2Text:
        "حدّد العربية أو الإنجليزية أو الاثنين، ثم اترك الوضع التلقائي يختار النص المباشر أو OCR.",
      how3Title: "راجع النص ونزّل Word",
      how3Text:
        "عدّل أي أخطاء في المعاينة، ثم نزّل ملف .docx بمقاس A4 وهوامش 2.5 سم ونص 14pt.",
      noteTitle: "تنبيه مهم عن الدقة",
      noteText:
        "جودة OCR والتنسيق تعتمد على وضوح المصدر: جودة التصوير، الاستقامة، التباين، ولغة النص. استخراج الجداول من الصور والملفات الممسوحة يعتمد على قواعد تقديرية وقد يحتاج تصحيحًا يدويًا. هذه الأداة لا تغني عن المراجعة النهائية داخل Microsoft Word قبل التسليم أو الطباعة.",
      footerAbout:
        "أدوات مجانية تعمل داخل المتصفح لمساعدة الباحثين على تقديم رسائل علمية أنيقة ومنظمة.",
      footerLinksTitle: "روابط سريعة",
      footerLinkHome: "الموقع الرئيسي",
      footerLinkAts: "فحص جاهزية السيرة ATS",
      footerLinkChecker: "فحص ملفات Word وPDF",
      footerLinkBreaks: "استوديو فواصل الرسالة",
      footerLinkCv: "نموذج بيانات السيرة",
      footerContactTitle: "تواصل مباشر",
      footerContactText: "محتاج تنسيق الرسالة كاملة أو مراجعة الملف بعد التحويل؟",
      footerWa: "تواصل عبر واتساب",
      footerRights: "جميع الحقوق محفوظة.",

      fileCountOne: "ملف واحد",
      fileCountMany: "{n} ملفات",
      fileMeta: "{size} • {type}",
      fileTypePdf: "PDF",
      fileTypeImage: "صورة",
      pageBadge: "صفحة",
      pageLabel: "{file} — صفحة {i}",
      pageMeta: "{n} حرفًا",
      pageMetaEmpty: "لا يوجد نص",
      previewCount: "{pages} صفحة • {chars} حرفًا",
      previewCountOne: "{pages} صفحة • {chars} حرفًا",
      previewTableCount: "{n} جدول تقريبي",
      previewTableCountOne: "{n} جدول تقريبي",
      pageWarning: "لم يُستخرج نص من هذه الصفحة — قد تكون الصورة غير واضحة أو فارغة.",

      statusPrepare: "جارٍ تجهيز الملفات وقراءة عدد الصفحات…",
      statusFile: "الملف {i} من {n} — {name}",
      statusPdfText: "استخراج نص PDF — صفحة {i} من {n}",
      statusOcr: "قراءة OCR — صفحة {i} من {n}",
      statusEngine: "جارٍ تحميل محرك OCR وبيانات اللغة لأول مرة…",
      statusDone: "تم استخراج {n} صفحة — راجع النص بالأسفل.",
      statusDoneOne: "تم استخراج {n} صفحة — راجع النص بالأسفل.",
      statusDoneEmpty: "لم يُستخرج أي نص — جرّب وضع OCR أو صورة أوضح.",
      statusFailed: "تعذّر إكمال التحويل.",

      warnAccuracy:
        "جودة OCR والتنسيق تعتمد على وضوح المصدر، ولا تغني عن المراجعة النهائية في Microsoft Word.",
      warnOcr:
        "تم استخدام OCR: راجع الأخطاء المحتملة في الحروف والأرقام العربية/الإنجليزية قبل الاعتماد على النص.",
      warnTablesFound:
        "تم اكتشاف {n} جدول تقريبي وتحويله إلى جدول Word — راجع حدود الأعمدة والصفوف يدويًا.",
      warnTablesFoundOne:
        "تم اكتشاف {n} جدول تقريبي وتحويله إلى جدول Word — راجع حدود الأعمدة والصفوف يدويًا.",
      warnTablesGeneric:
        "استخراج الجداول من الصور وملفات PDF تقديري، وقد تظهر بعض الجداول كنص عادي أو تحتاج تعديلًا يدويًا.",
      warnScannedText:
        "بعض صفحات PDF لا تحتوي على طبقة نص (ممسوحة ضوئيًا) وتم تخطيها لأنك اخترت «نص PDF فقط». أعد التحويل بالوضع التلقائي أو OCR.",
      warnNoText:
        "بعض الصفحات لم يُستخرج منها نص. جرّب صورة أوضح أو اختر لغة OCR الصحيحة قبل التنزيل.",

      toastNoFiles: "أضف ملفًا واحدًا على الأقل أولًا.",
      toastBadType: "نوع الملف غير مدعوم: {name}",
      toastTooBig: "الملف أكبر من 25 ميجابايت: {name}",
      toastTotalBig: "الحجم الإجمالي للملفات أكبر من 80 ميجابايت.",
      toastMaxFiles: "يمكن إضافة 10 ملفات كحد أقصى.",
      toastRemoved: "تم حذف الملف.",
      toastDone: "تم استخراج النص — راجعه ثم نزّل ملف Word.",
      toastNoTextPages: "لا يوجد نص كافٍ لإنشاء ملف Word.",
      toastLibMissing: "تعذّر تحميل مكتبة القراءة — تحقق من اتصال الإنترنت ثم أعد المحاولة.",
      toastPdfFail: "تعذّرت قراءة ملف PDF: {name}",
      toastOcrFail: "تعذّرت قراءة الصفحة عبر OCR — تم تخطيها.",
      toastDownloaded: "تم تنزيل ملف Word.",
      toastBusy: "انتظر انتهاء التحويل الحالي.",
      toastEmptyPreview: "كل الصفحات فارغة — أضف نصًا أو أعد التحويل.",
      toastHeavy: "عدد الصفحات كبير — قد يستغرق OCR عدة دقائق.",

      waMessage:
        "مرحبًا أستاذ كريم، استخدمت أداة تحويل الصور وPDF إلى Word وأحتاج مراجعة التنسيق النهائي قبل التسليم.",
      docTitle: "مستند محوّل من الصور وPDF"
    },

    en: {
      pageTitle: "Convert Images & PDF to Formatted Word | Mr/ Karim Osama",
      backHome: "Back to site",
      waShort: "WhatsApp",
      heroBadge: "100% in your browser • no file uploads",
      heroTitle1: "Convert images and PDF files",
      heroTitle2: "into formatted Word",
      heroLead:
        "Upload JPG, PNG, WEBP images or PDF files, extract text with Arabic/English OCR, then download a Word document in A4 with 2.5 cm margins, 14pt body text and 1.5 line spacing — ready to edit in Microsoft Word.",
      heroPoint1: "Direct text-PDF reading + OCR for images and scanned files",
      heroPoint2: "Precise A4 formatting with automatic Arabic/English direction",
      heroPoint3: "Heuristic table detection converted to editable Word tables",
      specTitle: "Output specifications",
      spec1Label: "Page size",
      spec2Label: "Margins",
      spec2Value: "2.5 cm on every side",
      spec3Label: "Body text",
      spec3Value: "14pt • 1.5 spacing",
      spec4Label: "OCR languages",
      spec4Value: "Arabic • English • Both",
      specNote: "No sign-up, no subscription, and no file or data is sent to any server.",
      toolKicker: "Images & PDF to Word converter",
      toolTitle: "Upload, review the text, then download your Word file",
      toolSubtitle:
        "Everything happens in your browser: text PDFs are read directly, while images and scanned files use OCR. Review the extracted text before downloading; quality depends on the source clarity.",
      uploadStepTitle: "Choose images or PDF files",
      uploadStepHint: "You can add multiple files — up to 10 files at once.",
      dropTitle: "Drag your files here or click to choose",
      dropHint: "JPG • PNG • WEBP • PDF — up to 25 MB per file",
      dropFormats:
        "Images and scanned files are read with OCR, while text PDFs are read directly.",
      privacyNote: "Your files never leave your device: analysis and conversion happen in the browser.",
      filesTitle: "Added files",
      settingsStepTitle: "Choose the OCR language and reading mode",
      settingsStepHint:
        "Auto mode reads text PDFs directly and only uses OCR when needed.",
      langLabel: "Text language inside the files",
      langAr: "Arabic",
      langEn: "English",
      langBoth: "Arabic + English",
      langHint: "Choose Arabic + English when both languages are mixed; it may be a little slower.",
      modeLabel: "Reading mode",
      modeAuto: "Automatic (recommended)",
      modeAutoHint: "Direct PDF text when available, OCR when the page has no text.",
      modeOcr: "Always OCR",
      modeOcrHint: "Useful for scanned files or text that cannot be selected.",
      modeText: "PDF text only",
      modeTextHint: "Fastest, but it does not work with images or scanned files.",
      convertBtn: "Extract text and convert",
      resetBtn: "Reset",
      progressIdle: "Preparing…",
      progressNote:
        "OCR may take a while depending on page count and file size. Do not close the page while converting.",
      warnTitle: "Read this before relying on the file",
      previewStepTitle: "Review the extracted text before downloading",
      previewStepHint:
        "You can edit directly in the boxes. Table rows appear separated by Tab, and each line starting with # becomes a bold heading.",
      previewEmpty: "No pages yet — add files then press “Extract text”.",
      previewLegend: "for table columns",
      downloadBtn: "Download Word file (.docx)",
      waCta: "Need professional formatting? Message on WhatsApp",
      downloadHint:
        "The output is an editable Word file; review it in Microsoft Word and adjust any table or formatting that needs manual correction.",
      howKicker: "How it works",
      howTitle: "From a scanned file to formatted Word in three steps",
      howLead: "No uploads and no need to install OCR software on your device.",
      how1Title: "Add images or PDF files",
      how1Text: "Drag the files or choose them from your device. You can mix images and PDFs in one batch.",
      how2Title: "Choose the language and reading mode",
      how2Text:
        "Pick Arabic, English, or both, then let Auto mode choose direct text or OCR.",
      how3Title: "Review the text and download Word",
      how3Text:
        "Fix any errors in the preview, then download a .docx in A4 with 2.5 cm margins and 14pt text.",
      noteTitle: "Important accuracy note",
      noteText:
        "OCR and formatting quality depend on source clarity: image quality, alignment, contrast, and language. Table extraction from images and scanned files is heuristic and may need manual correction. This tool does not replace a final review in Microsoft Word before submission or printing.",
      footerAbout:
        "Free browser-based tools that help researchers submit polished, well-organised documents.",
      footerLinksTitle: "Quick links",
      footerLinkHome: "Main site",
      footerLinkAts: "ATS resume readiness check",
      footerLinkChecker: "Word & PDF file checker",
      footerLinkBreaks: "Chapter break studio",
      footerLinkCv: "CV details form",
      footerContactTitle: "Direct contact",
      footerContactText: "Need the whole document formatted or the converted file reviewed?",
      footerWa: "Message on WhatsApp",
      footerRights: "All rights reserved.",

      fileCountOne: "1 file",
      fileCountMany: "{n} files",
      fileMeta: "{size} • {type}",
      fileTypePdf: "PDF",
      fileTypeImage: "Image",
      pageBadge: "Page",
      pageLabel: "{file} — page {i}",
      pageMeta: "{n} characters",
      pageMetaEmpty: "No text",
      previewCount: "{pages} pages • {chars} characters",
      previewCountOne: "{pages} page • {chars} characters",
      previewTableCount: "{n} approximate tables",
      previewTableCountOne: "{n} approximate table",
      pageWarning: "No text was extracted from this page — the image may be unclear or blank.",

      statusPrepare: "Preparing files and reading page counts…",
      statusFile: "File {i} of {n} — {name}",
      statusPdfText: "Extracting PDF text — page {i} of {n}",
      statusOcr: "OCR — page {i} of {n}",
      statusEngine: "Loading the OCR engine and language data for the first time…",
      statusDone: "Extracted {n} pages — review the text below.",
      statusDoneOne: "Extracted {n} page — review the text below.",
      statusDoneEmpty: "No text was extracted — try OCR mode or a clearer image.",
      statusFailed: "The conversion could not be completed.",

      warnAccuracy:
        "OCR and formatting quality depend on source clarity and do not replace a final review in Microsoft Word.",
      warnOcr:
        "OCR was used: review possible errors in Arabic/English letters and numbers before relying on the text.",
      warnTablesFound:
        "Detected {n} approximate tables and converted them to Word tables — check column and row boundaries manually.",
      warnTablesFoundOne:
        "Detected {n} approximate table and converted it to a Word table — check column and row boundaries manually.",
      warnTablesGeneric:
        "Table extraction from images and PDFs is heuristic; some tables may appear as normal text or need manual adjustment.",
      warnScannedText:
        "Some PDF pages have no text layer (scanned) and were skipped because you chose “PDF text only”. Re-run with Auto or OCR.",
      warnNoText:
        "Some pages produced no text. Try a clearer image or the correct OCR language before downloading.",

      toastNoFiles: "Add at least one file first.",
      toastBadType: "Unsupported file type: {name}",
      toastTooBig: "File is larger than 25 MB: {name}",
      toastTotalBig: "Total files exceed 80 MB.",
      toastMaxFiles: "You can add up to 10 files.",
      toastRemoved: "File removed.",
      toastDone: "Text extracted — review it, then download the Word file.",
      toastNoTextPages: "There is not enough text to create a Word file.",
      toastLibMissing: "The reading library could not load — check your connection and try again.",
      toastPdfFail: "Could not read the PDF file: {name}",
      toastOcrFail: "OCR failed for this page — it was skipped.",
      toastDownloaded: "Word file downloaded.",
      toastBusy: "Wait for the current conversion to finish.",
      toastEmptyPreview: "All pages are empty — add text or convert again.",
      toastHeavy: "Large page count — OCR may take several minutes.",

      waMessage:
        "Hello Karim, I used the image/PDF to Word tool and need the final formatting reviewed before submission.",
      docTitle: "Document converted from images and PDF"
    }
  };

  var state = {
    lang: "ar",
    files: [],
    pages: [],
    busy: false,
    worker: null,
    workerLang: "",
    ocrProgress: null,
    ocrStatus: null,
    tableCount: 0,
    ocrUsed: false,
    scannedSkipped: false
  };

  var els = {};
  var toastTimer = null;

  /* ========================================================================
     أدوات مساعدة عامة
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
    var kb = bytes / 1024;
    if (kb < 1024) return Math.round(kb) + " KB";
    return (kb / 1024).toFixed(1) + " MB";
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
    }, 3800);
  }

  function kindOf(file) {
    var name = String(file.name || "").toLowerCase();
    var type = String(file.type || "").toLowerCase();
    if (type === "application/pdf" || /\.pdf$/.test(name)) return "pdf";
    if (/^image\//.test(type) || /\.(jpe?g|png|webp)$/.test(name)) return "image";
    return "";
  }

  function arabicCount(text) {
    var m = String(text).match(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/g);
    return m ? m.length : 0;
  }

  function latinCount(text) {
    var m = String(text).match(/[A-Za-z]/g);
    return m ? m.length : 0;
  }

  function isArabicText(text) {
    var ar = arabicCount(text);
    if (!ar) return false;
    return ar >= latinCount(text) * 0.4;
  }

  function directionOf(text) {
    return isArabicText(text) ? "rtl" : "ltr";
  }

  function normalizeText(text) {
    return repairArabicLigatures(
      String(text || "")
        .replace(/\r\n?/g, "\n")
        .replace(/\u00ad/g, "")
        .replace(/[\uFB00-\uFB06]/g, function (ch) {
          return {
            "\uFB00": "ff",
            "\uFB01": "fi",
            "\uFB02": "fl",
            "\uFB03": "ffi",
            "\uFB04": "ffl",
            "\uFB05": "st",
            "\uFB06": "st"
          }[ch] || ch;
        })
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, " ")
        .replace(/[ \t]+\n/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim()
    );
  }

  function median(values) {
    var arr = values.filter(function (v) {
      return typeof v === "number" && isFinite(v) && v > 0;
    }).slice().sort(function (a, b) { return a - b; });
    if (!arr.length) return 0;
    return arr[Math.floor(arr.length / 2)];
  }

  function percentile(values, p) {
    var arr = values.filter(function (v) {
      return typeof v === "number" && isFinite(v) && v > 0;
    }).slice().sort(function (a, b) { return a - b; });
    if (!arr.length) return 0;
    var index = Math.floor((arr.length - 1) * p);
    return arr[index];
  }

  // إصلاح ترتيب لام-ألف المعكوس في بعض ملفات PDF العربية:
  // pdf.js قد يعيد "األ" بدل "الأ" و"اال" بدل "الا" في بداية الكلمة.
  function repairArabicLigatures(text) {
    return String(text).replace(
      /(^|[\s\u060C\u061B\u061F.,:;!?()\[\]{}«»"'…\-–—])(\u0627)([\u0622\u0623\u0625\u0627])\u0644/g,
      function (match, prefix, alef, second) {
        return prefix + alef + "\u0644" + second;
      }
    );
  }

  function hasPunctuationEnd(text) {
    return /[.!?…:;،؛]$/.test(String(text).trim());
  }

  var HEADING_WORDS = [
    "المقدمة", "مقدمة", "الفصل", "الباب", "الملخص", "ملخص", "الخاتمة", "خاتمة",
    "المراجع", "المراجع والمصادر", "النتائج", "المناقشة", "المنهجية", "منهجية",
    "الإطار النظري", "الدراسات السابقة", "الملاحق", "شكر وتقدير", "الإهداء",
    "abstract", "introduction", "chapter", "conclusion", "references",
    "bibliography", "methodology", "methods", "results", "discussion",
    "literature review", "appendix", "acknowledgements", "dedication"
  ];

  function isHeadingKeyword(text) {
    var clean = String(text).replace(/^#\s*/, "").trim();
    if (!clean || clean.length > 90) return false;
    if (hasPunctuationEnd(clean)) return false;
    var lower = clean.toLowerCase();
    for (var i = 0; i < HEADING_WORDS.length; i++) {
      var word = HEADING_WORDS[i];
      if (lower === word || lower.indexOf(word + " ") === 0) return true;
    }
    // عناوين عربية تبدأ بـ "الفصل/الباب/المبحث" مع رقم أو وصف
    if (/^(الفصل|الباب|المبحث|المطلب)\s/.test(clean)) return true;
    // سطر لاتيني قصير بأحرف كبيرة بالكامل
    if (clean.length >= 4 && clean.length <= 70 && /^[A-Z0-9\s&:,\-]+$/.test(clean)) {
      return true;
    }
    return false;
  }

  /* ========================================================================
     رفع الملفات وإدارتها
     ======================================================================== */
  function cacheEls() {
    els.langToggle = document.getElementById("langToggle");
    els.langToggleLabel = document.getElementById("langToggleLabel");
    els.dropzone = document.getElementById("dropzone");
    els.fileInput = document.getElementById("fileInput");
    els.filePanel = document.getElementById("filePanel");
    els.fileList = document.getElementById("fileList");
    els.fileCount = document.getElementById("fileCount");
    els.ocrLang = document.getElementById("ocrLang");
    els.convertBtn = document.getElementById("convertBtn");
    els.resetBtn = document.getElementById("resetBtn");
    els.progressPanel = document.getElementById("progressPanel");
    els.progressStatus = document.getElementById("progressStatus");
    els.progressPercent = document.getElementById("progressPercent");
    els.progressBar = document.getElementById("progressBar");
    els.warnings = document.getElementById("warnings");
    els.warnList = document.getElementById("warnList");
    els.previewList = document.getElementById("previewList");
    els.previewCount = document.getElementById("previewCount");
    els.downloadBtn = document.getElementById("downloadBtn");
    els.toast = document.getElementById("toast");
    els.waBtn = document.querySelector(".i2w-wa-btn");
  }

  function totalBytes() {
    return state.files.reduce(function (sum, item) {
      return sum + item.size;
    }, 0);
  }

  function addFiles(fileList) {
    if (state.busy) {
      showToast(t("toastBusy"));
      return;
    }
    var incoming = Array.prototype.slice.call(fileList || []);
    if (!incoming.length) return;

    var added = 0;
    for (var i = 0; i < incoming.length; i++) {
      var file = incoming[i];
      if (state.files.length >= MAX_FILES) {
        showToast(t("toastMaxFiles"));
        break;
      }
      if (!kindOf(file)) {
        showToast(fill(t("toastBadType"), { name: file.name }));
        continue;
      }
      if (file.size > MAX_FILE_BYTES) {
        showToast(fill(t("toastTooBig"), { name: file.name }));
        continue;
      }
      var duplicate = state.files.some(function (item) {
        return (
          item.file.name === file.name &&
          item.file.size === file.size &&
          item.file.lastModified === file.lastModified
        );
      });
      if (duplicate) continue;
      if (totalBytes() + file.size > MAX_TOTAL_BYTES) {
        showToast(t("toastTotalBig"));
        break;
      }
      state.files.push({
        file: file,
        kind: kindOf(file),
        size: file.size
      });
      added += 1;
    }

    if (added) {
      resetResults(false);
      renderFiles();
    }
  }

  function renderFiles() {
    if (!els.fileList) return;
    var count = state.files.length;
    els.filePanel.hidden = count === 0;
    els.fileCount.textContent = count
      ? fmtNum(count) + " / " + fmtNum(MAX_FILES)
      : "";

    els.fileList.innerHTML = state.files
      .map(function (item, index) {
        var kind = item.kind === "pdf" ? "pdf" : "image";
        var typeLabel = item.kind === "pdf" ? t("fileTypePdf") : t("fileTypeImage");
        return (
          '<li class="i2w-file">' +
          '<span class="i2w-file-type" data-kind="' + kind + '">' + escapeHtml(typeLabel) + "</span>" +
          '<span class="i2w-file-info">' +
          '<span class="i2w-file-name" title="' + escapeHtml(item.file.name) + '">' + escapeHtml(item.file.name) + "</span>" +
          '<span class="i2w-file-meta">' + escapeHtml(fill(t("fileMeta"), { size: formatBytes(item.size), type: typeLabel })) + "</span>" +
          "</span>" +
          '<button type="button" class="i2w-file-remove" data-index="' + index + '" aria-label="' + escapeHtml(t("resetBtn")) + '">&times;</button>' +
          "</li>"
        );
      })
      .join("");

    els.convertBtn.disabled = state.busy || count === 0;
    els.downloadBtn.disabled = state.busy || !hasUsableText();
    updatePreviewCount();
  }

  function removeFile(index) {
    if (state.busy) return;
    state.files.splice(index, 1);
    resetResults(false);
    renderFiles();
    showToast(t("toastRemoved"));
  }

  /* ========================================================================
     المعاينة
     ======================================================================== */
  function hasUsableText() {
    return state.pages.some(function (page) {
      return String(page.text || "").trim().length > 0;
    });
  }

  function totalChars() {
    return state.pages.reduce(function (sum, page) {
      return sum + String(page.text || "").replace(/\s/g, "").length;
    }, 0);
  }

  function updatePreviewCount() {
    if (!els.previewCount) return;
    if (!state.pages.length) {
      els.previewCount.textContent = t("previewEmpty");
      return;
    }
    var text = fill(t(state.pages.length === 1 ? "previewCountOne" : "previewCount"), {
      pages: fmtNum(state.pages.length),
      chars: fmtNum(totalChars())
    });
    if (state.tableCount > 0) {
      text +=
        " • " +
        fill(t(state.tableCount === 1 ? "previewTableCountOne" : "previewTableCount"), {
          n: fmtNum(state.tableCount)
        });
    }
    els.previewCount.textContent = text;
  }

  function renderPreviewEmpty() {
    if (!els.previewList) return;
    els.previewList.innerHTML =
      '<div class="i2w-preview-empty">' + escapeHtml(t("previewEmpty")) + "</div>";
    updatePreviewCount();
  }

  function appendPageCard(page) {
    if (!els.previewList) return;
    var empty = els.previewList.querySelector(".i2w-preview-empty");
    if (empty) empty.remove();

    var card = document.createElement("article");
    card.className = "i2w-page-card";
    card.dataset.pageId = page.id;

    var head = document.createElement("div");
    head.className = "i2w-page-card-head";

    var title = document.createElement("div");
    title.className = "i2w-page-title";

    var badge = document.createElement("span");
    badge.className = "i2w-page-badge";
    badge.textContent = t("pageBadge") + " " + fmtNum(page.pageIndex);

    var name = document.createElement("span");
    name.className = "i2w-page-name";
    name.textContent = page.fileName;
    name.title = page.fileName;

    title.appendChild(badge);
    title.appendChild(name);

    var meta = document.createElement("span");
    meta.className = "i2w-page-meta";
    meta.textContent = page.text
      ? fill(t("pageMeta"), {
          n: fmtNum(String(page.text).replace(/\s/g, "").length)
        })
      : t("pageMetaEmpty");

    head.appendChild(title);
    head.appendChild(meta);

    var ta = document.createElement("textarea");
    ta.value = page.text || "";
    ta.dir = directionOf(page.text);
    ta.rows = 7;
    ta.spellcheck = false;
    ta.setAttribute("aria-label", fill(t("pageLabel"), {
      file: page.fileName,
      i: fmtNum(page.pageIndex)
    }));

    ta.addEventListener("input", function () {
      page.text = ta.value;
      ta.dir = directionOf(ta.value);
      meta.textContent = ta.value.trim()
        ? fill(t("pageMeta"), {
            n: fmtNum(ta.value.replace(/\s/g, "").length)
          })
        : t("pageMetaEmpty");
      state.tableCount = state.pages.reduce(function (sum, item) {
        return sum + countTablesInText(item.text);
      }, 0);
      els.downloadBtn.disabled = state.busy || !hasUsableText();
      updatePreviewCount();
    });

    card.appendChild(head);
    card.appendChild(ta);

    if (page.warning) {
      var note = document.createElement("p");
      note.className = "i2w-page-note";
      note.textContent = t(page.warning) || page.warning;
      card.appendChild(note);
    }

    els.previewList.appendChild(card);
  }

  function addPage(fileName, pageIndex, text, source, warning) {
    var page = {
      id: "p" + state.pages.length + "-" + Date.now(),
      fileName: fileName,
      pageIndex: pageIndex,
      text: normalizeText(text),
      source: source,
      warning: warning || ""
    };
    state.pages.push(page);
    state.tableCount += countTablesInText(page.text);
    appendPageCard(page);
    updatePreviewCount();
    return page;
  }

  /* ========================================================================
     التقدم والتحذيرات
     ======================================================================== */
  function setProgress(percent, label) {
    var value = Math.max(0, Math.min(100, Math.round(percent)));
    if (els.progressBar) {
      els.progressBar.style.width = value + "%";
      els.progressBar.setAttribute("aria-valuenow", String(value));
    }
    if (els.progressPercent) els.progressPercent.textContent = fmtNum(value) + "%";
    if (label && els.progressStatus) els.progressStatus.textContent = label;
  }

  function setStatus(label) {
    if (els.progressStatus) els.progressStatus.textContent = label;
  }

  function showProgress(show) {
    if (els.progressPanel) els.progressPanel.hidden = !show;
  }

  function clearWarnings() {
    if (els.warnings) els.warnings.hidden = true;
    if (els.warnList) els.warnList.innerHTML = "";
  }

  function renderWarnings() {
    if (!els.warnings || !els.warnList) return;
    var list = [];
    if (state.ocrUsed) list.push(t("warnOcr"));
    if (state.tableCount > 0) {
      list.push(
        fill(t(state.tableCount === 1 ? "warnTablesFoundOne" : "warnTablesFound"), {
          n: fmtNum(state.tableCount)
        })
      );
    }
    if (state.pages.length) list.push(t("warnTablesGeneric"));
    if (state.scannedSkipped) list.push(t("warnScannedText"));
    if (state.pages.some(function (p) { return !String(p.text).trim(); })) {
      list.push(t("warnNoText"));
    }
    list.push(t("warnAccuracy"));

    els.warnList.innerHTML = list
      .map(function (item) { return "<li>" + escapeHtml(item) + "</li>"; })
      .join("");
    els.warnings.hidden = list.length === 0;
  }

  /* ========================================================================
     OCR
     ======================================================================== */
  function currentLang() {
    return (els.ocrLang && els.ocrLang.value) || "ara+eng";
  }

  async function ensureWorker() {
    var lang = currentLang();
    if (state.worker && state.workerLang === lang) return state.worker;

    if (!window.Tesseract || !window.Tesseract.createWorker) {
      throw new Error("tesseract-missing");
    }

    if (state.worker) {
      try { await state.worker.terminate(); } catch (e) { /* تجاهل */ }
      state.worker = null;
      state.workerLang = "";
    }

    setStatus(t("statusEngine"));
    var worker = await window.Tesseract.createWorker(lang, 1, {
      logger: function (m) {
        if (!m) return;
        if (m.status === "recognizing text" && typeof state.ocrProgress === "function") {
          try { state.ocrProgress(m.progress || 0); } catch (e) { /* تجاهل */ }
        }
        if (
          (m.status === "loading tesseract core" ||
            m.status === "initializing tesseract" ||
            m.status === "loading language traineddata" ||
            m.status === "initializing api") &&
          typeof state.ocrStatus === "function"
        ) {
          try { state.ocrStatus(m.status); } catch (e) { /* تجاهل */ }
        }
      }
    });

    state.worker = worker;
    state.workerLang = lang;
    return worker;
  }

  async function terminateWorker() {
    if (!state.worker) return;
    try { await state.worker.terminate(); } catch (e) { /* تجاهل */ }
    state.worker = null;
    state.workerLang = "";
  }

  async function fileToCanvas(file, maxWidth) {
    var bitmap;
    try {
      bitmap = await createImageBitmap(file);
    } catch (e) {
      bitmap = await new Promise(function (resolve, reject) {
        var img = new Image();
        var url = URL.createObjectURL(file);
        img.onload = function () {
          URL.revokeObjectURL(url);
          resolve(img);
        };
        img.onerror = function () {
          URL.revokeObjectURL(url);
          reject(e);
        };
        img.src = url;
      });
    }

    var width = bitmap.width || bitmap.naturalWidth || 0;
    var height = bitmap.height || bitmap.naturalHeight || 0;
    if (!width || !height) throw new Error("image-empty");

    var scale = Math.min(1, maxWidth / width);
    var canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));

    var ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    if (bitmap.close) bitmap.close();
    return canvas;
  }

  function parseTsv(tsv, imageWidth) {
    var rows = String(tsv || "").split(/\r?\n/);
    if (rows.length < 2) return null;

    var words = [];
    for (var i = 1; i < rows.length; i++) {
      if (!rows[i]) continue;
      var cols = rows[i].split("\t");
      if (cols.length < 12) continue;
      var level = cols[0];
      var text = (cols[11] || "").trim();
      var conf = parseFloat(cols[10]);
      if (level !== "5" || !text) continue;
      if (isFinite(conf) && conf < 0) continue;

      words.push({
        block: cols[2],
        par: cols[3],
        line: cols[4],
        left: parseFloat(cols[6]) || 0,
        top: parseFloat(cols[7]) || 0,
        width: parseFloat(cols[8]) || 0,
        height: parseFloat(cols[9]) || 0,
        text: text
      });
    }

    if (!words.length) return null;

    var lineHeight = median(words.map(function (w) { return w.height; })) || 12;
    var gapThreshold = Math.max(lineHeight * 1.15, imageWidth * 0.012);
    var rowTolerance = Math.max(4, lineHeight * 0.55);

    // تجميع الكلمات في صفوف أفقية حسب الإحداثي الرأسي بدلًا من أرقام السطور،
    // حتى تُجمع خلايا الجدول الواحد (التي قد يعطيها Tesseract كتلًا مختلفة) في صف واحد.
    words.sort(function (a, b) {
      return a.top - b.top || a.left - b.left;
    });

    var rows = [];
    words.forEach(function (word) {
      var row = rows[rows.length - 1];
      if (row && Math.abs(word.top - row.top) <= rowTolerance) {
        row.words.push(word);
        row.height = Math.max(row.height, word.height);
      } else {
        rows.push({ top: word.top, words: [word], height: word.height });
      }
    });

    var lines = rows.map(function (row) {
      var rawLineText = row.words.map(function (w) { return w.text; }).join(" ");
      var rtl = isArabicText(rawLineText);
      row.words.sort(function (a, b) {
        return rtl ? b.left - a.left : a.left - b.left;
      });

      var cells = [];
      var cell = null;

      row.words.forEach(function (word) {
        var prev = cell && cell.words.length
          ? cell.words[cell.words.length - 1]
          : null;
        var gap = 0;
        if (prev) {
          gap = rtl
            ? prev.left - (word.left + word.width)
            : word.left - (prev.left + prev.width);
        }

        if (!cell || gap > gapThreshold) {
          cell = { x: word.left, words: [word], text: word.text };
          cells.push(cell);
        } else {
          cell.words.push(word);
          cell.text += " " + word.text;
        }
      });

      return {
        y: imageWidth - row.top,
        size: row.height || lineHeight,
        cells: cells.map(function (c) {
          return { x: c.x, text: cleanCell(c.text) };
        }),
        text: cells.map(function (c) { return cleanCell(c.text); }).join(" ")
      };
    });

    return lines;
  }

  function cleanCell(text) {
    return String(text || "")
      .replace(/\s+/g, " ")
      .replace(/\s+([،.;:!?])/g, "$1")
      .trim();
  }

  async function ocrCanvas(canvas, pageFraction) {
    var worker = await ensureWorker();
    var lastFraction = 0;

    state.ocrProgress = function (progress) {
      lastFraction = progress;
      if (typeof pageFraction === "function") {
        pageFraction(0.05 + Math.min(1, progress) * 0.95);
      }
    };
    state.ocrStatus = null;
    state.ocrUsed = true;

    var result = await worker.recognize(canvas, {}, { text: true, tsv: true });
    state.ocrProgress = null;

    var data = (result && result.data) || {};
    var lines = null;
    if (data.tsv) {
      try {
        lines = parseTsv(data.tsv, canvas.width);
      } catch (e) {
        lines = null;
      }
    }

    if (lines && lines.length) {
      var structured = buildStructuredText(lines, { useFont: false });
      return structured;
    }

    return {
      text: normalizeText(data.text || ""),
      tables: 0
    };
  }

  /* ========================================================================
     استخراج نص PDF عبر pdf.js
     ======================================================================== */
  function pdfItemsToLines(items) {
    var usable = [];
    items.forEach(function (item) {
      if (!item || !item.str) return;
      var str = String(item.str).replace(/\s+/g, " ").trim();
      if (!str) return;
      var tr = item.transform || [1, 0, 0, 1, 0, 0];
      var size = item.height || Math.hypot(tr[2], tr[3]) || 10;
      usable.push({
        str: str,
        x: tr[4],
        y: tr[5],
        width: item.width || 0,
        size: size
      });
    });

    if (!usable.length) return [];

    usable.sort(function (a, b) { return b.y - a.y; });

    var rawLines = [];
    usable.forEach(function (item) {
      var line = rawLines[rawLines.length - 1];
      var tolerance = Math.max(2.5, item.size * 0.42);
      if (line && Math.abs(line.y - item.y) <= tolerance) {
        line.items.push(item);
      } else {
        rawLines.push({ y: item.y, items: [item], size: item.size });
      }
    });

    var lines = [];
    rawLines.forEach(function (line) {
      var rawText = line.items.map(function (i) { return i.str; }).join(" ");
      var rtl = isArabicText(rawText);
      line.items.sort(function (a, b) {
        return rtl ? b.x - a.x : a.x - b.x;
      });

      var size = median(line.items.map(function (i) { return i.size; })) || line.size || 10;
      var cells = [];
      var cell = null;

      line.items.forEach(function (item) {
        var prevEnd = cell ? cell.end : 0;
        var gap = cell ? (rtl ? prevEnd - (item.x + item.width) : item.x - prevEnd) : 0;
        var threshold = Math.max(22, size * 1.55);

        if (!cell || gap > threshold) {
          cell = {
            x: item.x,
            end: rtl ? item.x : item.x + item.width,
            items: [item],
            text: item.str
          };
          cells.push(cell);
        } else {
          var needsSpace = Math.abs(gap) > size * 0.16;
          cell.text += (needsSpace ? " " : "") + item.str;
          cell.items.push(item);
          cell.end = rtl
            ? Math.min(cell.end, item.x)
            : Math.max(cell.end, item.x + item.width);
        }
      });

      cells.forEach(function (c) {
        c.text = cleanCell(c.text);
      });

      lines.push({
        y: line.y,
        size: size,
        cells: cells.map(function (c) { return { x: c.x, text: c.text }; }),
        text: cells.map(function (c) { return c.text; }).join(" ")
      });
    });

    return lines;
  }

  function buildStructuredText(lines, options) {
    if (!lines || !lines.length) return { text: "", tables: 0 };

    var opts = options || {};
    var useFont = opts.useFont !== false;
    var sizes = useFont ? lines.map(function (l) { return l.size; }) : [];
    var baseSize = median(sizes);

    var blocks = [];
    var paragraph = [];
    var tables = 0;

    var gaps = [];
    for (var gi = 1; gi < lines.length; gi++) {
      var verticalGap = lines[gi - 1].y - lines[gi].y;
      if (verticalGap > 0) gaps.push(verticalGap);
    }
    var gapFloor = percentile(gaps, 0.25);

    function flushParagraph() {
      if (!paragraph.length) return;
      var text = paragraph
        .reduce(function (acc, line, index) {
          var piece = line.text.trim();
          if (!piece) return acc;
          if (!acc) return piece;
          if (/-$/.test(acc) && /^[a-z]/.test(piece)) {
            return acc.slice(0, -1) + piece;
          }
          return acc + " " + piece;
        }, "")
        .replace(/\s+/g, " ")
        .trim();

      if (text) {
        var maxSize = Math.max.apply(
          null,
          paragraph.map(function (l) { return l.size || 0; })
        );
        var bigHeading = useFont && baseSize > 0 && maxSize > baseSize * 1.14;
        var heading =
          paragraph.length === 1 &&
          text.length <= 100 &&
          !hasPunctuationEnd(text) &&
          (bigHeading || isHeadingKeyword(text));

        blocks.push((heading ? "# " : "") + text);
      }
      paragraph = [];
    }

    var i = 0;
    while (i < lines.length) {
      var line = lines[i];

      // اكتشاف جدول: صفوف متتالية بنفس عدد الأعمدة وتقارب في بداية العمود الأول
      if (line.cells && line.cells.length >= 2) {
        var j = i;
        while (
          j < lines.length &&
          lines[j].cells &&
          lines[j].cells.length === line.cells.length &&
          Math.abs(lines[j].cells[0].x - line.cells[0].x) <= 34
        ) {
          j += 1;
        }
        if (j - i >= 2) {
          flushParagraph();
          var rows = [];
          for (var r = i; r < j; r++) {
            var row = lines[r].cells.map(function (c) { return c.text; });
            if (row.some(function (c) { return c; })) {
              rows.push(row.join("\t"));
            }
          }
          if (rows.length >= 2) {
            blocks.push(rows.join("\n"));
            tables += 1;
          }
          i = j;
          continue;
        }
      }

      if (paragraph.length) {
        var prev = lines[i - 1];
        var gap = prev.y - line.y;
        var lineHeight = Math.max(prev.size || 0, line.size || 0, 10);
        var sizeChanged =
          useFont &&
          Math.abs((prev.size || 0) - (line.size || 0)) >
            Math.max(1.2, lineHeight * 0.12);
        var breakThreshold = Math.max(lineHeight * 1.35, gapFloor * 1.2);
        if (gap > breakThreshold || sizeChanged) flushParagraph();
      }

      paragraph.push(line);
      i += 1;
    }

    flushParagraph();

    return {
      text: normalizeText(blocks.join("\n\n")),
      tables: tables
    };
  }

  async function extractPdfPageText(page) {
    var content = await page.getTextContent();
    var lines = pdfItemsToLines(content.items || []);
    return buildStructuredText(lines, { useFont: true });
  }

  function renderPdfPage(page) {
    var base = page.getViewport({ scale: 1 });
    var scale = Math.min(2.4, OCR_TARGET_WIDTH / Math.max(1, base.width));
    var viewport = page.getViewport({ scale: scale });
    var canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(viewport.width));
    canvas.height = Math.max(1, Math.round(viewport.height));

    var ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    return page.render({ canvasContext: ctx, viewport: viewport }).promise.then(function () {
      return canvas;
    });
  }

  /* ========================================================================
     التحويل
     ======================================================================== */
  function readMode() {
    var checked = document.querySelector('input[name="readMode"]:checked');
    return checked ? checked.value : "auto";
  }

  async function prepareJobs() {
    var jobs = [];

    for (var i = 0; i < state.files.length; i++) {
      var entry = state.files[i];
      if (entry.kind === "image") {
        jobs.push({
          file: entry.file,
          kind: "image",
          pages: [{ index: 1 }]
        });
        continue;
      }

      if (!window.pdfjsLib) throw new Error("pdfjs-missing");

      var buffer = await entry.file.arrayBuffer();
      var pdf = await window.pdfjsLib.getDocument({ data: buffer }).promise;
      var pages = [];
      for (var p = 1; p <= pdf.numPages; p++) pages.push({ index: p });

      jobs.push({
        file: entry.file,
        kind: "pdf",
        pdf: pdf,
        pages: pages
      });
    }

    return jobs;
  }

  async function convert() {
    if (state.busy) {
      showToast(t("toastBusy"));
      return;
    }
    if (!state.files.length) {
      showToast(t("toastNoFiles"));
      return;
    }

    state.busy = true;
    state.pages = [];
    state.tableCount = 0;
    state.ocrUsed = false;
    state.scannedSkipped = false;

    els.previewList.innerHTML = "";
    clearWarnings();
    renderPreviewEmpty();
    showProgress(true);
    setProgress(0, t("statusPrepare"));
    els.convertBtn.disabled = true;
    els.resetBtn.disabled = true;
    renderFiles();
    els.downloadBtn.disabled = true;

    var jobs = [];
    var totalPages = 0;
    var donePages = 0;
    var mode = readMode();

    try {
      jobs = await prepareJobs();
      totalPages = jobs.reduce(function (sum, job) {
        return sum + job.pages.length;
      }, 0);

      if (totalPages > 30) showToast(t("toastHeavy"));

      var fileIndex = 0;
      for (var j = 0; j < jobs.length; j++) {
        var job = jobs[j];
        fileIndex = j + 1;

        for (var k = 0; k < job.pages.length; k++) {
          var pageInfo = job.pages[k];
          var pageFraction = function (fraction) {
            var overall = ((donePages + Math.max(0, Math.min(1, fraction))) / Math.max(1, totalPages)) * 100;
            setProgress(overall);
          };

          setStatus(
            fill(t("statusFile"), {
              i: fmtNum(fileIndex),
              n: fmtNum(jobs.length),
              name: job.file.name
            })
          );

          try {
            if (job.kind === "image") {
              setStatus(
                fill(t("statusOcr"), {
                  i: fmtNum(1),
                  n: fmtNum(1)
                })
              );
              var canvas = await fileToCanvas(job.file, OCR_TARGET_WIDTH);
              pageFraction(0.08);
              var ocr = await ocrCanvas(canvas, pageFraction);
              canvas.width = 0;
              canvas.height = 0;
              addPage(job.file.name, 1, ocr.text, "ocr");
            } else {
              var pdfPage = await job.pdf.getPage(pageInfo.index);

              if (mode === "text" || mode === "auto") {
                setStatus(
                  fill(t("statusPdfText"), {
                    i: fmtNum(pageInfo.index),
                    n: fmtNum(job.pages.length)
                  })
                );
                var extracted = await extractPdfPageText(pdfPage);
                var plainLength = extracted.text.replace(/\s/g, "").length;
                var usableText =
                  plainLength >= 4 || (mode === "text" && plainLength > 0);

                if (usableText) {
                  pageFraction(1);
                  addPage(job.file.name, pageInfo.index, extracted.text, "pdf");
                } else if (mode === "text") {
                  state.scannedSkipped = true;
                  addPage(
                    job.file.name,
                    pageInfo.index,
                    "",
                    "empty",
                    "pageWarning"
                  );
                  pageFraction(1);
                } else {
                  setStatus(
                    fill(t("statusOcr"), {
                      i: fmtNum(pageInfo.index),
                      n: fmtNum(job.pages.length)
                    })
                  );
                  var rendered = await renderPdfPage(pdfPage);
                  pageFraction(0.05);
                  var pageOcr = await ocrCanvas(rendered, pageFraction);
                  rendered.width = 0;
                  rendered.height = 0;
                  addPage(job.file.name, pageInfo.index, pageOcr.text, "ocr");
                }
              } else {
                setStatus(
                  fill(t("statusOcr"), {
                    i: fmtNum(pageInfo.index),
                    n: fmtNum(job.pages.length)
                  })
                );
                var rendered2 = await renderPdfPage(pdfPage);
                pageFraction(0.05);
                var pageOcr2 = await ocrCanvas(rendered2, pageFraction);
                rendered2.width = 0;
                rendered2.height = 0;
                addPage(job.file.name, pageInfo.index, pageOcr2.text, "ocr");
              }

              if (pdfPage.cleanup) pdfPage.cleanup();
            }
          } catch (pageError) {
            console.error(pageError);
            if (job.kind === "pdf") {
              addPage(job.file.name, pageInfo.index, "", "empty", "pageWarning");
            }
            showToast(t("toastOcrFail"), "error");
          }

          donePages += 1;
          setProgress((donePages / Math.max(1, totalPages)) * 100);
        }

        if (job.pdf && job.pdf.destroy) {
          try { await job.pdf.destroy(); } catch (e) { /* تجاهل */ }
        }
      }

      if (hasUsableText()) {
        setStatus(
          fill(t(state.pages.length === 1 ? "statusDoneOne" : "statusDone"), {
            n: fmtNum(state.pages.length)
          })
        );
        setProgress(100);
        showToast(t("toastDone"));
      } else {
        setStatus(t("statusDoneEmpty"));
        showToast(t("toastNoTextPages"), "error");
      }

      renderWarnings();
      updatePreviewCount();

      if (hasUsableText()) {
        els.previewList.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } catch (error) {
      console.error(error);
      var message = t("statusFailed");
      if (error && error.message === "pdfjs-missing") message = t("toastLibMissing");
      if (error && error.message === "tesseract-missing") message = t("toastLibMissing");
      setStatus(message);
      showToast(message, "error");
    } finally {
      await terminateWorker();
      state.busy = false;
      els.convertBtn.disabled = state.files.length === 0;
      els.resetBtn.disabled = false;
      els.downloadBtn.disabled = !hasUsableText();
      renderFiles();
      window.setTimeout(function () {
        if (!state.busy) showProgress(false);
      }, 1600);
    }
  }

  /* ========================================================================
     تحويل النص إلى كتل (فقرات / عناوين / جداول)
     ======================================================================== */
  function countTablesInText(text) {
    var blocks = String(text || "").split(/\n[ \t]*\n+/);
    var count = 0;
    blocks.forEach(function (block) {
      var lines = block.split(/\n/).filter(function (l) {
        return l.trim().length > 0;
      });
      if (lines.length < 2) return;
      var tableRows = lines.filter(function (l) {
        return l.split("\t").length >= 2;
      });
      if (tableRows.length >= 2 && tableRows.length >= lines.length - 1) {
        count += 1;
      }
    });
    return count;
  }

  function parsePagesToBlocks() {
    var blocks = [];
    var hasContent = false;

    state.pages.forEach(function (page, index) {
      var text = normalizeText(page.text);
      if (!text) return;

      if (hasContent && index > 0) {
        blocks.push({ type: "pagebreak" });
      }

      var rawBlocks = text.split(/\n[ \t]*\n+/);
      rawBlocks.forEach(function (rawBlock) {
        var lines = rawBlock
          .split(/\n/)
          .map(function (line) { return line.replace(/[ \t]+$/g, ""); })
          .filter(function (line) { return line.trim().length > 0; });

        if (!lines.length) return;

        if (lines.length === 1 && /^#\s+/.test(lines[0].trim())) {
          blocks.push({
            type: "heading",
            text: lines[0].replace(/^#\s+/, "").trim()
          });
          hasContent = true;
          return;
        }

        var tableRows = lines.filter(function (line) {
          return line.split("\t").length >= 2;
        });

        if (tableRows.length >= 2 && tableRows.length >= lines.length - 1) {
          var rows = tableRows.map(function (line) {
            return line
              .split("\t")
              .map(function (cell) { return cell.replace(/\s+/g, " ").trim(); });
          });
          if (rows.length >= 2) {
            blocks.push({ type: "table", rows: rows });
            hasContent = true;
            return;
          }
        }

        var textLine = lines.join(" ").replace(/[ \t]+/g, " ").trim();
        if (!textLine) return;

        var heading =
          lines.length === 1 &&
          textLine.length <= 90 &&
          !hasPunctuationEnd(textLine) &&
          /^#\s+/.test(lines[0].trim());

        if (heading) {
          blocks.push({
            type: "heading",
            text: textLine.replace(/^#\s+/, "")
          });
        } else if (lines.length === 1 && isHeadingKeyword(textLine)) {
          blocks.push({ type: "heading", text: textLine });
        } else {
          blocks.push({ type: "para", text: textLine.replace(/^#\s+/, "") });
        }
        hasContent = true;
      });
    });

    return blocks;
  }

  /* ========================================================================
     توليد DOCX (OOXML) + ZIP بدون مكتبات
     ======================================================================== */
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

  function runProperties(options) {
    var opts = options || {};
    var size = opts.size || 28;
    var rtl = !!opts.rtl;
    var parts = [];
    parts.push(
      '<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Arial" w:eastAsia="Times New Roman"/>'
    );
    if (opts.bold) parts.push("<w:b/><w:bCs/>");
    parts.push('<w:sz w:val="' + size + '"/><w:szCs w:val="' + size + '"/>');
    if (rtl) parts.push("<w:rtl/><w:cs/>");
    return "<w:rPr>" + parts.join("") + "</w:rPr>";
  }

  function paragraphXml(text, options) {
    var opts = options || {};
    var rtl = opts.rtl != null ? opts.rtl : isArabicText(text);
    var size = opts.size || 28;
    var pPr = [];

    if (opts.style) pPr.push('<w:pStyle w:val="' + opts.style + '"/>');
    if (opts.keepNext) pPr.push("<w:keepNext/>");
    if (rtl) pPr.push("<w:bidi/>");
    pPr.push(
      '<w:spacing w:before="' + (opts.before != null ? opts.before : 120) +
      '" w:after="' + (opts.after != null ? opts.after : 120) +
      '" w:line="360" w:lineRule="auto"/>'
    );
    var align = opts.align || (opts.style === "Heading1" ? (rtl ? "right" : "left") : "both");
    pPr.push('<w:jc w:val="' + align + '"/>');

    var run =
      "<w:r>" +
      runProperties({ bold: opts.bold, size: size, rtl: rtl }) +
      '<w:t xml:space="preserve">' + xmlEscape(text) + "</w:t>" +
      "</w:r>";

    return "<w:p><w:pPr>" + pPr.join("") + "</w:pPr>" + run + "</w:p>";
  }

  function pageBreakXml() {
    return "<w:p><w:r><w:br w:type=\"page\"/></w:r></w:p>";
  }

  function cellParagraphXml(text, options) {
    var opts = options || {};
    var rtl = isArabicText(text);
    var size = opts.size || 24;
    var pPr = [];

    if (rtl) pPr.push("<w:bidi/>");
    pPr.push('<w:spacing w:before="20" w:after="20" w:line="240" w:lineRule="auto"/>');
    pPr.push('<w:jc w:val="' + (rtl ? "right" : "left") + '"/>');

    var run =
      "<w:r>" +
      runProperties({ bold: opts.bold, size: size, rtl: rtl }) +
      '<w:t xml:space="preserve">' + xmlEscape(text) + "</w:t>" +
      "</w:r>";

    return "<w:p><w:pPr>" + pPr.join("") + "</w:pPr>" + run + "</w:p>";
  }

  function tableXml(rows) {
    var columnCount = rows.reduce(function (max, row) {
      return Math.max(max, row.length);
    }, 1);
    if (columnCount < 2) return paragraphXml(rows[0].join(" "), {});
    if (columnCount > 12) columnCount = 12;

    var normalized = rows.map(function (row) {
      var copy = row.slice(0, columnCount);
      while (copy.length < columnCount) copy.push("");
      return copy;
    });

    var rtl = normalized.some(function (row) {
      return row.some(function (cell) { return isArabicText(cell); });
    });

    var contentWidth = 9072;
    var colWidth = Math.floor(contentWidth / columnCount);
    var grid = "";
    for (var g = 0; g < columnCount; g++) {
      grid += '<w:gridCol w:w="' + colWidth + '"/>';
    }

    var borders =
      "<w:tblBorders>" +
      ["top", "left", "bottom", "right", "insideH", "insideV"].map(function (side) {
        return '<w:' + side + ' w:val="single" w:sz="4" w:space="0" w:color="9DB2CE"/>';
      }).join("") +
      "</w:tblBorders>";

    var tblPr =
      "<w:tblPr>" +
      '<w:tblStyle w:val="TableGrid"/>' +
      (rtl ? "<w:bidiVisual/>" : "") +
      '<w:tblW w:w="5000" w:type="pct"/>' +
      borders +
      '<w:tblLayout w:type="autofit"/>' +
      '<w:tblCellMar><w:top w:w="60" w:type="dxa"/><w:left w:w="90" w:type="dxa"/><w:bottom w:w="60" w:type="dxa"/><w:right w:w="90" w:type="dxa"/></w:tblCellMar>' +
      "</w:tblPr>";

    var body = normalized
      .map(function (row, rowIndex) {
        var isHeader = rowIndex === 0;
        var cells = row
          .map(function (cellText) {
            var shading = isHeader
              ? '<w:shd w:val="clear" w:color="auto" w:fill="E8EEF7"/>'
              : "";
            return (
              "<w:tc><w:tcPr>" +
              '<w:tcW w:w="' + colWidth + '" w:type="dxa"/>' +
              shading +
              '<w:vAlign w:val="center"/>' +
              "</w:tcPr>" +
              cellParagraphXml(cellText, { bold: isHeader, size: 24 }) +
              "</w:tc>"
            );
          })
          .join("");

        return (
          "<w:tr><w:trPr><w:cantSplit/>" +
          (isHeader ? "<w:tblHeader/>" : "") +
          "</w:trPr>" +
          cells +
          "</w:tr>"
        );
      })
      .join("");

    return "<w:tbl>" + tblPr + "<w:tblGrid>" + grid + "</w:tblGrid>" + body + "</w:tbl>";
  }

  function documentXml(blocks) {
    var body = [];

    blocks.forEach(function (block) {
      if (block.type === "pagebreak") {
        body.push(pageBreakXml());
      } else if (block.type === "heading") {
        body.push(
          paragraphXml(block.text, {
            style: "Heading1",
            bold: true,
            size: 32,
            keepNext: true,
            before: 240,
            after: 120
          })
        );
      } else if (block.type === "table") {
        body.push(tableXml(block.rows));
        body.push('<w:p><w:pPr><w:spacing w:before="0" w:after="60"/></w:pPr></w:p>');
      } else {
        body.push(paragraphXml(block.text, { size: 28 }));
      }
    });

    if (!body.length) {
      body.push(paragraphXml("", {}));
    }

    var sectPr =
      "<w:sectPr>" +
      '<w:pgSz w:w="11906" w:h="16838"/>' +
      '<w:pgMar w:top="1417" w:right="1417" w:bottom="1417" w:left="1417" w:header="708" w:footer="708" w:gutter="0"/>' +
      '<w:cols w:space="708"/>' +
      '<w:docGrid w:linePitch="360"/>' +
      "</w:sectPr>";

    return (
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" ' +
      'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      "<w:body>" +
      body.join("") +
      sectPr +
      "</w:body></w:document>"
    );
  }

  function stylesXml() {
    return (
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
      "<w:docDefaults>" +
      "<w:rPrDefault><w:rPr>" +
      '<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Arial" w:eastAsia="Times New Roman"/>' +
      '<w:sz w:val="28"/><w:szCs w:val="28"/>' +
      '<w:lang w:val="en-US" w:eastAsia="en-US" w:bidi="ar-EG"/>' +
      "</w:rPr></w:rPrDefault>" +
      "<w:pPrDefault><w:pPr>" +
      '<w:spacing w:before="120" w:after="120" w:line="360" w:lineRule="auto"/>' +
      '<w:jc w:val="both"/>' +
      "</w:pPr></w:pPrDefault>" +
      "</w:docDefaults>" +
      '<w:style w:type="paragraph" w:default="1" w:styleId="Normal">' +
      '<w:name w:val="Normal"/><w:qFormat/>' +
      "</w:style>" +
      '<w:style w:type="paragraph" w:styleId="Heading1">' +
      '<w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/>' +
      "<w:pPr><w:keepNext/><w:spacing w:before=\"240\" w:after=\"120\" w:line=\"360\" w:lineRule=\"auto\"/><w:outlineLvl w:val=\"0\"/></w:pPr>" +
      "<w:rPr><w:b/><w:bCs/><w:sz w:val=\"32\"/><w:szCs w:val=\"32\"/></w:rPr>" +
      "</w:style>" +
      '<w:style w:type="table" w:default="1" w:styleId="TableNormal">' +
      '<w:name w:val="Normal Table"/><w:tblPr><w:tblCellMar>' +
      '<w:top w:w="0" w:type="dxa"/><w:left w:w="108" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="108" w:type="dxa"/>' +
      "</w:tblCellMar></w:tblPr></w:style>" +
      '<w:style w:type="table" w:styleId="TableGrid">' +
      '<w:name w:val="Table Grid"/><w:basedOn w:val="TableNormal"/><w:uiPriority w:val="59"/>' +
      "<w:tblPr><w:tblBorders>" +
      ["top", "left", "bottom", "right", "insideH", "insideV"].map(function (side) {
        return '<w:' + side + ' w:val="single" w:sz="4" w:space="0" w:color="9DB2CE"/>';
      }).join("") +
      "</w:tblBorders></w:tblPr>" +
      "</w:style>" +
      "</w:styles>"
    );
  }

  function settingsXml() {
    return (
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
      '<w:defaultTabStop w:val="708"/>' +
      '<w:characterSpacingControl w:val="doNotCompress"/>' +
      '<w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat>' +
      "</w:settings>"
    );
  }

  function coreXml() {
    var now = new Date().toISOString().replace(/\.\d+Z$/, "Z");
    return (
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" ' +
      'xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" ' +
      'xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">' +
      "<dc:title>" + xmlEscape(t("docTitle")) + "</dc:title>" +
      "<dc:creator>Mr/ Karim Osama — Image &amp; PDF to Word</dc:creator>" +
      "<cp:lastModifiedBy>Mr/ Karim Osama</cp:lastModifiedBy>" +
      '<dcterms:created xsi:type="dcterms:W3CDTF">' + now + "</dcterms:created>" +
      '<dcterms:modified xsi:type="dcterms:W3CDTF">' + now + "</dcterms:modified>" +
      "</cp:coreProperties>"
    );
  }

  function appXml() {
    return (
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" ' +
      'xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">' +
      "<Application>Mr/ Karim Osama Tools</Application>" +
      "<DocSecurity>0</DocSecurity>" +
      "<ScaleCrop>false</ScaleCrop>" +
      "<Company>Mr/ Karim Osama</Company>" +
      "<AppVersion>1.0</AppVersion>" +
      "</Properties>"
    );
  }

  function buildDocx() {
    var blocks = parsePagesToBlocks();
    var contentTypes =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
      '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>' +
      '<Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>' +
      '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' +
      '<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>' +
      "</Types>";

    var rootRels =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
      '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>' +
      '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>' +
      "</Relationships>";

    var documentRels =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
      '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>' +
      "</Relationships>";

    return zipStore([
      { name: "[Content_Types].xml", data: contentTypes },
      { name: "_rels/.rels", data: rootRels },
      { name: "docProps/core.xml", data: coreXml() },
      { name: "docProps/app.xml", data: appXml() },
      { name: "word/document.xml", data: documentXml(blocks) },
      { name: "word/styles.xml", data: stylesXml() },
      { name: "word/settings.xml", data: settingsXml() },
      { name: "word/_rels/document.xml.rels", data: documentRels }
    ]);
  }

  function downloadDocx() {
    if (state.busy) {
      showToast(t("toastBusy"));
      return;
    }
    if (!hasUsableText()) {
      showToast(t("toastEmptyPreview"), "error");
      return;
    }

    try {
      var blob = buildDocx();
      var now = new Date();
      var stamp =
        now.getFullYear() +
        String(now.getMonth() + 1).padStart(2, "0") +
        String(now.getDate()).padStart(2, "0") +
        "-" +
        String(now.getHours()).padStart(2, "0") +
        String(now.getMinutes()).padStart(2, "0");
      var url = URL.createObjectURL(blob);
      var link = document.createElement("a");
      link.href = url;
      link.download = "images-pdf-to-word-" + stamp + ".docx";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      showToast(t("toastDownloaded"));
    } catch (error) {
      console.error(error);
      showToast(t("statusFailed"), "error");
    }
  }

  /* ========================================================================
     اللغة والتهيئة
     ======================================================================== */
  function updateWhatsApp() {
    var href = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(t("waMessage"));
    var links = document.querySelectorAll('a[href^="https://wa.me/' + WA_NUMBER + '"]');
    Array.prototype.forEach.call(links, function (link) {
      link.href = href;
    });
    if (els.waBtn) els.waBtn.href = href;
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

    if (els.langToggleLabel) {
      els.langToggleLabel.textContent = state.lang === "ar" ? "English" : "العربية";
    }
    if (els.langToggle) {
      els.langToggle.setAttribute(
        "aria-label",
        state.lang === "ar" ? "Switch to English" : "التبديل إلى العربية"
      );
    }

    updateWhatsApp();
    renderFiles();

    if (state.pages.length) {
      els.previewList.innerHTML = "";
      state.pages.forEach(function (page) {
        appendPageCard(page);
      });
      updatePreviewCount();
      renderWarnings();
    } else {
      renderPreviewEmpty();
    }
  }

  function setLang(lang) {
    state.lang = lang === "en" ? "en" : "ar";
    try {
      localStorage.setItem(LANG_KEY, state.lang);
    } catch (e) { /* تجاهل */ }
    applyTexts();
  }

  function resetResults(clearFiles) {
    if (state.busy) return;
    if (clearFiles) {
      state.files = [];
      if (els.fileInput) els.fileInput.value = "";
    }
    state.pages = [];
    state.tableCount = 0;
    state.ocrUsed = false;
    state.scannedSkipped = false;
    renderPreviewEmpty();
    clearWarnings();
    showProgress(false);
    setProgress(0);
    els.downloadBtn.disabled = true;
    if (els.filePanel) els.filePanel.hidden = state.files.length === 0;
    renderFiles();
  }

  function resetAll() {
    if (state.busy) {
      showToast(t("toastBusy"));
      return;
    }
    resetResults(true);
    renderFiles();
  }

  function bindEvents() {
    els.dropzone.addEventListener("click", function () {
      els.fileInput.click();
    });

    els.dropzone.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        els.fileInput.click();
      }
    });

    els.fileInput.addEventListener("change", function () {
      addFiles(els.fileInput.files);
      els.fileInput.value = "";
    });

    ["dragenter", "dragover"].forEach(function (name) {
      els.dropzone.addEventListener(name, function (event) {
        event.preventDefault();
        els.dropzone.classList.add("is-dragging");
      });
    });

    ["dragleave", "dragend", "drop"].forEach(function (name) {
      els.dropzone.addEventListener(name, function (event) {
        event.preventDefault();
        els.dropzone.classList.remove("is-dragging");
      });
    });

    els.dropzone.addEventListener("drop", function (event) {
      if (event.dataTransfer && event.dataTransfer.files) {
        addFiles(event.dataTransfer.files);
      }
    });

    els.fileList.addEventListener("click", function (event) {
      var button = event.target.closest(".i2w-file-remove");
      if (!button) return;
      removeFile(Number(button.dataset.index));
    });

    els.convertBtn.addEventListener("click", convert);
    els.resetBtn.addEventListener("click", resetAll);
    els.downloadBtn.addEventListener("click", downloadDocx);

    els.langToggle.addEventListener("click", function () {
      setLang(state.lang === "ar" ? "en" : "ar");
    });

    els.ocrLang.addEventListener("change", function () {
      if (state.worker && state.workerLang !== currentLang()) {
        terminateWorker();
      }
    });

    window.addEventListener("beforeunload", function (event) {
      if (!state.busy) return;
      event.preventDefault();
      event.returnValue = "";
    });
  }

  function init() {
    cacheEls();

    if (window.pdfjsLib && window.pdfjsLib.GlobalWorkerOptions) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
    }

    var saved = "ar";
    try {
      saved = localStorage.getItem(LANG_KEY) || "ar";
    } catch (e) { /* تجاهل */ }
    state.lang = saved === "en" ? "en" : "ar";

    var year = document.getElementById("i2wYear");
    if (year) year.textContent = String(new Date().getFullYear());

    bindEvents();
    renderFiles();
    renderPreviewEmpty();
    applyTexts();
    setProgress(0, t("progressIdle"));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
