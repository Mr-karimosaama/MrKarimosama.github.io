/* ==========================================================================
   منطق نموذج خدمة تصميم الشهادات (Certificate Design)
   - دعم كامل للعربية (RTL) والإنجليزية (LTR)
   - التحقق من الحقول الأساسية قبل الإرسال مع تنبيهات واضحة
   - معاينة حيّة للرسالة المنسّقة + نسخ بنقرة واحدة + إرسال مباشر عبر واتساب
   ========================================================================== */
(function () {
  "use strict";

  var WA_NUMBER = "201158430402";
  var LANG_KEY = "ko-cert-design-lang";

  var I18N = {
    ar: {
      pageTitle: "تصميم الشهادات الاحترافية | Mr/ Karim Osama",
      backHome: "العودة للموقع",
      waShort: "واتساب",
      heroBadge: "جودة طباعة عالية • دقة في الحروف والهوية البصرية",
      heroTitle1: "تصميم وإخراج",
      heroTitle2: "الشهادات الاحترافية",
      heroLead:
        "تصميم وإخراج شهادات التقدير، الخبرة، الدورات التدريبية، والإنجاز بجودة عالية مناسبة للطباعة الفاخرة والمشاركة الرقمية — مع مراجعة دقيقة لحروف الأسماء والبيانات والتزام كامل بالهوية البصرية للجهة أو الأكاديمية.",
      heroPoint1: "إخراج فني رسمي بالعربية أو الإنجليزية أو بتصميم مزدوج اللغة",
      heroPoint2: "دمج شعار الجهة والعلامة المائية وأسماء الموقّعين بتوازن بصري راقٍ",
      heroPoint3: "تسليم بصيغة PDF للطباعة، صور عالية الدقة PNG/JPG، أو ملف قابل للتعديل",
      typesTitle: "أنواع الشهادات التي نصمّمها",
      pillAppreciation: "شهادات تقدير",
      pillExperience: "شهادات خبرة",
      pillCourse: "حضور وإتمام دورات",
      pillExcellence: "شكر وتميز وإنجاز",
      pillCustom: "تصاميم خاصة للجهات",
      typesNote:
        "املأ النموذج أدناه بكل تفاصيل الشهادة وسيتم تجميع طلبك في رسالة منظمة تُرسل مباشرة إلى واتساب لبدء التنفيذ فوراً.",

      formKicker: "نموذج طلب تصميم شهادة",
      formTitle: "أدخل البيانات المتاحة لتصميم الشهادة",
      formSubtitle: "جميع الحقول اختيارية — اكتب البيانات المتاحة لديك فقط ثم أرسل طلبك عبر واتساب (مع مراجعة إملاء الاسم إن قمت بكتابته).",

      sec1Title: "البيانات الأساسية للعميل",
      lblClientName: "اسم العميل / مقدّم الطلب",
      phClientName: "مثال: أ/ محمود حسن",
      lblPhone: "رقم التواصل / واتساب",
      phPhone: "01xxxxxxxxx",
      lblEntity: "الجهة أو الصفة",
      optEntityChoose: "اختر الصفة أو الجهة…",
      entIndividual: "فرد",
      entAcademy: "أكاديمية / مركز تدريب",
      entCompany: "شركة / مؤسسة",
      entEducation: "جهة تعليمية",
      lblOrgName: "اسم الجهة / الأكاديمية / الشركة",
      phOrgName: "مثال: أكاديمية التميز للتدريب",

      sec2Title: "نوع الشهادة وتفاصيلها",
      lblType: "نوع الشهادة",
      optTypeChoose: "اختر نوع الشهادة…",
      typeAppreciation: "شهادة تقدير",
      typeExperience: "شهادة خبرة",
      typeCourse: "شهادة حضور / إتمام دورة",
      typeExcellence: "شهادة شكر / تميز",
      typeOther: "أخرى",
      lblTypeOther: "اذكر نوع الشهادة المطلوب",
      phTypeOther: "مثال: شهادة مشاركة مؤتمر / شهادة عضوية",
      lblSize: "المقاس المطلوب",
      sizeA4: "A4 (المقاس القياسي للطباعة)",
      sizeA5: "A5",
      sizeLetter: "US Letter",
      sizeCustom: "مقاس مخصص آخر",
      lblSizeCustom: "أدخل المقاس المخصص",
      phSizeCustom: "مثال: 20×30 سم أو 1920×1080 بكسل",
      lblLang: "اللغة المطلوبة للشهادة",
      langAr: "عربي",
      langEn: "إنجليزي",
      langBoth: "مزدوج (عربي + إنجليزي)",
      lblOrient: "اتجاه الشهادة المفضل",
      orientLandscape: "أفقي (Landscape)",
      orientPortrait: "رأسي (Portrait)",

      sec3Title: "نصوص وبيانات الشهادة",
      lblRecipient: "الاسم المراد كتابته في الشهادة",
      phRecipient: "اكتب الاسم الكامل بالحروف الدقيقة كما سيُطبع",
      spellingNote:
        "تنبيه مهم: يُرجى كتابة الاسم بالحروف والإملاء الدقيق تماماً كما سيُطبع في الشهادة (أو اذكر أن لديك قائمة أسماء جاهزة).",
      lblSubject: "عنوان أو موضوع الشهادة / الدورة / الخبرة",
      phSubject: "مثال: إتمام دورة تحليل البيانات باستخدام Excel أو خبرة عمل بمسمى…",
      lblBody: "نص الشهادة أو المضمون المطلوب (أو لصق النص الجاهز)",
      phBody: "الصق نص الشهادة الجاهز هنا، أو اكتب المضمون المطلوب وسنصيغه بأسلوب رسمي أنيق…",
      lblDatePeriod: "التاريخ أو الفترة الزمنية المكتوبة بالشهادة",
      phDatePeriod: "مثال: 15 ديسمبر 2026 أو من 1/5 إلى 15/5/2026",
      lblSigners: "أسماء أو مناصب الموقّعين / المعتمدين",
      phSigners: "مثال: د/ ... (مدير المركز) | أ/ ... (المدرب)",

      sec4Title: "الهوية البصرية والتسليم والملاحظات",
      lblLogo: "هل يوجد شعار (Logo) أو علامة مائية / خلفية خاصة بالجهة؟",
      logoYes: "نعم، سأرسل الشعار / الخلفية عبر واتساب",
      logoNo: "لا، صمّم هوية وخلفية أنيقة مناسبة",
      lblLogoNote: "تفاصيل الشعار أو العلامة المائية أو ملف الهوية",
      phLogoNote: "مثال: شعار الأكاديمية PNG + علامة مائية خفيفة في المنتصف",
      lblFormats: "صيغة التسليم المطلوبة",
      fmtPdf: "PDF عالي الدقة جاهز للطباعة",
      fmtImg: "صورة عالية الجودة (PNG / JPG)",
      fmtEditable: "ملف قابل للتعديل (Word / PowerPoint)",
      lblDeadline: "الموعد النهائي للتسليم (Deadline)",
      lblCount: "عدد الشهادات المطلوبة",
      phCount: "مثال: شهادة واحدة أو 25 شهادة لمتدربين",
      lblNotes: "ملاحظات إضافية عن الألوان أو الطابع المطلوب",
      phNotes: "مثال: طابع رسمي كحلي وذهبي، إطار كلاسيكي، أو تصميم عصري بألوان الهوية…",
      optTag: "(اختياري)",

      btnSubmit: "إرسال طلب تصميم الشهادة عبر واتساب",
      btnCopy: "نسخ نص الطلب",
      btnReset: "إعادة الضبط",
      previewTitle: "معاينة رسالة واتساب",
      previewLive: "تحديث تلقائي",
      previewTip: "بعد فتح محادثة واتساب يمكنك إرفاق الشعار (Logo) أو التوقيعات أو قائمة الأسماء إن كانت أكثر من شهادة.",

      footerAbout: "تصميم وإخراج الشهادات الرسمية والتقديرية بجودة طباعة احترافية وهوية بصرية متقنة.",
      footerLinksTitle: "روابط سريعة",
      footerLinkHome: "الموقع الرئيسي",
      footerLinkCv: "معرض قوالب السيرة الذاتية",
      footerLinkPdf: "أدوات PDF الجاهزة للطباعة",
      footerLinkUni: "عمل وإعداد الأبحاث الجامعية",
      footerContactTitle: "تواصل مباشر",
      footerContactText: "محتاج تصميم شهادة واحدة أو مجموعة شهادات لدورة أو فعالية؟ تواصل معنا مباشرة.",
      footerWa: "تواصل عبر واتساب",
      footerRights: "جميع الحقوق محفوظة.",

      errRequired: "هذا الحقل مطلوب.",
      errPhone: "أدخل رقم تواصل / واتساب صحيحاً (8 أرقام على الأقل).",
      errBanner: "يرجى استكمال الحقول الأساسية المطلوبة قبل الإرسال: {fields}.",
      toastCopied: "تم نسخ نص طلب تصميم الشهادة بنجاح.",
      toastCopyFail: "تعذّر النسخ التلقائي — يمكنك نسخ النص من مربع المعاينة.",
      toastSent: "جارٍ فتح واتساب برسالة طلب تصميم الشهادة…",
      toastReset: "تم تفريغ النموذج.",
      waGeneral: "السلام عليكم أستاذ كريم، لدي استفسار بخصوص خدمة تصميم الشهادات.",

      msgHeader: "السلام عليكم أستاذ كريم، أرغب في طلب *تصميم شهادة* بالبيانات التالية:",
      msgSec1: "*1) بيانات العميل:*",
      msgClientName: "• الاسم: ",
      msgPhone: "• رقم التواصل / واتساب: ",
      msgEntity: "• الجهة / الصفة: ",
      msgOrgName: "• اسم الجهة / المؤسسة: ",
      msgSec2: "*2) نوع الشهادة وتفاصيلها:*",
      msgType: "• نوع الشهادة: ",
      msgLang: "• اللغة المطلوبة: ",
      msgOrient: "• الاتجاه: ",
      msgSize: "• المقاس: ",
      msgSec3: "*3) نصوص وبيانات الشهادة:*",
      msgRecipient: "• الاسم المكتوب في الشهادة (بدقة): ",
      msgSubject: "• عنوان / موضوع الشهادة: ",
      msgBody: "• نص / مضمون الشهادة: ",
      msgDatePeriod: "• التاريخ / الفترة: ",
      msgSigners: "• الموقّعون / المعتمدون: ",
      msgSec4: "*4) الهوية والتسليم والملاحظات:*",
      msgLogo: "• الشعار / العلامة المائية: ",
      msgLogoNote: "• تفاصيل الشعار / الخلفية: ",
      msgFormats: "• صيغة التسليم المطلوبة: ",
      msgDeadline: "• الموعد النهائي للتسليم: ",
      msgCount: "• عدد الشهادات: ",
      msgNotes: "• ملاحظات عن الألوان / الطابع: ",
      msgEmptyVal: "—"
    },

    en: {
      pageTitle: "Professional Certificate Design | Mr/ Karim Osama",
      backHome: "Back to site",
      waShort: "WhatsApp",
      heroBadge: "Print-ready quality • Precise typography & visual identity",
      heroTitle1: "Professional",
      heroTitle2: "Certificate Design",
      heroLead:
        "Design and layout for appreciation, experience, training course, and achievement certificates in crisp print and digital quality — with careful attention to exact name spelling, hierarchy, and brand identity.",
      heroPoint1: "Formal layouts in Arabic, English, or bilingual designs",
      heroPoint2: "Clean integration of logos, watermarks, seals, and signatory lines",
      heroPoint3: "Delivered as print-ready PDF, high-resolution PNG/JPG, or editable files",
      typesTitle: "Certificate types we design",
      pillAppreciation: "Appreciation",
      pillExperience: "Experience",
      pillCourse: "Course Completion",
      pillExcellence: "Thanks & Excellence",
      pillCustom: "Custom Branded",
      typesNote:
        "Fill in your certificate details below to generate a well-structured WhatsApp request and start right away.",

      formKicker: "Certificate Design Request Form",
      formTitle: "Enter your available certificate details",
      formSubtitle: "All fields are optional — fill in whatever details you have and send your request via WhatsApp (please double-check the recipient name if provided).",

      sec1Title: "Client Basic Information",
      lblClientName: "Client / Requester Name",
      phClientName: "e.g., Mahmoud Hassan",
      lblPhone: "Phone / WhatsApp Number",
      phPhone: "01xxxxxxxxx",
      lblEntity: "Entity / Role",
      optEntityChoose: "Select role or entity…",
      entIndividual: "Individual",
      entAcademy: "Academy / Training Center",
      entCompany: "Company / Organization",
      entEducation: "Educational Institution",
      lblOrgName: "Organization / Academy / Company Name",
      phOrgName: "e.g., Excellence Training Academy",

      sec2Title: "Certificate Type & Layout",
      lblType: "Certificate Type",
      optTypeChoose: "Select certificate type…",
      typeAppreciation: "Certificate of Appreciation",
      typeExperience: "Experience Certificate",
      typeCourse: "Course Attendance / Completion",
      typeExcellence: "Thanks / Excellence Award",
      typeOther: "Other",
      lblTypeOther: "Specify certificate type",
      phTypeOther: "e.g., Conference Participation / Membership Certificate",
      lblSize: "Preferred Size",
      sizeA4: "A4 (Standard print size)",
      sizeA5: "A5",
      sizeLetter: "US Letter",
      sizeCustom: "Custom size",
      lblSizeCustom: "Enter custom dimensions",
      phSizeCustom: "e.g., 20×30 cm or 1920×1080 px",
      lblLang: "Certificate Language",
      langAr: "Arabic",
      langEn: "English",
      langBoth: "Bilingual (Arabic + English)",
      lblOrient: "Preferred Orientation",
      orientLandscape: "Landscape",
      orientPortrait: "Portrait",

      sec3Title: "Certificate Text & Details",
      lblRecipient: "Recipient Name (Printed on Certificate)",
      phRecipient: "Type the exact full name as it should appear",
      spellingNote:
        "Important: Please enter the exact spelling and capitalization as it should be printed (or mention if you have a list of multiple names).",
      lblSubject: "Certificate / Course / Experience Title",
      phSubject: "e.g., Completing Data Analysis with Excel or Employment Experience as…",
      lblBody: "Certificate Wording / Body Text (or paste ready text)",
      phBody: "Paste your ready wording here, or describe the message and we will format it professionally…",
      lblDatePeriod: "Date or Time Period on Certificate",
      phDatePeriod: "e.g., December 15, 2026 or May 1 – May 15, 2026",
      lblSigners: "Signatories / Approvers Names & Titles",
      phSigners: "e.g., Dr. ... (Director) | Mr. ... (Lead Instructor)",

      sec4Title: "Branding, Delivery & Notes",
      lblLogo: "Do you have a Logo, Watermark, or Branded Background?",
      logoYes: "Yes, I will send the logo / background on WhatsApp",
      logoNo: "No, please design a clean fitting background",
      lblLogoNote: "Logo, watermark, or brand asset notes",
      phLogoNote: "e.g., Academy PNG logo + subtle center watermark",
      lblFormats: "Required Delivery Formats",
      fmtPdf: "Print-ready High-Res PDF",
      fmtImg: "High-Quality Image (PNG / JPG)",
      fmtEditable: "Editable File (Word / PowerPoint)",
      lblDeadline: "Delivery Deadline",
      lblCount: "Number of Certificates",
      phCount: "e.g., 1 certificate or 25 trainee certificates",
      lblNotes: "Additional Notes on Colors or Style",
      phNotes: "e.g., Classic navy & gold border, or modern minimal blue style…",
      optTag: "(optional)",

      btnSubmit: "Send Certificate Request via WhatsApp",
      btnCopy: "Copy Request Text",
      btnReset: "Reset Form",
      previewTitle: "WhatsApp Message Preview",
      previewLive: "Live update",
      previewTip: "Once WhatsApp opens, you can attach your logo, signatures, or a list of names for batch certificates.",

      footerAbout: "Professional design and print-ready layout for official, training, and appreciation certificates.",
      footerLinksTitle: "Quick links",
      footerLinkHome: "Main site",
      footerLinkCv: "CV Templates Gallery",
      footerLinkPdf: "Print-ready PDF tools",
      footerLinkUni: "University Research Preparation",
      footerContactTitle: "Direct contact",
      footerContactText: "Need a single certificate or a full batch for a course or event? Message us directly.",
      footerWa: "Chat on WhatsApp",
      footerRights: "All rights reserved.",

      errRequired: "This field is required.",
      errPhone: "Enter a valid phone / WhatsApp number (at least 8 digits).",
      errBanner: "Please complete the required fields before sending: {fields}.",
      toastCopied: "Certificate request text copied to clipboard.",
      toastCopyFail: "Could not copy automatically — copy directly from the preview box.",
      toastSent: "Opening WhatsApp with your formatted certificate request…",
      toastReset: "Form cleared.",
      waGeneral: "Hello Mr. Karim, I have a question about the Certificate Design service.",

      msgHeader: "Hello Mr. Karim, I would like to request *Certificate Design* with the following details:",
      msgSec1: "*1) Client Details:*",
      msgClientName: "• Name: ",
      msgPhone: "• Contact / WhatsApp: ",
      msgEntity: "• Entity / Role: ",
      msgOrgName: "• Organization Name: ",
      msgSec2: "*2) Certificate Specifications:*",
      msgType: "• Certificate Type: ",
      msgLang: "• Language: ",
      msgOrient: "• Orientation: ",
      msgSize: "• Size: ",
      msgSec3: "*3) Certificate Text & Content:*",
      msgRecipient: "• Recipient Name (exact spelling): ",
      msgSubject: "• Title / Subject: ",
      msgBody: "• Certificate Wording: ",
      msgDatePeriod: "• Date / Period: ",
      msgSigners: "• Signatories / Titles: ",
      msgSec4: "*4) Branding, Delivery & Notes:*",
      msgLogo: "• Logo / Watermark: ",
      msgLogoNote: "• Logo / Brand Notes: ",
      msgFormats: "• Delivery Format: ",
      msgDeadline: "• Deadline: ",
      msgCount: "• Number of Certificates: ",
      msgNotes: "• Colors / Style Notes: ",
      msgEmptyVal: "—"
    }
  };

  var state = { lang: "ar" };
  var els = {};
  var toastTimer = null;

  function t(key) {
    var dict = I18N[state.lang] || I18N.ar;
    return dict[key] != null ? dict[key] : key;
  }

  function fill(str, params) {
    return String(str).replace(/\{(\w+)\}/g, function (m, k) {
      return params && params[k] != null ? params[k] : m;
    });
  }

  function waUrl(msg) {
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg);
  }

  function showToast(msg, tone) {
    if (!els.toast) return;
    els.toast.textContent = msg;
    els.toast.dataset.tone = tone || "info";
    els.toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      els.toast.classList.remove("show");
    }, 3800);
  }

  function selectedRadio(name, fallback) {
    var el = document.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : fallback;
  }

  function entityLabel() {
    var map = {
      individual: "entIndividual",
      academy: "entAcademy",
      company: "entCompany",
      education: "entEducation"
    };
    return map[els.entity.value] ? t(map[els.entity.value]) : "";
  }

  function typeLabel() {
    var val = els.type.value;
    if (val === "other") {
      var custom = els.typeOther.value.trim();
      return custom ? t("typeOther") + " (" + custom + ")" : t("typeOther");
    }
    var map = {
      appreciation: "typeAppreciation",
      experience: "typeExperience",
      course: "typeCourse",
      excellence: "typeExcellence"
    };
    return map[val] ? t(map[val]) : "";
  }

  function sizeLabel() {
    var val = els.size.value;
    if (val === "custom") {
      var custom = els.sizeCustom.value.trim();
      return custom ? custom : t("sizeCustom");
    }
    var map = { A4: "sizeA4", A5: "sizeA5", Letter: "sizeLetter" };
    return map[val] ? t(map[val]) : val;
  }

  function langLabel() {
    var val = selectedRadio("cdLang", "ar");
    if (val === "en") return t("langEn");
    if (val === "both") return t("langBoth");
    return t("langAr");
  }

  function formatsLabels() {
    var map = { pdf: "fmtPdf", img: "fmtImg", editable: "fmtEditable" };
    var out = [];
    Array.prototype.forEach.call(document.querySelectorAll('input[name="cdFmt"]:checked'), function (cb) {
      if (map[cb.value]) out.push(t(map[cb.value]));
    });
    return out;
  }

  function buildMessage() {
    var clientName = els.clientName.value.trim();
    var phone = els.phone.value.trim();
    var entity = entityLabel();
    var orgName = els.orgName.value.trim();

    var certType = typeLabel();
    var certLang = langLabel();
    var orient = selectedRadio("cdOrient", "landscape") === "portrait" ? t("orientPortrait") : t("orientLandscape");
    var size = sizeLabel();

    var recipient = els.recipient.value.trim();
    var subject = els.subject.value.trim();
    var body = els.body.value.trim();
    var datePeriod = els.datePeriod.value.trim();
    var signers = els.signers.value.trim();

    var logoVal = selectedRadio("cdLogo", "yes");
    var logoText = logoVal === "yes" ? t("logoYes") : t("logoNo");
    var logoNote = els.logoNote.value.trim();
    var fmts = formatsLabels();
    var deadline = els.deadline.value.trim();
    var count = els.count.value.trim();
    var notes = els.notes.value.trim();

    var lines = [t("msgHeader")];

    var sec1 = [];
    if (clientName) sec1.push(t("msgClientName") + clientName);
    if (phone) sec1.push(t("msgPhone") + phone);
    if (entity) sec1.push(t("msgEntity") + entity);
    if (orgName) sec1.push(t("msgOrgName") + orgName);
    if (sec1.length) {
      lines.push("", t("msgSec1"));
      lines = lines.concat(sec1);
    }

    var sec2 = [];
    if (certType) sec2.push(t("msgType") + certType);
    sec2.push(t("msgLang") + certLang);
    sec2.push(t("msgOrient") + orient);
    sec2.push(t("msgSize") + size);
    lines.push("", t("msgSec2"));
    lines = lines.concat(sec2);

    var sec3 = [];
    if (recipient) sec3.push(t("msgRecipient") + recipient);
    if (subject) sec3.push(t("msgSubject") + subject);
    if (body) sec3.push(t("msgBody") + body);
    if (datePeriod) sec3.push(t("msgDatePeriod") + datePeriod);
    if (signers) sec3.push(t("msgSigners") + signers);
    if (sec3.length) {
      lines.push("", t("msgSec3"));
      lines = lines.concat(sec3);
    }

    var sec4 = [t("msgLogo") + logoText];
    if (logoVal === "yes" && logoNote) sec4.push(t("msgLogoNote") + logoNote);
    if (fmts.length) {
      sec4.push(t("msgFormats") + fmts.join(state.lang === "ar" ? "، " : ", "));
    }
    if (deadline) sec4.push(t("msgDeadline") + deadline);
    if (count) sec4.push(t("msgCount") + count);
    if (notes) sec4.push(t("msgNotes") + notes);
    lines.push("", t("msgSec4"));
    lines = lines.concat(sec4);

    return lines.join("\n");
  }

  function updateConditionalFields() {
    if (els.typeOtherWrap) els.typeOtherWrap.hidden = els.type.value !== "other";
    if (els.sizeCustomWrap) els.sizeCustomWrap.hidden = els.size.value !== "custom";
    if (els.logoNoteWrap) els.logoNoteWrap.hidden = selectedRadio("cdLogo", "yes") !== "yes";
  }

  function updatePreview() {
    updateConditionalFields();
    if (els.preview) els.preview.textContent = buildMessage();
  }

  /* جميع الحقول اختيارية — لا يوجد أي حقل إجباري */
  function validateForm() {
    if (els.alert) {
      els.alert.hidden = true;
      els.alert.textContent = "";
    }
    return true;
  }

  function copyRequestText() {
    if (!validateForm()) return;
    var text = buildMessage();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () { showToast(t("toastCopied"), "success"); },
        function () { fallbackCopy(text); }
      );
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      ta.remove();
      showToast(t(ok ? "toastCopied" : "toastCopyFail"), ok ? "success" : "error");
    } catch (e) {
      showToast(t("toastCopyFail"), "error");
    }
  }

  function applyTexts() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
    document.title = t("pageTitle");

    Array.prototype.forEach.call(document.querySelectorAll("[data-cd-i18n]"), function (node) {
      var key = node.getAttribute("data-cd-i18n");
      var val = t(key);
      if (val != null) node.textContent = val;
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-cd-placeholder]"), function (node) {
      var key = node.getAttribute("data-cd-placeholder");
      var val = t(key);
      if (val != null) node.setAttribute("placeholder", val);
    });

    if (els.langToggleLabel) {
      els.langToggleLabel.textContent = state.lang === "ar" ? "English" : "العربية";
    }
    if (els.langToggle) {
      els.langToggle.setAttribute(
        "aria-label",
        state.lang === "ar" ? "Switch to English" : "التبديل إلى العربية"
      );
    }
    if (els.topWa) els.topWa.href = waUrl(t("waGeneral"));
    if (els.footerWa) els.footerWa.href = waUrl(t("waGeneral"));

    updatePreview();
  }

  function setLang(lang) {
    state.lang = lang === "en" ? "en" : "ar";
    try {
      window.localStorage.setItem(LANG_KEY, state.lang);
    } catch (e) { /* تجاهل */ }
    applyTexts();
  }

  function cacheEls() {
    els.form = document.getElementById("cdForm");
    els.alert = document.getElementById("cdAlert");
    els.clientName = document.getElementById("cdClientName");
    els.phone = document.getElementById("cdPhone");
    els.entity = document.getElementById("cdEntity");
    els.orgName = document.getElementById("cdOrgName");
    els.type = document.getElementById("cdType");
    els.typeOtherWrap = document.getElementById("cdTypeOtherWrap");
    els.typeOther = document.getElementById("cdTypeOther");
    els.size = document.getElementById("cdSize");
    els.sizeCustomWrap = document.getElementById("cdSizeCustomWrap");
    els.sizeCustom = document.getElementById("cdSizeCustom");
    els.recipient = document.getElementById("cdRecipient");
    els.subject = document.getElementById("cdSubject");
    els.body = document.getElementById("cdBody");
    els.datePeriod = document.getElementById("cdDatePeriod");
    els.signers = document.getElementById("cdSigners");
    els.logoNoteWrap = document.getElementById("cdLogoNoteWrap");
    els.logoNote = document.getElementById("cdLogoNote");
    els.deadline = document.getElementById("cdDeadline");
    els.count = document.getElementById("cdCount");
    els.notes = document.getElementById("cdNotes");

    els.errClientName = document.getElementById("errClientName");
    els.errPhone = document.getElementById("errPhone");
    els.errEntity = document.getElementById("errEntity");
    els.errType = document.getElementById("errType");
    els.errRecipient = document.getElementById("errRecipient");
    els.errSubject = document.getElementById("errSubject");
    els.errDeadline = document.getElementById("errDeadline");

    els.copy = document.getElementById("cdCopy");
    els.reset = document.getElementById("cdReset");
    els.preview = document.getElementById("cdPreview");
    els.langToggle = document.getElementById("cdLangToggle");
    els.langToggleLabel = document.getElementById("cdLangToggleLabel");
    els.topWa = document.getElementById("cdTopWa");
    els.footerWa = document.getElementById("cdFooterWa");
    els.toast = document.getElementById("cdToast");
  }

  function bindEvents() {
    els.form.addEventListener("input", function (event) {
      var target = event.target;
      if (target && target.classList && target.classList.contains("is-invalid")) {
        target.classList.remove("is-invalid");
        var errNode = target.parentNode && target.parentNode.querySelector(".cd-error");
        if (errNode) errNode.textContent = "";
      }
      updatePreview();
    });

    els.form.addEventListener("change", function (event) {
      var target = event.target;
      if (target && target.classList && target.classList.contains("is-invalid")) {
        target.classList.remove("is-invalid");
        var errNode = target.parentNode && target.parentNode.querySelector(".cd-error");
        if (errNode) errNode.textContent = "";
      }
      updatePreview();
    });

    els.form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!validateForm()) return;
      var msg = buildMessage();
      var url = waUrl(msg);
      showToast(t("toastSent"), "success");
      window.open(url, "_blank", "noopener,noreferrer");
    });

    els.copy.addEventListener("click", copyRequestText);

    els.reset.addEventListener("click", function () {
      els.form.reset();
      els.alert.hidden = true;
      els.alert.textContent = "";
      Array.prototype.forEach.call(els.form.querySelectorAll(".is-invalid"), function (el) {
        el.classList.remove("is-invalid");
      });
      Array.prototype.forEach.call(els.form.querySelectorAll(".cd-error"), function (el) {
        el.textContent = "";
      });
      updatePreview();
      showToast(t("toastReset"), "info");
    });

    if (els.langToggle) {
      els.langToggle.addEventListener("click", function () {
        setLang(state.lang === "ar" ? "en" : "ar");
      });
    }
  }

  function init() {
    cacheEls();
    if (!els.form) return;

    if (els.deadline) {
      var today = new Date();
      var yyyy = today.getFullYear();
      var mm = String(today.getMonth() + 1).padStart(2, "0");
      var dd = String(today.getDate()).padStart(2, "0");
      els.deadline.min = yyyy + "-" + mm + "-" + dd;
    }

    try {
      if (window.localStorage.getItem(LANG_KEY) === "en") state.lang = "en";
    } catch (e) { /* تجاهل */ }

    bindEvents();
    applyTexts();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
