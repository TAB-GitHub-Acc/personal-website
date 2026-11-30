(function () {
  "use strict";

  var profile = window.PROFILE;
  if (!profile) return;

  function setText(id, value) {
    var node = document.getElementById(id);
    if (node && value !== undefined && value !== null) {
      node.textContent = value;
    }
  }

  // Metadata & Header
  document.title = profile.meta.title;
  setText("nav-wordmark", profile.meta.wordmark);
  setText("footer-note", profile.meta.footerNote);

  // Hero
  setText("hero-name", profile.hero.name);
  setText("hero-context", profile.hero.context);
  setText("hero-intro", profile.hero.intro);
  setText("hero-primary-cta-label", profile.hero.primaryCtaLabel);
  setText("hero-secondary-cta", profile.hero.secondaryCtaLabel);

  var heroPhoto = document.getElementById("hero-photo");
  if (heroPhoto) {
    heroPhoto.src = profile.hero.photoSrc;
    heroPhoto.alt = profile.hero.photoAlt;
  }

  // Education
  setText("education-label", profile.education.label);
  setText("education-degree", profile.education.degree);
  setText("education-meta", profile.education.meta);
  setText("education-description", profile.education.description);

  // Investing & Secondary Interest
  setText("investing-label", profile.investing.label);
  setText("investing-heading", profile.investing.heading);
  setText("investing-description", profile.investing.description);

  var topicsList = document.getElementById("investing-topics");
  if (topicsList && Array.isArray(profile.investing.topics)) {
    topicsList.innerHTML = "";
    profile.investing.topics.forEach(function (topic) {
      var li = document.createElement("li");
      li.className = "topic-item";
      li.textContent = topic;
      topicsList.appendChild(li);
    });
  }

  setText("other-label", profile.otherInterest.label);
  setText("other-heading", profile.otherInterest.heading);
  setText("other-description", profile.otherInterest.description);

  var otherTopicsList = document.getElementById("other-topics");
  if (otherTopicsList && Array.isArray(profile.otherInterest.topics)) {
    otherTopicsList.innerHTML = "";
    profile.otherInterest.topics.forEach(function (topic) {
      var li = document.createElement("li");
      li.className = "topic-item";
      li.textContent = topic;
      otherTopicsList.appendChild(li);
    });
  }

  // Connect
  setText("connect-heading", profile.contact.heading);
  setText("connect-description", profile.contact.description);
  setText("connect-linkedin-label", profile.contact.primaryLabel);

  var linkedinLinks = [
    document.getElementById("hero-primary-cta"),
    document.getElementById("connect-linkedin")
  ];
  linkedinLinks.forEach(function (link) {
    if (link) link.href = profile.contact.linkedinUrl;
  });

  // Quiet Toast
  var toastEl = document.getElementById("toast");
  var toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("is-visible");
    }, 2400);
  }

  // Clipboard Copy with fallback
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        var ok = document.execCommand("copy");
        document.body.removeChild(ta);
        if (ok) resolve();
        else reject(new Error("Copy failed"));
      } catch (err) {
        document.body.removeChild(ta);
        reject(err);
      }
    });
  }

  var copyLinkBtn = document.getElementById("copy-link-btn");
  var copyLinkLabel = document.getElementById("copy-link-label");
  var copyResetTimer = null;
  if (copyLinkBtn && copyLinkLabel) {
    copyLinkLabel.textContent = profile.contact.copyLabel;
    copyLinkBtn.addEventListener("click", function () {
      copyText(profile.contact.linkedinUrl)
        .then(function () {
          copyLinkLabel.textContent = "Copied!";
          copyLinkBtn.classList.add("is-copied");
          showToast("LinkedIn link copied");
          if (copyResetTimer) clearTimeout(copyResetTimer);
          copyResetTimer = setTimeout(function () {
            copyLinkLabel.textContent = profile.contact.copyLabel;
            copyLinkBtn.classList.remove("is-copied");
          }, 2200);
        })
        .catch(function () {
          showToast("Use the Connect on LinkedIn button");
        });
    });
  }

  // QR Modal
  var qrBtn = document.getElementById("qr-btn");
  var qrBtnLabel = document.getElementById("qr-btn-label");
  var qrBackdrop = document.getElementById("qr-modal");
  var qrImage = document.getElementById("qr-image");
  var qrFallback = document.getElementById("qr-fallback");
  var qrCloseBtn = document.getElementById("qr-close-btn");
  var lastFocused = null;

  if (qrBtnLabel) {
    qrBtnLabel.textContent = profile.contact.qrLabel;
  }

  function openQrModal() {
    if (!qrBackdrop) return;
    lastFocused = document.activeElement;
    if (qrImage && !qrImage.dataset.loaded) {
      var qrUrl =
        "https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data=" +
        encodeURIComponent(profile.contact.linkedinUrl);
      qrImage.onerror = function () {
        qrImage.hidden = true;
        if (qrFallback) {
          qrFallback.textContent =
            "QR preview unavailable offline. LinkedIn URL: " + profile.contact.linkedinUrl;
          qrFallback.hidden = false;
        }
      };
      qrImage.src = qrUrl;
      qrImage.dataset.loaded = "true";
    }
    qrBackdrop.hidden = false;
    if (qrCloseBtn) qrCloseBtn.focus();
  }

  function closeQrModal() {
    if (!qrBackdrop || qrBackdrop.hidden) return;
    qrBackdrop.hidden = true;
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  if (qrBtn) qrBtn.addEventListener("click", openQrModal);
  if (qrCloseBtn) qrCloseBtn.addEventListener("click", closeQrModal);
  if (qrBackdrop) {
    qrBackdrop.addEventListener("click", function (event) {
      if (event.target === qrBackdrop) closeQrModal();
    });
  }
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeQrModal();
  });
})();
