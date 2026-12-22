(function () {
  "use strict";

  const P = window.PROFILE || {};
  const UI = window.UI || {};
  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  let lang = UI[root.lang] ? root.lang : "th";
  let filter = "__all";
  let firstRender = true;

  /* ---------- helpers ---------- */
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // Pick the right language from {th, en} or return plain values as-is.
  const t = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v[lang] ?? v.th ?? v.en ?? "" : v ?? "");
  const ui = (k) => (UI[lang] && UI[lang][k]) || (UI.th && UI.th[k]) || "";
  const safeUrl = (u) => (/^(https?:|mailto:|tel:|\/|\.|#|assets\/)/i.test(u || "") ? u : "#");

  const ICONS = {
    github: '<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
    linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
    facebook: '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v7h4v-7h3l1-4h-4V8Z"/>',
    line: '<path d="M12 3.5c-5 0-9 3.2-9 7.2 0 3.6 3.2 6.6 7.5 7.1.3.1.7.2.8.5.1.2 0 .6 0 .9l-.1.8c0 .2-.2.9.8.5s5.5-3.3 7.5-5.6c1.4-1.5 2-3 2-4.2 0-4-4-7.2-9-7.2Z"/><path d="M7.5 9v3.5h2M11.5 9v3.5M14 12.5V9l2.5 3.5V9"/>',
    x: '<path d="M4 4l16 16M20 4 4 20"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5v.01"/>',
    youtube: '<rect x="2.5" y="5" width="19" height="14" rx="4"/><path d="m10 9 5 3-5 3V9Z"/>',
    tiktok: '<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.5 2.5 2.3 4.3 5 4.5"/>',
    website: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    email: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    location: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
    external: '<path d="M14 4h6v6M20 4 10 14M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  };
  const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.website}</svg>`;

  const hideIfEmpty = (sectionId, list) => {
    const el = document.getElementById(sectionId);
    if (el) el.hidden = !(list && list.length);
  };

  /* ---------- renderers ---------- */
  function renderSimpleBindings() {
    const map = {
      name: t(P.name),
      role: t(P.role),
      tagline: t(P.tagline),
      initials: P.initials || "",
      email: P.contact?.email || "",
    };
    $$("[data-bind]").forEach((el) => (el.textContent = map[el.dataset.bind] ?? ""));
    $$("[data-i18n]").forEach((el) => (el.textContent = ui(el.dataset.i18n)));

    document.title = `${t(P.name)} — ${t(P.role)}`;
    const desc = $('meta[name="description"]');
    if (desc) desc.setAttribute("content", t(P.tagline));
  }

  function renderHero() {
    // photo
    const av = $("#avatar");
    const existing = $("img", av);
    if (P.photo && !existing) {
      const img = new Image();
      img.src = P.photo;
      img.alt = t(P.name);
      img.onerror = () => img.remove();
      av.appendChild(img);
    } else if (existing) existing.alt = t(P.name);

    // status
    const badge = $("#status-badge");
    badge.classList.toggle("is-busy", P.available === false);
    $("[data-i18n]", badge).textContent = ui(P.available === false ? "busy" : "available");

    // facts
    const c = P.contact || {};
    const facts = [];
    if (c.location) facts.push(["location", ui("fact_location"), esc(t(c.location))]);
    if (c.email) facts.push(["email", ui("fact_email"), `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>`]);
    if (c.phone) facts.push(["phone", ui("fact_phone"), `<a href="tel:${esc(String(c.phone).replace(/[^\d+]/g, ""))}">${esc(c.phone)}</a>`]);
    $("#facts").innerHTML = facts
      .map(([ic, label, val]) => `<div class="fact">${icon(ic)}<div><dt>${esc(label)}</dt><dd>${val}</dd></div></div>`)
      .join("");

    // CV button
    const cv = $("#cta-cv");
    if (P.cvUrl) {
      cv.href = safeUrl(P.cvUrl);
      cv.setAttribute("download", "");
      cv.onclick = null;
    } else {
      cv.href = "#";
      cv.removeAttribute("download");
      cv.onclick = (e) => {
        e.preventDefault();
        window.print();
      };
    }

    // socials
    const socials = (P.socials || [])
      .filter((s) => s.url)
      .map(
        (s) =>
          `<li><a href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener" aria-label="${esc(s.type)}" title="${esc(s.type)}">${icon(s.type)}</a></li>`
      )
      .join("");
    $("#hero-socials").innerHTML = socials;
    $("#contact-socials").innerHTML = socials;

    // stats
    const stats = P.stats || [];
    $("#stats").hidden = !stats.length;
    $("#stats").innerHTML = stats
      .map((s) => `<div class="stat"><div class="stat-value">${esc(s.value)}</div><div class="stat-label">${esc(t(s.label))}</div></div>`)
      .join("");
  }

  function renderAbout() {
    const paras = t(P.about) || [];
    const list = Array.isArray(paras) ? paras : [paras];
    hideIfEmpty("about", list);
    $("#about-body").innerHTML = list.map((p) => `<p>${esc(p)}</p>`).join("");
  }

  function renderExperience() {
    const list = P.experience || [];
    hideIfEmpty("experience", list);
    $("#timeline").innerHTML = list
      .map((x, i) => {
        const pts = t(x.points) || [];
        return `<li class="tl-item reveal" style="--d:${i * 0.06}s">
          <div class="tl-period">${esc(t(x.period))}${x.current ? `<br><span class="chip tl-current">${esc(ui("current"))}</span>` : ""}</div>
          <div>
            <h3 class="tl-title">${esc(t(x.title))}</h3>
            <p class="tl-org">${esc(t(x.org))}</p>
            ${pts.length ? `<ul class="tl-points">${pts.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}
            ${x.tags?.length ? `<div class="tags">${x.tags.map((g) => `<span class="chip">${esc(g)}</span>`).join("")}</div>` : ""}
          </div>
        </li>`;
      })
      .join("");
  }

  function renderSkills() {
    const groups = P.skills || [];
    hideIfEmpty("skills", groups);
    $("#skills-grid").innerHTML = groups
      .map((g, i) => {
        const items = g.items || [];
        const leveled = items.filter((s) => typeof s.level === "number");
        const tagged = items.filter((s) => typeof s.level !== "number");
        const bars = leveled
          .map((s) => {
            const lv = Math.max(0, Math.min(100, s.level));
            return `<div class="skill">
              <div class="skill-row"><span>${esc(t(s.name))}</span><span class="skill-lv">${lv}%</span></div>
              <div class="bar" role="progressbar" aria-valuenow="${lv}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(t(s.name))}"><span style="--w:${lv}%"></span></div>
            </div>`;
          })
          .join("");
        const tags = tagged.length
          ? `<div class="skill-tags">${tagged.map((s) => `<span>${esc(t(s.name))}</span>`).join("")}</div>`
          : "";
        return `<div class="skill-group reveal" style="--d:${i * 0.08}s"><h3>${esc(t(g.group))}</h3>${bars}${tags}</div>`;
      })
      .join("");
  }

  function renderProjects() {
    const list = P.projects || [];
    hideIfEmpty("projects", list);

    const cats = [...new Set(list.map((p) => p.category).filter(Boolean))];
    if (filter !== "__all" && !cats.includes(filter)) filter = "__all";
    const filters = $("#project-filters");
    filters.hidden = cats.length < 2;
    filters.innerHTML = [["__all", ui("all")], ...cats.map((c) => [c, c])]
      .map(([v, label]) => `<button type="button" data-filter="${esc(v)}" aria-pressed="${v === filter}">${esc(label)}</button>`)
      .join("");

    $("#projects-grid").innerHTML = list
      .map((p, i) => {
        const title = t(p.title);
        const hue = (i * 47 + 168) % 360;
        const cover = p.image
          ? `<img src="${esc(safeUrl(p.image))}" alt="${esc(title)}" loading="lazy">`
          : `<div class="cover-art" style="--h:${hue};--x:${20 + ((i * 30) % 60)}%;--y:${15 + ((i * 25) % 50)}%"></div><span class="cover-label">${String(i + 1).padStart(2, "0")}</span>`;
        const links = [
          p.url && `<a href="${esc(safeUrl(p.url))}" target="_blank" rel="noopener">${esc(ui("view"))} ${icon("external")}</a>`,
          p.repo && `<a href="${esc(safeUrl(p.repo))}" target="_blank" rel="noopener">${esc(ui("code"))} ${icon("github")}</a>`,
        ].filter(Boolean);
        const hidden = filter !== "__all" && p.category !== filter;
        return `<article class="project reveal${hidden ? " is-hidden" : ""}" data-category="${esc(p.category || "")}" style="--d:${(i % 3) * 0.08}s">
          <div class="project-cover">${cover}</div>
          <div class="project-body">
            <p class="project-meta">${[p.year, p.category].filter(Boolean).map(esc).join(" · ")}</p>
            <h3>${esc(title)}</h3>
            <p>${esc(t(p.desc))}</p>
            ${p.tags?.length ? `<div class="tags">${p.tags.map((g) => `<span class="chip">${esc(g)}</span>`).join("")}</div>` : ""}
            ${links.length ? `<div class="project-links">${links.join("")}</div>` : ""}
          </div>
        </article>`;
      })
      .join("");
  }

  function renderEducation() {
    const edu = P.education || [];
    const certs = P.certifications || [];
    hideIfEmpty("education", [...edu, ...certs]);
    const item = (e, i) => `<li class="edu-item reveal" style="--d:${i * 0.06}s">
        <h4>${esc(t(e.degree))}</h4>
        <p>${esc(t(e.school))}</p>
        ${e.period ? `<p class="edu-period">${esc(t(e.period))}</p>` : ""}
      </li>`;
    $("#edu-list").innerHTML = edu.map(item).join("");
    $("#cert-list").innerHTML = certs.map(item).join("");
    $("#edu-list").parentElement.hidden = !edu.length;
    $("#cert-list").parentElement.hidden = !certs.length;
  }

  function renderContact() {
    const email = P.contact?.email;
    const btn = $("#contact-email");
    btn.hidden = !email;
    $("#copy-email").hidden = !email;
    if (email) btn.href = `mailto:${email}`;
  }

  function renderAll() {
    root.lang = lang;
    $$(".lang-switch button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    renderSimpleBindings();
    renderHero();
    renderAbout();
    renderExperience();
    renderSkills();
    renderProjects();
    renderEducation();
    renderContact();
    observeReveals();
    firstRender = false;
  }

  /* ---------- reveal on scroll ---------- */
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealObserver =
    "IntersectionObserver" in window && !reduceMotion
      ? new IntersectionObserver(
          (entries) =>
            entries.forEach((e) => {
              if (e.isIntersecting) {
                e.target.classList.add("is-visible");
                revealObserver.unobserve(e.target);
              }
            }),
          { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
        )
      : null;

  function observeReveals() {
    $$(".reveal:not(.is-visible)").forEach((el) => {
      // On language switch, show re-rendered items instantly instead of re-animating.
      if (!revealObserver || (!firstRender && el.getBoundingClientRect().top < innerHeight)) el.classList.add("is-visible");
      else revealObserver.observe(el);
    });
  }

  /* ---------- active nav link ---------- */
  function setupScrollSpy() {
    const links = $$("#site-nav a");
    const byId = Object.fromEntries(links.map((a) => [a.getAttribute("href").slice(1), a]));
    if (!("IntersectionObserver" in window)) return;
    const spy = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          links.forEach((a) => a.classList.remove("is-active"));
          byId[e.target.id]?.classList.add("is-active");
        }),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    Object.keys(byId).forEach((id) => {
      const s = document.getElementById(id);
      if (s) spy.observe(s);
    });
  }

  /* ---------- toast ---------- */
  let toastTimer;
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("is-shown");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-shown"), 2200);
  }

  /* ---------- events ---------- */
  function setupEvents() {
    // language
    $$(".lang-switch button").forEach((b) =>
      b.addEventListener("click", () => {
        if (b.dataset.lang === lang) return;
        lang = b.dataset.lang;
        try { localStorage.setItem("lang", lang); } catch (e) {}
        renderAll();
      })
    );

    // theme
    $("#theme-toggle").addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try { localStorage.setItem("theme", next); } catch (e) {}
    });

    // mobile menu
    const nav = $("#site-nav");
    const menuBtn = $("#menu-toggle");
    const closeMenu = () => {
      nav.classList.remove("is-open");
      menuBtn.setAttribute("aria-expanded", "false");
    };
    menuBtn.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    nav.addEventListener("click", (e) => e.target.closest("a") && closeMenu());
    document.addEventListener("keydown", (e) => e.key === "Escape" && closeMenu());
    document.addEventListener("click", (e) => {
      if (nav.classList.contains("is-open") && !nav.contains(e.target) && !menuBtn.contains(e.target)) closeMenu();
    });

    // project filter
    $("#project-filters").addEventListener("click", (e) => {
      const b = e.target.closest("button[data-filter]");
      if (!b) return;
      filter = b.dataset.filter;
      $$("#project-filters button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      $$("#projects-grid .project").forEach((card) => {
        const show = filter === "__all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !show);
        if (show) card.classList.add("is-visible");
      });
    });

    // copy email
    $("#copy-email").addEventListener("click", async () => {
      const email = P.contact?.email || "";
      try {
        await navigator.clipboard.writeText(email);
      } catch (e) {
        const ta = Object.assign(document.createElement("textarea"), { value: email });
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      toast(ui("copied"));
    });

    // header border on scroll
    const header = $(".site-header");
    const onScroll = () => header.classList.toggle("is-scrolled", scrollY > 8);
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // print: make sure everything is visible
    addEventListener("beforeprint", () => $$(".reveal").forEach((el) => el.classList.add("is-visible")));
  }

  /* ---------- init ---------- */
  $("#year").textContent = new Date().getFullYear();
  renderAll();
  setupEvents();
  setupScrollSpy();
})();
