/* ==========================================================================
   منطق نموذج خدمة عمل وإعداد الأبحاث الجامعية (للطلاب الجامعيين فقط)
   - دعم كامل للعربية (RTL) والإنجليزية (LTR)
   - التحقق من الحقول الأساسية مع تنبيهات واضحة
   - معاينة حية للرسالة المنسّقة + نسخ بنقرة واحدة + إرسال مباشر عبر واتساب
   ========================================================================== */
(function () {
  "use strict";

  var WA_NUMBER = "201158430402";
  var LANG_KEY = "ko-uni-research-lang";

  var I18N = {
    ar: {
      pageTitle: "عمل وإعداد الأبحاث الجامعية | Mr/ Karim Osama",
      backHome: "العودة للموقع",
      waShort: "واتساب",
      heroBadge: "مخصّصة للطلاب الجامعيين والأبحاث الجامعية فقط",
      heroTitle1: "عمل وإعداد",
      heroTitle2: "الأبحاث الجامعية",
      heroLead:
        "نساعد الطلاب الجامعيين في إعداد وهيكلة وتنظيم الأبحاث الجامعية بدقة عالية والتزام كامل بتعليمات الدكتور ودليل الكلية — بدايةً من الغلاف والمقدمة والمحاور وحتى الخاتمة والمراجع والتنسيق النهائي الجاهز للتسليم والطباعة.",
      heroPoint1: "التزام دقيق بعناصر البحث وتعليمات الدكتور والكلية والقسم",
      heroPoint2: "هيكلة منظمة وتنسيق احترافي جاهز للتسليم باللغة العربية أو الإنجليزية",
      heroPoint3: "وضوح كامل للمتطلبات وموعد التسليم قبل البدء لضمان أفضل جودة",
      howCardTitle: "كيف تطلب بحثك الجامعي؟",
      howStep1: "املأ بياناتك الجامعية وتفاصيل البحث وإشراف الدكتور والمواصفات بدقة.",
      howStep2: "راجع معاينة الطلب المنسّق وتأكد من موعد التسليم والعناصر المطلوبة.",
      howStep3: "اضغط إرسال لفتح واتساب برسالتك الجاهزة، وأرفق ملف التعليمات إن وُجد.",
      howCardNote: "لا يتم حفظ بياناتك على أي خادم؛ النموذج يجهّز رسالة مرتبة تُرسل مباشرة إلى واتساب.",

      formKicker: "نموذج طلب بحث جامعي",
      formTitle: "أدخل البيانات المتاحة لديك",
      formSubtitle: "جميع الحقول اختيارية — اكتب البيانات المتوفرة معك فقط وسنرتّبها لك تلقائياً في رسالة جاهزة للإرسال على واتساب.",

      sec1Title: "البيانات الأساسية للطالب",
      lblName: "الاسم الكامل",
      phName: "مثال: أحمد محمد علي",
      lblPhone: "رقم التواصل / واتساب",
      phPhone: "01xxxxxxxxx",
      lblUni: "الجامعة",
      phUni: "مثال: جامعة القاهرة / جامعة عين شمس",
      lblFaculty: "الكلية",
      phFaculty: "مثال: كلية التجارة / كلية الآداب / كلية الحقوق",
      lblDept: "القسم (والشعبة / البرنامج إن وُجد)",
      phDept: "مثال: قسم المحاسبة — شعبة إنجليزي",
      lblYear: "الفرقة / السنة الدراسية",
      optYearChoose: "اختر الفرقة الدراسية…",
      optYear1: "الفرقة الأولى",
      optYear2: "الفرقة الثانية",
      optYear3: "الفرقة الثالثة",
      optYear4: "الفرقة الرابعة",
      optYear5: "الفرقة الخامسة",
      optYear6: "الفرقة السادسة",

      sec2Title: "بيانات البحث والإشراف",
      lblTitle: "عنوان البحث أو الفكرة / الموضوع المقترح",
      phTitle: "اكتب عنوان البحث المطلوب أو الموضوع المحدد من الدكتور",
      lblCourse: "اسم المادة أو المقرر الدراسي",
      phCourse: "مثال: مبادئ الاقتصاد / القانون المدني",
      lblDoctor: "إشراف الدكتور (اسم الدكتور المشرف)",
      phDoctor: "مثال: أ.د/ أو د/ …",
      lblMode: "نظام البحث",
      modeIndividual: "فردي",
      modeGroup: "جماعي (مجموعة طلاب)",
      lblLang: "لغة البحث المطلوبة (عربي أم إنجليزي)",
      langAr: "بحث باللغة العربية",
      langEn: "بحث باللغة الإنجليزية",
      lblGroupCount: "عدد الطلاب في المجموعة أو أسماؤهم",
      phGroupCount: "مثال: 4 طلاب (أو اكتب الأسماء لتوضع على الغلاف)",

      sec3Title: "المواصفات والشروط",
      lblDeadline: "الموعد النهائي للتسليم (Deadline)",
      lblLength: "عدد الصفحات أو الكلمات المطلوب",
      phLength: "مثال: 15 صفحة أو 2500 كلمة",
      lblCitation: "نظام التوثيق أو المراجع المطلوب",
      citNone: "غير محدد — حسب التنسيق الجامعي القياسي",
      citFaculty: "وفق دليل الكلية أو تعليمات الدكتور",

      sec4Title: "متطلبات إضافية وتعليمات الدكتور",
      lblElements: "عناصر البحث المطلوبة",
      elCover: "غلاف جامعي منسّق",
      elIntro: "مقدمة",
      elTopics: "عناصر / محاور البحث",
      elConclusion: "خاتمة",
      elRefs: "قائمة مراجع",
      elTables: "جداول أو صور توضيحية",
      elPpt: "عرض تقديمي PowerPoint للبحث",
      lblNotes: "ملاحظات أو تعليمات الدكتور / الكلية",
      phNotes: "اكتب أي شروط خاصة من الدكتور أو الكلية (حجم الخط، الهوامش، محاور مطلوبة بعينها، إلخ)…",
      lblFile: "اسم ملف التعليمات أو المراجع (إن كنت ستجهزه وترسله)",
      phFile: "مثال: تعليمات البحث.pdf أو ملف المقرر.docx",
      hintFile: "بعد فتح محادثة واتساب يمكنك إرفاق هذا الملف مباشرة مع الرسالة.",
      optTag: "(اختياري)",

      btnSubmit: "إرسال طلب البحث عبر واتساب",
      btnCopy: "نسخ نص الطلب",
      btnReset: "إعادة الضبط",
      previewTitle: "معاينة رسالة واتساب",
      previewLive: "تحديث تلقائي",
      previewTip: "كلما كانت بيانات القسم وإشراف الدكتور والمواصفات أوضح، كان تنفيذ البحث الجامعي أدق وأسرع في التسليم.",

      footerAbout: "خدمة منظّمة لمساعدة الطلاب الجامعيين في عمل وإعداد الأبحاث الجامعية وتنسيقها بدقة وفق تعليمات الكلية والدكتور.",
      footerLinksTitle: "روابط سريعة",
      footerLinkHome: "الموقع الرئيسي",
      footerLinkPdf: "أدوات PDF الجاهزة للطباعة",
      footerLinkCv: "معرض قوالب السيرة الذاتية",
      footerLinkChecker: "فحص ملفات Word وPDF",
      footerContactTitle: "تواصل مباشر",
      footerContactText: "لديك استفسار سريع عن إعداد بحثك الجامعي؟ تواصل معنا عبر واتساب.",
      footerWa: "تواصل عبر واتساب",
      footerRights: "جميع الحقوق محفوظة.",

      errRequired: "هذا الحقل مطلوب.",
      errPhone: "أدخل رقم تواصل / واتساب صحيحاً (8 أرقام على الأقل).",
      errBanner: "يرجى استكمال الحقول الأساسية المطلوبة قبل الإرسال: {fields}.",
      toastCopied: "تم نسخ نص طلب البحث الجامعي بنجاح.",
      toastCopyFail: "تعذّر النسخ التلقائي — يمكنك نسخ النص من مربع المعاينة.",
      toastSent: "جارٍ فتح واتساب برسالة طلب البحث المنسّقة…",
      toastReset: "تم تفريغ النموذج.",
      waGeneral: "السلام عليكم أستاذ كريم، لدي استفسار بخصوص خدمة عمل وإعداد الأبحاث الجامعية للطلاب.",

      msgHeader: "السلام عليكم أستاذ كريم، أرغب في طلب *عمل وإعداد بحث جامعي* بالبيانات التالية:",
      msgSec1: "*1) بيانات الطالب:*",
      msgName: "• الاسم: ",
      msgPhone: "• رقم التواصل / واتساب: ",
      msgUni: "• الجامعة: ",
      msgFaculty: "• الكلية: ",
      msgDept: "• القسم / الشعبة: ",
      msgYear: "• الفرقة الدراسية: ",
      msgSec2: "*2) بيانات البحث والإشراف:*",
      msgTitle: "• عنوان / موضوع البحث: ",
      msgCourse: "• المادة / المقرر: ",
      msgDoctor: "• إشراف الدكتور: ",
      msgMode: "• نظام البحث: ",
      msgGroup: "• تفاصيل المجموعة: ",
      msgLang: "• لغة البحث: ",
      msgSec3: "*3) المواصفات والشروط:*",
      msgDeadline: "• الموعد النهائي للتسليم: ",
      msgLength: "• عدد الصفحات / الكلمات: ",
      msgCitation: "• نظام التوثيق / المراجع: ",
      msgSec4: "*4) العناصر والمتطلبات الإضافية:*",
      msgElements: "• العناصر المطلوبة: ",
      msgNotes: "• ملاحظات وتعليمات الدكتور / الكلية: ",
      msgFile: "• ملف التعليمات / المراجع المرفق: ",
      msgEmptyVal: "—"
    },

    en: {
      pageTitle: "University Research Preparation | Mr/ Karim Osama",
      backHome: "Back to site",
      waShort: "WhatsApp",
      heroBadge: "Dedicated exclusively to university students & university research papers",
      heroTitle1: "University Research",
      heroTitle2: "Preparation Service",
      heroLead:
        "We help university students prepare, structure, and format their university research papers accurately in full compliance with their professor's and faculty's instructions — from cover page, introduction, and core sections to conclusion, references, and print-ready layout.",
      heroPoint1: "Full adherence to faculty guidelines, department requirements, and professor instructions",
      heroPoint2: "Clear academic structure and clean formatting in Arabic or English",
      heroPoint3: "Upfront clarity on every requirement and delivery deadline for reliable quality",
      howCardTitle: "How to submit your request",
      howStep1: "Fill in your university details, research topic, supervising professor, and specifications.",
      howStep2: "Review the live formatted message and confirm your deadline and required elements.",
      howStep3: "Click Send to open WhatsApp with your structured request, and attach your guidelines file if available.",
      howCardNote: "No personal data is stored on any server; this form prepares a clean WhatsApp message on your device.",

      formKicker: "University Research Request Form",
      formTitle: "Enter whatever details you have",
      formSubtitle: "All fields are optional — fill in only the details available to you and send your organized request directly on WhatsApp.",

      sec1Title: "Student Basic Information",
      lblName: "Full Name",
      phName: "e.g., Ahmed Mohamed Ali",
      lblPhone: "Phone / WhatsApp Number",
      phPhone: "01xxxxxxxxx",
      lblUni: "University",
      phUni: "e.g., Cairo University / Ain Shams University",
      lblFaculty: "Faculty / College",
      phFaculty: "e.g., Faculty of Commerce / Arts / Law",
      lblDept: "Department (and Program / Section if applicable)",
      phDept: "e.g., Accounting Department — English Section",
      lblYear: "Academic Year / Level",
      optYearChoose: "Select academic year…",
      optYear1: "1st Year",
      optYear2: "2nd Year",
      optYear3: "3rd Year",
      optYear4: "4th Year",
      optYear5: "5th Year",
      optYear6: "6th Year",

      sec2Title: "Research & Supervision Details",
      lblTitle: "Research Title or Proposed Topic",
      phTitle: "Enter the required title or topic assigned by your professor",
      lblCourse: "Course / Subject Name",
      phCourse: "e.g., Principles of Economics / Civil Law",
      lblDoctor: "Supervising Professor (Dr. Name)",
      phDoctor: "e.g., Prof. / Dr. …",
      lblMode: "Research Type",
      modeIndividual: "Individual",
      modeGroup: "Group (Multiple Students)",
      lblLang: "Required Research Language (Arabic or English)",
      langAr: "Arabic Research",
      langEn: "English Research",
      lblGroupCount: "Number of Students or Group Names",
      phGroupCount: "e.g., 4 students (or list names for the cover page)",

      sec3Title: "Specifications & Conditions",
      lblDeadline: "Submission Deadline",
      lblLength: "Required Page or Word Count",
      phLength: "e.g., 15 pages or 2,500 words",
      lblCitation: "Required Citation / Reference Style",
      citNone: "Not specified — standard university formatting",
      citFaculty: "According to faculty guide / professor instructions",

      sec4Title: "Additional Elements & Instructions",
      lblElements: "Required Research Elements",
      elCover: "Formatted Cover Page",
      elIntro: "Introduction",
      elTopics: "Main Outline & Sections",
      elConclusion: "Conclusion",
      elRefs: "References List",
      elTables: "Tables or Illustrative Figures",
      elPpt: "PowerPoint Presentation for the Paper",
      lblNotes: "Professor / Faculty Notes & Instructions",
      phNotes: "Enter any specific rules (font size, margins, required topics, etc.)…",
      lblFile: "Guidelines or References File Name (if you will send one)",
      phFile: "e.g., Research-Guidelines.pdf or Course-Book.docx",
      hintFile: "After WhatsApp opens, you can attach this file directly in the chat.",
      optTag: "(optional)",

      btnSubmit: "Send Research Request via WhatsApp",
      btnCopy: "Copy Request Text",
      btnReset: "Reset Form",
      previewTitle: "WhatsApp Message Preview",
      previewLive: "Live update",
      previewTip: "Clearer department, professor, and guideline details ensure faster and more accurate delivery.",

      footerAbout: "A dedicated service helping university students prepare and format their university research papers accurately.",
      footerLinksTitle: "Quick links",
      footerLinkHome: "Main site",
      footerLinkPdf: "Print-ready PDF tools",
      footerLinkCv: "CV Templates Gallery",
      footerLinkChecker: "Word & PDF file check",
      footerContactTitle: "Direct contact",
      footerContactText: "Have a quick question about preparing your university research paper? Chat on WhatsApp.",
      footerWa: "Chat on WhatsApp",
      footerRights: "All rights reserved.",

      errRequired: "This field is required.",
      errPhone: "Enter a valid phone / WhatsApp number (at least 8 digits).",
      errBanner: "Please complete the required fields first: {fields}.",
      toastCopied: "Request text copied to clipboard.",
      toastCopyFail: "Could not copy automatically — copy directly from the preview box.",
      toastSent: "Opening WhatsApp with your formatted research request…",
      toastReset: "Form cleared.",
      waGeneral: "Hello Mr. Karim, I have a question about the University Research Preparation service.",

      msgHeader: "Hello Mr. Karim, I would like to request *University Research Preparation* with the following details:",
      msgSec1: "*1) Student Information:*",
      msgName: "• Name: ",
      msgPhone: "• Contact / WhatsApp: ",
      msgUni: "• University: ",
      msgFaculty: "• Faculty: ",
      msgDept: "• Department / Section: ",
      msgYear: "• Academic Year: ",
      msgSec2: "*2) Research & Supervision:*",
      msgTitle: "• Research Title / Topic: ",
      msgCourse: "• Course / Subject: ",
      msgDoctor: "• Supervising Professor: ",
      msgMode: "• Research Type: ",
      msgGroup: "• Group Details: ",
      msgLang: "• Research Language: ",
      msgSec3: "*3) Specifications:*",
      msgDeadline: "• Deadline: ",
      msgLength: "• Pages / Word Count: ",
      msgCitation: "• Citation / Reference Style: ",
      msgSec4: "*4) Additional Elements & Notes:*",
      msgElements: "• Required Elements: ",
      msgNotes: "• Professor / Faculty Notes: ",
      msgFile: "• Guidelines / References File: ",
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

  function selectedYearLabel() {
    var val = els.year.value;
    if (!val) return "";
    var map = {
      year1: "optYear1",
      year2: "optYear2",
      year3: "optYear3",
      year4: "optYear4",
      year5: "optYear5",
      year6: "optYear6"
    };
    return map[val] ? t(map[val]) : val;
  }

  function selectedCitationLabel() {
    var val = els.citation.value;
    if (val === "none") return t("citNone");
    if (val === "faculty") return t("citFaculty");
    return val;
  }

  function selectedElementsLabels() {
    var map = {
      cover: "elCover",
      intro: "elIntro",
      topics: "elTopics",
      conclusion: "elConclusion",
      refs: "elRefs",
      tables: "elTables",
      ppt: "elPpt"
    };
    var out = [];
    Array.prototype.forEach.call(document.querySelectorAll('input[name="urElem"]:checked'), function (cb) {
      if (map[cb.value]) out.push(t(map[cb.value]));
    });
    return out;
  }

  function buildMessage() {
    var name = els.name.value.trim();
    var phone = els.phone.value.trim();
    var uni = els.uni.value.trim();
    var faculty = els.faculty.value.trim();
    var dept = els.dept.value.trim();
    var year = selectedYearLabel();

    var title = els.title.value.trim();
    var course = els.course.value.trim();
    var doctor = els.doctor.value.trim();
    var mode = selectedRadio("urMode", "individual");
    var modeLabel = mode === "group" ? t("modeGroup") : t("modeIndividual");
    var groupInfo = els.groupCount.value.trim();
    var rLang = selectedRadio("urLang", "ar") === "en" ? t("langEn") : t("langAr");

    var deadline = els.deadline.value.trim();
    var lengthReq = els.length.value.trim();
    var citVal = els.citation.value;
    var citation = citVal && citVal !== "none" ? selectedCitationLabel() : "";

    var elems = selectedElementsLabels();
    var notes = els.notes.value.trim();
    var fileNote = els.file.value.trim();

    var lines = [t("msgHeader")];

    var sec1 = [];
    if (name) sec1.push(t("msgName") + name);
    if (phone) sec1.push(t("msgPhone") + phone);
    if (uni) sec1.push(t("msgUni") + uni);
    if (faculty) sec1.push(t("msgFaculty") + faculty);
    if (dept) sec1.push(t("msgDept") + dept);
    if (year) sec1.push(t("msgYear") + year);
    if (sec1.length) {
      lines.push("", t("msgSec1"));
      lines = lines.concat(sec1);
    }

    var sec2 = [t("msgLang") + rLang, t("msgMode") + modeLabel];
    if (mode === "group" && groupInfo) sec2.push(t("msgGroup") + groupInfo);
    if (title) sec2.push(t("msgTitle") + title);
    if (course) sec2.push(t("msgCourse") + course);
    if (doctor) sec2.push(t("msgDoctor") + doctor);
    lines.push("", t("msgSec2"));
    lines = lines.concat(sec2);

    var sec3 = [];
    if (deadline) sec3.push(t("msgDeadline") + deadline);
    if (lengthReq) sec3.push(t("msgLength") + lengthReq);
    if (citation) sec3.push(t("msgCitation") + citation);
    if (sec3.length) {
      lines.push("", t("msgSec3"));
      lines = lines.concat(sec3);
    }

    var sec4 = [];
    if (elems.length) {
      sec4.push(t("msgElements") + elems.join(state.lang === "ar" ? "، " : ", "));
    }
    if (notes) sec4.push(t("msgNotes") + notes);
    if (fileNote) sec4.push(t("msgFile") + fileNote);
    if (sec4.length) {
      lines.push("", t("msgSec4"));
      lines = lines.concat(sec4);
    }

    return lines.join("\n");
  }

  function updatePreview() {
    var isGroup = selectedRadio("urMode", "individual") === "group";
    if (els.groupWrap) els.groupWrap.hidden = !isGroup;
    if (els.preview) els.preview.textContent = buildMessage();
  }

  /* جميع الحقول اختيارية — لا يوجد أي حقل إجباري يعطّل الإرسال أو النسخ */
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

    Array.prototype.forEach.call(document.querySelectorAll("[data-ur-i18n]"), function (node) {
      var key = node.getAttribute("data-ur-i18n");
      var val = t(key);
      if (val != null) node.textContent = val;
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-ur-placeholder]"), function (node) {
      var key = node.getAttribute("data-ur-placeholder");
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
    els.form = document.getElementById("urForm");
    els.alert = document.getElementById("urAlert");
    els.name = document.getElementById("urName");
    els.phone = document.getElementById("urPhone");
    els.uni = document.getElementById("urUni");
    els.faculty = document.getElementById("urFaculty");
    els.dept = document.getElementById("urDept");
    els.year = document.getElementById("urYear");
    els.title = document.getElementById("urTitle");
    els.course = document.getElementById("urCourse");
    els.doctor = document.getElementById("urDoctor");
    els.groupWrap = document.getElementById("urGroupWrap");
    els.groupCount = document.getElementById("urGroupCount");
    els.deadline = document.getElementById("urDeadline");
    els.length = document.getElementById("urLength");
    els.citation = document.getElementById("urCitation");
    els.notes = document.getElementById("urNotes");
    els.file = document.getElementById("urFile");

    els.errName = document.getElementById("errName");
    els.errPhone = document.getElementById("errPhone");
    els.errUni = document.getElementById("errUni");
    els.errFaculty = document.getElementById("errFaculty");
    els.errDept = document.getElementById("errDept");
    els.errYear = document.getElementById("errYear");
    els.errTitle = document.getElementById("errTitle");
    els.errCourse = document.getElementById("errCourse");
    els.errDoctor = document.getElementById("errDoctor");
    els.errDeadline = document.getElementById("errDeadline");

    els.copy = document.getElementById("urCopy");
    els.reset = document.getElementById("urReset");
    els.preview = document.getElementById("urPreview");
    els.langToggle = document.getElementById("urLangToggle");
    els.langToggleLabel = document.getElementById("urLangToggleLabel");
    els.topWa = document.getElementById("urTopWa");
    els.footerWa = document.getElementById("urFooterWa");
    els.toast = document.getElementById("urToast");
  }

  function bindEvents() {
    els.form.addEventListener("input", function (event) {
      var target = event.target;
      if (target && target.classList && target.classList.contains("is-invalid")) {
        target.classList.remove("is-invalid");
        var errNode = target.parentNode && target.parentNode.querySelector(".ur-error");
        if (errNode) errNode.textContent = "";
      }
      updatePreview();
    });

    els.form.addEventListener("change", function (event) {
      var target = event.target;
      if (target && target.classList && target.classList.contains("is-invalid")) {
        target.classList.remove("is-invalid");
        var errNode = target.parentNode && target.parentNode.querySelector(".ur-error");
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
      Array.prototype.forEach.call(els.form.querySelectorAll(".ur-error"), function (el) {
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

    /* منع اختيار تاريخ تسليم في الماضي */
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
