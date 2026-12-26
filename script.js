(() => {
  const root = document.documentElement;
  const header = document.getElementById("siteHeader");
  const themeToggle = document.getElementById("themeToggle");
  const themeLabel = document.getElementById("themeLabel");
  const menuToggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");
  const toastEl = document.getElementById("toast");

  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  /* ------------------------------------------------------------------------
     Theme Toggle (Night Map <-> Day Map)
     ------------------------------------------------------------------------ */
  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (themeLabel) {
      themeLabel.textContent = theme === "dark" ? "Day Map" : "Night Map";
    }
    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light Day Map theme" : "Switch to dark Night Map theme"
      );
    }
  }

  const savedTheme = (() => {
    try {
      return localStorage.getItem("vc-portfolio-theme");
    } catch {
      return null;
    }
  })();

  applyTheme(savedTheme === "light" ? "light" : "dark");

  themeToggle?.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    try {
      localStorage.setItem("vc-portfolio-theme", next);
    } catch {
      // ignore storage errors
    }
    showToast(next === "light" ? "Switched to Day Map (Light)" : "Switched to Night Map (Dark)");
  });

  /* ------------------------------------------------------------------------
     Sticky Header & Mobile Menu
     ------------------------------------------------------------------------ */
  const onScrollHeader = () => {
    header?.classList.toggle("scrolled", window.scrollY > 18);
  };
  onScrollHeader();
  window.addEventListener("scroll", onScrollHeader, { passive: true });

  menuToggle?.addEventListener("click", () => {
    const expanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!expanded));
    if (mobileNav) mobileNav.hidden = expanded;
  });

  mobileNav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menuToggle?.setAttribute("aria-expanded", "false");
      if (mobileNav) mobileNav.hidden = true;
    });
  });

  /* ------------------------------------------------------------------------
     Scroll Reveal & Active Nav Highlight
     ------------------------------------------------------------------------ */
  const reveals = document.querySelectorAll(".reveal");
  const revealSectionNow = (selector) => {
    if (!selector || selector === "#top") return;
    const section = document.querySelector(selector);
    if (!section) return;
    section.querySelectorAll(".reveal").forEach((el) => el.classList.add("visible"));
  };

  if ("IntersectionObserver" in window) {
    const revealObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.02, rootMargin: "0px 0px -10px 0px" }
    );
    reveals.forEach((el) => revealObs.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("visible"));
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", () => {
      revealSectionNow(anchor.getAttribute("href"));
    });
  });
  if (window.location.hash) {
    revealSectionNow(window.location.hash);
  }
  window.addEventListener("hashchange", () => revealSectionNow(window.location.hash));

  const navLinks = document.querySelectorAll(".nav-links a");
  const sections = document.querySelectorAll("main section[id]");
  if ("IntersectionObserver" in window && navLinks.length && sections.length) {
    const navObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            navLinks.forEach((a) => {
              a.classList.toggle("active", a.getAttribute("href") === `#${id}`);
            });
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((sec) => navObs.observe(sec));
  }

  /* ------------------------------------------------------------------------
     Interactive Skill Layer Filter
     ------------------------------------------------------------------------ */
  const filterChips = document.querySelectorAll(".filter-chip");
  const skillCards = document.querySelectorAll(".skill-card");

  filterChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const target = chip.dataset.filter || "all";
      filterChips.forEach((c) => {
        const active = c === chip;
        c.classList.toggle("active", active);
        c.setAttribute("aria-selected", String(active));
      });
      skillCards.forEach((card) => {
        const show = target === "all" || card.dataset.category === target;
        card.classList.toggle("hidden-layer", !show);
      });
    });
  });

  /* ------------------------------------------------------------------------
     Project 1: Conceptual Electric Utility Layer Toggles
     ------------------------------------------------------------------------ */
  document.querySelectorAll(".mini-toggle[data-layer]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const layerId = btn.dataset.layer;
      const layerEl = layerId ? document.getElementById(layerId) : null;
      if (!layerEl) return;
      const isNowActive = !btn.classList.contains("active");
      btn.classList.toggle("active", isNowActive);
      btn.setAttribute("aria-pressed", String(isNowActive));
      layerEl.classList.toggle("is-off", !isNowActive);
    });
  });

  /* ------------------------------------------------------------------------
     Project 2: Kutch LULC Spectral Compare Slider
     ------------------------------------------------------------------------ */
  const compareWrap = document.getElementById("lulcCompare");
  const compareRange = document.getElementById("compareRange");

  const updateCompare = (value) => {
    if (!compareWrap) return;
    const clamped = Math.min(92, Math.max(8, Number(value) || 50));
    compareWrap.style.setProperty("--split", `${clamped}%`);
  };

  if (compareRange) {
    updateCompare(compareRange.value);
    compareRange.addEventListener("input", (e) => {
      updateCompare(e.target.value);
    });
  }

  /* ------------------------------------------------------------------------
     Case Study Modals
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-modal-open]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const id = trigger.dataset.modalOpen;
      const modal = id ? document.getElementById(id) : null;
      if (modal && typeof modal.showModal === "function") {
        modal.showModal();
      }
    });
  });

  document.querySelectorAll(".case-modal").forEach((modal) => {
    modal.querySelectorAll("[data-modal-close]").forEach((btn) => {
      btn.addEventListener("click", () => modal.close());
    });
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.close();
    });
  });

  /* ------------------------------------------------------------------------
     Print / Save CV
     ------------------------------------------------------------------------ */
  document.getElementById("printResumeBtn")?.addEventListener("click", () => {
    window.print();
  });

  /* ------------------------------------------------------------------------
     Copy Contact Details
     ------------------------------------------------------------------------ */
  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        showToast(successMsg);
      } catch {
        showToast("Copy failed — please select manually");
      }
      document.body.removeChild(ta);
    }
  }

  document.querySelectorAll(".copy-btn[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.dataset.copy || "";
      copyText(val, `Copied: ${val}`);
    });
  });

  /* ------------------------------------------------------------------------
     Contact Form (Direct mailto + Copy Draft fallback)
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById("contactForm");
  const copyDraftBtn = document.getElementById("copyDraftBtn");

  function buildDraft() {
    const name = document.getElementById("senderName")?.value.trim() || "";
    const email = document.getElementById("senderEmail")?.value.trim() || "";
    const subject = document.getElementById("senderSubject")?.value || "Portfolio Inquiry";
    const message = document.getElementById("senderMessage")?.value.trim() || "";
    return {
      name,
      email,
      subject,
      body: `Hello Vinod,\n\n${message}\n\n—\nFrom: ${name || "Visitor"}${email ? ` (${email})` : ""}`,
    };
  }

  contactForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!contactForm.checkValidity()) {
      contactForm.reportValidity();
      return;
    }
    const draft = buildDraft();
    const mailto = `mailto:vinod28a@gmail.com?subject=${encodeURIComponent(
      draft.subject
    )}&body=${encodeURIComponent(draft.body)}`;
    window.location.href = mailto;
    showToast("Opening email draft to vinod28a@gmail.com");
  });

  copyDraftBtn?.addEventListener("click", () => {
    const draft = buildDraft();
    if (!draft.body.trim()) {
      showToast("Write a short message first");
      return;
    }
    copyText(`To: vinod28a@gmail.com\nSubject: ${draft.subject}\n\n${draft.body}`, "Message draft copied!");
  });

  /* ------------------------------------------------------------------------
     Subtle Cursor Coordinate HUD (Centered on Ahmedabad)
     ------------------------------------------------------------------------ */
  const coordText = document.getElementById("coordText");
  const baseLat = 23.0225;
  const baseLon = 72.5714;
  let rafPending = false;

  if (coordText && window.matchMedia("(pointer: fine)").matches) {
    window.addEventListener(
      "pointermove",
      (e) => {
        if (rafPending) return;
        rafPending = true;
        requestAnimationFrame(() => {
          const nx = e.clientX / Math.max(window.innerWidth, 1) - 0.5;
          const ny = 0.5 - e.clientY / Math.max(window.innerHeight, 1);
          const lat = (baseLat + ny * 0.14).toFixed(4);
          const lon = (baseLon + nx * 0.18).toFixed(4);
          coordText.textContent = `${lat}° N  ${lon}° E`;
          rafPending = false;
        });
      },
      { passive: true }
    );
  }
})();
