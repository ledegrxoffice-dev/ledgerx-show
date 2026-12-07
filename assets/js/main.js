/* ==========================================================================
   Ledger X — page behaviour
   --------------------------------------------------------------------------
   Small, dependency-free enhancements:
   1. Mobile navigation
   2. WhatsApp chat widget
   3. "عرض التفاصيل" modal for every ad
   4. Scroll reveal animations
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------ */
  /* 1. Mobile navigation                                                */
  /* ------------------------------------------------------------------ */
  const menuToggle = document.querySelector("[data-menu-toggle]");
  const mobileNav = document.querySelector("[data-mobile-nav]");

  function closeMenu() {
    if (!mobileNav || !menuToggle) return;
    mobileNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", function () {
      const isOpen = mobileNav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    mobileNav.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeMenu();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth >= 768) closeMenu();
    });
  }

  /* ------------------------------------------------------------------ */
  /* 2. WhatsApp widget                                                  */
  /* ------------------------------------------------------------------ */
  const wa = document.querySelector("[data-wa]");
  const waToggle = document.querySelector("[data-wa-toggle]");
  const waPanel = document.getElementById("wa-panel");
  const waClose = document.querySelector("[data-wa-close]");

  function closeWa() {
    if (!waPanel || !waToggle) return;
    waPanel.hidden = true;
    waToggle.setAttribute("aria-expanded", "false");
  }

  if (wa && waToggle && waPanel) {
    waToggle.addEventListener("click", function () {
      const willOpen = waPanel.hidden;
      waPanel.hidden = !willOpen;
      waToggle.setAttribute("aria-expanded", String(willOpen));
      if (willOpen) {
        const link = waPanel.querySelector("a");
        if (link) link.focus({ preventScroll: true });
      }
    });

    if (waClose) waClose.addEventListener("click", closeWa);

    document.addEventListener("click", function (event) {
      if (waPanel.hidden) return;
      if (!wa.contains(event.target)) closeWa();
    });
  }

  /* ------------------------------------------------------------------ */
  /* 3. Ad details modal                                                 */
  /* ------------------------------------------------------------------ */
  const modal = document.getElementById("ad-modal");
  const modalDialog = modal ? modal.querySelector(".modal__dialog") : null;
  const modalImage = modal ? modal.querySelector(".modal__image") : null;
  const modalSubtitle = modal ? modal.querySelector("[data-modal-subtitle]") : null;
  const modalTitle = modal ? modal.querySelector("[data-modal-title]") : null;
  const modalDesc = modal ? modal.querySelector("[data-modal-desc]") : null;
  const modalFeatures = modal ? modal.querySelector("[data-modal-features]") : null;
  const modalWa = modal ? modal.querySelector("[data-modal-wa]") : null;
  const modalCloseButtons = modal ? modal.querySelectorAll("[data-modal-close]") : [];

  let lastFocused = null;

  function openModal(card) {
    if (!modal || !card) return;

    const image = card.querySelector(".ad-card__media img");
    const title = card.querySelector("h3");
    const subtitle = card.querySelector(".ad-card__sub");
    const desc = card.querySelector(".ad-card__desc");
    const features = card.querySelectorAll(".ad-card__features li");

    const titleText = title ? title.textContent.trim() : "";
    const subtitleText = subtitle ? subtitle.textContent.trim() : "";

    if (image && modalImage) {
      modalImage.src = image.currentSrc || image.src;
      modalImage.alt = image.alt || titleText;
    }

    if (modalSubtitle) modalSubtitle.textContent = subtitleText;
    if (modalTitle) modalTitle.textContent = titleText;
    if (modalDesc) modalDesc.textContent = desc ? desc.textContent.trim() : "";

    if (modalFeatures) {
      modalFeatures.textContent = "";
      features.forEach(function (item) {
        const li = document.createElement("li");
        li.textContent = item.textContent.trim();
        modalFeatures.appendChild(li);
      });
    }

    if (modalWa) {
      const message = "مرحباً! أود الاستفسار عن «" + titleText + "» من خدمات Ledger X";
      modalWa.href = "https://wa.me/201022088490?text=" + encodeURIComponent(message);
    }

    lastFocused = document.activeElement;
    modal.hidden = false;
    document.body.classList.add("is-locked");

    if (modalDialog) modalDialog.scrollTop = 0;

    const firstClose = modal.querySelector(".modal__close");
    if (firstClose) firstClose.focus({ preventScroll: true });
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("is-locked");
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus({ preventScroll: true });
    }
    lastFocused = null;
  }

  document.querySelectorAll("[data-ad-details]").forEach(function (button) {
    button.addEventListener("click", function () {
      openModal(button.closest(".ad-card"));
    });
  });

  modalCloseButtons.forEach(function (button) {
    button.addEventListener("click", closeModal);
  });

  // Keep keyboard focus inside the dialog while it is open.
  if (modal) {
    modal.addEventListener("keydown", function (event) {
      if (event.key !== "Tab") return;

      const focusable = modal.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Global Escape key                                                   */
  /* ------------------------------------------------------------------ */
  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;

    if (modal && !modal.hidden) {
      closeModal();
      return;
    }

    if (waPanel && !waPanel.hidden) {
      closeWa();
      return;
    }

    if (mobileNav && mobileNav.classList.contains("is-open")) {
      closeMenu();
      if (menuToggle) menuToggle.focus();
    }
  });

  /* ------------------------------------------------------------------ */
  /* 4. Scroll reveal                                                    */
  /* ------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll(".reveal");

  function revealAll() {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  }

  // Fallback for browsers without IntersectionObserver, printing, and tabs
  // whose animations are throttled: reveal whatever is already on screen.
  function revealInView() {
    revealItems.forEach(function (item) {
      if (item.classList.contains("is-visible")) return;
      const rect = item.getBoundingClientRect();
      if (rect.top < window.innerHeight - 40 && rect.bottom > 0) {
        item.classList.add("is-visible");
      }
    });
  }

  if (!("IntersectionObserver" in window)) {
    revealAll();
  } else {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealItems.forEach(function (item) {
      observer.observe(item);
    });

    let lastRevealCheck = 0;
    function onRevealScroll() {
      const now = Date.now();
      if (now - lastRevealCheck < 80) return;
      lastRevealCheck = now;
      revealInView();
    }

    window.addEventListener("scroll", onRevealScroll, { passive: true });
    window.addEventListener("resize", onRevealScroll);
    window.addEventListener("load", revealInView);
  }

  window.addEventListener("beforeprint", revealAll);
})();
