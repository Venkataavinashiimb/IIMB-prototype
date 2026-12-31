/* Home — cover film, the institution in brief, rankings, programmes carousel, ideas, people, engagement, events, news */
(() => {
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  if (!location.hash) scrollTo(0, 0);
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

    /* programmes: 5-card overview with direct Read more links + click to open category cards + browser Back support */
    const pgOverview = $("#pg-overview");
    const pgDetail = $("#pg-detail");
    const pgList = $("#pgs");
    const pgCards = $$("#pgs .pg");
    const pgFilters = $$("[data-pg-filter]");
    const pgOpeners = $$("[data-pg-open]");
    const pgLive = $("#pgl");
    const pgSection = $("#pr");
    const scrollPgTop = () => {
      if (!pgSection) return;
      const hdr = $(".hdr-wh, .site-header");
      const offset = (hdr ? hdr.getBoundingClientRect().height : 72) + 12;
      const dest = Math.max(0, pgSection.getBoundingClientRect().top + scrollY - offset);
      if (J.lenis) J.lenis.scrollTo(dest, { duration: J.rm ? 0 : 0.45, force: true });
      else scrollTo({ top: dest, behavior: J.rm ? "auto" : "smooth" });
    };
    const showPgOverview = (push = false) => {
      if (pgDetail) pgDetail.hidden = true;
      if (pgOverview) pgOverview.hidden = false;
      pgFilters.forEach((b) => b.setAttribute("aria-pressed", "false"));
      pgCards.forEach((li) => li.classList.remove("is-open"));
      if (pgLive) pgLive.textContent = "Showing all programme categories";
      scrollPgTop();
      if (push && history.state && history.state.pgCat) history.back();
    };
    const applyPgFilter = (cat, label, push = true) => {
      if (pgOverview) pgOverview.hidden = true;
      if (pgDetail) pgDetail.hidden = false;
      pgFilters.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.pgFilter === cat)));
      let count = 0;
      pgCards.forEach((li) => {
        li.classList.remove("is-open");
        const show = li.dataset.cat === cat;
        li.hidden = !show;
        if (show) count++;
      });
      if (pgList) {
        pgList.classList.add("few");
        pgList.style.setProperty("--n", String(Math.min(Math.max(count, 1), 3)));
      }
      if (pgLive && label) pgLive.textContent = `Showing ${count} ${label} programmes`;
      if (push) {
        const nextHash = `#pr-${cat}`;
        if (!history.state || history.state.pgCat !== cat) {
          history.pushState({ pgCat: cat }, "", nextHash);
        }
        scrollPgTop();
      }
    };
    pgOpeners.forEach((card) => {
      const cat = card.dataset.pgOpen;
      const title = $(".pg-ov-title", card);
      card.addEventListener("click", (e) => {
        if (e.target.closest(".pg-ov-read")) return;
        applyPgFilter(cat, title ? title.textContent.trim() : cat, true);
      });
      card.addEventListener("keydown", (e) => {
        if ((e.key === "Enter" || e.key === " ") && !e.target.closest(".pg-ov-read")) {
          e.preventDefault();
          applyPgFilter(cat, title ? title.textContent.trim() : cat, true);
        }
      });
    });
    /* custom "I am [ Select v ]" dropdown beside Explore our Programmes heading */
    const prIam = $("[data-pr-iam]");
    const prDdBtn = prIam && $(".pr-dd-btn", prIam);
    const prDdVal = prIam && $("[data-pr-dd-val]", prIam);
    const prDdMenu = prIam && $(".pr-dd-menu", prIam);
    const prDdOpts = prDdMenu ? $$("[role='option']", prDdMenu) : [];
    const closePrDd = () => {
      if (!prDdBtn || !prDdMenu) return;
      prDdBtn.setAttribute("aria-expanded", "false");
      prDdMenu.hidden = true;
    };
    const setPrDdSelected = (aud) => {
      prDdOpts.forEach((o) => {
        const on = o.dataset.audOpt === aud;
        o.setAttribute("aria-selected", String(on));
        o.tabIndex = on ? 0 : -1;
        if (on && prDdVal) prDdVal.textContent = aud === "all" ? "Select" : o.textContent.trim();
      });
    };
    const applyPgAud = (aud, label, push = true) => {
      if (aud === "all") {
        setPrDdSelected("all");
        showPgOverview(false);
        if (push && (!history.state || history.state.pgAud)) {
          history.pushState({ pgOverview: true }, "", "#pr");
        }
        return;
      }
      setPrDdSelected(aud);
      if (pgOverview) pgOverview.hidden = true;
      if (pgDetail) pgDetail.hidden = false;
      pgFilters.forEach((b) => b.setAttribute("aria-pressed", "false"));
      let count = 0;
      pgCards.forEach((li) => {
        li.classList.remove("is-open");
        const auds = (li.dataset.aud || "").split(/\s+/);
        const show = auds.includes(aud);
        li.hidden = !show;
        if (show) count++;
      });
      if (pgList) {
        pgList.classList.add("few");
        pgList.style.setProperty("--n", String(Math.min(Math.max(count, 1), 3)));
      }
      if (pgLive) pgLive.textContent = `Showing ${count} programmes for ${label || aud}`;
      if (push) {
        const nextHash = `#pr-for-${aud}`;
        if (!history.state || history.state.pgAud !== aud) {
          history.pushState({ pgAud: aud }, "", nextHash);
        }
        scrollPgTop();
      }
    };
    if (prDdBtn && prDdMenu) {
      prDdBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const open = prDdBtn.getAttribute("aria-expanded") !== "true";
        prDdBtn.setAttribute("aria-expanded", String(open));
        prDdMenu.hidden = !open;
        if (open) {
          const cur = prDdOpts.find((o) => o.getAttribute("aria-selected") === "true") || prDdOpts[0];
          cur && cur.focus();
        }
      });
      prDdOpts.forEach((opt) => {
        opt.addEventListener("click", () => {
          applyPgAud(opt.dataset.audOpt, opt.textContent.trim(), true);
          closePrDd();
          prDdBtn.focus();
        });
        opt.addEventListener("keydown", (e) => {
          const idx = prDdOpts.indexOf(opt);
          if (e.key === "ArrowDown") { e.preventDefault(); prDdOpts[(idx + 1) % prDdOpts.length].focus(); }
          else if (e.key === "ArrowUp") { e.preventDefault(); prDdOpts[(idx - 1 + prDdOpts.length) % prDdOpts.length].focus(); }
          else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); opt.click(); }
          else if (e.key === "Escape") { closePrDd(); prDdBtn.focus(); }
        });
      });
      document.addEventListener("click", (e) => { if (!prIam.contains(e.target)) closePrDd(); });
      document.addEventListener("keydown", (e) => { if (e.key === "Escape") closePrDd(); });
    }
    pgFilters.forEach((btn) => btn.addEventListener("click", () => {
      if (btn.getAttribute("aria-pressed") === "true") {
        setPrDdSelected("all");
        showPgOverview(true);
      } else {
        setPrDdSelected("all");
        applyPgFilter(btn.dataset.pgFilter, btn.textContent.trim(), false);
      }
    }));
    const pgViewAll = $("[data-pg-viewall]");
    if (pgViewAll) {
      pgViewAll.addEventListener("click", () => {
        setPrDdSelected("all");
        const hadState = history.state && (history.state.pgCat || history.state.pgAud);
        showPgOverview(false);
        if (hadState) history.pushState({ pgOverview: true }, "", "#pr");
      });
    }
    addEventListener("popstate", (e) => {
      if (e.state && e.state.pgCat) { setPrDdSelected("all"); applyPgFilter(e.state.pgCat, "", false); }
      else if (e.state && e.state.pgAud) applyPgAud(e.state.pgAud, "", false);
      else { setPrDdSelected("all"); showPgOverview(false); }
    });
    pgCards.forEach((li) => {
      const a = $("a", li);
      if (!a) return;
      a.addEventListener("click", (e) => {
        const hitKnow = !!e.target.closest(".pg-know");
        if (matchMedia("(hover: none)").matches && !li.classList.contains("is-open") && !hitKnow) {
          e.preventDefault();
          pgCards.forEach((x) => x.classList.remove("is-open"));
          li.classList.add("is-open");
        }
      });
    });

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
        <a class="in2-go" href="${x.u}" aria-label="Read on iimb.ac.in: ${esc(x.t)}"><span>Read more</span><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></a>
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

    /* student achievements: interactive spotlight + honours ledger */
    achSetup();

    /* campus facilities: full-bleed cinema parallax filmstrip */
    cfSetup();

    /* events: smooth horizontal review-style infinite marquee (pauses on hover/focus) */
    const pad2 = (n) => String(n).padStart(2, "0");
    const now = new Date();
    const todayIso = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;

    const upcoming = I.events.filter((e) => (e.end || e.start) >= todayIso).sort((a, b) => a.start.localeCompare(b.start));
    const recent = I.events.filter((e) => (e.end || e.start) < todayIso).sort((a, b) => b.start.localeCompare(a.start));
    const ups = [...upcoming, ...recent].slice(0, 10);
    const calEl = $("[data-cal]");
    const DAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    if (calEl) {
      if (ups.length) {
        const makeCards = (dup) => ups.map((e, i) => {
          const [yy, m, dd] = e.start.split("-");
          const dow = DAYS_SHORT[new Date(Date.UTC(+yy, +m - 1, +dd)).getUTCDay()];
          return `<article class="cal-item ev-card kind-${J.slug(e.kind)}" data-ev-i="${i}"><a class="ev-card-link" href="${u.story(e.id)}"${dup ? ' tabindex="-1"' : ""}>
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
            <span class="ev-row-go" aria-hidden="true"><span>Read more</span><svg class="ico" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></span>
          </a></article>`;
        }).join("");
        calEl.innerHTML = `<div class="ev-group">${makeCards(false)}</div><div class="ev-group" aria-hidden="true">${makeCards(true)}</div>`;
        evAutoScroll($("[data-ev-viewport]"), calEl);
      } else {
        calEl.innerHTML = `<div class="ev-group"><article class="cal-item ev-card"><div class="ev-card-link"><h3 class="ev-row-title">No upcoming events scheduled.</h3></div></article></div>`;
      }
    }

    function evAutoScroll(viewport, track) {
      if (!viewport || !track) return;
      const firstGroup = $(".ev-group", track);
      const thumb = $("[data-ev-thumb]", viewport);
      const bar = $(".ev-scrollbar", viewport);
      if (!firstGroup) return;

      if (J.rm) {
        viewport.style.overflowY = "auto";
        if (bar) bar.style.display = "none";
        return;
      }

      let hovered = false;
      let focused = false;
      let touching = false;
      let interacting = false;
      let manualMode = false;
      let inView = false;
      let resumeTimer = 0;
      let y = 0;
      let targetY = 0;
      let lastT = performance.now();
      let raf = 0;

      const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
      const wrap = (v, m) => ((v % m) + m) % m;
      const getMaxS = (halfH) => Math.max(0, halfH - viewport.clientHeight);

      const enterManual = (halfH) => {
        if (manualMode) return;
        manualMode = true;
        const maxS = getMaxS(halfH);
        const cur = wrap(y, halfH);
        y = Math.min(cur, maxS);
        targetY = y;
      };

      const pauseBriefly = () => {
        interacting = true;
        clearTimeout(resumeTimer);
        resumeTimer = setTimeout(() => {
          interacting = false;
          if (!hovered && !focused && !touching) manualMode = false;
          lastT = performance.now();
          kick();
        }, 1800);
      };

      const render = (halfH) => {
        const maxS = getMaxS(halfH);
        const wy = manualMode ? clamp(y, 0, maxS) : wrap(y, halfH);
        track.style.transform = `translate3d(0, ${(-wy).toFixed(2)}px, 0)`;
        if (thumb && bar) {
          const trackH = bar.clientHeight || viewport.clientHeight;
          const thumbH = thumb.offsetHeight || trackH * 0.36;
          const prog = manualMode ? (maxS > 0 ? wy / maxS : 0) : (wy / halfH);
          thumb.style.transform = `translate3d(0, ${(prog * Math.max(0, trackH - thumbH)).toFixed(2)}px, 0)`;
        }
      };

      const tick = (now) => {
        const dt = Math.min(48, Math.max(0, now - lastT));
        lastT = now;
        const halfH = firstGroup.offsetHeight || 0;
        if (halfH <= 40) { raf = 0; return; }

        const autoOn = inView && !document.hidden && !hovered && !focused && !touching && !interacting;
        if (autoOn) {
          manualMode = false;
          targetY += (dt / 1000) * 28; // calm continuous 28px/sec glide (loops seamlessly)
        }

        // Lenis-style sub-pixel GPU lerp smoothing (zero integer scrollTop snapping)
        const diff = targetY - y;
        if (autoOn || touching || Math.abs(diff) > 0.08) {
          y += diff * (touching ? 0.35 : 0.095);
          if (!manualMode && Math.abs(targetY) > halfH * 8) {
            const shift = Math.trunc(y / halfH) * halfH;
            y -= shift;
            targetY -= shift;
          }
          render(halfH);
          raf = requestAnimationFrame(tick);
        } else {
          y = targetY;
          render(halfH);
          raf = 0;
        }
      };

      const kick = () => {
        if (!raf) {
          lastT = performance.now();
          raf = requestAnimationFrame(tick);
        }
      };

      viewport.addEventListener("mouseenter", () => { hovered = true; });
      viewport.addEventListener("mouseleave", () => {
        hovered = false;
        if (!interacting && !focused && !touching) manualMode = false;
        kick();
      });
      viewport.addEventListener("focusin", () => { focused = true; });
      viewport.addEventListener("focusout", (e) => {
        if (!viewport.contains(e.relatedTarget)) {
          focused = false;
          if (!interacting && !hovered && !touching) manualMode = false;
          kick();
        }
      });

      viewport.addEventListener("wheel", (e) => {
        const halfH = firstGroup.offsetHeight || 0;
        if (halfH <= 40) return;
        const maxS = getMaxS(halfH);
        enterManual(halfH);

        // At top scrolling up, or at bottom scrolling down: let Lenis scroll the main page smoothly!
        const atTop = targetY <= 1 && y <= 4;
        const atBottom = targetY >= maxS - 1 && y >= maxS - 4;
        if ((e.deltaY > 0 && atBottom) || (e.deltaY < 0 && atTop)) {
          pauseBriefly();
          return;
        }

        e.preventDefault();
        e.stopPropagation();
        targetY = clamp(targetY + e.deltaY * 0.9, 0, maxS);
        pauseBriefly();
        kick();
      }, { passive: false });

      let touchY = 0;
      let touchLastT = 0;
      let touchVel = 0;
      viewport.addEventListener("touchstart", (e) => {
        if (!e.touches.length) return;
        const halfH = firstGroup.offsetHeight || 0;
        if (halfH > 40) enterManual(halfH);
        touching = true;
        touchY = e.touches[0].clientY;
        touchLastT = performance.now();
        touchVel = 0;
        pauseBriefly();
        kick();
      }, { passive: true });
      viewport.addEventListener("touchmove", (e) => {
        if (!touching || !e.touches.length) return;
        const halfH = firstGroup.offsetHeight || 0;
        const maxS = getMaxS(halfH);
        const ny = e.touches[0].clientY;
        const now = performance.now();
        const dy = touchY - ny;
        touchVel = dy / Math.max(8, now - touchLastT);
        touchY = ny;
        touchLastT = now;
        targetY = clamp(targetY + dy, 0, maxS);
        pauseBriefly();
        kick();
      }, { passive: true });
      viewport.addEventListener("touchend", () => {
        if (!touching) return;
        touching = false;
        const maxS = getMaxS(firstGroup.offsetHeight || 0);
        targetY = clamp(targetY + touchVel * 220, 0, maxS);
        pauseBriefly();
        kick();
      }, { passive: true });

      document.addEventListener("visibilitychange", kick);

      if ("IntersectionObserver" in window) {
        new IntersectionObserver((entries) => {
          inView = entries.some((en) => en.isIntersecting);
          if (inView) kick();
        }, { threshold: 0.1 }).observe(viewport);
      } else {
        inView = true;
        kick();
      }
    }

    /* news: 3-column row */
    const pool = I.news.filter((n) => n.image && NEWS_CATS.includes(n.category) && n.id !== I.cover.essay).slice(0, 4);
    const newsEl = $("[data-newsroom]");
    if (pool.length && newsEl) {
      const trio = pool.slice(1, 4);
      newsEl.innerHTML = `
        <div class="nr-main-col">
          ${trio.length ? `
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
        </div>`;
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
    /* campus facilities: reveal the cinema filmstrip */
    g.fromTo(".cf-viewport", { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: J.ease, clearProps: "transform,opacity,visibility", scrollTrigger: { trigger: ".facilities", start: "top 84%", once: true } });
    g.fromTo(".rk-row", { "--rw": 0, autoAlpha: 0, x: 24 }, { "--rw": 1, autoAlpha: 1, x: 0, duration: 0.8, ease: J.ease, stagger: 0.07, scrollTrigger: { trigger: ".rk-list", start: "top 94%", once: true } });
    g.fromTo(".adv-i", { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: J.ease, stagger: 0.08, scrollTrigger: { trigger: ".adv-list", start: "top 95%", once: true } });

    J.carousel($(".prog-sec"));
    J.inkReveal($("[data-brief]"));


    /* events: reveal marquee cleanly on scroll */
    g.fromTo(".ev-viewport", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.85, ease: J.ease, clearProps: "transform,opacity,visibility", scrollTrigger: { trigger: ".calendar", start: "top 88%", once: true } });
  }

  /* Student achievements: interactive spotlight + honours ledger */
  function achSetup() {
    const stage = $("[data-ach-stage]");
    if (!stage) return;
    const rows = $$("[data-ach-row]", stage);
    const imgs = $$("[data-ach-img]", stage);
    const spotLink = $("[data-ach-spot-link]", stage);
    const spotBody = $("[data-ach-spot-body]", stage);
    const spotDate = $("[data-ach-spot-date]", stage);
    const spotDesc = $("[data-ach-spot-desc]", stage);
    if (!rows.length) return;

    let active = 0;

    const select = (idx) => {
      if (idx === active || !rows[idx]) return;
      active = idx;
      const row = rows[idx];
      const link = $(".ach-row-a", row);

      rows.forEach((r, i) => r.classList.toggle("is-active", i === idx));
      imgs.forEach((im, i) => im.classList.toggle("is-active", i === idx));

      if (spotLink && link) spotLink.href = link.href;
      if (spotDate) spotDate.textContent = row.dataset.date || "";
      if (spotDesc) spotDesc.textContent = row.dataset.desc || "";
      if (spotBody && !J.rm) {
        spotBody.classList.remove("is-swapping");
        void spotBody.offsetWidth;
        spotBody.classList.add("is-swapping");
      }
    };

    rows.forEach((row, i) => {
      const link = $(".ach-row-a", row);
      row.addEventListener("mouseenter", () => {
        if (!matchMedia("(hover: none)").matches) select(i);
      });
      if (link) link.addEventListener("focus", () => select(i));
    });
  }

  /* Campus facilities: infinite circular parallax filmstrip with drag momentum & auto-rotation */
  function cfSetup() {
    const stage = $("[data-cf-stage]");
    if (!stage) return;
    const viewport = $("[data-cf-viewport]", stage);
    const track = $("[data-cf-track]", stage);
    const slides = $$("[data-cf-slide]", stage);
    const dots = $$("[data-cf-dot]", stage);
    const prevBtn = $("[data-cf-prev]", stage);
    const nextBtn = $("[data-cf-next]", stage);
    const n = slides.length;
    if (!n || !viewport || !track) return;

    let pos = 0;        // continuous animated slide index
    let targetPos = 0;  // destination slide index
    let cur = 0;
    let slideW = 640;
    let gap = 24;
    let hovered = false;
    let focused = false;
    let dragging = false;
    let inView = false;
    let raf = 0;
    let clipTimer = 0;
    let fallbackTimer = 0;
    let clipSeq = 0;
    const CLIP_SEC = 4;

    const clearClipTimers = () => {
      clearTimeout(clipTimer);
      clearTimeout(fallbackTimer);
      clipTimer = 0;
      fallbackTimer = 0;
    };

    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const mod = (a, m) => ((a % m) + m) % m;
    const wrapDist = (i, p) => {
      let d = mod(i - p, n);
      if (d > n / 2) d -= n;
      return d;
    };

    const measure = () => {
      slideW = slides[0].offsetWidth || 640;
      const slideH = slides[0].offsetHeight || Math.round(slideW * 9 / 16);
      track.style.height = `${slideH}px`;
      const vw = viewport.clientWidth || innerWidth;
      gap = parseFloat(getComputedStyle(track).columnGap) || clamp(vw * 0.02, 14, 28);
      render();
    };

    const render = () => {
      const step = slideW * 0.96 + gap;

      slides.forEach((s, i) => {
        const dist = wrapDist(i, pos);
        const abs = Math.abs(dist);
        const tx = dist * step;
        const sc = clamp(1 - abs * 0.08, 0.84, 1);
        const op = abs <= 1.2
          ? clamp(1 - abs * 0.46, 0.44, 1)
          : clamp(0.448 * (1 - (abs - 1.2) / 1.3), 0, 0.45);
        s.style.transform = `translate3d(${tx.toFixed(2)}px, 0, 0) scale(${sc.toFixed(3)})`;
        s.style.opacity = op.toFixed(3);
        s.style.zIndex = String(10 - Math.min(9, Math.round(abs * 2)));
        s.style.pointerEvents = abs < 1.6 ? "auto" : "none";
        s.style.setProperty("--px", clamp(dist * -5.2, -7.5, 7.5).toFixed(2));
      });
    };

    const tick = () => {
      const diff = targetPos - pos;
      if (dragging || Math.abs(diff) > 0.002) {
        if (!dragging) pos += diff * (J.rm ? 1 : 0.12);
        render();
        raf = requestAnimationFrame(tick);
      } else {
        pos = targetPos;
        render();
        raf = 0;
      }
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };

    const canPlayVideo = (s) => !J.rm && inView && !document.hidden && !dragging && s.classList.contains("is-active");
    const canAutoAdvance = () => !J.rm && inView && !document.hidden && !hovered && !focused && !dragging;

    const finishClip = (s, v, tok) => {
      if (!s || s !== slides[cur] || s.dataset.clipToken !== tok) return;
      clearClipTimers();
      s.dataset.clipDone = "1";
      if (canAutoAdvance()) {
        if (v) v.pause();
        goBy(1);
      }
    };

    const armClipEnd = (s, v, startAt, tok) => {
      if (!s || s !== slides[cur] || s.dataset.clipToken !== tok) return;
      clearClipTimers();
      const rem = (startAt + CLIP_SEC - v.currentTime) * 1000;
      if (rem <= 30 || v.ended) {
        finishClip(s, v, tok);
        return;
      }
      clipTimer = setTimeout(() => {
        if (!s || s !== slides[cur] || s.dataset.clipToken !== tok) return;
        if (v.ended || v.currentTime + 0.06 >= startAt + CLIP_SEC) {
          finishClip(s, v, tok);
        } else if (!v.paused && !v.seeking) {
          armClipEnd(s, v, startAt, tok);
        }
      }, Math.ceil(rem));
    };

    const armFallback = (s, tok, ms) => {
      clearTimeout(fallbackTimer);
      fallbackTimer = setTimeout(() => {
        if (!s || s !== slides[cur] || s.dataset.clipToken !== tok) return;
        if (canAutoAdvance()) goBy(1);
      }, ms);
    };

    const stopSlideVideo = (s) => {
      if (!s) return;
      s.dataset.clipToken = "";
      s.dataset.clipDone = "";
      const frame = $(".cf-frame", s);
      const v = frame && $(".cf-vid", frame);
      if (frame) frame.classList.remove("is-playing");
      if (v) v.pause();
    };

    const startSlideVideo = (s) => {
      if (!s || !canPlayVideo(s)) return;
      const src = s.dataset.video;
      const frame = $(".cf-frame", s);
      if (!src || !frame) return;
      const startAt = parseFloat(s.dataset.videoStart) || 0;
      const tok = String(++clipSeq);
      s.dataset.clipToken = tok;
      s.dataset.clipDone = "";

      let v = $(".cf-vid", frame);
      if (!v) {
        v = document.createElement("video");
        v.className = "cf-vid";
        v.muted = true;
        v.loop = true;
        v.playsInline = true;
        v.preload = "auto";
        v.setAttribute("aria-hidden", "true");
        v.setAttribute("muted", "");
        v.setAttribute("playsinline", "");
        v.setAttribute("autoplay", "");
        if (startAt > 0) {
          v.addEventListener("loadedmetadata", () => {
            if (v.duration > startAt) {
              v.addEventListener("seeked", () => {
                v.dataset.ready = "1";
                if (canPlayVideo(s) && s.dataset.clipDone !== "1") v.play().catch(() => { });
              }, { once: true });
              try { v.currentTime = startAt; } catch (_) { v.dataset.ready = "1"; }
            } else {
              v.dataset.ready = "1";
              if (canPlayVideo(s) && s.dataset.clipDone !== "1") v.play().catch(() => { });
            }
          }, { once: true });
        } else {
          v.dataset.ready = "1";
        }
        v.addEventListener("playing", () => {
          const activeTok = s.dataset.clipToken;
          const keepPlaying = v.dataset.ready === "1" && canPlayVideo(s) && activeTok && (s.dataset.clipDone !== "1" || hovered || focused);
          if (keepPlaying) {
            frame.classList.add("is-playing");
            if (s.dataset.clipDone !== "1") armClipEnd(s, v, startAt, activeTok);
          } else {
            v.pause();
            if (s.dataset.clipDone !== "1") frame.classList.remove("is-playing");
          }
        });
        v.addEventListener("timeupdate", () => {
          const activeTok = s.dataset.clipToken;
          if (!activeTok || s.dataset.clipDone === "1" || v.dataset.ready !== "1") return;
          if (v.currentTime >= startAt + CLIP_SEC) finishClip(s, v, activeTok);
        });
        v.addEventListener("ended", () => {
          const activeTok = s.dataset.clipToken;
          if (activeTok && s.dataset.clipDone !== "1") finishClip(s, v, activeTok);
        });
        v.addEventListener("error", () => {
          const activeTok = s.dataset.clipToken;
          if (activeTok) armFallback(s, activeTok, CLIP_SEC * 1000);
        });
        v.src = src;
        const scrim = $(".cf-scrim", frame);
        if (scrim) frame.insertBefore(v, scrim);
        else frame.appendChild(v);
        armFallback(s, tok, 8000);
        return;
      }

      if (v.dataset.ready === "1") {
        armFallback(s, tok, 4600);
        if (Math.abs(v.currentTime - startAt) > 0.12) {
          const onSeeked = () => {
            if (canPlayVideo(s) && s.dataset.clipToken === tok) {
              const p = v.play();
              if (p && p.catch) p.catch(() => { });
            }
          };
          v.addEventListener("seeked", onSeeked, { once: true });
          try { v.currentTime = startAt; } catch (_) { onSeeked(); }
        } else {
          const p = v.play();
          if (p && p.catch) p.catch(() => { });
        }
      } else {
        armFallback(s, tok, 8000);
      }
    };

    const syncVideos = () => {
      clearClipTimers();
      slides.forEach((s, i) => {
        if (i === cur && canPlayVideo(s)) startSlideVideo(s);
        else stopSlideVideo(s);
      });
    };

    const updateUI = (idx) => {
      cur = mod(idx, n);
      slides.forEach((s, i) => {
        const on = i === cur;
        s.classList.toggle("is-active", on);
        $$("a", s).forEach((a) => { a.tabIndex = on ? 0 : -1; });
      });
      syncVideos();
      dots.forEach((d, i) => {
        const on = i === cur;
        d.classList.toggle("is-active", on);
        if (on) d.setAttribute("aria-current", "true");
        else d.removeAttribute("aria-current");
      });
    };

    const resumeAfterHold = () => {
      if (!canAutoAdvance()) return;
      const s = slides[cur];
      if (!s) return;
      if (s.dataset.clipDone === "1") {
        goBy(1);
        return;
      }
      const v = $(".cf-vid", s);
      const startAt = parseFloat(s.dataset.videoStart) || 0;
      const tok = s.dataset.clipToken;
      if (v && v.dataset.ready === "1" && tok && v.currentTime >= startAt + CLIP_SEC) {
        finishClip(s, v, tok);
      }
    };

    const goBy = (delta) => {
      targetPos = Math.round(targetPos) + delta;
      updateUI(targetPos);
      kick();
    };

    const go = (idx) => {
      const base = Math.round(targetPos);
      targetPos = base + wrapDist(mod(idx, n), base);
      updateUI(targetPos);
      kick();
    };

    stage.addEventListener("mouseenter", () => { hovered = true; });
    stage.addEventListener("mouseleave", () => { hovered = false; resumeAfterHold(); });
    stage.addEventListener("focusin", () => { focused = true; });
    stage.addEventListener("focusout", (e) => {
      if (!stage.contains(e.relatedTarget)) { focused = false; resumeAfterHold(); }
    });

    viewport.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); goBy(1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); goBy(-1); }
      else if (e.key === "Home") { e.preventDefault(); go(0); }
      else if (e.key === "End") { e.preventDefault(); go(n - 1); }
    });

    dots.forEach((d, i) => d.addEventListener("click", () => go(i)));

    if (prevBtn) prevBtn.addEventListener("click", () => goBy(-1));
    if (nextBtn) nextBtn.addEventListener("click", () => goBy(1));

    /* Pointer drag with infinite circular rotation & velocity flick + click side slide */
    let sx = 0, startPos = 0, lastX = 0, lastT = 0, vel = 0, moved = 0;

    viewport.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || e.target.closest("a, button")) return;
      dragging = true;
      sx = e.clientX; lastX = e.clientX; lastT = performance.now();
      startPos = pos; vel = 0; moved = 0;
      clearClipTimers();
      stopSlideVideo(slides[cur]);
      viewport.classList.add("is-dragging");
      viewport.setPointerCapture(e.pointerId);
      kick();
    });

    viewport.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const now = performance.now();
      const dx = e.clientX - sx;
      moved = Math.max(moved, Math.abs(dx));
      const dt = Math.max(1, now - lastT);
      vel = (e.clientX - lastX) / dt;
      lastX = e.clientX; lastT = now;
      pos = startPos - dx / Math.max(120, slideW * 0.96 + gap);
    });

    const endDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      viewport.classList.remove("is-dragging");
      try { viewport.releasePointerCapture(e.pointerId); } catch (_) { }
      if (moved < 8) {
        const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-cf-slide]");
        const hitIdx = hit ? +hit.dataset.cfSlide : -1;
        if (hitIdx >= 0 && hitIdx !== cur) go(hitIdx);
        else if (hitIdx === cur && slides[cur]?.dataset.href) location.href = slides[cur].dataset.href;
        else goBy(1);
      } else {
        const dest = Math.round(pos - vel * 0.48);
        targetPos = dest;
        updateUI(dest);
        kick();
      }
    };
    viewport.addEventListener("pointerup", endDrag);
    viewport.addEventListener("pointercancel", endDrag);

    viewport.addEventListener("wheel", (e) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 20) {
        e.preventDefault();
        goBy(e.deltaX > 0 ? 1 : -1);
      }
    }, { passive: false });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        inView = entries.some((en) => en.isIntersecting);
        syncVideos();
      }, { threshold: 0.15 }).observe(stage);
    } else {
      inView = true;
    }

    document.addEventListener("visibilitychange", syncVideos);

    addEventListener("resize", measure);
    measure();
    updateUI(0);
  }

  J.page(render, intro);

  /* Finder submit: handled in-page by prFinder above (no redirect). */
  document.addEventListener("submit", (e) => {
    const f = e.target.closest("[data-cover-finder]"); if (!f) return;
    e.preventDefault();
  });
})();
