/* ============================================================
   NOVACORE RECRUITMENT — Interactions v7
   Theme · reveal · nav · count-up · copy · SVG scenes · export
   ============================================================ */
(function () {
  "use strict";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Theme ---------- */
  const themeToggle = document.querySelector(".theme-toggle");
  const stored = localStorage.getItem("novacore-theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.setAttribute("data-theme", stored || (prefersDark ? "dark" : "light"));

  function updateToggleIcon() {
    if (!themeToggle) return;
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    themeToggle.textContent = isDark ? "☀" : "☾";
    themeToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  }
  updateToggleIcon();

  themeToggle?.addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme");
    const next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("novacore-theme", next);
    updateToggleIcon();
  });

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length && !reducedMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Reading progress ---------- */
  const progress = document.querySelector(".progress");
  if (progress) {
    const update = () => {
      const h = document.documentElement;
      const pct = (h.scrollTop / (h.scrollHeight - h.clientHeight || 1)) * 100;
      progress.style.width = Math.min(100, Math.max(0, pct)) + "%";
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  /* ---------- Active nav ---------- */
  const navLinks = document.querySelectorAll(".topbar nav a");
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  if (navLinks.length && sections.length && "IntersectionObserver" in window) {
    const navIO = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === "#" + id));
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach((s) => navIO.observe(s));
  }

  /* ---------- Count-up ---------- */
  const countEls = document.querySelectorAll("[data-count]");
  const animateCount = (el) => {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    const dur = 1200;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if (countEls.length && "IntersectionObserver" in window) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { animateCount(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    countEls.forEach((el) => cio.observe(el));
  }

  /* ---------- Toast ---------- */
  const toast = document.querySelector(".toast");
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove("show"), 2000);
  };

  /* ---------- Copy ---------- */
  document.querySelectorAll(".copy").forEach((el) => {
    el.addEventListener("click", async () => {
      const text = el.dataset.copy || el.textContent.trim();
      try { await navigator.clipboard.writeText(text); showToast("✓ Copied"); }
      catch { showToast("Couldn't copy — please select manually"); }
    });
  });

  /* ---------- Poster: editable fields ---------- */
  const poster = document.getElementById("poster");
  if (poster) {
    poster.querySelectorAll("[data-editable]").forEach((el) => {
      el.setAttribute("contenteditable", "true");
      el.setAttribute("spellcheck", "false");
      el.addEventListener("blur", () => {
        if (!el.textContent.trim()) el.textContent = el.dataset.placeholder || "…";
      });
      el.addEventListener("keydown", (e) => { if (e.key === "Escape") el.blur(); });
    });
  }

  /* ---------- Poster: variants (headline + gradient + scene) ---------- */
  const variants = [
    {
      role: "Customer<br><span>Experience Associate</span>",
      slots: "15 POSITIONS AVAILABLE",
      gradient: "",           // solid
      scene: "scene-a",
    },
    {
      role: "15 <span>Customer Experience</span><br>Associates Wanted",
      slots: "FRESH GRADS WELCOME · DAVAO CITY",
      gradient: "gradient-teal",
      scene: "scene-b",
    },
    {
      role: "Start Your <span>Career</span><br>at NovaCore",
      slots: "15 SLOTS · FULL-TIME · ON-SITE",
      gradient: "gradient-rainbow",
      scene: "scene-c",
    },
  ];

  const variantBtns = document.querySelectorAll(".variant-btn");
  const roleEl = poster?.querySelector(".poster-role");
  const slotsEl = poster?.querySelector(".poster-slots");
  const scenes = poster?.querySelectorAll(".scene-wrap");

  variantBtns.forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      variantBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const v = variants[idx];

      // Headline
      if (roleEl) {
        roleEl.classList.remove("gradient-teal", "gradient-rainbow");
        if (v.gradient) roleEl.classList.add(v.gradient);
        roleEl.innerHTML = v.role;
      }
      // Slots
      if (slotsEl) slotsEl.textContent = v.slots;
      // Scene
      scenes?.forEach((s) => s.classList.toggle("is-active", s.id === v.scene));

      showToast(`Variant ${String.fromCharCode(65 + idx)} applied`);
    });
  });

  /* ---------- Poster: PNG export ---------- */
  const exportBtn = document.getElementById("export-poster");
  if (exportBtn && poster) {
    exportBtn.addEventListener("click", async () => {
      if (typeof html2canvas === "undefined") { showToast("html2canvas not loaded"); return; }
      showToast("Rendering…");
      const prev = poster.style.transform;
      poster.style.transform = "none";
      try {
        const canvas = await html2canvas(poster, {
          scale: 2, backgroundColor: "#F0FAFB", useCORS: true, logging: false,
        });
        const link = document.createElement("a");
        link.download = "novacore-customer-experience-associate.png";
        link.href = canvas.toDataURL("image/png");
        link.click();
        showToast("✓ Poster downloaded");
      } catch { showToast("Export failed — try again"); }
      finally { poster.style.transform = prev; }
    });
  }

  /* ---------- Smooth anchor ---------- */
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (ev) => {
      const id = link.getAttribute("href");
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      ev.preventDefault();
      const y = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top: y, behavior: reducedMotion ? "auto" : "smooth" });
    });
  });
})();
