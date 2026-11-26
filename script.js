/* Eco Clean Surface Care — interactions */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- toast ---------- */
  const toast = $("#toast");
  let toastTimer;
  function showToast(msg) {
    toast.innerHTML = '<i class="fa-solid fa-circle-check"></i> ' + msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  /* ---------- hero title: split into words ---------- */
  $$("[data-split]").forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute("aria-label", el.textContent.trim());
    el.innerHTML = words
      .map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${w}</span></span>`)
      .join(" ");
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("in")));
  });

  /* ---------- reveal on scroll ---------- */
  const revealEls = $$(".reveal, #steps");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }

  /* ---------- header, progress, scroll spy ---------- */
  const header = $("#siteHeader");
  const progress = $(".scroll-progress span");
  const toTop = $("#toTop");
  const actionBar = $("#actionBar");
  const navLinks = $$(".nav-link");
  const pill = $(".nav-pill");
  const sections = $$("[data-section]");
  const hero = $("#home");

  function movePill(link) {
    if (!link || !pill) return;
    pill.style.width = link.offsetWidth + "px";
    pill.style.transform = `translateX(${link.offsetLeft}px)`;
  }

  function setActive(id) {
    navLinks.forEach((l) => {
      const on = l.getAttribute("href") === "#" + id;
      l.classList.toggle("active", on);
      if (on) {
        l.setAttribute("aria-current", "true");
        movePill(l);
      } else l.removeAttribute("aria-current");
    });
  }

  let ticking = false;
  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.setProperty("--p", max > 0 ? (y / max).toFixed(4) : 0);
    header.classList.toggle("scrolled", y > 30);
    const pastHero = y > hero.offsetHeight * 0.6;
    toTop.classList.toggle("show", pastHero);
    actionBar.classList.toggle("show", pastHero);

    // scroll spy
    const probe = y + innerHeight * 0.35;
    let current = sections[0].id;
    sections.forEach((s) => {
      if (s.offsetTop <= probe) current = s.id;
    });
    if (innerHeight + y >= document.documentElement.scrollHeight - 4) current = sections[sections.length - 1].id;
    setActive(current);

    // parallax
    $$(".parallax").forEach((img) => {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const speed = parseFloat(img.dataset.speed || 0.05);
      img.style.setProperty("--py", `${-(r.top + r.height / 2 - innerHeight / 2) * speed - r.height * 0.07}px`);
    });
    ticking = false;
  }
  window.addEventListener("scroll", () => {
    if (!ticking) {
      requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });
  window.addEventListener("resize", onScroll);
  window.addEventListener("load", onScroll);
  onScroll();

  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));

  /* ---------- mobile menu ---------- */
  const menuBtn = $("#menuBtn");
  const mobileMenu = $("#mobileMenu");
  function setMenu(open) {
    mobileMenu.classList.toggle("open", open);
    mobileMenu.setAttribute("aria-hidden", String(!open));
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("no-scroll", open);
  }
  menuBtn.addEventListener("click", () => setMenu(!mobileMenu.classList.contains("open")));
  $$("a", mobileMenu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && mobileMenu.classList.contains("open")) setMenu(false);
  });

  /* ---------- hero bubbles ---------- */
  const canvas = $("#bubbles");
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext("2d");
    let w, h, dpr, bubbles = [], running = true;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(34, w / 40));
      bubbles = Array.from({ length: count }, () => make(true));
    };
    const make = (init) => ({
      x: Math.random() * w,
      y: init ? Math.random() * h : h + 40,
      r: 2 + Math.random() * 14,
      s: 0.2 + Math.random() * 0.6,
      a: Math.random() * Math.PI * 2,
      o: 0.08 + Math.random() * 0.22,
    });
    const draw = () => {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      bubbles.forEach((b, i) => {
        b.y -= b.s; b.a += 0.012; b.x += Math.sin(b.a) * 0.35;
        if (b.y < -30) bubbles[i] = make(false);
        const g = ctx.createRadialGradient(b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.1, b.x, b.y, b.r);
        g.addColorStop(0, `rgba(255,255,255,${b.o * 1.6})`);
        g.addColorStop(0.7, `rgba(185,236,120,${b.o * 0.35})`);
        g.addColorStop(1, `rgba(185,236,120,${b.o})`);
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = g; ctx.fill();
      });
      requestAnimationFrame(draw);
    };
    resize(); draw();
    window.addEventListener("resize", resize);
    new IntersectionObserver(([e]) => {
      const was = running; running = e.isIntersecting;
      if (running && !was) draw();
    }).observe(canvas);
  }

  /* ---------- before / after sliders ---------- */
  $$("[data-ba]").forEach((ba) => {
    const range = $(".ba-range", ba);
    const set = (v) => {
      ba.style.setProperty("--pos", v + "%");
      range.value = v;
    };
    range.addEventListener("input", () => set(range.value));
    range.addEventListener("pointerdown", () => ba.classList.add("dragging"));
    window.addEventListener("pointerup", () => ba.classList.remove("dragging"));
    // follow the mouse on hover for desktop users (no click needed)
    if (finePointer) {
      ba.addEventListener("pointermove", (e) => {
        if (e.buttons && !ba.classList.contains("dragging")) return;
        const r = ba.getBoundingClientRect();
        set(Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)).toFixed(1));
      });
    }
    ba._set = set;
  });

  // hero slider: gentle intro sweep to show it's interactive
  const heroBa = $(".hero-ba");
  if (heroBa && !reduceMotion) {
    let start = null, cancelled = false;
    const stop = () => (cancelled = true);
    heroBa.addEventListener("pointerenter", stop, { once: true });
    heroBa.addEventListener("pointerdown", stop, { once: true });
    const sweep = (t) => {
      if (cancelled) return;
      if (!start) start = t;
      const p = (t - start) / 2600;
      if (p >= 1) return heroBa._set(50);
      const v = 50 + Math.sin(p * Math.PI * 2) * 32 * (1 - p);
      heroBa._set(v.toFixed(1));
      requestAnimationFrame(sweep);
    };
    setTimeout(() => requestAnimationFrame(sweep), 1100);
  }

  /* ---------- 3D tilt on cards ---------- */
  if (finePointer && !reduceMotion) {
    $$(".tilt").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-6px)`;
      });
      card.addEventListener("pointerleave", () => (card.style.transform = ""));
    });

    $$(".spotlight").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", e.clientX - r.left + "px");
        el.style.setProperty("--my", e.clientY - r.top + "px");
      });
    });

    $$(".magnetic").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        btn.style.transform = `translate(${x * 0.18}px, ${y * 0.3}px)`;
      });
      btn.addEventListener("pointerleave", () => (btn.style.transform = ""));
    });
  }

  /* ---------- residential / commercial toggle ---------- */
  const segToggle = $(".seg-toggle");
  const segBtns = $$(".seg-btn");
  function selectSeg(btn, focus) {
    segBtns.forEach((b) => {
      const on = b === btn;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", String(on));
      b.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(b.getAttribute("aria-controls"));
      panel.hidden = !on;
      if (on) {
        $$("li", panel).forEach((li, i) => {
          li.style.setProperty("--i", i);
          li.style.animation = "none"; void li.offsetWidth; li.style.animation = "";
        });
      }
    });
    segToggle.classList.toggle("right", segBtns.indexOf(btn) === 1);
    if (focus) btn.focus();
  }
  segBtns.forEach((b, i) => {
    b.addEventListener("click", () => selectSeg(b));
    b.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        selectSeg(segBtns[(i + 1) % segBtns.length], true);
      }
    });
  });
  $$(".chip-list li").forEach((li, i, all) => li.style.setProperty("--i", $$("li", li.parentElement).indexOf(li)));

  /* ---------- price count-up ---------- */
  const counters = $$(".count");
  const runCount = (el) => {
    const to = parseFloat(el.dataset.to);
    const dec = parseInt(el.dataset.dec || "0", 10);
    const prefix = el.dataset.prefix || "";
    const dur = 1400;
    let s = null;
    const step = (t) => {
      if (!s) s = t;
      const p = Math.min(1, (t - s) / dur);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = prefix + (to * eased).toFixed(dec);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ("IntersectionObserver" in window && !reduceMotion) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { runCount(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach((c) => cio.observe(c));
  }

  /* ---------- estimator ---------- */
  const rooms = $("#rooms"), sqft = $("#sqft");
  const roomsOut = $("#roomsOut"), sqftOut = $("#sqftOut");
  const estTotal = $("#estTotal"), estNote = $("#estNote");
  const fmt = (n) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  function updateEstimate() {
    const r = +rooms.value, f = +sqft.value;
    roomsOut.textContent = r;
    sqftOut.textContent = f.toLocaleString("en-US");
    [rooms, sqft].forEach((i) => i.style.setProperty("--fill", ((i.value - i.min) / (i.max - i.min)) * 100 + "%"));
    const raw = r * 75 + f * 0.6;
    const total = Math.max(raw, 150);
    estTotal.textContent = fmt(total);
    estNote.textContent = raw < 150 ? "Minimum service charge of $150 applies" : " ";
  }
  [rooms, sqft].forEach((i) => i.addEventListener("input", updateEstimate));
  updateEstimate();

  /* ---------- lightbox ---------- */
  const lb = $("#lightbox");
  const lbImg = $("img", lb);
  const zooms = $$(".zoomable");
  let lbIndex = 0, lastFocus = null;
  function openLb(i) {
    lbIndex = (i + zooms.length) % zooms.length;
    const src = zooms[lbIndex].dataset.full;
    lbImg.src = src;
    lbImg.alt = $("img", zooms[lbIndex]).alt;
    lbImg.style.animation = "none"; void lbImg.offsetWidth; lbImg.style.animation = "";
    if (lb.hidden) {
      lastFocus = document.activeElement;
      lb.hidden = false;
      document.body.classList.add("no-scroll");
      $(".lb-close", lb).focus();
    }
  }
  function closeLb() {
    lb.hidden = true;
    document.body.classList.remove("no-scroll");
    if (lastFocus) lastFocus.focus();
  }
  zooms.forEach((z, i) => z.addEventListener("click", () => openLb(i)));
  $(".lb-close", lb).addEventListener("click", closeLb);
  $(".lb-prev", lb).addEventListener("click", () => openLb(lbIndex - 1));
  $(".lb-next", lb).addEventListener("click", () => openLb(lbIndex + 1));
  lb.addEventListener("click", (e) => { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") openLb(lbIndex - 1);
    if (e.key === "ArrowRight") openLb(lbIndex + 1);
    if (e.key === "Tab") { // keep focus inside
      const f = $$("button", lb); const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  let touchX = null;
  lb.addEventListener("touchstart", (e) => (touchX = e.touches[0].clientX), { passive: true });
  lb.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) openLb(lbIndex + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  /* ---------- copy email ---------- */
  $$(".copy-btn").forEach((btn) =>
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        showToast("Email address copied");
      } catch {
        showToast(btn.dataset.copy);
      }
    })
  );

  /* ---------- contact form ---------- */
  const form = $("#contactForm");
  const phoneInput = $("#phoneInput");
  phoneInput.addEventListener("input", (e) => {
    const x = e.target.value.replace(/\D/g, "").slice(0, 10);
    let out = "";
    if (x.length > 0) out = "(" + x.substring(0, 3);
    if (x.length >= 4) out += ") " + x.substring(3, 6);
    if (x.length >= 7) out += "-" + x.substring(6, 10);
    e.target.value = out;
  });

  const subject = $("#f-subject");
  $$(".quick-subjects button").forEach((b) =>
    b.addEventListener("click", () => {
      subject.value = b.dataset.subject;
      $$(".quick-subjects button").forEach((x) => x.classList.toggle("on", x === b));
      validate(subject);
      $("#f-message").focus();
    })
  );
  subject.addEventListener("input", () => $$(".quick-subjects button").forEach((x) => x.classList.remove("on")));

  function validate(input) {
    const field = input.closest(".field");
    const v = input.value.trim();
    let ok = v.length > 0;
    if (ok && input.type === "email") ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    if (ok && input === phoneInput) ok = /^\(\d{3}\) \d{3}-\d{4}$/.test(v);
    field.classList.toggle("invalid", !ok);
    field.classList.toggle("valid", ok);
    input.setAttribute("aria-invalid", String(!ok));
    return ok;
  }
  const inputs = $$(".field input, .field textarea", form);
  inputs.forEach((i) => {
    i.addEventListener("blur", () => { if (i.value.trim() || i.closest(".field").classList.contains("invalid")) validate(i); });
    i.addEventListener("input", () => { if (i.closest(".field").classList.contains("invalid")) validate(i); });
  });
  form.addEventListener("submit", (e) => {
    const results = inputs.map(validate);
    const firstBad = inputs[results.indexOf(false)];
    if (firstBad) {
      e.preventDefault();
      firstBad.focus();
      return;
    }
    const btn = $(".submit-btn", form);
    btn.classList.add("loading");
    $("span", btn).textContent = "Sending…";
  });
})();
