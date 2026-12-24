/* Campus & Student Life — "Life, beyond the classroom".
   29 Nov 2026 redesign, after the campus-life pages of Stanford and Harvard: a full-screen campus film with floating photo
   stickers, a two-way ticker, figures that reveal a photograph, "A day at IIMB" (a pinned sideways journey from morning to
   night, the sky turning and the IIMB sun crossing an arc), "Find your people" (seven parts of life with a fanned photo
   stage), the library film, a festival band with a drag rail, films, a pinned-up photo noticeboard, students in the news,
   support cards, the green campus and a closing call to visit.
   Every photograph opens full size. Content: IIMB.campus, IIMB.life (data/life.js); photos: IIMB.photos.
   Old links keep working: #clubs #sport #arts #fests #living #food #learn open that part of "Find your people". */
(() => {
  const { I, $, $$, esc, icon, u } = J;
  const C = I.campus, L = I.life;
  const STICKERS = ["ug-steps", "life-dhwani", "life-basketball"];
  const FACT_IMG = ["life-cohort", "ug-steps", "life-lamp", "life-dance"];
  const SUPPORT_IMG = ["life-cohort", "ug-steps", "gal-walk", "gal-green", "gal-courtyard"];
  const TILT = [-4, 3, -2, 5, -3, 2, -5, 4, -2, 3, -4, 2];
  const pics = []; /* every photograph that opens in the lightbox, in page order */
  const reg = (k) => { const i = pics.indexOf(k); return i > -1 ? i : pics.push(k) - 1; };
  const cap = (k) => esc(J.photo(k).caption || J.photo(k).alt || "");
  const zoom = (k, inner) => `<button class="cl-zoom" type="button" data-cl-open="${reg(k)}" aria-label="Open photograph: ${cap(k)}">${inner}<span class="cl-zoom-ic" aria-hidden="true">${icon("plus")}</span></button>`;
  const pic = (k, sizes, cls = "", want = 1600) => J.photo(k) ? `<span class="plate ${cls}">${zoom(k, J.img(k, { want, sizes }))}</span>` : "";
  const two = (n) => String(n).padStart(2, "0");
  let pick = () => {};

  function render() {
    $("[data-lf-dek]").textContent = "Over fifty student clubs, more than twenty annual events, sport, music and theatre, all on a hundred-acre campus of stone and green on Bannerghatta Road.";
    $("[data-lf-stickers]").innerHTML = STICKERS.filter(J.photo).map((k, i) => `<span class="lf-sticker s${i}"><span class="lf-sticker-in">${J.img(k, { want: 800, sizes: "220px", alt: "", lazy: false })}</span></span>`).join("");

    /* ticker: two rows, opposite directions; the text is doubled so the loop is seamless */
    const row = L.ticker.map((t) => `<span>${esc(t)}</span><i aria-hidden="true">✺</i>`).join("");
    $$("[data-lf-tick]").forEach((r) => (r.innerHTML = `<div class="lf-tick-in">${row}${row}</div>`));

    /* figures: each card hides a photograph that slides up on hover */
    $("[data-lf-facts]").innerHTML = L.facts.map((f, i) => `<li class="lf-stat" tabindex="0"><span class="lf-stat-img" aria-hidden="true">${J.photo(FACT_IMG[i]) ? J.img(FACT_IMG[i], { want: 800, sizes: "(min-width: 900px) 24vw, 46vw", alt: "" }) : ""}</span><span class="lf-stat-v num" data-count>${esc(f.v)}</span><span class="lf-stat-l">${esc(f.l)}</span></li>`).join("");
    $("[data-lf-facts-src]").innerHTML = `As stated on ${J.srcLink(C.factsSrc, "Student Life and Activities")}. The About page gives about 1,200 students in degree programmes.`;

    /* a day at IIMB */
    $("[data-lf-track]").innerHTML = L.day.map((s, i) => `<article class="lf-stop" data-t="${esc(s.t)}">
      <p class="lf-stop-t"><span class="num">${two(i + 1)}</span>${esc(s.t)}</p>
      ${pic(s.img, "(min-width: 1000px) 34vw, 82vw", "lf-stop-img")}
      <h3 class="h3 lf-stop-k">${esc(s.k)}</h3>
      <p class="lf-stop-d">${esc(s.d)}</p>
    </article>`).join("") + `<article class="lf-stop lf-stop-end"><p class="lf-stop-t">And tomorrow</p><h3 class="lf-end-h">Fifty-two clubs. One of them is waiting for you.</h3><a class="cm-pill" href="#find"><span>Find your people</span>${icon("arrow")}</a></article>`;
    $("[data-lf-day-src]").innerHTML = `An illustrative day, put together from official photographs. Text from ${J.srcLink("lifeIimb")}, ${J.srcLink("studentLife")} and the iimb.ac.in homepage.`;

    /* find your people: a list of seven, a stage that fans out three photographs */
    $("[data-lf-list]").innerHTML = L.chapters.map((c, i) => `<li id="${c.id}" class="lf-item"><button type="button" class="lf-item-b" data-lf-pick="${i}" aria-controls="lf-stage" aria-expanded="false"><span class="lf-item-n num">${two(i + 1)}</span><span class="lf-item-k">${esc(c.k)}</span><span class="lf-item-ic" aria-hidden="true">${icon("arrow")}</span></button><div class="lf-item-m" data-lf-mobile></div></li>`).join("");
    $("[data-lf-stage]").id = "lf-stage";
    const stageHtml = (c) => {
      const link = c.link || { t: "Student Life and Activities", u: I.sources.studentLife.u };
      return `<div class="lf-fan">${c.photos.map((k, j) => `<figure class="lf-fan-p f${j}">${pic(k, "(min-width: 1000px) 30vw, 80vw", "", 1600)}</figure>`).join("")}</div>
        <div class="lf-stage-t"><h3 class="h2">${esc(c.k)}</h3><p class="lf-stage-d">${esc(c.d)}</p><ul class="cm-mod-pts">${c.points.map((t) => `<li>${esc(t)}</li>`).join("")}</ul><a class="cm-pill sm" href="${link.u}"><span>${esc(link.t)}</span>${icon("arrow")}</a></div>`;
    };
    let cur = -1;
    pick = (i, focus) => {
      if (i === cur) return; cur = i;
      const c = L.chapters[i], stage = $("[data-lf-stage]");
      $$("[data-lf-pick]").forEach((b, j) => { b.setAttribute("aria-expanded", String(j === i)); b.parentElement.classList.toggle("on", j === i); });
      if (J.small()) {
        $$("[data-lf-mobile]").forEach((m, j) => (m.innerHTML = j === i ? stageHtml(L.chapters[j]) : ""));
        if (focus) setTimeout(() => J.scrollTo(`#${c.id}`, -90), 60);
      } else {
        stage.innerHTML = stageHtml(c);
        const g = J.gsap;
        if (g && !J.rm) {
          g.fromTo(J.$$(".lf-fan-p", stage), { autoAlpha: 0, y: 40, rotate: 0 }, { autoAlpha: 1, y: 0, rotate: (j) => [-5, 4, -1][j], duration: 0.8, stagger: 0.07, ease: J.ease });
          g.fromTo(J.$$(".lf-stage-t > *", stage), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.05, ease: J.ease });
        }
      }
    };
    $$("[data-lf-pick]").forEach((b) => {
      const i = +b.dataset.lfPick;
      b.addEventListener("click", () => pick(i, true));
      b.addEventListener("mouseenter", () => { if (!J.small()) pick(i); });
      b.addEventListener("focus", () => { if (!J.small()) pick(i); });
    });
    pick(0);
    $("[data-lf-find-src]").innerHTML = `Text from ${J.srcLink("lifeIimb")} and ${J.srcLink("studentLife")} on iimb.ac.in (read 25 November 2026). Photographs: IIM Bangalore.`;

    /* festivals */
    $("[data-lf-fest-list]").innerHTML = C.festivals.map((f) => `<li><span class="lf-fest-k">${esc(f.k)}</span><span class="lf-fest-d">${esc(f.d)}</span></li>`).join("");
    $("[data-lf-fest-rail]").innerHTML = ["unmaad", ...L.events].filter(J.photo).map((k) => `<figure class="lf-ev">${pic(k, "320px", "", 800)}<figcaption class="caption">${cap(k)}</figcaption></figure>`).join("");

    $("[data-cm-voices]").innerHTML = I.voices.map((v) => `<article class="vc">${J.filmTile(v.id, v.t)}<p class="vc-who"><span class="h4">${esc(v.who)}</span><br><span class="small mute">${esc(v.prog)} · ${esc(v.about)}</span></p></article>`).join("");

    /* noticeboard: tilted prints; they straighten when you point at them */
    $("[data-lf-board]").innerHTML = L.board.filter(J.photo).map((k, i) => `<li class="lf-print p${i}" style="--r:${TILT[i % TILT.length]}deg"><span class="lf-pin" aria-hidden="true"></span>${pic(k, "(min-width: 900px) 24vw, 46vw", "", 800)}<span class="lf-print-c">${cap(k)}</span></li>`).join("");

    const stories = I.news.filter((n) => n.category === "Students").slice(0, 4);
    $("[data-lf-stories]").innerHTML = stories.map((n) => `<a class="cm-card" href="${u.story(n.id)}">${n.image ? `<span class="plate cm-card-img">${J.newsImg(n)}</span>` : `<span class="plate cm-card-img date-plate"><span class="dp-d">${+n.date.slice(8)}</span><span class="dp-m">${J.months[+n.date.slice(5, 7) - 1]} ${n.date.slice(0, 4)}</span></span>`}<span class="cm-card-t"><span class="cm-tag">News · Students</span><span class="h4">${esc(n.title)}</span><span class="small mute">${J.date(n.date)}</span></span></a>`).join("");

    /* student support: colour-block cards (the palette of "We are IIMB") with a tilted print that straightens on hover */
    const SUP_TILT = [-4, 3, -2.5, 4, -3];
    $("[data-cl-support]").innerHTML = L.support.map((s, i) => `<li class="cs-c" style="--r:${SUP_TILT[i % SUP_TILT.length]}deg"><a class="cs-a" href="${s.u}">
        <span class="cs-print" aria-hidden="true"><span class="lf-pin"></span><span class="cs-img">${J.photo(SUPPORT_IMG[i]) ? J.img(SUPPORT_IMG[i], { want: 800, sizes: "(min-width: 1100px) 18vw, (min-width: 640px) 44vw, 40vw", alt: "" }) : ""}</span></span>
        <span class="cs-t"><span class="cs-n">${esc(s.k)}</span><span class="cs-d">${esc(s.d)}</span></span>
        <span class="cs-go"><span>Read more</span><span class="cs-ar">${icon("arrow")}</span></span></a></li>`).join("");

    $("[data-cm-green-pic]").innerHTML = J.img(L.green.img, { want: 2400, sizes: "100vw", alt: "" });
    $("[data-cm-sust]").innerHTML = `<p class="cm-green-lede">${esc(L.green.lede)}</p>${C.sustainability.map((s) => `<p class="cm-green-n"><span class="num">${esc(s.v)}</span>${esc(s.l)}</p>`).join("")}<p class="small">${esc(C.sustainabilityNote)}</p><p class="src">${J.srcLink("sust", "Sustainability @ IIMB")}. Photograph: IIM Bangalore.</p>`;

    setupJumps(); setupFilms(); setupLightbox();
    if (!J.rm) J.dragRail && J.dragRail($("[data-lf-fest-rail]"));
  }

  /* in-page links glide to their section; #clubs, #sport … (old links) open that part of "Find your people" */
  function setupJumps() {
    const open = (hash) => { const i = L.chapters.findIndex((c) => `#${c.id}` === hash); if (i > -1) { pick(i); return J.small() ? hash : "#find"; } return hash; };
    document.addEventListener("click", (e) => {
      const a = e.target.closest('main a[href^="#"]'); if (!a) return;
      const id = a.getAttribute("href"); if (id.length < 2 || !document.querySelector(id)) return;
      e.preventDefault(); J.scrollTo(open(id), -90); history.replaceState(null, "", id);
    });
    if (location.hash && document.querySelector(location.hash)) { const t = open(location.hash); setTimeout(() => J.scrollTo(t, -90), 700); }
  }

  /* Both films play muted on their own; each button pauses and resumes its film (and says which it will do). */
  function setupFilms() {
    $$("[data-film-btn]").forEach((b) => {
      const v = J.$("video", b.parentElement); if (!v) return;
      const sync = () => { const paused = v.paused; b.setAttribute("aria-pressed", String(paused)); J.$("span", b).textContent = paused ? "Play film" : "Pause film"; J.$("use", b).setAttribute("href", paused ? "#i-play" : "#i-pause"); };
      b.addEventListener("click", () => { if (v.paused) { v.dataset.userPaused = ""; if (!v.src && v.dataset.src) v.src = v.dataset.src; v.play().catch(() => {}); } else { v.dataset.userPaused = "1"; v.pause(); } });
      v.addEventListener("play", () => { if (v.dataset.userPaused === "1") v.pause(); sync(); });
      v.addEventListener("pause", sync);
      sync();
    });
  }

  /* Lightbox: the largest version of any photograph, with arrows, keyboard and swipe. */
  function setupLightbox() {
    const dlg = $("[data-cl-lb]"), box = $("[data-cl-lb-img]"), capEl = $("[data-cl-lb-cap]");
    if (!dlg) return;
    let at = 0, opener = null, dragged = false;
    const show = (i) => {
      at = (i + pics.length) % pics.length;
      const k = pics[at], p = J.photo(k);
      box.innerHTML = J.img(k, { want: 2400, sizes: "92vw", lazy: false });
      capEl.innerHTML = `${esc(p.caption || "")}<span class="cr"> · Photo: <a class="ulink" href="${p.source}">${esc(p.credit)}</a></span><span class="cl-lb-n num">${at + 1} / ${pics.length}</span>`;
      if (J.gsap) J.gsap.fromTo(J.$("img", box), { autoAlpha: 0, scale: 0.97 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: J.ease });
    };
    /* a drag on the festival rail is not a click on its photograph */
    const rail = $("[data-lf-fest-rail]"); let rx = 0;
    if (rail) { rail.addEventListener("pointerdown", (e) => { rx = e.clientX; dragged = false; }); rail.addEventListener("pointermove", (e) => { if (Math.abs(e.clientX - rx) > 8) dragged = true; }); }
    document.addEventListener("click", (e) => {
      const o = e.target.closest("[data-cl-open]"); if (!o) return;
      if (dragged && o.closest("[data-lf-fest-rail]")) { dragged = false; return; }
      opener = o; show(+o.dataset.clOpen); dlg.showModal(); document.documentElement.classList.add("lb-open");
    });
    $("[data-cl-lb-close]").addEventListener("click", () => dlg.close());
    $("[data-cl-lb-prev]").addEventListener("click", () => show(at - 1));
    $("[data-cl-lb-next]").addEventListener("click", () => show(at + 1));
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") show(at + 1); if (e.key === "ArrowLeft") show(at - 1); });
    dlg.addEventListener("close", () => { document.documentElement.classList.remove("lb-open"); box.innerHTML = ""; if (opener) opener.focus(); });
    let sx = null;
    dlg.addEventListener("pointerdown", (e) => { sx = e.clientX; });
    dlg.addEventListener("pointerup", (e) => { if (sx !== null && Math.abs(e.clientX - sx) > 60) show(at + (e.clientX < sx ? 1 : -1)); sx = null; });
  }

  /* the sun crosses the arc: progress 0..1 → a point on the half circle */
  function sky(p) {
    const sun = $("[data-lf-sun]"), t = $("[data-lf-sky-t]");
    if (!sun) return;
    const a = Math.PI * (1 - Math.min(Math.max(p, 0), 1));
    sun.setAttribute("cx", (100 + 92 * Math.cos(a)).toFixed(1));
    sun.setAttribute("cy", (98 - 92 * Math.sin(a)).toFixed(1));
    const mid = innerWidth / 2, stops = $$(".lf-stop[data-t]");
    const near = stops.reduce((best, s) => { const r = s.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - mid); return d < best[0] ? [d, s] : best; }, [Infinity, null])[1];
    const label = near && p < 0.97 ? near.dataset.t : "Night";
    if (t.textContent !== label) t.textContent = label;
    $("[data-lf-day]").classList.toggle("night", label === "Night");
    const bar = $("[data-lf-bar]"); if (bar) bar.style.transform = `scaleX(${p})`;
  }

  function intro(delay) {
    J.defaultIntro(delay);
    const g = J.gsap; if (!g) return;
    const ST = window.ScrollTrigger;

    /* hero: the film settles from a slight zoom; stickers drop in, then drift with the pointer and the scroll */
    g.fromTo(".lf-hero-film video", { scale: 1.12 }, { scale: 1, duration: 2.4, ease: "expo.out", delay });
    g.fromTo(".lf-sticker", { autoAlpha: 0, y: 80, rotate: 0 }, { autoAlpha: 1, y: 0, rotate: (i) => [-7, 6, -4][i], duration: 1.4, ease: "back.out(1.4)", stagger: 0.14, delay: delay + 0.5 });
    [-30, -60, -45].forEach((v, i) => g.to(`.lf-sticker.s${i} .lf-sticker-in`, { yPercent: v, ease: "none", scrollTrigger: { trigger: "[data-lf-hero]", start: "top top", end: "bottom top", scrub: true } }));
    g.to(".lf-hero-in", { yPercent: 18, autoAlpha: 0.2, ease: "none", scrollTrigger: { trigger: "[data-lf-hero]", start: "top top", end: "bottom top", scrub: true } });
    const hero = $("[data-lf-hero]");
    if (hero && matchMedia("(hover: hover)").matches) {
      const ins = $$(".lf-sticker-in"), xs = ins.map((s) => g.quickTo(s, "x", { duration: 1, ease: "power3" })), ys = ins.map((s) => g.quickTo(s, "y", { duration: 1, ease: "power3" }));
      hero.addEventListener("pointermove", (e) => { const dx = e.clientX / innerWidth - 0.5, dy = e.clientY / innerHeight - 0.5; xs.forEach((f, i) => f(dx * [40, -60, 30][i])); ys.forEach((f, i) => f(dy * [30, -40, 50][i])); });
    }

    /* ticker: always moving; scrolling speeds it up and turns it the way you scroll */
    const loops = $$("[data-lf-tick]").map((r) => {
      const inner = J.$(".lf-tick-in", r), dir = +r.dataset.lfTick;
      return g.fromTo(inner, { xPercent: dir > 0 ? 0 : -50 }, { xPercent: dir > 0 ? -50 : 0, duration: 38, ease: "none", repeat: -1 });
    });
    if (ST) ST.create({ trigger: ".lf-ticker", start: "top bottom", end: "bottom top", onUpdate: (s) => { const v = Math.min(Math.abs(s.getVelocity()) / 400, 5); loops.forEach((l) => { l.timeScale(s.direction * (1 + v)); g.to(l, { timeScale: s.direction, duration: 1.2, overwrite: true }); }); } });

    J.batchIn(".lf-stat");

    /* a day at IIMB: pinned sideways journey on wide screens; a swipe row on phones */
    const sec = $("[data-lf-day]"), track = $("[data-lf-track]");
    if (sec && track && !J.small()) {
      sec.classList.add("pinned");
      const dist = () => Math.max(0, track.scrollWidth - innerWidth);
      g.to(track, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: sec, start: "top top", end: () => "+=" + dist(), pin: true, scrub: 0.7, invalidateOnRefresh: true, anticipatePin: 1, onUpdate: (s) => sky(s.progress) } });
      g.fromTo(".lf-stop .plate", { clipPath: "inset(12% 8% 12% 8%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: sec, start: "top 80%", end: "top top", scrub: 0.6 } });
    } else if (track) {
      track.addEventListener("scroll", () => sky(track.scrollLeft / Math.max(1, track.scrollWidth - track.clientWidth)), { passive: true });
    }

    /* the noticeboard: prints are pinned up one after another */
    if (ST) {
      g.set(".lf-print", { autoAlpha: 0 });
      ST.batch(".lf-print", { start: "top 92%", once: true, onEnter: (els) => g.fromTo(els, { autoAlpha: 0, y: -70, scale: 1.08 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.9, ease: "back.out(1.7)", stagger: 0.07, clearProps: "transform" }) });
    }

    /* festivals: the string of lights drifts slowly behind the words */
    g.fromTo("[data-lf-fest-bg]", { backgroundPosition: "0px 0px" }, { backgroundPosition: "0px 120px", ease: "none", scrollTrigger: { trigger: "[data-lf-fest]", start: "top bottom", end: "bottom top", scrub: true } });
    g.fromTo(".lf-fest-list li", { autoAlpha: 0, x: -30 }, { autoAlpha: 1, x: 0, duration: 0.8, stagger: 0.1, ease: J.ease, scrollTrigger: { trigger: ".lf-fest-list", start: "top 88%", once: true } });
    g.fromTo(".lf-ev", { autoAlpha: 0, x: 80 }, { autoAlpha: 1, x: 0, duration: 1, stagger: 0.07, ease: J.ease, scrollTrigger: { trigger: "[data-lf-fest-rail]", start: "top 88%", once: true } });

    /* library film grows from an inset frame */
    if (!J.small()) g.fromTo("[data-cl-film-frame]", { clipPath: "inset(7% 9% 7% 9%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: "[data-cl-film]", start: "top 85%", end: "top 15%", scrub: 0.6 } });
    g.fromTo(".cl-film-cap > *", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.08, ease: J.ease, scrollTrigger: { trigger: "[data-cl-film]", start: "top 45%", once: true } });

    J.batchIn(".vc");
    J.batchIn(".lf-news .cm-card");
    J.batchIn(".cs-grid li");
    g.fromTo("[data-cm-green-pic] img", { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: "none", scrollTrigger: { trigger: "[data-cm-green]", start: "top bottom", end: "bottom top", scrub: true } });
  }
  J.page(render, intro);
})();
