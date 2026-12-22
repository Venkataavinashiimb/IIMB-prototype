/* Home — cover film, the institution in brief, rankings, programmes carousel, ideas, people, engagement, events, news */
(() => {
  const { I, $, $$, esc, icon, u } = J;
  const NEWS_CATS = ["Rankings", "Research", "Programmes", "Partnerships", "Centres", "Institution"]; // institutional news only

  function render() {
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

    /* closing words: photo-clipped letters + 3D scroll reveal (Design 2) */
    const cls = $("#cl"), clh = cls && $("h2", cls);
    if (cls && clh) {
      const t = clh.textContent.trim();
      clh.innerHTML = `<span class="vh">${esc(t)}</span><span aria-hidden="true">${t.split(" ").map((w) => `<b>${[...w].map((c) => `<i>${esc(c)}</i>`).join("")}</b>`).join(" ")}</span>`;
      const cli = $$("i", clh);
      const paint = () => {
        const W = clh.offsetWidth, H = Math.max(clh.offsetHeight, W * 0.562);
        cli.forEach((x) => {
          let l = 0, top = 0, e = x;
          while (e && e !== clh) {
            l += e.offsetLeft; top += e.offsetTop; e = e.offsetParent;
            if (e && !clh.contains(e)) { l -= clh.offsetLeft; top -= clh.offsetTop; break; }
          }
          x.style.backgroundSize = `auto,${W}px ${H}px`;
          x.style.backgroundPosition = `0 0,${-l}px ${-top - H * 0.12}px`;
        });
        clh.classList.add("ph");
      };
      (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(paint);
      addEventListener("resize", paint);
      if (!J.rm) {
        const clClamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
        const clSmooth = (x) => x * x * (3 - 2 * x);
        const tickCl = () => {
          const r = clh.getBoundingClientRect();
          if (r.bottom > -60 && r.top < innerHeight + 60) {
            const q = clClamp((innerHeight - r.top) / (innerHeight * 0.62));
            cli.forEach((x, i) => {
              const k = 1 - clSmooth(clClamp(q * 2 - i / cli.length));
              x.style.opacity = 1 - k;
              x.style.transform = k ? `translateY(${k * 70}%) translateZ(${k * 260}px) rotateY(${k * 90}deg) rotateX(${-k * 40}deg)` : "none";
            });
          }
          requestAnimationFrame(tickCl);
        };
        requestAnimationFrame(tickCl);
      }
    }

    /* insights from our faculty: modern 3-column academic journal showcase */
    $("[data-insights]").innerHTML = (I.insights || []).map((x) => {
      const f = J.fac(x.fac); return `<article class="in2">
        <div class="in2-top">
          <a class="in2-img" href="${f ? u.person(f.id) : x.u}" tabindex="-1" aria-hidden="true">${f ? J.face(f.id) : ""}</a>
          <div class="in2-author">
            ${f ? `<p class="in2-by"><a class="ulink" href="${u.person(f.id)}">Prof. ${esc(f.name)}</a></p>` : ""}
            <p class="in2-meta"><span class="in2-tag">Journal article</span> · <span class="in2-j">${esc(x.journal)}</span></p>
          </div>
        </div>
        <h3 class="in2-t"><a href="${x.u}"><span>${esc(x.t)}</span></a></h3>
        <a class="in2-go" href="${x.u}" aria-label="Read on iimb.ac.in: ${esc(x.t)}"><span>Read on iimb.ac.in</span>${icon("arrow-up")}</a>
      </article>`;
    }).join("");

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

    /* campus facilities: picture-inside-picture zoom-scroll (Design 2) */
    zmSetup();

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

    /* news: Editorial Broadsheet Grid (Top split feature + 3-col row + Latest News right rail) */
    const pool = I.news.filter((n) => n.image && NEWS_CATS.includes(n.category) && n.id !== I.cover.essay).slice(0, 8);
    const newsEl = $("[data-newsroom]");
    if (pool.length && newsEl) {
      const lead = pool[0];
      const trio = pool.slice(1, 4);
      const sideLead = pool[4];
      const sideText = pool.slice(5, 8);
      newsEl.innerHTML = `
        <div class="nr-main-col">
          ${lead ? `
            <article class="nr-feature">
              <div class="nr-feature-text">
                <p class="nr-kicker">${esc(lead.category)}</p>
                <h3 class="nr-feature-title"><a href="${u.story(lead.id)}">${esc(lead.title)}</a></h3>
                ${lead.standfirst ? `<p class="nr-feature-dek">${esc(lead.standfirst)}</p>` : ""}
                <time class="nr-date">${J.date(lead.date)}</time>
              </div>
              <a class="nr-feature-media" href="${u.story(lead.id)}" aria-label="${esc(lead.title)}">${J.newsImg(lead)}</a>
            </article>` : ""}
          ${trio.length ? `
            <div class="nr-sub-head" aria-hidden="true"></div>
            <div class="nr-trio">
              ${trio.map((n) => `
                <article class="nr-mini">
                  <a class="nr-mini-link" href="${u.story(n.id)}">
                    <span class="nr-mini-media">${J.newsImg(n)}</span>
                    <span class="nr-kicker">${esc(n.category)}</span>
                    <span class="nr-mini-title">${esc(n.title)}</span>
                    <time class="nr-date">${J.date(n.date)}</time>
                  </a>
                </article>`).join("")}
            </div>` : ""}
        </div>
        <aside class="nr-side-col" aria-label="More news">
          <div class="nr-side-head" aria-hidden="true"></div>
          ${sideLead ? `
            <article class="nr-side-lead">
              <a class="nr-side-link" href="${u.story(sideLead.id)}">
                <span class="nr-side-media">${J.newsImg(sideLead)}</span>
                <span class="nr-kicker">${esc(sideLead.category)}</span>
                <span class="nr-side-title">${esc(sideLead.title)}</span>
                <time class="nr-date">${J.date(sideLead.date)}</time>
              </a>
            </article>` : ""}
          ${sideText.length ? `
            <ul class="nr-side-list">
              ${sideText.map((n) => `
                <li class="nr-side-item">
                  <a class="nr-side-link" href="${u.story(n.id)}">
                    <span class="nr-kicker">${esc(n.category)}</span>
                    <span class="nr-side-title">${esc(n.title)}</span>
                    <time class="nr-date">${J.date(n.date)}</time>
                  </a>
                </li>`).join("")}
            </ul>` : ""}
        </aside>`;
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
    const v = film && film.querySelector("video"); if (v) g.delayedCall(delay || 0, () => { try { v.currentTime = 0; } catch (e) { } });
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

  /* Campus facilities: picture-inside-picture zoom scroll (Design 2) */
  function zmSetup() {
    const zm = $("#fc");
    if (!zm) return;
    const zls = $$(".zl", zm), zts = $$(".zt>div", zm), zbs = $$(".zb button", zm);
    if (!zls.length) return;
    const calm = J.rm;
    const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const seg = (p, a, b) => cl((p - a) / (b - a));
    const smooth = (t) => t * t * (3 - 2 * t);
    const prog = (r) => cl(-r.top / Math.max(1, r.height - innerHeight));
    const hold = (p, n, a) => {
      const x = p * (n - 1), i = Math.min(n - 2, Math.floor(x));
      return calm ? Math.round(x) : i + smooth(seg(x - i, a, 1 - a));
    };
    const jump = (i) => {
      const r = zm.getBoundingClientRect();
      const dest = r.top + scrollY + (r.height - innerHeight) * i / Math.max(1, zls.length - 1);
      if (J.lenis) J.lenis.scrollTo(dest, { duration: 1.2, force: true });
      else scrollTo({ top: dest, behavior: calm ? "auto" : "smooth" });
    };

    zm.style.height = zls.length * 105 + "vh";
    zls.forEach((z, i) => {
      z.style.zIndex = String(i);
      z.addEventListener("click", () => jump(i));
    });
    zbs.forEach((b, i) => b.addEventListener("click", () => jump(i)));

    const renderZoom = (r) => {
      const n = zls.length, x = hold(prog(r), n, 0.2), cur = Math.round(x), K = 0.3;
      zls.forEach((z, i) => {
        const d = i - x;
        z.style.visibility = d <= -1 || d > 1.999 ? "hidden" : "visible";
        z.style.transform = `scale(${Math.pow(K, d).toFixed(4)})`;
      });
      zts.forEach((e, i) => {
        const d = x - i, o = calm ? +(i === cur) : 1 - cl(Math.abs(d) * 3 - 0.1);
        e.style.opacity = String(o);
        e.style.visibility = o ? "visible" : "hidden";
        e.style.transform = `translateY(${-d * 90}px)`;
      });
      if (zm.dataset.c !== String(cur)) {
        zm.dataset.c = String(cur);
        zbs.forEach((b, i) => b.setAttribute("aria-current", String(i === cur)));
        const b = zbs[cur];
        if (b && b.parentNode) b.parentNode.scrollTo({ left: b.offsetLeft - 20, behavior: calm ? "auto" : "smooth" });
      }
    };

    const tick = () => {
      const r = zm.getBoundingClientRect();
      if (r.bottom > -60 && r.top < innerHeight + 60) renderZoom(r);
      requestAnimationFrame(tick);
    };
    renderZoom(zm.getBoundingClientRect());
    requestAnimationFrame(tick);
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
