/**
 * ============================================================================
 * أداة تقييم وفحص تنسيق البروتوكولات العلمية – جامعة المنصورة
 * (Mansoura University Protocol Formatting Checker)
 * - تعمل 100% داخل المتصفح (Client-Side) دون رفع أي ملف لأي خادم.
 * - DOCX: فحص حقيقي لملفات OOXML (document.xml, styles.xml, settings.xml,
 *   theme1.xml, numbering.xml, _rels/document.xml.rels, footer*.xml, header*.xml).
 * - PDF: فحص مساعد لما يمكن استخلاصه عبر pdf.js مع تنبيه واضح لرفع .docx.
 * - قواعد ديناميكية لثلاث كليات: طب الأسنان، الطب البشري، والتمريض – جامعة المنصورة.
 * ============================================================================
 */
(function () {
  "use strict";

  const WHATSAPP_NUMBER = "201158430402";
  const MAX_FILE_SIZE = 25 * 1024 * 1024;
  const PDF_PAGE_LIMIT = 100;
  const LANG_STORAGE_KEY = "ko-protocol-checker-lang";
  const PDF_WORKER_URL =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

  const TWIPS_PER_CM = 566.929133858;
  const TWIPS_PER_MM = 56.6929133858;
  const PT_TO_MM = 25.4 / 72;

  const ARABIC_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;
  const ARABIC_GLOBAL_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/g;
  const LATIN_GLOBAL_RE = /[A-Za-z]/g;

  /* ==========================================================================
     قواعد كليات جامعة المنصورة (تتغير ديناميكياً باختيار الكلية)
     ========================================================================== */
  const FACULTIES = {
    dentistry: {
      id: "dentistry",
      nameAr: "كلية طب الأسنان – جامعة المنصورة",
      nameEn: "Faculty of Dentistry – Mansoura University",
      shortAr: "كلية طب الأسنان",
      shortEn: "Faculty of Dentistry",
      requireAllTimesNewRoman: false,
      preferredFont: "Times New Roman",
      bodySize: 14,
      subHeadingSizes: [15, 16],
      mainHeadingSizes: [18],
      lineSpacingEn: [2.0],
      lineSpacingAr: [2.0],
      doubleLineSpacing: true,
      lineSpacingMin: 1.7,
      firstLineIndentCm: 1.27,
      paraBeforePt: 6,
      paraAfterPt: 12,
      requireStrictBeforeAfter: true,
      requireVancouver: true,
      requireHangingIndent: false,
      specPillsAr: [
        "A4 • هوامش 2.54 / 3.17 سم • Gutter 0",
        "المتن 14pt • فرعي 15–16pt • رئيسي 18pt",
        "تباعد Double (2.0) مع قبول 1.7–1.9 دون خصم • بادئة 1.27 سم",
        "قبل الفقرة 6pt • بعد الفقرة 12pt",
        "Justified • Hyphenation معطّل • Keep with next اختياري",
        "المراجع: مرقّمة متسلسلة (Vancouver) • بنفس تباعد الملف",
      ],
      specPillsEn: [
        "A4 • Margins 2.54 / 3.17 cm • Gutter 0",
        "Body 14pt • Subheadings 15–16pt • Main 18pt",
        "Double (2.0) spacing; 1.7–1.9 accepted with no penalty • First-line 1.27 cm",
        "Spacing Before 6pt • After 12pt",
        "Justified • Hyphenation OFF • Keep with next optional",
        "References: Sequentially numbered (Vancouver) • Same spacing as body",
      ],
    },
    medicine: {
      id: "medicine",
      nameAr: "كلية الطب البشري – جامعة المنصورة",
      nameEn: "Faculty of Medicine – Mansoura University",
      shortAr: "كلية الطب البشري",
      shortEn: "Faculty of Medicine",
      requireAllTimesNewRoman: true,
      preferredFont: "Times New Roman",
      bodySize: 14,
      subHeadingSizes: [14, 16],
      mainHeadingSizes: [16, 18],
      lineSpacingEn: [1.5],
      lineSpacingAr: [1.5],
      doubleLineSpacing: false,
      lineSpacingMin: null,
      firstLineIndentCm: 1.27,
      paraBeforePt: null,
      paraAfterPt: null,
      requireStrictBeforeAfter: false,
      requireVancouver: false,
      requireHangingIndent: true,
      specPillsAr: [
        "A4 • هوامش 2.54 / 3.17 سم • Gutter 0",
        "خط Times New Roman لكل المستند",
        "المتن 14pt • العناوين الرئيسية 16pt أو 18pt",
        "تباعد أسطر 1.5× • بادئة فقرة 1.27 سم",
        "Justified • Hyphenation معطّل • Keep with next اختياري",
        "المراجع: مسافة معلّقة (Hanging indent)",
      ],
      specPillsEn: [
        "A4 • Margins 2.54 / 3.17 cm • Gutter 0",
        "Times New Roman across entire document",
        "Body 14pt • Main headings 16pt or 18pt",
        "Line spacing 1.5× • First-line indent 1.27 cm",
        "Justified • Hyphenation OFF • Keep with next optional",
        "References: Hanging indent + standard spacing",
      ],
    },
    nursing: {
      id: "nursing",
      nameAr: "كلية التمريض – جامعة المنصورة",
      nameEn: "Faculty of Nursing – Mansoura University",
      shortAr: "كلية التمريض",
      shortEn: "Faculty of Nursing",
      requireAllTimesNewRoman: false,
      preferredFont: "Times New Roman",
      bodySize: 12,
      subHeadingSizes: [12, 14],
      mainHeadingSizes: [14, 16],
      lineSpacingEn: [2.0],
      lineSpacingAr: [2.0],
      doubleLineSpacing: true,
      lineSpacingMin: 1.7,
      firstLineIndentCm: 1.27,
      paraBeforePt: null,
      paraAfterPt: null,
      requireStrictBeforeAfter: false,
      requireVancouver: false,
      requireHangingIndent: true,
      specPillsAr: [
        "A4 • هوامش 2.54 / 3.17 سم • Gutter 0",
        "المتن 12pt • العناوين الرئيسية 14pt أو 16pt (إنجليزي)",
        "تباعد Double (2.0) مع قبول 1.7–1.9 دون خصم • بادئة 1.27 سم",
        "Justified • Hyphenation معطّل • Keep with next اختياري",
        "المراجع: مسافة معلّقة (Hanging)",
      ],
      specPillsEn: [
        "A4 • Margins 2.54 / 3.17 cm • Gutter 0",
        "Body 12pt • Main headings 14pt or 16pt (English)",
        "Double (2.0) spacing; 1.7–1.9 accepted with no penalty • First-line 1.27 cm",
        "Justified • Hyphenation OFF • Keep with next optional",
        "References: Hanging indent",
      ],
    },
  };

  /* ==========================================================================
     النصوص ثنائية اللغة (العربية RTL / الإنجليزية LTR)
     ========================================================================== */
  const I18N = {
    ar: {
      metaTitle: "فحص تنسيق البروتوكولات العلمية – جامعة المنصورة | Mr/ Karim Osama",
      backHome: "العودة للموقع",
      waShort: "واتساب",
      switchLabel: "English",
      switchAria: "التبديل إلى اللغة الإنجليزية",
      heroBadge: "جامعة المنصورة • فحص XML حقيقي 100% داخل المتصفح",
      heroTitle1: "فحص تنسيق البروتوكولات العلمية",
      heroTitle2: "وفق شروط جامعة المنصورة",
      heroLead:
        "أداة متخصصة تعتمد الفحص الكامل والدقيق على ملف Word (.docx) وقراءة ملفات XML الداخلية مباشرة. ملفات PDF تُقبل كفحص مساعد إرشادي فقط وليست أساساً للتقييم الكامل. قِس التزام بروتوكولك بقواعد كليات طب الأسنان والطب البشري والتمريض بجامعة المنصورة دون رفع ملفاتك لأي خادم.",
      heroPoint1: "تبديل ديناميكي لقواعد الفحص حسب الكلية المختارة (الأسنان / الطب / التمريض)",
      heroPoint2: "فحص الهوامش، الخطوط، التباعد، الأسطر الفارغة الزائدة (Enter)، المحاذاة، Hyphenation، وربط العناوين (Keep with next اختياري)",
      heroPoint3: "تدقيق صفحة المشرفين (عربي/إنجليزي)، ترقيم الصفحات (مع استثناء الغلاف والمشرفين)، والمراجع — دون تقييم تصميم الغلاف",
      heroCardTitle: "كيف تعمل الأداة؟",
      step1Title: "اختر الكلية",
      step1Text: "حدّد كليتك بجامعة المنصورة لضبط معايير الفحص تلقائياً.",
      step2Title: "ارفع البروتوكول",
      step2Text: "ارفع ملف Word (.docx) — أساس الفحص الكامل والدقيق. ملفات PDF تُقبل كفحص مساعد فقط ولا تُعتمد للتقييم الكامل.",
      step3Title: "تقرير تفصيلي فوري",
      step3Text: "نسبة الالتزام مع القيم المكتشفة مقابل المطلوبة وزر واتساب مباشر.",
      heroCardNote: "🔒 خصوصية كاملة: لا يتم رفع أي ملف لأي سيرفر، كل المعالجة داخل متصفحك فقط.",
      facultyHeading: "اختر الكلية – جامعة المنصورة",
      facultySub: "تتغير قواعد الأحجام وتباعد الأسطر والفقرات ونمط المراجع تلقائياً وفق لائحة الكلية المختارة.",
      facultyAria: "اختيار الكلية في جامعة المنصورة",
      facDentistryName: "كلية طب الأسنان",
      facMedicineName: "كلية الطب البشري",
      facNursingName: "كلية التمريض",
      facUniversity: "جامعة المنصورة",
      facDentistryTag: "متن 14pt • فرعي 15–16pt • رئيسي 18pt • Vancouver",
      facMedicineTag: "Times New Roman كامل • متن 14pt • رئيسي 16–18pt",
      facNursingTag: "متن 12pt • رئيسي 14–16pt • Double (2.0) • قبول 1.7–1.9",
      specPrefix: "معايير الفحص النشطة — ",
      uploadHeading: "ارفع ملف البروتوكول العلمي",
      uploadSub: "الفحص الكامل والدقيق يعتمد على ملف Word (.docx) لقراءة بنية XML الداخلية. يُقبل PDF كفحص مساعد إرشادي فقط، وليس أساساً للتقييم الكامل.",
      dropTitle: "اسحب ملف Word (.docx) هنا أو اضغط للاختيار",
      dropHint: "ملف واحد فقط — الحد الأقصى 25 ميجابايت",
      formats: "الفحص المعتمد: Word (.docx) • PDF مساعد فقط (غير معتمد للتقييم الكامل)",
      removeFileAria: "إزالة الملف المحدد",
      scanBtn: "ابدأ فحص البروتوكول الآن",
      privacyInline: "الفحص يتم 100% محلياً داخل متصفحك — ملفك لا يغادر جهازك أبداً.",
      statusTitle: "جارٍ فحص بنية البروتوكول...",
      statusDetail: "قراءة إعدادات الصفحة والأنماط والعناوين والمراجع داخل المتصفح.",
      statusDocx: "جارٍ قراءة document.xml وstyles.xml وsettings.xml وfooter*.xml...",
      statusPdf: "جارٍ استخلاص نصوص وقياسات صفحات PDF...",
      pdfNoticeText:
        "هذه نتيجة إرشادية من وضع PDF المساعد فقط — التقييم الكامل والمعتمد يتطلب رفع ملف Word الأصلي (.docx)، لأن دقة الهوامش (سم) والخطوط وخصائص XML (مثل Hyphenation والمسافة المعلّقة Hanging indent) لا تُقرأ من PDF.",
      scoreOf: "نسبة الالتزام",
      reportTitle: "تقرير فحص تنسيق البروتوكول العلمي",
      filterAria: "تصفية بنود التقرير",
      filterAll: "الكل",
      filterIssues: "المخالفات والملاحظات",
      filterPass: "المطابق فقط",
      copyReport: "نسخ التقرير",
      scanAnother: "فحص ملف آخر",
      waCtaEyebrow: "تنسيق بروتوكول احترافي 100% وفق شروط الكلية",
      waCtaSub:
        "نضبط لك الهوامش، الخطوط، العناوين، صفحتي العنوان والمشرفين، الترقيم، وتوثيق المراجع بـ EndNote لتسليم بروتوكول جاهز للمناقشة والطباعة.",
      waCtaBtn: "أرسل البروتوكول والنتيجة على واتساب",
      disclaimerTitle: "ملاحظة أكاديمية:",
      disclaimerText:
        "أساس الفحص الكامل والمعتمد هو ملف Word (.docx) وقراءة خصائصه وأنماطه الفعلية؛ أما ملفات PDF فتُعامل كفحص مساعد إرشادي فقط. يُعد التقرير مرجعاً عملياً دقيقاً قبل التسليم مع التوصية دائماً بالمراجعة النهائية مع المشرف العلمي ولوائح القسم المحدّثة.",
      footerAbout:
        "أدوات مجانية تعمل محلياً داخل المتصفح لفحص وتنسيق البروتوكولات والرسائل العلمية والسير الذاتية، مع خدمات تنفيذ وتصميم متخصصة.",
      footerLinksTitle: "روابط سريعة",
      footerLinkHome: "الموقع الرئيسي",
      footerLinkFile: "فحص تنسيق Word وPDF",
      footerLinkBreaks: "استوديو فواصل الرسالة",
      footerLinkPdf: "أدوات PDF الجاهزة للطباعة",
      footerLinkAts: "فحص السيرة الذاتية ATS",
      footerLinkResearch: "الأبحاث الجامعية",
      footerContactTitle: "تواصل مباشر",
      footerContactText: "تحتاج تنسيقاً كاملاً لبروتوكولك طبقاً لشروط كليتك؟ تواصل معنا عبر واتساب.",
      footerWa: "تواصل عبر واتساب",
      footerRights: "جميع الحقوق محفوظة.",

      verdictExcellent: "ممتاز — مطابق للمواصفات",
      verdictMinor: "يحتاج تعديلات بسيطة",
      verdictNonCompliant: "غير مطابق للمواصفات",
      modeDocx: "فحص Word XML الكامل (.docx)",
      modePdf: "فحص PDF مساعد — غير معتمد للتقييم الكامل (.pdf)",
      statusPass: "مطابق ✓",
      statusReview: "يحتاج مراجعة !",
      statusFail: "غير مطابق ✗",
      labelDetected: "القيمة المكتشفة في الملف",
      labelRequired: "المطلوب وفق شروط الكلية",
      kpiPassed: "بنود مطابقة",
      kpiIssues: "ملاحظات ومخالفات",
      kpiWords: "إجمالي الكلمات",
      kpiPages: "عدد الصفحات (تقديري/فعلي)",
      errUnsupported: "صيغة الملف غير مدعومة. ارفع ملف Word (.docx) للفحص الكامل والمعتمد؛ ويُقبل PDF كفحص مساعد فقط.",
      errTooLarge: "حجم الملف يتجاوز الحد الأقصى المسموح به (25 ميجابايت).",
      errEmpty: "الملف فارغ ولا يحتوي على بيانات قابلة للقراءة.",
      errDocxCorrupt: "تعذر قراءة ملف Word (.docx) — تأكد أنه ملف Word سليم وغير محمي بكلمة مرور.",
      errPdfCorrupt: "تعذر قراءة ملف PDF — قد يكون محمياً بكلمة مرور أو تالفاً.",
      errLibMissing: "تعذر تحميل مكتبة القراءة. تأكد من اتصالك بالإنترنت ثم أعد المحاولة.",
      toastCopied: "تم نسخ التقرير التفصيلي بنجاح ✓",
      toastFacultySwitched: "تم تحديث نتائج التقرير تلقائياً وفق قواعد: ",
      emptyFilter: "لا توجد بنود ضمن هذا التصنيف.",
      unitKB: "كيلوبايت",
      unitMB: "ميجابايت",
    },
    en: {
      metaTitle: "Protocol Formatting Checker – Mansoura University | Mr/ Karim Osama",
      backHome: "Back to site",
      waShort: "WhatsApp",
      switchLabel: "العربية",
      switchAria: "Switch to Arabic",
      heroBadge: "Mansoura University • 100% Client-Side XML Inspection",
      heroTitle1: "Protocol Formatting Checker",
      heroTitle2: "Mansoura University Standards",
      heroLead:
        "A specialized tool whose full and authoritative inspection is based on Word (.docx) files, reading their internal OOXML directly. PDF files are accepted only as an advisory helper scan, not as the basis for full scoring. Measure compliance with Mansoura University guidelines for Dentistry, Medicine, and Nursing without uploading any files.",
      heroPoint1: "Dynamic formatting rules per faculty (Dentistry / Medicine / Nursing)",
      heroPoint2: "Checks margins, fonts, spacing, excess blank lines (Enter), justification, Hyphenation (Keep with next is optional)",
      heroPoint3: "Audits Supervisors pages (AR/EN), page numbering (excluding cover & supervisors) & references — cover design excluded from scoring",
      heroCardTitle: "How It Works",
      step1Title: "Select Faculty",
      step1Text: "Pick your Mansoura University faculty to load its exact rules.",
      step2Title: "Upload Protocol",
      step2Text: "Upload a Word file (.docx) — the basis for the full, authoritative inspection. PDF files run in helper mode only and are not used for full scoring.",
      step3Title: "Instant Report",
      step3Text: "View compliance %, detected vs. required values, and order fixes on WhatsApp.",
      heroCardNote: "🔒 100% Private: No files ever leave your device; all inspection runs in your browser.",
      facultyHeading: "Select Your Faculty – Mansoura University",
      facultySub: "Font sizes, spacing, indents, and reference rules adapt dynamically to the chosen faculty.",
      facultyAria: "Select Mansoura University faculty",
      facDentistryName: "Faculty of Dentistry",
      facMedicineName: "Faculty of Medicine",
      facNursingName: "Faculty of Nursing",
      facUniversity: "Mansoura University",
      facDentistryTag: "Body 14pt • Sub 15–16pt • Main 18pt • Vancouver",
      facMedicineTag: "All Times New Roman • Body 14pt • Main 16–18pt",
      facNursingTag: "Body 12pt • Main 14–16pt • Double (2.0) • 1.7–1.9 accepted",
      specPrefix: "Active Rules — ",
      uploadHeading: "Upload Your Protocol File",
      uploadSub: "The full, accurate inspection is based on a Word file (.docx) to read its internal OOXML. PDF is accepted only as an advisory helper scan, not as the basis for full scoring.",
      dropTitle: "Drag & drop your Word file (.docx) here or click to browse",
      dropHint: "Single file only — Max 25 MB",
      formats: "Authoritative scan: Word (.docx) • PDF helper only (not used for full scoring)",
      removeFileAria: "Remove selected file",
      scanBtn: "Start Protocol Inspection",
      privacyInline: "100% client-side processing — your file never leaves your device.",
      statusTitle: "Inspecting protocol structure...",
      statusDetail: "Reading page geometry, styles, headings, and references inside your browser.",
      statusDocx: "Inspecting document.xml, styles.xml, settings.xml & footer*.xml...",
      statusPdf: "Extracting PDF page dimensions, text layout & structure...",
      pdfNoticeText:
        "This is an advisory result from PDF Helper Mode only — full, authoritative scoring requires uploading the original Word file (.docx), because margins (cm), fonts, and OOXML properties (Hyphenation, Hanging indent) cannot be read reliably from PDF.",
      scoreOf: "Compliance",
      reportTitle: "Protocol Formatting Compliance Report",
      filterAria: "Filter report items",
      filterAll: "All",
      filterIssues: "Issues & Review",
      filterPass: "Passed Only",
      copyReport: "Copy Report",
      scanAnother: "Check Another File",
      waCtaEyebrow: "100% Faculty-Compliant Protocol Formatting",
      waCtaSub:
        "We format margins, fonts, headings, bilingual title & supervisors pages, pagination, and EndNote references so your protocol is submission-ready.",
      waCtaBtn: "Send Protocol & Report via WhatsApp",
      disclaimerTitle: "Academic Note:",
      disclaimerText:
        "The full, authoritative inspection is based on Word (.docx) files and their actual OOXML styles; PDF files are treated as an advisory helper scan only. The report is a practical pre-submission reference, and a final review with your supervisor and the latest departmental guidelines is always recommended.",
      footerAbout:
        "Free browser-based tools for checking and formatting protocols, theses, and CVs, plus professional custom formatting services.",
      footerLinksTitle: "Quick Links",
      footerLinkHome: "Main Website",
      footerLinkFile: "Word & PDF Checker",
      footerLinkBreaks: "Chapter Breaks Studio",
      footerLinkPdf: "Print-Ready PDF Tools",
      footerLinkAts: "ATS Resume Checker",
      footerLinkResearch: "University Research",
      footerContactTitle: "Direct Contact",
      footerContactText: "Need full formatting tailored to your faculty rules? Message us on WhatsApp.",
      footerWa: "Chat on WhatsApp",
      footerRights: "All rights reserved.",

      verdictExcellent: "Excellent — Compliant",
      verdictMinor: "Needs Minor Adjustments",
      verdictNonCompliant: "Non-Compliant",
      modeDocx: "Full Word OOXML Inspection (.docx)",
      modePdf: "PDF Helper Scan — not authoritative (.pdf)",
      statusPass: "Passed ✓",
      statusReview: "Needs Review !",
      statusFail: "Non-Compliant ✗",
      labelDetected: "Detected in File",
      labelRequired: "Faculty Requirement",
      kpiPassed: "Passed Criteria",
      kpiIssues: "Issues / Notes",
      kpiWords: "Total Words",
      kpiPages: "Pages (Actual / Est.)",
      errUnsupported: "Unsupported file type. Upload a Word (.docx) file for the full authoritative inspection; PDF is accepted as a helper scan only.",
      errTooLarge: "File exceeds the maximum allowed size of 25 MB.",
      errEmpty: "The selected file is empty.",
      errDocxCorrupt: "Could not read Word (.docx) file — ensure it is valid and not password-protected.",
      errPdfCorrupt: "Could not read PDF file — it may be password-protected or corrupted.",
      errLibMissing: "Could not load the reader library. Please check your internet connection and retry.",
      toastCopied: "Detailed report copied to clipboard ✓",
      toastFacultySwitched: "Report re-evaluated automatically for: ",
      emptyFilter: "No criteria match this filter.",
      unitKB: "KB",
      unitMB: "MB",
    },
  };

  /* ==========================================================================
     حالة التطبيق وعناصر DOM
     ========================================================================== */
  const state = {
    lang: "ar",
    faculty: "dentistry",
    file: null,
    fileType: null, // "docx" | "pdf"
    parsed: null, // البيانات المستخلصة لإعادة التقييم عند تغيير الكلية/اللغة
    report: null,
    filter: "all",
  };

  const els = {
    langToggle: document.getElementById("langToggle"),
    langToggleLabel: document.getElementById("langToggleLabel"),
    facultyBtns: Array.from(document.querySelectorAll(".pc-faculty-btn")),
    specStripTitle: document.getElementById("specStripTitle"),
    specStripPills: document.getElementById("specStripPills"),
    dropzone: document.getElementById("dropzone"),
    fileInput: document.getElementById("fileInput"),
    fileBar: document.getElementById("fileBar"),
    fileExtBadge: document.getElementById("fileExtBadge"),
    fileNameLabel: document.getElementById("fileNameLabel"),
    fileMetaLabel: document.getElementById("fileMetaLabel"),
    removeFileBtn: document.getElementById("removeFileBtn"),
    errorBox: document.getElementById("errorBox"),
    errorText: document.getElementById("errorText"),
    scanBtn: document.getElementById("scanBtn"),
    statusBox: document.getElementById("statusBox"),
    statusTitle: document.getElementById("statusTitle"),
    statusDetail: document.getElementById("statusDetail"),
    progressFill: document.getElementById("progressFill"),
    reportSection: document.getElementById("reportSection"),
    pdfNotice: document.getElementById("pdfNotice"),
    scoreRing: document.getElementById("scoreRing"),
    scoreNumber: document.getElementById("scoreNumber"),
    verdictBadge: document.getElementById("verdictBadge"),
    modeBadge: document.getElementById("modeBadge"),
    reportFacultyBadge: document.getElementById("reportFacultyBadge"),
    reportSummaryText: document.getElementById("reportSummaryText"),
    scoreBarFill: document.getElementById("scoreBarFill"),
    reportKpis: document.getElementById("reportKpis"),
    filterBtns: Array.from(document.querySelectorAll(".pc-filter-btn")),
    criteriaList: document.getElementById("criteriaList"),
    copyReportBtn: document.getElementById("copyReportBtn"),
    resetBtn: document.getElementById("resetBtn"),
    waCtaMessage: document.getElementById("waCtaMessage"),
    reportWaBtn: document.getElementById("reportWaBtn"),
    topWaBtn: document.getElementById("topWaBtn"),
    footerWaBtn: document.getElementById("footerWaBtn"),
    currentYear: document.getElementById("currentYear"),
    toast: document.getElementById("toast"),
  };

  /* ==========================================================================
     أدوات مساعدة عامة
     ========================================================================== */
  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.ar[key] || key;
  }

  function isAr() {
    return state.lang === "ar";
  }

  function bi(arText, enText) {
    return isAr() ? arText : enText;
  }

  function trackUmami(eventName, data) {
    try {
      if (window.umami && typeof window.umami.track === "function") {
        window.umami.track(eventName, data || {});
      }
    } catch (ignored) {
      /* Umami غير محمّل */
    }
  }

  function buildWaUrl(msg) {
    return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(msg);
  }

  function round1(n) {
    return Math.round(n * 10) / 10;
  }

  function round2(n) {
    return Math.round(n * 100) / 100;
  }

  function formatBytes(bytes) {
    if (bytes >= 1024 * 1024) {
      return round2(bytes / (1024 * 1024)) + " " + t("unitMB");
    }
    return Math.max(1, Math.round(bytes / 1024)) + " " + t("unitKB");
  }

  let toastTimer = 0;
  function showToast(msg) {
    if (!els.toast) return;
    els.toast.textContent = msg;
    els.toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      els.toast.classList.remove("is-visible");
    }, 2800);
  }

  function setProgress(pct) {
    if (els.progressFill) {
      els.progressFill.style.width = Math.max(5, Math.min(100, pct)) + "%";
    }
  }

  function showError(msg) {
    if (els.errorText) els.errorText.textContent = msg;
    if (els.errorBox) els.errorBox.hidden = false;
  }

  function clearError() {
    if (els.errorBox) els.errorBox.hidden = true;
    if (els.errorText) els.errorText.textContent = "";
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ==========================================================================
     أدوات قراءة XML (OOXML)
     ========================================================================== */
  function parseXml(xmlString) {
    if (!xmlString) return null;
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(xmlString, "application/xml");
      if (doc.getElementsByTagName("parsererror").length > 0) return null;
      return doc;
    } catch (e) {
      return null;
    }
  }

  function childByLocal(parent, localName) {
    if (!parent || !parent.childNodes) return null;
    for (let i = 0; i < parent.childNodes.length; i += 1) {
      const ch = parent.childNodes[i];
      if (ch.nodeType === 1 && ch.localName === localName) return ch;
    }
    return null;
  }

  function childrenByLocal(parent, localName) {
    const out = [];
    if (!parent || !parent.childNodes) return out;
    for (let i = 0; i < parent.childNodes.length; i += 1) {
      const ch = parent.childNodes[i];
      if (ch.nodeType === 1 && ch.localName === localName) out.push(ch);
    }
    return out;
  }

  function getAttr(el, localName) {
    if (!el || !el.attributes) return null;
    for (let i = 0; i < el.attributes.length; i += 1) {
      const attr = el.attributes[i];
      if (attr.localName === localName || attr.name === localName || attr.name.endsWith(":" + localName)) {
        return attr.value;
      }
    }
    return null;
  }

  function parseBoolProp(parent, localName) {
    const el = childByLocal(parent, localName);
    if (!el) return undefined;
    const val = getAttr(el, "val");
    if (val === null) return true;
    const low = String(val).toLowerCase();
    return low !== "0" && low !== "false" && low !== "off" && low !== "none";
  }

  function normalizeFontName(name, theme) {
    if (!name) return "";
    let n = String(name).trim();
    if (n === "+mjHA" || n === "+mjEA") return (theme && theme.majorLatin) || "Calibri Light";
    if (n === "+mnHA" || n === "+mnEA") return (theme && theme.minorLatin) || "Calibri";
    if (n === "+mjCS") return (theme && theme.majorCs) || "Times New Roman";
    if (n === "+mnCS") return (theme && theme.minorCs) || "Times New Roman";
    return n;
  }

  function parseThemeFonts(themeXml) {
    const theme = {
      majorLatin: "Calibri Light",
      minorLatin: "Calibri",
      majorCs: "Times New Roman",
      minorCs: "Times New Roman",
    };
    if (!themeXml) return theme;
    const all = themeXml.getElementsByTagName("*");
    for (let i = 0; i < all.length; i += 1) {
      const el = all[i];
      if (el.localName === "majorFont") {
        const lat = childByLocal(el, "latin");
        const cs = childByLocal(el, "cs");
        if (lat && getAttr(lat, "typeface")) theme.majorLatin = getAttr(lat, "typeface");
        if (cs && getAttr(cs, "typeface")) theme.majorCs = getAttr(cs, "typeface");
      } else if (el.localName === "minorFont") {
        const lat = childByLocal(el, "latin");
        const cs = childByLocal(el, "cs");
        if (lat && getAttr(lat, "typeface")) theme.minorLatin = getAttr(lat, "typeface");
        if (cs && getAttr(cs, "typeface")) theme.minorCs = getAttr(cs, "typeface");
      }
    }
    return theme;
  }

  function extractRPr(rPrEl, theme) {
    const out = {};
    if (!rPrEl) return out;

    const rFonts = childByLocal(rPrEl, "rFonts");
    if (rFonts) {
      const ascii = getAttr(rFonts, "ascii") || getAttr(rFonts, "asciiTheme");
      const hAnsi = getAttr(rFonts, "hAnsi") || getAttr(rFonts, "hAnsiTheme");
      const cs = getAttr(rFonts, "cs") || getAttr(rFonts, "cstheme");
      if (ascii || hAnsi) out.fontLatin = normalizeFontName(ascii || hAnsi, theme);
      if (cs) out.fontCs = normalizeFontName(cs, theme);
    }

    const sz = childByLocal(rPrEl, "sz");
    if (sz) {
      const v = parseFloat(getAttr(sz, "val"));
      if (!isNaN(v) && v > 0) out.sizeLatin = round1(v / 2);
    }
    const szCs = childByLocal(rPrEl, "szCs");
    if (szCs) {
      const v = parseFloat(getAttr(szCs, "val"));
      if (!isNaN(v) && v > 0) out.sizeCs = round1(v / 2);
    }

    const b = parseBoolProp(rPrEl, "b");
    if (b !== undefined) out.boldLatin = b;
    const bCs = parseBoolProp(rPrEl, "bCs");
    if (bCs !== undefined) out.boldCs = bCs;

    const caps = parseBoolProp(rPrEl, "caps");
    if (caps !== undefined) out.allCaps = caps;

    return out;
  }

  function extractPPr(pPrEl) {
    const out = {};
    if (!pPrEl) return out;

    const pStyle = childByLocal(pPrEl, "pStyle");
    if (pStyle) out.styleId = getAttr(pStyle, "val") || "";

    const jc = childByLocal(pPrEl, "jc");
    if (jc) {
      const v = (getAttr(jc, "val") || "").toLowerCase();
      if (v) out.align = v;
    }

    const spacing = childByLocal(pPrEl, "spacing");
    if (spacing) {
      const line = parseFloat(getAttr(spacing, "line"));
      const lineRule = (getAttr(spacing, "lineRule") || "auto").toLowerCase();
      if (!isNaN(line) && line > 0) {
        if (lineRule === "auto" || !lineRule) {
          out.lineSpacing = round2(line / 240);
        } else {
          out.lineSpacingPt = round1(line / 20);
        }
      }
      const before = parseFloat(getAttr(spacing, "before"));
      const beforeAuto = getAttr(spacing, "beforeAutospacing");
      if (!isNaN(before)) out.beforePt = round1(before / 20);
      else if (beforeAuto === "1" || beforeAuto === "true") out.beforeAuto = true;

      const after = parseFloat(getAttr(spacing, "after"));
      const afterAuto = getAttr(spacing, "afterAutospacing");
      if (!isNaN(after)) out.afterPt = round1(after / 20);
      else if (afterAuto === "1" || afterAuto === "true") out.afterAuto = true;
    }

    const ind = childByLocal(pPrEl, "ind");
    if (ind) {
      const firstLine = parseFloat(getAttr(ind, "firstLine"));
      const hanging = parseFloat(getAttr(ind, "hanging"));
      const left = parseFloat(getAttr(ind, "left") || getAttr(ind, "start"));
      if (!isNaN(firstLine)) out.firstLineCm = round2(firstLine / TWIPS_PER_CM);
      if (!isNaN(hanging)) out.hangingCm = round2(hanging / TWIPS_PER_CM);
      if (!isNaN(left)) out.leftIndentCm = round2(left / TWIPS_PER_CM);
    }

    const keepNext = parseBoolProp(pPrEl, "keepNext");
    if (keepNext !== undefined) out.keepNext = keepNext;

    const pageBreakBefore = parseBoolProp(pPrEl, "pageBreakBefore");
    if (pageBreakBefore !== undefined) out.pageBreakBefore = pageBreakBefore;

    const outlineLvl = childByLocal(pPrEl, "outlineLvl");
    if (outlineLvl) {
      const lv = parseInt(getAttr(outlineLvl, "val"), 10);
      if (!isNaN(lv) && lv >= 0 && lv <= 8) out.outlineLvl = lv;
    }

    const numPr = childByLocal(pPrEl, "numPr");
    if (numPr) {
      const numIdEl = childByLocal(numPr, "numId");
      const ilvlEl = childByLocal(numPr, "ilvl");
      const numId = numIdEl ? getAttr(numIdEl, "val") : null;
      const ilvl = ilvlEl ? getAttr(ilvlEl, "val") : "0";
      if (numId && numId !== "0") {
        out.numId = numId;
        out.ilvl = ilvl || "0";
      }
    }

    const bidi = parseBoolProp(pPrEl, "bidi");
    if (bidi !== undefined) out.bidi = bidi;

    const suppressHyphens = parseBoolProp(pPrEl, "suppressAutoHyphens");
    if (suppressHyphens !== undefined) out.suppressHyphens = suppressHyphens;

    return out;
  }

  function parseStylesDoc(stylesXml, theme) {
    const info = {
      docRPr: { fontLatin: "Calibri", fontCs: "Times New Roman", sizeLatin: 11, sizeCs: 11, boldLatin: false, boldCs: false },
      docPPr: { align: "left", lineSpacing: 1.08, beforePt: 0, afterPt: 8, firstLineCm: 0, hangingCm: 0, keepNext: false },
      styles: {},
      defaultParaStyleId: "Normal",
    };
    if (!stylesXml) return info;

    const docDefaults = childByLocal(stylesXml.documentElement, "docDefaults");
    if (docDefaults) {
      const rPrDef = childByLocal(docDefaults, "rPrDefault");
      const rPr = rPrDef ? childByLocal(rPrDef, "rPr") : null;
      if (rPr) Object.assign(info.docRPr, extractRPr(rPr, theme));

      const pPrDef = childByLocal(docDefaults, "pPrDefault");
      const pPr = pPrDef ? childByLocal(pPrDef, "pPr") : null;
      if (pPr) Object.assign(info.docPPr, extractPPr(pPr));
    }

    const styleEls = childrenByLocal(stylesXml.documentElement, "style");
    for (let i = 0; i < styleEls.length; i += 1) {
      const st = styleEls[i];
      const id = getAttr(st, "styleId");
      if (!id) continue;
      const type = getAttr(st, "type") || "paragraph";
      const isDefault = getAttr(st, "default") === "1";
      if (type === "paragraph" && isDefault) info.defaultParaStyleId = id;
      const nameEl = childByLocal(st, "name");
      const basedOnEl = childByLocal(st, "basedOn");
      const pPrEl = childByLocal(st, "pPr");
      const rPrEl = childByLocal(st, "rPr");
      info.styles[id] = {
        id: id,
        type: type,
        name: nameEl ? getAttr(nameEl, "val") || id : id,
        basedOn: basedOnEl ? getAttr(basedOnEl, "val") || "" : "",
        pPr: extractPPr(pPrEl),
        rPr: extractRPr(rPrEl, theme),
      };
    }
    return info;
  }

  function resolveStyleChain(styleId, stylesInfo) {
    const chain = [];
    const seen = new Set();
    let cur = styleId || stylesInfo.defaultParaStyleId;
    while (cur && stylesInfo.styles[cur] && !seen.has(cur)) {
      seen.add(cur);
      chain.unshift(stylesInfo.styles[cur]);
      cur = stylesInfo.styles[cur].basedOn;
    }
    const effPPr = Object.assign({}, stylesInfo.docPPr);
    const effRPr = Object.assign({}, stylesInfo.docRPr);
    let styleName = "";
    for (let i = 0; i < chain.length; i += 1) {
      Object.assign(effPPr, chain[i].pPr);
      Object.assign(effRPr, chain[i].rPr);
      styleName = chain[i].name;
    }
    return { pPr: effPPr, rPr: effRPr, styleName: styleName };
  }

  function parseNumberingDoc(numXml) {
    const map = {}; // numId -> { ilvl -> { numFmt, hangingCm } }
    if (!numXml) return map;
    const abstractMap = {};
    const absEls = childrenByLocal(numXml.documentElement, "abstractNum");
    for (let i = 0; i < absEls.length; i += 1) {
      const aid = getAttr(absEls[i], "abstractNumId");
      if (!aid) continue;
      abstractMap[aid] = {};
      const lvls = childrenByLocal(absEls[i], "lvl");
      for (let j = 0; j < lvls.length; j += 1) {
        const ilvl = getAttr(lvls[j], "ilvl") || "0";
        const fmtEl = childByLocal(lvls[j], "numFmt");
        const pPrEl = childByLocal(lvls[j], "pPr");
        const indEl = pPrEl ? childByLocal(pPrEl, "ind") : null;
        const hanging = indEl ? parseFloat(getAttr(indEl, "hanging")) : NaN;
        abstractMap[aid][ilvl] = {
          numFmt: fmtEl ? getAttr(fmtEl, "val") || "" : "",
          hangingCm: !isNaN(hanging) ? round2(hanging / TWIPS_PER_CM) : 0,
        };
      }
    }
    const numEls = childrenByLocal(numXml.documentElement, "num");
    for (let i = 0; i < numEls.length; i += 1) {
      const nid = getAttr(numEls[i], "numId");
      const absRef = childByLocal(numEls[i], "abstractNumId");
      const aid = absRef ? getAttr(absRef, "val") : null;
      if (nid && aid && abstractMap[aid]) {
        map[nid] = abstractMap[aid];
      }
    }
    return map;
  }

  function extractParagraphRuns(pEl) {
    const runs = [];
    let fullText = "";
    let hasPageBreak = false;
    let hasLastRenderedBreak = false;
    let hasImage = false;

    function walk(node) {
      if (!node || node.nodeType !== 1) return;
      const local = node.localName;
      if (local === "del" || local === "moveFrom" || local === "pPr") return;
      if (local === "drawing" || local === "pict" || local === "object") {
        hasImage = true;
        // استخراج النص من داخل مربعات النصوص إن وُجدت
        const inner = node.getElementsByTagName("*");
        for (let k = 0; k < inner.length; k += 1) {
          if (inner[k].localName === "txbxContent") walk(inner[k]);
        }
        return;
      }
      if (local === "r") {
        const rPrEl = childByLocal(node, "rPr");
        let txt = "";
        for (let i = 0; i < node.childNodes.length; i += 1) {
          const ch = node.childNodes[i];
          if (ch.nodeType !== 1) continue;
          const cn = ch.localName;
          if (cn === "t") txt += ch.textContent || "";
          else if (cn === "tab") txt += "\t";
          else if (cn === "br" || cn === "cr") {
            const brType = getAttr(ch, "type");
            // فاصل العمود لا يغيّر ترقيم الصفحات؛ فاصل الصفحة فقط هو المعني
            if (brType === "page") hasPageBreak = true;
            else txt += " ";
          } else if (cn === "lastRenderedPageBreak") {
            hasLastRenderedBreak = true;
          } else if (cn === "drawing" || cn === "pict") {
            hasImage = true;
          }
        }
        if (txt.length > 0) {
          runs.push({ text: txt, rPrEl: rPrEl });
          fullText += txt;
        }
        return;
      }
      for (let i = 0; i < node.childNodes.length; i += 1) {
        walk(node.childNodes[i]);
      }
    }

    walk(pEl);
    return {
      runs: runs,
      text: fullText,
      hasPageBreak: hasPageBreak,
      hasLastRenderedBreak: hasLastRenderedBreak,
      hasImage: hasImage,
    };
  }

  /* ==========================================================================
     تحليل ملف Word (.docx) عبر OOXML
     ========================================================================== */
  async function parseDocx(buffer) {
    if (els.statusTitle) els.statusTitle.textContent = t("statusDocx");
    setProgress(15);

    if (!window.JSZip) throw new Error(t("errLibMissing"));

    let zip;
    try {
      zip = await window.JSZip.loadAsync(buffer.slice(0));
    } catch (e) {
      throw new Error(t("errDocxCorrupt"));
    }

    const docFile = zip.file("word/document.xml");
    if (!docFile) throw new Error(t("errDocxCorrupt"));
    const docXml = parseXml(await docFile.async("string"));
    if (!docXml) throw new Error(t("errDocxCorrupt"));

    setProgress(32);

    const stylesFile = zip.file("word/styles.xml");
    const stylesXml = stylesFile ? parseXml(await stylesFile.async("string")) : null;
    const themeFile = zip.file("word/theme/theme1.xml");
    const themeXml = themeFile ? parseXml(await themeFile.async("string")) : null;
    const settingsFile = zip.file("word/settings.xml");
    const settingsXml = settingsFile ? parseXml(await settingsFile.async("string")) : null;
    const numFile = zip.file("word/numbering.xml");
    const numXml = numFile ? parseXml(await numFile.async("string")) : null;
    const relsFile = zip.file("word/_rels/document.xml.rels");
    const relsXml = relsFile ? parseXml(await relsFile.async("string")) : null;

    const theme = parseThemeFonts(themeXml);
    const stylesInfo = parseStylesDoc(stylesXml, theme);
    const numberingMap = parseNumberingDoc(numXml);

    // 1. فحص Hyphenation وإعدادات الترويسات الزوجية من settings.xml
    let autoHyphenation = false;
    let evenAndOddHeaders = false;
    if (settingsXml && settingsXml.documentElement) {
      const hyp = parseBoolProp(settingsXml.documentElement, "autoHyphenation");
      if (hyp === true) autoHyphenation = true;
      const evenOdd = parseBoolProp(settingsXml.documentElement, "evenAndOddHeaders");
      if (evenOdd === true) evenAndOddHeaders = true;
    }

    // 2. خريطة العلاقات للترويسات والتذييلات
    //    الهدف يُخزَّن كاسم ملف داخل مجلد word/ (مثل footer1.xml) مع تجاهل
    //    أي بادئة مسار مثل "./" حتى لا ينفصل المقطع عن تذييله الحقيقي.
    function normalizeRelTarget(target) {
      const raw = String(target || "").replace(/\\/g, "/").replace(/^\.?\//, "");
      const base = raw.split("/").pop() || "";
      return base;
    }

    const relTargets = {};
    if (relsXml && relsXml.documentElement) {
      const relEls = childrenByLocal(relsXml.documentElement, "Relationship");
      for (let i = 0; i < relEls.length; i += 1) {
        const rid = getAttr(relEls[i], "Id");
        const target = normalizeRelTarget(getAttr(relEls[i], "Target"));
        if (rid && target) relTargets[rid] = target;
      }
    }

    // تحليل ملفات الترويسات والتذييلات
    // نقبل أي اسم قياسي يبدأ بـ header/footer (Word يستخدم أرقاماً، لكن
    // بعض المصادر تصدّر أسماء أخرى مثل footerBody.xml).
    const hfInfoByTarget = {};
    const hfFiles = Object.keys(zip.files).filter(function (p) {
      return /^word\/(header|footer)[^\/]*\.xml$/i.test(p);
    });
    for (let i = 0; i < hfFiles.length; i += 1) {
      const path = hfFiles[i];
      const relName = normalizeRelTarget(path.replace(/^word\//i, ""));
      const xml = parseXml(await zip.file(path).async("string"));
      if (!xml) continue;
      let hasPgNum = false;
      let hasHiddenPgNum = false;
      let isCentered = false;
      let pgNumAlign = "unknown";
      const ps = xml.getElementsByTagName("*");
      for (let j = 0; j < ps.length; j += 1) {
        if (ps[j].localName !== "p") continue;
        const pNodes = ps[j].getElementsByTagName("*");
        let pHasPg = false;
        let pHiddenText = false;
        let pAlign = "left";
        const pPr = childByLocal(ps[j], "pPr");
        if (pPr) {
          const pParsed = extractPPr(pPr);
          const resolved = resolveStyleChain(pParsed.styleId, stylesInfo);
          pAlign = pParsed.align || resolved.pPr.align || "left";
        }
        for (let k = 0; k < pNodes.length; k += 1) {
          const ln = pNodes[k].localName;
          if (ln === "pgNum") pHasPg = true;
          if (ln === "instrText" && /\bPAGE\b/i.test(pNodes[k].textContent || "")) pHasPg = true;
          if (ln === "fldSimple" && /\bPAGE\b/i.test(getAttr(pNodes[k], "instr") || "")) pHasPg = true;
          // نص مخفي أو أبيض (إخفاء بصري لرقم الصفحة) لا يُعد ترقيمًا ظاهرًا
          if (ln === "vanish" || ln === "specVanish") {
            const v = getAttr(pNodes[k], "val");
            if (v === null || !/^(0|false|off|none)$/i.test(String(v))) pHiddenText = true;
          }
          if (ln === "color") {
            const c = String(getAttr(pNodes[k], "val") || "").trim().toUpperCase();
            if (c === "FFFFFF" || c === "WHITE") pHiddenText = true;
          }
          // أحياناً يضع Word رقم الصفحة داخل إطار ممركز
          if (ln === "framePr") {
            const xAlign = (getAttr(pNodes[k], "xAlign") || "").toLowerCase();
            if (xAlign === "center") pAlign = "center";
          }
          if (ln === "align" && (pNodes[k].textContent || "").toLowerCase() === "center") {
            pAlign = "center";
          }
          if (ln === "tab" && (getAttr(pNodes[k], "val") || "").toLowerCase() === "center") {
            if (pAlign !== "center") pAlign = "center";
          }
        }
        if (pHasPg) {
          if (pHiddenText) {
            hasHiddenPgNum = true;
          } else {
            hasPgNum = true;
            pgNumAlign = pAlign;
            if (pAlign === "center") isCentered = true;
          }
        }
      }
      hfInfoByTarget[relName] = {
        kind: /^footer/i.test(relName) ? "footer" : "header",
        hasPgNum: hasPgNum,
        hasHiddenPgNum: hasHiddenPgNum,
        isCentered: isCentered,
        align: pgNumAlign,
      };
    }

    setProgress(55);

    const body = childByLocal(docXml.documentElement, "body");
    if (!body) throw new Error(t("errDocxCorrupt"));

    // 3. استخراج الأقسام (Sections) والفقرات وتقسيم الصفحات المنطقية
    const sections = [];
    const paragraphs = [];
    let currentPageIdx = 0;
    let currentSectionIdx = 0;
    let pendingPageBreak = false;
    let totalWords = 0;

    function parseSectPr(sectPrEl) {
      const pgSz = childByLocal(sectPrEl, "pgSz");
      const pgMar = childByLocal(sectPrEl, "pgMar");
      const titlePg = childByLocal(sectPrEl, "titlePg");
      const pgNumType = childByLocal(sectPrEl, "pgNumType");
      // نوع فاصل المقطع: nextPage (الافتراضي) / continuous / oddPage / evenPage
      const typeEl = childByLocal(sectPrEl, "type");
      const breakType = (typeEl ? getAttr(typeEl, "val") || "nextPage" : getAttr(sectPrEl, "type") || "nextPage").toLowerCase();

      const w = pgSz ? parseFloat(getAttr(pgSz, "w")) : 11906;
      const h = pgSz ? parseFloat(getAttr(pgSz, "h")) : 16838;
      const top = pgMar ? parseFloat(getAttr(pgMar, "top")) : 1440;
      const bottom = pgMar ? parseFloat(getAttr(pgMar, "bottom")) : 1440;
      const left = pgMar ? parseFloat(getAttr(pgMar, "left")) : 1440;
      const right = pgMar ? parseFloat(getAttr(pgMar, "right")) : 1440;
      const gutter = pgMar ? parseFloat(getAttr(pgMar, "gutter")) : 0;

      const footerRefs = childrenByLocal(sectPrEl, "footerReference").map(function (el) {
        const rid = getAttr(el, "id");
        const type = (getAttr(el, "type") || "default").toLowerCase();
        const target = rid ? relTargets[rid] : "";
        return {
          type: type,
          target: target,
          info: target ? hfInfoByTarget[target] || null : null,
        };
      });

      const headerRefs = childrenByLocal(sectPrEl, "headerReference").map(function (el) {
        const rid = getAttr(el, "id");
        const type = (getAttr(el, "type") || "default").toLowerCase();
        const target = rid ? relTargets[rid] : "";
        return {
          type: type,
          target: target,
          info: target ? hfInfoByTarget[target] || null : null,
        };
      });

      return {
        index: sections.length,
        wMm: round1((isNaN(w) ? 11906 : w) / TWIPS_PER_MM),
        hMm: round1((isNaN(h) ? 16838 : h) / TWIPS_PER_MM),
        topCm: round2((isNaN(top) ? 1440 : top) / TWIPS_PER_CM),
        bottomCm: round2((isNaN(bottom) ? 1440 : bottom) / TWIPS_PER_CM),
        leftCm: round2((isNaN(left) ? 1440 : left) / TWIPS_PER_CM),
        rightCm: round2((isNaN(right) ? 1440 : right) / TWIPS_PER_CM),
        gutterCm: round2((isNaN(gutter) ? 0 : gutter) / TWIPS_PER_CM),
        hasTitlePg: Boolean(titlePg),
        pgStart: pgNumType ? getAttr(pgNumType, "start") : null,
        breakType: breakType,
        footerRefs: footerRefs,
        headerRefs: headerRefs,
      };
    }

    function walkBody(container, inTable) {
      for (let i = 0; i < container.childNodes.length; i += 1) {
        const node = container.childNodes[i];
        if (node.nodeType !== 1) continue;
        const local = node.localName;

        if (local === "sectPr") {
          sections.push(parseSectPr(node));
          continue;
        }
        if (local === "sdt") {
          const sdtContent = childByLocal(node, "sdtContent");
          if (sdtContent) walkBody(sdtContent, inTable);
          continue;
        }
        if (local === "tbl") {
          // قراءة فقرات الجداول (مهم لأن بعض صفحات المشرفين تكون داخل جدول!)
          const rows = childrenByLocal(node, "tr");
          for (let r = 0; r < rows.length; r += 1) {
            const cells = childrenByLocal(rows[r], "tc");
            for (let c = 0; c < cells.length; c += 1) {
              walkBody(cells[c], true);
            }
          }
          continue;
        }
        if (local === "p") {
          const pPrEl = childByLocal(node, "pPr");
          const directPPr = extractPPr(pPrEl);
          const resolved = resolveStyleChain(directPPr.styleId, stylesInfo);
          const effPPr = Object.assign({}, resolved.pPr, directPPr);

          const info = extractParagraphRuns(node);

          // احتساب حد الصفحة مرة واحدة فقط: قد يجتمع pageBreakBefore مع
          // lastRenderedPageBreak ومع فاصل صفحة صريح أو فاصل مقطع لنفس الموضع،
          // فنستهلك العلامات كلها كانتقال واحد بدل عدّ الصفحة مرتين أو ثلاثاً.
          const startsNewPage =
            paragraphs.length > 0 &&
            (effPPr.pageBreakBefore || info.hasLastRenderedBreak || pendingPageBreak);
          if (startsNewPage) currentPageIdx += 1;
          pendingPageBreak = false;

          // استخلاص الخط والحجم والسماكة السائدة داخل الفقرة
          const pPrRPrEl = pPrEl ? childByLocal(pPrEl, "rPr") : null;
          const pDirectRPr = extractRPr(pPrRPrEl, theme);
          const baseRPr = Object.assign({}, resolved.rPr, pDirectRPr);

          let dominantFont = "";
          let dominantSize = null;
          let boldChars = 0;
          let totalRunChars = 0;
          const fontCounts = {};
          const sizeCounts = {};
          let allCapsChars = 0;

          for (let r = 0; r < info.runs.length; r += 1) {
            const runText = info.runs[r].text;
            const trimmedRun = runText.replace(/\s+/g, "");
            const len = trimmedRun.length;
            if (!len) continue;

            const runRPr = Object.assign({}, baseRPr, extractRPr(info.runs[r].rPrEl, theme));
            const runIsAr = ARABIC_RE.test(runText);
            const fName = runIsAr
              ? runRPr.fontCs || runRPr.fontLatin || ""
              : runRPr.fontLatin || runRPr.fontCs || "";
            const fSize = runIsAr
              ? runRPr.sizeCs || runRPr.sizeLatin || 11
              : runRPr.sizeLatin || runRPr.sizeCs || 11;
            const fBold = Boolean(runIsAr ? (runRPr.boldCs !== undefined ? runRPr.boldCs : runRPr.boldLatin) : runRPr.boldLatin);

            if (fName) fontCounts[fName] = (fontCounts[fName] || 0) + len;
            if (fSize) sizeCounts[fSize] = (sizeCounts[fSize] || 0) + len;
            if (fBold) boldChars += len;
            if (runRPr.allCaps) allCapsChars += len;
            totalRunChars += len;
          }

          let bestF = 0;
          Object.keys(fontCounts).forEach(function (k) {
            if (fontCounts[k] > bestF) {
              bestF = fontCounts[k];
              dominantFont = k;
            }
          });
          let bestS = 0;
          Object.keys(sizeCounts).forEach(function (k) {
            if (sizeCounts[k] > bestS) {
              bestS = sizeCounts[k];
              dominantSize = parseFloat(k);
            }
          });

          // فحص المسافة المعلّقة من الترقيم الآلي إن وُجد
          let listHangingCm = 0;
          let listNumFmt = "";
          if (effPPr.numId && numberingMap[effPPr.numId]) {
            const lvlObj = numberingMap[effPPr.numId][effPPr.ilvl || "0"];
            if (lvlObj) {
              listHangingCm = lvlObj.hangingCm || 0;
              listNumFmt = lvlObj.numFmt || "";
            }
          }

          const trimmed = info.text.trim();
          const words = trimmed ? (trimmed.match(/\S+/g) || []).length : 0;
          totalWords += words;
          const arCount = (trimmed.match(ARABIC_GLOBAL_RE) || []).length;
          const latCount = (trimmed.match(LATIN_GLOBAL_RE) || []).length;
          const isArabic = arCount > latCount;

          const styleLower = (resolved.styleName || directPPr.styleId || "").toLowerCase();
          let officialHeadingLevel = 0;
          const hMatch = styleLower.match(/heading\s*([1-6])/i);
          if (hMatch) officialHeadingLevel = parseInt(hMatch[1], 10);
          else if (effPPr.outlineLvl !== undefined && effPPr.outlineLvl <= 5) {
            officialHeadingLevel = effPPr.outlineLvl + 1;
          }

          paragraphs.push({
            index: paragraphs.length,
            pageIdx: currentPageIdx,
            sectionIdx: currentSectionIdx,
            inTable: inTable,
            text: trimmed,
            words: words,
            isArabic: isArabic,
            hasImage: info.hasImage,
            font: dominantFont,
            size: dominantSize,
            isBold: totalRunChars > 0 && boldChars / totalRunChars >= 0.65,
            isAllCapsProp: totalRunChars > 0 && allCapsChars / totalRunChars >= 0.65,
            align: effPPr.align || "left",
            lineSpacing: effPPr.lineSpacing || null,
            lineSpacingPt: effPPr.lineSpacingPt || null,
            beforePt: effPPr.beforePt !== undefined ? effPPr.beforePt : null,
            afterPt: effPPr.afterPt !== undefined ? effPPr.afterPt : null,
            firstLineCm: effPPr.firstLineCm || 0,
            hangingCm: effPPr.hangingCm || listHangingCm || 0,
            hasNumPr: Boolean(effPPr.numId),
            listNumFmt: listNumFmt,
            keepNext: Boolean(effPPr.keepNext),
            officialHeadingLevel: officialHeadingLevel,
            styleName: resolved.styleName || "",
            // تُستخدم في فحص الأسطر الفارغة الزائدة (Enter):
            // فقرة فارغة تحمل فاصل صفحة صريح أو فاصل مقطع ليست Enter زائداً.
            hasPageBreak: Boolean(info.hasPageBreak),
            isSectionBreak: false,
          });

          // فاصل صفحة صريح داخل نص الفقرة ينقل ما بعده إلى صفحة جديدة
          if (info.hasPageBreak) pendingPageBreak = true;

          // إذا كان داخل الفقرة فاصل قسم sectPr
          if (pPrEl) {
            const innerSect = childByLocal(pPrEl, "sectPr");
            if (innerSect) {
              // الفقرة الحاملة لفاصل المقطع ليست سطراً فارغاً زائداً
              paragraphs[paragraphs.length - 1].isSectionBreak = true;
              const parsedSection = parseSectPr(innerSect);
              sections.push(parsedSection);
              currentSectionIdx += 1;
              // الفاصل المستمر يبدأ مقطعاً جديداً على الصفحة نفسها ولا يزيد عدد الصفحات
              if (parsedSection.breakType !== "continuous") pendingPageBreak = true;
            }
          }
        }
      }
    }

    walkBody(body, false);
    setProgress(85);

    const estimatedPages = Math.max(1, currentPageIdx + 1, Math.round(totalWords / 280));

    return {
      kind: "docx",
      sections: sections,
      paragraphs: paragraphs,
      totalWords: totalWords,
      pageCount: Math.max(1, currentPageIdx + 1),
      estimatedPages: estimatedPages,
      autoHyphenation: autoHyphenation,
      evenAndOddHeaders: evenAndOddHeaders,
      hfInfoByTarget: hfInfoByTarget,
    };
  }

  /* ==========================================================================
     تحليل ملف PDF (.pdf) — الوضع المساعد عبر pdf.js
     ========================================================================== */
  async function parsePdf(buffer) {
    if (els.statusTitle) els.statusTitle.textContent = t("statusPdf");
    setProgress(15);

    if (!window.pdfjsLib) throw new Error(t("errLibMissing"));
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDF_WORKER_URL;

    let pdfDoc;
    try {
      const task = window.pdfjsLib.getDocument({ data: buffer.slice(0) });
      pdfDoc = await task.promise;
    } catch (e) {
      throw new Error(t("errPdfCorrupt"));
    }

    const totalPages = pdfDoc.numPages;
    const limit = Math.min(totalPages, PDF_PAGE_LIMIT);
    const pages = [];
    let totalWords = 0;

    for (let p = 1; p <= limit; p += 1) {
      const page = await pdfDoc.getPage(p);
      const vp = page.getViewport({ scale: 1.0 });
      const wMm = round1(vp.width * PT_TO_MM);
      const hMm = round1(vp.height * PT_TO_MM);

      const content = await page.getTextContent();
      // تجميع عناصر النص إلى أسطر مرتبة من الأعلى للأسفل
      const lineMap = [];
      for (let i = 0; i < content.items.length; i += 1) {
        const item = content.items[i];
        const str = (item.str || "").trim();
        if (!str) continue;
        const x = item.transform[4];
        const y = item.transform[5];
        const fontSize = Math.max(
          Math.abs(item.transform[0] || 0),
          Math.abs(item.transform[3] || 0),
          item.height || 0
        );
        const fontName = item.fontName || "";

        let bucket = null;
        for (let b = 0; b < lineMap.length; b += 1) {
          if (Math.abs(lineMap[b].y - y) <= Math.max(3, fontSize * 0.45)) {
            bucket = lineMap[b];
            break;
          }
        }
        if (!bucket) {
          bucket = { y: y, items: [], maxSize: fontSize, xMin: x, xMax: x + (item.width || 0) };
          lineMap.push(bucket);
        }
        bucket.items.push({ str: str, x: x, size: fontSize, fontName: fontName, width: item.width || 0 });
        if (fontSize > bucket.maxSize) bucket.maxSize = fontSize;
        if (x < bucket.xMin) bucket.xMin = x;
        if (x + (item.width || 0) > bucket.xMax) bucket.xMax = x + (item.width || 0);
      }

      // ترتيب الأسطر من أعلى الصفحة لأسفلها (y الأكبر أعلى في PDF)
      lineMap.sort(function (a, b) {
        return b.y - a.y;
      });

      const lines = lineMap.map(function (b) {
        const rawJoined = b.items.map(function (it) { return it.str; }).join(" ");
        const isArLine = ARABIC_RE.test(rawJoined);
        b.items.sort(function (a, c) {
          return isArLine ? c.x - a.x : a.x - c.x;
        });
        const text = b.items.map(function (it) { return it.str; }).join(" ").replace(/\s+/g, " ").trim();
        const centerX = (b.xMin + b.xMax) / 2;
        return {
          text: text,
          y: b.y,
          yRatioFromBottom: b.y / vp.height,
          centerRatio: centerX / vp.width,
          size: round1(b.maxSize),
          isArabic: isArLine,
        };
      });

      const pageText = lines.map(function (l) { return l.text; }).join("\n");
      totalWords += pageText ? (pageText.match(/\S+/g) || []).length : 0;

      // فحص رقم الصفحة أسفل منتصف الصفحة
      let bottomCenterPageNum = null;
      for (let i = lines.length - 1; i >= 0; i -= 1) {
        const ln = lines[i];
        if (ln.yRatioFromBottom <= 0.14) {
          const cleaned = ln.text.replace(/[–—\-()\[\]\s]/g, "");
          if (/^(\d+|[ivxlcdm]+|[\u0660-\u0669]+)$/i.test(cleaned)) {
            if (Math.abs(ln.centerRatio - 0.5) <= 0.16) {
              bottomCenterPageNum = cleaned;
            }
          }
        }
      }

      pages.push({
        pageNum: p,
        wMm: wMm,
        hMm: hMm,
        lines: lines,
        text: pageText,
        bottomCenterPageNum: bottomCenterPageNum,
      });

      setProgress(15 + Math.round((p / limit) * 75));
    }

    return {
      kind: "pdf",
      pages: pages,
      pageCount: totalPages,
      totalWords: totalWords,
    };
  }

  /* ==========================================================================
     أدوات تحليل النصوص الأكاديمية (المشرفين، العناوين، المراجع)
     ========================================================================== */
  function extractAcademicRanks(textBlock) {
    const lines = String(textBlock || "").split(/\n+/);
    const ranks = []; // { rank: 1|2|3, label: string }
    for (let i = 0; i < lines.length; i += 1) {
      const ln = lines[i].trim();
      if (!ln) continue;

      // يجب فحص "أستاذ مساعد / Assistant Professor" أولاً قبل "أستاذ / Professor"!
      if (
        /\b(assistant|associate)\s+prof(?:essor|\.)?/i.test(ln) ||
        /\bassist\.?\s*prof/i.test(ln) ||
        /أستاذ\s+مساعد|أ\.?\s*م\.?\s*د/i.test(ln)
      ) {
        ranks.push({ rank: 2, label: bi("أستاذ مساعد", "Assistant Professor") });
      } else if (
        /\bprof(?:essor|\.)\b/i.test(ln) ||
        /(?:^|[\s\/\-])(أ\.?\s*د\.?|أستاذ(?:\s+دكتور)?)(?=[\s\/\-]|$)/i.test(ln)
      ) {
        ranks.push({ rank: 1, label: bi("أستاذ", "Professor") });
      } else if (/\blecturer\b/i.test(ln) || /(?:^|[\s\/\-])(مدرس(?:\s+مساعد)?)(?=[\s\/\-]|$)/i.test(ln)) {
        // نميز "مدرس" عن "مدرس مساعد" بنفس الترتيب الأدنى
        ranks.push({ rank: 3, label: bi("مدرس", "Lecturer") });
      }
    }
    let ordered = true;
    for (let i = 1; i < ranks.length; i += 1) {
      if (ranks[i].rank < ranks[i - 1].rank) {
        ordered = false;
        break;
      }
    }
    return { ranks: ranks, ordered: ordered };
  }

  function isLikelyHeadingText(txt) {
    if (!txt) return false;
    if (txt.length > 120) return false;
    const words = (txt.match(/\S+/g) || []).length;
    if (words === 0 || words > 16) return false;
    if (/[.!؟]$/.test(txt) && words > 6) return false;
    if (/^\d+$/.test(txt)) return false;
    return true;
  }

  function isCoverMetadataLine(txt) {
    return /(mansoura\s+university|faculty\s+of|department\s+of|protocol\s+(?:submitted|of|for)|partial\s+fulfillment|master\s+degree|m\.?sc\.?|md\s+degree|ph\.?d|doctorate|submitted\s+by|supervis|under\s+supervision|b\.?d\.?s|m\.?b\.?b\.?ch|b\.?sc|جامعة\s+المنصورة|كلية\s+(طب|الطب|التمريض)|قسم\s+|خطة\s+بحث|بروتوكول|توطئة\s+للحصول|رسالة\s+(ماجستير|دكتوراه)|مقدم[ةه]\s+من|تحت\s+إشراف|المشرفون|لجنة\s+الإشراف|^\s*20\d{2}\s*$|^\s*[٢][٠][٠-٩]{2}\s*$)/i.test(
      txt
    );
  }

  function isSupervisorHeader(txt) {
    return /(^\s*supervisors?\s*:?\s*$|under\s+(?:the\s+)?supervision\s+of|supervised\s+by|تحت\s+إشراف|المشرفون|لجنة\s+الإشراف|هيئة\s+الإشراف)/i.test(
      txt
    );
  }

  function isReferencesHeader(txt) {
    return /^\s*(\d+[\.\-\s]+)?(references|bibliography|list\s+of\s+references|المراجع|قائمة\s+المراجع|المراجع\s+العلمية)\s*:?\s*$/i.test(
      txt
    );
  }

  /* ==========================================================================
     محرك التقييم الرئيسي لملف DOCX (9 معايير موزونة = 100 نقطة — الغلاف مستبعد)
     ========================================================================== */
  function evaluateDocx(parsed, faculty) {
    const criteria = [];
    const paragraphs = parsed.paragraphs;
    const sections = parsed.sections;

    // ------------------------------------------------------------------------
    // تقسيم الصفحات المنطقية لتحديد صفحات الغلاف والمشرفين والمراجع
    // ------------------------------------------------------------------------
    const pageMap = {};
    for (let i = 0; i < paragraphs.length; i += 1) {
      const p = paragraphs[i];
      if (!pageMap[p.pageIdx]) pageMap[p.pageIdx] = [];
      pageMap[p.pageIdx].push(p);
    }
    const pageIndices = Object.keys(pageMap)
      .map(Number)
      .sort(function (a, b) {
        return a - b;
      });

    // تحديد فهرس قسم المراجع
    let refHeaderIdx = -1;
    for (let i = paragraphs.length - 1; i >= 0; i -= 1) {
      if (isReferencesHeader(paragraphs[i].text)) {
        refHeaderIdx = i;
        break;
      }
    }

    // تحديد صفحات الغلاف الإنجليزية والعربية (لاستبعادها تماماً من فحوصات المتن) وصفحات المشرفين
    let enCoverPageIdx = -1;
    let arCoverPageIdx = -1;
    let enSupPageIdx = -1;
    let arSupPageIdx = -1;
    const coverPages = new Set();
    // صفحات الغلاف المؤكدة بعلامات صريحة (جامعة/كلية/توطئة...) — تُستخدم وحدها
    // في فحص الترقيم حتى لا يُبنى خصم على استنتاج ضعيف.
    const strongCoverPages = new Set();

    // نبحث عن الغلاف/المشرفين داخل المقدمة فقط (أول 6 صفحات منطقية).
    // بهذا لا يُنسب تذييل مقطع لاحق في المتن إلى صفحة الغلاف أو المشرفين،
    // ولا تتحول عبارة عابرة مثل «كلية الطب» في صفحة داخلية إلى «غلاف (ص 12)».
    const frontMatterScanLimit = Math.min(pageIndices.length, 6);

    for (let pi = 0; pi < frontMatterScanLimit; pi += 1) {
      const idx = pageIndices[pi];
      const pList = pageMap[idx] || [];
      const joined = pList.map(function (x) { return x.text; }).join("\n");
      if (!joined.trim()) continue;

      // صفحة المتن الطويلة لا تُعد غلافاً أو صفحة مشرفين مهما ورد فيها من كلمات مفتاحية
      const pageWords = pList.reduce(function (acc, p) { return acc + (p.words || 0); }, 0);
      const isShortFrontPage = pageWords > 0 && pageWords <= 220;
      const nonEmpty = pList.filter(function (p) { return p.text.length > 0; });
      const centeredShare = nonEmpty.length
        ? nonEmpty.filter(function (p) { return p.align === "center"; }).length / nonEmpty.length
        : 0;
      const hasLogo = pList.some(function (p) { return p.hasImage; });
      // بنية الغلاف: ممركز/شعار/قصير جداً — وليس مجرد ذكر اسم الكلية داخل فقرة متن
      const isCoverLike = hasLogo || centeredShare >= 0.5 || pageWords <= 60;

      const rankInfo = extractAcademicRanks(joined);

      const hasEnUni = /mansoura\s+university|faculty\s+of\s+(dentistry|medicine|nursing)|partial\s+fulfillment|protocol\s+(?:submitted|of|for)|master\s+degree|doctorate\s+degree/i.test(joined);
      const hasArUni = /جامعة\s+المنصورة|كلية\s+(طب\s+الأسنان|الطب|التمريض)|توطئة\s+للحصول|خطة\s+بحث|بروتوكول\s+بحث|رسالة\s+(ماجستير|دكتوراه)/i.test(joined);
      const hasEnSup = isShortFrontPage && rankInfo.ranks.length > 0 &&
        /under\s+(?:the\s+)?supervision|supervisors?\b|supervised\s+by/i.test(joined);
      const hasArSup = isShortFrontPage && rankInfo.ranks.length > 0 &&
        /(تحت\s+إشراف|المشرفون|لجنة\s+الإشراف)/i.test(joined);

      if (isShortFrontPage && isCoverLike && enCoverPageIdx === -1 && hasEnUni && !hasEnSup) {
        enCoverPageIdx = idx;
        coverPages.add(idx);
        strongCoverPages.add(idx);
      }
      if (isShortFrontPage && isCoverLike && arCoverPageIdx === -1 && hasArUni && !hasArSup) {
        arCoverPageIdx = idx;
        coverPages.add(idx);
        strongCoverPages.add(idx);
      }
      if (enSupPageIdx === -1 && hasEnSup) enSupPageIdx = idx;
      if (arSupPageIdx === -1 && hasArSup) arSupPageIdx = idx;
    }

    // استبعاد تلقائي لصفحتي البداية إن كانتا صفحتي غلاف (قليلة الكلمات / ممركزة / بها شعار أو بيانات غلاف)
    for (let pi = 0; pi < Math.min(2, pageIndices.length); pi += 1) {
      const idx = pageIndices[pi];
      if (idx === enSupPageIdx || idx === arSupPageIdx) continue;
      const pList = pageMap[idx] || [];
      const nonEmpty = pList.filter(function (p) { return p.text.length > 0; });
      const pageWords = nonEmpty.reduce(function (acc, p) { return acc + p.words; }, 0);
      const hasLogo = pList.some(function (p) { return p.hasImage; });
      const centeredShare = nonEmpty.length
        ? nonEmpty.filter(function (p) { return p.align === "center"; }).length / nonEmpty.length
        : 0;
      const hasCoverCue = nonEmpty.some(function (p) { return isCoverMetadataLine(p.text); });
      if (pageWords > 0 && pageWords <= 150 && (hasLogo || hasCoverCue || centeredShare >= 0.6)) {
        coverPages.add(idx);
      }
    }

    const frontMatterPages = new Set(coverPages);
    if (enSupPageIdx >= 0) frontMatterPages.add(enSupPageIdx);
    if (arSupPageIdx >= 0) frontMatterPages.add(arSupPageIdx);

    // ------------------------------------------------------------------------
    // 1. مقاس الصفحة والهوامش (15 نقطة)
    // ------------------------------------------------------------------------
    (function checkPageAndMargins() {
      const weight = 15;
      let earned = 0;
      const notes = [];
      if (!sections.length) {
        criteria.push({
          id: "margins",
          title: bi("مقاس الصفحة والهوامش", "Page Size & Margins"),
          weight: weight,
          earned: 0,
          status: "review",
          detected: bi("لم يتم العثور على إعدادات sectPr في الملف", "No sectPr geometry found"),
          required: bi(
            "A4 (210×297 mm) • Top/Bottom: 2.54 cm • Left/Right: 3.17 cm • Gutter: 0 cm",
            "A4 (210×297 mm) • Top/Bottom: 2.54 cm • Left/Right: 3.17 cm • Gutter: 0 cm"
          ),
          notes: [],
        });
        return;
      }

      // استخدام القسم الأساسي للمتن (آخر قسم)
      const mainSec = sections[sections.length - 1];
      const isA4 = Math.abs(mainSec.wMm - 210) <= 3.5 && Math.abs(mainSec.hMm - 297) <= 4.0;
      const topOk = Math.abs(mainSec.topCm - 2.54) <= 0.15;
      const botOk = Math.abs(mainSec.bottomCm - 2.54) <= 0.15;
      const leftOk = Math.abs(mainSec.leftCm - 3.17) <= 0.15;
      const rightOk = Math.abs(mainSec.rightCm - 3.17) <= 0.15;
      const gutterOk = mainSec.gutterCm <= 0.05;

      if (isA4) earned += 5;
      else notes.push({ type: "issue", text: bi("مقاس الصفحة المكتشف (" + mainSec.wMm + "×" + mainSec.hMm + " mm) يختلف عن A4 (210×297 mm).", "Page size (" + mainSec.wMm + "×" + mainSec.hMm + " mm) differs from A4 (210×297 mm).") });

      if (topOk) earned += 2;
      else notes.push({ type: "issue", text: bi("الهامش العلوي " + mainSec.topCm + " سم بدلاً من 2.54 سم.", "Top margin is " + mainSec.topCm + " cm instead of 2.54 cm.") });

      if (botOk) earned += 2;
      else notes.push({ type: "issue", text: bi("الهامش السفلي " + mainSec.bottomCm + " سم بدلاً من 2.54 سم.", "Bottom margin is " + mainSec.bottomCm + " cm instead of 2.54 cm.") });

      if (leftOk) earned += 2;
      else notes.push({ type: "issue", text: bi("الهامش الأيسر " + mainSec.leftCm + " سم بدلاً من 3.17 سم.", "Left margin is " + mainSec.leftCm + " cm instead of 3.17 cm.") });

      if (rightOk) earned += 2;
      else notes.push({ type: "issue", text: bi("الهامش الأيمن " + mainSec.rightCm + " سم بدلاً من 3.17 سم.", "Right margin is " + mainSec.rightCm + " cm instead of 3.17 cm.") });

      if (gutterOk) earned += 2;
      else notes.push({ type: "issue", text: bi("هامش التوثيق (Gutter) قيمته " + mainSec.gutterCm + " سم والمطلوب 0 سم.", "Gutter is " + mainSec.gutterCm + " cm instead of 0 cm.") });

      if (notes.length === 0) {
        notes.push({ type: "ok", text: bi("مقاس الورق A4 وجميع الهوامش والـ Gutter مطابقة تماماً لمعايير جامعة المنصورة.", "A4 size, all margins, and 0 cm gutter fully match Mansoura University rules.") });
      }

      const detectedStr =
        (isA4 ? "A4" : mainSec.wMm + "×" + mainSec.hMm + " mm") +
        " • Top: " + mainSec.topCm + " cm, Bottom: " + mainSec.bottomCm +
        " cm, Left: " + mainSec.leftCm + " cm, Right: " + mainSec.rightCm +
        " cm, Gutter: " + mainSec.gutterCm + " cm";

      criteria.push({
        id: "margins",
        title: bi("مقاس الصفحة والهوامش", "Page Size & Margins"),
        weight: weight,
        earned: earned,
        status: earned === weight ? "pass" : earned >= 10 ? "review" : "fail",
        detected: detectedStr,
        required: "A4 (210×297 mm) • Top: 2.54 cm, Bottom: 2.54 cm, Left: 3.17 cm, Right: 3.17 cm, Gutter: 0 cm",
        notes: notes,
      });
    })();

    // تصنيف فقرات المتن والعناوين (مع استبعاد صفحات الغلاف العربية والإنجليزية وصفحات المشرفين بالكامل)
    const bodyParas = [];
    const mainHeadings = [];
    const subHeadings = [];
    const allHeadings = [];

    for (let i = 0; i < paragraphs.length; i += 1) {
      const p = paragraphs[i];
      if (!p.text || p.inTable) continue;
      if (frontMatterPages.has(p.pageIdx)) continue;
      if (refHeaderIdx >= 0 && i > refHeaderIdx) continue;
      if (isCoverMetadataLine(p.text)) continue;

      const isOfficial = p.officialHeadingLevel > 0;
      const isVisualHeading =
        !isOfficial &&
        isLikelyHeadingText(p.text) &&
        (p.isBold || (p.size && p.size >= faculty.bodySize + 1.5)) &&
        p.words <= 14;

      if (isOfficial || isVisualHeading) {
        allHeadings.push(p);
        if (
          p.officialHeadingLevel === 1 ||
          (!isOfficial && p.size && p.size >= faculty.mainHeadingSizes[0] - 0.5)
        ) {
          mainHeadings.push(p);
        } else {
          subHeadings.push(p);
        }
      } else if (p.words >= 8) {
        bodyParas.push(p);
      }
    }

    // ------------------------------------------------------------------------
    // 2. الخطوط وأحجام الخطوط (18 نقطة — باستبعاد صفحات الغلاف تماماً)
    // ------------------------------------------------------------------------
    (function checkFontsAndSizes() {
      const weight = 18;
      let earned = 0;
      const notes = [];

      const bodyFontCounts = {};
      const bodySizeCounts = {};
      const innerDocFonts = {};

      // احتساب خطوط المستند الداخلي فقط بعد استبعاد صفحات الغلاف تماماً
      for (let i = 0; i < paragraphs.length; i += 1) {
        const p = paragraphs[i];
        if (!p.text || !p.font) continue;
        if (coverPages.has(p.pageIdx) || isCoverMetadataLine(p.text)) continue;
        innerDocFonts[p.font] = (innerDocFonts[p.font] || 0) + p.words;
      }

      for (let i = 0; i < bodyParas.length; i += 1) {
        const p = bodyParas[i];
        if (p.font) bodyFontCounts[p.font] = (bodyFontCounts[p.font] || 0) + p.words;
        if (p.size) bodySizeCounts[p.size] = (bodySizeCounts[p.size] || 0) + p.words;
      }

      const topBodyFont = topKey(bodyFontCounts) || topKey(innerDocFonts) || bi("غير محدد", "Unknown");
      const topBodySize = parseFloat(topKey(bodySizeCounts)) || null;

      // نسبة Times New Roman عبر المتن الداخلي بالكامل (باستبعاد الغلاف)
      let totalWordsAll = 0;
      let tnrWordsAll = 0;
      Object.keys(innerDocFonts).forEach(function (f) {
        totalWordsAll += innerDocFonts[f];
        if (/times\s*new\s*roman/i.test(f)) tnrWordsAll += innerDocFonts[f];
      });
      const tnrPct = totalWordsAll > 0 ? Math.round((tnrWordsAll / totalWordsAll) * 100) : 0;

      // أحجام العناوين المكتشفة
      const mainHSize = parseFloat(topKey(countProp(mainHeadings, "size"))) || null;
      const subHSize = parseFloat(topKey(countProp(subHeadings, "size"))) || null;

      // أ) فحص نوع الخط (6 نقاط)
      if (faculty.requireAllTimesNewRoman) {
        if (tnrPct >= 92) {
          earned += 6;
        } else if (tnrPct >= 75) {
          earned += 3;
          notes.push({
            type: "warn",
            text: bi(
              "نسبة استخدام Times New Roman في المتن الداخلي هي " + tnrPct + "% — تشترط كلية الطب البشري توحيد الخط في محتوى البروتوكول إلى Times New Roman.",
              "Times New Roman covers " + tnrPct + "% of inner content — Faculty of Medicine requires Times New Roman across protocol content."
            ),
          });
        } else {
          notes.push({
            type: "issue",
            text: bi(
              "الخط السائد (" + topBodyFont + ")، بينما تشترط كلية الطب البشري خط Times New Roman لكل محتوى البروتوكول (نسبة الالتزام الحالية: " + tnrPct + "%).",
              "Dominant font is " + topBodyFont + ", while Faculty of Medicine requires Times New Roman throughout (" + tnrPct + "% compliant)."
            ),
          });
        }
      } else {
        if (/times\s*new\s*roman/i.test(topBodyFont) || Object.keys(bodyFontCounts).length <= 2) {
          earned += 6;
        } else {
          earned += 3;
          notes.push({
            type: "warn",
            text: bi("يوجد تعدد في خطوط المتن؛ يُنصح بتوحيد خط النص الأساسي إلى Times New Roman.", "Multiple body fonts detected; unifying to Times New Roman is recommended."),
          });
        }
      }

      // ب) فحص حجم النص الأساسي (7 نقاط)
      const bodyTarget = faculty.bodySize;
      if (topBodySize && Math.abs(topBodySize - bodyTarget) <= 0.5) {
        earned += 7;
      } else {
        notes.push({
          type: "issue",
          text: bi(
            "حجم الخط الأساسي السائد " + (topBodySize ? topBodySize + " pt" : "غير محدد") + " بينما المطلوب في " + faculty.shortAr + " هو " + bodyTarget + " pt.",
            "Dominant body font size is " + (topBodySize ? topBodySize + " pt" : "unknown") + ", while " + faculty.shortEn + " requires " + bodyTarget + " pt."
          ),
        });
      }

      // ج) فحص أحجام العناوين الرئيسية والفرعية (5 نقاط)
      const headPts = 5;
      const mainMatch = mainHSize && faculty.mainHeadingSizes.some(function (s) { return Math.abs(mainHSize - s) <= 0.6; });
      const subMatch = !faculty.requireStrictBeforeAfter || (subHSize && faculty.subHeadingSizes.some(function (s) { return Math.abs(subHSize - s) <= 0.6; }));

      if (allHeadings.length === 0) {
        earned += 3;
        notes.push({
          type: "warn",
          text: bi("لم تُكتشف عناوين واضحة بخصائص عناوين داخل المتن للتحقق من مقاسها بدقة.", "No clearly styled headings detected in body to verify heading sizes."),
        });
      } else if (mainMatch && subMatch) {
        earned += headPts;
      } else if (mainMatch || subMatch) {
        earned += 3;
        if (!mainMatch) {
          notes.push({
            type: "issue",
            text: bi(
              "حجم العناوين الرئيسية المكتشف (" + (mainHSize ? mainHSize + " pt" : "غير واضح") + ") والمطلوب " + faculty.mainHeadingSizes.join(" أو ") + " pt.",
              "Detected main headings size (" + (mainHSize ? mainHSize + " pt" : "unclear") + "); required " + faculty.mainHeadingSizes.join(" or ") + " pt."
            ),
          });
        }
        if (!subMatch && faculty.id === "dentistry") {
          notes.push({
            type: "issue",
            text: bi(
              "حجم العناوين الفرعية المكتشف (" + (subHSize ? subHSize + " pt" : "غير واضح") + ") والمطلوب في طب الأسنان 15 أو 16 pt.",
              "Detected subheadings size (" + (subHSize ? subHSize + " pt" : "unclear") + "); Dentistry accepts 15 or 16 pt."
            ),
          });
        }
      } else {
        notes.push({
          type: "issue",
          text: bi(
            "أحجام العناوين المكتشفة (رئيسي: " + (mainHSize || "—") + " pt، فرعي: " + (subHSize || "—") + " pt) لا تطابق متطلبات " + faculty.shortAr + ".",
            "Detected heading sizes (Main: " + (mainHSize || "—") + " pt, Sub: " + (subHSize || "—") + " pt) do not match " + faculty.shortEn + " rules."
          ),
        });
      }

      if (notes.length === 0) {
        notes.push({ type: "ok", text: bi("نوع الخط وأحجام المتن والعناوين مطابقة لمتطلبات " + faculty.shortAr + " (مع استبعاد الغلاف).", "Font family and body/heading sizes match " + faculty.shortEn + " requirements (cover pages excluded).") });
      }

      let reqText = "";
      if (faculty.id === "dentistry") {
        reqText = bi("الخط الأساسي 14 pt • العناوين الفرعية 15 أو 16 pt • العناوين الرئيسية 18 pt", "Body 14 pt • Subheadings 15 or 16 pt • Main Headings 18 pt");
      } else if (faculty.id === "medicine") {
        reqText = bi("Times New Roman لكل المتن • المحتوى 14 pt • العناوين الرئيسية 16 أو 18 pt", "Times New Roman throughout content • Body 14 pt • Main Headings 16 or 18 pt");
      } else {
        reqText = bi("المتن 12 pt • العناوين الرئيسية 14 أو 16 pt (للإنجليزي)", "Body 12 pt • Main Headings 14 or 16 pt (English)");
      }

      criteria.push({
        id: "fonts",
        title: bi("الخطوط وأحجام الخطوط", "Fonts & Font Sizes"),
        weight: weight,
        earned: Math.min(weight, earned),
        status: earned >= weight - 1 ? "pass" : earned >= 11 ? "review" : "fail",
        detected:
          bi("الخط السائد: ", "Font: ") + topBodyFont +
          (faculty.requireAllTimesNewRoman ? " (TNR " + tnrPct + "%)" : "") +
          " • " + bi("المتن: ", "Body: ") + (topBodySize ? topBodySize + " pt" : "—") +
          " • " + bi("رئيسي: ", "Main: ") + (mainHSize ? mainHSize + " pt" : "—") +
          (faculty.id === "dentistry" ? " • " + bi("فرعي: ", "Sub: ") + (subHSize ? subHSize + " pt" : "—") : ""),
        required: reqText,
        notes: notes,
      });
    })();

    // ------------------------------------------------------------------------
    // 3. تباعد الأسطر والفقرات وبادئة الفقرة الأولى (15 نقطة)
    // ------------------------------------------------------------------------
    (function checkSpacingAndIndents() {
      const weight = 15;
      let earned = 0;
      const notes = [];

      const enBody = bodyParas.filter(function (p) { return !p.isArabic; });
      const arBody = bodyParas.filter(function (p) { return p.isArabic; });

      const enLine = parseFloat(topKey(countProp(enBody.length ? enBody : bodyParas, "lineSpacing"))) || null;
      const arLine = arBody.length ? parseFloat(topKey(countProp(arBody, "lineSpacing"))) || null : null;

      if (faculty.doubleLineSpacing) {
        // طب الأسنان والتمريض: الأصل Double (2.0)، ويُقبل الانخفاض حتى 1.7 دون أي خصم
        const lineRatioOf = function (p) {
          if (typeof p.lineSpacing === "number") return p.lineSpacing;
          if (typeof p.lineSpacingPt === "number" && p.size) return p.lineSpacingPt / p.size;
          return null;
        };
        const allLineValues = bodyParas.map(lineRatioOf).filter(function (v) { return typeof v === "number"; });
        const floor = faculty.lineSpacingMin - 0.03;
        const ceiling = 2.15;
        const validLines = allLineValues.filter(function (v) { return v >= floor && v <= ceiling; });
        const lineOkRatio = allLineValues.length ? validLines.length / allLineValues.length : 0;
        const belowFloor = allLineValues.filter(function (v) { return v < floor; });
        const minLine = allLineValues.length ? allLineValues.reduce(function (a, b) { return Math.min(a, b); }, Infinity) : null;

        if (lineOkRatio >= 0.95) {
          earned += 6;
        } else if (lineOkRatio >= 0.8) {
          earned += 4;
          notes.push({
            type: "warn",
            text: bi(
              "معظم فقرات المتن بتباعد مقبول (" + round2(lineOkRatio * 100) + "%)، لكن " + belowFloor.length + " فقرة أقل من 1.7× (أدنى قيمة: " + round2(minLine) + "×). المطلوب Double (2.0) ويُقبل 1.7–1.9 دون خصم.",
              "Most body paragraphs use accepted spacing (" + round2(lineOkRatio * 100) + "%), but " + belowFloor.length + " paragraph(s) fall below 1.7× (lowest: " + round2(minLine) + "×). Double (2.0) is the baseline; 1.7–1.9 is accepted with no penalty."
            ),
          });
        } else {
          notes.push({
            type: "issue",
            text: bi(
              "تباعد الأسطر السائد " + (enLine ? enLine + "×" : "غير محدد") + "، والمطلوب في " + faculty.shortAr + " هو Double (2.0) مع قبول 1.7–1.9 دون خصم. أدنى قيمة مرصودة: " + (minLine ? round2(minLine) + "×" : "—") + ".",
              "Dominant line spacing is " + (enLine ? enLine + "×" : "unspecified") + "; " + faculty.shortEn + " requires Double (2.0) with 1.7–1.9 accepted without penalty. Lowest detected value: " + (minLine ? round2(minLine) + "×" : "—") + "."
            ),
          });
        }
      } else {
        const enLineOk = enLine && faculty.lineSpacingEn.some(function (tVal) { return Math.abs(enLine - tVal) <= 0.12; });
        const arLineOk = !arLine || faculty.lineSpacingAr.some(function (tVal) { return Math.abs(arLine - tVal) <= 0.12; });

        if (enLineOk && arLineOk) {
          earned += 6;
        } else if (enLineOk || arLineOk) {
          earned += 3;
        }

        if (!enLineOk) {
          notes.push({
            type: "issue",
            text: bi(
              "تباعد الأسطر في النص الإنجليزي (" + (enLine ? enLine + "×" : "غير محدد") + ") والمطلوب في " + faculty.shortAr + " هو " + faculty.lineSpacingEn.join(" أو ") + "×.",
              "English line spacing is " + (enLine ? enLine + "×" : "unspecified") + "; " + faculty.shortEn + " requires " + faculty.lineSpacingEn.join(" or ") + "×."
            ),
          });
        }
        if (!arLineOk) {
          notes.push({
            type: "issue",
            text: bi(
              "تباعد الأسطر في الفقرات العربية (" + arLine + "×) والمطلوب " + faculty.lineSpacingAr.join(" أو ") + "×.",
              "Arabic line spacing is " + arLine + "×; required " + faculty.lineSpacingAr.join(" or ") + "×."
            ),
          });
        }
      }

      // بادئة السطر الأول (First line: 1.27 cm) — 4 نقاط
      // يُقبل Hanging indent بدل First line دون أي مخالفة أو خصم في:
      //   • القوائم النقطية (Bullets)
      //   • القوائم المرقّمة (Numbered)
      //   • العناوين الفرعية المتبوعة بنقطتين (:)
      // ويُقتصر فحص First line: 1.27 cm على فقرات المتن العادية فقط.
      function isBulletOrNumbered(p) {
        if (p.hasNumPr) return true; // تعداد/ترقيم آلي داخل Word
        // أنماط Word المخصصة للقوائم (List Paragraph / List Bullet / List Number)
        if (/list\s*(paragraph|bullet|number)/i.test(String(p.styleName || ""))) return true;
        // تعداد يدوي مكتوب كنص (• / - / 1. / ١. ...)
        return /^\s*(?:[•◦▪‣·●○■□➢➤*\-–—]|\(?\d{1,3}[\.\)\-]|\(?[\u0660-\u0669]{1,3}[\.\)\-])\s+/i.test(
          String(p.text || "")
        );
      }
      function isColonSubheading(p) {
        return /[:：]\s*$/.test(String(p.text || "").trim());
      }
      const indentParas = bodyParas.filter(function (p) {
        return !isBulletOrNumbered(p) && !isColonSubheading(p);
      });
      const hangingExcluded = bodyParas.length - indentParas.length;

      const indentedParas = indentParas.filter(function (p) {
        return Math.abs(p.firstLineCm - faculty.firstLineIndentCm) <= 0.18;
      });
      const anyIndented = indentParas.filter(function (p) { return p.firstLineCm >= 0.6; });
      const dominantFirstLine = parseFloat(topKey(countProp(indentParas, "firstLineCm"))) || 0;
      const indentRatio = indentParas.length ? indentedParas.length / indentParas.length : 0;

      if (!indentParas.length) {
        // لا توجد فقرات متن عادية تستلزم First line (كلها قوائم/عناوين فرعية بنقطتين)
        earned += 4;
        if (hangingExcluded > 0) {
          notes.push({
            type: "ok",
            text: bi(
              "لا توجد فقرات متن عادية لفحص بادئة السطر الأول؛ القوائم والعناوين الفرعية المنتهية بنقطتين تستخدم Hanging indent وهو مقبول دون خصم.",
              "No normal body paragraphs require a first-line check; list items and colon-led subheadings use hanging indent, which is accepted with no penalty."
            ),
          });
        }
      } else if (indentRatio >= 0.6) {
        earned += 4;
        if (hangingExcluded > 0) {
          notes.push({
            type: "ok",
            text: bi(
              "تم قبول Hanging indent في " + hangingExcluded + " فقرة (قوائم/عناوين فرعية بنقطتين) دون خصم؛ فحص First line يقتصر على فقرات المتن العادية.",
              "Hanging indent was accepted in " + hangingExcluded + " list/colon-led paragraph(s) with no penalty; the first-line check applies only to normal body paragraphs."
            ),
          });
        }
      } else if (indentParas.length && anyIndented.length / indentParas.length >= 0.45) {
        earned += 2;
        notes.push({
          type: "warn",
          text: bi(
            "بادئة السطر الأول السائدة " + dominantFirstLine + " سم؛ يُفضّل ضبطها بدقة على 1.27 سم.",
            "Dominant first-line indent is " + dominantFirstLine + " cm; 1.27 cm (0.5 in) is required."
          ),
        });
      } else {
        notes.push({
          type: "issue",
          text: bi(
            "بادئة السطر الأول للفقرات (" + dominantFirstLine + " سم) غير مضبوطة على 1.27 سم.",
            "First-line paragraph indent (" + dominantFirstLine + " cm) is not set to 1.27 cm."
          ),
        });
      }

      // تباعد الفقرات Before / After — 5 نقاط
      const domBefore = parseFloat(topKey(countProp(bodyParas, "beforePt")));
      const domAfter = parseFloat(topKey(countProp(bodyParas, "afterPt")));
      const beforeVal = isNaN(domBefore) ? 0 : domBefore;
      const afterVal = isNaN(domAfter) ? 0 : domAfter;

      if (faculty.requireStrictBeforeAfter) {
        const beforeOk = Math.abs(beforeVal - faculty.paraBeforePt) <= 1.0;
        const afterOk = Math.abs(afterVal - faculty.paraAfterPt) <= 1.0;
        if (beforeOk && afterOk) {
          earned += 5;
        } else if (beforeOk || afterOk) {
          earned += 2;
          notes.push({
            type: "issue",
            text: bi(
              "تباعد الفقرات المكتشف (Before: " + beforeVal + " pt, After: " + afterVal + " pt) بينما تشترط طب الأسنان Before: 6 pt و After: 12 pt.",
              "Paragraph spacing is Before: " + beforeVal + " pt, After: " + afterVal + " pt; Dentistry requires Before: 6 pt, After: 12 pt."
            ),
          });
        } else {
          notes.push({
            type: "issue",
            text: bi(
              "تباعد الفقرات المكتشف (Before: " + beforeVal + " pt, After: " + afterVal + " pt) مخالف لشرط طب الأسنان (Before: 6 pt, After: 12 pt).",
              "Paragraph spacing (Before: " + beforeVal + " pt, After: " + afterVal + " pt) violates Dentistry requirement (Before: 6 pt, After: 12 pt)."
            ),
          });
        }
      } else {
        if (afterVal >= 0 && afterVal <= 18 && beforeVal <= 12) {
          earned += 5;
        } else {
          earned += 2;
          notes.push({
            type: "warn",
            text: bi("تباعد الفقرات Before/After مرتفع أو غير منتظم؛ يُنصح بمراجعته.", "Paragraph Before/After spacing looks high or inconsistent."),
          });
        }
      }

      if (notes.length === 0) {
        notes.push({ type: "ok", text: bi("تباعد الأسطر وبادئة الفقرة الأولى وتباعد الفقرات مطابقة تماماً لشروط الكلية.", "Line spacing, first-line indent, and paragraph spacing match faculty standards.") });
      }

      let reqStr = "";
      if (faculty.id === "dentistry") {
        reqStr = bi("تباعد Double (2.0) مع قبول 1.7–1.9 دون خصم • بادئة 1.27 سم • Before: 6 pt • After: 12 pt", "Double (2.0) spacing; 1.7–1.9 accepted without penalty • First-line 1.27 cm • Before: 6 pt • After: 12 pt");
      } else if (faculty.id === "medicine") {
        reqStr = bi("تباعد الأسطر 1.5× • بادئة السطر الأول 1.27 سم • تباعد فقرات منتظم", "Line spacing 1.5× • First-line indent 1.27 cm • Consistent paragraph spacing");
      } else {
        reqStr = bi("تباعد Double (2.0) مع قبول 1.7–1.9 دون خصم • بادئة السطر الأول 1.27 سم • تباعد فقرات منتظم", "Double (2.0) spacing; 1.7–1.9 accepted without penalty • First-line indent 1.27 cm • Consistent paragraph spacing");
      }

      criteria.push({
        id: "spacing",
        title: bi("تباعد الأسطر والفقرات وبادئة الفقرة", "Line Spacing, Paragraph Spacing & Indent"),
        weight: weight,
        earned: Math.min(weight, earned),
        status: earned >= weight - 1 ? "pass" : earned >= 9 ? "review" : "fail",
        detected:
          bi("الأسطر: ", "Line: ") + (enLine ? enLine + "×" : "—") +
          (arLine ? " (AR " + arLine + "×)" : "") +
          " • " + bi("البادئة: ", "First-line: ") + dominantFirstLine + " cm" +
          " • Before: " + beforeVal + " pt, After: " + afterVal + " pt",
        required: reqStr,
        notes: notes,
      });
    })();

    // ------------------------------------------------------------------------
    // 4. الأسطر الفارغة الزائدة (Enter / فقرات فارغة) — 5 نقاط
    //    القاعدة (مطبقة على جميع الكليات والبروتوكولات):
    //    • سطر فارغ (Enter) بين فقرتين في منتصف الصفحة => مخالفة تنسيق وخصم.
    //    • أكثر من Enter متتالٍ في منتصف الصفحة => مخالفة تنسيق وخصم.
    //    • سطر فارغ في نهاية الصفحة (بعد آخر فقرة نصية عليها) => مقبول وطبيعي
    //      ولا يُخصم عليه أي درجات.
    //    • فقرات الجداول، وفقرات فواصل الصفحات/المقاطع، والصور مستثناة
    //      لأنها ليست Enter زائداً. وصفحات الغلاف والمشرفين مستبعدة كسابقها.
    // ------------------------------------------------------------------------
    (function checkExcessBlankLines() {
      const weight = 5;
      let earned = weight;
      const notes = [];

      function hasRealContent(p) {
        return p.words > 0 || p.hasImage;
      }
      // فقرة فارغة حقيقية: بلا نص ولا صورة، وليست داخل جدول،
      // وليست حاملة لفاصل صفحة أو فاصل مقطع.
      function isBlankEnter(p) {
        return (
          p.words === 0 &&
          !p.hasImage &&
          !p.inTable &&
          !p.hasPageBreak &&
          !p.isSectionBreak
        );
      }

      let midBlankCount = 0;
      let endBlankCount = 0;
      const midPageList = [];
      const midRuns = [];

      pageIndices.forEach(function (pageIdx) {
        if (frontMatterPages.has(pageIdx)) return; // الغلاف والمشرفون مستبعدان
        // نضم فقرات الجداول هنا لأن نص الجدول محتوى حقيقي يحدد ما قبله وما بعده،
        // لكن الفقرة الفارغة داخل خلية جدول لا تُحتسب Enter زائداً.
        const pageParas = paragraphs.filter(function (p) {
          return p.pageIdx === pageIdx;
        });
        if (!pageParas.length) return;

        let firstContent = -1;
        let lastContent = -1;
        for (let i = 0; i < pageParas.length; i += 1) {
          if (hasRealContent(pageParas[i])) {
            if (firstContent === -1) firstContent = i;
            lastContent = i;
          }
        }
        // لا وجود لفقرتين نصيتين على الصفحة => لا مجال لسطر "بين فقرتين"
        if (firstContent === -1 || firstContent === lastContent) return;

        function closeRun() {
          if (run > 0) {
            midRuns.push({ pageIdx: pageIdx, length: run });
            run = 0;
          }
        }

        let run = 0;
        let pageMidCount = 0;
        for (let i = firstContent + 1; i < lastContent; i += 1) {
          if (isBlankEnter(pageParas[i])) {
            run += 1;
            pageMidCount += 1;
          } else {
            closeRun();
          }
        }
        closeRun();

        // كل ما بعد آخر فقرة نصية على الصفحة = نهاية صفحة => مقبول
        for (let i = lastContent + 1; i < pageParas.length; i += 1) {
          if (isBlankEnter(pageParas[i])) endBlankCount += 1;
        }

        if (pageMidCount > 0) {
          midBlankCount += pageMidCount;
          midPageList.push(pageIdx + 1);
        }
      });

      const midPages = midPageList.filter(function (v, i) {
        return midPageList.indexOf(v) === i;
      });
      const longestRun = midRuns.reduce(function (a, b) {
        return Math.max(a, b.length);
      }, 0);
      const runSummary = longestRun >= 2 ? " • " + bi("أطول تكرار متتالٍ: " + longestRun + " Enter", "longest consecutive run: " + longestRun + " Enter") : "";

      if (midBlankCount === 0) {
        notes.push({
          type: "ok",
          text: bi(
            "لا توجد أسطر فارغة (Enter) زائدة بين فقرتين في منتصف الصفحات" +
              (endBlankCount > 0 ? "؛ والأسطر الفارغة في نهاية الصفحات (" + endBlankCount + ") مقبولة ولا تُخصم." : "؛ والأسطر الفارغة في نهاية الصفحة مقبولة ولا تُخصم."),
            "No excess blank paragraphs (Enter) between two paragraphs mid-page" +
              (endBlankCount > 0 ? "; the blank paragraphs at page ends (" + endBlankCount + ") are accepted with no penalty." : "; blank paragraphs at page ends are accepted with no penalty.")
          ),
        });
      } else {
        // خصم متدرج: المخالفة المؤكدة تُخصم دائماً، وتزداد حدّتها مع التكرار.
        earned = midBlankCount <= 2 && longestRun <= 2 ? 3 : 0;
        notes.push({
          type: "issue",
          text: bi(
            "تم رصد " + midBlankCount + " سطراً فارغاً (Enter) بين فقرتين في منتصف الصفحات " +
              "(الصفحات: " + midPages.join("، ") + ")" + runSummary +
              " — يُعد مخالفة تنسيق ويجب حذف الأسطر الفارغة الزائدة. الأسطر الفارغة في نهاية الصفحة وحدها مقبولة دون خصم.",
            midBlankCount + " blank paragraph(s) (Enter) were found between two paragraphs mid-page " +
              "(pages: " + midPages.join(", ") + ")" + runSummary +
              " — this is a formatting violation; remove the excess blank lines. Only blank paragraphs at page ends are accepted with no penalty."
          ),
        });
      }

      criteria.push({
        id: "blankLines",
        title: bi("الأسطر الفارغة الزائدة (Enter)", "Excess Blank Lines (Enter)"),
        weight: weight,
        earned: earned,
        status: earned === weight ? "pass" : earned > 0 ? "review" : "fail",
        detected: midBlankCount === 0
          ? bi("لا توجد أسطر فارغة بين الفقرات داخل الصفحات", "No blank paragraphs between paragraphs inside pages")
          : bi(
              "أسطر فارغة وسط الصفحة: " + midBlankCount + " (الصفحات: " + midPages.join("، ") + ")" + runSummary,
              "Mid-page blank paragraphs: " + midBlankCount + " (pages: " + midPages.join(", ") + ")" + runSummary
            ) +
            " • " + bi("نهاية الصفحة (مقبولة): " + endBlankCount, "End-of-page (accepted): " + endBlankCount),
        required: bi(
          "ممنوع وجود سطر فارغ (Enter) بين فقرتين في منتصف الصفحة أو أكثر من Enter متتالٍ في المنتصف؛ الأسطر الفارغة في نهاية الصفحة فقط مقبولة ولا تُخصم.",
          "No blank paragraph (Enter) between two paragraphs mid-page, and no consecutive Enter presses mid-page; only end-of-page blank paragraphs are accepted with no penalty."
        ),
        notes: notes,
      });
    })();

    // ------------------------------------------------------------------------
    // 5. المحاذاة وتقسيم الكلمات Hyphenation (12 نقطة)
    // ------------------------------------------------------------------------
    (function checkAlignmentAndHyphenation() {
      const weight = 12;
      let earned = 0;
      const notes = [];

      const justifiedCount = bodyParas.filter(function (p) {
        return p.align === "both" || p.align === "distribute" || p.align === "thaidistribute";
      }).length;
      const justifyPct = bodyParas.length ? Math.round((justifiedCount / bodyParas.length) * 100) : 0;

      if (justifyPct >= 85) {
        earned += 7;
      } else if (justifyPct >= 60) {
        earned += 4;
        notes.push({
          type: "warn",
          text: bi(
            "نسبة الفقرات المضبوطة كلياً (Justified) هي " + justifyPct + "% فقط؛ يُرجى تعميم Justified على كل فقرات النص.",
            "Only " + justifyPct + "% of body paragraphs are Justified; apply Justified alignment across all body prose."
          ),
        });
      } else {
        notes.push({
          type: "issue",
          text: bi(
            "محاذاة فقرات النص ليست Justified (نسبة الالتزام " + justifyPct + "% فقط).",
            "Body paragraphs are not Justified (only " + justifyPct + "% justified)."
          ),
        });
      }

      if (!parsed.autoHyphenation) {
        earned += 5;
      } else {
        notes.push({
          type: "issue",
          text: bi(
            "خاصية تقسيم الكلمات في نهاية السطور (Auto Hyphenation) مفعّلة في إعدادات المستند (settings.xml) ويجب إيقافها.",
            "Auto Hyphenation is enabled in settings.xml and must be turned OFF."
          ),
        });
      }

      if (notes.length === 0) {
        notes.push({ type: "ok", text: bi("محاذاة النص Justified بنسبة " + justifyPct + "%، وخاصية Hyphenation معطّلة تماماً.", "Body text is " + justifyPct + "% Justified and Auto Hyphenation is OFF.") });
      }

      criteria.push({
        id: "alignment",
        title: bi("المحاذاة وتقسيم الكلمات (Hyphenation)", "Alignment & Hyphenation"),
        weight: weight,
        earned: earned,
        status: earned === weight ? "pass" : earned >= 7 ? "review" : "fail",
        detected:
          "Justified: " + justifyPct + "% • Hyphenation: " +
          (parsed.autoHyphenation ? bi("مفعّلة (ON)", "Enabled (ON)") : bi("معطّلة (OFF)", "Disabled (OFF)")),
        required: bi("محاذاة فقرات النص Justified + تعطيل Hyphenation تماماً", "Justified body alignment + Hyphenation disabled (OFF)"),
        notes: notes,
      });
    })();

    // ------------------------------------------------------------------------
    // 6. ربط العناوين Keep with next — اختياري بالكامل (5 نقاط دون أي خصم)
    // ------------------------------------------------------------------------
    (function checkKeepNext() {
      const weight = 5;
      const linkedCount = allHeadings.filter(function (h) { return h.keepNext; }).length;

      criteria.push({
        id: "keepNext",
        title: bi("ربط العناوين (Keep with next) — اختياري", "Keep with next — Optional"),
        weight: weight,
        earned: weight,
        status: "pass",
        detected:
          allHeadings.length
            ? bi(
                linkedCount + " من " + allHeadings.length + " عنوان مفعّل عليه Keep with next — لا يؤثر على التقييم",
                linkedCount + " of " + allHeadings.length + " headings have Keep with next — no scoring impact"
              )
            : bi("لا توجد عناوين مكتشفة — البند اختياري", "No headings detected — criterion is optional"),
        required: bi(
          "غير مطلوب — يُقبل تفعيل Keep with next أو عدم تفعيله في جميع الحالات دون خصم",
          "Not required — Keep with next may be on or off in all cases with no deduction"
        ),
        notes: [{
          type: "ok",
          text: bi(
            "خاصية Keep with next لم تعد إلزامية ولا تُخصم درجات على عدم تفعيلها؛ البند مفتوح للتفعيل أو الترك دون أي تأثير على النتيجة.",
            "Keep with next is no longer mandatory; leaving it off carries no deduction or penalty on the score."
          ),
        }],
      });
    })();

    // ------------------------------------------------------------------------
    // 7. صفحة المشرفين (عربي وإنجليزي + ترتيب الدرجات تنازلياً) (10 نقاط)
    //    بند اختياري: غياب الصفحة كلياً أو غياب إحدى اللغتين لا يخصم درجات.
    //    الخصم الوحيد المسموح: وجود صفحة مشرفين فعلاً بترتيب درجات غير تنازلي.
    //    (تم استبعاد الغلاف / صفحة العنوان تماماً من التقييم)
    // ------------------------------------------------------------------------
    (function checkSupervisorsPages() {
      const weight = 10;
      const notes = [];

      const hasEnSup = enSupPageIdx >= 0;
      const hasArSup = arSupPageIdx >= 0;
      const hasAnySup = hasEnSup || hasArSup;

      const enSupText = hasEnSup && pageMap[enSupPageIdx] ? pageMap[enSupPageIdx].map(function (p) { return p.text; }).join("\n") : "";
      const arSupText = hasArSup && pageMap[arSupPageIdx] ? pageMap[arSupPageIdx].map(function (p) { return p.text; }).join("\n") : "";

      const enRanks = extractAcademicRanks(enSupText);
      const arRanks = extractAcademicRanks(arSupText);

      // نفحص الترتيب فقط في الصفحات الموجودة فعلاً وبدرجتين علميتين على الأقل،
      // حتى لا يُعامل غياب اللغة أو عدم كفاية البيانات كخطأ.
      const rankViolations = [];
      const rankConfirmed = [];
      if (hasEnSup && enRanks.ranks.length >= 2) {
        if (enRanks.ordered) rankConfirmed.push(bi("الإنجليزية", "English"));
        else rankViolations.push(bi("الإنجليزية", "English"));
      }
      if (hasArSup && arRanks.ranks.length >= 2) {
        if (arRanks.ordered) rankConfirmed.push(bi("العربية", "Arabic"));
        else rankViolations.push(bi("العربية", "Arabic"));
      }

      // الافتراضي هو الدرجة الكاملة لأن البند اختياري.
      let earned = weight;

      if (rankViolations.length > 0) {
        earned = 0;
        notes.push({
          type: "issue",
          text: bi(
            "ترتيب الدرجات العلمية في صفحة المشرفين (" + rankViolations.join("، ") + ") غير تنازلي — يجب أن يبدأ بالأستاذ ثم الأستاذ المساعد ثم المدرس.",
            "Supervisors academic ranks in the " + rankViolations.join(", ") + " page(s) are not in descending order (must be Professor → Assistant Professor → Lecturer)."
          ),
        });
      } else if (!hasAnySup) {
        notes.push({
          type: "ok",
          text: bi(
            "لم يتم تضمين صفحة المشرفين في الملف — غير مؤثر على التقييم.",
            "No supervisors page was included in the file — no impact on the assessment."
          ),
        });
      } else {
        if (rankConfirmed.length > 0) {
          notes.push({
            type: "ok",
            text: bi(
              "ترتيب الدرجات العلمية في صفحة المشرفين تنازلي بشكل سليم (أستاذ ← أستاذ مساعد ← مدرس).",
              "Supervisors academic ranks are in valid descending order (Professor → Assistant Professor → Lecturer)."
            ),
          });
        }
        if (!(hasEnSup && hasArSup)) {
          notes.push({
            type: "ok",
            text: bi(
              "صفحة المشرفين وردت بلغة واحدة فقط؛ وجود اللغة الثانية اختياري وغير مؤثر على التقييم.",
              "Only one supervisors page language was found; the second language is optional and does not affect the score."
            ),
          });
        }
        if (rankConfirmed.length === 0) {
          notes.push({
            type: "warn",
            text: bi(
              "تم رصد صفحة المشرفين لكن لم نتمكن من الجزم بترتيب الدرجات العلمية؛ لم يتم خصم أي درجات، ويمكن التحقق يدوياً.",
              "A supervisors page was detected but the rank order could not be confirmed; no points were deducted, and a quick manual check is recommended."
            ),
          });
        }
      }

      const seqPreview = (hasEnSup && enRanks.ranks.length ? enRanks.ranks : arRanks.ranks)
        .map(function (r) { return r.label; })
        .join(" ← ");

      criteria.push({
        id: "supervisors",
        title: bi("صفحة المشرفين (عربي وإنجليزي وترتيب الدرجات)", "Supervisors Pages (AR/EN & Rank Order)"),
        weight: weight,
        earned: earned,
        status: earned === weight ? "pass" : "fail",
        detected: !hasAnySup
          ? bi("غير مرصود", "Not detected")
          : bi("إنجليزي: ", "EN: ") + (hasEnSup ? "✓" : "—") +
            " • " + bi("عربي: ", "AR: ") + (hasArSup ? "✓" : "—") +
            (seqPreview ? " • " + seqPreview : ""),
        required: bi(
          "ترتيب الدرجات العلمية تنازلياً داخل صفحة المشرفين إن وُجدت (أستاذ ← أستاذ مساعد ← مدرس). وجود الصفحة أو إحدى اللغتين اختياري ولا يخصم درجات؛ الخصم فقط عند وجود الصفحة بترتيب غير تنازلي.",
          "Descending academic-rank order inside the supervisors page when present (Professor → Assistant Professor → Lecturer). The page, and either language, is optional and never deducts; deduction applies only when the page exists with non-descending order."
        ),
        notes: notes,
      });
    })();

    // ------------------------------------------------------------------------
    // 8. ترقيم الصفحات (أسفل المنتصف + استثناء الغلاف والمشرفين) (10 نقاط)
    // ------------------------------------------------------------------------
    (function checkPagination() {
      const weight = 10;
      let earned = 0;
      const notes = [];

      const hfValues = Object.keys(parsed.hfInfoByTarget).map(function (k) { return parsed.hfInfoByTarget[k]; });

      // لا نعتمد على مجرد وجود ملف footer*.xml داخل الحزمة؛ نأخذ فقط التذييلات/الترويسات
      // المرتبطة فعلياً بأحد أقسام المستند (وأي ملف يتيم لا يُحتسب كترقيم).
      const referencedFooterInfos = [];
      const referencedHeaderInfos = [];
      sections.forEach(function (sec) {
        sec.footerRefs.forEach(function (r) {
          if (r.info && referencedFooterInfos.indexOf(r.info) === -1) referencedFooterInfos.push(r.info);
        });
        sec.headerRefs.forEach(function (r) {
          if (r.info && referencedHeaderInfos.indexOf(r.info) === -1) referencedHeaderInfos.push(r.info);
        });
      });
      const footerPool = sections.length
        ? referencedFooterInfos
        : hfValues.filter(function (h) { return h.kind === "footer"; });
      const headerPool = sections.length
        ? referencedHeaderInfos
        : hfValues.filter(function (h) { return h.kind === "header"; });

      const footerWithPg = footerPool.filter(function (h) { return h.hasPgNum; });
      const headerWithPg = headerPool.filter(function (h) { return h.hasPgNum; });
      const bottomCenter = footerWithPg.some(function (h) { return h.isCentered; });

      if (footerWithPg.length > 0 && bottomCenter) {
        earned += 6;
      } else if (footerWithPg.length > 0) {
        earned += 3;
        notes.push({
          type: "issue",
          text: bi("ترقيم الصفحات موجود في التذييل لكنه غير مضبوط في المنتصف (Bottom Center).", "Page numbers exist in the footer but are not centered (Bottom Center)."),
        });
      } else if (headerWithPg.length > 0) {
        earned += 1;
        notes.push({
          type: "issue",
          text: bi("ترقيم الصفحات موضوع في الترويسة العلوية (Header) بدلاً من أسفل المنتصف (Bottom Center).", "Page numbers are placed in the Header instead of Bottom Center."),
        });
      } else {
        notes.push({
          type: "issue",
          text: bi("لم يتم رصد ترقيم صفحات تلقائي في تذييل المستند (footer*.xml).", "No automatic page numbering detected in document footers."),
        });
      }

      // فحص الظهور الفعلي للترقيم على الغلاف وصفحات المشرفين.
      // نربط كل صفحة بالمقطع الذي يحتويها بترتيب المستند الحقيقي (من البداية للنهاية)،
      // ثم نقرأ تذييل ذلك المقطع نفسه فقط — دون توريث من مقطع لاحق أو سابق.
      // وجود حقل PAGE في أي footer*.xml آخر لا يُنسب لهذه الصفحة أبداً.
      // والقاعدة: إن لم يظهر PAGE داخل تذييل مقطع الغلاف/المشرفين ذاته => مطابق دون خصم.
      const sectionStartPage = {};
      for (let pi = 0; pi < paragraphs.length; pi += 1) {
        const p = paragraphs[pi];
        if (sectionStartPage[p.sectionIdx] === undefined || p.pageIdx < sectionStartPage[p.sectionIdx]) {
          sectionStartPage[p.sectionIdx] = p.pageIdx;
        }
      }

      function refOf(secIdx, kind, type) {
        const refs = kind === "footer" ? sections[secIdx].footerRefs : sections[secIdx].headerRefs;
        for (let ri = 0; ri < refs.length; ri += 1) {
          if (refs[ri].type === type) return refs[ri];
        }
        return null;
      }

      // حالة تذييل المقطع نفسه فقط (بدون توريث من مقاطع أخرى):
      // visible = حقل ترقيم ظاهر داخل تذييل هذا المقطع تحديداً،
      // hidden = لا يوجد تذييل لهذا النوع أو لا يحتوي رقم صفحة ظاهر،
      // unknown = المرجع موجود لكن تعذّر قراءة ملفه.
      // القاعدة: لا ننسب إلى الغلاف/المشرفين تذييل مقطع آخر مهما كانت حالة Link to Previous.
      function hfState(secIdx, kind, type) {
        const ref = refOf(secIdx, kind, type);
        if (!ref) return "hidden"; // لا تذييل/ترويسة لهذا النوع في المقطع => لا رقم
        if (!ref.target || !ref.info) return "unknown";
        if (ref.info.hasPgNum) return "visible";
        return "hidden"; // تذييل مخصص بلا حقل ترقيم، أو رقم مخفي (vanish/أبيض)
      }

      function pageNumberState(pageIdx) {
        if (!sections.length) return "unknown";
        const pageSections = [];
        for (let pi = 0; pi < paragraphs.length; pi += 1) {
          if (paragraphs[pi].pageIdx !== pageIdx) continue;
          if (pageSections.indexOf(paragraphs[pi].sectionIdx) === -1) pageSections.push(paragraphs[pi].sectionIdx);
        }
        if (!pageSections.length) return "unknown";
        // فاصل قسم مستمر داخل الصفحة نفسها => مصدر التذييل غير محسوم
        if (pageSections.length > 1) return "unknown";

        const secIdx = Math.min(sections.length - 1, Math.max(0, pageSections[0]));
        const sec = sections[secIdx];
        const firstOfSection = (sectionStartPage[secIdx] === undefined ? 0 : sectionStartPage[secIdx]) === pageIdx;
        // مع Different First Page نفحص تذييل الصفحة الأولى للمقطع نفسه فقط.
        // إن لم يوجد أو لم يحتوِ PAGE فلا يُسجَّل أي خطأ.
        const useFirst = firstOfSection && sec.hasTitlePg;

        let type = "default";
        if (useFirst) {
          type = "first";
        } else if (parsed.evenAndOddHeaders && (pageIdx + 1) % 2 === 0) {
          type = "even";
        }

        // القاعدة المعتمدة: الخطأ يُسجَّل فقط عند وجود حقل ترقيم ظاهر داخل
        // تذييل المقطع الخاص بهذه الصفحة (footer فقط). الترويسة لها فحصها المستقل.
        return hfState(secIdx, "footer", type);
      }

      const coverList = [];
      coverPages.forEach(function (idx) {
        if (coverList.indexOf(idx) === -1) coverList.push(idx);
      });
      const supList = [];
      if (enSupPageIdx >= 0 && !strongCoverPages.has(enSupPageIdx)) supList.push(enSupPageIdx);
      if (arSupPageIdx >= 0 && !strongCoverPages.has(arSupPageIdx) && supList.indexOf(arSupPageIdx) === -1) supList.push(arSupPageIdx);

      // صفحة غلاف مبنية على استنتاج ضعيف: لا نحوّلها إلى مخالفة قاطعة
      function coverState(idx) {
        const s = pageNumberState(idx);
        if (!strongCoverPages.has(idx) && s === "visible") return "unknown";
        return s;
      }

      // صفحة مشرفين خارج المقدمة (احتمال إشارة عابرة داخل المتن) تُعامل كغير مؤكدة
      function supState(idx) {
        const s = pageNumberState(idx);
        if (idx > 5 && s === "visible") return "unknown";
        return s;
      }

      const coverStates = coverList.map(coverState);
      const supStates = supList.map(supState);
      const coverVisible = coverList.filter(function (idx, i) { return coverStates[i] === "visible"; });
      const coverUnknown = coverList.filter(function (idx, i) { return coverStates[i] === "unknown"; });
      const supVisible = supList.filter(function (idx, i) { return supStates[i] === "visible"; });
      const supUnknown = supList.filter(function (idx, i) { return supStates[i] === "unknown"; });

      const frontDetected = coverList.length > 0 || supList.length > 0;

      // نقاط استثناء الغلاف والمشرفين (4 نقاط): لا خصم عند عدم الجزم
      if (coverList.length === 0 || coverVisible.length === 0) earned += 2;
      if (supList.length === 0 || supVisible.length === 0) earned += 2;

      if (!frontDetected) {
        notes.push({
          type: "warn",
          text: bi(
            "لم يتم رصد صفحات غلاف أو مشرفين واضحة للتحقق من ظهور الترقيم عليها؛ لم يتم خصم أي درجات، ويُفضّل مراجعة الصفحتين يدوياً.",
            "No clear cover or supervisors pages were detected to verify numbering visibility; no points were deducted, and a quick manual check of both pages is recommended."
          ),
        });
      } else {
        if (coverVisible.length) {
          notes.push({
            type: "issue",
            text: bi(
              "يظهر ترقيم صفحات فعلي داخل تذييل مقطع الغلاف (ص " + coverVisible.map(function (idx) { return idx + 1; }).join("، ") + ")؛ يُرجى إخفاؤه من صفحة الغلاف.",
              "Visible page numbering exists in the cover section's own footer (p. " + coverVisible.map(function (idx) { return idx + 1; }).join(", ") + "); please hide it on the cover page."
            ),
          });
        }
        if (supVisible.length) {
          notes.push({
            type: "issue",
            text: bi(
              "يظهر ترقيم صفحات فعلي داخل تذييل مقطع المشرفين (ص " + supVisible.map(function (idx) { return idx + 1; }).join("، ") + ")؛ يُرجى إخفاؤه من صفحات المشرفين.",
              "Visible page numbering exists in the supervisors section's own footer (p. " + supVisible.map(function (idx) { return idx + 1; }).join(", ") + "); please hide it on the supervisors pages."
            ),
          });
        }
        if (coverUnknown.length || supUnknown.length) {
          const where = []
            .concat(coverUnknown.length ? [bi("الغلاف", "cover")] : [])
            .concat(supUnknown.length ? [bi("المشرفين", "supervisors")] : [])
            .join(bi(" و", " and "));
          notes.push({
            type: "warn",
            text: bi(
              "لم نتمكن من الجزم بظهور ترقيم على " + where + " (قد يكون مخفياً عبر Different First Page أو فصل المقاطع أو تذييل أول فارغ). لم يتم خصم أي درجات؛ راجع الصفحة يدوياً.",
              "Could not confirm whether a page number appears on the " + where + " (it may be hidden via Different First Page, a section break, or an empty first-page footer). No points were deducted; please verify manually."
            ),
          });
        }
        if (!coverVisible.length && !supVisible.length && !coverUnknown.length && !supUnknown.length) {
          notes.push({
            type: "ok",
            text: bi(
              "لا يظهر أي ترقيم أسفل صفحة الغلاف أو صفحات المشرفين، بغض النظر عن حالة Link to Previous.",
              "No page number appears at the bottom of the cover or supervisors pages, regardless of Link to Previous."
            ),
          });
        }
      }

      const coverLabel = !coverList.length
        ? bi("غير مرصود", "Not detected")
        : coverVisible.length
          ? bi("يظهر ترقيم ✗", "Numbered ✗")
          : coverUnknown.length
            ? bi("غير مؤكد — بلا خصم", "Unconfirmed — no deduction")
            : bi("بدون ترقيم ✓", "Clean ✓");
      const supLabel = !supList.length
        ? bi("غير مرصود", "Not detected")
        : supVisible.length
          ? bi("يظهر ترقيم ✗", "Numbered ✗")
          : supUnknown.length
            ? bi("غير مؤكد — بلا خصم", "Unconfirmed — no deduction")
            : bi("بدون ترقيم ✓", "Clean ✓");

      criteria.push({
        id: "pagination",
        title: bi("ترقيم الصفحات واستثناء الغلاف والمشرفين", "Page Numbering & Front-Matter Exclusion"),
        weight: weight,
        earned: earned,
        status: earned === weight ? "pass" : earned >= 6 ? "review" : "fail",
        detected:
          (footerWithPg.length > 0
            ? (bottomCenter ? bi("أسفل المنتصف ✓", "Bottom Center ✓") : bi("أسفل الصفحة (غير متوسط)", "Footer (not centered)"))
            : headerWithPg.length > 0
              ? bi("في الترويسة العلوية", "In Header")
              : bi("غير مرصود", "Not detected")) +
          " • " + bi("الغلاف: ", "Cover: ") + coverLabel +
          " • " + bi("المشرفون: ", "Supervisors: ") + supLabel,
        required: bi(
          "ألا يحتوي تذييل مقطع الغلاف/المشرفين نفسه على رقم صفحة ظاهر (مع Different First Page يُفحص تذييل الصفحة الأولى للمقطع) + ترقيم أسفل منتصف باقي الصفحات؛ عند عدم الجزم تُعرض ملاحظة محايدة دون خصم",
          "The cover/supervisors section's own footer must not contain a visible page number (with Different First Page, the section's first-page footer is checked) + Bottom Center numbering elsewhere; when uncertain, a neutral note is shown with no deduction"
        ),
        notes: notes,
      });
    })();

    // ------------------------------------------------------------------------
    // 9. المراجع في نهاية البروتوكول
    //    - طب الأسنان: الترقيم المتسلسل (Vancouver) + تباعد مطابق لباقي الملف (دون اشتراط Hanging indent)
    //    - الطب البشري والتمريض: المسافة المعلّقة (Hanging indent) + تباعد قياسي
    // ------------------------------------------------------------------------
    (function checkReferences() {
      const weight = 10;
      let earned = 0;
      const notes = [];
      const reqText = faculty.requireHangingIndent
        ? bi("مسافة معلّقة (Hanging indent) + تباعد فقرات قياسي", "Hanging indent + standard paragraph spacing")
        : bi(
            "مراجع مرقّمة بأرقام متسلسلة (مثل 1., 2. أو [1] بنظام Vancouver) مع تباعد مطابق لباقي الملف (دون اشتراط مسافة معلّقة)",
            "Sequentially numbered references (e.g., 1., 2. or [1] in Vancouver style) with spacing matching the document (no hanging indent required)"
          );

      if (refHeaderIdx < 0) {
        criteria.push({
          id: "references",
          title: bi("المراجع في نهاية البروتوكول", "References Formatting"),
          weight: weight,
          earned: 0,
          status: "fail",
          detected: bi("لم يُعثر على قسم المراجع (References)", "References section not found"),
          required: reqText,
          notes: [
            {
              type: "issue",
              text: faculty.requireHangingIndent
                ? bi("أضف قسم References في نهاية البروتوكول بفقرات ذات مسافة معلّقة.", "Add a References section at the end of the protocol with hanging indents.")
                : bi("أضف قسم References في نهاية البروتوكول بمراجع مرقّمة متسلسلة وفق نظام Vancouver.", "Add a References section at the end of the protocol with sequentially numbered Vancouver references."),
            },
          ],
        });
        return;
      }

      // جمع فقرات المراجع (التوقف عند صفحة الغلاف/المشرفين العربية إن كانت في آخر الملف)
      const refParas = [];
      for (let i = refHeaderIdx + 1; i < paragraphs.length; i += 1) {
        const p = paragraphs[i];
        if (!p.text) continue;
        if (frontMatterPages.has(p.pageIdx) || /جامعة\s+المنصورة|تحت\s+إشراف|الملخص\s+العربي/i.test(p.text)) {
          break;
        }
        if (p.words >= 4) refParas.push(p);
      }

      if (refParas.length === 0) {
        criteria.push({
          id: "references",
          title: bi("المراجع في نهاية البروتوكول", "References Formatting"),
          weight: weight,
          earned: 2,
          status: "review",
          detected: bi("وُجد عنوان References بدون فقرات مراجع واضحة تحته", "References heading found without clear reference entries"),
          required: reqText,
          notes: [{ type: "warn", text: bi("تأكد من إدراج قائمة المراجع أسفل عنوان References.", "Ensure reference entries are placed under the References heading.") }],
        });
        return;
      }

      const refLine = parseFloat(topKey(countProp(refParas, "lineSpacing"))) || null;

      // مسار كلية طب الأسنان: الترقيم المتسلسل (Vancouver) هو الأساس + تباعد مطابق لباقي الملف (بلا اشتراط Hanging indent)
      if (!faculty.requireHangingIndent && faculty.requireVancouver) {
        const manualNums = [];
        let numberedCount = 0;
        let autoNumberedCount = 0;

        for (let i = 0; i < refParas.length; i += 1) {
          const p = refParas[i];
          const numMatch = p.text.match(/^\s*(?:\[(\d+)\]|\((\d+)\)|(\d+)\s*[.\-\)])/);
          if (numMatch) {
            numberedCount += 1;
            const nVal = parseInt(numMatch[1] || numMatch[2] || numMatch[3], 10);
            if (!isNaN(nVal)) manualNums.push(nVal);
          } else if (p.hasNumPr) {
            numberedCount += 1;
            autoNumberedCount += 1;
          }
        }

        const numberedPct = Math.round((numberedCount / refParas.length) * 100);
        let isSequential = true;
        if (manualNums.length >= 2) {
          for (let i = 1; i < manualNums.length; i += 1) {
            if (manualNums[i] !== manualNums[i - 1] + 1) {
              isSequential = false;
              break;
            }
          }
          if (manualNums[0] !== 1) isSequential = false;
        }

        // تقييم الترقيم المتسلسل / Vancouver (7 نقاط من 10)
        if (numberedPct >= 80 && isSequential) {
          earned += 7;
        } else if (numberedPct >= 80 && !isSequential) {
          earned += 5;
          notes.push({
            type: "warn",
            text: bi(
              "المراجع مرقّمة (" + numberedPct + "%) لكن التسلسل الرقمي يحتوي على فجوة أو لا يبدأ بالرقم 1 — راجع تسلسل الأرقام (1., 2., 3...).",
              "References are numbered (" + numberedPct + "%), but the sequence has a gap or does not start at 1 — verify sequential numbering (1., 2., 3...)."
            ),
          });
        } else if (numberedPct >= 50) {
          earned += 4;
          notes.push({
            type: "issue",
            text: bi(
              "الترقيم المتسلسل (Vancouver) موجود في " + numberedPct + "% فقط من المراجع؛ يجب ترقيم جميع المراجع بأرقام متسلسلة (مثل 1., 2. أو [1]).",
              "Sequential numbering (Vancouver) covers only " + numberedPct + "% of references; all entries must be sequentially numbered (e.g., 1., 2. or [1])."
            ),
          });
        } else {
          notes.push({
            type: "issue",
            text: bi(
              "المراجع في نهاية البروتوكول غير مرقّمة بشكل متسلسل (نسبة الترقيم " + numberedPct + "% فقط) — تشترط كلية طب الأسنان ترقيم المراجع بنظام Vancouver (مثل 1., 2. أو [1]).",
              "References are not sequentially numbered (" + numberedPct + "% numbered) — Faculty of Dentistry requires numbered Vancouver references (e.g., 1., 2. or [1])."
            ),
          });
        }

        // تقييم مطابقة مسافات وتباعد فقرات المراجع لباقي الملف (3 نقاط من 10) — بدون أي خصم على Hanging indent
        const bodyDomLine = parseFloat(topKey(countProp(bodyParas, "lineSpacing"))) || (faculty.doubleLineSpacing ? 2.0 : 1.5);
        const bodyDomBefore = parseFloat(topKey(countProp(bodyParas, "beforePt")));
        const bodyDomAfter = parseFloat(topKey(countProp(bodyParas, "afterPt")));
        const refDomBefore = parseFloat(topKey(countProp(refParas, "beforePt")));
        const refDomAfter = parseFloat(topKey(countProp(refParas, "afterPt")));

        const referenceLineAllowed = faculty.doubleLineSpacing
          ? (refLine >= faculty.lineSpacingMin - 0.03 && refLine <= 2.15)
          : Math.abs(refLine - 1.5) <= 0.15;
        const lineMatchesBody =
          !refLine ||
          Math.abs(refLine - bodyDomLine) <= 0.15 ||
          referenceLineAllowed;
        const paraSpacingMatches =
          (isNaN(refDomBefore) || isNaN(bodyDomBefore) || Math.abs(refDomBefore - bodyDomBefore) <= 2) &&
          (isNaN(refDomAfter) || isNaN(bodyDomAfter) || Math.abs(refDomAfter - bodyDomAfter) <= 3);

        if (lineMatchesBody && paraSpacingMatches) {
          earned += 3;
        } else if (lineMatchesBody) {
          earned += 2;
          notes.push({
            type: "warn",
            text: bi(
              "تباعد أسطر المراجع مطابق، لكن تباعد ما قبل/بعد الفقرة يختلف قليلاً عن باقي الملف (المستحب مطابقته لباقي المستند).",
              "Reference line spacing matches, but paragraph Before/After spacing differs slightly from the rest of the document."
            ),
          });
        } else {
          earned += 1;
          notes.push({
            type: "warn",
            text: bi(
              "تباعد الأسطر في المراجع (" + refLine + "×) يختلف عن تباعد باقي الملف (" + bodyDomLine + "×).",
              "Reference line spacing (" + refLine + "×) differs from the rest of the document (" + bodyDomLine + "×)."
            ),
          });
        }

        if (notes.length === 0) {
          notes.push({
            type: "ok",
            text: bi(
              "قائمة المراجع (" + refParas.length + " مرجعاً) مرقّمة بشكل متسلسل وفق نظام Vancouver، ومسافات وتباعد فقراتها مطابقة لباقي الملف (ولا يُشترط وجود مسافة معلّقة).",
              refParas.length + " references are sequentially numbered (Vancouver) with spacing matching the rest of the document (no hanging indent required)."
            ),
          });
        }

        criteria.push({
          id: "references",
          title: bi("المراجع في نهاية البروتوكول", "References Formatting"),
          weight: weight,
          earned: Math.min(weight, earned),
          status: earned >= 9 ? "pass" : earned >= 6 ? "review" : "fail",
          detected:
            refParas.length + bi(" مرجع • الترقيم المتسلسل (Vancouver): ", " refs • Numbered (Vancouver): ") +
            numberedPct + "%" +
            (autoNumberedCount > 0 ? bi(" (ترقيم تلقائي)", " (auto-numbered)") : isSequential && numberedPct >= 80 ? " ✓" : "") +
            (refLine ? " • " + bi("التباعد: ", "Spacing: ") + refLine + "×" : ""),
          required: reqText,
          notes: notes,
        });
        return;
      }

      // مسار كلية الطب البشري وكلية التمريض: المسافة المعلّقة (Hanging indent) + التباعد القياسي
      const hangingCount = refParas.filter(function (p) { return p.hangingCm > 0.05; }).length;
      const hangingPct = Math.round((hangingCount / refParas.length) * 100);
      const spacingOk = !refLine || (refLine >= 1.0 && refLine <= 2.1);

      if (hangingPct >= 75) {
        earned += 6;
      } else if (hangingPct >= 40) {
        earned += 2;
        notes.push({
          type: "issue",
          text: bi("المسافة المعلّقة (Hanging indent) مطبّقة على " + hangingPct + "% فقط من المراجع.", "Hanging indent is applied to only " + hangingPct + "% of references."),
        });
      } else {
        notes.push({
          type: "issue",
          text: bi("فقرات قائمة المراجع لا تحتوي على مسافة معلّقة (Hanging indent) — النسبة المكتشفة " + hangingPct + "%.", "Reference entries lack Hanging indent (detected " + hangingPct + "%)."),
        });
      }

      if (spacingOk) {
        earned += 4;
      } else {
        earned += 1;
        notes.push({ type: "warn", text: bi("تباعد الأسطر داخل قائمة المراجع غير قياسي (" + refLine + "×).", "Reference line spacing (" + refLine + "×) is non-standard.") });
      }

      if (notes.length === 0) {
        notes.push({
          type: "ok",
          text: bi("قائمة المراجع (" + refParas.length + " مرجعاً) مضبوطة بمسافة معلّقة (Hanging indent) وتباعد قياسي.", refParas.length + " references formatted with hanging indent and standard spacing."),
        });
      }

      criteria.push({
        id: "references",
        title: bi("المراجع في نهاية البروتوكول", "References Formatting"),
        weight: weight,
        earned: Math.min(weight, earned),
        status: earned >= weight - 1 ? "pass" : earned >= 5 ? "review" : "fail",
        detected:
          refParas.length + bi(" مرجع • Hanging: ", " refs • Hanging: ") + hangingPct + "%" +
          (refLine ? " • " + bi("تباعد: ", "Spacing: ") + refLine + "×" : ""),
        required: reqText,
        notes: notes,
      });
    })();

    return finalizeReport(criteria, parsed, faculty);
  }

  /* ==========================================================================
     محرك التقييم المساعد لملفات PDF (8 معايير موزونة = 100 نقطة — الغلاف مستبعد)
     ========================================================================== */
  function evaluatePdf(parsed, faculty) {
    const criteria = [];
    const pages = parsed.pages;

    // تحديد صفحات الغلاف (لاستبعادها من فحص المتن والعناوين المعلقة، وفحص استثنائها من الترقيم فقط) وصفحات المشرفين
    // نقتصر على مقدمة المستند (أول 6 صفحات) والصفحات القصيرة، حتى لا تُنسب
    // إشارة عابرة مثل «كلية الطب» في صفحة متن إلى صفحة الغلاف.
    let enCoverPage = null;
    let arCoverPage = null;
    let enSupPage = null;
    let arSupPage = null;
    for (let i = 0; i < Math.min(pages.length, 6); i += 1) {
      const txt = pages[i].text;
      const wordCount = txt.trim() ? (txt.match(/\S+/g) || []).length : 0;
      const isShortFrontPage = wordCount > 0 && wordCount <= 220;
      const isEnSup = isShortFrontPage &&
        /under\s+(?:the\s+)?supervision|supervisors?\b|supervised\s+by/i.test(txt) && /(prof|lecturer)/i.test(txt);
      const isArSup = isShortFrontPage &&
        /(تحت\s+إشراف|المشرفون|لجنة\s+الإشراف)/i.test(txt) && /(أستاذ|مدرس|أ\.?\s*د)/i.test(txt);
      if (isShortFrontPage && !enCoverPage && /mansoura\s+university|faculty\s+of/i.test(txt) && !isEnSup) enCoverPage = pages[i];
      if (isShortFrontPage && !arCoverPage && /جامعة\s+المنصورة|كلية\s+(طب|الطب|التمريض)/i.test(txt) && !isArSup) arCoverPage = pages[i];
      if (!enSupPage && isEnSup) enSupPage = pages[i];
      if (!arSupPage && isArSup) arSupPage = pages[i];
    }
    const frontPageNums = new Set(
      [enCoverPage, arCoverPage, enSupPage, arSupPage].filter(Boolean).map(function (p) { return p.pageNum; })
    );

    // 1. مقاس الصفحات (A4) والهوامش (15 نقطة)
    const a4Count = pages.filter(function (p) {
      return Math.abs(p.wMm - 210) <= 4 && Math.abs(p.hMm - 297) <= 5;
    }).length;
    const allA4 = pages.length > 0 && a4Count === pages.length;
    criteria.push({
      id: "margins",
      title: bi("مقاس الصفحة والهوامش", "Page Size & Margins"),
      weight: 15,
      earned: allA4 ? 10 : 4,
      status: allA4 ? "review" : "fail",
      detected:
        (pages[0] ? pages[0].wMm + "×" + pages[0].hMm + " mm (" + a4Count + "/" + pages.length + " A4)" : "—") +
        " • " + bi("الهوامش الدقيقة تتطلب .docx", "Exact margins require .docx"),
      required: "A4 (210×297 mm) • Top/Bottom: 2.54 cm, Left/Right: 3.17 cm, Gutter: 0 cm",
      notes: [
        allA4
          ? { type: "warn", text: bi("مقاس الصفحات A4 مطابق، ولكن للتحقق الدقيق من الهوامش (2.54 / 3.17 سم) وGutter يُرجى رفع ملف .docx.", "A4 page size verified; upload .docx to verify exact 2.54/3.17 cm margins & 0 cm gutter.") }
          : { type: "issue", text: bi("بعض أو كل صفحات PDF ليست بمقاس A4 القياسي.", "One or more PDF pages are not standard A4 size.") },
      ],
    });

    // 2. الخطوط والأحجام (18 نقطة — تنويه لرفع .docx)
    criteria.push({
      id: "fonts",
      title: bi("الخطوط وأحجام الخطوط", "Fonts & Font Sizes"),
      weight: 18,
      earned: 9,
      status: "review",
      detected: bi("فحص PDF المساعد — أسماء الخطوط وأحجام الأنماط الدقيقة تتطلب .docx", "PDF Helper Mode — exact font family & style sizes require .docx"),
      required:
        faculty.id === "dentistry"
          ? bi("المتن 14pt • العناوين الفرعية 15 أو 16pt • الرئيسية 18pt", "Body 14pt • Subheadings 15 or 16pt • Main 18pt")
          : faculty.id === "medicine"
            ? bi("Times New Roman لكل المتن • المحتوى 14pt • رئيسي 16 أو 18pt", "Times New Roman throughout content • Body 14pt • Main 16 or 18pt")
            : bi("المتن 12pt • العناوين الرئيسية 14 أو 16pt", "Body 12pt • Main 14 or 16pt"),
      notes: [{ type: "warn", text: bi("ارفع ملف Word (.docx) لفحص تناسق الخطوط وأحجام المتن والعناوين بدقة من XML (مع استبعاد الغلاف).", "Upload the .docx file to audit exact font families and heading sizes (cover pages excluded).") }],
    });

    // 3. تباعد الأسطر والفقرات (15 نقطة — تحتاج .docx)
    criteria.push({
      id: "spacing",
      title: bi("تباعد الأسطر والفقرات وبادئة الفقرة", "Line Spacing, Paragraph Spacing & Indent"),
      weight: 15,
      earned: 8,
      status: "review",
      detected: bi("فحص PDF المساعد — قيم Before/After وبادئة 1.27 سم تتطلب .docx", "PDF Helper Mode — Before/After & 1.27 cm indent require .docx"),
      required:
        faculty.id === "dentistry"
          ? bi("تباعد Double (2.0) مع قبول 1.7–1.9 • بادئة 1.27 سم • Before 6pt • After 12pt", "Double (2.0); 1.7–1.9 accepted • 1.27 cm indent • Before 6pt • After 12pt")
          : faculty.id === "medicine"
            ? bi("تباعد 1.5× • بادئة 1.27 سم", "1.5× spacing • 1.27 cm indent")
            : bi("تباعد Double (2.0) مع قبول 1.7–1.9 • بادئة 1.27 سم", "Double (2.0); 1.7–1.9 accepted • 1.27 cm indent"),
      notes: [{ type: "warn", text: bi("ارفع ملف Word (.docx) لقياس قيم التباعد وبادئة الفقرة الأولى من بنية المستند.", "Upload .docx to inspect exact line/paragraph spacing and first-line indent.") }],
    });

    // 4. المحاذاة وHyphenation (12 نقطة — تحتاج .docx)
    criteria.push({
      id: "alignment",
      title: bi("المحاذاة وتقسيم الكلمات (Hyphenation)", "Alignment & Hyphenation"),
      weight: 12,
      earned: 6,
      status: "review",
      detected: bi("فحص PDF المساعد — إعداد Hyphenation في settings.xml يتطلب .docx", "PDF Helper Mode — Hyphenation setting requires .docx"),
      required: bi("محاذاة Justified + إيقاف Hyphenation", "Justified alignment + Hyphenation OFF"),
      notes: [{ type: "warn", text: bi("ارفع ملف Word (.docx) للتحقق من إعداد autoHyphenation ومحاذاة كل فقرة.", "Upload .docx to verify autoHyphenation and paragraph justification.") }],
    });

    // 5. اكتشاف العناوين المعلقة في آخر أي صفحة PDF (10 نقاط — مع استبعاد صفحات الغلاف والمشرفين)
    const orphanHits = [];
    for (let i = 0; i < pages.length; i += 1) {
      const pg = pages[i];
      if (frontPageNums.has(pg.pageNum)) continue;
      const bodyLines = pg.lines.filter(function (l) {
        return l.yRatioFromBottom > 0.12 && l.text.length > 0;
      });
      if (bodyLines.length < 4) continue;
      const lastLine = bodyLines[bodyLines.length - 1];
      const medianSize = bodyLines.map(function (l) { return l.size; }).sort(function (a, b) { return a - b; })[Math.floor(bodyLines.length / 2)] || 12;
      const words = (lastLine.text.match(/\S+/g) || []).length;
      if (
        words >= 1 &&
        words <= 9 &&
        !isCoverMetadataLine(lastLine.text) &&
        !/[.،,;]$/.test(lastLine.text) &&
        (lastLine.size >= medianSize + 1.0 || /^(\d+[\.\)]\s*)?[A-Z][A-Za-z\s\-:]{3,55}$/.test(lastLine.text))
      ) {
        orphanHits.push(bi("ص" + pg.pageNum + ": «" + lastLine.text.slice(0, 38) + "»", "P." + pg.pageNum + ': "' + lastLine.text.slice(0, 38) + '"'));
      }
    }
    criteria.push({
      id: "keepNext",
      title: bi("العناوين في نهاية الصفحة (Keep with next اختياري)", "Page-Bottom Headings (Keep with next optional)"),
      weight: 10,
      earned: 10,
      status: "pass",
      detected:
        orphanHits.length === 0
          ? bi("لم يُرصد عنوان قصير معلّق في آخر أي صفحة", "No short orphan heading detected at bottom of pages")
          : bi("رُصد " + orphanHits.length + " عنوان محتمل في آخر الصفحة — لا يؤثر على التقييم", orphanHits.length + " potential orphan heading(s) at page bottom — no scoring impact"),
      required: bi("غير مطلوب — يُقبل وجود Keep with next أو عدمه في جميع الحالات دون خصم", "Not required — Keep with next may be on or off in all cases with no deduction"),
      notes:
        orphanHits.length === 0
          ? [{ type: "ok", text: bi("توزيع نهاية الصفحات سليم بدون عناوين معلّقة ظاهرة.", "Page endings look clean with no obvious orphan headings.") }]
          : [{ type: "warn", text: bi("صفحات تنتهي بسطر قصير يشبه عنواناً منفصلاً عن فقرته (ملاحظة إرشادية دون خصم): " + orphanHits.slice(0, 4).join(" • "), "Pages end with a short detached heading-like line (informational only, no deduction): " + orphanHits.slice(0, 4).join(" • ")) }],
    });

    // 6. صفحتا المشرفين وترتيب الدرجات (10 نقاط — بند اختياري، الغلاف مستبعد تماماً من التقييم)
    //    لا خصم عند غياب الصفحة كلياً أو غياب إحدى اللغتين؛ الخصم فقط عند ترتيب غير تنازلي.
    const supNotes = [];
    const hasEnSup = !!enSupPage;
    const hasArSup = !!arSupPage;
    const hasAnySup = hasEnSup || hasArSup;
    const rEn = extractAcademicRanks(enSupPage ? enSupPage.text : "");
    const rAr = extractAcademicRanks(arSupPage ? arSupPage.text : "");
    const supViolations = [];
    const supConfirmed = [];
    if (hasEnSup && rEn.ranks.length >= 2) {
      if (rEn.ordered) supConfirmed.push(bi("الإنجليزية", "English"));
      else supViolations.push(bi("الإنجليزية", "English"));
    }
    if (hasArSup && rAr.ranks.length >= 2) {
      if (rAr.ordered) supConfirmed.push(bi("العربية", "Arabic"));
      else supViolations.push(bi("العربية", "Arabic"));
    }
    let supEarned = 10;
    if (supViolations.length > 0) {
      supEarned = 0;
      supNotes.push({ type: "issue", text: bi(
        "ترتيب الدرجات العلمية في صفحة المشرفين (" + supViolations.join("، ") + ") غير تنازلي — يجب أن يبدأ بالأستاذ ثم الأستاذ المساعد ثم المدرس.",
        "Supervisors academic ranks in the " + supViolations.join(", ") + " page(s) are not in descending order (must be Professor → Assistant Professor → Lecturer)."
      ) });
    } else if (!hasAnySup) {
      supNotes.push({ type: "ok", text: bi("لم يتم تضمين صفحة المشرفين في الملف — غير مؤثر على التقييم.", "No supervisors page was included in the file — no impact on the assessment.") });
    } else {
      if (supConfirmed.length > 0) {
        supNotes.push({ type: "ok", text: bi("ترتيب الدرجات العلمية في صفحة المشرفين تنازلي بشكل سليم (أستاذ ← أستاذ مساعد ← مدرس).", "Supervisors academic ranks are in valid descending order (Professor → Assistant Professor → Lecturer).") });
      }
      if (!(hasEnSup && hasArSup)) {
        supNotes.push({ type: "ok", text: bi("صفحة المشرفين وردت بلغة واحدة فقط؛ وجود اللغة الثانية اختياري وغير مؤثر على التقييم.", "Only one supervisors page language was found; the second language is optional and does not affect the score.") });
      }
      if (supConfirmed.length === 0) {
        supNotes.push({ type: "warn", text: bi("تم رصد صفحة المشرفين لكن لم نتمكن من الجزم بترتيب الدرجات العلمية؛ لم يتم خصم أي درجات، ويمكن التحقق يدوياً.", "A supervisors page was detected but the rank order could not be confirmed; no points were deducted, and a quick manual check is recommended.") });
      }
    }
    criteria.push({
      id: "supervisors",
      title: bi("صفحة المشرفين (عربي وإنجليزي وترتيب الدرجات)", "Supervisors Pages (AR/EN & Rank Order)"),
      weight: 10,
      earned: supEarned,
      status: supEarned === 10 ? "pass" : "fail",
      detected: !hasAnySup
        ? bi("غير مرصود", "Not detected")
        : bi("إنجليزي: ", "EN: ") + (hasEnSup ? "✓" : "—") + " • " + bi("عربي: ", "AR: ") + (hasArSup ? "✓" : "—"),
      required: bi(
        "ترتيب الدرجات العلمية تنازلياً داخل صفحة المشرفين إن وُجدت (أستاذ ← أستاذ مساعد ← مدرس). وجود الصفحة أو إحدى اللغتين اختياري ولا يخصم درجات؛ الخصم فقط عند وجود الصفحة بترتيب غير تنازلي.",
        "Descending academic-rank order inside the supervisors page when present (Professor → Assistant Professor → Lecturer). The page, and either language, is optional and never deducts; deduction applies only when the page exists with non-descending order."
      ),
      notes: supNotes,
    });

    // 7. ترقيم الصفحات (أسفل المنتصف + استثناء الغلاف والمشرفين) (10 نقاط)
    const numberedPages = pages.filter(function (p) { return p.bottomCenterPageNum !== null; });
    const frontHasNumber = pages.some(function (p) {
      return frontPageNums.has(p.pageNum) && p.bottomCenterPageNum !== null;
    });
    let pgEarned = 0;
    const pgNotes = [];
    if (numberedPages.length >= Math.max(1, pages.length - 4)) {
      pgEarned += 6;
      if (!frontHasNumber) {
        pgEarned += 4;
        pgNotes.push({ type: "ok", text: bi("رُصد الترقيم أسفل المنتصف مع استثناء صفحات الغلاف والمشرفين.", "Bottom-center page numbers detected with cover and supervisors pages excluded.") });
      } else {
        pgNotes.push({ type: "issue", text: bi("يظهر رقم صفحة على صفحة الغلاف/العنوان أو المشرفين ويجب استثناؤهما من الترقيم.", "Page number appears on Cover/Title or Supervisors page; they must be excluded.") });
      }
    } else {
      pgNotes.push({ type: "issue", text: bi("لم يُرصد ترقيم منتظم في أسفل منتصف صفحات PDF.", "Consistent bottom-center page numbers were not detected.") });
    }
    criteria.push({
      id: "pagination",
      title: bi("ترقيم الصفحات واستثناء الغلاف والمشرفين", "Page Numbering & Front-Matter Exclusion"),
      weight: 10,
      earned: pgEarned,
      status: pgEarned === 10 ? "pass" : pgEarned >= 6 ? "review" : "fail",
      detected: numberedPages.length + " / " + pages.length + bi(" صفحة مرقّمة أسفل المنتصف", " pages numbered bottom-center"),
      required: bi("ترقيم أسفل المنتصف مع استثناء الغلاف/صفحة العنوان وصفحة المشرفين", "Bottom Center numbering excluding Cover/Title & Supervisors pages"),
      notes: pgNotes,
    });

    // 9. المراجع (في PDF: فحص الترقيم المتسلسل لطب الأسنان بدون اشتراط Hanging، وتنبيه Hanging للطب والتمريض)
    const fullTextPdf = pages.map(function (p) { return p.text; }).join("\n");
    const refMatchPdf = fullTextPdf.match(/(?:^|\n)\s*(references|bibliography|المراجع|قائمة\s+المراجع)\s*(?:\n|$)([\s\S]*)/i);
    const hasRefs = Boolean(refMatchPdf);

    if (!faculty.requireHangingIndent && faculty.requireVancouver) {
      const refBodyPdf = refMatchPdf ? refMatchPdf[2] : "";
      const numberedLinesPdf = (refBodyPdf.match(/(?:^|\n)\s*(?:\[\d+\]|\(\d+\)|\d+\s*[.\-\)])\s+\S+/g) || []).length;
      const pdfRefPass = hasRefs && numberedLinesPdf >= 2;
      criteria.push({
        id: "references",
        title: bi("المراجع في نهاية البروتوكول", "References Formatting"),
        weight: 10,
        earned: pdfRefPass ? 10 : hasRefs ? 5 : 0,
        status: pdfRefPass ? "pass" : hasRefs ? "review" : "fail",
        detected: !hasRefs
          ? bi("لم يُرصد قسم References", "References section not found")
          : pdfRefPass
            ? bi("وُجد قسم المراجع بترقيم متسلسل (" + numberedLinesPdf + " مرجع مرقّم)", "References section found with sequential numbering (" + numberedLinesPdf + " numbered entries)")
            : bi("وُجد قسم المراجع لكن الترقيم المتسلسل غير واضح", "References section found without clear sequential numbering"),
        required: bi(
          "مراجع مرقّمة بأرقام متسلسلة (مثل 1., 2. أو [1] بنظام Vancouver) مع تباعد مطابق لباقي الملف (دون اشتراط مسافة معلّقة)",
          "Sequentially numbered references (e.g., 1., 2. or [1] in Vancouver style) with spacing matching the document (no hanging indent required)"
        ),
        notes: [
          pdfRefPass
            ? { type: "ok", text: bi("تم رصد مراجع مرقّمة بنظام Vancouver في نهاية البروتوكول (لا يُشترط وجود مسافة معلّقة لكلية طب الأسنان).", "Numbered Vancouver references detected at the end of the protocol (no hanging indent required for Dentistry).") }
            : hasRefs
              ? { type: "issue", text: bi("تأكد من ترقيم جميع المراجع بأرقام متسلسلة (1., 2. أو [1]) وفق نظام كلية طب الأسنان.", "Ensure all references are sequentially numbered (1., 2. or [1]) per Dentistry rules.") }
              : { type: "issue", text: bi("لم يتم رصد قسم المراجع في نهاية البروتوكول.", "No References section detected at the end of the protocol.") },
        ],
      });
    } else {
      criteria.push({
        id: "references",
        title: bi("المراجع في نهاية البروتوكول", "References Formatting"),
        weight: 10,
        earned: hasRefs ? 6 : 0,
        status: hasRefs ? "review" : "fail",
        detected: hasRefs ? bi("وُجد قسم المراجع • فحص المسافة المعلّقة يتطلب .docx", "References section found • Hanging indent requires .docx") : bi("لم يُرصد قسم References", "References section not found"),
        required: bi("مسافة معلّقة (Hanging indent) + تباعد قياسي", "Hanging indent + standard spacing"),
        notes: [
          hasRefs
            ? { type: "warn", text: bi("ارفع ملف .docx للتحقق الدقيق من المسافة المعلّقة (Hanging indent) وتباعد فقرات المراجع.", "Upload .docx to verify Hanging indent and reference paragraph spacing.") }
            : { type: "issue", text: bi("لم يتم رصد قسم المراجع في نهاية البروتوكول.", "No References section detected at the end of the protocol.") },
        ],
      });
    }

    return finalizeReport(criteria, parsed, faculty);
  }

  function finalizeReport(criteria, parsed, faculty) {
    let totalWeight = 0;
    let totalEarned = 0;
    let passedCount = 0;
    let issueCount = 0;

    for (let i = 0; i < criteria.length; i += 1) {
      totalWeight += criteria[i].weight;
      totalEarned += criteria[i].earned;
      if (criteria[i].status === "pass") passedCount += 1;
      else issueCount += 1;
    }

    const score = totalWeight > 0 ? Math.round((totalEarned / totalWeight) * 100) : 0;
    let verdictKey = "verdictNonCompliant";
    let verdictClass = "is-noncompliant";
    if (score >= 85) {
      verdictKey = "verdictExcellent";
      verdictClass = "is-excellent";
    } else if (score >= 60) {
      verdictKey = "verdictMinor";
      verdictClass = "is-minor";
    }

    return {
      score: score,
      verdictKey: verdictKey,
      verdictClass: verdictClass,
      passedCount: passedCount,
      issueCount: issueCount,
      criteria: criteria,
      faculty: faculty,
      kind: parsed.kind,
      totalWords: parsed.totalWords || 0,
      pageCount: parsed.pageCount || 1,
    };
  }

  function countProp(list, prop) {
    const map = {};
    for (let i = 0; i < list.length; i += 1) {
      const v = list[i][prop];
      if (v !== null && v !== undefined && v !== "") {
        const key = String(v);
        map[key] = (map[key] || 0) + Math.max(1, list[i].words || 1);
      }
    }
    return map;
  }

  function topKey(map) {
    let best = null;
    let max = -1;
    Object.keys(map).forEach(function (k) {
      if (map[k] > max) {
        max = map[k];
        best = k;
      }
    });
    return best;
  }

  /* ==========================================================================
     عرض الواجهة والتقرير
     ========================================================================== */
  function renderFacultySpecStrip() {
    const fac = FACULTIES[state.faculty];
    if (!fac) return;

    if (els.specStripTitle) {
      els.specStripTitle.textContent = t("specPrefix") + (isAr() ? fac.nameAr : fac.nameEn);
    }

    if (els.specStripPills) {
      const pills = isAr() ? fac.specPillsAr : fac.specPillsEn;
      els.specStripPills.innerHTML = pills
        .map(function (txt, idx) {
          const cls = idx === 1 || idx === 2 ? "pc-spec-pill pc-spec-pill--highlight" : "pc-spec-pill";
          return '<span class="' + cls + '">' + escapeHtml(txt) + "</span>";
        })
        .join("");
    }
  }

  function renderReport() {
    const rep = state.report;
    if (!rep || !els.reportSection) return;

    els.reportSection.hidden = false;
    if (els.pdfNotice) els.pdfNotice.hidden = rep.kind !== "pdf";

    // الدائرة والنتيجة الكلية
    if (els.scoreNumber) els.scoreNumber.textContent = rep.score + "%";
    if (els.scoreRing) {
      els.scoreRing.style.setProperty("--pc-pct", String(rep.score));
      const ringColor =
        rep.score >= 85 ? "#2563eb" : rep.score >= 60 ? "#1e3a8a" : "#b91c1c";
      els.scoreRing.style.setProperty("--pc-ring-color", ringColor);
    }

    if (els.verdictBadge) {
      els.verdictBadge.textContent = t(rep.verdictKey);
      els.verdictBadge.className = "pc-verdict-badge " + rep.verdictClass;
    }

    if (els.modeBadge) {
      els.modeBadge.textContent = rep.kind === "docx" ? t("modeDocx") : t("modePdf");
    }

    if (els.reportFacultyBadge) {
      els.reportFacultyBadge.textContent = isAr() ? rep.faculty.nameAr : rep.faculty.nameEn;
    }

    if (els.reportSummaryText) {
      els.reportSummaryText.textContent = bi(
        "تم فحص الملف «" + (state.file ? state.file.name : "") + "» وفق لائحة " + rep.faculty.nameAr + ": طابق " + rep.passedCount + " من أصل " + rep.criteria.length + " محاور رئيسية، وتوجد " + rep.issueCount + " ملاحظات/مخالفات تحتاج مراجعة أو ضبطاً.",
        'Inspected "' + (state.file ? state.file.name : "") + '" against ' + rep.faculty.nameEn + " standards: " + rep.passedCount + " of " + rep.criteria.length + " criteria passed, with " + rep.issueCount + " item(s) needing review or adjustment."
      );
    }

    if (els.scoreBarFill) {
      els.scoreBarFill.style.width = rep.score + "%";
      els.scoreBarFill.className = "pc-score-bar-fill " + rep.verdictClass;
    }

    if (els.reportKpis) {
      els.reportKpis.innerHTML =
        '<div class="pc-kpi"><strong>' + rep.passedCount + " / " + rep.criteria.length + "</strong><span>" + escapeHtml(t("kpiPassed")) + "</span></div>" +
        '<div class="pc-kpi"><strong>' + rep.issueCount + "</strong><span>" + escapeHtml(t("kpiIssues")) + "</span></div>" +
        '<div class="pc-kpi"><strong>' + rep.totalWords.toLocaleString("en-US") + "</strong><span>" + escapeHtml(t("kpiWords")) + "</span></div>" +
        '<div class="pc-kpi"><strong>' + rep.pageCount + "</strong><span>" + escapeHtml(t("kpiPages")) + "</span></div>";
    }

    renderCriteriaCards();
    renderSmartWhatsAppBox();
  }

  function renderCriteriaCards() {
    const rep = state.report;
    if (!rep || !els.criteriaList) return;

    const filtered = rep.criteria.filter(function (c) {
      if (state.filter === "issues") return c.status !== "pass";
      if (state.filter === "pass") return c.status === "pass";
      return true;
    });

    if (!filtered.length) {
      els.criteriaList.innerHTML =
        '<div class="pc-criterion"><p class="pc-compare-val">' + escapeHtml(t("emptyFilter")) + "</p></div>";
      return;
    }

    els.criteriaList.innerHTML = filtered
      .map(function (c) {
        const statusCls = c.status === "pass" ? "is-pass" : c.status === "review" ? "is-review" : "is-fail";
        const statusLabel =
          c.status === "pass" ? t("statusPass") : c.status === "review" ? t("statusReview") : t("statusFail");

        const notesHtml = c.notes && c.notes.length
          ? '<ul class="pc-notes">' +
              c.notes
                .map(function (n) {
                  const liCls = n.type === "issue" ? "is-issue" : n.type === "warn" ? "is-warn" : "";
                  return '<li class="' + liCls + '">' + escapeHtml(n.text) + "</li>";
                })
                .join("") +
            "</ul>"
          : "";

        return (
          '<article class="pc-criterion ' + statusCls + '">' +
            '<div class="pc-criterion-head">' +
              '<div class="pc-criterion-title-wrap">' +
                '<h3 class="pc-criterion-title">' + escapeHtml(c.title) + "</h3>" +
                '<span class="pc-status-pill ' + statusCls + '">' + escapeHtml(statusLabel) + "</span>" +
              "</div>" +
              '<span class="pc-criterion-points">' + c.earned + " / " + c.weight + "</span>" +
            "</div>" +
            '<div class="pc-compare-grid">' +
              '<div class="pc-compare-box">' +
                '<span class="pc-compare-label">' + escapeHtml(t("labelDetected")) + "</span>" +
                '<div class="pc-compare-val">' + escapeHtml(c.detected) + "</div>" +
              "</div>" +
              '<div class="pc-compare-box pc-compare-box--req">' +
                '<span class="pc-compare-label">' + escapeHtml(t("labelRequired")) + "</span>" +
                '<div class="pc-compare-val">' + escapeHtml(c.required) + "</div>" +
              "</div>" +
            "</div>" +
            notesHtml +
          "</article>"
        );
      })
      .join("");
  }

  function renderSmartWhatsAppBox() {
    const rep = state.report;
    if (!rep) return;

    const facName = isAr() ? rep.faculty.nameAr : rep.faculty.nameEn;
    const x = rep.score;
    const y = rep.issueCount;

    // نص الصندوق الذكي المطلوب بدقة
    if (els.waCtaMessage) {
      if (isAr()) {
        els.waCtaMessage.textContent =
          "درجة تنسيق البروتوكول هي " + x + "% وتوجد " + y + " ملاحظات تحتاج ضبطاً. لو حابب ننسق البروتوكول بالكامل طبقاً لشروط الكلية بدقة، ابعتهولنا على واتساب";
      } else {
        els.waCtaMessage.textContent =
          "Your protocol formatting score is " + x + "% with " + y + " item(s) needing adjustment. Want us to format your entire protocol strictly according to your faculty rules? Send it to us on WhatsApp.";
      }
    }

    // استخراج أهم الأخطاء المكتشفة لتضمينها في رسالة واتساب
    const topIssues = rep.criteria
      .filter(function (c) { return c.status !== "pass"; })
      .slice(0, 5)
      .map(function (c) {
        const firstNote = c.notes && c.notes[0] ? " — " + c.notes[0].text : "";
        return "• " + c.title + firstNote;
      });

    const waLines = isAr()
      ? [
          "السلام عليكم أستاذ كريم، فحصت بروتوكول علمي عبر أداة فحص البروتوكولات وأرغب في تنسيقه بالكامل طبقاً لشروط الكلية:",
          "• الكلية: " + facName,
          "• اسم الملف: " + (state.file ? state.file.name : "—"),
          "• درجة الالتزام الحالية: " + x + "% (" + y + " ملاحظات)",
          topIssues.length ? "أهم الملاحظات المكتشفة:\n" + topIssues.join("\n") : "• أرغب في مراجعة نهائية وتجهيز البروتوكول للتسليم.",
        ]
      : [
          "Hello Mr. Karim, I checked my scientific protocol using the Protocol Formatting Checker and would like full formatting according to faculty rules:",
          "• Faculty: " + facName,
          "• File: " + (state.file ? state.file.name : "—"),
          "• Current Compliance Score: " + x + "% (" + y + " issues)",
          topIssues.length ? "Top detected issues:\n" + topIssues.join("\n") : "• Looking for a final formatting polish before submission.",
        ];

    if (els.reportWaBtn) {
      els.reportWaBtn.setAttribute("href", buildWaUrl(waLines.join("\n")));
    }
  }

  function updateGeneralWaLinks() {
    const fac = FACULTIES[state.faculty];
    const msg = isAr()
      ? "السلام عليكم أستاذ كريم، أرغب في الاستفسار عن تنسيق بروتوكول علمي وفق شروط " + fac.nameAr + "."
      : "Hello Mr. Karim, I would like to inquire about formatting a scientific protocol for " + fac.nameEn + ".";
    const url = buildWaUrl(msg);
    if (els.topWaBtn) els.topWaBtn.setAttribute("href", url);
    if (els.footerWaBtn) els.footerWaBtn.setAttribute("href", url);
  }

  function buildPlainTextReport() {
    const rep = state.report;
    if (!rep) return "";
    const facName = isAr() ? rep.faculty.nameAr : rep.faculty.nameEn;
    const lines = [
      (isAr() ? "تقرير فحص تنسيق البروتوكول العلمي — " : "Protocol Formatting Report — ") + facName,
      (isAr() ? "الملف: " : "File: ") + (state.file ? state.file.name : "—"),
      (isAr() ? "نسبة الالتزام: " : "Compliance Score: ") + rep.score + "% — " + t(rep.verdictKey),
      "--------------------------------------------------",
    ];
    rep.criteria.forEach(function (c, i) {
      const st = c.status === "pass" ? t("statusPass") : c.status === "review" ? t("statusReview") : t("statusFail");
      lines.push((i + 1) + ". " + c.title + " [" + st + "] (" + c.earned + "/" + c.weight + ")");
      lines.push("   " + t("labelDetected") + ": " + c.detected);
      lines.push("   " + t("labelRequired") + ": " + c.required);
      if (c.notes) {
        c.notes.forEach(function (n) {
          lines.push("   - " + n.text);
        });
      }
    });
    return lines.join("\n");
  }

  /* ==========================================================================
     معالجة الأحداث (اختيار الكلية، رفع الملف، الفحص، اللغة، النسخ)
     ========================================================================== */
  function selectFaculty(facId, fromUser) {
    if (!FACULTIES[facId]) return;
    state.faculty = facId;

    els.facultyBtns.forEach(function (btn) {
      const isMatch = btn.getAttribute("data-faculty") === facId;
      btn.classList.toggle("is-selected", isMatch);
      btn.setAttribute("aria-checked", String(isMatch));
    });

    renderFacultySpecStrip();
    updateGeneralWaLinks();

    if (fromUser) {
      trackUmami("Protocol_Faculty_Select", { faculty: facId });
    }

    // إعادة التقييم الفوري إذا كان هناك ملف مفحوص بالفعل
    if (state.parsed) {
      state.report =
        state.parsed.kind === "docx"
          ? evaluateDocx(state.parsed, FACULTIES[state.faculty])
          : evaluatePdf(state.parsed, FACULTIES[state.faculty]);
      renderReport();
      if (fromUser) {
        showToast(t("toastFacultySwitched") + (isAr() ? FACULTIES[facId].shortAr : FACULTIES[facId].shortEn));
      }
    }
  }

  function handleSelectedFile(file) {
    clearError();
    if (!file) return;

    const lower = (file.name || "").toLowerCase();
    const isDocx = lower.endsWith(".docx");
    const isPdf = lower.endsWith(".pdf");

    if (!isDocx && !isPdf) {
      showError(t("errUnsupported"));
      return;
    }
    if (file.size === 0) {
      showError(t("errEmpty"));
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      showError(t("errTooLarge"));
      return;
    }

    state.file = file;
    state.fileType = isDocx ? "docx" : "pdf";
    state.parsed = null;
    state.report = null;

    if (els.reportSection) els.reportSection.hidden = true;
    if (els.fileBar) els.fileBar.hidden = false;
    if (els.fileExtBadge) els.fileExtBadge.textContent = isDocx ? "DOCX" : "PDF";
    if (els.fileNameLabel) els.fileNameLabel.textContent = file.name;
    if (els.fileMetaLabel) {
      els.fileMetaLabel.textContent =
        formatBytes(file.size) +
        " • " +
        (isDocx ? t("modeDocx") : t("modePdf"));
    }
    if (els.scanBtn) els.scanBtn.disabled = false;

    trackUmami("Protocol_File_Upload", {
      fileType: state.fileType,
      faculty: state.faculty,
    });
  }

  function resetAll() {
    state.file = null;
    state.fileType = null;
    state.parsed = null;
    state.report = null;
    state.filter = "all";
    if (els.fileInput) els.fileInput.value = "";
    if (els.fileBar) els.fileBar.hidden = true;
    if (els.scanBtn) els.scanBtn.disabled = true;
    if (els.statusBox) els.statusBox.hidden = true;
    if (els.reportSection) els.reportSection.hidden = true;
    clearError();
    els.filterBtns.forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-filter") === "all");
    });
    if (els.dropzone) {
      els.dropzone.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  async function runScan() {
    if (!state.file || !state.fileType) return;
    clearError();
    if (els.scanBtn) els.scanBtn.disabled = true;
    if (els.statusBox) els.statusBox.hidden = false;
    if (els.reportSection) els.reportSection.hidden = true;
    setProgress(8);

    try {
      const buffer = await state.file.arrayBuffer();
      const parsed =
        state.fileType === "docx" ? await parseDocx(buffer) : await parsePdf(buffer);
      setProgress(95);

      state.parsed = parsed;
      state.report =
        parsed.kind === "docx"
          ? evaluateDocx(parsed, FACULTIES[state.faculty])
          : evaluatePdf(parsed, FACULTIES[state.faculty]);

      setProgress(100);
      if (els.statusBox) els.statusBox.hidden = true;
      renderReport();

      trackUmami("Protocol_Scan_Complete", {
        faculty: state.faculty,
        fileType: state.fileType,
        score: state.report.score,
        issues: state.report.issueCount,
      });

      els.reportSection.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (err) {
      if (els.statusBox) els.statusBox.hidden = true;
      showError((err && err.message) || t("errDocxCorrupt"));
    } finally {
      if (els.scanBtn && state.file) els.scanBtn.disabled = false;
    }
  }

  function applyLanguage(lang) {
    state.lang = lang === "en" ? "en" : "ar";
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "en" ? "ltr" : "rtl";
    document.title = t("metaTitle");

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      const key = el.getAttribute("data-i18n");
      if (key && I18N[state.lang][key] !== undefined) {
        el.textContent = I18N[state.lang][key];
      }
    });

    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      const key = el.getAttribute("data-i18n-aria");
      if (key && I18N[state.lang][key] !== undefined) {
        el.setAttribute("aria-label", I18N[state.lang][key]);
      }
    });

    if (els.langToggleLabel) {
      els.langToggleLabel.textContent = t("switchLabel");
      els.langToggleLabel.setAttribute("dir", state.lang === "en" ? "rtl" : "ltr");
    }
    if (els.langToggle) {
      els.langToggle.setAttribute("aria-label", t("switchAria"));
    }

    renderFacultySpecStrip();
    updateGeneralWaLinks();

    if (state.file && els.fileMetaLabel) {
      els.fileMetaLabel.textContent =
        formatBytes(state.file.size) +
        " • " +
        (state.fileType === "docx" ? t("modeDocx") : t("modePdf"));
    }

    // إعادة توليد التقرير باللغة الجديدة إذا كان معروضاً
    if (state.parsed) {
      state.report =
        state.parsed.kind === "docx"
          ? evaluateDocx(state.parsed, FACULTIES[state.faculty])
          : evaluatePdf(state.parsed, FACULTIES[state.faculty]);
      renderReport();
    }
  }

  function copyReportText() {
    const text = buildPlainTextReport();
    if (!text) return;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () { showToast(t("toastCopied")); },
        function () { fallbackCopy(text); }
      );
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.className = "visually-hidden";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(t("toastCopied"));
    } catch (e) {
      /* تعذر النسخ */
    }
    document.body.removeChild(ta);
  }

  /* ==========================================================================
     التهيئة الأولية
     ========================================================================== */
  function init() {
    if (els.currentYear) {
      els.currentYear.textContent = String(new Date().getFullYear());
    }

    // استعادة اللغة المحفوظة
    let initialLang = "ar";
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === "ar" || saved === "en") initialLang = saved;
    } catch (e) {
      /* تجاهل */
    }
    applyLanguage(initialLang);

    // اختيار الكلية
    els.facultyBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        selectFaculty(btn.getAttribute("data-faculty"), true);
      });
    });

    // تبديل اللغة
    if (els.langToggle) {
      els.langToggle.addEventListener("click", function () {
        const next = state.lang === "ar" ? "en" : "ar";
        applyLanguage(next);
        try {
          window.localStorage.setItem(LANG_STORAGE_KEY, next);
        } catch (e) {
          /* تجاهل */
        }
      });
    }

    // رفع الملف بالسحب والإفلات أو الضغط
    if (els.dropzone && els.fileInput) {
      els.dropzone.addEventListener("click", function () {
        els.fileInput.click();
      });
      els.fileInput.addEventListener("change", function () {
        if (els.fileInput.files && els.fileInput.files[0]) {
          handleSelectedFile(els.fileInput.files[0]);
        }
      });
      ["dragenter", "dragover"].forEach(function (ev) {
        els.dropzone.addEventListener(ev, function (e) {
          e.preventDefault();
          e.stopPropagation();
          els.dropzone.classList.add("is-dragover");
        });
      });
      ["dragleave", "drop"].forEach(function (ev) {
        els.dropzone.addEventListener(ev, function (e) {
          e.preventDefault();
          e.stopPropagation();
          els.dropzone.classList.remove("is-dragover");
        });
      });
      els.dropzone.addEventListener("drop", function (e) {
        const dt = e.dataTransfer;
        if (dt && dt.files && dt.files[0]) {
          handleSelectedFile(dt.files[0]);
        }
      });
    }

    if (els.removeFileBtn) els.removeFileBtn.addEventListener("click", resetAll);
    if (els.scanBtn) els.scanBtn.addEventListener("click", runScan);
    if (els.resetBtn) els.resetBtn.addEventListener("click", resetAll);
    if (els.copyReportBtn) els.copyReportBtn.addEventListener("click", copyReportText);

    // تصفية بنود التقرير
    els.filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.filter = btn.getAttribute("data-filter") || "all";
        els.filterBtns.forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
        });
        renderCriteriaCards();
      });
    });

    // تتبع ضغطات واتساب مع تفاصيل النتيجة
    if (els.reportWaBtn) {
      els.reportWaBtn.addEventListener("click", function () {
        trackUmami("Protocol_WhatsApp_Click", {
          location: "report_cta",
          faculty: state.faculty,
          score: state.report ? state.report.score : 0,
        });
      });
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
