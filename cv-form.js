/**
 * ============================================================================
 * نموذج تجهيز السيرة الذاتية
 * - يجمع البيانات ويتحقق منها في المتصفح.
 * - يجهّز رسالة واتساب كاملة (بدون أي سيرفر أو تخزين).
 * - يوفّر نسخ الرسالة أو تحميلها كملف نصي كحل احتياطي.
 * ============================================================================
 */
(function () {
  "use strict";

  // عند فتح النموذج داخل النافذة المنبثقة، نخفي الهيدر والمقدمة والفوتر.
  if (new URLSearchParams(window.location.search).get("embed") === "1") {
    document.documentElement.classList.add("cv-embed");
  }

  const WHATSAPP_NUMBER = "201158430402";

  const form = document.getElementById("cvForm");
  if (!form) return;

  const result = document.getElementById("cvResult");
  const openWhatsAppLink = document.getElementById("cvOpenWhatsApp");
  const copyBtn = document.getElementById("cvCopyBtn");
  const downloadBtn = document.getElementById("cvDownloadBtn");
  const photoHint = document.getElementById("cvPhotoHint");
  const resetBtn = document.getElementById("cvResetBtn");
  const clearCvStyleBtn = document.getElementById("clearCvStyle");
  const yearEl = document.getElementById("cvYear");

  let lastMessage = "";
  let copyResetTimer = null;

  /* --------------------------------------------------------------------------
     أدوات مساعدة
     -------------------------------------------------------------------------- */
  function getValue(name) {
    const field = form.elements[name];
    if (!field) return "";
    if (typeof field.value === "string") return field.value.trim();
    return "";
  }

  function getRadioValue(name) {
    const checked = form.querySelector('input[name="' + name + '"]:checked');
    return checked ? checked.value : "";
  }

  function getFieldWrap(name) {
    return form.querySelector('[data-field="' + name + '"]');
  }

  function clearError(name) {
    if (!name) return;
    const wrap = getFieldWrap(name);
    if (!wrap) return;

    wrap.classList.remove("has-error");
    const errorEl = wrap.querySelector('[data-error-for="' + name + '"]');
    if (errorEl) errorEl.textContent = "";

    wrap.querySelectorAll("input, textarea").forEach(function (input) {
      input.removeAttribute("aria-invalid");
    });
  }

  function clearAllErrors() {
    form.querySelectorAll(".has-error").forEach(function (wrap) {
      wrap.classList.remove("has-error");
    });
    form.querySelectorAll(".field-error").forEach(function (errorEl) {
      errorEl.textContent = "";
    });
    form.querySelectorAll("[aria-invalid]").forEach(function (input) {
      input.removeAttribute("aria-invalid");
    });
  }

  // الحقل الإجباري الوحيد: لغة السيرة الذاتية (عربي / English).
  function validateLanguage() {
    if (getRadioValue("cvLang")) return true;

    const wrap = getFieldWrap("cvLang");
    if (!wrap) return false;

    wrap.classList.add("has-error");
    const errorEl = wrap.querySelector('[data-error-for="cvLang"]');
    if (errorEl) errorEl.textContent = "اختار لغة السيرة الذاتية (عربي أو English) قبل الإرسال.";

    wrap.querySelectorAll("input").forEach(function (input) {
      input.setAttribute("aria-invalid", "true");
    });

    const firstInput = wrap.querySelector("input");
    if (firstInput) {
      firstInput.focus({ preventScroll: true });
      wrap.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    return false;
  }

  // تحويل الأرقام العربية/الفارسية إلى أرقام إنجليزية لتسهيل النسخ والاتصال.
  function normalizeDigits(value) {
    return String(value)
      .replace(/[٠-٩]/g, function (digit) {
        return String(digit.charCodeAt(0) - 0x0660);
      })
      .replace(/[۰-۹]/g, function (digit) {
        return String(digit.charCodeAt(0) - 0x06f0);
      });
  }

  function cleanPhone(value) {
    return normalizeDigits(value).replace(/[^\d+]/g, "");
  }

  /* --------------------------------------------------------------------------
     بناء رسالة واتساب
     كل الحقول اختيارية: نضيف فقط ما يملأه العميل، ونرسل حتى لو البيانات ناقصة.
     -------------------------------------------------------------------------- */
  function buildMessage() {
    const langValue = getRadioValue("cvLang");
    const cvLang =
      langValue === "en" ? "English" : langValue === "ar" ? "العربية" : "غير محددة";

    const styleValue = getRadioValue("cvStyle");
    const cvStyle =
      styleValue === "ats"
        ? "نظام الـ ATS"
        : styleValue === "regular"
          ? "النظام العادي (الألوان)"
          : "";

    const phone1 = cleanPhone(getValue("phone1"));
    const phone2 = cleanPhone(getValue("phone2"));
    const phones = [phone1, phone2].filter(Boolean).join(" / ");

    const lines = [
      "السلام عليكم أ/ كريم،",
      "دي بيانات السيرة الذاتية:",
      "",
      "*لغة السيرة الذاتية:* " + cvLang,
    ];

    if (cvStyle) {
      lines.push("*نظام السيرة الذاتية:* " + cvStyle);
    }

    let hasDetails = false;

    function addLine(label, value) {
      const clean = String(value || "").trim();
      if (!clean) return;
      hasDetails = true;
      lines.push("*" + label + ":* " + clean);
    }

    function addSection(title, rows) {
      const body = rows.filter(function (row) {
        return String(row[1] || "").trim();
      });
      if (body.length === 0) return;
      hasDetails = true;
      lines.push("", "*" + title + ":*");
      body.forEach(function (row) {
        lines.push("• " + row[0] + ": " + String(row[1]).trim());
      });
    }

    addLine("الاسم", getValue("fullName"));
    addLine("تاريخ الميلاد", getValue("birthDate"));
    addLine("أرقام التواصل", phones);
    addLine("البريد الإلكتروني", getValue("email"));
    addLine("LinkedIn", getValue("linkedin"));
    addLine("العنوان", getValue("address"));

    addSection("التعليم", [
      ["المؤهل", getValue("education")],
      ["الجامعة / الجهة التعليمية", getValue("university")],
      ["القسم / التخصص", getValue("department")],
      ["التقدير", getValue("grade")],
      ["سنة التخرج", getValue("graduationDate")],
    ]);

    addSection("الخبرات العملية", [["التفاصيل", getValue("experience")]]);
    addLine("الوظيفة الحالية", getValue("currentJob"));
    addSection("المهارات", [["التفاصيل", getValue("skills")]]);
    addSection("الهوايات", [["التفاصيل", getValue("hobbies")]]);
    addSection("اللغات", [["التفاصيل", getValue("languages")]]);

    const computer = getRadioValue("computer");
    if (computer === "yes" || computer === "no") {
      addLine(
        "إجادة الكمبيوتر والإنترنت",
        (computer === "yes" ? "نعم" : "لا") +
          (getValue("computerDetails") ? " — " + getValue("computerDetails") : "")
      );
    }

    addSection("الشهادات", [["التفاصيل", getValue("certificates")]]);
    addSection("الكورسات والدورات التدريبية", [["التفاصيل", getValue("courses")]]);
    addSection("نبذة", [["التفاصيل", getValue("bio")]]);

    const photo = getRadioValue("photo");
    if (photo === "yes") {
      addLine("صورة شخصية", "نعم — سأرسل الصورة على نفس المحادثة");
    } else if (photo === "no") {
      addLine("صورة شخصية", "لا");
    }

    if (!hasDetails) {
      lines.push("", "لم أملأ باقي البيانات الآن، وسأرسل التفاصيل في رسائل تالية.");
    }

    lines.push("", "شكرًا 🌟");

    return lines.join("\n");
  }

  function buildWhatsAppUrl(message) {
    return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(message);
  }

  /* --------------------------------------------------------------------------
     النسخ والتحميل
     -------------------------------------------------------------------------- */
  function fallbackCopy(text) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-1000px";
    textarea.style.opacity = "0";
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

  function copyMessage() {
    if (!lastMessage) return;

    const resetLabel = function () {
      window.clearTimeout(copyResetTimer);
      copyResetTimer = window.setTimeout(function () {
        copyBtn.textContent = "نسخ البيانات";
      }, 2400);
    };

    const onSuccess = function () {
      copyBtn.textContent = "✓ تم النسخ";
      resetLabel();
    };

    const onFailure = function () {
      copyBtn.textContent = "تعذر النسخ — استخدم التحميل";
      resetLabel();
    };

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(lastMessage).then(onSuccess).catch(function () {
        if (fallbackCopy(lastMessage)) onSuccess();
        else onFailure();
      });
      return;
    }

    if (fallbackCopy(lastMessage)) onSuccess();
    else onFailure();
  }

  function downloadMessage() {
    if (!lastMessage) return;

    const blob = new Blob([lastMessage], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    const safeName = (getValue("fullName") || "cv-data")
      .replace(/[\\/:*?"<>|]+/g, "-")
      .replace(/\s+/g, "-")
      .slice(0, 40);

    link.href = url;
    link.download = "CV-" + safeName + ".txt";
    document.body.appendChild(link);
    link.click();
    link.remove();

    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1200);
  }

  function syncClearStyleButton() {
    if (!clearCvStyleBtn) return;
    clearCvStyleBtn.hidden = !getRadioValue("cvStyle");
  }

  /* --------------------------------------------------------------------------
     الأحداث
     -------------------------------------------------------------------------- */
  form.addEventListener("input", function (event) {
    if (event.target && event.target.name) clearError(event.target.name);
  });

  form.addEventListener("change", function (event) {
    if (event.target && event.target.name) {
      clearError(event.target.name);
      if (event.target.name === "cvStyle") syncClearStyleButton();
    }
  });

  if (clearCvStyleBtn) {
    clearCvStyleBtn.addEventListener("click", function () {
      form.querySelectorAll('input[name="cvStyle"]').forEach(function (input) {
        input.checked = false;
      });
      syncClearStyleButton();
    });
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    // كل الحقول اختيارية ما عدا لغة السيرة الذاتية.
    clearAllErrors();
    if (!validateLanguage()) return;

    lastMessage = buildMessage();

    const url = buildWhatsAppUrl(lastMessage);
    if (openWhatsAppLink) openWhatsAppLink.setAttribute("href", url);

    const wantsPhoto = getRadioValue("photo") === "yes";
    if (photoHint) photoHint.hidden = !wantsPhoto;

    if (result) {
      result.hidden = false;
      result.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    // فتح واتساب مباشرة داخل نفس تفاعل المستخدم (قبل أي انتظار) لتجنّب حظر النوافذ.
    window.open(url, "_blank", "noopener,noreferrer");
  });

  if (copyBtn) copyBtn.addEventListener("click", copyMessage);
  if (downloadBtn) downloadBtn.addEventListener("click", downloadMessage);

  if (resetBtn) {
    form.addEventListener("reset", function () {
      window.setTimeout(function () {
        clearAllErrors();
        lastMessage = "";
        if (result) result.hidden = true;
        if (photoHint) photoHint.hidden = true;
        if (copyBtn) copyBtn.textContent = "نسخ البيانات";
        syncClearStyleButton();
      }, 0);
    });
  }

  /* --------------------------------------------------------------------------
     تهيئة
     -------------------------------------------------------------------------- */
  document.querySelectorAll("[data-wa-message]").forEach(function (link) {
    const message = link.getAttribute("data-wa-message");
    if (message) link.setAttribute("href", buildWhatsAppUrl(message));
  });

  syncClearStyleButton();

  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
