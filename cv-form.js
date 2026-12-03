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

  function showError(name, message) {
    const wrap = getFieldWrap(name);
    if (!wrap) return;

    wrap.classList.add("has-error");
    const errorEl = wrap.querySelector('[data-error-for="' + name + '"]');
    if (errorEl) errorEl.textContent = message;

    wrap.querySelectorAll("input, textarea").forEach(function (input) {
      input.setAttribute("aria-invalid", "true");
    });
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

  function isPhoneValid(value) {
    const digits = cleanPhone(value).replace(/[^\d]/g, "");
    return digits.length >= 8 && digits.length <= 15;
  }

  function isEmailValid(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  }

  /* --------------------------------------------------------------------------
     التحقق من البيانات
     -------------------------------------------------------------------------- */
  function validateForm() {
    clearAllErrors();

    let firstInvalid = null;
    const errors = [];

    function invalid(name, message) {
      errors.push(name);
      showError(name, message);
      if (!firstInvalid) {
        const wrap = getFieldWrap(name);
        firstInvalid = wrap ? wrap.querySelector("input, textarea") : null;
      }
    }

    if (!getRadioValue("cvLang")) {
      invalid("cvLang", "اختار لغة السيرة الذاتية.");
    }

    if (!getValue("fullName")) {
      invalid("fullName", "اكتب الاسم بالكامل.");
    }

    if (!getValue("birthDate")) {
      invalid("birthDate", "اكتب تاريخ الميلاد (التقريبي مقبول).");
    }

    if (!getValue("phone1")) {
      invalid("phone1", "اكتب رقم التواصل الأساسي.");
    } else if (!isPhoneValid(getValue("phone1"))) {
      invalid("phone1", "اكتب رقم تواصل صحيح (8 أرقام على الأقل).");
    }

    if (!getValue("email")) {
      invalid("email", "اكتب البريد الإلكتروني.");
    } else if (!isEmailValid(getValue("email"))) {
      invalid("email", "اكتب بريدًا إلكترونيًا صحيحًا.");
    }

    if (!getValue("address")) {
      invalid("address", "اكتب العنوان.");
    }

    if (!getValue("education")) {
      invalid("education", "اكتب المؤهل الدراسي.");
    }

    if (!getValue("university")) {
      invalid("university", "اكتب الجامعة أو الجهة التعليمية.");
    }

    if (!getValue("department")) {
      invalid("department", "اكتب القسم أو التخصص.");
    }

    if (!getValue("grade")) {
      invalid("grade", "اكتب التقدير.");
    }

    if (!getValue("graduationDate")) {
      invalid("graduationDate", "اكتب سنة التخرج (التقريبي مقبول).");
    }

    if (!getValue("skills")) {
      invalid("skills", "اكتب مهاراتك.");
    }

    if (!getValue("languages")) {
      invalid("languages", "اكتب اللغات ومستوى الإجادة.");
    }

    if (!getRadioValue("computer")) {
      invalid("computer", "اختار نعم أو لا.");
    }

    if (!getRadioValue("photo")) {
      invalid("photo", "اختار هل تضيف صورة شخصية أم لا.");
    }

    if (!form.elements.consent.checked) {
      invalid("consent", "لازم توافق على إرسال البيانات عبر واتساب.");
    }

    if (errors.length > 0 && firstInvalid) {
      firstInvalid.focus({ preventScroll: true });
      firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    return errors.length === 0;
  }

  /* --------------------------------------------------------------------------
     بناء رسالة واتساب
     -------------------------------------------------------------------------- */
  function buildMessage() {
    const cvLang = getRadioValue("cvLang") === "en" ? "English" : "العربية";
    const phone1 = cleanPhone(getValue("phone1"));
    const phone2 = cleanPhone(getValue("phone2"));
    const phones = phone2 ? phone1 + " / " + phone2 : phone1;

    const lines = [
      "السلام عليكم أ/ كريم،",
      "دي بيانات السيرة الذاتية:",
      "",
      "*لغة السيرة الذاتية:* " + cvLang,
      "*الاسم:* " + getValue("fullName"),
      "*تاريخ الميلاد:* " + getValue("birthDate"),
      "*أرقام التواصل:* " + phones,
      "*البريد الإلكتروني:* " + getValue("email"),
    ];

    if (getValue("linkedin")) {
      lines.push("*LinkedIn:* " + getValue("linkedin"));
    }

    lines.push(
      "*العنوان:* " + getValue("address"),
      "",
      "*التعليم:*",
      "• المؤهل: " + getValue("education"),
      "• الجامعة / الجهة التعليمية: " + getValue("university"),
      "• القسم / التخصص: " + getValue("department"),
      "• التقدير: " + getValue("grade"),
      "• سنة التخرج: " + getValue("graduationDate")
    );

    if (getValue("experience")) {
      lines.push("", "*الخبرات العملية:*", getValue("experience"));
    }

    if (getValue("currentJob")) {
      lines.push("", "*الوظيفة الحالية:* " + getValue("currentJob"));
    }

    lines.push("", "*المهارات:*", getValue("skills"));

    if (getValue("hobbies")) {
      lines.push("", "*الهوايات:*", getValue("hobbies"));
    }

    lines.push("", "*اللغات:*", getValue("languages"));

    const computer = getRadioValue("computer") === "yes" ? "نعم" : "لا";
    const computerDetails = getValue("computerDetails");
    lines.push(
      "",
      "*إجادة الكمبيوتر والإنترنت:* " + computer + (computerDetails ? " — " + computerDetails : "")
    );

    if (getValue("certificates")) {
      lines.push("", "*الشهادات:*", getValue("certificates"));
    }

    if (getValue("courses")) {
      lines.push("", "*الكورسات والدورات التدريبية:*", getValue("courses"));
    }

    if (getValue("bio")) {
      lines.push("", "*نبذة:*", getValue("bio"));
    }

    const wantsPhoto = getRadioValue("photo") === "yes";
    lines.push(
      "",
      "*صورة شخصية:* " +
        (wantsPhoto ? "نعم — سأرسل الصورة على نفس المحادثة" : "لا")
    );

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

  /* --------------------------------------------------------------------------
     الأحداث
     -------------------------------------------------------------------------- */
  form.addEventListener("input", function (event) {
    if (event.target && event.target.name) clearError(event.target.name);
  });

  form.addEventListener("change", function (event) {
    if (event.target && event.target.name) clearError(event.target.name);
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!validateForm()) return;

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

  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
