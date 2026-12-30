(() => {
  const { I18N, PROJECTS, SERVICES, CONTACT } = window;
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} },
  };

  let lang = store.get("lang") || ((navigator.language || "").startsWith("he") ? "he" : "en");
  let reveal;

  const t = (k) => I18N[lang][k];
  const img = (name) => `assets/img/${name}.webp`;

  const linkBtn = (l, cls = "btn btn-ghost") => {
    const label = l.type === "showcase" ? t("showcase") : t(l.type);
    return `<a class="${cls}" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(label)}</a>`;
  };

  // One card design for client work and own products: story on one side, full (uncropped) media on the other
  function caseCard(p) {
    const c = p[lang];
    let who, rows, ctas;
    if (p.caseStudy) {
      const k = p.client[lang];
      who = `${t("csClient")}: ${k.client}`;
      rows = [[t("csProblem"), k.problem], [t("csSolution"), k.solution], [t("csResult"), k.result]];
      ctas = p.links.filter((l) => l.type === "visit");
    } else {
      const k = p.story[lang];
      who = t("csProduct");
      rows = [[t("csIdea"), k.idea], [t("csBuilt"), k.built], [t("csNow"), k.now]];
      const stores = p.links.filter((l) => l.type === "appStore" || l.type === "googlePlay");
      ctas = stores.length ? stores : p.links.slice(0, 1);
    }
    const media = p.phone
      ? `<div class="case-phones">${p.images.slice(0, 2).map((n) => `<div class="phone"><img src="${img(n)}" alt="${esc(c.name)}" loading="lazy"></div>`).join("")}</div>`
      : `<img class="case-shot" src="${img(p.images[0])}" alt="${esc(c.name)}" loading="lazy">`;
    return `
      <article class="case reveal" style="--accent:${p.accent}">
        <div class="case-body">
          <div class="case-top">
            ${p.icon ? `<img class="case-icon" src="${p.icon}" alt="" width="44" height="44">` : ""}
            <div class="status-pill" data-s="${p.status}">${esc(t("status")[p.status])}</div>
          </div>
          <p class="case-client">${esc(who)}</p>
          <h3>${esc(c.name)}</h3>
          <dl class="case-story">
            ${rows.map(([h, d], i) => `<div${i === 2 ? ' class="case-result"' : ""}><dt>${esc(h)}</dt><dd>${esc(d)}</dd></div>`).join("")}
          </dl>
          <div class="hero-cta">
            ${ctas.map((l) => linkBtn(l, "btn btn-primary")).join("")}
            <a class="btn-link" href="#" data-open="${p.id}">${esc(t("learnMore"))} <span class="chev">›</span></a>
          </div>
        </div>
        <button class="case-media${p.phone ? " is-phone" : ""}" data-open="${p.id}" aria-label="${esc(c.name)}">${media}</button>
      </article>`;
  }

  function renderCases() {
    $("#cases").innerHTML = PROJECTS.filter((p) => p.caseStudy).map(caseCard).join("");
  }

  function renderFeatured() {
    $("#featured").innerHTML = PROJECTS.filter((p) => p.featured).map(caseCard).join("");
  }

  function renderContact() {
    const wa = CONTACT.whatsapp ? `https://wa.me/${CONTACT.whatsapp}` : "";
    for (const id of ["#wa-link", "#svc-wa"]) { const el = $(id); el.hidden = !wa; if (wa) el.href = wa; }
    const cal = $("#cal-link"); cal.hidden = !CONTACT.calendar; if (CONTACT.calendar) cal.href = CONTACT.calendar;
    // WhatsApp becomes the main action when it exists; email steps back
    $("#mail-link").className = wa ? "btn btn-ghost" : "btn btn-primary";
    $("#hero-talk").href = wa || "#contact";
    $("#hero-talk").target = wa ? "_blank" : "";
    if (CONTACT.calendar) $("#call-link").href = CONTACT.calendar;
    const ph = $("#me-photo");
    ph.hidden = !CONTACT.photo;
    if (CONTACT.photo) { ph.style.backgroundImage = `url(${CONTACT.photo})`; ph.classList.add("has-img"); }
  }

  function renderGrid() {
    $("#grid").innerHTML = PROJECTS.filter((p) => p.lab).map((p) => {
      const c = p[lang];
      return `
      <button class="card reveal" data-open="${p.id}" style="--accent:${p.accent}" aria-label="${esc(c.name)}">
        <div class="card-body">
          <div class="status-pill" data-s="${p.status}">${esc(t("status")[p.status])}</div>
          <h3>${esc(c.name)}</h3>
          <p class="tagline">${esc(c.tagline)}</p>
          <div class="tags">${p.stack.slice(0, 4).map((s) => `<span class="tag">${esc(s)}</span>`).join("")}</div>
          <div class="card-foot">
            <span class="more">${esc(t("learnMore"))} <span class="chev">›</span></span>
            ${p.code === "private" ? `<span class="lock">🔒 ${esc(lang === "he" ? "קוד פרטי" : "Private code")}</span>` : `<span class="lock">GitHub ↗</span>`}
          </div>
        </div>
        <div class="card-media"><img src="${img(p.images[0])}" alt="" loading="lazy"></div>
      </button>`;
    }).join("");
  }

  function renderServices() {
    const name = (id) => PROJECTS.find((x) => x.id === id)?.[lang].name || id;
    $("#plans").innerHTML = SERVICES.plans.map((s) => {
      const c = s[lang];
      const proof = s.proof.length
        ? `<p class="plan-proof">${esc(t("svcProof"))} ${s.proof.map((id) => `<a href="#" data-open="${id}">${esc(name(id))}</a>`).join(" · ")}</p>` : "";
      return `
      <article class="plan reveal${s.featured ? " plan-hi" : ""}">
        <h3>${esc(c.name)}</h3>
        <p class="plan-tag">${esc(c.tagline)}</p>
        <p class="plan-time">${esc(c.time)}${s.priceFrom ? ` · <b>${esc(t("priceFrom"))}${s.priceFrom.toLocaleString("he-IL")} ₪</b>` : ""}</p>
        <ul class="hl">${c.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>
        ${proof}
      </article>`;
    }).join("");
    $("#steps").innerHTML = SERVICES.steps[lang].map(([h, d], i) =>
      `<li><span class="step-n">${i + 1}</span><h4>${esc(h)}</h4><p>${esc(d)}</p></li>`).join("");
    $("#call-link").href = `https://mail.google.com/mail/?view=cm&fs=1&to=${CONTACT.email}&su=` + encodeURIComponent(t("svcCallSubject"));
  }

  function renderStack() {
    const all = [...new Set(PROJECTS.flatMap((p) => p.stack))];
    $("#stack").innerHTML = all.map((s) => `<span>${esc(s)}</span>`).join("");
  }

  function applyStatic() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "he" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-html]").forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
    document.querySelectorAll(".seg button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    $("#pdf-link").href = `Rafael-Solution-Portfolio-${lang.toUpperCase()}.pdf`;
    document.title = lang === "he" ? "Rafael solution — פורטפוליו" : "Rafael solution — Portfolio";
  }

  function render() {
    applyStatic();
    renderCases();
    renderFeatured();
    renderGrid();
    renderServices();
    renderContact();
    renderStack();
    observe();
    if (openId) openSheet(openId, true);
  }

  /* Reveal on scroll */
  function observe() {
    reveal?.disconnect();
    reveal = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); reveal.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    document.querySelectorAll(".reveal:not(.in)").forEach((el) => reveal.observe(el));
  }

  /* Sheet */
  const sheet = $("#sheet");
  let openId = null, lastFocus = null;
  function openSheet(id, silent) {
    const p = PROJECTS.find((x) => x.id === id);
    if (!p) return;
    const c = p[lang];
    openId = id;
    const links = p.links.map((l, i) => linkBtn(l, i === 0 ? "btn btn-primary" : "btn btn-ghost")).join("");
    const priv = p.code === "private" ? `<span class="lock">🔒 ${esc(t("private"))}</span>` : "";
    $("#sheet-body").innerHTML = `
      <header class="sheet-head" style="--accent:${p.accent}">
        <div class="status-pill" data-s="${p.status}">${esc(t("status")[p.status])}</div>
        <h2 id="sheet-title">${esc(c.name)}</h2>
        <p class="tagline">${esc(c.tagline)}</p>
        <p class="summary">${esc(c.summary)}</p>
        <div class="sheet-links">${links}${priv}</div>
      </header>
      <div class="gallery${p.phone ? " phone-g" : ""}">
        ${p.images.map((n) => `<img src="${img(n)}" alt="${esc(c.name)}" loading="lazy">`).join("")}
      </div>
      <div class="sheet-cols" style="--accent:${p.accent}">
        <section><h4>${esc(t("highlights"))}</h4><ul class="hl">${c.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul></section>
        <section><h4>${esc(t("stackLabel"))}</h4><div class="tags">${p.stack.map((s) => `<span class="tag">${esc(s)}</span>`).join("")}</div></section>
      </div>`;
    if (silent) return;
    lastFocus = document.activeElement;
    sheet.classList.add("open");
    sheet.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    $(".sheet-panel").scrollTop = 0;
    setTimeout(() => $(".sheet-close").focus(), 50);
    history.replaceState(null, "", "#" + id);
  }
  function closeSheet() {
    openId = null;
    sheet.classList.remove("open");
    sheet.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    history.replaceState(null, "", location.pathname);
    lastFocus?.focus();
  }

  /* Events */
  document.addEventListener("click", (e) => {
    const open = e.target.closest("[data-open]");
    if (open) { e.preventDefault(); openSheet(open.dataset.open); return; }
    if (e.target.closest("[data-close]")) { closeSheet(); return; }
    const lb = e.target.closest(".seg button");
    if (lb && lb.dataset.lang !== lang) { lang = lb.dataset.lang; store.set("lang", lang); render(); }
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && sheet.classList.contains("open")) closeSheet(); });

  $("#year").textContent = new Date().getFullYear();
  render();
  const hash = location.hash.slice(1);
  if (PROJECTS.some((p) => p.id === hash)) openSheet(hash);
})();
