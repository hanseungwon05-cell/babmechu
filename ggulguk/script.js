/* ============================================================
   GGULGUK — Scroll interactions
   Vanilla JS · IntersectionObserver + rAF scroll driver
   ============================================================ */
(function () {
  "use strict";

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

  /* ---------- 0. Image fallback ----------
     Each product <img> points at the real render (e.g. assets/hero/hero-main.jpg)
     and carries data-fallback="…svg". If the real file isn't uploaded yet (or
     fails to load), we swap to the bundled SVG so nothing ever appears broken.
     Upload the real files with the documented names → they show automatically. */
  const wireFallbacks = () => {
    document.querySelectorAll("img[data-fallback]").forEach((img) => {
      const swap = () => {
        if (img.dataset.fellback) return;
        img.dataset.fellback = "1";
        img.src = img.dataset.fallback;
      };
      if (img.complete && img.naturalWidth === 0) swap();
      img.addEventListener("error", swap, { once: true });
      // mark real renders so we can drop the "floating cutout" shadow if desired
      img.addEventListener("load", () => {
        if (!img.dataset.fellback) img.classList.add("is-real");
      });
    });
  };
  wireFallbacks();

  /* ---------- 1. Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll("[data-reveal], .mask");
  if ("IntersectionObserver" in window && !prefersReduced) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-in"));
  }

  /* ---------- 2. Nav background on scroll ---------- */
  const nav = document.getElementById("nav");
  const onNav = () => nav.classList.toggle("scrolled", window.scrollY > 40);
  onNav();

  /* ---------- 3. Hero parallax / scale hand-off ---------- */
  const heroProduct = document.getElementById("heroProduct");
  const hero = document.querySelector(".hero");

  /* Optional hero background video — enable only once it can actually play,
     so a missing/blocked file silently falls back to the light gradient. */
  const heroVideo = document.getElementById("heroVideo");
  if (heroVideo && !prefersReduced) {
    const enableVideo = () => hero.classList.add("video-on");
    heroVideo.addEventListener("playing", enableVideo, { once: true });
    heroVideo.addEventListener("canplaythrough", () => {
      const play = heroVideo.play();
      if (play && typeof play.catch === "function") play.catch(() => {});
    });
    // Kick off a load attempt; if the source 404s, nothing happens.
    heroVideo.load();
  }

  /* ---------- 4. Solution hotspots ---------- */
  const glowDot = document.getElementById("glowDot");
  const hotspots = document.querySelectorAll(".hotspot");
  let activeHotspot = null;
  const activateHotspot = (btn) => {
    if (activeHotspot === btn) return;
    hotspots.forEach((h) => h.classList.remove("active"));
    btn.classList.add("active");
    activeHotspot = btn;
    if (glowDot) {
      glowDot.style.left = btn.dataset.x + "%";
      glowDot.style.top = btn.dataset.y + "%";
      glowDot.classList.add("show");
    }
  };
  hotspots.forEach((btn) => {
    btn.addEventListener("mouseenter", () => activateHotspot(btn));
    btn.addEventListener("focus", () => activateHotspot(btn));
    btn.addEventListener("click", () => activateHotspot(btn));
  });
  // default: activate first
  if (hotspots.length) activateHotspot(hotspots[0]);

  /* ---------- 5. Showcase sticky 360 ---------- */
  const track = document.getElementById("showcaseTrack");
  const frames = document.querySelectorAll(".showcase__frame");
  const dots = document.querySelectorAll(".showcase__dot");
  const titleEl = document.getElementById("showcaseTitle");
  const labels = [
    "Front — 정면",
    "Side — 측면",
    "On Water — 바다 위",
    "On Land — 육상 이동",
  ];
  let showcaseIndex = 0;
  const setShowcase = (i) => {
    if (i === showcaseIndex) return;
    showcaseIndex = i;
    frames.forEach((f, k) => f.classList.toggle("active", k === i));
    dots.forEach((d, k) => d.classList.toggle("active", k === i));
    if (titleEl) titleEl.textContent = labels[i];
  };

  /* ---------- 6. Operation flow activation ---------- */
  const flowSteps = document.querySelectorAll(".flow__step");
  const flowTrack = document.getElementById("flowTrack");
  if (flowSteps.length && "IntersectionObserver" in window) {
    const flowIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const bar = e.target.querySelector(".flow__bar span");
          if (e.isIntersecting) {
            e.target.classList.add("active");
            if (bar) bar.style.width = "100%";
          }
        });
      },
      { threshold: 0.5 }
    );
    flowSteps.forEach((s) => flowIO.observe(s));
  }

  /* ---------- 7. rAF scroll driver (batched) ---------- */
  let ticking = false;
  const trackTop = () => track.getBoundingClientRect().top + window.scrollY;

  const update = () => {
    ticking = false;
    const y = window.scrollY;
    const vh = window.innerHeight;

    onNav();

    // Hero: subtle scale + fade as it leaves
    if (heroProduct && hero) {
      const h = hero.offsetHeight;
      const p = clamp(y / h, 0, 1);
      if (!prefersReduced) {
        heroProduct.style.transform = `scale(${1 + p * 0.16}) translateY(${p * -30}px)`;
        heroProduct.style.opacity = String(1 - p * 0.5);
      }
    }

    // Showcase: map scroll progress across the tall track to 4 frames
    if (track && frames.length) {
      const start = trackTop();
      const total = track.offsetHeight - vh;
      const prog = clamp((y - start) / total, 0, 1);
      const idx = clamp(Math.floor(prog * frames.length), 0, frames.length - 1);
      setShowcase(idx);
    }
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  update();

  /* ---------- 8. Smooth anchor scroll (with nav offset) ---------- */
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (ev) => {
      const id = a.getAttribute("href");
      if (id === "#" || id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      ev.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 64;
      window.scrollTo({ top, behavior: prefersReduced ? "auto" : "smooth" });
    });
  });
})();
