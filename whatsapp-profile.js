/* ==========================================================================
   بطاقة بروفايل واتساب عند المرور على أزرار التواصل
   تعمل على كل صفحات الموقع: تُنشئ بطاقة واحدة عند أول استخدام،
   ثم تعرضها فوق/تحت أي رابط wa.me مع صورة البروفايل والاسم والرقم.
   لا تمنع النقر إطلاقًا (pointer-events: none) وتُخفى على شاشات اللمس.
   ========================================================================== */
(function () {
  "use strict";

  var CARD_ID = "waProfileCard";
  var script = document.currentScript;
  var base = script && script.src ? script.src.replace(/[^/]*$/, "") : "";
  var avatarSrc = base + "images/whatsapp-profile.jpg";
  var HOVER_QUERY = "(hover: hover) and (pointer: fine)";

  var card = null;
  var currentLink = null;
  var showTimer = 0;
  var hideTimer = 0;
  var scrollRaf = 0;

  function canHover() {
    return !!(window.matchMedia && window.matchMedia(HOVER_QUERY).matches);
  }

  function isWaLink(node) {
    if (!node || node.nodeType !== 1) return false;
    var link = node.closest ? node.closest('a[href*="wa.me/"]') : null;
    return link || false;
  }

  function isEnglish() {
    return /^en/i.test(document.documentElement.lang || "");
  }

  function buildCard() {
    if (card && card.isConnected) return card;
    if (card) card = null;
    card = document.createElement("div");
    card.id = CARD_ID;
    card.className = "wa-profile";
    card.setAttribute("role", "tooltip");
    card.setAttribute("aria-hidden", "true");
    card.setAttribute("data-wa-profile-card", "");
    card.innerHTML =
      '<div class="wa-profile__cover" aria-hidden="true">' +
        '<span class="wa-profile__glyph">' +
          '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">' +
            '<path d="M20.52 3.48A11.82 11.82 0 0 0 12.06 0C5.48 0 .12 5.35.12 11.94c0 2.1.55 4.16 1.59 5.97L0 24l6.26-1.64a11.9 11.9 0 0 0 5.8 1.48h.01c6.58 0 11.93-5.36 11.93-11.94 0-3.19-1.24-6.18-3.48-8.42zM12.07 21.82h-.01a9.87 9.87 0 0 1-5.04-1.38l-.36-.21-3.71.97.99-3.62-.24-.37a9.87 9.87 0 0 1-1.52-5.27c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.46-4.44 9.88-9.91 9.88zm5.43-7.41c-.3-.15-1.76-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.71.23 1.36.2 1.88.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z"/>' +
          '</svg>' +
        '</span>' +
        '<span class="wa-profile__brand">WhatsApp</span>' +
        '<span class="wa-profile__verified" aria-hidden="true">' +
          '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' +
            '<path d="M20 6L9 17l-5-5"/>' +
          '</svg>' +
        '</span>' +
      '</div>' +
      '<div class="wa-profile__avatar-wrap">' +
        '<span class="wa-profile__initials" aria-hidden="true">KO</span>' +
        '<img class="wa-profile__avatar" src="' + avatarSrc + '" alt="" width="78" height="78" decoding="async" />' +
        '<span class="wa-profile__avatar-dot" aria-hidden="true"></span>' +
      '</div>' +
      '<div class="wa-profile__content">' +
        '<strong class="wa-profile__name" dir="auto">Mr/ Karim Osama</strong>' +
        '<span class="wa-profile__role"></span>' +
        '<span class="wa-profile__about"></span>' +
        '<span class="wa-profile__meta">' +
          '<span class="wa-profile__status"><i aria-hidden="true"></i><span class="wa-profile__status-text"></span></span>' +
          '<span class="wa-profile__phone" dir="ltr">01158430402</span>' +
        '</span>' +
        '<span class="wa-profile__cta">' +
          '<span class="wa-profile__cta-text"></span>' +
          '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/>' +
          '</svg>' +
        '</span>' +
      '</div>' +
      '<span class="wa-profile__arrow" aria-hidden="true"></span>';

    var img = card.querySelector(".wa-profile__avatar");
    if (img) {
      img.addEventListener("error", function () {
        img.style.display = "none";
      });
    }

    document.body.appendChild(card);
    return card;
  }

  function applyTexts() {
    if (!card) return;
    var en = isEnglish();
    card.querySelector(".wa-profile__role").textContent = en
      ? "Business account"
      : "حساب أعمال";
    card.querySelector(".wa-profile__about").textContent = en
      ? "Academic formatting, books, presentations & CVs"
      : "تنسيق أكاديمي · كتب · عروض · سير ذاتية";
    card.querySelector(".wa-profile__status-text").textContent = en
      ? "Available now"
      : "متاح للرد الآن";
    card.querySelector(".wa-profile__cta-text").textContent = en
      ? "Start a WhatsApp chat"
      : "ابدأ محادثة واتساب";
    card.setAttribute(
      "aria-label",
      en
        ? "WhatsApp profile: Mr/ Karim Osama, 01158430402"
        : "بروفايل واتساب: Mr/ Karim Osama، 01158430402"
    );
  }

  function positionCard(link) {
    var gap = 14;
    var pad = 8;
    var rect = link.getBoundingClientRect();
    var cw = card.offsetWidth;
    var ch = card.offsetHeight;
    var side = "top";
    var top = rect.top - ch - gap;

    if (top < pad) {
      side = "bottom";
      top = rect.bottom + gap;
      if (top + ch > window.innerHeight - pad) {
        top = Math.max(pad, window.innerHeight - ch - pad);
      }
    }

    var left = rect.left + rect.width / 2 - cw / 2;
    left = Math.max(pad, Math.min(left, window.innerWidth - cw - pad));

    var arrowX = rect.left + rect.width / 2 - left;
    arrowX = Math.max(18, Math.min(arrowX, cw - 18));

    card.style.left = Math.round(left) + "px";
    card.style.top = Math.round(top) + "px";
    card.style.setProperty("--wa-arrow-x", Math.round(arrowX) + "px");
    card.setAttribute("data-side", side);
  }

  function showCard(link) {
    if (!canHover() || !link) return;
    window.clearTimeout(showTimer);
    window.clearTimeout(hideTimer);
    if (currentLink && currentLink !== link) {
      currentLink.classList.remove("wa-profile-active");
    }
    if (!card) buildCard();
    applyTexts();
    currentLink = link;
    link.classList.add("wa-profile-active");
    card.classList.add("is-visible");
    card.setAttribute("aria-hidden", "false");
    positionCard(link);
  }

  function onScroll() {
    if (!currentLink || !card || !card.classList.contains("is-visible")) return;
    if (scrollRaf) return;
    scrollRaf = window.requestAnimationFrame(function () {
      scrollRaf = 0;
      if (!currentLink) return;
      var rect = currentLink.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) {
        hideCard();
        return;
      }
      positionCard(currentLink);
    });
  }

  function hideCard() {
    window.clearTimeout(showTimer);
    window.clearTimeout(hideTimer);
    if (currentLink) {
      currentLink.classList.remove("wa-profile-active");
      currentLink = null;
    }
    if (card) {
      card.classList.remove("is-visible");
      card.setAttribute("aria-hidden", "true");
    }
  }

  function scheduleHide() {
    window.clearTimeout(hideTimer);
    hideTimer = window.setTimeout(hideCard, 120);
  }

  function onPointerOver(event) {
    var link = isWaLink(event.target);
    if (!link) return;
    window.clearTimeout(hideTimer);
    window.clearTimeout(showTimer);
    if (link === currentLink) return;
    showTimer = window.setTimeout(function () {
      showCard(link);
    }, 130);
  }

  function onPointerOut(event) {
    var link = isWaLink(event.target);
    if (!link) return;
    window.clearTimeout(showTimer);
    if (event.relatedTarget && link.contains(event.relatedTarget)) return;
    scheduleHide();
  }

  function onFocusIn(event) {
    var link = isWaLink(event.target);
    if (!link) return;
    showCard(link);
  }

  function onFocusOut(event) {
    if (currentLink && event.target === currentLink) scheduleHide();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bind);
  } else {
    bind();
  }

  function bind() {
    if (!canHover()) return;
    document.addEventListener("pointerover", onPointerOver, true);
    document.addEventListener("pointerout", onPointerOut, true);
    document.addEventListener("focusin", onFocusIn, true);
    document.addEventListener("focusout", onFocusOut, true);
    document.addEventListener("pointerdown", function (event) {
      if (isWaLink(event.target)) hideCard();
    }, true);
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") hideCard();
    });
    document.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", hideCard);
    window.addEventListener("blur", hideCard);

    if (window.MutationObserver) {
      new MutationObserver(function () {
        if (card && card.classList.contains("is-visible")) applyTexts();
      }).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["lang"]
      });
    }
  }
})();
