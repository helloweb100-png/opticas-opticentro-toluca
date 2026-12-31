/* ==========================================================================
   Ópticas Opticentro Toluca — «Enfoca»
   Todo el movimiento mejora una página que ya se ve completa sin JS.
   ========================================================================== */

// Número de WhatsApp (formato internacional sin +). Si queda vacío, el botón y el envío se ocultan.
const WHATSAPP = "527224044028";

(() => {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const waLink = (t) => "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(t);

  /* Progreso de una sección alta con escenario sticky (0 → 1) */
  function secProgress(el) {
    const r = el.getBoundingClientRect();
    const total = r.height - window.innerHeight;
    return total > 0 ? clamp(-r.top / total) : 0;
  }

  /* Divide el texto en palabras (nowrap) y letras con índice --i */
  function splitLetters(el, startAt = 0) {
    let i = startAt;
    const walk = (node) => {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const w = document.createElement("span");
            w.className = "word";
            w.style.cssText = "display:inline-block;white-space:nowrap";
            Array.from(part).forEach((ch) => {
              const s = document.createElement("span");
              s.className = "ch";
              s.style.setProperty("--i", i++);
              s.textContent = ch;
              w.appendChild(s);
            });
            frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== "BR") {
          walk(n);
        }
      });
    };
    walk(el);
    return i;
  }

  /* ---------------------------------------------------------------- WhatsApp */
  function initWhatsApp() {
    const has = !!WHATSAPP;
    $$("[data-wa]").forEach((a) => {
      if (has) {
        a.href = waLink(a.dataset.wa);
        a.target = "_blank";
        a.rel = "noopener";
      } else {
        a.href = "#contacto";
      }
    });
    $$("[data-wa-only]").forEach((el) => { if (!has) el.hidden = true; });
    const num = $("[data-wa-num]");
    if (num && has) {
      const d = WHATSAPP.replace(/^52/, "");
      num.textContent = "WhatsApp · +52 " + d.slice(0, 3) + " " + d.slice(3, 6) + " " + d.slice(6);
    }
    const fl = $("#waFloat");
    if (fl && !has) fl.classList.add("is-off");
    const label = $("#waLabel");
    if (label && has) {
      setTimeout(() => label.classList.add("show"), 4000);
      setTimeout(() => label.classList.remove("show"), 10000);
    }
  }

  /* ---------------------------------------------------------------- Cargador */
  function initLoader() {
    const loader = $("#loader");
    const dEl = $("#loaderD");
    let closed = false;
    const close = () => {
      if (closed) return;
      closed = true;
      if (loader) {
        loader.classList.add("is-done");
        setTimeout(() => loader.remove(), 700);
      }
      root.classList.add("is-ready");
    };
    if (!loader) { root.classList.add("is-ready"); return; }
    let step = 0;
    const iv = setInterval(() => {
      step++;
      const v = Math.max(0, 4 - step * 0.25);
      if (dEl) dEl.textContent = v === 0 ? "0.00 D" : "−" + v.toFixed(2) + " D";
      if (v === 0) { clearInterval(iv); loader.classList.add("is-zero"); }
    }, 82);
    setTimeout(close, reduce ? 600 : 1750);
    setTimeout(close, 2200);
  }

  /* ---------------------------------------------------------------- Revelado */
  const revealEls = $$("[data-reveal]");
  const reveal = (el) => el.classList.add("is-in");
  function initReveal() {
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); }
        });
      }, { threshold: 0.1, rootMargin: "0px 0px -5% 0px" });
      revealEls.forEach((el) => io.observe(el));
    } else {
      revealEls.forEach(reveal);
    }
    if (reduce) revealEls.forEach(reveal);
  }
  function geoReveal() {
    const h = window.innerHeight;
    revealEls.forEach((el) => {
      if (el.classList.contains("is-in")) return;
      const r = el.getBoundingClientRect();
      if (r.top < h * 0.98) reveal(el);
    });
  }

  /* ---------------------------------------------------------------- Nav / menú / progreso */
  const nav = $("#nav");
  const burger = $("#burger");
  const menu = $("#menu");
  let lastY = window.scrollY;
  function updateNav() {
    const y = window.scrollY;
    if (nav && !root.classList.contains("menu-open")) {
      if (y > lastY + 6 && y > 240) nav.classList.add("is-hidden");
      else if (y < lastY - 4 || y < 120) nav.classList.remove("is-hidden");
    }
    lastY = y;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const bar = $("#progress");
    if (bar && max > 0) bar.style.transform = "scaleX(" + clamp(y / max).toFixed(4) + ")";
  }
  function setMenu(open) {
    root.classList.toggle("menu-open", open);
    if (burger) {
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    }
    if (menu) menu.setAttribute("aria-hidden", String(!open));
  }
  function initMenu() {
    if (burger) burger.addEventListener("click", () => setMenu(!root.classList.contains("menu-open")));
    if (menu) $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
    window.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
    window.addEventListener("resize", () => { if (window.innerWidth >= 900) setMenu(false); });
  }

  /* ---------------------------------------------------------------- Partículas (hero y cierre) */
  function particles(canvas, host, count) {
    if (!canvas || !host) return null;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    let W = 0, H = 0, dpr = 1, ps = [], raf = 0, running = false;
    const ptr = { x: -999, y: -999 };
    const cols = ["143,216,255", "85,89,217"];
    const make = (i) => ({
      x: Math.random() * W, y: Math.random() * H, r: 2 + Math.random() * 7,
      vy: 0.15 + Math.random() * 0.5, vx: (Math.random() - 0.5) * 0.2,
      a: 0.25 + Math.random() * 0.55, ph: 0.4 + Math.random() * 1.4, c: cols[i % 2]
    });
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = host.getBoundingClientRect();
      W = r.width; H = r.height;
      canvas.width = Math.max(1, W * dpr); canvas.height = Math.max(1, H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = window.innerWidth >= 900 ? count * 2 : count;
      ps = Array.from({ length: n }, (_, i) => make(i));
    }
    function draw(t) {
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        if (running) {
          p.y -= p.vy; p.x += p.vx + Math.sin(t * 0.0006 + i) * 0.12;
          if (p.y < -12) { p.y = H + 12; p.x = Math.random() * W; }
        }
        const al = p.a * (0.55 + 0.45 * Math.sin(t * 0.001 * p.ph + i));
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2.2);
        g.addColorStop(0, "rgba(" + p.c + "," + al + ")");
        g.addColorStop(1, "rgba(" + p.c + ",0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 2.2, 0, 6.2832); ctx.fill();
        const dx = p.x - ptr.x, dy = p.y - ptr.y;
        const d = Math.hypot(dx, dy);
        if (d < 150) {
          ctx.strokeStyle = "rgba(143,216,255," + (0.35 * (1 - d / 150)) + ")";
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(ptr.x, ptr.y); ctx.stroke();
        }
      }
    }
    function loop(t) { if (!running) return; draw(t); raf = requestAnimationFrame(loop); }
    function start() { if (running || reduce) return; running = true; raf = requestAnimationFrame(loop); }
    function stop() { running = false; cancelAnimationFrame(raf); }
    size();
    draw(0);
    window.addEventListener("resize", () => { size(); if (!running) draw(0); });
    host.addEventListener("pointermove", (e) => {
      const r = host.getBoundingClientRect();
      ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top;
    });
    host.addEventListener("pointerleave", () => { ptr.x = -999; ptr.y = -999; });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((en) => { en[0].isIntersecting ? start() : stop(); }, { threshold: 0 }).observe(host);
    } else start();
    return { start, stop };
  }

  /* ---------------------------------------------------------------- Hero: lupa, gafas, entrada */
  const hero = $(".hero");
  let heroVisible = true;
  function initHero() {
    const h1 = $("#h1");
    const wrap = $("#lupaWrap");
    const lupa = $("#lupa");
    const clone = $("#lupaClone");
    if (hero && "IntersectionObserver" in window) {
      new IntersectionObserver((en) => { heroVisible = en[0].isIntersecting; }, { threshold: 0 }).observe(hero);
    }
    if (h1 && clone) clone.innerHTML = h1.innerHTML;       // clon antes de dividir letras
    const focus = h1 && $(".focus", h1);
    if (focus) splitLetters(focus);

    particles($(".hero__canvas"), hero, 34);

    /* lupa interactiva */
    if (wrap && lupa && clone && !reduce) {
      let x = wrap.offsetWidth * 0.3, y = wrap.offsetHeight * 0.5, tx = x, ty = y;
      let manualUntil = 0;
      hero.addEventListener("pointermove", (e) => {
        const r = wrap.getBoundingClientRect();
        tx = clamp(e.clientX - r.left, 0, r.width);
        ty = clamp(e.clientY - r.top, 0, r.height);
        manualUntil = performance.now() + 2500;
      });
      const frame = (t) => {
        requestAnimationFrame(frame);
        if (!heroVisible) return;
        const w = wrap.offsetWidth, h = wrap.offsetHeight;
        const r = lupa.offsetWidth / 2;
        clone.style.width = w + "px";
        if (t > manualUntil) {
          tx = w * (0.5 + 0.46 * Math.sin(t * 0.00042));
          ty = h * (0.5 + 0.5 * Math.sin(t * 0.00067 + 1.3));
        }
        x = lerp(x, tx, 0.12); y = lerp(y, ty, 0.12);
        lupa.style.transform = "translate(" + (x - r).toFixed(1) + "px," + (y - r).toFixed(1) + "px)";
        clone.style.transformOrigin = x.toFixed(1) + "px " + y.toFixed(1) + "px";
        clone.style.transform = "translate(" + (r - x).toFixed(1) + "px," + (r - y).toFixed(1) + "px) scale(1.35)";
      };
      requestAnimationFrame(frame);
    }

    /* gafas: tilt con puntero */
    const glasses = $("#glasses");
    if (glasses && fine && !reduce) {
      hero.addEventListener("pointermove", (e) => {
        const r = hero.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        glasses.style.transform = "rotateY(" + ((px - 0.5) * 18).toFixed(2) + "deg) rotateX(" + (-(py - 0.5) * 12).toFixed(2) + "deg)";
      });
      hero.addEventListener("pointerleave", () => { glasses.style.transform = ""; });
    }

    /* entrada con anime.js (opcional) */
    const intro = () => {
      if (!window.anime || reduce) return;
      try {
        window.anime({
          targets: [".chip-eyebrow", ".hero__lead", ".hero__ctas .btn", ".hero__visual"],
          translateY: [24, 0], opacity: [0, 1], easing: "easeOutCubic", duration: 900,
          delay: window.anime.stagger(110, { start: 250 })
        });
      } catch (e) { /* sin librería, la página ya se ve completa */ }
    };
    if (root.classList.contains("is-ready")) intro();
    else new MutationObserver((m, o) => { if (root.classList.contains("is-ready")) { o.disconnect(); intro(); } }).observe(root, { attributes: true, attributeFilter: ["class"] });
  }

  /* ---------------------------------------------------------------- Bucles infinitos (ticker y marquesinas) */
  function fillLoops() {
    if (reduce) return;
    $$("[data-loop]").forEach((track) => {
      if (track.classList.contains("is-loop")) return;
      const set = track.firstElementChild;
      if (!set) return;
      const w = set.getBoundingClientRect().width;
      if (!w) return;
      const n = Math.max(1, Math.ceil(window.innerWidth / w) + 1);
      for (let i = 1; i < n; i++) track.appendChild(set.cloneNode(true));
      Array.from(track.children).forEach((s) => {
        const c = s.cloneNode(true);
        c.setAttribute("aria-hidden", "true");
        $$("img", c).forEach((im) => { im.alt = ""; });
        track.appendChild(c);
      });
      track.classList.add("is-loop");
    });
  }

  /* ---------------------------------------------------------------- Manifiesto */
  const manifest = $(".manifest");
  let manWords = [];
  function initManifest() {
    const txt = $("#manifestText");
    if (!txt) return;
    if (reduce) { manifest.classList.add("is-done"); return; }
    const walk = (node) => {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const s = document.createElement("span");
            s.className = "w";
            s.textContent = part;
            frag.appendChild(s);
            manWords.push(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(txt);
  }
  function updateManifest() {
    if (!manifest || !manWords.length) return;
    const r = manifest.getBoundingClientRect();
    if (r.bottom < -200 || r.top > window.innerHeight + 200) return;
    const p = secProgress(manifest);
    const n = manWords.length;
    const t = clamp((p - 0.06) / 0.7) * (n + 4);
    manWords.forEach((w, i) => {
      const a = clamp((t - i) / 4 + 1);
      w.style.opacity = (0.15 + 0.85 * a).toFixed(3);
      w.style.filter = a >= 1 ? "none" : "blur(" + ((1 - a) * 10).toFixed(1) + "px)";
    });
    manifest.classList.toggle("is-done", p > 0.8);
  }

  /* ---------------------------------------------------------------- Servicios (stack) */
  const cards = $$(".scard");
  function updateStack() {
    if (!cards.length) return;
    const vh = window.innerHeight;
    cards.forEach((c, i) => {
      const next = cards[i + 1];
      if (next) {
        const topStick = parseFloat(getComputedStyle(c).top) || 0;
        const nr = next.getBoundingClientRect();
        c.style.setProperty("--cover", clamp(1 - (nr.top - topStick) / (vh * 0.75)).toFixed(3));
      }
      const mr = c.getBoundingClientRect();
      if (mr.bottom > -100 && mr.top < vh + 100) {
        const py = clamp(((mr.top + mr.height / 2) - vh / 2) / vh, -1, 1) * -6;
        const img = $(".scard__media img", c);
        if (img) img.style.setProperty("--py", py.toFixed(2));
      }
    });
  }

  /* ---------------------------------------------------------------- Comparador */
  function initCompare() {
    const cmp = $("#cmp");
    if (!cmp) return;
    const range = $(".cmp__range", cmp);
    let touched = false, visible = false;
    const setPos = (v) => {
      cmp.style.setProperty("--pos", v.toFixed(2) + "%");
      cmp.style.setProperty("--cut", (100 - v).toFixed(2) + "%");
    };
    const stopAuto = () => { touched = true; };
    range.addEventListener("input", () => { stopAuto(); setPos(parseFloat(range.value)); });
    ["pointerdown", "touchstart", "keydown"].forEach((ev) => range.addEventListener(ev, stopAuto, { passive: true }));
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((en) => { visible = en[0].isIntersecting; }, { threshold: 0.2 }).observe(cmp);
    } else visible = true;
    if (reduce) { setPos(50); return; }
    const loop = (t) => {
      requestAnimationFrame(loop);
      if (touched || !visible) return;
      const v = 50 + 36 * Math.sin(t * 0.0009);
      range.value = v;
      setPos(v);
    };
    requestAnimationFrame(loop);
  }

  /* ---------------------------------------------------------------- Pilares */
  const pilList = $("#pilList");
  const pilares = $$(".pilar");
  const pilPath = $("#pilPath");
  function updatePilares() {
    if (!pilList) return;
    const vh = window.innerHeight;
    let best = -1, bestD = 1e9;
    pilares.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      const fill = reduce ? 1 : clamp((vh * 0.85 - r.top) / (r.height * 0.9));
      el.style.setProperty("--fill", fill.toFixed(3));
      const d = Math.abs(r.top + r.height / 2 - vh / 2);
      if (d < bestD) { bestD = d; best = i; }
    });
    pilares.forEach((el, i) => el.classList.toggle("is-active", i === best && bestD < vh * 0.45));
    if (pilPath) {
      const lr = pilList.getBoundingClientRect();
      const p = reduce ? 1 : clamp((vh * 0.6 - lr.top) / lr.height);
      pilPath.style.strokeDashoffset = (1 - p).toFixed(3);
    }
  }

  /* ---------------------------------------------------------------- Proceso (pinned horizontal) */
  const proceso = $(".proceso");
  const procTrack = $("#procTrack");
  const ring = $("#rulerRing");
  const bigNum = $("#bigNum");
  let lastIdx = -1;
  function updateProceso() {
    if (!proceso || !procTrack) return;
    if (window.innerWidth < 900 || reduce) { procTrack.style.transform = ""; return; }
    const p = secProgress(proceso);
    const dist = Math.max(0, procTrack.scrollWidth - window.innerWidth);
    procTrack.style.transform = "translate3d(" + (-p * dist).toFixed(1) + "px,0,0)";
    if (ring) ring.style.setProperty("--p", p.toFixed(4));
    const idx = Math.min(3, Math.floor(p * 4));
    if (bigNum && idx !== lastIdx) {
      lastIdx = idx;
      bigNum.textContent = "0" + (idx + 1);
      bigNum.classList.remove("pop"); void bigNum.offsetWidth; bigNum.classList.add("pop");
    }
  }

  /* ---------------------------------------------------------------- Fachada */
  const fachada = $(".fachada");
  const fachStage = $("#fachStage");
  const fachCard = $("#fachCard");
  function updateFachada() {
    if (!fachada || !fachStage) return;
    const p = reduce ? 1 : clamp(secProgress(fachada) / 0.7);
    fachStage.style.setProperty("--p", p.toFixed(4));
    if (fachCard) fachCard.classList.toggle("is-open", p > 0.85);
  }
  function initHotspots() {
    const hots = $$(".hot");
    hots.forEach((h) => h.addEventListener("click", () => {
      const open = h.classList.contains("is-open");
      hots.forEach((o) => o.classList.remove("is-open"));
      if (!open) h.classList.add("is-open");
    }));
  }

  /* ---------------------------------------------------------------- Tu día */
  function initDia() {
    const radios = $$('input[name="dia"]');
    const texts = $$(".dia__t");
    const cta = $("#diaCta");
    const line = $(".dia__line");
    const sel = $("#f-serv");
    if (!radios.length) return;
    if (sel) sel.addEventListener("change", () => { sel.dataset.auto = "0"; });
    radios.forEach((r) => r.addEventListener("change", () => {
      if (!r.checked) return;
      texts.forEach((t, i) => t.classList.toggle("is-active", i === Number(r.value)));
      if (line) { line.style.animation = "none"; void line.offsetWidth; line.style.animation = ""; }
      if (cta) {
        cta.dataset.wa = "Hola, quiero platicarles mi caso: " + r.dataset.label.toLowerCase() + ". ¿Me pueden orientar?";
        if (WHATSAPP) cta.href = waLink(cta.dataset.wa);
      }
      if (sel && (sel.value === "" || sel.dataset.auto === "1")) {
        sel.value = r.dataset.serv;
        sel.dataset.auto = "1";
      }
    }));
  }

  /* ---------------------------------------------------------------- Estado abierto/cerrado (zona México) */
  function mxNow() {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Mexico_City", weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date());
    const get = (t) => (parts.find((p) => p.type === t) || {}).value;
    const day = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[get("weekday")];
    return { day, min: (parseInt(get("hour"), 10) % 24) * 60 + parseInt(get("minute"), 10) };
  }
  function updateStatus() {
    let open = false, day = new Date().getDay();
    try {
      const n = mxNow();
      day = n.day;
      if (day >= 1 && day <= 5) open = (n.min >= 600 && n.min < 900) || (n.min >= 960 && n.min < 1140);
      else if (day === 6) open = n.min >= 600 && n.min < 960;
    } catch (e) { /* sin Intl: se deja el texto neutro */ return; }
    $$("[data-status]").forEach((el) => {
      el.textContent = open ? "Abierto ahora" : "Cerrado ahora";
      el.classList.toggle("is-open", open);
      el.classList.toggle("is-closed", !open);
    });
    $$(".hours tr").forEach((tr) => {
      const days = (tr.dataset.days || "").split(",").map(Number);
      tr.classList.toggle("is-today", days.includes(day));
    });
  }

  /* ---------------------------------------------------------------- Formulario → WhatsApp */
  function initForm() {
    const form = $("#form");
    if (!form) return;
    const nombre = $("#f-nombre"), serv = $("#f-serv"), msg = $("#f-msg"), note = $("#formNote");
    const setErr = (input, text) => {
      const f = input.closest(".field");
      f.classList.toggle("is-bad", !!text);
      const e = $(".field__err", f);
      if (e) e.textContent = text || "";
      input.setAttribute("aria-invalid", text ? "true" : "false");
    };
    nombre.addEventListener("input", () => setErr(nombre, nombre.value.trim().length < 2 ? "Escribe tu nombre." : ""));
    serv.addEventListener("change", () => setErr(serv, serv.value ? "" : "Elige una opción."));
    if (!WHATSAPP && note) note.textContent = "Por ahora, visítanos en la tienda del Centro de Toluca.";
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let ok = true;
      if (nombre.value.trim().length < 2) { setErr(nombre, "Escribe tu nombre."); ok = false; } else setErr(nombre, "");
      if (!serv.value) { setErr(serv, "Elige una opción."); ok = false; } else setErr(serv, "");
      if (!ok) { (nombre.value.trim().length < 2 ? nombre : serv).focus(); return; }
      if (!WHATSAPP) return;
      const extra = msg.value.trim();
      const text = "Hola, soy " + nombre.value.trim() + ". Me interesa: " + serv.value + ". " + (extra ? extra + " " : "") + "— Enviado desde la página de Opticentro Toluca.";
      window.open(waLink(text), "_blank", "noopener");
    });
  }

  /* ---------------------------------------------------------------- Tilt, magnético, parallax menor */
  function initPointerFx() {
    if (!fine || reduce) return;
    let cur = null;
    const reset = (el) => { if (!el) return; el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); el.style.setProperty("--glow", "0"); };
    document.addEventListener("pointermove", (e) => {
      const el = e.target.closest ? e.target.closest("[data-tilt], .frame") : null;
      if (el !== cur) { reset(cur); cur = el; }
      if (el) {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.setProperty("--ry", ((px - 0.5) * 10).toFixed(2) + "deg");
        el.style.setProperty("--rx", (-(py - 0.5) * 10).toFixed(2) + "deg");
        el.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        el.style.setProperty("--my", (py * 100).toFixed(1) + "%");
        el.style.setProperty("--glow", "1");
      }
      const m = e.target.closest ? e.target.closest("[data-magnetic]") : null;
      $$("[data-magnetic].is-mag").forEach((b) => { if (b !== m) { b.style.transform = ""; b.classList.remove("is-mag"); } });
      if (m) {
        const r = m.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        m.style.transform = "translate(" + (dx * 0.22).toFixed(1) + "px," + (dy * 0.3).toFixed(1) + "px)";
        m.classList.add("is-mag");
      }
    }, { passive: true });
    document.addEventListener("pointerleave", () => { reset(cur); cur = null; });
  }

  /* ---------------------------------------------------------------- Final, toldo, footer */
  const toldo = $("#toldoImg");
  const footer = $(".footer");
  const finalSec = $(".final");
  function initFinal() {
    const t = $("#t-final");
    if (t && !reduce) splitLetters(t);
    particles($(".final__canvas"), finalSec, 26);
    // respaldo: si el observador nunca marca la sección, enfoca igualmente
    setTimeout(() => { if (finalSec && finalSec.getBoundingClientRect().top < window.innerHeight) finalSec.classList.add("is-in"); }, 2000);
    setTimeout(() => { $$("[data-reveal]").forEach(reveal); }, 9000);
  }
  function updateMisc() {
    const vh = window.innerHeight;
    if (toldo) {
      const r = toldo.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        const p = clamp((vh - r.top) / (vh + r.height));
        toldo.style.setProperty("--tx", ((p - 0.5) * -70).toFixed(1) + "px");
      }
    }
    const fw = $("#footWord");
    if (fw && footer) {
      const r = footer.getBoundingClientRect();
      if (r.top < vh) {
        const p = clamp((vh - r.top) / Math.max(1, r.height));
        fw.style.setProperty("--fx", ((p - 0.5) * 80).toFixed(1) + "px");
      }
    }
  }

  /* ---------------------------------------------------------------- FAQ: una abierta a la vez */
  function initFaq() {
    const items = $$(".qa");
    items.forEach((d) => d.addEventListener("toggle", () => {
      if (d.open) items.forEach((o) => { if (o !== d) o.open = false; });
    }));
  }

  /* ---------------------------------------------------------------- Bucle de scroll */
  let ticking = false;
  function update() {
    ticking = false;
    updateNav();
    updateManifest();
    updateStack();
    updatePilares();
    updateProceso();
    updateFachada();
    updateMisc();
    geoReveal();
  }
  function schedule() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }

  /* ---------------------------------------------------------------- Arranque */
  function boot() {
    initWhatsApp();
    initLoader();
    initReveal();
    initMenu();
    initHero();
    initManifest();
    initCompare();
    initHotspots();
    initDia();
    initForm();
    initPointerFx();
    initFinal();
    initFaq();
    updateStatus();
    setInterval(updateStatus, 60000);
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", () => { fillLoops(); schedule(); });
    window.addEventListener("load", () => { fillLoops(); update(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fillLoops(); update(); });
    setTimeout(() => { fillLoops(); update(); }, 1200);
    setTimeout(update, 2000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
