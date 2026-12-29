// Año del footer
document.getElementById("year").textContent = new Date().getFullYear();

// Cronómetro: tiempo que el visitante lleva en la página
const timers = document.querySelectorAll(".js-timer");
const start = Date.now();
const tick = () => {
  const s = Math.floor((Date.now() - start) / 1000);
  const txt = String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  timers.forEach((t) => { t.textContent = txt; });
};
setInterval(tick, 1000);

// Barra de progreso tipo reproductor según el scroll
const fill = document.querySelector(".scrub__fill");
let ticking = false;
const onScroll = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  fill.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + "%";
  ticking = false;
};
addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();

// Animación de aparición al hacer scroll
const revealTargets = document.querySelectorAll(".statement, .title, .cols, .tagline, .about__photo, .spec, .pillars li, .band h2, .offer__card, .qa > div, .form");
const timeline = document.querySelector(".timeline");
if ("IntersectionObserver" in window) {
  const tio = new IntersectionObserver(([e]) => { if (e.isIntersecting) { timeline.classList.add("visible"); tio.disconnect(); } }, { threshold: 0.6 });
  tio.observe(timeline);
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealTargets.forEach((el) => { el.classList.add("reveal"); io.observe(el); });
} else {
  timeline.classList.add("visible");
}

// WhatsApp: cambia aquí tu número (con prefijo de país, sin + ni espacios)
const WHATSAPP = "34696635094";
const waLink = (text) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

// Botones de reserva: abren el formulario emergente
const dialog = document.getElementById("booking");
const openForm = (e) => {
  if (!dialog || typeof dialog.showModal !== "function") return; // sin soporte: baja al formulario de contacto
  e.preventDefault();
  dialog.showModal();
  document.body.classList.add("no-scroll");
  setTimeout(() => dialog.querySelector("input[name=nombre]").focus(), 50);
};
document.querySelectorAll("[data-open-form]").forEach((a) => a.addEventListener("click", openForm));
if (dialog) {
  dialog.addEventListener("close", () => document.body.classList.remove("no-scroll"));
  dialog.querySelector("[data-close-form]").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); }); // clic fuera
}

// Formularios: preparan el mensaje y lo abren en WhatsApp
document.querySelectorAll(".js-booking").forEach((form) => {
  const msg = form.querySelector(".form__msg");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    msg.className = "form__msg";
    const nameOk = form.nombre.value.trim() !== "";
    const phoneOk = form.telefono.value.replace(/\D/g, "").length >= 9;
    form.nombre.classList.toggle("invalid", !nameOk);
    form.telefono.classList.toggle("invalid", !phoneOk);
    if (!nameOk || !phoneOk) {
      msg.textContent = !nameOk ? "Escribe tu nombre para continuar." : "Escribe un número de teléfono válido.";
      msg.classList.add("err");
      return;
    }
    const data = Object.fromEntries(new FormData(form));
    let text = `Hola David, soy ${data.nombre.trim()}. Me gustaría hacer la valoración gratuita.\nObjetivo: ${data.objetivo}\nTeléfono: ${data.telefono.trim()}`;
    if (data.mensaje.trim()) text += `\n\n${data.mensaje.trim()}`;
    window.open(waLink(text), "_blank", "noopener");
    msg.textContent = "Abriendo WhatsApp con tu mensaje…";
    msg.classList.add("ok");
  });
});

// Texto que aparece palabra a palabra (portada y filosofía)
{
  const wrapWords = (el) => {
    [...el.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const parts = n.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
          const s = document.createElement("span"); s.className = "w"; s.textContent = p; frag.appendChild(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) {
        if (n.tagName.toLowerCase() === "svg") { const s = document.createElement("span"); s.className = "w"; n.replaceWith(s); s.appendChild(n); }
        else wrapWords(n);
      }
    });
  };
  const titles = document.querySelectorAll(".js-words");
  titles.forEach((t) => { wrapWords(t); t.querySelectorAll(".w").forEach((w, i) => { w.style.transitionDelay = (0.12 + i * 0.14) + "s"; }); });
  const show = (t) => requestAnimationFrame(() => t.classList.add("on"));
  if ("IntersectionObserver" in window) {
    const wio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { show(e.target); wio.unobserve(e.target); } }), { threshold: 0.3 });
    titles.forEach((t) => wio.observe(t));
  } else titles.forEach(show);
}

// Números que cuentan solos al llegar a ellos
{
  const nums = document.querySelectorAll("[data-count]");
  const run = (el) => {
    const to = +el.dataset.count, pre = el.dataset.pre || "", suf = el.dataset.suf || "", t0 = performance.now();
    const step = (t) => { const k = Math.min((t - t0) / 1400, 1); el.textContent = pre + Math.round(to * (1 - (1 - k) ** 3)) + suf; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const nio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { run(e.target); nio.unobserve(e.target); } }), { threshold: 0.6 });
    nums.forEach((n) => nio.observe(n));
  }
}

// «Hola, soy David»: el fondo oscuro llega hasta «Mi evolución» y ahí vuelven las luces de colores
{
  const sec = document.getElementById("sobre-mi"), evo = sec && sec.querySelector(".evo");
  const fit = () => { if (!sec || !evo) return; const y = evo.getBoundingClientRect().bottom - sec.getBoundingClientRect().top; sec.style.setProperty("--dark-end", Math.round(y) + "px"); };
  fit(); addEventListener("load", fit); addEventListener("resize", fit);
}

// Vídeo de la app: arranca solo (en silencio) al llegar a él y se para al salir; el botón activa el sonido
{
  const v = document.getElementById("app-video"), btn = document.getElementById("app-video-sound");
  if (v) {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if ("IntersectionObserver" in window && !reduce) {
      new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting) v.play().catch(() => {}); else v.pause();
      }), { threshold: 0.5 }).observe(v);
    } else v.controls = true;
    const paint = () => { btn.textContent = v.muted ? "🔇 Activar sonido" : "🔊 Quitar sonido"; btn.classList.toggle("on", !v.muted); btn.setAttribute("aria-label", v.muted ? "Activar sonido" : "Quitar sonido"); };
    btn.addEventListener("click", () => { v.muted = !v.muted; if (!v.muted && v.currentTime > 1 && v.loop) v.currentTime = 0; v.play().catch(() => {}); paint(); });
    v.addEventListener("click", () => { if (v.paused) v.play().catch(() => {}); else v.pause(); });
  }
}
