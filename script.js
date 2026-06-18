/* ============================================================
   Habinote — site interactions
   Theme model mirrors the app: 8 accent colors × light/dark mode.
   ============================================================ */

/* ---- CONFIG: paste your live App Store URL here ---- */
const APP_STORE_URL = "https://apps.apple.com/app/habinote/idXXXXXXXXXX";

(function () {
  "use strict";
  const root = document.documentElement;

  /* ---------- Accent colors (exact hexes from the app's ThemeService) ---------- */
  const ACCENTS = {
    blue:   { accent: "#0A84FF", accent2: "#0060df", glow: "rgba(10,132,255,.35)" },
    green:  { accent: "#32D74B", accent2: "#1fae37", glow: "rgba(50,215,75,.32)" },
    orange: { accent: "#FF9F0A", accent2: "#e07f00", glow: "rgba(255,159,10,.32)" },
    purple: { accent: "#BF5AF2", accent2: "#9a3fd0", glow: "rgba(191,90,242,.32)" },
    pink:   { accent: "#FF375F", accent2: "#e01f45", glow: "rgba(255,55,95,.32)" },
    indigo: { accent: "#5E5CE6", accent2: "#4341c4", glow: "rgba(94,92,230,.34)" },
    mint:   { accent: "#00C7BE", accent2: "#00a89f", glow: "rgba(0,199,190,.30)" },
    rose:   { accent: "#FF6B9D", accent2: "#e8487f", glow: "rgba(255,107,157,.30)" },
  };
  const ACCENT_KEYS = Object.keys(ACCENTS);

  /* ---------- Hero screenshots we actually captured ----------
     Each (mode, accent) maps to the closest real screenshot. Colors without a
     dedicated capture fall back to the neutral Blue screenshot of that mode, so
     the phone always shows a real screen in the correct light/dark mode while
     the page chrome adopts the true accent. */
  const SHOTS = {
    dark: {
      blue: "hero-dark-blue", green: "hero-dark-green", mint: "hero-dark-mint",
      orange: "hero-dark-blue", purple: "hero-dark-blue", pink: "hero-dark-blue",
      indigo: "hero-dark-blue", rose: "hero-dark-blue",
    },
    light: {
      blue: "hero-light-blue", green: "hero-light-green", mint: "hero-light-green",
      orange: "hero-light-blue", purple: "hero-light-blue", pink: "hero-light-blue",
      indigo: "hero-light-blue", rose: "hero-light-green",
    },
  };
  const META = { dark: "#08090c", light: "#eef1f6" };

  const heroShot = document.getElementById("heroShot");
  const themedHeroImgs = document.querySelectorAll("[data-themed-hero]");
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  const modeLabel = document.getElementById("modeLabel");

  let state = { accent: "blue", mode: "dark" };

  function shotSrc() {
    const key = (SHOTS[state.mode] && SHOTS[state.mode][state.accent]) || "hero-dark-blue";
    return "assets/" + key + ".png";
  }

  function render(save = true) {
    // accent vars
    const a = ACCENTS[state.accent] || ACCENTS.blue;
    root.style.setProperty("--accent", a.accent);
    root.style.setProperty("--accent-2", a.accent2);
    root.style.setProperty("--glow", a.glow);

    // mode
    root.setAttribute("data-mode", state.mode);
    if (metaTheme) metaTheme.setAttribute("content", META[state.mode]);
    if (modeLabel) modeLabel.textContent = state.mode === "dark" ? "Dark" : "Light";

    // hero + themed feature shot
    const src = shotSrc();
    if (heroShot) heroShot.src = src;
    themedHeroImgs.forEach((img) => { img.src = src; });

    // active states
    document.querySelectorAll("[data-accent]").forEach((el) =>
      el.classList.toggle("is-active", el.getAttribute("data-accent") === state.accent)
    );

    if (save) {
      try {
        localStorage.setItem("habinote-accent", state.accent);
        localStorage.setItem("habinote-mode", state.mode);
      } catch (e) {}
    }
  }

  function setAccent(name) {
    if (ACCENTS[name]) { state.accent = name; render(); }
  }
  function setMode(mode) {
    if (mode === "dark" || mode === "light") { state.mode = mode; render(); }
  }
  function toggleMode() {
    setMode(state.mode === "dark" ? "light" : "dark");
  }

  // wire accent controls (nav swatches + section pills)
  document.querySelectorAll("[data-accent]").forEach((btn) =>
    btn.addEventListener("click", () => setAccent(btn.getAttribute("data-accent")))
  );
  // wire mode toggles (nav button + section pill)
  ["modeToggle", "modeTogglePill"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("click", toggleMode);
  });

  // restore saved preferences
  try {
    const sa = localStorage.getItem("habinote-accent");
    const sm = localStorage.getItem("habinote-mode");
    if (sa && ACCENTS[sa]) state.accent = sa;
    if (sm === "dark" || sm === "light") state.mode = sm;
  } catch (e) {}
  render(false);

  /* ---------- App Store links ---------- */
  document.querySelectorAll("[data-appstore]").forEach((a) => {
    a.setAttribute("href", APP_STORE_URL);
    a.setAttribute("target", "_blank");
    a.setAttribute("rel", "noopener");
  });

  /* ---------- Mobile menu ---------- */
  const nav = document.getElementById("nav");
  const burger = document.getElementById("burger");
  if (burger) {
    burger.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", String(open));
    });
    nav.querySelectorAll(".nav__links a").forEach((a) =>
      a.addEventListener("click", () => {
        nav.classList.remove("is-open");
        burger.setAttribute("aria-expanded", "false");
      })
    );
  }

  /* ---------- Scroll reveal ---------- */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -60px 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-in"));
  }

  /* ---------- Animated counters ---------- */
  const counters = document.querySelectorAll("[data-count]");
  function runCounter(el) {
    const target = parseInt(el.getAttribute("data-count"), 10) || 0;
    const suffix = el.getAttribute("data-suffix") || "";
    const dur = 1400;
    const start = performance.now();
    function tick(now) {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString() + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if ("IntersectionObserver" in window) {
    const cio = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) { runCounter(e.target); cio.unobserve(e.target); }
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach((el) => cio.observe(el));
  } else {
    counters.forEach(runCounter);
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Gallery marquee: duplicate track for a seamless loop ---------- */
  const galTrack = document.querySelector(".gallery__track");
  if (galTrack) galTrack.innerHTML += galTrack.innerHTML;

  /* ---------- Scroll progress bar ---------- */
  const progress = document.getElementById("scrollProgress");
  function onScroll() {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    const p = max > 0 ? h.scrollTop / max : 0;
    if (progress) progress.style.transform = "scaleX(" + p.toFixed(4) + ")";
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Hero cursor-parallax 3D tilt ---------- */
  const heroDevice = document.querySelector(".hero__device");
  const heroSection = document.querySelector(".hero");
  if (heroDevice && heroSection && !reduceMotion && window.matchMedia("(pointer:fine)").matches) {
    const phone = heroDevice.querySelector(".phone");
    heroSection.addEventListener("mousemove", (e) => {
      const r = heroSection.getBoundingClientRect();
      const cx = (e.clientX - r.left) / r.width - 0.5;
      const cy = (e.clientY - r.top) / r.height - 0.5;
      phone.style.setProperty("--ry", (cx * 12).toFixed(2) + "deg");
      phone.style.setProperty("--rx", (-cy * 12).toFixed(2) + "deg");
    });
    heroSection.addEventListener("mouseleave", () => {
      phone.style.setProperty("--ry", "0deg");
      phone.style.setProperty("--rx", "0deg");
    });
  }

  /* ---------- Auto theme-cycle while the Themes section is in view ----------
     A contained "demo" — recolors the whole page through all 8 accents while
     you're looking at the Themes section, then reverts to your base accent when
     you scroll away (unless you manually picked one). */
  let userInteracted = false, cycleTimer = null, baseAccent = state.accent;
  function stopCycle(restore) {
    if (cycleTimer) { clearInterval(cycleTimer); cycleTimer = null; }
    if (restore && !userInteracted && state.accent !== baseAccent) {
      state.accent = baseAccent;
      render(false);
    }
  }
  function startCycle() {
    if (userInteracted || cycleTimer || reduceMotion) return;
    baseAccent = state.accent;
    let i = ACCENT_KEYS.indexOf(state.accent);
    cycleTimer = setInterval(() => {
      i = (i + 1) % ACCENT_KEYS.length;
      state.accent = ACCENT_KEYS[i];
      render(false); // preview only — don't persist the auto color
    }, 1600);
  }
  document.querySelectorAll("[data-accent], #modeToggle, #modeTogglePill").forEach((el) =>
    el.addEventListener("click", () => { userInteracted = true; stopCycle(false); })
  );
  const themesSection = document.getElementById("themes");
  if (themesSection && "IntersectionObserver" in window) {
    new IntersectionObserver(
      (entries) => entries.forEach((e) => (e.isIntersecting ? startCycle() : stopCycle(true))),
      { threshold: 0.35 }
    ).observe(themesSection);
  }

  /* ---------- Footer year ---------- */
  const y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
