/* Home — cover film, the institution in brief, rankings, programmes carousel, ideas, people, engagement, events, news */
(() => {
  const { I, $, $$, esc, icon, u } = J;
  const NEWS_CATS = ["Rankings", "Research", "Programmes", "Partnerships", "Centres", "Institution"]; // institutional news only
  
  function render() {
    /* finder */
    const sel = $("[data-aud]");
    if (sel) { sel.innerHTML = I.audiences.map((a) => `<option value="${a.id}">${esc(a.t)}</option>`).join(""); sel.value = "graduate"; }

    /* the institution in brief: the official overview and vision, shown in full */
    $("[data-brief]").textContent = `${I.about.overview[0]} ${I.about.overview[1]}`;
    $("[data-brief-src]").innerHTML = `From ${J.srcLink("about", "About IIMB")}, the official site.`;
    const facts = [
      { v: "1973", l: "Inaugurated by Prime Minister Indira Gandhi on 28 October 1973", s: "archives" },
      { v: "1983", l: "B V Doshi’s stone campus on Bannerghatta Road completed", s: "arch" },
      { v: "11", l: "academic areas, from Decision Sciences to Strategy", s: "about" },
      { v: "2017", l: "Institute of National Importance under the IIM Act", s: "about" },
    ];
    $("[data-brief-facts]").innerHTML = facts.map((f) => `<div class="bf"><dt class="num" data-count>${f.v}</dt><dd>${esc(f.l)} <span class="src">${J.srcLink(f.s, "Source")}</span></dd></div>`).join("");

    /* rankings, from the live iimb.ac.in homepage + sourced ranking stories */
    const hr = I.homeRank;
    $("[data-rank-cards]").innerHTML = J.rankFigure();
    $("[data-adv]").innerHTML = I.advantage.map((a) => `<div class="adv-i"><dt class="num" data-count>${esc(a.v)}</dt><dd>${esc(a.l)}</dd></div>`).join("");
    $("[data-accr]").innerHTML = `<a href="https://www.efmdglobal.org/" class="accr-i"><img src="assets/img/efmd-equis.png" width="1021" height="737" alt="EQUIS accredited (EFMD)" loading="lazy"><span>EQUIS accredited since 2010; re-accredited in December 2021</span></a>
      <a href="https://globalnetwork.io/" class="accr-i"><img src="assets/img/gnam.png" width="765" height="326" alt="Global Network for Advanced Management" loading="lazy"><span>Member of the Global Network for Advanced Management since 2012</span></a>`;

    /* programmes: Modern Interactive Programme Explorer (Filterable Pathway Tabs + Grid + Sticky Spotlight) */
    const pxTabsEl = $("[data-px-tabs]");
    const pxGridEl = $("[data-px-grid]");
    const pxSpotEl = $("[data-px-spot]");
    if (pxGridEl && pxSpotEl && I.programmes.length) {
      const levels = ["All", ...new Set(I.programmes.map((p) => p.level))];
      let curLvl = "All";
      let curProgId = I.programmes[0].id;

      const renderSpot = (p) => {
        if (!p) return;
        pxSpotEl.innerHTML = `<div class="px-spot-card">
          <div class="px-spot-img">${J.img(p.img, { want: 1200, sizes: "(min-width: 960px) 36vw, 100vw", alt: p.name })}
            <span class="px-spot-badge">${esc(p.short)}</span>
          </div>
          <div class="px-spot-body">
            <p class="px-spot-lvl">${esc(p.level)}${p.duration ? ` · ${esc(p.duration)}` : ""}</p>
            <h3 class="px-spot-t">${esc(p.name)}</h3>
            <p class="px-spot-sum">${esc(p.summary)}</p>
            <a class="px-spot-cta" href="${u.prog(p.id)}"><span>Explore ${esc(p.short)}</span>${icon("arrow")}</a>
          </div>
        </div>`;
      };

      const renderGrid = () => {
        const list = curLvl === "All" ? I.programmes : I.programmes.filter((p) => p.level === curLvl);
        if (!list.some((p) => p.id === curProgId)) curProgId = list[0]?.id || "";
        pxGridEl.innerHTML = list.map((p) => {
          const on = p.id === curProgId;
          return `<a class="px-card${on ? " is-active" : ""}" href="${u.prog(p.id)}" data-px-id="${esc(p.id)}">
            <span class="px-card-top">
              <span class="px-short">${esc(p.short)}</span>
              <span class="px-lvl">${esc(p.level)}</span>
            </span>
            <span class="px-name">${esc(p.name)}</span>
            <span class="px-card-foot">
              <span class="px-dur">${esc(p.duration || p.degree || "")}</span>
              <span class="px-ar" aria-hidden="true">${icon("arrow")}</span>
            </span>
          </a>`;
        }).join("");

        $$("[data-px-id]", pxGridEl).forEach((card) => {
          const id = card.dataset.pxId;
          const activate = () => {
            if (curProgId === id) return;
            curProgId = id;
            $$("[data-px-id]", pxGridEl).forEach((c) => c.classList.toggle("is-active", c.dataset.pxId === id));
            renderSpot(I.programmes.find((p) => p.id === id));
          };
          card.addEventListener("pointerenter", activate);
          card.addEventListener("focus", activate);
        });
        renderSpot(I.programmes.find((p) => p.id === curProgId) || list[0]);
      };

      if (pxTabsEl) {
        pxTabsEl.innerHTML = levels.map((lvl) => {
          const cnt = lvl === "All" ? I.programmes.length : I.programmes.filter((p) => p.level === lvl).length;
          return `<button type="button" class="px-tab${lvl === curLvl ? " on" : ""}" role="tab" aria-selected="${lvl === curLvl}" data-px-lvl="${esc(lvl)}"><span>${esc(lvl)}</span><em>${cnt}</em></button>`;
        }).join("");
        $$("[data-px-lvl]", pxTabsEl).forEach((btn) => btn.addEventListener("click", () => {
          curLvl = btn.dataset.pxLvl;
          $$("[data-px-lvl]", pxTabsEl).forEach((b) => { const on = b === btn; b.classList.toggle("on", on); b.setAttribute("aria-selected", String(on)); });
          renderGrid();
        }));
      }

      renderGrid();
    } else if ($("[data-pc-track]")) {
      $("[data-pc-track]").innerHTML = I.programmes.map(J.progCard).join("");
    }

    /* insights from our faculty (iimb.ac.in homepage) */
    $("[data-insights]").innerHTML = (I.insights || []).map((x) => { const f = J.fac(x.fac); return `<article class="in2">
        <a class="in2-img" href="${x.u}" tabindex="-1" aria-hidden="true">${f ? J.face(f.id) : ""}</a>
        <p class="in2-meta"><span class="in2-tag">Journal article</span><span class="in2-j">${esc(x.journal)}</span></p>
        <h3 class="in2-t"><a href="${x.u}"><span>${esc(x.t)}</span></a></h3>
        ${f ? `<p class="in2-by">By <a class="ulink" href="${u.person(f.id)}">Prof. ${esc(f.name)}</a></p>` : ""}
        <a class="in2-go" href="${x.u}" aria-label="Read on iimb.ac.in: ${esc(x.t)}"><span>Read on iimb.ac.in</span>${icon("arrow-up")}</a>
      </article>`; }).join("");

    /* our priorities: five panels; the one you point at (or tap) opens */
    const PR = I.priorities || [];
    $("[data-pri]").innerHTML = PR.map((p, i) => `<li class="pri-p${i === 0 ? " on" : ""}" style="--i:${i}">
        <${p.u ? `a href="${p.u}"` : "div"} class="pri-a" data-pri-i="${i}"${p.u ? "" : ' tabindex="0"'}>
          <span class="pri-img"><img src="${p.img}" alt="" loading="lazy" decoding="async"></span>
          <span class="pri-shade" aria-hidden="true"></span>
          <span class="pri-txt"><span class="pri-k">${esc(p.k)}</span><span class="pri-d">${esc(p.d)}</span>${p.u ? `<span class="pri-go">Learn more ${icon("arrow")}</span>` : ""}</span>
        </${p.u ? "a" : "div"}></li>`).join("");
    const priOpen = (i) => $$(".pri-p").forEach((li, j) => li.classList.toggle("on", j === i));
    $$("[data-pri-i]").forEach((a) => { const i = +a.dataset.priI; a.addEventListener("mouseenter", () => priOpen(i)); a.addEventListener("focus", () => priOpen(i)); a.addEventListener("click", (e) => { if (matchMedia("(hover: none)").matches && !a.closest(".pri-p").classList.contains("on")) { e.preventDefault(); priOpen(i); } }); });

    /* campus facilities: a list that drives one large photograph (tabs; advances on its own while in view) */
    const FX = I.facilitiesHome || [];
    $("[data-fx-list]").innerHTML = FX.map((f, i) => `<button class="fx-tab" type="button" role="tab" id="fx-t${i}" aria-controls="fx-p${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"><span class="fx-k">${esc(f.k)}</span><span class="fx-ar" aria-hidden="true">${icon("arrow")}</span><i class="fx-bar" aria-hidden="true"></i></button>`).join("");
    $("[data-fx-stage]").innerHTML = FX.map((f, i) => `<figure class="fx-slide${i === 0 ? " on" : ""}" id="fx-p${i}" role="tabpanel" aria-labelledby="fx-t${i}"${i === 0 ? "" : " hidden"}>
      <span class="fx-img">${J.img(f.img, { want: 1600, sizes: "(min-width: 900px) 58vw, 100vw" })}</span>
      <figcaption><h3>${esc(f.k)}</h3><p>${esc(f.d)}</p><a href="${f.u}">${f.u.startsWith("page.html") ? "The library pages" : "More on Campus Life"}${icon("arrow")}</a></figcaption>
      <p class="fx-credit">Photo: ${esc(J.photo(f.img) ? J.photo(f.img).credit : "")}</p></figure>`).join("");
    fxSetup();

    /* events: Interactive Month Calendar (with live current day/date/year) + Red-Highlight Timeline Ledger (up to 5 non-past events) */
    const pad2 = (n) => String(n).padStart(2, "0");
    const now = new Date();
    const todayY = now.getFullYear(), todayM = now.getMonth() + 1, todayD = now.getDate();
    const todayIso = `${todayY}-${pad2(todayM)}-${pad2(todayD)}`;
    const todayYm = `${todayY}-${pad2(todayM)}`;

    const ups = I.events.filter((e) => (e.end || e.start) >= todayIso).sort((a, b) => a.start.localeCompare(b.start)).slice(0, 5);
    const calEl = $("[data-cal]");
    const monthsEl = $("[data-cal-months]");
    const DAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    if (calEl) {
      calEl.innerHTML = ups.length ? ups.map((e, i) => {
        const [yy, m, dd] = e.start.split("-");
        const dow = DAYS_SHORT[new Date(Date.UTC(+yy, +m - 1, +dd)).getUTCDay()];
        return `<li class="cal-item ev-ledger-row kind-${J.slug(e.kind)}" data-ev-i="${i}"><a class="ev-row-link" href="${u.story(e.id)}">
          <span class="ev-row-date">
            <span class="ev-row-day">${+dd}</span>
            <span class="ev-row-mon">${J.monthName(+m - 1, true)}</span>
            <span class="ev-row-dow">${dow}</span>
          </span>
          <span class="ev-row-main">
            <span class="ev-row-tag">${esc(e.kind)}</span>
            <span class="ev-row-title">${esc(e.title)}</span>
            <span class="ev-row-host">${esc(e.host)}${e.end ? " · until " + J.date(e.end, "dm") : ""}</span>
          </span>
          <span class="ev-row-go" aria-hidden="true">${icon("arrow")}</span>
        </a></li>`;
      }).join("") : `<li class="cal-item ev-ledger-row"><div class="ev-row-link"><span class="ev-row-main"><span class="ev-row-title">No upcoming events scheduled.</span></span></div></li>`;
    }

    if (monthsEl) {
      let viewY = todayY, viewM = todayM;
      let activeIdx = -1;

      const setMonth = (y, m) => {
        const d0 = new Date(Date.UTC(y, m - 1, 1));
        viewY = d0.getUTCFullYear();
        viewM = d0.getUTCMonth() + 1;
      };

      const renderCalendar = () => {
        const y = viewY, m = viewM;
        const daysInMo = new Date(Date.UTC(y, m, 0)).getUTCDate();
        const firstDow = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
        const cells = [];
        for (let b = 0; b < firstDow; b++) cells.push('<span class="cal-day is-empty" aria-hidden="true"></span>');
        for (let dNum = 1; dNum <= daysInMo; dNum++) {
          const iso = `${y}-${pad2(m)}-${pad2(dNum)}`;
          const isToday = iso === todayIso ? " is-today" : "";
          const startIdx = ups.findIndex((ev) => ev.start === iso);
          const rangeIdx = ups.findIndex((ev) => ev.end && iso > ev.start && iso <= ev.end);
          const rangeEnd = rangeIdx >= 0 && ups[rangeIdx].end === iso;
          if (startIdx >= 0) {
            const ev = ups[startIdx];
            const hasRange = !!(ev.end && ev.end > ev.start);
            cells.push(`<a class="cal-day has-ev${hasRange ? " range-start" : ""}${isToday}${startIdx === activeIdx ? " is-active" : ""}" href="${u.story(ev.id)}" data-ev-i="${startIdx}" title="${esc(ev.title)}"><span>${dNum}</span></a>`);
          } else if (rangeIdx >= 0) {
            cells.push(`<span class="cal-day in-range${rangeEnd ? " range-end" : ""}${isToday}${rangeIdx === activeIdx ? " is-active" : ""}" data-ev-range="${rangeIdx}">${dNum}</span>`);
          } else {
            cells.push(`<span class="cal-day${isToday}">${dNum}</span>`);
          }
        }
        monthsEl.innerHTML = `<div class="cal-mo-head">
          <h3 class="cal-mo-h">${J.monthName(m - 1, false)} ${y}</h3>
          <div class="cal-nav">
            <button type="button" class="cal-nav-btn" data-mo-step="-1" aria-label="Previous month"><svg class="ico" aria-hidden="true"><use href="#i-chev-l"/></svg></button>
            <button type="button" class="cal-nav-btn" data-mo-step="1" aria-label="Next month"><svg class="ico" aria-hidden="true"><use href="#i-chev-r"/></svg></button>
          </div>
        </div>
        <div class="cal-wk" aria-hidden="true"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span></div>
        <div class="cal-days">${cells.join("")}</div>`;

        $$("[data-mo-step]", monthsEl).forEach((btn) => btn.addEventListener("click", () => {
          setMonth(viewY, viewM + (+btn.dataset.moStep));
          activeIdx = -1;
          renderCalendar();
          syncRows();
        }));
        $$("[data-ev-i]", monthsEl).forEach((el) => {
          const idx = +el.dataset.evI;
          el.addEventListener("pointerenter", () => setActive(idx, false));
          el.addEventListener("pointerleave", () => setActive(-1, false));
          el.addEventListener("focus", () => setActive(idx, false));
          el.addEventListener("blur", () => setActive(-1, false));
        });
        $$("[data-ev-range]", monthsEl).forEach((el) => {
          const idx = +el.dataset.evRange;
          el.addEventListener("pointerenter", () => setActive(idx, false));
          el.addEventListener("pointerleave", () => setActive(-1, false));
        });
      };

      const syncRows = () => {
        if (!calEl) return;
        $$("[data-ev-i]", calEl).forEach((el) => el.classList.toggle("is-active", +el.dataset.evI === activeIdx));
      };

      const setActive = (idx, switchMonth = true) => {
        if (idx < -1 || idx >= ups.length) return;
        const changed = activeIdx !== idx;
        activeIdx = idx;
        if (idx >= 0) {
          const evYm = ups[idx].start.slice(0, 7);
          const [evY, evM] = ups[idx].start.split("-").map(Number);
          if (switchMonth && evYm >= todayYm && (evY !== viewY || evM !== viewM)) {
            setMonth(evY, evM);
            renderCalendar();
          } else if (changed) {
            $$("[data-ev-i]", monthsEl).forEach((el) => el.classList.toggle("is-active", +el.dataset.evI === idx));
            $$("[data-ev-range]", monthsEl).forEach((el) => el.classList.toggle("is-active", +el.dataset.evRange === idx));
          }
        } else if (changed) {
          $$("[data-ev-i]", monthsEl).forEach((el) => el.classList.remove("is-active"));
          $$("[data-ev-range]", monthsEl).forEach((el) => el.classList.remove("is-active"));
        }
        syncRows();
      };

      if (calEl) {
        $$("[data-ev-i]", calEl).forEach((el) => {
          const idx = +el.dataset.evI;
          el.addEventListener("pointerenter", () => setActive(idx, false));
          el.addEventListener("focusin", () => setActive(idx, false));
        });
        calEl.addEventListener("pointerleave", () => setActive(-1, false));
        calEl.addEventListener("focusout", (e) => { if (!calEl.contains(e.relatedTarget)) setActive(-1, false); });
      }

      renderCalendar();
    }

    /* news: Modern Asymmetric Editorial Bento Grid (Lead Full-Bleed + Deep Burgundy Feature + 2 Horizontal Split Cards) */
    const pool = I.news.filter((n) => n.image && NEWS_CATS.includes(n.category) && n.id !== I.cover.essay).slice(0, 4);
    const newsEl = $("[data-newsroom]");
    if (pool.length && newsEl) {
      const [lead, second, ...others] = pool;
      const cards = [];
      if (lead) {
        cards.push(`<a class="nr-bento-lead" href="${u.story(lead.id)}">
          <span class="nr-bento-img">${J.newsImg(lead)}</span>
          <span class="nr-bento-shade" aria-hidden="true"></span>
          <span class="nr-bento-body">
            <span class="nr-bento-pills">
              <span class="nr-pill-glass">${esc(lead.category)}</span>
              <span class="nr-bento-date">${J.date(lead.date)}</span>
            </span>
            <h3 class="nr-t">${esc(lead.title)}</h3>
            ${lead.standfirst ? `<p class="nr-dek">${esc(lead.standfirst)}</p>` : ""}
            <span class="nr-more nr-more-light">Read article ${icon("arrow")}</span>
          </span>
        </a>`);
      }
      if (second) {
        cards.push(`<a class="nr-bento-burgundy" href="${u.story(second.id)}">
          <span class="nr-bento-top-img">${J.newsImg(second)}</span>
          <span class="nr-bento-burg-body">
            <span class="nr-bento-kicker">${esc(second.category)} · ${J.date(second.date)}</span>
            <h3 class="nr-t">${esc(second.title)}</h3>
            ${second.standfirst ? `<p class="nr-dek">${esc(second.standfirst)}</p>` : ""}
            <span class="nr-more nr-more-gold">Read more ${icon("arrow")}</span>
          </span>
        </a>`);
      }
      others.forEach((n) => {
        cards.push(`<a class="nr-bento-split" href="${u.story(n.id)}">
          <span class="nr-bento-split-img">${J.newsImg(n)}</span>
          <span class="nr-bento-split-body">
            <span class="nr-bento-kicker">${esc(n.category)} · ${J.date(n.date)}</span>
            <h3 class="nr-t">${esc(n.title)}</h3>
            <span class="nr-more">Read more ${icon("arrow")}</span>
          </span>
        </a>`);
      });
      newsEl.innerHTML = cards.join("");
    }

    const qsTitle = $(".cover-qs-t");
    if (qsTitle && !qsTitle.dataset.split) {
      const txt = qsTitle.textContent.trim();
      qsTitle.setAttribute("aria-label", txt);
      qsTitle.dataset.split = "1";
      qsTitle.innerHTML = txt.split(/\s+/).map((w) => `<span class="qs-w-mask"><span class="qs-w">${esc(w)}</span></span>`).join(" ");
      if (J.gsap && !J.rm) {
        J.gsap.set(".qs-w", { yPercent: 120, autoAlpha: 0 });
        J.gsap.set(".cover-qs-row", { yPercent: 125, autoAlpha: 0 });
      }
    }

    J.bgFilm($("[data-cover-film] video"));
  }

  /* Cinematic opening: rule → film aperture → word-by-word headline → bottom-masked badge & tagline → finder. */
  function intro(delay) {
    const g = J.gsap; if (!g) return;
    const film = $("[data-cover-film]"), short = delay > 0;
    const tl = g.timeline({ delay, defaults: { ease: J.ease } });
    /* the film starts at once, from its first frame, as on iimb.ac.in: no reveal, zoom or overlay */
    const v = film && film.querySelector("video"); if (v) g.delayedCall(delay || 0, () => { try { v.currentTime = 0; } catch (e) {} });
    tl.fromTo(".utility", { yPercent: -100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.9 }, short ? 0.45 : 0.95)
      .fromTo(".site-header", { yPercent: -100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 1 }, short ? 0.5 : 1.0);
    if ($$(".qs-w").length) {
      tl.fromTo(".qs-w", { yPercent: 120, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.72, stagger: 0.14, ease: "power3.out", clearProps: "transform" }, short ? 0.25 : 0.35)
        .fromTo(".cover-qs-row", { yPercent: 125, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.85, ease: "power3.out", clearProps: "transform" }, ">-0.1");
    }
    g.set([".cover-title", ".cover-base"], { visibility: "visible" });
    scenes();
  }

  function scenes() {
    const g = J.gsap; if (!g) return;
    /* cover parallax: the title drifts slower than the film as you leave */

    /* rankings: the headline figure lands with a red rule; rows draw their rules in sequence */
    J.rankFigIn();
    /* campus facilities: the stage opens from the bottom, the list rows follow */
    g.fromTo(".fx-stage", { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "expo.inOut", clearProps: "clipPath", scrollTrigger: { trigger: ".fx", start: "top 85%", once: true } });
    g.fromTo(".fx-tab", { autoAlpha: 0, x: -24 }, { autoAlpha: 1, x: 0, duration: 0.8, ease: J.ease, stagger: 0.06, delay: 0.3, scrollTrigger: { trigger: ".fx", start: "top 85%", once: true } });
    g.fromTo(".rk-row", { "--rw": 0, autoAlpha: 0, x: 24 }, { "--rw": 1, autoAlpha: 1, x: 0, duration: 0.8, ease: J.ease, stagger: 0.07, scrollTrigger: { trigger: ".rk-list", start: "top 94%", once: true } });
    g.fromTo(".adv-i", { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: J.ease, stagger: 0.08, scrollTrigger: { trigger: ".adv-list", start: "top 95%", once: true } });

    J.carousel($(".prog-sec"));
    J.inkReveal($("[data-brief]"));


    /* events: rows and day numerals roll up together */
    g.fromTo(".cal-item", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: J.ease, stagger: 0.06, scrollTrigger: { trigger: ".cal-list", start: "top 95%", once: true } });
    g.utils.toArray(".ci-day").forEach((n) => J.countUp(n, { trigger: n, start: "top 97%", once: true }));
  }

  /* Facilities tabs: click, hover (fine pointers) or arrow keys pick a facility; while the section is in view and
     nobody is pointing at it, it moves on every 6 s (the red bar under the active row shows the time). */
  function fxSetup() {
    const box = $("[data-fx]"); if (!box) return;
    const tabs = $$(".fx-tab", box), slides = $$(".fx-slide", box), g = J.gsap;
    let cur = 0, timer = 0, inView = false, held = false;
    const DUR = 6000;
    const show = (i, user) => {
      if (i === cur) return;
      const prev = slides[cur], next = slides[i];
      tabs[cur].setAttribute("aria-selected", "false"); tabs[cur].tabIndex = -1;
      tabs[i].setAttribute("aria-selected", "true"); tabs[i].tabIndex = 0;
      next.hidden = false; next.classList.add("on"); prev.classList.remove("on");
      if (g) {
        g.killTweensOf([prev, next]);
        g.set(next, { zIndex: 2 }); g.set(prev, { zIndex: 1 });
        g.fromTo(next, { clipPath: i > cur ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1, ease: "expo.inOut", onComplete: () => { if (!prev.classList.contains("on")) prev.hidden = true; g.set(next, { clearProps: "clipPath" }); } });
        g.fromTo(J.$("img", next), { scale: 1.14 }, { scale: 1, duration: 1.6, ease: J.ease });
        g.fromTo(J.$("figcaption", next).children, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.06, delay: 0.45, ease: J.ease });
      } else prev.hidden = true;
      cur = i;
      if (user) stop(); else arm();
    };
    const stop = () => { clearTimeout(timer); box.classList.remove("running"); };
    const arm = () => {
      stop();
      if (J.rm || !inView || held) return;
      void box.offsetWidth; box.classList.add("running");
      timer = setTimeout(() => show((cur + 1) % tabs.length), DUR);
    };
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => { show(i, true); held = true; });
      if (!J.touch) t.addEventListener("mouseenter", () => show(i, true));
      t.addEventListener("keydown", (e) => {
        const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!k) return;
        e.preventDefault(); const n = (cur + k + tabs.length) % tabs.length; show(n, true); held = true; tabs[n].focus();
      });
    });
    box.addEventListener("mouseenter", () => { held = true; stop(); });
    box.addEventListener("mouseleave", () => { held = false; arm(); });
    box.addEventListener("focusin", () => { held = true; stop(); });
    new IntersectionObserver(([en]) => { inView = en.isIntersecting; if (inView) arm(); else stop(); }, { threshold: 0.35 }).observe(box);
  }

  J.page(render, intro);

  /* Finder submit: send the audience to the programmes page. */
  document.addEventListener("submit", (e) => {
    const f = e.target.closest("[data-cover-finder]"); if (!f) return;
    e.preventDefault();
    const url = `programmes.html?for=${encodeURIComponent($("[data-aud]").value)}#track`;
    const a = document.createElement("a"); a.href = url; document.body.appendChild(a); a.click(); a.remove();
  });
})();
