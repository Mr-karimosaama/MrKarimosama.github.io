/**
 * ============================================================================
 * أداة الفحص المبدئي الخفيف لملفات Word (.docx) و PDF (.pdf)
 * - تعمل 100% داخل المتصفح بدون أي سيرفر أو رفع للملفات.
 * - mammoth.js لقراءة نصوص Word، وpdf.js لقراءة صفحات ونصوص PDF.
 * - النسبة الناتجة مؤشر استرشادي مبدئي وليست مراجعة نهائية.
 * ============================================================================
 */
(function () {
  "use strict";

  const WHATSAPP_NUMBER = "201158430402";
  const MAX_FILE_SIZE = 25 * 1024 * 1024;
  const PDF_SAMPLE_LIMIT = 60;
  const LANG_STORAGE_KEY = "ko-file-checker-lang";
  const PDF_WORKER_URL =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

  /* ==========================================================================
     الترجمة (عربي / إنجليزي)
     ========================================================================== */
  const I18N = {
    ar: {
      metaTitle: "أداة الفحص المبدئي الخفيف لملفات Word وPDF | Mr/ Karim Osama",
      metaDescription:
        "أداة مجانية داخل المتصفح لفحص ملفات Word (.docx) وPDF (.pdf) فحصًا مبدئيًا خفيفًا: عدد الكلمات، العناوين، المسافات الزائدة، وطبقة النص — بدون رفع الملفات.",
      backHome: "العودة للموقع",
      waShort: "واتساب",
      switchLabel: "English",
      switchAria: "English — التبديل إلى الإنجليزية",

      heroBadge: "مجاني • يعمل داخل متصفحك",
      heroTitle1: "أداة الفحص المبدئي الخفيف",
      heroTitle2: "لملفات Word وPDF",
      heroLead:
        "فحص سريع واسترشادي للرسائل العلمية والأبحاث والمستندات، يكشف حجم المحتوى، وتنظيم العناوين، والمسافات الزائدة، وما إذا كان PDF يحتوي على نص قابل للتحديد أو ملفًا ممسوحًا ضوئيًا.",
      heroPoint1: "بدون رفع الملفات لأي سيرفر",
      heroPoint2: "يدعم .docx و .pdf فقط",
      heroPoint3: "نسبة مبدئية مع نقاط القوة والملاحظات",
      heroCardTitle: "3 خطوات فقط",
      step1Title: "ارفع الملف",
      step1Text: "اسحبه أو اختاره من جهازك.",
      step2Title: "افحص فورًا",
      step2Text: "كل التحليل يتم داخل متصفحك.",
      step3Title: "اطلب التنسيق",
      step3Text: "ابعت النتيجة على واتساب في ضغطة.",
      heroCardNote: "لا تسجيل، ولا اشتراك، ولا حفظ لملفاتك.",

      toolKicker: "أداة مستقلة عن فحص السيرة الذاتية ATS",
      toolTitle: "فحص مبدئي لملفات .docx و .pdf",
      toolSubtitle:
        "مناسب للرسائل العلمية والأبحاث والكتب والمستندات. النتيجة مؤشر استرشادي سريع، وليست مراجعة نهائية للتنسيق أو الفهارس أو الجداول أو المراجع.",
      dropTitle: "اسحب الملف هنا أو اضغط للاختيار",
      dropHint: "ملف واحد فقط — الحد الأقصى 25 ميجابايت",
      formats: "Word (.docx) أو PDF (.pdf)",
      dropzoneAria: "اختر ملف Word أو PDF أو اسحبه هنا",
      chooseFileAria: "اختيار ملف Word أو PDF",
      removeFileAria: "إزالة الملف المحدد",
      scanBtn: "ابدأ الفحص المبدئي",
      privacyNote: "ملفاتك تُقرأ داخل المتصفح فقط.",
      statusTitle: "جارٍ قراءة الملف وتحليله...",
      statusDetail: "قد يستغرق بضع ثوانٍ حسب حجم الملف.",
      statusDocx: "جارٍ تحليل مستند Word...",
      statusPdf: "جارٍ فحص صفحات PDF...",
      statusPages: "فحص الصفحة {current} من {total}...",

      resultsKicker: "نتيجة الفحص المبدئي",
      resultsTitle: "ملخص الفحص",
      scoreCaption:
        "مؤشر استرشادي مبني على فحص خفيف للنص والبنية، وليس تقييمًا نهائيًا للتنسيق.",
      scoreBarAria: "النسبة المبدئية للفحص",
      scoreGood: "بنية جيدة مبدئيًا",
      scoreMid: "يحتاج بعض الضبط",
      scoreLow: "يحتاج مراجعة",
      strengthsTitle: "نقاط القوة",
      issuesTitle: "نقاط تحتاج ضبطًا",
      disclaimerTitle: "تنويه مهم",
      disclaimerText:
        "النسبة المئوية مؤشر استرشادي مبدئي فقط، وليست بديلًا عن المراجعة اليدوية الدقيقة للتنسيق، الفهارس، الجداول، ترقيم الصفحات، أو المراجع (EndNote / Zotero). الفحص لا يقيّم الهوامش أو الخطوط أو جودة الصور.",
      requestService: "طلب خدمة التنسيق / المراجعة",
      copySummary: "نسخ ملخص الفحص",
      startOver: "فحص ملف آخر",
      requestNote:
        "زر طلب الخدمة يفتح واتساب برسالة جاهزة تتضمن اسم الملف ونوعه والنسبة المبدئية.",

      howKicker: "بسيطة وآمنة",
      howTitle: "إزاي الأداة بتشتغل؟",
      howLead:
        "لا يتم إرسال الملف إلى أي خادم. يقرأ المتصفح الملف محليًا باستخدام مكتبات مفتوحة المصدر، ثم يعرض ملخصًا سريعًا.",
      how1Title: "اختر الملف",
      how1Text: "اسحب ملف .docx أو .pdf أو اضغط لاختياره من جهازك.",
      how2Title: "فحص فوري",
      how2Text: "نقرأ النص والبنية داخل المتصفح ونحسب المؤشر المبدئي.",
      how3Title: "راجع واطلب",
      how3Text: "شوف الملاحظات، وانسخ الملخص أو اطلب مراجعة متخصصة عبر واتساب.",

      noteTitle: "الفحص المبدئي لا يغني عن المراجعة اليدوية",
      noteText:
        "الأداة لا تقرأ التنسيقات البصرية بدقة (الهوامش، الخطوط، الجداول، الفهارس، ترقيم الصفحات، أو المراجع في EndNote / Zotero). استخدم النسبة كمؤشر سريع، وراجع المستند يدويًا أو اطلب مراجعة متخصصة قبل التسليم.",
      footerAbout:
        "التنسيق الأكاديمي، تصميم العروض، والمراجعة المبدئية للمستندات — أدوات مجانية تعمل داخل المتصفح.",
      footerLinksTitle: "روابط سريعة",
      footerLinkHome: "الموقع الرئيسي",
      footerLinkCv: "نموذج بيانات السيرة الذاتية",
      footerLinkAts: "فحص جاهزية السيرة ATS",
      footerLinkServices: "الخدمات",
      footerContactTitle: "تواصل مباشر",
      footerContactText: "عندك سؤال عن النتيجة أو محتاج مراجعة متخصصة؟",
      footerWa: "تواصل عبر واتساب",
      footerRights: "جميع الحقوق محفوظة.",

      unitKB: "كيلوبايت",
      unitMB: "ميجابايت",
      fileTypeDocx: "Word (.docx)",
      fileTypePdf: "PDF (.pdf)",
      yes: "نعم",
      no: "لا",

      statName: "اسم الملف",
      statType: "نوع الملف",
      statSize: "حجم الملف",
      statWords: "عدد الكلمات",
      statChars: "عدد الحروف",
      statHeadings: "العناوين المكتشفة",
      statParagraphs: "الفقرات / العناصر",
      statBlank: "فقرات فارغة",
      statSpaces: "مسافات زائدة / مزدوجة",
      statOdd: "رموز غير معتادة",
      statPages: "عدد الصفحات",
      statInspected: "الصفحات المفحوصة",
      statTextLayer: "طبقة نص قابلة للتحديد",
      statTextPages: "صفحات بها نص",
      statExtractedChars: "حروف مستخرجة",

      goodWords: "محتوى نصي كافٍ: {words} كلمة.",
      goodHeadings: "عناوين منظمة: {count}.",
      goodParagraphs: "فقرات / عناصر منظمة: {count}.",
      goodNoBlank: "لا فقرات فارغة متكررة بشكل ملحوظ.",
      goodNoSpaces: "لا مسافات زائدة أو مزدوجة بشكل ملحوظ.",
      goodNoOdd: "لا رموز غير معتادة أو محارف غير مقروءة.",
      goodRead: "تمت قراءة الملف واستخراج النص بنجاح.",
      goodPdfPages: "ملف PDF مقروء: {count} صفحة.",
      goodTextLayer: "طبقة النص موجودة وقابلة للتحديد والنسخ.",
      goodAllPagesText: "كل الصفحات المفحوصة تحتوي على نص.",
      goodPdfChars: "نص مستخرج: {count} حرفًا.",
      noStrengths: "لم نرصد نقاط قوة كافية في هذا الفحص الخفيف.",

      issueEmpty: "لم يتم استخراج أي نص؛ قد يكون الملف فارغًا أو تالفًا.",
      issueShort: "المحتوى قصير: {words} كلمة — راجع اكتمال المستند.",
      issueNoHeadings:
        "لم يتم رصد عناوين واضحة؛ قسّم المستند بعناوين رئيسية وفرعية.",
      issueLongPara:
        "فقرات طويلة جدًا: {count} (أطولها {max} كلمة) — يُفضّل تقسيمها.",
      issueBlank: "فقرات فارغة متكررة: {count} — قد تسبب فراغات غير مقصودة.",
      issueSpaces: "مسافات زائدة / مزدوجة: {count} موضعًا.",
      issueOdd: "رموز غير معتادة أو محارف غير مقروءة: {count}.",
      issueScanned:
        "الملف PDF ممسوح ضوئيًا (صورة بدون طبقة نصية)؛ لا يمكن فحص النص أو التنسيقات. يحتاج OCR أو مراجعة يدوية.",
      issuePartialScan: "{count} صفحة من أصل {total} بدون نص قابل للتحديد.",
      issuePdfShort:
        "النص المستخرج قليل جدًا ({count} حرفًا)؛ قد تكون بعض الصفحات صورًا.",
      noIssues: "لم نرصد ملاحظات جوهرية في هذا الفحص الخفيف.",

      copyTitle: "ملخص الفحص المبدئي",
      copyScore: "النسبة المبدئية",
      copyFooter:
        "ملاحظة: النسبة استرشادية وليست بديلًا عن المراجعة اليدوية للتنسيق والفهارس والجداول والمراجع.",
      copyDone: "تم نسخ ملخص الفحص.",
      copyFail: "تعذر النسخ — جرّب مرة أخرى.",

      waGreeting: "السلام عليكم أ/ كريم،",
      waIntro: "أرغب في طلب خدمة التنسيق / المراجعة بعد الفحص المبدئي.",
      waFile: "الملف",
      waType: "النوع",
      waScore: "نسبة الفحص المبدئي",
      waNoResult: "عندي استفسار بخصوص فحص ملف Word/PDF.",

      errType:
        "صيغة غير مدعومة. اختر ملف .docx أو .pdf فقط. (ملفات .doc القديمة غير مدعومة)",
      errSize: "حجم الملف أكبر من 25 ميجابايت. اختر ملفًا أصغر.",
      errEmpty: "الملف فارغ أو لا يمكن قراءته.",
      errCorrupt:
        "الملف تالف أو صيغته لا تطابق امتداده. تأكد من سلامة الملف وحاول مرة أخرى.",
      errPdfPassword:
        "ملف PDF محمي بكلمة مرور. أزل الحماية ثم أعد المحاولة.",
      errPdfCorrupt:
        "تعذر قراءة ملف PDF. تأكد أنه غير تالف وغير محمي بكلمة مرور.",
      errDocxCorrupt:
        "تعذر قراءة ملف Word. تأكد أنه ملف .docx سليم وغير تالف.",
      errLib:
        "تعذر تحميل مكتبة الفحص من الإنترنت. تحقق من الاتصال وأعد تحميل الصفحة.",
      errGeneric: "حدث خطأ أثناء فحص الملف. جرّب ملفًا آخر أو أعد المحاولة.",
    },

    en: {
      metaTitle: "Light Preliminary File Checker for Word & PDF | Mr/ Karim Osama",
      metaDescription:
        "A free in-browser tool that lightly checks Word (.docx) and PDF (.pdf) files: word count, headings, extra spaces, and PDF text layer — no uploads.",
      backHome: "Back to site",
      waShort: "WhatsApp",
      switchLabel: "العربية",
      switchAria: "العربية — Switch to Arabic",

      heroBadge: "Free • Runs in your browser",
      heroTitle1: "Light Preliminary File Checker",
      heroTitle2: "for Word & PDF files",
      heroLead:
        "A quick, indicative check for theses, research papers, and documents. It reveals content size, heading structure, extra spaces, and whether a PDF has selectable text or is a scanned image.",
      heroPoint1: "Files never leave your device",
      heroPoint2: "Supports .docx and .pdf only",
      heroPoint3: "Indicative score with strengths and fixes",
      heroCardTitle: "Only 3 steps",
      step1Title: "Upload the file",
      step1Text: "Drag it in or choose it from your device.",
      step2Title: "Scan instantly",
      step2Text: "All analysis happens in your browser.",
      step3Title: "Request formatting",
      step3Text: "Send the result to WhatsApp in one click.",
      heroCardNote: "No sign-up, no subscription, no file storage.",

      toolKicker: "Independent from the ATS CV checker",
      toolTitle: "Preliminary check for .docx and .pdf files",
      toolSubtitle:
        "Suitable for theses, research, books, and documents. The result is a quick indicative signal, not a final review of formatting, indexes, tables, or references.",
      dropTitle: "Drag the file here or click to choose",
      dropHint: "One file only — maximum 25 MB",
      formats: "Word (.docx) or PDF (.pdf)",
      dropzoneAria: "Choose a Word or PDF file, or drag it here",
      chooseFileAria: "Choose a Word or PDF file",
      removeFileAria: "Remove the selected file",
      scanBtn: "Start preliminary check",
      privacyNote: "Your file is read inside the browser only.",
      statusTitle: "Reading and analyzing the file...",
      statusDetail: "This may take a few seconds depending on file size.",
      statusDocx: "Analyzing the Word document...",
      statusPdf: "Checking PDF pages...",
      statusPages: "Checking page {current} of {total}...",

      resultsKicker: "Preliminary result",
      resultsTitle: "Check summary",
      scoreCaption:
        "An indicative signal based on a light text/structure check, not a final formatting score.",
      scoreBarAria: "Preliminary check score",
      scoreGood: "Good structure at first glance",
      scoreMid: "Needs some adjustment",
      scoreLow: "Needs review",
      strengthsTitle: "Strengths",
      issuesTitle: "Needs attention",
      disclaimerTitle: "Important note",
      disclaimerText:
        "The percentage is only a preliminary indicative signal. It is not a substitute for careful manual review of formatting, indexes, tables, page numbering, or references (EndNote / Zotero). Margins, fonts, and image quality are not evaluated.",
      requestService: "Request formatting / review",
      copySummary: "Copy check summary",
      startOver: "Check another file",
      requestNote:
        "The request button opens WhatsApp with a ready message containing the file name, type, and preliminary score.",

      howKicker: "Simple and private",
      howTitle: "How does it work?",
      howLead:
        "Your file is never sent to a server. The browser reads it locally using open-source libraries, then shows a quick summary.",
      how1Title: "Choose a file",
      how1Text: "Drag a .docx or .pdf file, or click to choose it from your device.",
      how2Title: "Instant scan",
      how2Text: "We read the text and structure in your browser and calculate the indicator.",
      how3Title: "Review and request",
      how3Text: "Read the notes, copy the summary, or request a specialist review on WhatsApp.",

      noteTitle: "A preliminary check does not replace manual review",
      noteText:
        "The tool cannot accurately assess visual formatting (margins, fonts, tables, indexes, page numbering, or EndNote / Zotero references). Use the score as a quick signal, review the document manually, or request a specialist review before submission.",
      footerAbout:
        "Academic formatting, presentation design, and preliminary document review — free tools that run in your browser.",
      footerLinksTitle: "Quick links",
      footerLinkHome: "Main website",
      footerLinkCv: "CV intake form",
      footerLinkAts: "ATS resume checker",
      footerLinkServices: "Services",
      footerContactTitle: "Direct contact",
      footerContactText: "Questions about the result or need a specialist review?",
      footerWa: "Contact on WhatsApp",
      footerRights: "All rights reserved.",

      unitKB: "KB",
      unitMB: "MB",
      fileTypeDocx: "Word (.docx)",
      fileTypePdf: "PDF (.pdf)",
      yes: "Yes",
      no: "No",

      statName: "File name",
      statType: "File type",
      statSize: "File size",
      statWords: "Word count",
      statChars: "Character count",
      statHeadings: "Headings detected",
      statParagraphs: "Paragraphs / items",
      statBlank: "Empty paragraphs",
      statSpaces: "Extra / double spaces",
      statOdd: "Unusual symbols",
      statPages: "Page count",
      statInspected: "Pages inspected",
      statTextLayer: "Selectable text layer",
      statTextPages: "Pages with text",
      statExtractedChars: "Characters extracted",

      goodWords: "Sufficient text content: {words} words.",
      goodHeadings: "Organized headings: {count}.",
      goodParagraphs: "Organized paragraphs / items: {count}.",
      goodNoBlank: "No notable repeated empty paragraphs.",
      goodNoSpaces: "No notable extra or double spaces.",
      goodNoOdd: "No unusual symbols or unreadable characters.",
      goodRead: "The file was read and its text extracted successfully.",
      goodPdfPages: "Readable PDF: {count} pages.",
      goodTextLayer: "A selectable, copyable text layer is present.",
      goodAllPagesText: "Every inspected page contains text.",
      goodPdfChars: "Extracted text: {count} characters.",
      noStrengths: "No significant strengths were detected in this light check.",

      issueEmpty: "No text could be extracted; the file may be empty or damaged.",
      issueShort: "Content is short: {words} words — check that the document is complete.",
      issueNoHeadings:
        "No clear headings were detected; split the document with main and subheadings.",
      issueLongPara:
        "Very long paragraphs: {count} (longest is {max} words) — consider splitting them.",
      issueBlank: "Repeated empty paragraphs: {count} — they may create unintended gaps.",
      issueSpaces: "Extra / double spaces: {count} occurrences.",
      issueOdd: "Unusual symbols or unreadable characters: {count}.",
      issueScanned:
        "The PDF is scanned (an image without a text layer); its text and formatting cannot be checked. It needs OCR or manual review.",
      issuePartialScan: "{count} of {total} pages have no selectable text.",
      issuePdfShort:
        "Very little text was extracted ({count} characters); some pages may be images.",
      noIssues: "No major notes were detected in this light check.",

      copyTitle: "Preliminary check summary",
      copyScore: "Preliminary score",
      copyFooter:
        "Note: this score is indicative and is not a substitute for manual review of formatting, indexes, tables, and references.",
      copyDone: "Check summary copied.",
      copyFail: "Could not copy — please try again.",

      waGreeting: "Hello Mr. Karim,",
      waIntro: "I would like to request formatting / review after the preliminary check.",
      waFile: "File",
      waType: "Type",
      waScore: "Preliminary score",
      waNoResult: "I have a question about checking a Word/PDF file.",

      errType:
        "Unsupported format. Choose a .docx or .pdf file only. (Legacy .doc files are not supported.)",
      errSize: "The file is larger than 25 MB. Choose a smaller file.",
      errEmpty: "The file is empty or cannot be read.",
      errCorrupt:
        "The file is damaged or its format does not match its extension. Check the file and try again.",
      errPdfPassword: "The PDF is password-protected. Remove the protection and try again.",
      errPdfCorrupt:
        "Could not read the PDF. Make sure it is valid and not password-protected.",
      errDocxCorrupt:
        "Could not read the Word file. Make sure it is a valid, undamaged .docx file.",
      errLib:
        "Could not load the checking library from the internet. Check your connection and reload the page.",
      errGeneric: "An error occurred while checking the file. Try another file or try again.",
    },
  };

  /* ==========================================================================
     الحالة والعناصر
     ========================================================================== */
  const state = {
    lang: "ar",
    file: null,
    result: null,
    busy: false,
  };

  const els = {};
  let toastTimer = null;

  function cacheElements() {
    els.html = document.documentElement;
    els.langToggle = document.getElementById("langToggle");
    els.langToggleLabel = document.getElementById("langToggleLabel");
    els.topWa = document.querySelector(".checker-top-wa");
    els.dropzone = document.getElementById("dropzone");
    els.fileInput = document.getElementById("fileInput");
    els.fileCard = document.getElementById("fileCard");
    els.fileTypeBadge = document.getElementById("fileTypeBadge");
    els.fileName = document.getElementById("fileName");
    els.fileMeta = document.getElementById("fileMeta");
    els.removeFile = document.getElementById("removeFile");
    els.fileError = document.getElementById("fileError");
    els.fileErrorText = document.getElementById("fileErrorText");
    els.scanBtn = document.getElementById("scanBtn");
    els.statusPanel = document.getElementById("statusPanel");
    els.statusTitle = document.getElementById("statusTitle");
    els.statusDetail = document.getElementById("statusDetail");
    els.scanProgress = document.getElementById("scanProgress");
    els.results = document.getElementById("results");
    els.resultsHeading = document.getElementById("resultsHeading");
    els.scoreCard = document.getElementById("scoreCard");
    els.scoreValue = document.getElementById("scoreValue");
    els.scoreBar = document.getElementById("scoreBar");
    els.scoreBadge = document.getElementById("scoreBadge");
    els.statsGrid = document.getElementById("statsGrid");
    els.strengthsList = document.getElementById("strengthsList");
    els.issuesList = document.getElementById("issuesList");
    els.copyBtn = document.getElementById("copyBtn");
    els.resetBtn = document.getElementById("resetBtn");
    els.toast = document.getElementById("toast");
    els.year = document.getElementById("checkerYear");
    els.metaDescription = document.querySelector('meta[name="description"]');
  }

  /* ==========================================================================
     أدوات مساعدة
     ========================================================================== */
  function t(key, params) {
    const dict = I18N[state.lang] || I18N.ar;
    let text = dict[key];
    if (text === undefined) text = I18N.ar[key] !== undefined ? I18N.ar[key] : key;
    if (params) {
      Object.keys(params).forEach(function (name) {
        text = text.replace(new RegExp("\\{" + name + "\\}", "g"), String(params[name]));
      });
    }
    return text;
  }

  function formatNumber(value) {
    const number = Number(value) || 0;
    return new Intl.NumberFormat(state.lang === "ar" ? "ar-EG" : "en-US").format(number);
  }

  function formatFileSize(bytes) {
    const size = Number(bytes) || 0;
    if (size < 1024 * 1024) {
      return formatNumber(Math.max(1, Math.round(size / 1024))) + " " + t("unitKB");
    }
    const mb = Math.round((size / (1024 * 1024)) * 10) / 10;
    return formatNumber(mb) + " " + t("unitMB");
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function getExtension(name) {
    const parts = String(name || "").toLowerCase().split(".");
    return parts.length > 1 ? parts.pop() : "";
  }

  function typeKeyFor(ext) {
    return ext === "pdf" ? "fileTypePdf" : "fileTypeDocx";
  }

  function fail(code) {
    const error = new Error(code);
    error.code = code;
    return error;
  }

  function clearError() {
    if (!els.fileError) return;
    els.fileError.hidden = true;
    els.fileErrorText.textContent = "";
  }

  function showError(message) {
    if (!els.fileError) return;
    els.fileErrorText.textContent = message;
    els.fileError.hidden = false;
    els.fileError.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function showToast(message) {
    if (!els.toast) return;
    window.clearTimeout(toastTimer);
    els.toast.textContent = message;
    els.toast.classList.add("is-visible");
    toastTimer = window.setTimeout(function () {
      els.toast.classList.remove("is-visible");
    }, 2700);
  }

  function setProgress(value) {
    if (!els.scanProgress) return;
    if (typeof value === "number") {
      els.scanProgress.value = clamp(value, 0, 100);
    } else {
      els.scanProgress.removeAttribute("value");
    }
  }

  function showStatus(show) {
    if (!els.statusPanel) return;
    els.statusPanel.hidden = !show;
  }

  function setBusy(busy) {
    state.busy = busy;
    if (els.scanBtn) els.scanBtn.disabled = busy || !state.file;
    if (els.removeFile) els.removeFile.disabled = busy;
  }

  /* ==========================================================================
     اللغة
     ========================================================================== */
  function applyLanguage(lang, persist) {
    state.lang = lang === "en" ? "en" : "ar";
    const isEnglish = state.lang === "en";

    els.html.lang = state.lang;
    els.html.dir = isEnglish ? "ltr" : "rtl";

    document.title = t("metaTitle");
    if (els.metaDescription) els.metaDescription.setAttribute("content", t("metaDescription"));

    els.langToggleLabel.textContent = t("switchLabel");
    els.langToggle.setAttribute("aria-label", t("switchAria"));

    document.querySelectorAll("[data-i18n]").forEach(function (element) {
      element.textContent = t(element.getAttribute("data-i18n"));
    });

    els.fileInput.setAttribute("aria-label", t("chooseFileAria"));
    els.removeFile.setAttribute("aria-label", t("removeFileAria"));
    if (els.topWa) els.topWa.setAttribute("aria-label", t("footerWa"));
    els.scoreBar.setAttribute("aria-label", t("scoreBarAria"));

    if (persist) {
      try {
        window.localStorage.setItem(LANG_STORAGE_KEY, state.lang);
      } catch (error) {
        /* التخزين غير متاح — لا مشكلة */
      }
    }

    renderFile();
    if (state.result) renderResult(state.result, false);
    updateWhatsAppLinks();
  }

  /* ==========================================================================
     الملف
     ========================================================================== */
  function handleSelectedFile(file) {
    clearError();
    hideResults();
    state.result = null;
    updateWhatsAppLinks();

    if (!file) return;

    function rejectFile(message) {
      state.file = null;
      state.result = null;
      els.fileInput.value = "";
      renderFile();
      setBusy(false);
      updateWhatsAppLinks();
      showError(message);
    }

    const ext = getExtension(file.name);
    if (ext !== "docx" && ext !== "pdf") {
      rejectFile(t("errType"));
      return;
    }

    if (!file.size) {
      rejectFile(t("errEmpty"));
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      rejectFile(t("errSize"));
      return;
    }

    state.file = file;
    state.result = null;
    renderFile();
    setBusy(false);

    if (els.scanBtn) {
      els.scanBtn.focus({ preventScroll: true });
    }
  }

  function renderFile() {
    if (!els.fileCard) return;

    if (!state.file) {
      els.dropzone.hidden = false;
      els.fileCard.hidden = true;
      els.scanBtn.disabled = true;
      return;
    }

    const ext = getExtension(state.file.name);
    els.dropzone.hidden = true;
    els.fileCard.hidden = false;
    els.fileTypeBadge.textContent = ext === "pdf" ? "PDF" : "DOCX";
    els.fileName.textContent = state.file.name;
    els.fileMeta.textContent =
      t(typeKeyFor(ext)) + " • " + formatFileSize(state.file.size);
    els.scanBtn.disabled = state.busy;
  }

  function removeSelectedFile() {
    if (state.busy) return;
    state.file = null;
    state.result = null;
    els.fileInput.value = "";
    clearError();
    hideResults();
    renderFile();
    updateWhatsAppLinks();
    els.dropzone.focus({ preventScroll: true });
  }

  function hideResults() {
    if (els.results) els.results.hidden = true;
    if (els.statusPanel) els.statusPanel.hidden = true;
  }

  /* ==========================================================================
     قراءة الملف والتحقق من سلامته
     ========================================================================== */
  function hasPdfSignature(buffer) {
    const bytes = new Uint8Array(buffer, 0, Math.min(5, buffer.byteLength));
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
    const bytes = new Uint8Array(buffer, 0, Math.min(4, buffer.byteLength));
    return bytes.length >= 2 && bytes[0] === 0x50 && bytes[1] === 0x4b;
  }

  function mapError(error) {
    if (error && error.code && I18N[state.lang][error.code]) {
      return t(error.code);
    }
    const message = String((error && error.message) || "");
    if (/PasswordException|password/i.test(message)) return t("errPdfPassword");
    if (/Invalid PDF|PDF structure|PDF header|Missing PDF/i.test(message)) {
      return t("errPdfCorrupt");
    }
    if (/zip|central directory|end of central|corrupt/i.test(message)) {
      return t("errDocxCorrupt");
    }
    return t("errGeneric");
  }

  /* ==========================================================================
     تحليل ملف Word
     ========================================================================== */
  async function countEmptyDocxParagraphs(buffer) {
    if (!window.JSZip) return null;
    try {
      const zip = await window.JSZip.loadAsync(buffer.slice(0));
      const documentFile = zip.file("word/document.xml");
      if (!documentFile) return null;
      const xml = await documentFile.async("string");
      const parsedXml = new DOMParser().parseFromString(xml, "application/xml");
      if (parsedXml.getElementsByTagName("parsererror").length) return null;

      const elements = parsedXml.getElementsByTagName("*");
      let emptyCount = 0;
      for (let index = 0; index < elements.length; index += 1) {
        const element = elements[index];
        if (element.localName !== "p") continue;
        const namespace = element.namespaceURI || "";
        if (namespace && namespace.indexOf("wordprocessingml/2006/main") === -1) continue;
        if (!element.textContent.replace(/\s+/g, "")) emptyCount += 1;
      }
      return emptyCount;
    } catch (error) {
      return null;
    }
  }

  async function analyzeDocx(buffer) {
    if (!window.mammoth) throw fail("errLib");

    if (els.statusTitle) els.statusTitle.textContent = t("statusDocx");
    if (els.statusDetail) els.statusDetail.textContent = t("statusDetail");
    setProgress(null);
    await new Promise(function (resolve) {
      window.setTimeout(resolve, 30);
    });

    let rawResult;
    let htmlResult;
    try {
      const results = await Promise.all([
        window.mammoth.extractRawText({ arrayBuffer: buffer.slice(0) }),
        window.mammoth.convertToHtml({ arrayBuffer: buffer.slice(0) }),
      ]);
      rawResult = results[0];
      htmlResult = results[1];
    } catch (error) {
      throw fail("errDocxCorrupt");
    }

    const rawText = String((rawResult && rawResult.value) || "").replace(/\r\n?/g, "\n");
    const text = rawText.trim();
    const html = String((htmlResult && htmlResult.value) || "");

    const words = (text.match(/\S+/g) || []).length;
    const chars = text.replace(/\s+/g, "").length;
    const doubleSpaces = (rawText.match(/[ \t]{2,}/g) || []).length;
    const oddSymbols = (
      rawText.match(/[\uFFFD\u0000-\u0008\u000B\u000C\u000E-\u001F]/g) || []
    ).length;

    const parsed = new DOMParser().parseFromString(html, "text/html");
    const headings = parsed.querySelectorAll("h1,h2,h3,h4,h5,h6").length;
    const xmlEmptyParagraphs = await countEmptyDocxParagraphs(buffer);
    const fallbackBlankGroups = (rawText.match(/\n[ \t]*\n[ \t]*\n+/g) || []).length;
    const emptyParagraphs =
      xmlEmptyParagraphs !== null
        ? xmlEmptyParagraphs
        : fallbackBlankGroups > 3
        ? fallbackBlankGroups
        : 0;
    const paragraphs = parsed.querySelectorAll("p,li,blockquote").length;
    const emptyRatio = emptyParagraphs
      ? emptyParagraphs / (paragraphs + emptyParagraphs)
      : 0;
    const hasBlankIssue =
      emptyParagraphs > 3 || (emptyParagraphs > 2 && emptyRatio > 0.2);
    const paragraphWordCounts = Array.from(parsed.querySelectorAll("p"))
      .map(function (paragraph) {
        return (paragraph.textContent.match(/\S+/g) || []).length;
      })
      .filter(function (count) {
        return count > 0;
      });
    const maxParaWords = paragraphWordCounts.reduce(function (max, count) {
      return Math.max(max, count);
    }, 0);
    const longParagraphs = paragraphWordCounts.filter(function (count) {
      return count > 180;
    }).length;

    let score = 100;
    if (words === 0) {
      score = 0;
    } else {
      if (words < 50) score -= 35;
      else if (words < 150) score -= 15;
      if (headings === 0) score -= 12;
      if (paragraphs === 0) score -= 8;
      if (maxParaWords > 180) score -= 8;
      if (hasBlankIssue) score -= 10;
      if (doubleSpaces > 10) score -= 6;
      if (oddSymbols > 0) score -= 10;
      score = clamp(Math.round(score), 0, 98);
    }

    const strengths = [];
    const issues = [];

    if (words === 0) {
      issues.push({ key: "issueEmpty" });
    } else {
      if (words >= 150) strengths.push({ key: "goodWords", params: { words: words } });
      if (headings > 0) strengths.push({ key: "goodHeadings", params: { count: headings } });
      if (paragraphs > 2) strengths.push({ key: "goodParagraphs", params: { count: paragraphs } });
      if (emptyParagraphs === 0) {
        strengths.push({ key: "goodNoBlank" });
      }
      if (doubleSpaces === 0) strengths.push({ key: "goodNoSpaces" });
      if (oddSymbols === 0) strengths.push({ key: "goodNoOdd" });

      if (words < 150) issues.push({ key: "issueShort", params: { words: words } });
      if (headings === 0) issues.push({ key: "issueNoHeadings" });
      if (maxParaWords > 180) {
        issues.push({
          key: "issueLongPara",
          params: {
            count: longParagraphs || 1,
            max: maxParaWords,
          },
        });
      }
      if (hasBlankIssue) {
        issues.push({ key: "issueBlank", params: { count: emptyParagraphs } });
      }
      if (doubleSpaces > 10) {
        issues.push({ key: "issueSpaces", params: { count: doubleSpaces } });
      }
      if (oddSymbols > 0) {
        issues.push({ key: "issueOdd", params: { count: oddSymbols } });
      }
    }

    if (strengths.length === 0) strengths.push({ key: "noStrengths" });
    if (issues.length === 0) issues.push({ key: "noIssues" });

    return {
      type: "docx",
      name: state.file.name,
      size: state.file.size,
      score: score,
      stats: [
        { labelKey: "statName", kind: "text", value: state.file.name, wide: true },
        { labelKey: "statType", kind: "key", valueKey: "fileTypeDocx" },
        { labelKey: "statSize", kind: "size", value: state.file.size },
        { labelKey: "statWords", kind: "number", value: words },
        { labelKey: "statChars", kind: "number", value: chars },
        { labelKey: "statHeadings", kind: "number", value: headings },
        { labelKey: "statParagraphs", kind: "number", value: paragraphs },
        { labelKey: "statBlank", kind: "number", value: emptyParagraphs },
        { labelKey: "statSpaces", kind: "number", value: doubleSpaces },
        { labelKey: "statOdd", kind: "number", value: oddSymbols },
      ],
      strengths: strengths,
      issues: issues,
    };
  }

  /* ==========================================================================
     تحليل ملف PDF
     ========================================================================== */
  function samplePageNumbers(totalPages, limit) {
    if (totalPages <= limit) {
      return Array.from({ length: totalPages }, function (_, index) {
        return index + 1;
      });
    }
    const numbers = new Set();
    for (let index = 0; index < limit; index += 1) {
      numbers.add(Math.round(1 + (index * (totalPages - 1)) / (limit - 1)));
    }
    return Array.from(numbers).sort(function (a, b) {
      return a - b;
    });
  }

  async function analyzePdf(buffer) {
    if (!window.pdfjsLib) throw fail("errLib");

    window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDF_WORKER_URL;

    if (els.statusTitle) els.statusTitle.textContent = t("statusPdf");
    if (els.statusDetail) els.statusDetail.textContent = t("statusDetail");
    setProgress(0);
    await new Promise(function (resolve) {
      window.setTimeout(resolve, 30);
    });

    let pdf = null;
    try {
      const loadingTask = window.pdfjsLib.getDocument({
        data: new Uint8Array(buffer),
        isEvalSupported: false,
        useSystemFonts: true,
      });
      pdf = await loadingTask.promise;

      const totalPages = pdf.numPages;
      const pageNumbers = samplePageNumbers(totalPages, PDF_SAMPLE_LIMIT);
      const inspected = pageNumbers.length;
      let textPages = 0;
      let textChars = 0;
      let words = 0;

      for (let index = 0; index < pageNumbers.length; index += 1) {
        const page = await pdf.getPage(pageNumbers[index]);
        const content = await page.getTextContent();
        const pageText = content.items
          .map(function (item) {
            return item && item.str ? item.str : "";
          })
          .join(" ")
          .replace(/\s+/g, " ")
          .trim();

        textChars += pageText.length;
        words += (pageText.match(/\S+/g) || []).length;
        if (pageText.length >= 25) textPages += 1;

        const percent = Math.round(((index + 1) / inspected) * 100);
        setProgress(percent);
        if (els.statusDetail) {
          els.statusDetail.textContent = t("statusPages", {
            current: formatNumber(index + 1),
            total: formatNumber(inspected),
          });
        }

        if (page.cleanup) page.cleanup();
      }

      const ratio = inspected ? textPages / inspected : 0;
      const scanned = textPages === 0 || textChars < 30;
      const partial = !scanned && textPages < inspected;

      let score;
      if (scanned) {
        score = 20;
      } else {
        score = 65 + ratio * 30;
        if (textChars < 200) score -= 10;
        if (words < 50) score -= 5;
        score = clamp(Math.round(score), 0, 96);
      }

      const strengths = [];
      const issues = [];

      strengths.push({ key: "goodPdfPages", params: { count: totalPages } });
      if (scanned) {
        issues.push({ key: "issueScanned" });
      } else {
        strengths.push({ key: "goodTextLayer" });
        if (ratio === 1) strengths.push({ key: "goodAllPagesText" });
        if (textChars >= 200) {
          strengths.push({ key: "goodPdfChars", params: { count: textChars } });
        }
        if (partial) {
          issues.push({
            key: "issuePartialScan",
            params: {
              count: inspected - textPages,
              total: inspected,
            },
          });
        }
        if (textChars < 300) {
          issues.push({ key: "issuePdfShort", params: { count: textChars } });
        }
      }

      if (issues.length === 0) issues.push({ key: "noIssues" });

      const stats = [
        { labelKey: "statName", kind: "text", value: state.file.name, wide: true },
        { labelKey: "statType", kind: "key", valueKey: "fileTypePdf" },
        { labelKey: "statSize", kind: "size", value: state.file.size },
        { labelKey: "statPages", kind: "number", value: totalPages },
        { labelKey: "statTextLayer", kind: "key", valueKey: scanned ? "no" : "yes" },
        { labelKey: "statTextPages", kind: "ratio", value: textPages, valueB: inspected },
        { labelKey: "statExtractedChars", kind: "number", value: textChars },
        { labelKey: "statWords", kind: "number", value: words },
      ];

      if (inspected < totalPages) {
        stats.splice(4, 0, { labelKey: "statInspected", kind: "number", value: inspected });
      }

      return {
        type: "pdf",
        name: state.file.name,
        size: state.file.size,
        score: score,
        scanned: scanned,
        stats: stats,
        strengths: strengths,
        issues: issues,
      };
    } catch (error) {
      if (error && error.name === "PasswordException") throw fail("errPdfPassword");
      if (error && error.code) throw error;
      throw fail("errPdfCorrupt");
    } finally {
      if (pdf) {
        try {
          await pdf.destroy();
        } catch (error) {
          /* تجاهل أخطاء التنظيف */
        }
      }
    }
  }

  /* ==========================================================================
     تشغيل الفحص
     ========================================================================== */
  async function runScan() {
    if (!state.file || state.busy) return;

    clearError();
    hideResults();
    state.result = null;
    updateWhatsAppLinks();
    setBusy(true);
    showStatus(true);
    setProgress(0);

    if (els.statusTitle) els.statusTitle.textContent = t("statusTitle");
    if (els.statusDetail) els.statusDetail.textContent = t("statusDetail");

    try {
      const file = state.file;
      const ext = getExtension(file.name);
      const buffer = await file.arrayBuffer();

      if (ext === "pdf" && !hasPdfSignature(buffer)) throw fail("errCorrupt");
      if (ext === "docx" && !hasZipSignature(buffer)) throw fail("errCorrupt");

      const result = ext === "pdf" ? await analyzePdf(buffer) : await analyzeDocx(buffer);

      state.result = result;
      showStatus(false);
      renderResult(result, true);
      updateWhatsAppLinks();
    } catch (error) {
      showStatus(false);
      showError(mapError(error));
      hideResults();
    } finally {
      setBusy(false);
    }
  }

  /* ==========================================================================
     عرض النتائج
     ========================================================================== */
  function statValue(stat) {
    if (stat.kind === "number") return formatNumber(stat.value);
    if (stat.kind === "size") return formatFileSize(stat.value);
    if (stat.kind === "key") return t(stat.valueKey);
    if (stat.kind === "ratio") {
      return formatNumber(stat.value) + " / " + formatNumber(stat.valueB);
    }
    return String(stat.value || "");
  }

  function findingText(item) {
    const params = {};
    if (item.params) {
      Object.keys(item.params).forEach(function (name) {
        const value = item.params[name];
        params[name] = typeof value === "number" ? formatNumber(value) : value;
      });
    }
    return t(item.key, params);
  }

  function fillFindingList(list, items, emptyKey) {
    list.replaceChildren();
    const source = items && items.length ? items : [{ key: emptyKey }];
    source.forEach(function (item) {
      const li = document.createElement("li");
      li.textContent = findingText(item);
      list.appendChild(li);
    });
  }

  function renderResult(result, scrollToResult) {
    if (!result) return;

    els.results.hidden = false;
    els.scoreValue.textContent = formatNumber(result.score);
    els.scoreBar.value = clamp(result.score, 0, 100);
    els.scoreBar.setAttribute("aria-valuetext", formatNumber(result.score) + "%");

    els.scoreCard.classList.remove("is-good", "is-mid", "is-low");
    if (result.score >= 80) {
      els.scoreCard.classList.add("is-good");
      els.scoreBadge.textContent = t("scoreGood");
    } else if (result.score >= 50) {
      els.scoreCard.classList.add("is-mid");
      els.scoreBadge.textContent = t("scoreMid");
    } else {
      els.scoreCard.classList.add("is-low");
      els.scoreBadge.textContent = t("scoreLow");
    }

    els.statsGrid.replaceChildren();
    result.stats.forEach(function (stat) {
      const card = document.createElement("div");
      card.className = "stat-card" + (stat.wide ? " stat-card--wide" : "");

      const label = document.createElement("span");
      label.className = "stat-label";
      label.textContent = t(stat.labelKey);

      const value = document.createElement("span");
      value.className = "stat-value";
      value.textContent = statValue(stat);

      card.appendChild(label);
      card.appendChild(value);
      els.statsGrid.appendChild(card);
    });

    fillFindingList(els.strengthsList, result.strengths, "noStrengths");
    fillFindingList(els.issuesList, result.issues, "noIssues");

    if (scrollToResult) {
      els.resultsHeading.focus({ preventScroll: true });
      els.results.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  /* ==========================================================================
     واتساب والنسخ
     ========================================================================== */
  function buildWhatsAppMessage() {
    const lines = [t("waGreeting"), t("waIntro")];

    if (state.result) {
      lines.push(
        "",
        t("waFile") + ": " + state.result.name,
        t("waType") + ": " + t(typeKeyFor(state.result.type)),
        t("waScore") + ": " + formatNumber(state.result.score) + "%"
      );
    } else {
      lines.push("", t("waNoResult"));
    }

    return lines.join("\n");
  }

  function buildWhatsAppUrl(message) {
    return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(message);
  }

  function updateWhatsAppLinks() {
    const url = buildWhatsAppUrl(buildWhatsAppMessage());
    document.querySelectorAll("[data-checker-wa]").forEach(function (link) {
      link.setAttribute("href", url);
    });
  }

  function buildSummaryText() {
    if (!state.result) return "";

    const result = state.result;
    const lines = [
      t("copyTitle"),
      t("statName") + ": " + result.name,
      t("statType") + ": " + t(typeKeyFor(result.type)),
      t("copyScore") + ": " + formatNumber(result.score) + "%",
      "",
      t("strengthsTitle") + ":",
    ];

    (result.strengths || []).forEach(function (item) {
      lines.push("• " + findingText(item));
    });

    lines.push("", t("issuesTitle") + ":");
    (result.issues || []).forEach(function (item) {
      lines.push("• " + findingText(item));
    });

    lines.push("", t("copyFooter"));
    return lines.join("\n");
  }

  function fallbackCopy(text) {
    const textarea = document.createElement("textarea");
    textarea.className = "copy-buffer";
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    document.body.appendChild(textarea);
    textarea.select();

    let success = false;
    try {
      success = document.execCommand("copy");
    } catch (error) {
      success = false;
    }

    textarea.remove();
    return success;
  }

  function copySummary() {
    const text = buildSummaryText();
    if (!text) return;

    const onSuccess = function () {
      showToast(t("copyDone"));
    };
    const onFailure = function () {
      if (fallbackCopy(text)) onSuccess();
      else showToast(t("copyFail"));
    };

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(onSuccess).catch(onFailure);
      return;
    }

    if (fallbackCopy(text)) onSuccess();
    else showToast(t("copyFail"));
  }

  function resetTool() {
    if (state.busy) return;
    state.file = null;
    state.result = null;
    els.fileInput.value = "";
    clearError();
    hideResults();
    renderFile();
    updateWhatsAppLinks();
    document.getElementById("tool").scrollIntoView({ behavior: "smooth", block: "start" });
    els.dropzone.focus({ preventScroll: true });
  }

  /* ==========================================================================
     الأحداث
     ========================================================================== */
  function bindEvents() {
    els.langToggle.addEventListener("click", function () {
      applyLanguage(state.lang === "ar" ? "en" : "ar", true);
    });

    els.dropzone.addEventListener("click", function () {
      els.fileInput.click();
    });

    els.fileInput.addEventListener("change", function (event) {
      const file = event.target.files && event.target.files[0];
      handleSelectedFile(file);
      event.target.value = "";
    });

    ["dragenter", "dragover"].forEach(function (eventName) {
      els.dropzone.addEventListener(eventName, function (event) {
        event.preventDefault();
        event.stopPropagation();
        els.dropzone.classList.add("is-dragover");
      });
    });

    ["dragleave", "drop"].forEach(function (eventName) {
      els.dropzone.addEventListener(eventName, function (event) {
        event.preventDefault();
        event.stopPropagation();
        els.dropzone.classList.remove("is-dragover");
      });
    });

    els.dropzone.addEventListener("drop", function (event) {
      const file = event.dataTransfer && event.dataTransfer.files
        ? event.dataTransfer.files[0]
        : null;
      handleSelectedFile(file);
    });

    // منع المتصفح من فتح الملف إذا أفلته خارج منطقة الرفع.
    window.addEventListener("dragover", function (event) {
      event.preventDefault();
    });
    window.addEventListener("drop", function (event) {
      event.preventDefault();
    });

    els.removeFile.addEventListener("click", removeSelectedFile);
    els.scanBtn.addEventListener("click", runScan);
    els.copyBtn.addEventListener("click", copySummary);
    els.resetBtn.addEventListener("click", resetTool);
  }

  /* ==========================================================================
     التهيئة
     ========================================================================== */
  function init() {
    cacheElements();
    if (!els.dropzone || !els.fileInput) return;

    let savedLang = "ar";
    try {
      const stored = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (stored === "ar" || stored === "en") savedLang = stored;
    } catch (error) {
      savedLang = "ar";
    }

    if (els.year) els.year.textContent = String(new Date().getFullYear());

    bindEvents();
    applyLanguage(savedLang, false);
    setBusy(false);
    renderFile();
    updateWhatsAppLinks();
  }

  init();
})();
