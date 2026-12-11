/**
 * ============================================================================
 * أداة الفحص الدقيق لتنسيق وبنية ملفات Word (.docx) و PDF (.pdf)
 * - تعمل 100% داخل المتصفح بدون أي سيرفر أو رفع للملفات.
 * - DOCX: تحليل عميق لملفات OOXML عبر JSZip (word/document.xml و styles.xml
 *   و theme1.xml و header/footer و footnotes) مع fallback عبر mammoth.js.
 * - PDF: تحليل هندسي ونصي للصفحات عبر pdf.js (الهوامش البصرية، تناسق الخطوط
 *   والأحجام، تباعد الأسطر، مقاس الصفحات، الفهرس/العناوين، نظافة النص).
 * - التقييم مقسّم إلى 5 محاور موزونة (100 نقطة) بحساب نسبي مستمر ودقيق
 *   يستجيب لأي تعديل فعلي في الملف، مع مقارنة فورية مع الفحص السابق.
 * ============================================================================
 */
(function () {
  "use strict";

  const WHATSAPP_NUMBER = "201158430402";
  const MAX_FILE_SIZE = 25 * 1024 * 1024;
  const PDF_SAMPLE_LIMIT = 80;
  const LANG_STORAGE_KEY = "ko-file-checker-lang";
  const PDF_WORKER_URL =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

  const ARABIC_CHAR_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;
  const ARABIC_CHAR_GLOBAL_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/g;
  const LATIN_CHAR_GLOBAL_RE = /[A-Za-z]/g;
  const TWIPS_PER_CM = 566.929133858;
  const PT_TO_CM = 2.54 / 72;

  /* ==========================================================================
     الترجمة (عربي / إنجليزي)
     ========================================================================== */
  const I18N = {
    ar: {
      metaTitle: "أداة الفحص الدقيق لتنسيق ملفات Word وPDF | Mr/ Karim Osama",
      metaDescription:
        "أداة مجانية دقيقة داخل المتصفح لفحص تنسيق ملفات Word (.docx) وPDF (.pdf): الهوامش، تناسق الخطوط والأحجام، تباعد الأسطر، اتجاه النص العربي، العناوين، والترقيم — بدون رفع الملفات.",
      backHome: "العودة للموقع",
      waShort: "واتساب",
      switchLabel: "English",
      switchAria: "English — التبديل إلى الإنجليزية",

      heroBadge: "مجاني • تحليل عميق داخل متصفحك",
      heroTitle1: "أداة الفحص الدقيق للتنسيق",
      heroTitle2: "لملفات Word وPDF",
      heroLead:
        "فحص هندسي وبنيوي متقدم للرسائل العلمية والأبحاث والمستندات عبر 5 محاور موزونة: مقاس الصفحة والهوامش، تناسق الخطوط والأحجام، تباعد الأسطر والمحاذاة والاتجاه، هيكل العناوين والفقرات، ونظافة النص والترقيم.",
      heroPoint1: "تحليل حقيقي لبنية XML في Word وقياسات الصفحات في PDF",
      heroPoint2: "تقييم نسبي مستمر يستجيب فورًا لأي تعديل في الملف",
      heroPoint3: "مقارنة تلقائية مع الفحص السابق وتقرير مفصّل من 5 محاور",
      heroCardTitle: "3 خطوات فقط",
      step1Title: "اختر الملف",
      step1Text: "اسحب ملف .docx أو .pdf أو اختاره من جهازك.",
      step2Title: "فحص دقيق فوري",
      step2Text: "تحليل عميق للتنسيق والبنية بالكامل داخل متصفحك.",
      step3Title: "راجع أو اطلب التنسيق",
      step3Text: "شوف تفاصيل المحاور الـ5 وابعت النتيجة على واتساب.",
      heroCardNote: "لا تسجيل، ولا اشتراك، ولا رفع لملفاتك لأي سيرفر.",

      toolKicker: "فحص دقيق لملفات الأبحاث والرسائل والمستندات",
      toolTitle: "فحص تنسيق وبنية ملفات .docx و .pdf",
      toolSubtitle:
        "تحلل الأداة تفاصيل التنسيق الفعلية (الهوامش، الخطوط، الأحجام، التباعد، المحاذاة، اتجاه RTL، العناوين، الفجوات، والترقيم) بحساب نسبي دقيق يتأثر بكل تعديل تجريه على الملف.",
      dropTitle: "اسحب الملف هنا أو اضغط للاختيار",
      dropHint: "ملف واحد فقط — الحد الأقصى 25 ميجابايت",
      formats: "Word (.docx) أو PDF (.pdf)",
      dropzoneAria: "اختر ملف Word أو PDF أو اسحبه هنا",
      chooseFileAria: "اختيار ملف Word أو PDF",
      removeFileAria: "إزالة الملف المحدد",
      scanBtn: "ابدأ الفحص الدقيق",
      privacyNote: "ملفاتك تُقرأ وتُحلَّل داخل المتصفح فقط.",
      statusTitle: "جارٍ قراءة الملف وتحليل تنسيقه...",
      statusDetail: "قد يستغرق بضع ثوانٍ حسب حجم الملف وعدد الصفحات.",
      statusDocx: "جارٍ فحص بنية XML والأنماط والخطوط والهوامش...",
      statusPdf: "جارٍ تحليل هندسة الصفحات والخطوط والتباعد...",
      statusPages: "تحليل الصفحة {current} من {total}...",

      resultsKicker: "نتيجة الفحص الدقيق",
      resultsTitle: "تقرير فحص التنسيق والبنية",
      scoreCaption:
        "تقييم نسبي دقيق مبني على 5 محاور موزونة (100 نقطة) يقرأ التنسيق الفعلي داخل الملف.",
      scoreBarAria: "نسبة فحص التنسيق",
      scoreGood: "تنسيق متماسك وجيد",
      scoreMid: "يحتاج ضبطًا متوسطًا",
      scoreLow: "يحتاج إعادة تنسيق",
      modeDocxXml: "تحليل OOXML عميق (Word)",
      modeDocxFallback: "تحليل نصي وبنيوي (Word)",
      modePdfLayout: "تحليل هندسي ونصي (PDF)",
      modePdfScanned: "PDF ممسوح ضوئيًا (صور)",

      compareTitle: "مقارنة مع الفحص السابق",
      comparePrev: "السابق",
      compareCurr: "الحالي",
      compareScore: "النسبة",
      compareWords: "الكلمات",
      compareParas: "الفقرات",
      compareIssues: "الملاحظات",
      compareClear: "إخفاء المقارنة",

      axesSectionTitle: "تفاصيل التقييم عبر المحاور الخمسة (100 نقطة)",
      axesSectionLead:
        "كل محور يُحسب بشكل نسبي مستمر من القياسات الفعلية للملف، بحيث ينعكس أي تعديل أو حذف أو تحسين فورًا في الدرجة.",
      axisPageTitle: "إعداد الصفحة والهوامش",
      axisTypoTitle: "تناسق الخطوط والألوان",
      axisLayoutTitle: "تنسيق الفقرات والتباعد والاتجاه",
      axisStructureTitle: "البنية الأكاديمية والعناوين",
      axisHygieneTitle: "نظافة النص والترقيم",
      axisWeightLabel: "الوزن: {weight} نقطة",

      strengthsTitle: "نقاط القوة المكتشفة",
      issuesTitle: "نقاط تحتاج ضبطًا (مرتبة حسب التأثير)",
      disclaimerTitle: "تنويه مهم",
      disclaimerText:
        "يقيس الفحص المؤشرات الفعلية للخطوط والأحجام والهوامش والتباعد والمحاذاة والاتجاه والعناوين ونظافة النص، لكنه لا يغني عن المراجعة الأكاديمية اليدوية للتحقق من دليل جامعتك، وتنسيق الجداول المعقدة، وفهارس المراجع في EndNote / Zotero.",
      requestService: "طلب خدمة التنسيق / المراجعة",
      copySummary: "نسخ التقرير الكامل",
      startOver: "فحص ملف آخر / نسخة معدّلة",
      requestNote:
        "زر طلب الخدمة يفتح واتساب برسالة جاهزة تتضمن اسم الملف ونوعه ونتيجة الفحص الدقيقة.",

      howKicker: "دقيق وآمن بالكامل",
      howTitle: "إزاي الفحص الدقيق بيشتغل؟",
      howLead:
        "كل التحليل يتم محليًا داخل متصفحك دون رفع ملفاتك لأي خادم. نقرأ ملفات التنسيق الداخلية في Word وقياسات الصفحات الفعلية في PDF.",
      how1Title: "قراءة بنية التنسيق",
      how1Text:
        "نفحص في Word ملفات الأنماط والخطوط والهوامش والفقرات، وفي PDF نقيس إحداثيات النصوص وأحجام الخطوط وتباعد الأسطر.",
      how2Title: "حساب نسبي مستمر",
      how2Text:
        "لا نعتمد على خصومات ثابتة جامدة؛ كل محور يُحسب بنسب مئوية متصلة تستجيب فورًا لأي تعديل أو حذف فقرة.",
      how3Title: "تقرير ومقارنة فورية",
      how3Text:
        "راجع تفاصيل المحاور الـ5، قارن بين النسخة قبل وبعد التعديل، أو اطلب تنسيقًا احترافيًا عبر واتساب.",

      noteTitle: "لماذا يهم الفحص الدقيق قبل التسليم؟",
      noteText:
        "الأخطاء الصغيرة المتكررة مثل اختلاف حجم الخط بقدر نقطة، أو استخدام Enter بدل فواصل الصفحات، أو كتابة عناوين بالخط العريض بدل أنماط العناوين، أو خلل اتجاه RTL في العربية هي أكثر أسباب ملاحظات لجان المناقشة. أصلحها أولًا أو اطلب مراجعة متخصصة.",
      footerAbout:
        "التنسيق الأكاديمي، تصميم العروض، والفحص الدقيق للمستندات — أدوات مجانية تعمل داخل المتصفح.",
      footerLinksTitle: "روابط سريعة",
      footerLinkHome: "الموقع الرئيسي",
      footerLinkCv: "نموذج بيانات السيرة الذاتية",
      footerLinkAts: "فحص جاهزية السيرة ATS",
      footerLinkServices: "الخدمات",
      footerContactTitle: "تواصل مباشر",
      footerContactText: "عندك سؤال عن النتيجة أو محتاج مراجعة وتنسيق كامل؟",
      footerWa: "تواصل عبر واتساب",
      footerRights: "جميع الحقوق محفوظة.",

      unitKB: "كيلوبايت",
      unitMB: "ميجابايت",
      unitCm: "سم",
      unitPt: "pt",
      fileTypeDocx: "Word (.docx)",
      fileTypePdf: "PDF (.pdf)",
      yes: "نعم",
      no: "لا",
      notAvailable: "غير محدد",

      statName: "اسم الملف",
      statType: "نوع الملف",
      statSize: "حجم الملف",
      statWords: "عدد الكلمات",
      statParagraphs: "فقرات المحتوى",
      statHeadings: "العناوين المنظمة",
      statDominantFont: "الخط السائد في المتن",
      statDominantSize: "حجم الخط السائد",
      statMargins: "الهوامش (أعلى/أسفل/يمين/يسار)",
      statLineSpacing: "تباعد الأسطر السائد",
      statBlank: "الفقرات الفارغة",
      statHygieneCount: "ملاحظات المسافات والترقيم",
      statPages: "عدد الصفحات",
      statInspected: "الصفحات المفحوصة",
      statTextLayer: "طبقة نص قابلة للتحديد",
      statTextPages: "صفحات بها نص",
      statTablesImages: "جداول / صور",

      // Axis detail bullets
      mPageSize: "مقاس الصفحة: {size}",
      mPageSizeMixed: "تعدد مقاسات/اتجاهات الصفحات: {count} نمط ({share}% سائد)",
      mMarginsSummary: "متوسط الهوامش: {avg} سم (أقل هامش: {min} سم)",
      mMarginsInconsistent: "تباين الهوامش بين الأقسام/الصفحات: {diff} سم",
      mHeaderFooterYes: "الترويسة/التذييل: موجودة، وترقيم الصفحات: {pg}",
      mHeaderFooterNo: "الترويسة/التذييل: غير مفعّلة",
      mPageNumsYes: "موجود",
      mPageNumsNo: "غير مرصود",
      mFontDominant: "الخط السائد: {font} ({share}% من المتن • {count} خط)",
      mSizeDominant: "الحجم السائد: {size} pt ({share}% من المتن • {count} مقاس)",
      mColorConsistency: "تناسق لون النص: {share}% موحّد",
      mLineSpacing: "تباعد الأسطر السائد: {spacing}× ({share}% متناسق)",
      mAlignConsistency: "تناسق محاذاة الفقرات: {align} ({share}%)",
      mRtlConsistency: "اتجاه النص العربي (RTL): {share}% مضبوط",
      mEmptyRatio: "الفقرات الفارغة: {count} ({share}% • فواصل Enter متتالية: {runs})",
      mHeadingsDetail: "عناوين بأنماط رسمية: {real} • عناوين يدوية بدون نمط: {fake}",
      mPdfHeadingsDetail: "عناوين بصرية مكتشفة: {real} • فهرس إشارات PDF: {outline}",
      mParaBalance: "متوسط طول الفقرة: {avg} كلمة (طويلة >150: {long} • قصيرة جدًا: {short})",
      mRichElements: "الجداول: {tables} • الصور: {images} • الحواشي: {footnotes}",
      mPdfDensity: "متوسط الكلمات بالصفحة: {avg} كلمة • كتل نصية طويلة: {long}",
      mSpacesDetail: "مسافات مزدوجة/زائدة: {double} • فراغات بداية/نهاية السطر: {edge}",
      mPunctDetail: "أخطاء مسافات الترقيم: {punct} • خلط علامات عربي/إنجليزي: {mixed}",
      mQualityDetail: "كلمات مكررة متتالية: {dup} • رموز تالفة/غريبة: {odd}",
      mScannedOnly: "ملف ممسوح ضوئيًا كصور — لا توجد طبقة نصية لتحليل الخطوط أو الترقيم.",

      alignJustify: "ضبط كلي (Justify)",
      alignRight: "يمين",
      alignLeft: "يسار",
      alignCenter: "توسيط",
      alignMixed: "متنوع",

      // Strengths
      goodMargins: "هوامش الصفحة متوازنة ومناسبة للطباعة الأكاديمية (متوسط {avg} سم).",
      goodPageSize: "مقاس الصفحة موحّد ومنتظم ({size}).",
      goodPageNums: "تم رصد ترقيم صفحات / ترويسة أو تذييل منظّم في المستند.",
      goodFontConsistency: "تناسق ممتاز في نوع الخط بالمتن: {font} بنسبة {share}%.",
      goodSizeConsistency: "تناسق ممتاز في حجم خط المتن: {size} pt بنسبة {share}%.",
      goodColorConsistency: "لون النص موحّد ونظيف في المتن ({share}%).",
      goodLineSpacing: "تباعد الأسطر متناسق ({spacing}× بنسبة {share}%).",
      goodAlignment: "محاذاة الفقرات منتظمة ({align} بنسبة {share}%).",
      goodRtl: "اتجاه الفقرات العربية (RTL) مضبوط بنسبة {share}%.",
      goodNoBlank: "لا توجد فراغات أو أسطر فارغة متكررة تفسد التباعد.",
      goodHeadings: "تنظيم جيد للعناوين الرسمية ({count} عنوانًا) بتسلسل سليم.",
      goodToc: "يحتوي المستند على فهرس محتويات (TOC) أو إشارات مرجعية مدمجة.",
      goodParaBalance: "توازن جيد في طول الفقرات (المتوسط {avg} كلمة للفقرة).",
      goodCleanText: "النص نظيف جدًا من المسافات المزدوجة وأخطاء الترقيم والرموز الغريبة.",
      goodPdfTextLayer: "طبقة نص قابلة للتحديد والنسخ في جميع الصفحات المفحوصة ({pages} صفحة).",
      noStrengths: "لم نرصد نقاط قوة كافية في هذا الفحص.",

      // Issues
      issueEmpty: "لم يتم استخراج أي نص؛ قد يكون الملف فارغًا أو تالفًا.",
      issueShort: "حجم المحتوى قصير جدًا ({words} كلمة) — تأكد من اكتمال المستند.",
      issueMarginNarrow: "بعض الهوامش ضيقة جدًا (أقل هامش {min} سم؛ الموصى به 2 إلى 3 سم).",
      issueMarginWide: "بعض الهوامش واسعة جدًا (أكبر هامش {max} سم) مما يهدر مساحة الصفحة.",
      issueMarginInconsistent: "تباين ملحوظ في الهوامش بين أقسام أو صفحات الملف (فارق {diff} سم).",
      issuePageSizeMixed: "اختلاف مقاس أو اتجاه الصفحات داخل الملف ({count} أنماط مختلفة).",
      issueNoPageNums: "لم يتم رصد ترقيم صفحات واضح رغم تعدد صفحات المستند.",
      issueFontInconsistent:
        "تعدد وتضارب في خطوط المتن ({count} خطوط؛ الخط السائد {font} يغطي {share}% فقط).",
      issueSizeInconsistent:
        "اختلاف أحجام خط المتن ({count} مقاسات؛ المقاس السائد {size} pt يغطي {share}% فقط).",
      issueSizeRange: "حجم خط المتن السائد ({size} pt) خارج النطاق الأكاديمي المعتاد (11–14 pt).",
      issueColorMixed: "وجود ألوان نص مختلفة داخل فقرات المتن ({share}% فقط موحّد — غالبًا أثر نسخ ولصق).",
      issueLineSpacingInconsistent:
        "تباعد الأسطر غير موحّد عبر الفقرات (التباعد السائد {spacing}× يغطي {share}% فقط).",
      issueLineSpacingTight: "تباعد الأسطر ضيق ({spacing}×)؛ يُفضّل 1.15 إلى 1.5 لسهولة القراءة.",
      issueLineSpacingLoose: "تباعد الأسطر مبالغ فيه ({spacing}×).",
      issueAlignInconsistent: "تذبذب في محاذاة فقرات المتن (المحاذاة السائدة {share}% فقط).",
      issueRtlMissing:
        "خلل في اتجاه النص العربي (RTL): {bad} فقرة من أصل {total} فقرة عربية بدون ضبط اتجاه من اليمين لليسار.",
      issueBlank:
        "فقرات فارغة متكررة: {count} فقرة ({share}% من الفقرات) مع {runs} مواضع ضغط Enter متتالي.",
      issueSoftBreaks: "استخدام مفرط لفواصل الأسطر اليدوية (Shift+Enter): {count} موضعًا.",
      issueFakeHeadings:
        "تم رصد {count} عنوانًا مكتوبًا يدويًا (بخط عريض/كبير) بدون استخدام أنماط العناوين (Heading Styles) مما يمنع إنشاء فهرس تلقائي.",
      issueNoHeadings: "لم يتم رصد عناوين منظمة لتقسيم المستند إلى أقسام واضحة.",
      issueHeadingSkip: "قفزة في تسلسل مستويات العناوين (مثل الانتقال من H1 إلى H3 مباشرةً) في {count} موضع.",
      issueHeadingSparse: "قلة العناوين مقارنة بطول النص ({headings} عنوان مقابل {words} كلمة).",
      issueLongPara: "فقرات طويلة جدًا (تتجاوز 150 كلمة): {count} فقرة (أطولها {max} كلمة) — يُفضّل تقسيمها.",
      issueShortPara: "تقطّع ملحوظ في الفقرات: {share}% من فقرات المتن قصيرة جدًا (أقل من 12 كلمة).",
      issueNoToc: "المستند طويل ({words} كلمة) ولم يُرصد فيه فهرس محتويات تلقائي (TOC).",
      issueDoubleSpaces: "مسافات مزدوجة أو زائدة بين الكلمات: {count} موضعًا.",
      issueEdgeSpaces: "مسافات غير مقصودة في بداية أو نهاية الفقرات/الأسطر: {count} موضعًا.",
      issuePunctSpaces: "أخطاء مسافات قبل أو بعد علامات الترقيم: {count} موضعًا.",
      issueMixedPunct: "استخدام علامات ترقيم إنجليزية (, ; ?) داخل نص عربي بدل (، ؛ ؟): {count} موضعًا.",
      issueDupWords: "كلمات مكررة متتالية (مثل «في في»): {count} موضعًا.",
      issueOddSymbols: "رموز غير مقروءة أو محارف تالفة (قد تكون مشكلة ترميز خط): {count} موضعًا.",
      issueScanned:
        "الملف PDF ممسوح ضوئيًا (صور بدون طبقة نصية)؛ لا يمكن فحص الخطوط أو الترقيم. يحتاج OCR أو مراجعة يدوية.",
      issuePartialScan: "{count} صفحة من أصل {total} صفحة مفحوصة بدون طبقة نص قابلة للتحديد.",
      issuePdfOrphanPages: "تباين حاد في كثافة النص بين الصفحات ({count} صفحة شبه فارغة).",
      noIssues: "لم نرصد ملاحظات تنسيقية جوهرية — الملف متماسك ونظيف.",

      copyTitle: "تقرير الفحص الدقيق للتنسيق والبنية",
      copyScore: "النتيجة الإجمالية",
      copyAxes: "تفاصيل المحاور الخمسة",
      copyFooter:
        "ملاحظة: الفحص يقيس التنسيق الفعلي داخل المتصفح، ولا يغني عن المراجعة الأكاديمية النهائية وفق دليل جامعتك.",
      copyDone: "تم نسخ التقرير الكامل.",
      copyFail: "تعذر النسخ — جرّب مرة أخرى.",

      waGreeting: "السلام عليكم أ/ كريم،",
      waIntro: "فحصت ملفي عبر أداة الفحص الدقيق للتنسيق، وأرغب في طلب خدمة التنسيق / المراجعة.",
      waFile: "الملف",
      waType: "النوع",
      waScore: "نتيجة الفحص",
      waNoResult: "عندي استفسار بخصوص تنسيق وفحص ملف Word/PDF.",

      errType: "صيغة غير مدعومة. اختر ملف .docx أو .pdf فقط. (ملفات .doc القديمة غير مدعومة)",
      errSize: "حجم الملف أكبر من 25 ميجابايت. اختر ملفًا أصغر.",
      errEmpty: "الملف فارغ أو لا يمكن قراءته.",
      errFileChanged:
        "تم تعديل الملف على جهازك بعد اختياره. اضغط لإزالة الملف ثم أعد اختيار النسخة المحدّثة لفحصها.",
      errCorrupt:
        "الملف تالف أو صيغته لا تطابق امتداده. تأكد من سلامة الملف وحاول مرة أخرى.",
      errPdfPassword: "ملف PDF محمي بكلمة مرور. أزل الحماية ثم أعد المحاولة.",
      errPdfCorrupt: "تعذر قراءة ملف PDF. تأكد أنه غير تالف وغير محمي بكلمة مرور.",
      errDocxCorrupt: "تعذر قراءة ملف Word. تأكد أنه ملف .docx سليم وغير تالف.",
      errLib: "تعذر تحميل مكتبة الفحص من الإنترنت. تحقق من الاتصال وأعد تحميل الصفحة.",
      errGeneric: "حدث خطأ أثناء فحص الملف. جرّب ملفًا آخر أو أعد المحاولة.",
    },

    en: {
      metaTitle: "Deep Document Formatting Checker for Word & PDF | Mr/ Karim Osama",
      metaDescription:
        "A free, accurate in-browser checker for Word (.docx) and PDF (.pdf) formatting: margins, font & size consistency, line spacing, alignment, RTL direction, heading styles, and punctuation hygiene — no uploads.",
      backHome: "Back to site",
      waShort: "WhatsApp",
      switchLabel: "العربية",
      switchAria: "العربية — Switch to Arabic",

      heroBadge: "Free • Deep in-browser analysis",
      heroTitle1: "Precision Formatting Checker",
      heroTitle2: "for Word & PDF files",
      heroLead:
        "Deep structural and formatting inspection for theses, papers, and documents across 5 weighted axes: page setup & margins, font & color consistency, paragraph spacing & alignment, heading hierarchy, and text hygiene.",
      heroPoint1: "Inspects real Word OOXML styles/margins and PDF page geometry",
      heroPoint2: "Continuous proportional scoring that responds to every edit",
      heroPoint3: "Automatic before/after comparison with a 5-axis breakdown",
      heroCardTitle: "Only 3 steps",
      step1Title: "Select the file",
      step1Text: "Drag a .docx or .pdf file or pick it from your device.",
      step2Title: "Deep instant scan",
      step2Text: "Full formatting and structure analysis inside your browser.",
      step3Title: "Review or request help",
      step3Text: "Inspect all 5 axes and send your summary to WhatsApp.",
      heroCardNote: "No sign-up, no subscription, and files never leave your device.",

      toolKicker: "Precision checker for theses, papers, and documents",
      toolTitle: "Inspect .docx and .pdf formatting & structure",
      toolSubtitle:
        "Analyzes real formatting signals (margins, font families, font sizes, line spacing, alignment, RTL direction, heading styles, blank gaps, and punctuation) with continuous scoring that reflects every change.",
      dropTitle: "Drag the file here or click to choose",
      dropHint: "One file only — maximum 25 MB",
      formats: "Word (.docx) or PDF (.pdf)",
      dropzoneAria: "Choose a Word or PDF file, or drag it here",
      chooseFileAria: "Choose a Word or PDF file",
      removeFileAria: "Remove the selected file",
      scanBtn: "Start deep check",
      privacyNote: "Your file is read and analyzed locally in your browser.",
      statusTitle: "Reading file and inspecting formatting...",
      statusDetail: "This may take a few seconds depending on file size and pages.",
      statusDocx: "Inspecting Word OOXML styles, fonts, spacing, and margins...",
      statusPdf: "Analyzing PDF page geometry, fonts, margins, and line spacing...",
      statusPages: "Analyzing page {current} of {total}...",

      resultsKicker: "Precision check result",
      resultsTitle: "Formatting & structure report",
      scoreCaption:
        "Continuous proportional score across 5 weighted axes (100 pts) measured directly from file formatting.",
      scoreBarAria: "Formatting score",
      scoreGood: "Consistent, solid formatting",
      scoreMid: "Needs moderate adjustment",
      scoreLow: "Needs reformatting",
      modeDocxXml: "Deep OOXML Analysis (Word)",
      modeDocxFallback: "Text & Structure Analysis (Word)",
      modePdfLayout: "Layout & Geometry Analysis (PDF)",
      modePdfScanned: "Scanned Image PDF",

      compareTitle: "Comparison with previous scan",
      comparePrev: "Previous",
      compareCurr: "Current",
      compareScore: "Score",
      compareWords: "Words",
      compareParas: "Paragraphs",
      compareIssues: "Issues",
      compareClear: "Hide comparison",

      axesSectionTitle: "Score breakdown across 5 weighted axes (100 pts)",
      axesSectionLead:
        "Each axis is scored continuously from real measured ratios so any edit, paragraph removal, or fix immediately updates your score.",
      axisPageTitle: "Page Setup & Margins",
      axisTypoTitle: "Typography & Color Consistency",
      axisLayoutTitle: "Paragraph Spacing, Alignment & Direction",
      axisStructureTitle: "Academic Structure & Headings",
      axisHygieneTitle: "Text & Punctuation Hygiene",
      axisWeightLabel: "Weight: {weight} pts",

      strengthsTitle: "Detected strengths",
      issuesTitle: "Actionable fixes (ordered by impact)",
      disclaimerTitle: "Important note",
      disclaimerText:
        "This tool inspects actual fonts, sizes, margins, spacing, alignment, direction, headings, and text hygiene, but does not replace a final manual review against your university's template, complex tables, or EndNote / Zotero citations.",
      requestService: "Request formatting / review",
      copySummary: "Copy full report",
      startOver: "Check another / edited file",
      requestNote:
        "The request button opens WhatsApp with a ready message containing the file name, type, and exact check score.",

      howKicker: "Accurate and private",
      howTitle: "How does the deep check work?",
      howLead:
        "Everything runs locally in your browser without uploading files. We inspect internal OOXML formatting in Word and actual page geometry in PDF.",
      how1Title: "Read real formatting",
      how1Text:
        "In Word we parse styles, theme fonts, margins, and paragraph properties; in PDF we measure text coordinates, font sizes, and line spacing.",
      how2Title: "Continuous scoring",
      how2Text:
        "No coarse flat deductions — every axis uses smooth proportional ratios that react immediately to every edit.",
      how3Title: "Report & live diff",
      how3Text:
        "Inspect all 5 axes, compare before vs. after your edits, or request professional formatting on WhatsApp.",

      noteTitle: "Why deep checking matters before submission",
      noteText:
        "Small recurring inconsistencies — a 1pt font drift, blank Enter lines instead of page breaks, bolded text instead of Heading styles, or missing RTL direction in Arabic — are the most common committee remarks. Fix them early or request specialist help.",
      footerAbout:
        "Academic formatting, presentation design, and precision document checking — free tools that run in your browser.",
      footerLinksTitle: "Quick links",
      footerLinkHome: "Main website",
      footerLinkCv: "CV intake form",
      footerLinkAts: "ATS resume checker",
      footerLinkServices: "Services",
      footerContactTitle: "Direct contact",
      footerContactText: "Questions about your report or need full academic formatting?",
      footerWa: "Contact on WhatsApp",
      footerRights: "All rights reserved.",

      unitKB: "KB",
      unitMB: "MB",
      unitCm: "cm",
      unitPt: "pt",
      fileTypeDocx: "Word (.docx)",
      fileTypePdf: "PDF (.pdf)",
      yes: "Yes",
      no: "No",
      notAvailable: "N/A",

      statName: "File name",
      statType: "File type",
      statSize: "File size",
      statWords: "Word count",
      statParagraphs: "Content paragraphs",
      statHeadings: "Styled headings",
      statDominantFont: "Dominant body font",
      statDominantSize: "Dominant body size",
      statMargins: "Margins (T/B/R/L)",
      statLineSpacing: "Dominant line spacing",
      statBlank: "Empty paragraphs",
      statHygieneCount: "Spacing & punctuation issues",
      statPages: "Page count",
      statInspected: "Pages inspected",
      statTextLayer: "Selectable text layer",
      statTextPages: "Pages with text",
      statTablesImages: "Tables / Images",

      mPageSize: "Page size: {size}",
      mPageSizeMixed: "Mixed page sizes/orientations: {count} layouts ({share}% dominant)",
      mMarginsSummary: "Average margins: {avg} cm (narrowest: {min} cm)",
      mMarginsInconsistent: "Margin drift across sections/pages: {diff} cm",
      mHeaderFooterYes: "Headers/footers: present • Page numbers: {pg}",
      mHeaderFooterNo: "Headers/footers: none detected",
      mPageNumsYes: "detected",
      mPageNumsNo: "not detected",
      mFontDominant: "Dominant font: {font} ({share}% of body • {count} fonts)",
      mSizeDominant: "Dominant size: {size} pt ({share}% of body • {count} sizes)",
      mColorConsistency: "Body text color consistency: {share}%",
      mLineSpacing: "Dominant line spacing: {spacing}× ({share}% consistent)",
      mAlignConsistency: "Paragraph alignment: {align} ({share}%)",
      mRtlConsistency: "Arabic RTL direction: {share}% properly set",
      mEmptyRatio: "Empty paragraphs: {count} ({share}% • consecutive Enter runs: {runs})",
      mHeadingsDetail: "Styled headings: {real} • unstyled manual headings: {fake}",
      mPdfHeadingsDetail: "Detected visual headings: {real} • PDF outline: {outline}",
      mParaBalance: "Avg paragraph length: {avg} words (long >150: {long} • very short: {short})",
      mRichElements: "Tables: {tables} • Images: {images} • Footnotes: {footnotes}",
      mPdfDensity: "Avg words/page: {avg} • long text blocks: {long}",
      mSpacesDetail: "Double/extra spaces: {double} • leading/trailing line spaces: {edge}",
      mPunctDetail: "Punctuation spacing issues: {punct} • mixed AR/EN punctuation: {mixed}",
      mQualityDetail: "Repeated consecutive words: {dup} • corrupted/odd glyphs: {odd}",
      mScannedOnly: "Scanned image PDF — no text layer available to inspect fonts or punctuation.",

      alignJustify: "Justified",
      alignRight: "Right",
      alignLeft: "Left",
      alignCenter: "Centered",
      alignMixed: "Mixed",

      goodMargins: "Balanced page margins suitable for academic print (avg {avg} cm).",
      goodPageSize: "Uniform page dimensions across the document ({size}).",
      goodPageNums: "Headers/footers and page numbering are properly configured.",
      goodFontConsistency: "Strong body font consistency: {font} covers {share}% of body text.",
      goodSizeConsistency: "Strong body font size consistency: {size} pt covers {share}% of body text.",
      goodColorConsistency: "Clean, uniform body text color ({share}%).",
      goodLineSpacing: "Consistent line spacing ({spacing}× across {share}% of paragraphs).",
      goodAlignment: "Uniform paragraph alignment ({align} across {share}%).",
      goodRtl: "Arabic paragraph RTL direction is set properly ({share}%).",
      goodNoBlank: "No repeated empty paragraphs disrupting spacing.",
      goodHeadings: "Well-structured styled headings ({count}) with proper hierarchy.",
      goodToc: "Document includes an automatic Table of Contents or PDF outline.",
      goodParaBalance: "Well-balanced paragraph lengths (average {avg} words per paragraph).",
      goodCleanText: "Very clean text with minimal spacing, punctuation, or encoding errors.",
      goodPdfTextLayer: "Selectable text layer present on all {pages} inspected pages.",
      noStrengths: "No major strengths were detected in this scan.",

      issueEmpty: "No text could be extracted; the file may be empty or damaged.",
      issueShort: "Content is very short ({words} words) — verify the document is complete.",
      issueMarginNarrow: "Some margins are too narrow (minimum {min} cm; 2–3 cm recommended).",
      issueMarginWide: "Some margins are excessively wide (maximum {max} cm).",
      issueMarginInconsistent: "Margins vary across sections or pages (drift of {diff} cm).",
      issuePageSizeMixed: "Inconsistent page sizes or orientations ({count} distinct layouts).",
      issueNoPageNums: "No page numbering detected despite multi-page content.",
      issueFontInconsistent:
        "Mixed body fonts ({count} families; dominant {font} covers only {share}%).",
      issueSizeInconsistent:
        "Inconsistent body font sizes ({count} sizes; dominant {size} pt covers only {share}%).",
      issueSizeRange: "Dominant body font size ({size} pt) is outside typical academic range (11–14 pt).",
      issueColorMixed: "Multiple body text colors detected ({share}% uniform — often copy-paste residue).",
      issueLineSpacingInconsistent:
        "Inconsistent line spacing across body paragraphs (dominant {spacing}× covers only {share}%).",
      issueLineSpacingTight: "Line spacing is cramped ({spacing}×); 1.15–1.5× is recommended.",
      issueLineSpacingLoose: "Line spacing is overly loose ({spacing}×).",
      issueAlignInconsistent: "Inconsistent body paragraph alignment (dominant alignment is only {share}%).",
      issueRtlMissing:
        "Arabic RTL direction issue: {bad} of {total} Arabic paragraphs lack right-to-left (BiDi) direction.",
      issueBlank:
        "Repeated empty paragraphs: {count} ({share}% of paragraphs) with {runs} consecutive Enter blocks.",
      issueSoftBreaks: "Excessive manual line breaks (Shift+Enter): {count} occurrences.",
      issueFakeHeadings:
        "Detected {count} manually styled headings (bold/large Normal text) instead of Heading styles — breaks automatic TOC.",
      issueNoHeadings: "No clear headings detected to organize the document into sections.",
      issueHeadingSkip: "Skipped heading hierarchy levels (e.g., H1 directly to H3) in {count} place(s).",
      issueHeadingSparse: "Few headings relative to document length ({headings} for {words} words).",
      issueLongPara: "Overly long paragraphs (>150 words): {count} (longest is {max} words) — consider splitting.",
      issueShortPara: "Fragmented prose: {share}% of body paragraphs are very short (<12 words).",
      issueNoToc: "Long document ({words} words) with no automatic Table of Contents detected.",
      issueDoubleSpaces: "Double or extra spaces between words: {count} occurrences.",
      issueEdgeSpaces: "Unintended leading or trailing spaces on paragraphs/lines: {count} occurrences.",
      issuePunctSpaces: "Spacing errors before or after punctuation marks: {count} occurrences.",
      issueMixedPunct: "English punctuation (, ; ?) used inside Arabic text instead of (، ؛ ؟): {count} occurrences.",
      issueDupWords: "Repeated consecutive words (e.g. 'the the'): {count} occurrences.",
      issueOddSymbols: "Unreadable or corrupted characters (possible font encoding issue): {count} occurrences.",
      issueScanned:
        "This PDF is a scanned image without a text layer; fonts and punctuation cannot be checked. Needs OCR or manual review.",
      issuePartialScan: "{count} of {total} inspected pages have no selectable text layer.",
      issuePdfOrphanPages: "Sharp text-density imbalance across pages ({count} sparse/near-empty pages).",
      noIssues: "No major formatting issues detected — the document looks clean and consistent.",

      copyTitle: "Precision Formatting & Structure Report",
      copyScore: "Overall score",
      copyAxes: "5-Axis Breakdown",
      copyFooter:
        "Note: this check inspects real formatting inside your browser and does not replace final manual academic review.",
      copyDone: "Full report copied.",
      copyFail: "Could not copy — please try again.",

      waGreeting: "Hello Mr. Karim,",
      waIntro: "I checked my file with the precision formatting checker and would like to request formatting / review.",
      waFile: "File",
      waType: "Type",
      waScore: "Formatting score",
      waNoResult: "I have a question about formatting and checking a Word/PDF file.",

      errType: "Unsupported format. Choose a .docx or .pdf file only. (Legacy .doc files are not supported.)",
      errSize: "The file is larger than 25 MB. Choose a smaller file.",
      errEmpty: "The file is empty or cannot be read.",
      errFileChanged:
        "The file was modified on your device after selection. Remove it and re-select the updated version to scan.",
      errCorrupt:
        "The file is damaged or its format does not match its extension. Check the file and try again.",
      errPdfPassword: "The PDF is password-protected. Remove the protection and try again.",
      errPdfCorrupt: "Could not read the PDF. Make sure it is valid and not password-protected.",
      errDocxCorrupt: "Could not read the Word file. Make sure it is a valid, undamaged .docx file.",
      errLib: "Could not load the checking library from the internet. Check your connection and reload the page.",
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
    previousResult: null,
    hideCompare: false,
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
    els.compareBanner = document.getElementById("compareBanner");
    els.compareContent = document.getElementById("compareContent");
    els.compareClose = document.getElementById("compareClose");
    els.scoreCard = document.getElementById("scoreCard");
    els.scoreValue = document.getElementById("scoreValue");
    els.scoreBar = document.getElementById("scoreBar");
    els.scoreBadge = document.getElementById("scoreBadge");
    els.modePill = document.getElementById("modePill");
    els.statsGrid = document.getElementById("statsGrid");
    els.axesSection = document.getElementById("axesSection");
    els.axesGrid = document.getElementById("axesGrid");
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

  function formatNumber(value, decimals) {
    const number = Number(value) || 0;
    const opts =
      typeof decimals === "number"
        ? { minimumFractionDigits: decimals, maximumFractionDigits: decimals }
        : { maximumFractionDigits: 1 };
    return new Intl.NumberFormat(state.lang === "ar" ? "ar-EG" : "en-US", opts).format(number);
  }

  function formatScore(value) {
    const rounded = round1(clamp(Number(value) || 0, 0, 100));
    const isWhole = Math.abs(rounded - Math.round(rounded)) < 0.05;
    return formatNumber(rounded, isWhole ? 0 : 1);
  }

  function formatFileSize(bytes) {
    const size = Number(bytes) || 0;
    if (size < 1024 * 1024) {
      return formatNumber(Math.max(1, Math.round(size / 1024)), 0) + " " + t("unitKB");
    }
    const mb = Math.round((size / (1024 * 1024)) * 10) / 10;
    return formatNumber(mb, 1) + " " + t("unitMB");
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function round1(value) {
    return Math.round((Number(value) || 0) * 10) / 10;
  }

  function round2(value) {
    return Math.round((Number(value) || 0) * 100) / 100;
  }

  /**
   * خصم نسبي مستمر بدون قفزات حادة:
   * - إذا كانت القيمة <= safeMax فالخصم = 0
   * - تزداد تدريجيًا حتى تصل إلى maxPenalty عند fullAt
   */
  function smoothPenalty(value, safeMax, fullAt, maxPenalty) {
    if (value <= safeMax || maxPenalty <= 0) return 0;
    if (fullAt <= safeMax) return maxPenalty;
    const progress = clamp((value - safeMax) / (fullAt - safeMax), 0, 1);
    return maxPenalty * Math.pow(progress, 0.85);
  }

  function median(arr) {
    if (!arr || !arr.length) return 0;
    const sorted = arr.slice().sort(function (a, b) {
      return a - b;
    });
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  }

  function topWeightedEntry(map) {
    let bestKey = null;
    let bestVal = 0;
    let total = 0;
    Object.keys(map).forEach(function (k) {
      const v = map[k] || 0;
      total += v;
      if (v > bestVal) {
        bestVal = v;
        bestKey = k;
      }
    });
    return {
      key: bestKey,
      value: bestVal,
      total: total,
      share: total > 0 ? bestVal / total : 1,
      count: Object.keys(map).filter(function (k) {
        return map[k] > 0;
      }).length,
    };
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
        /* التخزين غير متاح */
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
    if (state.result) {
      state.previousResult = state.result;
    }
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
    els.fileMeta.textContent = t(typeKeyFor(ext)) + " • " + formatFileSize(state.file.size);
    els.scanBtn.disabled = state.busy;
  }

  function removeSelectedFile() {
    if (state.busy) return;
    if (state.result) {
      state.previousResult = state.result;
    }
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
     التحقق من توقيع الملف ومعالجة الأخطاء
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
    const name = String((error && error.name) || "");
    const message = String((error && error.message) || "");
    if (name === "NotReadableError" || /could not be read|permission|not readable/i.test(message)) {
      return t("errFileChanged");
    }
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
     فحص نظافة النص والترقيم (مشترك بين Word و PDF)
     ========================================================================== */
  function analyzeTextHygiene(lines, fullText, isArabicDominant) {
    const cleanText = String(fullText || "");
    const words = (cleanText.trim().match(/\S+/g) || []).length;

    let doubleSpaces = 0;
    let edgeSpaces = 0;
    let spaceBeforePunct = 0;
    let missingSpaceAfterPunct = 0;
    let mixedPunct = 0;
    let duplicateWords = 0;
    let oddSymbols = 0;

    (lines || []).forEach(function (rawLine) {
      if (!rawLine) return;
      const line = String(rawLine);
      const trimmed = line.trim();
      if (!trimmed) return;

      // فراغات غير مقصودة في البداية أو النهاية (أكثر من مسافة واحدة أو مسافة في النهاية)
      if (/^[ \t]{2,}/.test(line) || /[ \t]+$/.test(line)) {
        edgeSpaces += 1;
      }

      // مسافات مزدوجة أو أكثر داخل السطر (مع استثناء فراغات الجداول الناتجة عن tab واحد)
      const inner = trimmed;
      doubleSpaces += (inner.match(/ {2,}/g) || []).length;

      // مسافة قبل علامة الترقيم (مع استثناء النقاط المتتالية ... أو المعادلات)
      spaceBeforePunct += (inner.match(/[^\s.][ \t]+([,،؛:?!؟]|\.(?!\.))/g) || []).length;

      // غياب مسافة بعد الفاصلة/الفاصلة المنقوطة/علامة الاستفهام (استثناء الأرقام والروابط)
      const noUrls = inner.replace(/https?:\/\/\S+|www\.\S+|\S+@\S+/gi, "");
      missingSpaceAfterPunct += (
        noUrls.match(/([،؛؟?!]|,(?!\d))(?=[\u0600-\u06FFA-Za-z])/g) || []
      ).length;

      // خلط علامات ترقيم إنجليزية داخل نص عربي
      if (isArabicDominant || ARABIC_CHAR_RE.test(inner)) {
        mixedPunct += (
          noUrls.match(/[\u0600-\u06FF]\s*[,;?]|[,;?]\s*[\u0600-\u06FF]/g) || []
        ).length;
      }

      // كلمات مكررة متتالية (بطول حرفين على الأقل)
      const tokens = inner.split(/\s+/);
      for (let i = 1; i < tokens.length; i += 1) {
        const prev = tokens[i - 1].replace(/^[^\u0600-\u06FFA-Za-z0-9]+|[^\u0600-\u06FFA-Za-z0-9]+$/g, "").toLowerCase();
        const curr = tokens[i].replace(/^[^\u0600-\u06FFA-Za-z0-9]+|[^\u0600-\u06FFA-Za-z0-9]+$/g, "").toLowerCase();
        if (prev.length >= 2 && prev === curr && !/^\d+$/.test(prev)) {
          duplicateWords += 1;
        }
      }

      // رموز تالفة أو محارف تحكم أو رموز PUA ناتجة عن تلف الخط في PDF
      oddSymbols += (
        line.match(/[\uFFFD\u0000-\u0008\u000B\u000C\u000E-\u001F\uE000-\uF8FF]/g) || []
      ).length;
    });

    const punctIssues = spaceBeforePunct + missingSpaceAfterPunct;
    const totalHygieneIssues =
      doubleSpaces + edgeSpaces + punctIssues + mixedPunct + duplicateWords + oddSymbols;

    // حساب الدرجة المستمرة لمحور نظافة النص (15 نقطة) بمعدل لكل 1000 كلمة
    const per1kFactor = words > 0 ? 1000 / Math.max(words, 80) : 1;
    let hygieneScore = 15;
    if (words === 0) {
      hygieneScore = 0;
    } else {
      hygieneScore -= smoothPenalty(doubleSpaces * per1kFactor, 0, 35, 3.8);
      hygieneScore -= smoothPenalty(edgeSpaces * per1kFactor, 0, 30, 1.8);
      hygieneScore -= smoothPenalty(punctIssues * per1kFactor, 0, 40, 3.6);
      hygieneScore -= smoothPenalty(mixedPunct * per1kFactor, 0, 25, 2.0);
      hygieneScore -= smoothPenalty(duplicateWords * per1kFactor, 0, 12, 1.5);
      hygieneScore -= smoothPenalty(oddSymbols * per1kFactor, 0, 15, 3.8);
      // تأثير طفيف مباشر حتى لو الملف طويل جدًا وبه خطأ واحد أو اثنان
      if (doubleSpaces > 0) hygieneScore -= Math.min(0.6, doubleSpaces * 0.08);
      if (punctIssues > 0) hygieneScore -= Math.min(0.6, punctIssues * 0.08);
      if (oddSymbols > 0) hygieneScore -= Math.min(1.5, oddSymbols * 0.25);
      hygieneScore = clamp(round1(hygieneScore), 0, 15);
    }

    return {
      doubleSpaces: doubleSpaces,
      edgeSpaces: edgeSpaces,
      punctIssues: punctIssues,
      mixedPunct: mixedPunct,
      duplicateWords: duplicateWords,
      oddSymbols: oddSymbols,
      totalIssues: totalHygieneIssues,
      score: hygieneScore,
    };
  }

  /* ==========================================================================
     أدوات قراءة XML لملفات Word (.docx OOXML)
     ========================================================================== */
  function getAttr(el, localName) {
    if (!el || !el.attributes) return null;
    for (let i = 0; i < el.attributes.length; i += 1) {
      const attr = el.attributes[i];
      if (attr.localName === localName || attr.name === localName) {
        return attr.value;
      }
    }
    return null;
  }

  function childByLocal(parent, localName) {
    if (!parent || !parent.childNodes) return null;
    for (let i = 0; i < parent.childNodes.length; i += 1) {
      const node = parent.childNodes[i];
      if (node.nodeType === 1 && node.localName === localName) return node;
    }
    return null;
  }

  function childrenByLocal(parent, localName) {
    const result = [];
    if (!parent || !parent.childNodes) return result;
    for (let i = 0; i < parent.childNodes.length; i += 1) {
      const node = parent.childNodes[i];
      if (node.nodeType === 1 && node.localName === localName) result.push(node);
    }
    return result;
  }

  function hasDescendantLocal(parent, localNames) {
    if (!parent || !parent.getElementsByTagName) return false;
    const all = parent.getElementsByTagName("*");
    for (let i = 0; i < all.length; i += 1) {
      if (localNames.indexOf(all[i].localName) !== -1) return true;
    }
    return false;
  }

  function parseXml(xmlText) {
    if (!xmlText) return null;
    const doc = new DOMParser().parseFromString(xmlText, "application/xml");
    if (doc.getElementsByTagName("parsererror").length) return null;
    return doc;
  }

  function normalizeColor(val) {
    if (!val) return null;
    const c = String(val).trim().toLowerCase().replace(/^#/, "");
    if (!c || c === "auto" || c === "000000" || c === "0d0d0d" || c === "111111" || c === "1a1a1a") {
      return "black";
    }
    return c;
  }

  function parseBoolFlag(el) {
    if (!el) return null;
    const val = getAttr(el, "val");
    if (val === null) return true;
    return val !== "0" && val !== "false" && val !== "off";
  }

  function parseThemeFonts(themeDoc) {
    const theme = {
      majorLatin: null,
      majorCs: null,
      minorLatin: null,
      minorCs: null,
    };
    if (!themeDoc) return theme;
    const all = themeDoc.getElementsByTagName("*");
    for (let i = 0; i < all.length; i += 1) {
      const el = all[i];
      if (el.localName === "majorFont" || el.localName === "minorFont") {
        const isMajor = el.localName === "majorFont";
        const latin = childByLocal(el, "latin");
        const cs = childByLocal(el, "cs");
        let arabFont = null;
        const fonts = childrenByLocal(el, "font");
        for (let j = 0; j < fonts.length; j += 1) {
          if (getAttr(fonts[j], "script") === "Arab") {
            arabFont = getAttr(fonts[j], "typeface");
            break;
          }
        }
        const latinFace = latin ? getAttr(latin, "typeface") : null;
        const csFace = (cs && getAttr(cs, "typeface")) || arabFont || latinFace;
        if (isMajor) {
          if (latinFace) theme.majorLatin = latinFace;
          if (csFace) theme.majorCs = csFace;
        } else {
          if (latinFace) theme.minorLatin = latinFace;
          if (csFace) theme.minorCs = csFace;
        }
      }
    }
    return theme;
  }

  function resolveThemeToken(token, theme) {
    if (!token) return null;
    const tLow = String(token).toLowerCase();
    if (tLow.indexOf("majorbidi") !== -1) return theme.majorCs || theme.majorLatin || "Theme Major";
    if (tLow.indexOf("minorbidi") !== -1) return theme.minorCs || theme.minorLatin || "Theme Minor";
    if (tLow.indexOf("major") !== -1) return theme.majorLatin || "Theme Major";
    if (tLow.indexOf("minor") !== -1) return theme.minorLatin || "Theme Minor";
    return null;
  }

  function extractRPr(rPrEl, theme) {
    const out = {};
    if (!rPrEl) return out;

    const rStyle = childByLocal(rPrEl, "rStyle");
    if (rStyle) out.rStyle = getAttr(rStyle, "val");

    const rFonts = childByLocal(rPrEl, "rFonts");
    if (rFonts) {
      const ascii = getAttr(rFonts, "ascii") || resolveThemeToken(getAttr(rFonts, "asciiTheme"), theme);
      const hAnsi = getAttr(rFonts, "hAnsi") || resolveThemeToken(getAttr(rFonts, "hAnsiTheme"), theme);
      const cs = getAttr(rFonts, "cs") || resolveThemeToken(getAttr(rFonts, "cstheme"), theme);
      if (ascii) out.asciiFont = ascii;
      if (hAnsi) out.hAnsiFont = hAnsi;
      if (cs) out.csFont = cs;
    }

    const sz = childByLocal(rPrEl, "sz");
    if (sz) {
      const val = parseFloat(getAttr(sz, "val"));
      if (val > 0) out.sz = val / 2;
    }

    const szCs = childByLocal(rPrEl, "szCs");
    if (szCs) {
      const val = parseFloat(getAttr(szCs, "val"));
      if (val > 0) out.szCs = val / 2;
    }

    const b = childByLocal(rPrEl, "b");
    const bCs = childByLocal(rPrEl, "bCs");
    if (b) out.bold = parseBoolFlag(b);
    if (bCs) out.boldCs = parseBoolFlag(bCs);

    const color = childByLocal(rPrEl, "color");
    if (color) {
      const c = normalizeColor(getAttr(color, "val"));
      if (c) out.color = c;
    }

    const rtl = childByLocal(rPrEl, "rtl");
    if (rtl) out.rtl = parseBoolFlag(rtl);

    return out;
  }

  function extractPPr(pPrEl, theme) {
    const out = {};
    if (!pPrEl) return out;

    const pStyle = childByLocal(pPrEl, "pStyle");
    if (pStyle) out.pStyle = getAttr(pStyle, "val");

    const jc = childByLocal(pPrEl, "jc");
    if (jc) out.jc = getAttr(jc, "val");

    const bidi = childByLocal(pPrEl, "bidi");
    if (bidi) out.bidi = parseBoolFlag(bidi);

    const outlineLvl = childByLocal(pPrEl, "outlineLvl");
    if (outlineLvl) {
      const lvl = parseInt(getAttr(outlineLvl, "val"), 10);
      if (!isNaN(lvl)) out.outlineLvl = lvl;
    }

    const spacing = childByLocal(pPrEl, "spacing");
    if (spacing) {
      const line = parseFloat(getAttr(spacing, "line"));
      const lineRule = getAttr(spacing, "lineRule") || "auto";
      const before = parseFloat(getAttr(spacing, "before"));
      const after = parseFloat(getAttr(spacing, "after"));
      if (!isNaN(line) && line > 0) {
        out.line = line;
        out.lineRule = lineRule;
      }
      if (!isNaN(before)) out.before = before / 20;
      if (!isNaN(after)) out.after = after / 20;
    }

    const numPr = childByLocal(pPrEl, "numPr");
    if (numPr) out.isList = true;

    const rPr = childByLocal(pPrEl, "rPr");
    if (rPr) out.rPr = extractRPr(rPr, theme);

    return out;
  }

  function parseStylesDoc(stylesDoc, theme) {
    const defaults = { rPr: {}, pPr: {} };
    const stylesMap = {};
    let defaultParaStyleId = "Normal";

    if (!stylesDoc) {
      return { defaults: defaults, stylesMap: stylesMap, defaultParaStyleId: defaultParaStyleId };
    }

    const docDefaults = childByLocal(stylesDoc.documentElement, "docDefaults");
    if (docDefaults) {
      const rPrDef = childByLocal(docDefaults, "rPrDefault");
      if (rPrDef) {
        const rPr = childByLocal(rPrDef, "rPr");
        if (rPr) defaults.rPr = extractRPr(rPr, theme);
      }
      const pPrDef = childByLocal(docDefaults, "pPrDefault");
      if (pPrDef) {
        const pPr = childByLocal(pPrDef, "pPr");
        if (pPr) defaults.pPr = extractPPr(pPr, theme);
      }
    }

    const styles = childrenByLocal(stylesDoc.documentElement, "style");
    styles.forEach(function (st) {
      const styleId = getAttr(st, "styleId");
      if (!styleId) return;
      const type = getAttr(st, "type") || "";
      const isDefault = getAttr(st, "default") === "1";
      const nameEl = childByLocal(st, "name");
      const name = nameEl ? getAttr(nameEl, "val") || styleId : styleId;
      const basedOnEl = childByLocal(st, "basedOn");
      const basedOn = basedOnEl ? getAttr(basedOnEl, "val") : null;
      const pPrEl = childByLocal(st, "pPr");
      const rPrEl = childByLocal(st, "rPr");

      if (type === "paragraph" && isDefault) {
        defaultParaStyleId = styleId;
      }

      stylesMap[styleId] = {
        id: styleId,
        type: type,
        name: name,
        basedOn: basedOn,
        pPr: extractPPr(pPrEl, theme),
        rPr: extractRPr(rPrEl, theme),
      };
    });

    const resolvedCache = {};

    function resolveStyle(styleId) {
      if (!styleId || !stylesMap[styleId]) {
        return { pPr: Object.assign({}, defaults.pPr), rPr: Object.assign({}, defaults.rPr), name: "" };
      }
      if (resolvedCache[styleId]) return resolvedCache[styleId];

      const chain = [];
      const seen = new Set();
      let cur = styleId;
      while (cur && stylesMap[cur] && !seen.has(cur)) {
        seen.add(cur);
        chain.unshift(stylesMap[cur]);
        cur = stylesMap[cur].basedOn;
      }

      const mergedPPr = Object.assign({}, defaults.pPr);
      const mergedRPr = Object.assign({}, defaults.rPr);
      chain.forEach(function (st) {
        Object.assign(mergedPPr, st.pPr);
        Object.assign(mergedRPr, st.rPr);
      });

      const result = {
        pPr: mergedPPr,
        rPr: mergedRPr,
        name: stylesMap[styleId].name || styleId,
      };
      resolvedCache[styleId] = result;
      return result;
    }

    return {
      defaults: defaults,
      stylesMap: stylesMap,
      defaultParaStyleId: defaultParaStyleId,
      resolveStyle: resolveStyle,
    };
  }

  function detectHeadingLevel(styleId, styleName, outlineLvl) {
    if (typeof outlineLvl === "number" && outlineLvl >= 0 && outlineLvl <= 5) {
      return outlineLvl + 1;
    }
    const candidates = [String(styleId || ""), String(styleName || "")];
    for (let i = 0; i < candidates.length; i += 1) {
      const s = candidates[i].trim();
      const m = s.match(/^(?:heading|العنوان|عنوان)\s*([1-6])$/i);
      if (m) return parseInt(m[1], 10);
      if (/^(?:heading|title|subtitle|العنوان الرئيسي)/i.test(s)) {
        const digit = s.match(/([1-6])/);
        return digit ? parseInt(digit[1], 10) : 1;
      }
    }
    return 0;
  }

  function normalizeAlignment(jc, isBidi) {
    const val = String(jc || "").toLowerCase();
    if (!val) return isBidi ? "right" : "left";
    if (val === "both" || val === "distribute" || val.indexOf("kashida") !== -1) return "justify";
    if (val === "center") return "center";
    if (val === "right") return "right";
    if (val === "left") return "left";
    if (val === "start") return isBidi ? "right" : "left";
    if (val === "end") return isBidi ? "left" : "right";
    return val;
  }

  function alignmentLabelKey(code) {
    if (code === "justify") return "alignJustify";
    if (code === "right") return "alignRight";
    if (code === "left") return "alignLeft";
    if (code === "center") return "alignCenter";
    return "alignMixed";
  }

  function formatPageSizeName(wCm, hCm) {
    const minD = Math.min(wCm, hCm);
    const maxD = Math.max(wCm, hCm);
    const orient = wCm > hCm ? "Landscape" : "Portrait";
    let paper = round1(wCm) + "×" + round1(hCm) + " cm";
    if (Math.abs(minD - 21.0) <= 0.45 && Math.abs(maxD - 29.7) <= 0.5) paper = "A4";
    else if (Math.abs(minD - 21.59) <= 0.45 && Math.abs(maxD - 27.94) <= 0.5) paper = "Letter";
    else if (Math.abs(minD - 14.8) <= 0.45 && Math.abs(maxD - 21.0) <= 0.5) paper = "A5";
    else if (Math.abs(minD - 17.6) <= 0.5 && Math.abs(maxD - 25.0) <= 0.5) paper = "B5";
    return paper + (wCm > hCm ? " (" + orient + ")" : "");
  }

  function extractParagraphRunsAndText(pEl) {
    const runs = [];
    let fullText = "";
    let softBreaks = 0;
    let hasPageBreak = false;
    let hasVisualObject = false;
    let hasFieldCode = false;
    let hasTocInstr = false;

    function walk(node, inDeleted) {
      if (!node || node.nodeType !== 1) return;
      const name = node.localName;
      if (name === "del" || name === "moveFrom") return;
      if (name === "pPr") return;
      if (name === "AlternateContent") {
        hasVisualObject = true;
        const choice = childByLocal(node, "Choice") || childByLocal(node, "Fallback");
        if (choice) walk(choice, inDeleted);
        return;
      }
      if (name === "drawing" || name === "pict" || name === "object") {
        hasVisualObject = true;
        const txbxList = node.getElementsByTagName("*");
        for (let tIdx = 0; tIdx < txbxList.length; tIdx += 1) {
          if (txbxList[tIdx].localName === "txbxContent") {
            walk(txbxList[tIdx], inDeleted);
          }
        }
        return;
      }
      if (name === "fldSimple") {
        hasFieldCode = true;
        const instr = getAttr(node, "instr") || "";
        if (/\bTOC\b/i.test(instr)) hasTocInstr = true;
      }
      if (name === "r") {
        const rPrEl = childByLocal(node, "rPr");
        let runText = "";
        for (let i = 0; i < node.childNodes.length; i += 1) {
          const ch = node.childNodes[i];
          if (ch.nodeType !== 1) continue;
          const cn = ch.localName;
          if (cn === "t") {
            runText += ch.textContent || "";
          } else if (cn === "tab") {
            runText += "\t";
          } else if (cn === "br" || cn === "cr") {
            const brType = getAttr(ch, "type");
            if (brType === "page" || brType === "column") {
              hasPageBreak = true;
            } else {
              softBreaks += 1;
              runText += "\n";
            }
          } else if (cn === "instrText") {
            hasFieldCode = true;
            if (/\bTOC\b/i.test(ch.textContent || "")) hasTocInstr = true;
          } else if (cn === "fldChar") {
            hasFieldCode = true;
          } else if (cn === "drawing" || cn === "pict" || cn === "object") {
            hasVisualObject = true;
          }
        }
        if (runText.length > 0) {
          runs.push({ text: runText, rPrEl: rPrEl });
          fullText += runText;
        }
        return;
      }
      for (let i = 0; i < node.childNodes.length; i += 1) {
        walk(node.childNodes[i], inDeleted);
      }
    }

    walk(pEl, false);
    return {
      runs: runs,
      text: fullText,
      softBreaks: softBreaks,
      hasPageBreak: hasPageBreak,
      hasVisualObject: hasVisualObject,
      hasFieldCode: hasFieldCode,
      hasTocInstr: hasTocInstr,
    };
  }

  /* ==========================================================================
     التحليل العميق لملف Word (.docx)
     ========================================================================== */
  async function analyzeDocx(buffer) {
    if (els.statusTitle) els.statusTitle.textContent = t("statusDocx");
    if (els.statusDetail) els.statusDetail.textContent = t("statusDetail");
    setProgress(15);
    await new Promise(function (resolve) {
      window.setTimeout(resolve, 25);
    });

    if (!window.JSZip) {
      if (!window.mammoth) throw fail("errLib");
      return analyzeDocxFallbackMammoth(buffer);
    }

    let zip;
    try {
      zip = await window.JSZip.loadAsync(buffer.slice(0));
    } catch (error) {
      throw fail("errDocxCorrupt");
    }

    const docFile = zip.file("word/document.xml");
    if (!docFile) throw fail("errDocxCorrupt");

    const docXmlText = await docFile.async("string");
    const docXml = parseXml(docXmlText);
    if (!docXml) throw fail("errDocxCorrupt");

    setProgress(35);

    // قراءة الأنماط والثيم
    const stylesFile = zip.file("word/styles.xml");
    const stylesXml = stylesFile ? parseXml(await stylesFile.async("string")) : null;
    const themeFile = zip.file("word/theme/theme1.xml");
    const themeXml = themeFile ? parseXml(await themeFile.async("string")) : null;
    const theme = parseThemeFonts(themeXml);
    const stylesInfo = parseStylesDoc(stylesXml, theme);

    // فحص الترويسات والتذييلات وترقيم الصفحات
    let hasHeaderFooter = false;
    let hasPageNumbers = false;
    const hfPaths = Object.keys(zip.files).filter(function (path) {
      return /^word\/(header|footer)\d*\.xml$/i.test(path);
    });
    for (let i = 0; i < hfPaths.length; i += 1) {
      const hfXml = parseXml(await zip.file(hfPaths[i]).async("string"));
      if (!hfXml) continue;
      const allHf = hfXml.getElementsByTagName("*");
      let hfText = "";
      for (let j = 0; j < allHf.length; j += 1) {
        const el = allHf[j];
        if (el.localName === "t") hfText += el.textContent || "";
        if (el.localName === "pgNum") hasPageNumbers = true;
        if (el.localName === "instrText" && /\bPAGE\b/i.test(el.textContent || "")) {
          hasPageNumbers = true;
        }
        if (el.localName === "fldSimple" && /\bPAGE\b/i.test(getAttr(el, "instr") || "")) {
          hasPageNumbers = true;
        }
        if (el.localName === "drawing" || el.localName === "pict") hasHeaderFooter = true;
      }
      if (hfText.trim().length > 0) hasHeaderFooter = true;
    }

    // فحص الحواشي السفلية والختامية
    let footnotesCount = 0;
    const noteFiles = ["word/footnotes.xml", "word/endnotes.xml"];
    for (let i = 0; i < noteFiles.length; i += 1) {
      const nf = zip.file(noteFiles[i]);
      if (!nf) continue;
      const nXml = parseXml(await nf.async("string"));
      if (!nXml) continue;
      const notes = nXml.getElementsByTagName("*");
      for (let j = 0; j < notes.length; j += 1) {
        if (notes[j].localName === "footnote" || notes[j].localName === "endnote") {
          const id = parseInt(getAttr(notes[j], "id"), 10);
          if (!isNaN(id) && id > 0) footnotesCount += 1;
        }
      }
    }

    setProgress(55);

    const body = childByLocal(docXml.documentElement, "body");
    if (!body) throw fail("errDocxCorrupt");

    // تجميع الأقسام (الهوامش ومقاسات الصفحة) والفقرات والجداول
    const sections = [];
    const bodyParagraphs = [];
    const allTextLines = [];
    let allWords = 0;
    let totalArabicChars = 0;
    let totalLatinChars = 0;
    let tableCount = 0;
    let imageCount = 0;
    let emptyParagraphs = 0;
    let consecutiveEmptyRun = 0;
    let consecutiveEmptyBlocks = 0;
    let totalSoftBreaks = 0;
    let hasToc = false;

    function recordSectPr(sectPrEl) {
      if (!sectPrEl) return;
      const pgSz = childByLocal(sectPrEl, "pgSz");
      const pgMar = childByLocal(sectPrEl, "pgMar");
      const pgNumType = childByLocal(sectPrEl, "pgNumType");
      if (pgNumType) hasPageNumbers = true;
      const w = pgSz ? parseFloat(getAttr(pgSz, "w")) : 11906;
      const h = pgSz ? parseFloat(getAttr(pgSz, "h")) : 16838;
      const top = pgMar ? parseFloat(getAttr(pgMar, "top")) : 1440;
      const bottom = pgMar ? parseFloat(getAttr(pgMar, "bottom")) : 1440;
      const left = pgMar ? parseFloat(getAttr(pgMar, "left")) : 1440;
      const right = pgMar ? parseFloat(getAttr(pgMar, "right")) : 1440;
      sections.push({
        wCm: round2((isNaN(w) ? 11906 : w) / TWIPS_PER_CM),
        hCm: round2((isNaN(h) ? 16838 : h) / TWIPS_PER_CM),
        topCm: round2((isNaN(top) ? 1440 : top) / TWIPS_PER_CM),
        bottomCm: round2((isNaN(bottom) ? 1440 : bottom) / TWIPS_PER_CM),
        leftCm: round2((isNaN(left) ? 1440 : left) / TWIPS_PER_CM),
        rightCm: round2((isNaN(right) ? 1440 : right) / TWIPS_PER_CM),
      });
    }

    function processBodyNodes(container, inTable, inTocSdt) {
      for (let i = 0; i < container.childNodes.length; i += 1) {
        const node = container.childNodes[i];
        if (node.nodeType !== 1) continue;
        const local = node.localName;

        if (local === "sectPr") {
          recordSectPr(node);
          continue;
        }

        if (local === "sdt") {
          const sdtPr = childByLocal(node, "sdtPr");
          let isTocHere = inTocSdt;
          if (sdtPr) {
            const allPr = sdtPr.getElementsByTagName("*");
            for (let k = 0; k < allPr.length; k += 1) {
              if (
                allPr[k].localName === "docPartGallery" &&
                /table of contents/i.test(getAttr(allPr[k], "val") || "")
              ) {
                hasToc = true;
                isTocHere = true;
              }
            }
          }
          const sdtContent = childByLocal(node, "sdtContent");
          if (sdtContent) processBodyNodes(sdtContent, inTable, isTocHere);
          continue;
        }

        if (local === "tbl") {
          tableCount += 1;
          const tblPs = node.getElementsByTagName("*");
          for (let k = 0; k < tblPs.length; k += 1) {
            if (tblPs[k].localName === "p") {
              const info = extractParagraphRunsAndText(tblPs[k]);
              if (info.hasVisualObject) imageCount += 1;
              if (info.hasTocInstr) hasToc = true;
              const trimmed = info.text.trim();
              if (trimmed) {
                allTextLines.push(info.text);
                allWords += (trimmed.match(/\S+/g) || []).length;
                totalArabicChars += (trimmed.match(ARABIC_CHAR_GLOBAL_RE) || []).length;
                totalLatinChars += (trimmed.match(LATIN_CHAR_GLOBAL_RE) || []).length;
              }
            }
          }
          consecutiveEmptyRun = 0;
          continue;
        }

        if (local === "p") {
          const pPrEl = childByLocal(node, "pPr");
          if (pPrEl) {
            const innerSect = childByLocal(pPrEl, "sectPr");
            if (innerSect) recordSectPr(innerSect);
          }

          const info = extractParagraphRunsAndText(node);
          if (info.hasVisualObject) imageCount += 1;
          if (info.hasTocInstr) hasToc = true;
          totalSoftBreaks += info.softBreaks;

          const trimmed = info.text.trim();
          if (!trimmed) {
            if (!inTable && !info.hasVisualObject && !info.hasPageBreak && !info.hasFieldCode && !(pPrEl && childByLocal(pPrEl, "sectPr"))) {
              emptyParagraphs += 1;
              consecutiveEmptyRun += 1;
              if (consecutiveEmptyRun === 2) consecutiveEmptyBlocks += 1;
            } else {
              consecutiveEmptyRun = 0;
            }
            continue;
          }

          consecutiveEmptyRun = 0;
          allTextLines.push(info.text);

          const wordCount = (trimmed.match(/\S+/g) || []).length;
          const arCount = (trimmed.match(ARABIC_CHAR_GLOBAL_RE) || []).length;
          const latCount = (trimmed.match(LATIN_CHAR_GLOBAL_RE) || []).length;
          allWords += wordCount;
          totalArabicChars += arCount;
          totalLatinChars += latCount;

          // خصائص الفقرة الفعالة
          const directPPr = extractPPr(pPrEl, theme);
          const styleId = directPPr.pStyle || stylesInfo.defaultParaStyleId;
          const resolvedStyle = stylesInfo.resolveStyle(styleId);
          const effPPr = Object.assign({}, resolvedStyle.pPr, directPPr);
          const baseRPr = Object.assign({}, resolvedStyle.rPr, directPPr.rPr || {});

          const headingLevel = inTocSdt
            ? 0
            : detectHeadingLevel(styleId, resolvedStyle.name, effPPr.outlineLvl);

          const isList = Boolean(effPPr.isList);
          const isTocStyle = /^toc\s*\d*$/i.test(styleId) || /^toc\s*\d*$/i.test(resolvedStyle.name);
          if (isTocStyle) hasToc = true;

          // تحليل كل Run داخل الفقرة
          const runStats = [];
          let paraBoldChars = 0;
          let paraChars = 0;
          let paraWeightedSize = 0;
          let paraHasRunRtl = false;

          info.runs.forEach(function (run) {
            const cleaned = run.text.replace(/\s+/g, "");
            if (!cleaned.length) return;
            const directRPr = extractRPr(run.rPrEl, theme);
            const charStyleRPr = directRPr.rStyle ? stylesInfo.resolveStyle(directRPr.rStyle).rPr : {};
            const effRPr = Object.assign({}, baseRPr, charStyleRPr, directRPr);

            const runIsAr = ARABIC_CHAR_RE.test(cleaned);
            const fontName = runIsAr
              ? effRPr.csFont || effRPr.hAnsiFont || effRPr.asciiFont || theme.minorCs || "Default"
              : effRPr.asciiFont || effRPr.hAnsiFont || effRPr.csFont || theme.minorLatin || "Default";
            const fontSize = round1(
              runIsAr
                ? effRPr.szCs || effRPr.sz || 11
                : effRPr.sz || effRPr.szCs || 11
            );
            const isBold = Boolean(runIsAr ? (effRPr.boldCs !== undefined ? effRPr.boldCs : effRPr.bold) : effRPr.bold);
            const color = effRPr.color || "black";
            if (effRPr.rtl) paraHasRunRtl = true;

            const weight = cleaned.length;
            paraChars += weight;
            if (isBold) paraBoldChars += weight;
            paraWeightedSize += fontSize * weight;

            runStats.push({
              font: fontName,
              size: fontSize,
              bold: isBold,
              color: color,
              weight: weight,
              isAr: runIsAr,
            });
          });

          const avgSize = paraChars > 0 ? round1(paraWeightedSize / paraChars) : 11;
          const boldRatio = paraChars > 0 ? paraBoldChars / paraChars : 0;

          // تباعد الأسطر الفعّال
          let lineMult = 1.15;
          if (effPPr.line) {
            if (!effPPr.lineRule || effPPr.lineRule === "auto") {
              lineMult = Math.round((effPPr.line / 240) * 20) / 20;
            } else {
              const pts = effPPr.line / 20;
              lineMult = Math.round((pts / Math.max(avgSize, 8)) * 20) / 20;
            }
          }

          const hasBidi = effPPr.bidi === true;
          const alignment = normalizeAlignment(effPPr.jc, hasBidi || paraHasRunRtl);

          if (!inTable && !inTocSdt && !isTocStyle) {
            bodyParagraphs.push({
              text: trimmed,
              words: wordCount,
              chars: paraChars,
              arCount: arCount,
              latCount: latCount,
              headingLevel: headingLevel,
              isList: isList,
              runs: runStats,
              avgSize: avgSize,
              boldRatio: boldRatio,
              lineMult: lineMult,
              alignment: alignment,
              hasBidi: hasBidi,
              hasRunRtl: paraHasRunRtl,
            });
          }
        }
      }
    }

    processBodyNodes(body, false, false);
    setProgress(75);

    const isArabicDoc = totalArabicChars > totalLatinChars * 0.6 && totalArabicChars >= 30;
    const contentParagraphs = bodyParagraphs.length;

    // ------------------------------------------------------------------------
    // حساب تناسق الخطوط والأحجام والألوان من فقرات المتن (غير العناوين)
    // ------------------------------------------------------------------------
    const bodyFontWeights = {};
    const bodySizeWeights = {};
    const bodyColorWeights = {};
    const proseParagraphs = [];
    const realHeadings = [];

    bodyParagraphs.forEach(function (p) {
      if (p.headingLevel > 0) {
        realHeadings.push(p);
      } else {
        proseParagraphs.push(p);
      }
    });

    // أولاً نحدد الحجم السائد في المتن لنكتشف العناوين اليدوية (Fake Headings) بدقة
    proseParagraphs.forEach(function (p) {
      p.runs.forEach(function (r) {
        bodySizeWeights[String(r.size)] = (bodySizeWeights[String(r.size)] || 0) + r.weight;
      });
    });
    const prelimSize = topWeightedEntry(bodySizeWeights);
    const modalBodySize = prelimSize.key ? parseFloat(prelimSize.key) : 12;

    // اكتشاف العناوين اليدوية (بدون Heading Style) واستثناؤها من تشتت خطوط المتن حتى لا نُعاقب مرتين
    let fakeHeadings = 0;
    const pureBodyParagraphs = [];

    proseParagraphs.forEach(function (p) {
      const endsWithSentencePunct = /[.،؛؟?!…]$/.test(p.text);
      const looksLikeFakeHeading =
        !p.isList &&
        p.words >= 2 &&
        p.words <= 14 &&
        !endsWithSentencePunct &&
        ((p.boldRatio >= 0.85 && p.avgSize >= modalBodySize) || p.avgSize >= modalBodySize + 1.8);

      if (looksLikeFakeHeading) {
        fakeHeadings += 1;
      } else {
        pureBodyParagraphs.push(p);
      }
    });

    const typoSource = pureBodyParagraphs.length >= 2 ? pureBodyParagraphs : proseParagraphs;
    const finalSizeWeights = {};

    typoSource.forEach(function (p) {
      p.runs.forEach(function (r) {
        bodyFontWeights[r.font] = (bodyFontWeights[r.font] || 0) + r.weight;
        finalSizeWeights[String(r.size)] = (finalSizeWeights[String(r.size)] || 0) + r.weight;
        bodyColorWeights[r.color] = (bodyColorWeights[r.color] || 0) + r.weight;
      });
    });

    const domFont = topWeightedEntry(bodyFontWeights);
    const domSize = topWeightedEntry(finalSizeWeights);
    const domColor = topWeightedEntry(bodyColorWeights);
    const dominantBodySize = domSize.key ? parseFloat(domSize.key) : modalBodySize;

    // ------------------------------------------------------------------------
    // المحور 1: إعداد الصفحة والهوامش (15 نقطة)
    // ------------------------------------------------------------------------
    let pageScore = 15;
    let avgMargin = 2.5;
    let minMargin = 2.5;
    let maxMargin = 2.5;
    let marginDrift = 0;
    let pageSizeLabel = "A4";
    let pageLayoutCount = 1;
    let pageLayoutShare = 1;

    if (sections.length > 0) {
      const layoutCounts = {};
      const allMargins = [];
      const topVals = [];
      const leftVals = [];

      sections.forEach(function (s) {
        const key = formatPageSizeName(s.wCm, s.hCm);
        layoutCounts[key] = (layoutCounts[key] || 0) + 1;
        allMargins.push(s.topCm, s.bottomCm, s.leftCm, s.rightCm);
        topVals.push(s.topCm);
        leftVals.push(s.leftCm);
      });

      const domLayout = topWeightedEntry(layoutCounts);
      pageSizeLabel = domLayout.key || "A4";
      pageLayoutCount = domLayout.count;
      pageLayoutShare = domLayout.share;

      avgMargin = round1(
        allMargins.reduce(function (a, b) {
          return a + b;
        }, 0) / allMargins.length
      );
      minMargin = round1(Math.min.apply(null, allMargins));
      maxMargin = round1(Math.max.apply(null, allMargins));

      const topSpread = Math.max.apply(null, topVals) - Math.min.apply(null, topVals);
      const leftSpread = Math.max.apply(null, leftVals) - Math.min.apply(null, leftVals);
      marginDrift = round1(Math.max(topSpread, leftSpread));

      // خصم الهوامش الضيقة أو الواسعة جدًا
      if (minMargin < 1.6) {
        pageScore -= smoothPenalty(1.6 - minMargin, 0, 1.1, 4.5);
      }
      if (maxMargin > 4.2) {
        pageScore -= smoothPenalty(maxMargin - 4.2, 0, 2.5, 3.0);
      }
      // تباين الهوامش بين الأقسام
      if (marginDrift > 0.4) {
        pageScore -= smoothPenalty(marginDrift, 0.4, 2.0, 2.5);
      }
      // تعدد مقاسات الصفحات
      if (pageLayoutCount > 1) {
        pageScore -= smoothPenalty(1 - pageLayoutShare, 0, 0.5, 2.5);
      }
      // ترقيم الصفحات للمستندات المتعددة الصفحات (> 300 كلمة)
      if (allWords > 300 && !hasPageNumbers) {
        pageScore -= smoothPenalty(allWords, 300, 1200, 3.0);
      }
    }
    if (allWords === 0) pageScore = 0;
    pageScore = clamp(round1(pageScore), 0, 15);

    // ------------------------------------------------------------------------
    // المحور 2: تناسق الخطوط والألوان (25 نقطة)
    // ------------------------------------------------------------------------
    let typoScore = 25;
    if (allWords === 0) {
      typoScore = 0;
    } else {
      // تناسق نوع الخط (حتى 10 نقاط)
      typoScore -= smoothPenalty(1 - domFont.share, 0.02, 0.55, 8.5);
      if (domFont.count > 2) {
        typoScore -= smoothPenalty(domFont.count, 2, 7, 2.5);
      }
      // تناسق حجم الخط (حتى 9 نقاط)
      typoScore -= smoothPenalty(1 - domSize.share, 0.02, 0.5, 7.5);
      if (domSize.count > 2) {
        typoScore -= smoothPenalty(domSize.count, 2, 7, 2.0);
      }
      // ملاءمة حجم خط المتن للقراءة الأكاديمية (10–16 pt مقبول، 11–14 مثالي)
      if (dominantBodySize < 10) {
        typoScore -= smoothPenalty(10 - dominantBodySize, 0, 4, 3.0);
      } else if (dominantBodySize > 16) {
        typoScore -= smoothPenalty(dominantBodySize - 16, 0, 8, 3.0);
      }
      // تناسق الألوان (حتى 3.5 نقاط)
      typoScore -= smoothPenalty(1 - domColor.share, 0.02, 0.4, 3.5);
    }
    typoScore = clamp(round1(typoScore), 0, 25);

    // ------------------------------------------------------------------------
    // المحور 3: تنسيق الفقرات والتباعد والاتجاه (25 نقطة)
    // ------------------------------------------------------------------------
    const lineSpacingCounts = {};
    const alignCounts = {};
    let arabicBodyParas = 0;
    let arabicRtlOk = 0;

    pureBodyParagraphs.forEach(function (p) {
      const lsKey = String(p.lineMult);
      lineSpacingCounts[lsKey] = (lineSpacingCounts[lsKey] || 0) + Math.max(1, p.words);
      if (!p.isList) {
        alignCounts[p.alignment] = (alignCounts[p.alignment] || 0) + Math.max(1, p.words);
      }
      if (p.arCount > p.latCount && p.arCount >= 5) {
        arabicBodyParas += 1;
        if (p.hasBidi || p.hasRunRtl) arabicRtlOk += 1;
      }
    });

    const domSpacing = topWeightedEntry(lineSpacingCounts);
    const domAlign = topWeightedEntry(alignCounts);
    const dominantLineSpacing = domSpacing.key ? parseFloat(domSpacing.key) : 1.15;
    const rtlRatio = arabicBodyParas > 0 ? arabicRtlOk / arabicBodyParas : 1;
    const emptyRatio =
      contentParagraphs + emptyParagraphs > 0
        ? emptyParagraphs / (contentParagraphs + emptyParagraphs)
        : 0;

    let layoutScore = 25;
    if (allWords === 0) {
      layoutScore = 0;
    } else {
      // تناسق تباعد الأسطر (حتى 6.5 نقاط)
      layoutScore -= smoothPenalty(1 - domSpacing.share, 0.04, 0.55, 5.5);
      if (dominantLineSpacing < 1.05) {
        layoutScore -= smoothPenalty(1.05 - dominantLineSpacing, 0, 0.25, 2.0);
      } else if (dominantLineSpacing > 2.2) {
        layoutScore -= smoothPenalty(dominantLineSpacing - 2.2, 0, 1.0, 2.0);
      }

      // تناسق محاذاة الفقرات (حتى 5 نقاط)
      if (Object.keys(alignCounts).length > 0) {
        layoutScore -= smoothPenalty(1 - domAlign.share, 0.05, 0.5, 5.0);
      }

      // اتجاه النص العربي RTL (حتى 5 نقاط للملفات العربية)
      if (isArabicDoc && arabicBodyParas >= 2) {
        layoutScore -= smoothPenalty(1 - rtlRatio, 0, 0.65, 5.0);
      }

      // الفقرات الفارغة واستخدام Enter المتتالي (حتى 7 نقاط)
      layoutScore -= smoothPenalty(emptyRatio, 0.02, 0.45, 5.5);
      layoutScore -= smoothPenalty(consecutiveEmptyBlocks, 0, 10, 2.5);

      // فواصل Shift+Enter المفرطة
      if (totalSoftBreaks > 2) {
        layoutScore -= smoothPenalty(totalSoftBreaks, 2, 25, 2.0);
      }
    }
    layoutScore = clamp(round1(layoutScore), 0, 25);

    // ------------------------------------------------------------------------
    // المحور 4: البنية الأكاديمية والعناوين والفقرات (20 نقطة)
    // ------------------------------------------------------------------------
    let headingSkips = 0;
    for (let i = 1; i < realHeadings.length; i += 1) {
      if (realHeadings[i].headingLevel - realHeadings[i - 1].headingLevel > 1) {
        headingSkips += 1;
      }
    }

    const proseWordCounts = pureBodyParagraphs
      .filter(function (p) {
        return !p.isList;
      })
      .map(function (p) {
        return p.words;
      });
    const avgParaWords = proseWordCounts.length
      ? round1(
          proseWordCounts.reduce(function (a, b) {
            return a + b;
          }, 0) / proseWordCounts.length
        )
      : 0;
    const maxParaWords = proseWordCounts.length ? Math.max.apply(null, proseWordCounts) : 0;
    const longParas = proseWordCounts.filter(function (w) {
      return w > 150;
    }).length;
    const shortParas = proseWordCounts.filter(function (w) {
      return w < 12;
    }).length;
    const longParaRatio = proseWordCounts.length ? longParas / proseWordCounts.length : 0;
    const shortParaRatio = proseWordCounts.length ? shortParas / proseWordCounts.length : 0;

    let structureScore = 20;
    if (allWords === 0) {
      structureScore = 0;
    } else {
      // كفاية المحتوى (منحنى ناعم حتى 250 كلمة)
      if (allWords < 250) {
        structureScore -= smoothPenalty(250 - allWords, 0, 230, 5.5);
      }
      // العناوين الرسمية مقابل اليدوية
      if (realHeadings.length === 0) {
        structureScore -= fakeHeadings > 0 ? 4.5 : 5.5;
      } else {
        // تناسب عدد العناوين مع طول الملف للمستندات > 400 كلمة
        const expectedMinHeadings = allWords > 400 ? Math.min(12, Math.floor(allWords / 500)) : 1;
        if (realHeadings.length < expectedMinHeadings) {
          structureScore -= smoothPenalty(
            expectedMinHeadings - realHeadings.length,
            0,
            expectedMinHeadings,
            2.5
          );
        }
      }
      if (fakeHeadings > 0) {
        structureScore -= smoothPenalty(fakeHeadings, 0, 10, 3.8);
      }
      if (headingSkips > 0) {
        structureScore -= smoothPenalty(headingSkips, 0, 5, 2.0);
      }

      // توازن طول الفقرات (طويلة جدًا أو مقطّعة جدًا)
      structureScore -= smoothPenalty(longParaRatio, 0, 0.45, 3.8);
      if (maxParaWords > 220) {
        structureScore -= smoothPenalty(maxParaWords - 220, 0, 250, 1.5);
      }
      if (proseWordCounts.length >= 4 && shortParaRatio > 0.3) {
        structureScore -= smoothPenalty(shortParaRatio, 0.3, 0.85, 3.0);
      }

      // فهرس محتويات تلقائي للمستندات الطويلة (> 1500 كلمة)
      if (allWords > 1500 && !hasToc) {
        structureScore -= 1.8;
      }
    }
    structureScore = clamp(round1(structureScore), 0, 20);

    // ------------------------------------------------------------------------
    // المحور 5: نظافة النص والترقيم (15 نقطة)
    // ------------------------------------------------------------------------
    const hygiene = analyzeTextHygiene(allTextLines, allTextLines.join("\n"), isArabicDoc);

    setProgress(92);

    const totalScore = clamp(
      round1(pageScore + typoScore + layoutScore + structureScore + hygiene.score),
      0,
      100
    );

    // ------------------------------------------------------------------------
    // بناء بطاقات المحاور الـ5
    // ------------------------------------------------------------------------
    const axes = [
      {
        id: "page",
        titleKey: "axisPageTitle",
        weight: 15,
        score: pageScore,
        details: [
          pageLayoutCount > 1
            ? {
                key: "mPageSizeMixed",
                params: { count: pageLayoutCount, share: Math.round(pageLayoutShare * 100) },
              }
            : { key: "mPageSize", params: { size: pageSizeLabel } },
          { key: "mMarginsSummary", params: { avg: avgMargin, min: minMargin } },
          marginDrift > 0.4
            ? { key: "mMarginsInconsistent", params: { diff: marginDrift } }
            : hasHeaderFooter || hasPageNumbers
            ? {
                key: "mHeaderFooterYes",
                params: { pg: hasPageNumbers ? "__KEY__:mPageNumsYes" : "__KEY__:mPageNumsNo" },
              }
            : { key: "mHeaderFooterNo" },
        ],
      },
      {
        id: "typo",
        titleKey: "axisTypoTitle",
        weight: 25,
        score: typoScore,
        details: [
          {
            key: "mFontDominant",
            params: {
              font: domFont.key || "__KEY__:notAvailable",
              share: Math.round(domFont.share * 100),
              count: domFont.count || 1,
            },
          },
          {
            key: "mSizeDominant",
            params: {
              size: dominantBodySize,
              share: Math.round(domSize.share * 100),
              count: domSize.count || 1,
            },
          },
          { key: "mColorConsistency", params: { share: Math.round(domColor.share * 100) } },
        ],
      },
      {
        id: "layout",
        titleKey: "axisLayoutTitle",
        weight: 25,
        score: layoutScore,
        details: [
          {
            key: "mLineSpacing",
            params: {
              spacing: dominantLineSpacing,
              share: Math.round(domSpacing.share * 100),
            },
          },
          {
            key: "mAlignConsistency",
            params: {
              align: "__KEY__:" + alignmentLabelKey(domAlign.key),
              share: Math.round(domAlign.share * 100),
            },
          },
          isArabicDoc && arabicBodyParas >= 1
            ? { key: "mRtlConsistency", params: { share: Math.round(rtlRatio * 100) } }
            : {
                key: "mEmptyRatio",
                params: {
                  count: emptyParagraphs,
                  share: round1(emptyRatio * 100),
                  runs: consecutiveEmptyBlocks,
                },
              },
        ],
      },
      {
        id: "structure",
        titleKey: "axisStructureTitle",
        weight: 20,
        score: structureScore,
        details: [
          { key: "mHeadingsDetail", params: { real: realHeadings.length, fake: fakeHeadings } },
          {
            key: "mParaBalance",
            params: { avg: avgParaWords, long: longParas, short: shortParas },
          },
          {
            key: "mRichElements",
            params: { tables: tableCount, images: imageCount, footnotes: footnotesCount },
          },
        ],
      },
      {
        id: "hygiene",
        titleKey: "axisHygieneTitle",
        weight: 15,
        score: hygiene.score,
        details: [
          {
            key: "mSpacesDetail",
            params: { double: hygiene.doubleSpaces, edge: hygiene.edgeSpaces },
          },
          {
            key: "mPunctDetail",
            params: { punct: hygiene.punctIssues, mixed: hygiene.mixedPunct },
          },
          {
            key: "mQualityDetail",
            params: { dup: hygiene.duplicateWords, odd: hygiene.oddSymbols },
          },
        ],
      },
    ];

    if (isArabicDoc && arabicBodyParas >= 1) {
      axes[2].details.push({
        key: "mEmptyRatio",
        params: {
          count: emptyParagraphs,
          share: round1(emptyRatio * 100),
          runs: consecutiveEmptyBlocks,
        },
      });
    }

    // ------------------------------------------------------------------------
    // نقاط القوة والملاحظات (مرتبة حسب التأثير)
    // ------------------------------------------------------------------------
    const strengths = [];
    const weightedIssues = [];

    if (allWords === 0) {
      weightedIssues.push({ priority: 100, key: "issueEmpty" });
    } else {
      // نقاط القوة
      if (minMargin >= 1.8 && maxMargin <= 4.0 && marginDrift <= 0.4) {
        strengths.push({ key: "goodMargins", params: { avg: avgMargin } });
      }
      if (pageLayoutCount === 1) {
        strengths.push({ key: "goodPageSize", params: { size: pageSizeLabel } });
      }
      if (hasPageNumbers) {
        strengths.push({ key: "goodPageNums" });
      }
      if (domFont.share >= 0.9 && domFont.key) {
        strengths.push({
          key: "goodFontConsistency",
          params: { font: domFont.key, share: Math.round(domFont.share * 100) },
        });
      }
      if (domSize.share >= 0.9) {
        strengths.push({
          key: "goodSizeConsistency",
          params: { size: dominantBodySize, share: Math.round(domSize.share * 100) },
        });
      }
      if (domColor.share >= 0.96) {
        strengths.push({
          key: "goodColorConsistency",
          params: { share: Math.round(domColor.share * 100) },
        });
      }
      if (domSpacing.share >= 0.85 && dominantLineSpacing >= 1.1 && dominantLineSpacing <= 2.0) {
        strengths.push({
          key: "goodLineSpacing",
          params: { spacing: dominantLineSpacing, share: Math.round(domSpacing.share * 100) },
        });
      }
      if (domAlign.share >= 0.85 && domAlign.key) {
        strengths.push({
          key: "goodAlignment",
          params: {
            align: "__KEY__:" + alignmentLabelKey(domAlign.key),
            share: Math.round(domAlign.share * 100),
          },
        });
      }
      if (isArabicDoc && arabicBodyParas >= 2 && rtlRatio >= 0.95) {
        strengths.push({ key: "goodRtl", params: { share: Math.round(rtlRatio * 100) } });
      }
      if (emptyParagraphs <= 1 && consecutiveEmptyBlocks === 0) {
        strengths.push({ key: "goodNoBlank" });
      }
      if (realHeadings.length > 0 && headingSkips === 0 && fakeHeadings === 0) {
        strengths.push({ key: "goodHeadings", params: { count: realHeadings.length } });
      }
      if (hasToc) {
        strengths.push({ key: "goodToc" });
      }
      if (proseWordCounts.length >= 3 && longParas === 0 && shortParaRatio <= 0.3) {
        strengths.push({ key: "goodParaBalance", params: { avg: avgParaWords } });
      }
      if (hygiene.score >= 13.8) {
        strengths.push({ key: "goodCleanText" });
      }

      // الملاحظات المرتبة حسب الأولوية
      if (allWords < 200) {
        weightedIssues.push({ priority: 85, key: "issueShort", params: { words: allWords } });
      }
      if (domFont.share < 0.88 && domFont.count > 1) {
        weightedIssues.push({
          priority: 80 + (1 - domFont.share) * 20,
          key: "issueFontInconsistent",
          params: {
            count: domFont.count,
            font: domFont.key || "__KEY__:notAvailable",
            share: Math.round(domFont.share * 100),
          },
        });
      }
      if (domSize.share < 0.88 && domSize.count > 1) {
        weightedIssues.push({
          priority: 78 + (1 - domSize.share) * 20,
          key: "issueSizeInconsistent",
          params: {
            count: domSize.count,
            size: dominantBodySize,
            share: Math.round(domSize.share * 100),
          },
        });
      }
      if (dominantBodySize < 10 || dominantBodySize > 16) {
        weightedIssues.push({
          priority: 65,
          key: "issueSizeRange",
          params: { size: dominantBodySize },
        });
      }
      if (domColor.share < 0.94) {
        weightedIssues.push({
          priority: 60,
          key: "issueColorMixed",
          params: { share: Math.round(domColor.share * 100) },
        });
      }
      if (isArabicDoc && arabicBodyParas >= 2 && rtlRatio < 0.92) {
        weightedIssues.push({
          priority: 82,
          key: "issueRtlMissing",
          params: { bad: arabicBodyParas - arabicRtlOk, total: arabicBodyParas },
        });
      }
      if (domSpacing.share < 0.82) {
        weightedIssues.push({
          priority: 72,
          key: "issueLineSpacingInconsistent",
          params: { spacing: dominantLineSpacing, share: Math.round(domSpacing.share * 100) },
        });
      }
      if (dominantLineSpacing < 1.05) {
        weightedIssues.push({
          priority: 62,
          key: "issueLineSpacingTight",
          params: { spacing: dominantLineSpacing },
        });
      } else if (dominantLineSpacing > 2.2) {
        weightedIssues.push({
          priority: 58,
          key: "issueLineSpacingLoose",
          params: { spacing: dominantLineSpacing },
        });
      }
      if (Object.keys(alignCounts).length > 1 && domAlign.share < 0.82) {
        weightedIssues.push({
          priority: 68,
          key: "issueAlignInconsistent",
          params: { share: Math.round(domAlign.share * 100) },
        });
      }
      if (emptyParagraphs >= 3 || consecutiveEmptyBlocks >= 1) {
        weightedIssues.push({
          priority: 74,
          key: "issueBlank",
          params: {
            count: emptyParagraphs,
            share: round1(emptyRatio * 100),
            runs: consecutiveEmptyBlocks,
          },
        });
      }
      if (totalSoftBreaks > 3) {
        weightedIssues.push({
          priority: 48,
          key: "issueSoftBreaks",
          params: { count: totalSoftBreaks },
        });
      }
      if (fakeHeadings > 0) {
        weightedIssues.push({
          priority: 76,
          key: "issueFakeHeadings",
          params: { count: fakeHeadings },
        });
      }
      if (realHeadings.length === 0) {
        weightedIssues.push({ priority: 75, key: "issueNoHeadings" });
      } else if (allWords > 600 && realHeadings.length < Math.floor(allWords / 550)) {
        weightedIssues.push({
          priority: 52,
          key: "issueHeadingSparse",
          params: { headings: realHeadings.length, words: allWords },
        });
      }
      if (headingSkips > 0) {
        weightedIssues.push({
          priority: 56,
          key: "issueHeadingSkip",
          params: { count: headingSkips },
        });
      }
      if (longParas > 0) {
        weightedIssues.push({
          priority: 64,
          key: "issueLongPara",
          params: { count: longParas, max: maxParaWords },
        });
      }
      if (proseWordCounts.length >= 4 && shortParaRatio > 0.35) {
        weightedIssues.push({
          priority: 54,
          key: "issueShortPara",
          params: { share: Math.round(shortParaRatio * 100) },
        });
      }
      if (allWords > 1500 && !hasToc) {
        weightedIssues.push({ priority: 50, key: "issueNoToc", params: { words: allWords } });
      }
      if (minMargin < 1.6) {
        weightedIssues.push({ priority: 70, key: "issueMarginNarrow", params: { min: minMargin } });
      }
      if (maxMargin > 4.2) {
        weightedIssues.push({ priority: 55, key: "issueMarginWide", params: { max: maxMargin } });
      }
      if (marginDrift > 0.4) {
        weightedIssues.push({
          priority: 63,
          key: "issueMarginInconsistent",
          params: { diff: marginDrift },
        });
      }
      if (pageLayoutCount > 1) {
        weightedIssues.push({
          priority: 61,
          key: "issuePageSizeMixed",
          params: { count: pageLayoutCount },
        });
      }
      if (allWords > 350 && !hasPageNumbers) {
        weightedIssues.push({ priority: 59, key: "issueNoPageNums" });
      }
      if (hygiene.doubleSpaces > 0) {
        weightedIssues.push({
          priority: 57,
          key: "issueDoubleSpaces",
          params: { count: hygiene.doubleSpaces },
        });
      }
      if (hygiene.punctIssues > 0) {
        weightedIssues.push({
          priority: 55,
          key: "issuePunctSpaces",
          params: { count: hygiene.punctIssues },
        });
      }
      if (hygiene.mixedPunct > 0) {
        weightedIssues.push({
          priority: 53,
          key: "issueMixedPunct",
          params: { count: hygiene.mixedPunct },
        });
      }
      if (hygiene.edgeSpaces > 2) {
        weightedIssues.push({
          priority: 42,
          key: "issueEdgeSpaces",
          params: { count: hygiene.edgeSpaces },
        });
      }
      if (hygiene.duplicateWords > 0) {
        weightedIssues.push({
          priority: 49,
          key: "issueDupWords",
          params: { count: hygiene.duplicateWords },
        });
      }
      if (hygiene.oddSymbols > 0) {
        weightedIssues.push({
          priority: 84,
          key: "issueOddSymbols",
          params: { count: hygiene.oddSymbols },
        });
      }
    }

    weightedIssues.sort(function (a, b) {
      return b.priority - a.priority;
    });

    const issues = weightedIssues.map(function (item) {
      return { key: item.key, params: item.params };
    });

    const firstSect = sections[0];
    const marginVals = firstSect
      ? [firstSect.topCm, firstSect.bottomCm, firstSect.rightCm, firstSect.leftCm]
      : null;

    setProgress(100);

    return {
      type: "docx",
      modeKey: "modeDocxXml",
      name: state.file.name,
      size: state.file.size,
      score: totalScore,
      metaCounts: {
        words: allWords,
        paragraphs: contentParagraphs,
        issues: issues.length,
      },
      axes: axes,
      stats: [
        { labelKey: "statName", kind: "text", value: state.file.name, wide: true },
        { labelKey: "statSize", kind: "size", value: state.file.size },
        { labelKey: "statWords", kind: "number", value: allWords },
        { labelKey: "statParagraphs", kind: "number", value: contentParagraphs },
        { labelKey: "statHeadings", kind: "number", value: realHeadings.length },
        {
          labelKey: "statDominantFont",
          kind: "text",
          value: (domFont.key || "-") + " (" + Math.round(domFont.share * 100) + "%)",
        },
        {
          labelKey: "statDominantSize",
          kind: "text",
          value: dominantBodySize + " pt (" + Math.round(domSize.share * 100) + "%)",
        },
        { labelKey: "statMargins", kind: "margins", value: marginVals },
        {
          labelKey: "statLineSpacing",
          kind: "text",
          value: dominantLineSpacing + "× (" + Math.round(domSpacing.share * 100) + "%)",
        },
        { labelKey: "statBlank", kind: "number", value: emptyParagraphs },
        { labelKey: "statHygieneCount", kind: "number", value: hygiene.totalIssues },
        { labelKey: "statTablesImages", kind: "ratio", value: tableCount, valueB: imageCount },
      ],
      strengths: strengths.length ? strengths : [{ key: "noStrengths" }],
      issues: issues.length ? issues : [{ key: "noIssues" }],
    };
  }

  /* Fallback خفيف في حال تعذر تحميل JSZip */
  async function analyzeDocxFallbackMammoth(buffer) {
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
    const lines = rawText.split("\n");
    const words = (rawText.trim().match(/\S+/g) || []).length;
    const isAr = (rawText.match(ARABIC_CHAR_GLOBAL_RE) || []).length > 30;
    const parsed = new DOMParser().parseFromString(String(htmlResult.value || ""), "text/html");
    const headings = parsed.querySelectorAll("h1,h2,h3,h4,h5,h6").length;
    const paragraphs = parsed.querySelectorAll("p,li,blockquote").length;
    const hygiene = analyzeTextHygiene(lines, rawText, isAr);

    const score = words === 0 ? 0 : clamp(round1(70 + (hygiene.score / 15) * 20 + (headings > 0 ? 5 : 0)), 0, 95);
    return {
      type: "docx",
      modeKey: "modeDocxFallback",
      name: state.file.name,
      size: state.file.size,
      score: score,
      metaCounts: { words: words, paragraphs: paragraphs, issues: hygiene.totalIssues > 0 ? 1 : 0 },
      axes: [],
      stats: [
        { labelKey: "statName", kind: "text", value: state.file.name, wide: true },
        { labelKey: "statWords", kind: "number", value: words },
        { labelKey: "statParagraphs", kind: "number", value: paragraphs },
        { labelKey: "statHeadings", kind: "number", value: headings },
        { labelKey: "statHygieneCount", kind: "number", value: hygiene.totalIssues },
      ],
      strengths: words >= 150 ? [{ key: "goodCleanText" }] : [{ key: "noStrengths" }],
      issues: words === 0 ? [{ key: "issueEmpty" }] : [{ key: "noIssues" }],
    };
  }

  /* ==========================================================================
     التحليل الهندسي والنصي العميق لملف PDF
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

  function normalizePdfFontFamily(styleObj, fontName) {
    let raw = (styleObj && styleObj.fontFamily) || fontName || "Font";
    raw = String(raw).replace(/^[A-Z]{6}\+/, ""); // إزالة بادئة الخط المدمج ABCDEF+
    raw = raw.replace(/[-_,]?(Bold|Italic|Oblique|Regular|Medium|Light|Semibold|MT|PSMT|PS)$/i, "");
    raw = raw.replace(/["']/g, "").trim();
    return raw || "Font";
  }

  async function analyzePdf(buffer) {
    if (!window.pdfjsLib) throw fail("errLib");

    window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDF_WORKER_URL;

    if (els.statusTitle) els.statusTitle.textContent = t("statusPdf");
    if (els.statusDetail) els.statusDetail.textContent = t("statusDetail");
    setProgress(0);
    await new Promise(function (resolve) {
      window.setTimeout(resolve, 25);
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

      let hasOutline = false;
      try {
        const outline = await pdf.getOutline();
        hasOutline = Array.isArray(outline) && outline.length > 0;
      } catch (e) {
        hasOutline = false;
      }

      const layoutCounts = {};
      const pageLeftMargins = [];
      const pageRightMargins = [];
      const pageTopMargins = [];
      const pageBottomMargins = [];
      const fontFamilyWeights = {};
      const fontSizeWeights = {};
      const allLineGapsRatio = [];
      const allLinesText = [];
      const pageWordCounts = [];
      const allPageLines = [];

      let textPages = 0;
      let textChars = 0;
      let totalWords = 0;
      let totalArabicChars = 0;
      let totalLatinChars = 0;
      let pagesWithHeaderFooter = 0;
      let pagesWithPageNum = 0;

      for (let index = 0; index < pageNumbers.length; index += 1) {
        const page = await pdf.getPage(pageNumbers[index]);
        const viewport = page.getViewport({ scale: 1 });
        const pageW = viewport.width;
        const pageH = viewport.height;
        const wCm = round2(pageW * PT_TO_CM);
        const hCm = round2(pageH * PT_TO_CM);
        const layoutKey = formatPageSizeName(wCm, hCm);
        layoutCounts[layoutKey] = (layoutCounts[layoutKey] || 0) + 1;

        const content = await page.getTextContent();
        const styles = content.styles || {};

        // تجميع العناصر النصية مع إحداثياتها ومقاس خطها
        const items = [];
        for (let i = 0; i < content.items.length; i += 1) {
          const item = content.items[i];
          if (!item || !item.str || !item.str.trim()) continue;
          const tx = item.transform || [12, 0, 0, 12, 0, 0];
          const fontSize = Math.round((Math.hypot(tx[0], tx[1]) || Math.abs(tx[3]) || 10) * 2) / 2;
          const x = tx[4];
          const y = tx[5];
          const w = Math.abs(item.width || 0);
          const fontFam = normalizePdfFontFamily(styles[item.fontName], item.fontName);

          items.push({
            str: item.str,
            x: x,
            y: y,
            w: w,
            fontSize: fontSize,
            fontFam: fontFam,
          });
        }

        // تجميع العناصر في سطور بصرية حسب الإحداثي Y
        items.sort(function (a, b) {
          if (Math.abs(b.y - a.y) > 2) return b.y - a.y;
          return a.x - b.x;
        });

        const lines = [];
        items.forEach(function (it) {
          let placed = false;
          for (let l = lines.length - 1; l >= Math.max(0, lines.length - 4); l -= 1) {
            const tol = Math.max(2.5, Math.min(it.fontSize, lines[l].fontSize) * 0.45);
            if (Math.abs(lines[l].y - it.y) <= tol) {
              lines[l].items.push(it);
              lines[l].minX = Math.min(lines[l].minX, it.x);
              lines[l].maxX = Math.max(lines[l].maxX, it.x + it.w);
              placed = true;
              break;
            }
          }
          if (!placed) {
            lines.push({
              y: it.y,
              fontSize: it.fontSize,
              minX: it.x,
              maxX: it.x + it.w,
              items: [it],
            });
          }
        });

        lines.sort(function (a, b) {
          return b.y - a.y;
        });

        let pageTextFull = "";
        const bodyLines = [];
        let foundHFOnPage = false;
        let foundPgNumOnPage = false;

        lines.forEach(function (ln) {
          // ترتيب عناصر السطر من اليسار لليمين ثم بناء نص السطر
          ln.items.sort(function (a, b) {
            return a.x - b.x;
          });
          // حساب النص مع مراعاة المسافات بين الأجزاء
          let lineStr = "";
          let lineSizeWeight = 0;
          let lineCharCount = 0;
          for (let k = 0; k < ln.items.length; k += 1) {
            const part = ln.items[k];
            if (k > 0) {
              const prev = ln.items[k - 1];
              const gap = part.x - (prev.x + prev.w);
              if (gap > part.fontSize * 0.18 && !/\s$/.test(lineStr) && !/^\s/.test(part.str)) {
                lineStr += " ";
              }
            }
            lineStr += part.str;
            const cLen = part.str.replace(/\s+/g, "").length;
            lineSizeWeight += part.fontSize * cLen;
            lineCharCount += cLen;
          }

          const trimmed = lineStr.trim();
          if (!trimmed) return;

          const avgSize = lineCharCount > 0 ? Math.round((lineSizeWeight / lineCharCount) * 2) / 2 : ln.fontSize;
          ln.text = trimmed;
          ln.rawLine = lineStr;
          ln.avgSize = avgSize;
          ln.charCount = lineCharCount;

          // هل السطر في منطقة الترويسة (أعلى 8.5%) أو التذييل (أسفل 8.5%)؟
          const isTopBand = ln.y > pageH * 0.915;
          const isBottomBand = ln.y < pageH * 0.085;
          if ((isTopBand || isBottomBand) && trimmed.length <= 70) {
            foundHFOnPage = true;
            if (/^[-–—\s]*(?:page|صفحة|ص)?\s*[\d٠-٩]+\s*(?:\/\s*[\d٠-٩]+)?[-–—\s]*$/i.test(trimmed) || /\b[\d٠-٩]{1,4}\b/.test(trimmed)) {
              foundPgNumOnPage = true;
            }
            return;
          }

          bodyLines.push(ln);
          pageTextFull += (pageTextFull ? "\n" : "") + lineStr;
          allLinesText.push(lineStr);

          ln.items.forEach(function (part) {
            const cLen = part.str.replace(/\s+/g, "").length;
            if (!cLen) return;
            fontFamilyWeights[part.fontFam] = (fontFamilyWeights[part.fontFam] || 0) + cLen;
            fontSizeWeights[String(part.fontSize)] = (fontSizeWeights[String(part.fontSize)] || 0) + cLen;
          });
        });

        if (foundHFOnPage) pagesWithHeaderFooter += 1;
        if (foundPgNumOnPage) pagesWithPageNum += 1;

        const cleanPageChars = pageTextFull.replace(/\s+/g, "").length;
        const pageWords = (pageTextFull.trim().match(/\S+/g) || []).length;
        textChars += cleanPageChars;
        totalWords += pageWords;
        totalArabicChars += (pageTextFull.match(ARABIC_CHAR_GLOBAL_RE) || []).length;
        totalLatinChars += (pageTextFull.match(LATIN_CHAR_GLOBAL_RE) || []).length;

        if (cleanPageChars >= 20) {
          textPages += 1;
          pageWordCounts.push(pageWords);
          allPageLines.push(bodyLines);

          // حساب الهوامش البصرية من سطور المتن في الصفحة
          if (bodyLines.length >= 2) {
            const minX = Math.min.apply(
              null,
              bodyLines.map(function (l) {
                return l.minX;
              })
            );
            const maxX = Math.max.apply(
              null,
              bodyLines.map(function (l) {
                return l.maxX;
              })
            );
            const maxY = Math.max.apply(
              null,
              bodyLines.map(function (l) {
                return l.y + l.avgSize;
              })
            );
            const minY = Math.min.apply(
              null,
              bodyLines.map(function (l) {
                return l.y;
              })
            );

            const lm = clamp(minX * PT_TO_CM, 0, wCm / 2);
            const rm = clamp((pageW - maxX) * PT_TO_CM, 0, wCm / 2);
            const tm = clamp((pageH - maxY) * PT_TO_CM, 0, hCm / 2);
            const bm = clamp(minY * PT_TO_CM, 0, hCm / 2);
            pageLeftMargins.push(lm);
            pageRightMargins.push(rm);
            pageTopMargins.push(tm);
            pageBottomMargins.push(bm);
          }

          // حساب المسافة العمودية بين الأسطر المتتالية
          for (let b = 1; b < bodyLines.length; b += 1) {
            const prevL = bodyLines[b - 1];
            const currL = bodyLines[b];
            if (Math.abs(prevL.avgSize - currL.avgSize) <= 1.0 && prevL.avgSize > 0) {
              const dy = prevL.y - currL.y;
              const ratio = dy / prevL.avgSize;
              if (ratio >= 0.7 && ratio <= 3.2) {
                allLineGapsRatio.push(Math.round(ratio * 20) / 20);
              }
            }
          }
        }

        const percent = Math.round(((index + 1) / inspected) * 88);
        setProgress(percent);
        if (els.statusDetail) {
          els.statusDetail.textContent = t("statusPages", {
            current: formatNumber(index + 1, 0),
            total: formatNumber(inspected, 0),
          });
        }

        if (page.cleanup) page.cleanup();
      }

      const textPageRatio = inspected ? textPages / inspected : 0;
      const scanned = textPages === 0 || textChars < 30;
      const partial = !scanned && textPages < inspected;
      const isArabicDoc = totalArabicChars > totalLatinChars * 0.6 && totalArabicChars >= 30;

      const domLayout = topWeightedEntry(layoutCounts);
      const pageSizeLabel = domLayout.key || "A4";
      const pageLayoutCount = domLayout.count;
      const pageLayoutShare = domLayout.share;

      // حالة ملف PDF ممسوح ضوئيًا كصور فقط
      if (scanned) {
        const scannedPageScore = clamp(round1(12 - (pageLayoutCount > 1 ? 3 : 0)), 5, 15);
        const scannedScore = round1(scannedPageScore + 5);
        setProgress(100);
        return {
          type: "pdf",
          modeKey: "modePdfScanned",
          name: state.file.name,
          size: state.file.size,
          score: scannedScore,
          scanned: true,
          metaCounts: { words: 0, paragraphs: 0, issues: 1 },
          axes: [
            {
              id: "page",
              titleKey: "axisPageTitle",
              weight: 15,
              score: scannedPageScore,
              details: [{ key: "mPageSize", params: { size: pageSizeLabel } }],
            },
            {
              id: "typo",
              titleKey: "axisTypoTitle",
              weight: 25,
              score: 0,
              details: [{ key: "mScannedOnly" }],
            },
            {
              id: "layout",
              titleKey: "axisLayoutTitle",
              weight: 25,
              score: 0,
              details: [{ key: "mScannedOnly" }],
            },
            {
              id: "structure",
              titleKey: "axisStructureTitle",
              weight: 20,
              score: 5,
              details: [{ key: "mScannedOnly" }],
            },
            {
              id: "hygiene",
              titleKey: "axisHygieneTitle",
              weight: 15,
              score: 0,
              details: [{ key: "mScannedOnly" }],
            },
          ],
          stats: [
            { labelKey: "statName", kind: "text", value: state.file.name, wide: true },
            { labelKey: "statSize", kind: "size", value: state.file.size },
            { labelKey: "statPages", kind: "number", value: totalPages },
            { labelKey: "statTextLayer", kind: "key", valueKey: "no" },
            { labelKey: "statTextPages", kind: "ratio", value: textPages, valueB: inspected },
            { labelKey: "statWords", kind: "number", value: 0 },
          ],
          strengths: [{ key: "goodPageSize", params: { size: pageSizeLabel } }],
          issues: [{ key: "issueScanned" }],
        };
      }

      // ----------------------------------------------------------------------
      // حساب المحاور الـ5 لملف PDF نصي
      // ----------------------------------------------------------------------
      const domFont = topWeightedEntry(fontFamilyWeights);
      const domSize = topWeightedEntry(fontSizeWeights);
      const modalBodySize = domSize.key ? parseFloat(domSize.key) : 12;

      // استنتاج العناوين البصرية والفقرات من سطور الصفحات
      const medianLineGap = allLineGapsRatio.length ? median(allLineGapsRatio) : 1.3;
      const lineSpacingBuckets = {};
      allLineGapsRatio.forEach(function (r) {
        if (r <= medianLineGap * 1.45) {
          const bucket = String(Math.round(r * 10) / 10);
          lineSpacingBuckets[bucket] = (lineSpacingBuckets[bucket] || 0) + 1;
        }
      });
      const domSpacing = topWeightedEntry(lineSpacingBuckets);
      const dominantSpacing = domSpacing.key ? parseFloat(domSpacing.key) : round1(medianLineGap);

      let detectedHeadings = 0;
      const paragraphWordCounts = [];

      allPageLines.forEach(function (lines) {
        let curParaWords = 0;
        for (let i = 0; i < lines.length; i += 1) {
          const ln = lines[i];
          const wCount = (ln.text.match(/\S+/g) || []).length;
          const isHeadingLine =
            ln.avgSize >= modalBodySize * 1.18 && wCount >= 1 && wCount <= 18;

          if (isHeadingLine) {
            if (curParaWords > 0) {
              paragraphWordCounts.push(curParaWords);
              curParaWords = 0;
            }
            detectedHeadings += 1;
            continue;
          }

          if (i > 0) {
            const prev = lines[i - 1];
            const gapRatio = prev.avgSize > 0 ? (prev.y - ln.y) / prev.avgSize : 1.2;
            if (gapRatio > medianLineGap * 1.38 && curParaWords > 0) {
              paragraphWordCounts.push(curParaWords);
              curParaWords = 0;
            }
          }
          curParaWords += wCount;
        }
        if (curParaWords > 0) paragraphWordCounts.push(curParaWords);
      });

      const estimatedParagraphs = paragraphWordCounts.length;
      const longBlocks = paragraphWordCounts.filter(function (w) {
        return w > 160;
      }).length;
      const maxBlockWords = paragraphWordCounts.length ? Math.max.apply(null, paragraphWordCounts) : 0;
      const avgParaWords = paragraphWordCounts.length
        ? round1(
            paragraphWordCounts.reduce(function (a, b) {
              return a + b;
            }, 0) / paragraphWordCounts.length
          )
        : 0;

      // الهوامش البصرية
      const medLeft = pageLeftMargins.length ? round1(median(pageLeftMargins)) : 2.0;
      const medRight = pageRightMargins.length ? round1(median(pageRightMargins)) : 2.0;
      const medTop = pageTopMargins.length ? round1(median(pageTopMargins)) : 2.0;
      const medBottom = pageBottomMargins.length ? round1(median(pageBottomMargins)) : 2.0;
      const avgMargin = round1((medLeft + medRight + medTop + medBottom) / 4);
      const minMargin = round1(Math.min(medLeft, medRight, medTop, medBottom));
      const maxMargin = round1(Math.max(medLeft, medRight, medTop, medBottom));

      // تباين الهوامش بين الصفحات
      const leftDrift =
        pageLeftMargins.length >= 3
          ? round1(
              Math.max.apply(null, pageLeftMargins) - Math.min.apply(null, pageLeftMargins)
            )
          : 0;
      const topDrift =
        pageTopMargins.length >= 3
          ? round1(
              Math.max.apply(null, pageTopMargins) - Math.min.apply(null, pageTopMargins)
            )
          : 0;
      const marginDrift = round1(Math.max(leftDrift, topDrift));
      const hasPageNums = totalPages <= 2 || pagesWithPageNum >= Math.max(1, Math.floor(textPages * 0.4));

      // 1) المحور 1: إعداد الصفحة والهوامش (15 نقطة)
      let pageScore = 15;
      if (minMargin < 1.3) pageScore -= smoothPenalty(1.3 - minMargin, 0, 1.0, 4.5);
      if (maxMargin > 5.0) pageScore -= smoothPenalty(maxMargin - 5.0, 0, 3.0, 2.5);
      if (marginDrift > 1.2) pageScore -= smoothPenalty(marginDrift, 1.2, 4.5, 2.5);
      if (pageLayoutCount > 1) pageScore -= smoothPenalty(1 - pageLayoutShare, 0, 0.5, 3.0);
      if (totalPages > 3 && !hasPageNums) {
        pageScore -= smoothPenalty(totalPages, 3, 15, 2.5);
      }
      pageScore = clamp(round1(pageScore), 0, 15);

      // 2) المحور 2: تناسق الخطوط والأحجام (25 نقطة)
      // جمع نسبة حجم الخط السائد (± 0.5pt)
      let bodyBandChars = 0;
      let totalSizeChars = 0;
      Object.keys(fontSizeWeights).forEach(function (k) {
        const s = parseFloat(k);
        const w = fontSizeWeights[k] || 0;
        totalSizeChars += w;
        if (Math.abs(s - modalBodySize) <= 0.5) bodyBandChars += w;
      });
      const bodySizeShare = totalSizeChars > 0 ? bodyBandChars / totalSizeChars : 1;

      let typoScore = 25;
      typoScore -= smoothPenalty(1 - domFont.share, 0.08, 0.65, 9.5);
      if (domFont.count > 3) typoScore -= smoothPenalty(domFont.count, 3, 10, 3.0);
      typoScore -= smoothPenalty(1 - bodySizeShare, 0.1, 0.65, 8.5);
      if (modalBodySize < 8.5) typoScore -= smoothPenalty(8.5 - modalBodySize, 0, 3.5, 3.5);
      else if (modalBodySize > 16) typoScore -= smoothPenalty(modalBodySize - 16, 0, 8, 3.5);
      typoScore = clamp(round1(typoScore), 0, 25);

      // 3) المحور 3: التباعد وتوازن كثافة الصفحات (25 نقطة)
      const avgWordsPerPage = pageWordCounts.length
        ? round1(
            pageWordCounts.reduce(function (a, b) {
              return a + b;
            }, 0) / pageWordCounts.length
          )
        : 0;
      // صفحات شبه فارغة في المنتصف (استثناء الغلاف والصفحة الأخيرة)
      let orphanPages = 0;
      if (pageWordCounts.length >= 4 && avgWordsPerPage > 80) {
        for (let pIdx = 1; pIdx < pageWordCounts.length - 1; pIdx += 1) {
          if (pageWordCounts[pIdx] < avgWordsPerPage * 0.22) orphanPages += 1;
        }
      }

      let layoutScore = 25;
      layoutScore -= smoothPenalty(1 - domSpacing.share, 0.15, 0.7, 9.0);
      if (dominantSpacing < 1.05) layoutScore -= smoothPenalty(1.05 - dominantSpacing, 0, 0.3, 3.5);
      else if (dominantSpacing > 2.4) layoutScore -= smoothPenalty(dominantSpacing - 2.4, 0, 1.2, 3.5);
      if (orphanPages > 0 && pageWordCounts.length > 2) {
        layoutScore -= smoothPenalty(orphanPages / (pageWordCounts.length - 2), 0, 0.45, 5.5);
      }
      // اتساق هامش البداية عبر الصفحات
      if (leftDrift > 1.0) {
        layoutScore -= smoothPenalty(leftDrift, 1.0, 4.0, 4.0);
      }
      layoutScore = clamp(round1(layoutScore), 0, 25);

      // 4) المحور 4: البنية الأكاديمية والطبقة النصية (20 نقطة)
      let structureScore = 20;
      // نسبة الصفحات التي تحتوي على طبقة نص
      structureScore -= smoothPenalty(1 - textPageRatio, 0, 0.6, 6.5);
      if (totalWords < 200) structureScore -= smoothPenalty(200 - totalWords, 0, 180, 4.5);
      if (detectedHeadings === 0 && !hasOutline) {
        structureScore -= 4.0;
      } else if (totalWords > 600 && detectedHeadings < Math.floor(totalWords / 600)) {
        structureScore -= 2.0;
      }
      if (totalPages >= 6 && !hasOutline) {
        structureScore -= 1.8;
      }
      const longBlockRatio = estimatedParagraphs ? longBlocks / estimatedParagraphs : 0;
      structureScore -= smoothPenalty(longBlockRatio, 0, 0.45, 3.2);
      structureScore = clamp(round1(structureScore), 0, 20);

      // 5) المحور 5: نظافة النص والترقيم (15 نقطة)
      const hygiene = analyzeTextHygiene(allLinesText, allLinesText.join("\n"), isArabicDoc);

      const totalScore = clamp(
        round1(pageScore + typoScore + layoutScore + structureScore + hygiene.score),
        0,
        100
      );

      const axes = [
        {
          id: "page",
          titleKey: "axisPageTitle",
          weight: 15,
          score: pageScore,
          details: [
            pageLayoutCount > 1
              ? {
                  key: "mPageSizeMixed",
                  params: { count: pageLayoutCount, share: Math.round(pageLayoutShare * 100) },
                }
              : { key: "mPageSize", params: { size: pageSizeLabel } },
            { key: "mMarginsSummary", params: { avg: avgMargin, min: minMargin } },
            {
              key: pagesWithHeaderFooter > 0 ? "mHeaderFooterYes" : "mHeaderFooterNo",
              params: { pg: hasPageNums ? "__KEY__:mPageNumsYes" : "__KEY__:mPageNumsNo" },
            },
          ],
        },
        {
          id: "typo",
          titleKey: "axisTypoTitle",
          weight: 25,
          score: typoScore,
          details: [
            {
              key: "mFontDominant",
              params: {
                font: domFont.key || "__KEY__:notAvailable",
                share: Math.round(domFont.share * 100),
                count: domFont.count || 1,
              },
            },
            {
              key: "mSizeDominant",
              params: {
                size: modalBodySize,
                share: Math.round(bodySizeShare * 100),
                count: domSize.count || 1,
              },
            },
          ],
        },
        {
          id: "layout",
          titleKey: "axisLayoutTitle",
          weight: 25,
          score: layoutScore,
          details: [
            {
              key: "mLineSpacing",
              params: {
                spacing: dominantSpacing,
                share: Math.round(domSpacing.share * 100),
              },
            },
            {
              key: "mPdfDensity",
              params: { avg: avgWordsPerPage, long: longBlocks },
            },
          ],
        },
        {
          id: "structure",
          titleKey: "axisStructureTitle",
          weight: 20,
          score: structureScore,
          details: [
            {
              key: "mPdfHeadingsDetail",
              params: {
                real: detectedHeadings,
                outline: hasOutline ? "__KEY__:yes" : "__KEY__:no",
              },
            },
            {
              key: "mParaBalance",
              params: { avg: avgParaWords, long: longBlocks, short: 0 },
            },
          ],
        },
        {
          id: "hygiene",
          titleKey: "axisHygieneTitle",
          weight: 15,
          score: hygiene.score,
          details: [
            {
              key: "mSpacesDetail",
              params: { double: hygiene.doubleSpaces, edge: hygiene.edgeSpaces },
            },
            {
              key: "mPunctDetail",
              params: { punct: hygiene.punctIssues, mixed: hygiene.mixedPunct },
            },
            {
              key: "mQualityDetail",
              params: { dup: hygiene.duplicateWords, odd: hygiene.oddSymbols },
            },
          ],
        },
      ];

      // نقاط القوة والملاحظات لملف PDF
      const strengths = [];
      const weightedIssues = [];

      if (textPageRatio === 1) {
        strengths.push({ key: "goodPdfTextLayer", params: { pages: inspected } });
      }
      if (pageLayoutCount === 1) {
        strengths.push({ key: "goodPageSize", params: { size: pageSizeLabel } });
      }
      if (minMargin >= 1.5 && maxMargin <= 4.5) {
        strengths.push({ key: "goodMargins", params: { avg: avgMargin } });
      }
      if (domFont.share >= 0.85 && domFont.key) {
        strengths.push({
          key: "goodFontConsistency",
          params: { font: domFont.key, share: Math.round(domFont.share * 100) },
        });
      }
      if (bodySizeShare >= 0.82) {
        strengths.push({
          key: "goodSizeConsistency",
          params: { size: modalBodySize, share: Math.round(bodySizeShare * 100) },
        });
      }
      if (hasOutline) {
        strengths.push({ key: "goodToc" });
      }
      if (hygiene.score >= 13.5) {
        strengths.push({ key: "goodCleanText" });
      }

      if (partial) {
        weightedIssues.push({
          priority: 88,
          key: "issuePartialScan",
          params: { count: inspected - textPages, total: inspected },
        });
      }
      if (domFont.share < 0.8 && domFont.count > 1) {
        weightedIssues.push({
          priority: 76,
          key: "issueFontInconsistent",
          params: {
            count: domFont.count,
            font: domFont.key || "__KEY__:notAvailable",
            share: Math.round(domFont.share * 100),
          },
        });
      }
      if (bodySizeShare < 0.78 && domSize.count > 1) {
        weightedIssues.push({
          priority: 74,
          key: "issueSizeInconsistent",
          params: {
            count: domSize.count,
            size: modalBodySize,
            share: Math.round(bodySizeShare * 100),
          },
        });
      }
      if (minMargin < 1.3) {
        weightedIssues.push({ priority: 70, key: "issueMarginNarrow", params: { min: minMargin } });
      }
      if (marginDrift > 1.2) {
        weightedIssues.push({
          priority: 62,
          key: "issueMarginInconsistent",
          params: { diff: marginDrift },
        });
      }
      if (pageLayoutCount > 1) {
        weightedIssues.push({
          priority: 64,
          key: "issuePageSizeMixed",
          params: { count: pageLayoutCount },
        });
      }
      if (totalPages > 3 && !hasPageNums) {
        weightedIssues.push({ priority: 58, key: "issueNoPageNums" });
      }
      if (domSpacing.share < 0.72) {
        weightedIssues.push({
          priority: 68,
          key: "issueLineSpacingInconsistent",
          params: { spacing: dominantSpacing, share: Math.round(domSpacing.share * 100) },
        });
      }
      if (orphanPages > 0) {
        weightedIssues.push({
          priority: 60,
          key: "issuePdfOrphanPages",
          params: { count: orphanPages },
        });
      }
      if (detectedHeadings === 0 && !hasOutline) {
        weightedIssues.push({ priority: 66, key: "issueNoHeadings" });
      }
      if (longBlocks > 0) {
        weightedIssues.push({
          priority: 59,
          key: "issueLongPara",
          params: { count: longBlocks, max: maxBlockWords },
        });
      }
      if (hygiene.doubleSpaces > 0) {
        weightedIssues.push({
          priority: 54,
          key: "issueDoubleSpaces",
          params: { count: hygiene.doubleSpaces },
        });
      }
      if (hygiene.punctIssues > 0) {
        weightedIssues.push({
          priority: 53,
          key: "issuePunctSpaces",
          params: { count: hygiene.punctIssues },
        });
      }
      if (hygiene.mixedPunct > 0) {
        weightedIssues.push({
          priority: 51,
          key: "issueMixedPunct",
          params: { count: hygiene.mixedPunct },
        });
      }
      if (hygiene.duplicateWords > 0) {
        weightedIssues.push({
          priority: 48,
          key: "issueDupWords",
          params: { count: hygiene.duplicateWords },
        });
      }
      if (hygiene.oddSymbols > 0) {
        weightedIssues.push({
          priority: 82,
          key: "issueOddSymbols",
          params: { count: hygiene.oddSymbols },
        });
      }

      weightedIssues.sort(function (a, b) {
        return b.priority - a.priority;
      });

      const issues = weightedIssues.map(function (item) {
        return { key: item.key, params: item.params };
      });

      const marginVals = [medTop, medBottom, medRight, medLeft];

      const stats = [
        { labelKey: "statName", kind: "text", value: state.file.name, wide: true },
        { labelKey: "statSize", kind: "size", value: state.file.size },
        { labelKey: "statPages", kind: "number", value: totalPages },
        { labelKey: "statWords", kind: "number", value: totalWords },
        { labelKey: "statParagraphs", kind: "number", value: estimatedParagraphs },
        { labelKey: "statTextPages", kind: "ratio", value: textPages, valueB: inspected },
        {
          labelKey: "statDominantFont",
          kind: "text",
          value: (domFont.key || "-") + " (" + Math.round(domFont.share * 100) + "%)",
        },
        {
          labelKey: "statDominantSize",
          kind: "text",
          value: modalBodySize + " pt (" + Math.round(bodySizeShare * 100) + "%)",
        },
        { labelKey: "statMargins", kind: "margins", value: marginVals },
        {
          labelKey: "statLineSpacing",
          kind: "text",
          value: dominantSpacing + "× (" + Math.round(domSpacing.share * 100) + "%)",
        },
        { labelKey: "statHygieneCount", kind: "number", value: hygiene.totalIssues },
      ];

      if (inspected < totalPages) {
        stats.splice(3, 0, { labelKey: "statInspected", kind: "number", value: inspected });
      }

      setProgress(100);

      return {
        type: "pdf",
        modeKey: "modePdfLayout",
        name: state.file.name,
        size: state.file.size,
        score: totalScore,
        scanned: false,
        metaCounts: {
          words: totalWords,
          paragraphs: estimatedParagraphs,
          issues: issues.length,
        },
        axes: axes,
        stats: stats,
        strengths: strengths.length ? strengths : [{ key: "noStrengths" }],
        issues: issues.length ? issues : [{ key: "noIssues" }],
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

    const priorResult = state.result || state.previousResult;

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

      if (priorResult) {
        state.previousResult = priorResult;
        state.hideCompare = false;
      }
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
     عرض النتائج والمحاور والمقارنة
     ========================================================================== */
  function statValue(stat) {
    if (stat.kind === "number") return formatNumber(stat.value, 0);
    if (stat.kind === "size") return formatFileSize(stat.value);
    if (stat.kind === "key") return t(stat.valueKey);
    if (stat.kind === "margins") {
      if (!stat.value || !stat.value.length) return t("notAvailable");
      return (
        stat.value
          .map(function (v) {
            return formatNumber(v, 1);
          })
          .join(" / ") +
        " " +
        t("unitCm")
      );
    }
    if (stat.kind === "ratio") {
      return formatNumber(stat.value, 0) + " / " + formatNumber(stat.valueB, 0);
    }
    return String(stat.value || "");
  }

  function resolveParam(value) {
    if (typeof value === "string" && value.indexOf("__KEY__:") === 0) {
      return t(value.slice(8));
    }
    if (typeof value === "number") return formatNumber(value);
    return value;
  }

  function findingText(item) {
    const params = {};
    if (item.params) {
      Object.keys(item.params).forEach(function (name) {
        params[name] = resolveParam(item.params[name]);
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

  function formatDelta(diff, suffix, invertGood) {
    const rounded = round1(diff);
    const sign = rounded > 0 ? "+" : "";
    const text = sign + formatNumber(rounded) + (suffix || "");
    let cls = "is-flat";
    if (rounded > 0) cls = invertGood ? "is-down" : "is-up";
    else if (rounded < 0) cls = invertGood ? "is-up" : "is-down";
    return { text: text, cls: cls };
  }

  function renderComparison(current, previous) {
    if (!els.compareBanner || !els.compareContent) return;
    if (!previous || state.hideCompare) {
      els.compareBanner.hidden = true;
      return;
    }

    els.compareBanner.hidden = false;
    els.compareContent.replaceChildren();

    const scoreDiff = round1(current.score - previous.score);
    const wordsDiff = (current.metaCounts ? current.metaCounts.words : 0) - (previous.metaCounts ? previous.metaCounts.words : 0);
    const parasDiff = (current.metaCounts ? current.metaCounts.paragraphs : 0) - (previous.metaCounts ? previous.metaCounts.paragraphs : 0);
    const issuesDiff = (current.metaCounts ? current.metaCounts.issues : 0) - (previous.metaCounts ? previous.metaCounts.issues : 0);

    const chips = [
      {
        label: t("compareScore"),
        prev: formatScore(previous.score) + "%",
        curr: formatScore(current.score) + "%",
        delta: formatDelta(scoreDiff, "%", false),
      },
      {
        label: t("compareWords"),
        prev: formatNumber(previous.metaCounts ? previous.metaCounts.words : 0, 0),
        curr: formatNumber(current.metaCounts ? current.metaCounts.words : 0, 0),
        delta: formatDelta(wordsDiff, "", false),
        neutralDelta: true,
      },
      {
        label: t("compareParas"),
        prev: formatNumber(previous.metaCounts ? previous.metaCounts.paragraphs : 0, 0),
        curr: formatNumber(current.metaCounts ? current.metaCounts.paragraphs : 0, 0),
        delta: formatDelta(parasDiff, "", false),
        neutralDelta: true,
      },
      {
        label: t("compareIssues"),
        prev: formatNumber(previous.metaCounts ? previous.metaCounts.issues : 0, 0),
        curr: formatNumber(current.metaCounts ? current.metaCounts.issues : 0, 0),
        delta: formatDelta(issuesDiff, "", true),
      },
    ];

    chips.forEach(function (chip) {
      const box = document.createElement("div");
      box.className = "compare-metric";

      const lbl = document.createElement("span");
      lbl.className = "compare-metric-label";
      lbl.textContent = chip.label;

      const vals = document.createElement("div");
      vals.className = "compare-metric-values";

      const pair = document.createElement("span");
      pair.className = "compare-pair";
      pair.textContent = chip.prev + " → " + chip.curr;

      const badge = document.createElement("span");
      badge.className = "compare-delta " + (chip.neutralDelta ? "is-flat" : chip.delta.cls);
      badge.setAttribute("dir", "ltr");
      badge.textContent = chip.delta.text;

      vals.appendChild(pair);
      vals.appendChild(badge);
      box.appendChild(lbl);
      box.appendChild(vals);
      els.compareContent.appendChild(box);
    });
  }

  function renderAxes(axes) {
    if (!els.axesGrid) return;
    els.axesGrid.replaceChildren();
    const hasAxes = Boolean(axes && axes.length);
    if (els.axesSection) els.axesSection.hidden = !hasAxes;
    if (!hasAxes) return;

    axes.forEach(function (axis) {
      const pct = axis.weight > 0 ? Math.round((axis.score / axis.weight) * 100) : 0;
      const card = document.createElement("article");
      card.className =
        "axis-card " + (pct >= 80 ? "is-good" : pct >= 55 ? "is-mid" : "is-low");

      const head = document.createElement("div");
      head.className = "axis-head";

      const title = document.createElement("h4");
      title.textContent = t(axis.titleKey);

      const scoreTag = document.createElement("span");
      scoreTag.className = "axis-score-tag";
      scoreTag.setAttribute("dir", "ltr");
      scoreTag.textContent = formatScore(axis.score) + " / " + formatNumber(axis.weight, 0);

      head.appendChild(title);
      head.appendChild(scoreTag);

      const bar = document.createElement("progress");
      bar.className = "checker-progress axis-progress";
      bar.max = axis.weight;
      bar.value = clamp(axis.score, 0, axis.weight);
      bar.setAttribute("aria-label", t(axis.titleKey));

      const list = document.createElement("ul");
      list.className = "axis-details";
      (axis.details || []).forEach(function (d) {
        const li = document.createElement("li");
        li.textContent = findingText(d);
        list.appendChild(li);
      });

      card.appendChild(head);
      card.appendChild(bar);
      card.appendChild(list);
      els.axesGrid.appendChild(card);
    });
  }

  function renderResult(result, scrollToResult) {
    if (!result) return;

    els.results.hidden = false;
    els.scoreValue.textContent = formatScore(result.score);
    els.scoreBar.value = clamp(result.score, 0, 100);
    els.scoreBar.setAttribute("aria-valuetext", formatScore(result.score) + "%");

    if (els.modePill && result.modeKey) {
      els.modePill.textContent = t(result.modeKey);
      els.modePill.hidden = false;
    }

    els.scoreCard.classList.remove("is-good", "is-mid", "is-low");
    if (result.score >= 82) {
      els.scoreCard.classList.add("is-good");
      els.scoreBadge.textContent = t("scoreGood");
    } else if (result.score >= 58) {
      els.scoreCard.classList.add("is-mid");
      els.scoreBadge.textContent = t("scoreMid");
    } else {
      els.scoreCard.classList.add("is-low");
      els.scoreBadge.textContent = t("scoreLow");
    }

    renderComparison(result, state.previousResult);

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

    renderAxes(result.axes);
    fillFindingList(els.strengthsList, result.strengths, "noStrengths");
    fillFindingList(els.issuesList, result.issues, "noIssues");

    if (scrollToResult) {
      els.resultsHeading.focus({ preventScroll: true });
      els.results.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  /* ==========================================================================
     واتساب والنسخ وإعادة التشغيل
     ========================================================================== */
  function buildWhatsAppMessage() {
    const lines = [t("waGreeting"), t("waIntro")];

    if (state.result) {
      lines.push(
        "",
        t("waFile") + ": " + state.result.name,
        t("waType") + ": " + t(typeKeyFor(state.result.type)),
        t("waScore") + ": " + formatScore(state.result.score) + "%"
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
      t("copyScore") + ": " + formatScore(result.score) + "%",
    ];

    if (result.axes && result.axes.length) {
      lines.push("", t("copyAxes") + ":");
      result.axes.forEach(function (axis) {
        lines.push(
          "• " + t(axis.titleKey) + ": " + formatScore(axis.score) + " / " + formatNumber(axis.weight, 0)
        );
      });
    }

    lines.push("", t("strengthsTitle") + ":");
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
    // نحتفظ بآخر نتيجة في state.previousResult حتى تظهر المقارنة تلقائيًا عند فحص النسخة المعدلة
    if (state.result) {
      state.previousResult = state.result;
    }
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
      const file =
        event.dataTransfer && event.dataTransfer.files ? event.dataTransfer.files[0] : null;
      handleSelectedFile(file);
    });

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

    if (els.compareClose) {
      els.compareClose.addEventListener("click", function () {
        state.hideCompare = true;
        if (els.compareBanner) els.compareBanner.hidden = true;
      });
    }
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
