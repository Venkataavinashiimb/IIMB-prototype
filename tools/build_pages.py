"""Build every HTML page from one shared head/header/footer plus a per-page body in src/pages/<name>.html.
Usage: python tools/build_pages.py        (writes ./<name>.html for each page)"""
import os, html, sys, re, hashlib, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from menus import MENUS

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "src", "pages")

NAV = [
    ("about", "About", "about.html"),
    ("programmes", "Programmes", "programmes.html"),
    ("research", "Research", "research.html"),
    ("faculty", "Faculty", "faculty.html"),
    ("centres", "Centres of Excellence", "centres.html"),
    ("campus", "Campus Life", "campus.html"),
    ("join", "Join & Grow @ IIMB", "join.html"),
]

ALL_DATA = ["institute", "faculty", "portraits", "news", "events", "photos", "life-photos", "publications", "obs", "journal", "programme-detail", "admissions", "pages-urls", "life", "prog-steps"]

RX_DATA = ["research-official", "research-hub", "research-ui"]

# name, <title>, description, nav key, leaf title, leaf sub, data files, page script
PAGES = [
    ("index", "IIM Bangalore — The Global Leadership Journal", "A concept website for the Indian Institute of Management Bangalore, art-directed as a journal of leadership: programmes, research, faculty, centres and the life of the institute.", "home", "The Global Leadership Journal", "IIM Bangalore", ALL_DATA, "home"),
    ("about", "About IIMB — The institutional story", "IIM Bangalore from 1972 to today: mission, history, the B V Doshi campus, leadership and governance.", "about", "About IIMB", "The institutional story", ALL_DATA, "about"),
    ("programmes", "Programmes & Admissions — IIM Bangalore", "Find an IIMB programme by who you are, compare up to three, and reach the official admissions pages.", "programmes", "Programmes & Admissions", "The decision journey", ALL_DATA, "programmes"),
    ("programme", "Programme — IIM Bangalore", "Eligibility, curriculum, admissions and official application links for an IIMB programme.", "programmes", "Programmes & Admissions", "The decision journey", ALL_DATA + ["prog-official"], "programme"),
    ("research", "Research & Publications — IIM Bangalore", "IIMB Research & Publications: journal publications, working papers, cases, books, research projects, seminars, workshops and annual reports.", "research", "Research", "Research & Publications", ALL_DATA + RX_DATA, "research"),
    ("research-list", "Research & Publications — IIM Bangalore", "A Research & Publications list from IIM Bangalore: every item from iimb.ac.in, searchable and filterable.", "research", "Research", "Research & Publications", ALL_DATA + RX_DATA, "research-list"),
    ("theme", "Research theme — IIM Bangalore", "A research theme at IIMB: papers, faculty, centres and stories.", "research", "Research", "Ideas in focus", ALL_DATA, "theme"),
    ("faculty", "Faculty — People and Ideas — IIM Bangalore", "Search 109 IIMB faculty by name, area or research interest.", "faculty", "Faculty", "People and ideas", ALL_DATA, "faculty"),
    ("person", "Faculty profile — IIM Bangalore", "An IIMB faculty profile: research, roles, publications and colleagues.", "faculty", "Faculty", "People and ideas", ALL_DATA + ["accomplishments"], "person"),
    ("partnerships", "Partnership Studio — IIM Bangalore", "How organisations work with IIMB: recruitment, executive education, research with centres, ventures, cases and giving.", "partnerships", "Business Engagement", "Partnership studio", ALL_DATA, "partnerships"),
    ("news", "News & Events — IIM Bangalore", "The living institution: stories, announcements and upcoming events at IIM Bangalore.", "news", "News & Events", "The living institution", ALL_DATA, "news"),
    ("story", "Story — IIM Bangalore", "A story from IIM Bangalore.", "news", "News & Events", "The living institution", ALL_DATA, "story"),
    ("centres", "Centres of Excellence — IIM Bangalore", "IIMB's Centres of Excellence and initiatives, with every page of their official sites.", "centres", "Centres of Excellence", "IIM Bangalore", ALL_DATA + ["centres-index"], "centres"),
    ("centre", "Centre — IIM Bangalore", "A centre of excellence at IIM Bangalore.", "centres", "Centres of Excellence", "IIM Bangalore", ALL_DATA + ["centres-index"], "centre"),
    ("campus", "Campus & Student Life — The IIMB Experience", "Student life at IIM Bangalore: clubs, festivals, facilities, films and stories from the Bannerghatta Road campus.", "campus", "Campus & Student Life", "The IIMB experience", ALL_DATA, "campus"),
    ("industry", "Recruiters & Alumni — IIM Bangalore", "For recruiters and alumni: placement calendar, programmes to hire from, alumni stories and ways to give.", "industry", "Recruiters & Alumni", "Beyond the classroom", ALL_DATA, "industry"),
    ("admissions", "Admissions 2027 — IIM Bangalore", "Admissions to every IIMB programme: eligibility, selection, the IIMB Test, dates, questions and the official application.", "admissions", "Admissions", "Admissions 2027", ALL_DATA + ["pages-index"], "admissions"),
    ("page", "IIM Bangalore", "A page of IIM Bangalore, rebuilt in this site's design from iimb.ac.in.", "about", "IIM Bangalore", "From iimb.ac.in", ALL_DATA + ["pages-index"], "page"),
    ("join", "Join & Grow @ IIMB — IIM Bangalore", "Work at IIMB, hire IIMB graduates, or stay connected as an alumnus: faculty recruitments, job opportunities, recruiters and the IIMB Alumni Association.", "join", "Join & Grow @ IIMB", "Careers, recruiting and alumni", ALL_DATA + ["join"], "join"),
    ("imr", "IIMB Management Review — Journal — IIM Bangalore", "IIMB Management Review (IMR), the journal of IIM Bangalore: metrics, the current issue, aims and scope, milestones, editors and journal links.", "research", "Journal", "IIMB Management Review", ALL_DATA + ["imr"], "imr"),
    ("archives", "IIMB Archives — About IIMB — IIM Bangalore", "The IIMB Archives: introduction, the 50-year timeline, oral history narratives, photographs, IIMB directors, Golden Jubilee films, publications, song and interviews, the Silver Jubilee volume, annual reports and documents, snippets, In Memoriam and contacts.", "about", "IIMB Archives", "About IIMB", ALL_DATA + ["archives"], "archives"),
    ("rti", "Right to Information — IIM Bangalore", "Statutory information under the RTI Act, 2005 and IIM Act, 2017: the IIMB handbook in 19 parts, officers to contact, the Board, budget and RTI figures.", "useful", "Right to Information", "Useful Links", ALL_DATA + ["useful"], "useful"),
    ("student-verification", "Student Verification — IIM Bangalore", "E-verify the affiliation and graduation details of an IIMB graduate, and the years each programme covers.", "useful", "Student Verification", "Useful Links", ALL_DATA + ["useful"], "useful"),
    ("tender-notices", "Tender Notices — IIM Bangalore", "Tender notices from IIM Bangalore with their documents.", "useful", "Tender Notices", "Useful Links", ALL_DATA + ["useful"], "useful"),
    ("media-room", "Media Room — IIM Bangalore", "IIMB faculty articles in the press and IIMB in the News, with media enquiries.", "useful", "Media Room", "Useful Links", ALL_DATA + ["useful"], "useful"),
    ("terms-of-use", "Terms of Use — IIM Bangalore", "The terms that apply when you use the IIM Bangalore website: copyright, trademarks, disclaimer and links.", "policies", "Terms of Use", "Website policies", ALL_DATA + ["policies"], "policies"),
    ("disclaimer", "Disclaimer — IIM Bangalore", "What IIM Bangalore does and does not take responsibility for on its website.", "policies", "Disclaimer", "Website policies", ALL_DATA + ["policies"], "policies"),
    ("copyright-policy", "Copyright Policy — IIM Bangalore", "Reusing material from the IIM Bangalore website, and how to report an infringement.", "policies", "Copyright Policy", "Website policies", ALL_DATA + ["policies"], "policies"),
    ("accessibility-statement", "Accessibility Statement — IIM Bangalore", "IIM Bangalore's commitment to a website accessible to every visitor, and whom to write to.", "policies", "Accessibility Statement", "Website policies", ALL_DATA + ["policies"], "policies"),
    ("help", "Help — IIM Bangalore", "Help with using the IIM Bangalore website: sections, text size, language, search, file formats and contrast.", "policies", "Help", "Website policies", ALL_DATA + ["policies"], "policies"),
    ("feedback", "Feedback — IIM Bangalore", "Send feedback to IIM Bangalore.", "policies", "Feedback", "Website policies", ALL_DATA + ["policies"], "policies"),
    ("annual-reports", "Annual Reports — IIM Bangalore", "Every IIM Bangalore annual report from 1973-76 to 2025-26.", "pubs", "Annual Reports", "Publications", ALL_DATA + ["reports", "pubs"], "pubs"),
    ("history-project", "IIMB History Project — IIM Bangalore", "The IIMB History Project: Directors’ Perspectives, The Making of a Campus and the flora and fauna of IIM Bangalore.", "pubs", "History Project", "Publications", ALL_DATA + ["pubs"], "pubs"),
    ("alumni-relations-development-report", "Alumni Relations and Development Report — IIM Bangalore", "The Alumni Relations and Development Reports of IIM Bangalore: 2021, 2020 and 2019.", "pubs", "Alumni Relations and Development Report", "Publications", ALL_DATA + ["pubs"], "pubs"),
    ("carbon-footprint-report", "Carbon Footprint Report — IIM Bangalore", "The carbon footprint reports of IIM Bangalore, with their figures as charts.", "pubs", "Carbon Footprint Report", "Publications", ALL_DATA + ["pubs"], "pubs"),
    ("thought-leadership-articles", "Thought Leadership Articles — IIM Bangalore", "Articles by IIMB faculty in the media, from 2020 to 2026.", "pubs", "Thought Leadership Articles", "Publications", ALL_DATA + ["pages/thought-leadership-articles"], "pubs"),
    ("iimb-digest", "IIMB Digest — IIM Bangalore", "The IIMB Digest, month by month: the stories of the latest issue and every issue since March 2021.", "pubs", "IIMB Digest", "Publications", ALL_DATA + ["digest"], "pubs"),
    ("nirf", "NIRF — IIM Bangalore", "IIM Bangalore in the National Institutional Ranking Framework: rankings, the data submitted to India Rankings, and the 2026 figures as charts.", "reports", "NIRF", "Publications", ALL_DATA + ["reports"], "reports"),
    ("search", "Search — IIM Bangalore", "Search programmes, faculty, centres, research and stories.", "search", "Search", "Find anything", ALL_DATA, "search"),
    ("credits", "Sources & credits — IIM Bangalore (concept)", "Where every fact, photograph, portrait and film on this concept site comes from.", "credits", "Sources & credits", "How this concept was made", ALL_DATA, "credits"),
]

ICONS = """<svg xmlns="http://www.w3.org/2000/svg" style="display:none" aria-hidden="true">
<symbol id="i-search" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></symbol>
<symbol id="i-arrow" viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6"/></symbol>
<symbol id="i-arrow-up" viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9"/></symbol>
<symbol id="i-close" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></symbol>
<symbol id="i-play" viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z"/></symbol>
<symbol id="i-pause" viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></symbol>
<symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>
<symbol id="i-check" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></symbol>
<symbol id="i-mail" viewBox="0 0 24 24"><rect x="3.5" y="5.5" width="17" height="13"/><path d="m4 6.5 8 6 8-6"/></symbol>
<symbol id="i-cal" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15"/><path d="M3.5 10h17M8 3v4M16 3v4"/></symbol>
<symbol id="i-pin" viewBox="0 0 24 24"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></symbol>
<symbol id="i-drag" viewBox="0 0 24 24"><path d="M8 12h8M5 9l-3 3 3 3M19 9l3 3-3 3"/></symbol>
<symbol id="i-chev-l" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></symbol>
<symbol id="i-chev-r" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></symbol>
<symbol id="i-chev-d" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></symbol>
<symbol id="i-globe" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.6 2.6 14.4 0 17M12 3.5c-2.6 2.6-2.6 14.4 0 17"/></symbol>
<symbol id="s-facebook" viewBox="0 0 24 24"><path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.6V4.4A21 21 0 0 0 14.4 4C12 4 10.5 5.4 10.5 8v2.5H8v3h2.5V21z" fill="currentColor" stroke="none"/></symbol>
<symbol id="s-x" viewBox="0 0 24 24"><path d="M4 4l6.6 8.8L4.3 20h1.5l5.5-6.3 4.7 6.3H20l-6.9-9.3L19 4h-1.5l-5 5.8L8.1 4z" fill="currentColor" stroke="none"/></symbol>
<symbol id="s-linkedin" viewBox="0 0 24 24"><path d="M5 9h3v10H5zM6.5 4.5a1.75 1.75 0 1 1 0 3.5 1.75 1.75 0 0 1 0-3.5zM10.5 9h2.9v1.4c.4-.8 1.4-1.6 3-1.6 3.1 0 3.6 2 3.6 4.6V19h-3v-4.9c0-1.2 0-2.6-1.6-2.6s-1.9 1.2-1.9 2.5v5h-3z" fill="currentColor" stroke="none"/></symbol>
<symbol id="s-youtube" viewBox="0 0 24 24"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3z" fill="currentColor" stroke="none"/></symbol>
<symbol id="s-instagram" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.8" cy="7.2" r=".9" fill="currentColor" stroke="none"/></symbol>
<symbol id="s-whatsapp" viewBox="0 0 24 24"><path d="M4.5 19.5l1.1-3.9A8 8 0 1 1 8.6 18.5z"/><path d="M9.2 8.6c.2-.5.6-.5.9-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.6l-.5.6c.6 1.2 1.6 2.1 2.8 2.7l.6-.6c.2-.2.4-.2.6-.1l1.6.7c.3.1.4.3.4.6v.5c0 .6-.6 1.3-1.4 1.4-1 .1-2.6-.3-4.3-1.8S9 11.1 9 10.1c0-.6.1-1.1.2-1.5z" fill="currentColor" stroke="none"/></symbol>
</svg>"""


def _ext(href):
    return href.startswith("http")


def _a(label, href, extra=""):
    e = html.escape
    if _ext(href):
        return f'<a class="ext" href="{e(href)}"{extra}><span>{e(label)}</span><svg class="ico" aria-hidden="true"><use href="#i-arrow-up"/></svg><span class="sr"> (official site)</span></a>'
    return f'<a href="{e(href)}"{extra}><span>{e(label)}</span></a>'


def _dd_img(key):
    """A photograph for a rich dropdown panel (files made by tools/life_images_nov25.py), loaded when the panel opens."""
    base = f"assets/img/life/{key}"
    return (f'<span class="dd-subimg"><img src="{base}-800.jpg" srcset="{base}-800.jpg 800w, {base}-1600.jpg 1600w" '
            f'sizes="(min-width: 1240px) 30vw, 1px" width="800" height="500" loading="lazy" decoding="async" alt=""></span>')


# 29 Nov 2026 (Dhanya): About and Programmes drawn like Faculty and Admissions — plain headed columns of links, no side
# panel. About lists every page of each section in its column; Programmes lists the programmes (their sub-pages are on
# each programme page).
FLAT_MENUS = {"about": "pages", "programmes": "links", "research": "links", "centres": "links", "join": "links"}


def dropdown_flat(key, label):
    groups, intro, (all_t, all_h) = MENUS[key]
    e = html.escape
    cols = []
    for g in groups:
        items = []
        for link in g["links"]:
            t, h = link[0], link[1]
            pages = link[2] if len(link) >= 3 else []
            meta = link[3] if len(link) == 4 else {}
            if FLAT_MENUS[key] == "pages" and pages:
                first = meta.get("first", t)
                items.append(f'<li>{_a(first, h)}</li>')
                items += [f'<li>{_a(st, sh)}</li>' for st, sh in pages]
            else:
                items.append(f'<li>{_a(t, h)}</li>')
        cols.append(f'<div class="dd-col"><p class="dd-h">{e(g["h"])}</p><ul>{"".join(items)}</ul></div>')
    return (f'<div class="dd dd-flat-{len(cols)}" id="dd-{key}" data-dd-panel>'
            f'<div class="wrap dd-in"><div class="dd-intro"><p class="dd-title">{e(label)}</p><p class="dd-lede">{e(intro)}</p>'
            f'<a class="dd-all" href="{e(all_h)}"><span>{e(all_t)}</span><svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg></a></div>'
            f'<div class="dd-cols">{"".join(cols)}</div></div></div>')


def dropdown(key, label):
    """A mega-menu panel after the official iimb.ac.in menu (tools/menus.py).
    Links with sub-pages show them in a side panel; links that also carry a description and a photograph
    (About) are drawn as larger rows, and their side panel leads with the photograph."""
    groups, intro, (all_t, all_h) = MENUS[key]
    e = html.escape
    if key in FLAT_MENUS:
        return dropdown_flat(key, label)
    subs, cols = [], []
    rich = any(len(link) == 4 for g in groups for link in g["links"])
    for gi, g in enumerate(groups):
        items = []
        for li, link in enumerate(g["links"]):
            if len(link) >= 3:
                t, h, pages = link[:3]
                meta = link[3] if len(link) == 4 else {}
                sid = f"dd-{key}-{gi}-{li}"
                hidden = "" if not subs else " hidden"
                first = meta.get("first", "Programme overview")
                if meta:
                    n = len(pages) + 1
                    items.append(f'<li><a class="dd-row" href="{e(h)}" data-dd-sub="{sid}"><span class="dd-row-t">{e(t)}</span>'
                                 f'<span class="dd-row-d">{e(meta["d"])}</span>{f'<span class="dd-row-n">{n} pages</span>' if n > 1 else ""}'
                                 f'<svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg></a></li>')
                    subs.append(f'<div class="dd-subp" id="{sid}"{hidden}>{_dd_img(meta["img"])}<p class="dd-h">{e(t)}</p>'
                                f'<p class="dd-subd">{e(meta["d"])}</p><ul class="dd-sublist">'
                                + f'<li class="dd-first">{_a(first, h)}</li>'
                                + "".join(f'<li>{_a(st, sh)}</li>' for st, sh in pages) + "</ul></div>")
                else:
                    items.append(f'<li>{_a(t, h, f' data-dd-sub="{sid}"')}</li>')
                    subs.append(f'<div class="dd-subp" id="{sid}"{hidden}><p class="dd-h">{e(t)}</p><ul>'
                                + f'<li>{_a(first, h)}</li>'
                                + "".join(f'<li>{_a(st, sh)}</li>' for st, sh in pages) + "</ul></div>")
            else:
                items.append(f'<li>{_a(*link)}</li>')
        cols.append(f'<div class="dd-col"><p class="dd-h">{e(g["h"])}</p><ul>{"".join(items)}</ul></div>')
    sub = f'<div class="dd-sub" aria-live="polite">{"".join(subs)}</div>' if subs else ""
    cls = "dd" + (" dd-has-sub" if subs else "") + (" dd-rich" if rich else "")
    return (f'<div class="{cls}" id="dd-{key}" data-dd-panel>'
            f'<div class="wrap dd-in"><div class="dd-intro"><p class="dd-title">{e(label)}</p><p class="dd-lede">{e(intro)}</p>'
            f'<a class="dd-all" href="{e(all_h)}"><span>{e(all_t)}</span><svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg></a></div>'
            f'<div class="dd-cols">{"".join(cols)}</div>{sub}</div></div>')


def page_link(key, label, href, current):
    cur = ' aria-current="page"' if key == current else ""
    if key not in MENUS:
        return f'<li><a href="{href}"{cur}>{html.escape(label)}</a></li>'
    return (f'<li class="has-dd" data-dd="{key}"><a class="nav-top" href="{href}"{cur}>{html.escape(label)}</a>'
            f'<button class="dd-btn" type="button" aria-expanded="false" aria-controls="dd-{key}"><svg class="ico" aria-hidden="true"><use href="#i-chev-d"/></svg><span class="sr">{html.escape(label)} menu</span></button>'
            f'{dropdown(key, label)}</li>')


def build(name, title, desc, navkey, leaf_t, leaf_s, data, script):
    with open(os.path.join(SRC, name + ".html"), encoding="utf-8") as f:
        body = f.read()
    nav = "\n".join(page_link(k, l, h, navkey) for k, l, h in NAV)
    # Admissions left the top bar (8 Dec) but keeps its pages in the MENU overlay, which reads them from this panel
    nav += f'\n<li hidden aria-hidden="true">{dropdown("admissions", "Admissions")}</li>'
    data_tags = "\n".join(f'<script src="data/{d}.js" defer></script>' for d in data)
    return f"""<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<meta name="theme-color" content="#631111">
<link rel="icon" href="assets/brand/favicon-official.png">
<link rel="preload" href="assets/fonts/playfair-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/journal.css">
<link rel="stylesheet" href="assets/css/pages.css">
<script>(function(d){{var h=d.documentElement;h.classList.add('js');var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;if(!rm){{h.classList.add('mp');setTimeout(function(){{h.classList.remove('mp');h.classList.remove('leaf-in')}},3500)}}try{{var fz=localStorage.getItem('j-fs');if(fz)h.style.fontSize=fz+'%';if(!rm&&sessionStorage.getItem('j-leaf'))h.classList.add('leaf-in');if(localStorage.getItem('j-lang')==='hi'){{h.lang='hi';h.classList.add('lang-hi')}}}}catch(e){{}}}})(document)</script>
</head>
<body data-page="{name}">
{ICONS}
<a class="skip" href="#main">Skip to content</a>
<div class="leaf" aria-hidden="true"><div class="inner"><img class="leaf-mark" src="assets/brand/iimb-monogram-white-320.png" width="320" height="245" alt=""><span class="ttl">{html.escape(leaf_t)}</span><span class="sub">{html.escape(leaf_s)}</span><span class="rule"></span></div></div>

<div class="utility" data-intro>
  <div class="wrap util-in">
    <nav class="util-links" aria-label="Quick links">
      <a class="ext" href="https://www.iimb.ac.in/sites/default/files/IIMB-Impact-Report%202025/">IIMB Impact Report 2025</a>
      <a class="ext" href="https://iimbx.iimb.ac.in/">IIMBx</a>
      <a class="ext" href="https://www.iimb.ac.in/JJM/">Jal Jeevan Mission</a>
      <a class="ext" href="https://library.iimb.ac.in/library">Library</a>
      <a href="page.html?id=giving">Giving</a>
    </nav>
    <div class="util-tools">
      <button class="lang-btn" type="button" data-lang-toggle>हिन्दी</button>
      <div class="fs-btns" role="group" aria-label="Text size"><button type="button" data-fs="-1" aria-label="Smaller text">A<sup>-</sup></button><button type="button" data-fs="0" aria-label="Normal text size">A</button><button type="button" data-fs="1" aria-label="Larger text">A<sup>+</sup></button></div>
      <a class="util-cat ext" href="https://iimcat.ac.in/">CAT 2026</a>
      <a class="util-adm" href="admissions.html">Admissions</a>
    </div>
  </div>
</div>
<header class="site-header hdr-wh" data-intro>
  <div class="wrap hdr-top">
    <a class="brand" href="index.html" aria-label="Indian Institute of Management Bangalore, home">
      <img class="brand-white" src="assets/brand/iimb-logo-white-960.png" width="960" height="159" alt="Indian Institute of Management Bangalore">
      <img class="brand-dark" src="assets/brand/iimb-logo-official-960.png" width="960" height="159" alt="">
    </a>
    <div class="hdr-right">
      <button class="hdr-search" type="button" data-open-search aria-label="Search the site (press /)"><span class="lbl">Search</span><svg class="ico"><use href="#i-search"/></svg></button>
      <button class="contents-btn" type="button" data-open-contents aria-expanded="false" aria-controls="contents"><span class="bars" aria-hidden="true"><i></i><i></i><i></i></span><span class="lbl">Menu</span><span class="sr">Open the site contents</span></button>
    </div>
  </div>
  <div class="hdr-rule" aria-hidden="true"></div>
  <div class="wrap hdr-nav-wrap">
    <nav class="nav" aria-label="Main"><ul>
{nav}
    </ul></nav>
  </div>
  <span class="progress" aria-hidden="true"></span>
</header>

<div class="contents contents-wh" id="contents" role="dialog" aria-modal="true" aria-label="Contents" data-lenis-prevent hidden>
  <div class="cwh-head">
    <div class="wrap cwh-top">
      <a class="cwh-logo" href="index.html" aria-label="Indian Institute of Management Bangalore, home"><img src="assets/brand/iimb-logo-official-960.png" width="960" height="159" alt="Indian Institute of Management Bangalore"></a>
      <div class="cwh-actions">
        <button class="cwh-search" type="button" data-open-search aria-label="Search the site (press /)"><span>Search</span><svg class="ico"><use href="#i-search"/></svg></button>
        <button class="close cwh-close" type="button" data-close-contents><svg class="ico"><use href="#i-close"/></svg><span>Close</span></button>
      </div>
    </div>
  </div>
  <div class="wrap cwh-body" data-lenis-prevent>
    <div class="cwh-col cwh-cats" data-cwh-cats role="tablist" aria-orientation="vertical" aria-label="Main categories"></div>
    <div class="cwh-col cwh-sub" data-cwh-sub></div>
    <div class="cwh-col cwh-cards" data-cwh-cards></div>
  </div>
  <div class="wrap quick cwh-foot">
    <a href="admissions.html">Admissions</a><a href="programme.html?id=executive-education">Executive Education</a><a href="join.html?id=recruiters">For Recruiters</a><a href="join.html?id=alumni">Alumni</a><a href="join.html?id=faculty">Faculty Recruitments</a><a href="join.html?id=jobs">Job Opportunities</a><a href="programmes.html#ug">UG Programmes</a><a href="imr.html">Journal</a><a href="https://iimbx.iimb.ac.in/" class="ext">IIMBx</a><a href="https://www.iimb.ac.in/JJM/" class="ext">Jal Jeevan Mission</a><a href="https://iimcat.ac.in/" class="ext">CAT 2026</a><a href="https://www.iimb.ac.in/contactus" class="ext">Contact us</a><a href="search.html">Search</a>
    <div class="fs-btns" role="group" aria-label="Text size"><button type="button" data-fs="-1" aria-label="Smaller text">A<sup>-</sup></button><button type="button" data-fs="0" aria-label="Normal text size">A</button><button type="button" data-fs="1" aria-label="Larger text">A<sup>+</sup></button></div>
    <button class="lang-btn" type="button" data-lang-toggle>हिन्दी</button>
  </div>
</div>

<div class="finder" id="finder" role="dialog" aria-modal="true" aria-label="Search" hidden>
  <div class="scrim" data-close-search></div>
  <div class="panel">
    <div class="wrap head">
      <div class="row">
        <label class="searchbar" for="finder-q"><svg class="ico"><use href="#i-search"/></svg><span class="sr">Search</span>
          <input id="finder-q" type="search" autocomplete="off" placeholder="Programmes, people, ideas…" role="combobox" aria-expanded="true" aria-controls="finder-results" aria-autocomplete="list"></label>
        <button class="icon-btn" type="button" data-close-search aria-label="Close search"><svg class="ico"><use href="#i-close"/></svg></button>
      </div>
      <p class="hint"><kbd>↑</kbd> <kbd>↓</kbd> to move, <kbd>Enter</kbd> to open, <kbd>Esc</kbd> to close · <a href="search.html" class="ulink" data-full-search>All results</a></p>
    </div>
    <div class="wrap results" id="finder-results" role="listbox" aria-label="Search results"></div>
  </div>
</div>

<main id="main" tabindex="-1">
{body}
</main>

<footer class="site-footer on-burgundy">
  <div class="wrap">
    <div class="ft-top">
      <a class="white-logo" href="index.html"><img src="assets/brand/iimb-logo-white-960.png" width="960" height="159" alt="Indian Institute of Management Bangalore, home" loading="lazy"></a>
      <ul class="social" aria-label="IIM Bangalore on social media">
        <li><a href="https://www.facebook.com/IIMBOfficial" aria-label="Facebook"><svg class="ico"><use href="#s-facebook"/></svg></a></li>
        <li><a href="https://twitter.com/iimb_official" aria-label="X (Twitter)"><svg class="ico"><use href="#s-x"/></svg></a></li>
        <li><a href="https://www.linkedin.com/school/indian-institute-of-management-bangalore/" aria-label="LinkedIn"><svg class="ico"><use href="#s-linkedin"/></svg></a></li>
        <li><a href="https://www.youtube.com/channel/UCZAWa1UvCXDqD9pBPDAqQ0Q" aria-label="YouTube"><svg class="ico"><use href="#s-youtube"/></svg></a></li>
        <li><a href="https://www.instagram.com/iimbofficial/" aria-label="Instagram"><svg class="ico"><use href="#s-instagram"/></svg></a></li>
        <li><a href="https://whatsapp.com/channel/0029VaFsWsu3GJOxRnVKtj23" aria-label="WhatsApp channel"><svg class="ico"><use href="#s-whatsapp"/></svg></a></li>
      </ul>
    </div>
    <div class="cols">
      <div><h2>Useful Links</h2><ul>
        <li><a href="https://www.iimb.ac.in/sites/default/files/2023-09/IIMB-Regulations-Gazetted_31.08.2023.pdf">IIMB Regulations</a></li>
        <li><a href="rti.html">Right to Information</a></li>
        <li><a href="student-verification.html">Student Verification</a></li>
        <li><a href="tender-notices.html">Tender Notices</a></li>
        <li><a href="media-room.html">Media Room</a></li>
        <li><a href="https://www.iimb.ac.in/campus_tour">Campus Tour</a></li>
        <li><a href="https://library.iimb.ac.in/library">Library</a></li>
        <li><a href="https://webmail.iimb.ac.in">IIMB Webmail</a></li>
      </ul></div>
      <div><h2>Policies</h2><ul>
        <li><a href="https://www.iimb.ac.in/iim-act-rules">IIM Act and Rules</a></li>
        <li><a href="https://www.iimb.ac.in/sites/default/files/inline-files/Anti-ragging-IIMB_1.pdf">Anti-ragging Policy</a></li>
        <li><a href="https://www.iimb.ac.in/sites/default/files/inline-files/Policy-Sexual-Harassment-Free-Campus-IIMB.pdf">Policy for Sexual Harassment Free Campus</a></li>
        <li><a href="accessibility-statement.html">Accessibility Statement</a></li>
        <li><a href="copyright-policy.html">Copyright Policy</a></li>
        <li><a href="https://www.iimb.ac.in/hyperlinking-policy">Hyperlink Policy</a></li>
        <li><a href="feedback.html">Feedback</a></li>
        <li><a href="https://www.iimb.ac.in/calendar-2026/">Holiday Calendar 2026</a></li>
      </ul></div>
      <div><h2>Publications</h2><ul>
        <li><a href="annual-reports.html">Annual Reports</a></li>
        <li><a href="https://www.iimb.ac.in/sites/default/files/IIMB-Impact-Report%202025/">IIMB Impact Report 2025</a></li>
        <li><a href="https://www.iimb.ac.in/sites/default/files/inline-files/Golden-Jubilee-Week_Report.pdf">Golden Jubilee Week Report</a></li>
        <li><a href="nirf.html">NIRF</a></li>
        <li><a href="history-project.html">History Project</a></li>
        <li><a href="alumni-relations-development-report.html">Alumni Relations and Development Report</a></li>
        <li><a href="carbon-footprint-report.html">Carbon Footprint Report</a></li>
        <li><a href="iimb-digest.html">IIMB Digest</a></li>
        <li><a href="https://www.iimb.ac.in/sites/default/files/2022-09/IIMB-Review-Committee-Report-2022.pdf">IIMB Review Committee Report</a></li>
        <li><a href="https://www.iimb.ac.in/sites/default/files/inline-files/iimb-sustainability-report-2025.pdf">IIMB Sustainability Report 2025</a></li>
        <li><a href="thought-leadership-articles.html">Thought Leadership Articles</a></li>
      </ul></div>
      <div><h2>Contact us</h2>
        <address>Indian Institute of Management Bangalore<br>Bannerghatta Road, Bengaluru, India - 560076<br>Phone: <a href="tel:+918026993000">+91-80-26993000</a> / <a href="tel:+918026582450">26582450</a></address>
        <ul class="ft-quick"><li><a href="https://blog.iimb.ac.in/">Blog</a></li><li><button class="ft-lang" type="button" data-lang-toggle>हिन्दी</button></li><li><a href="https://www.iimb.ac.in/screen-reader-access">Screen Reader Access</a></li></ul>
      </div>
    </div>
    <div class="legal">
      <span>Copyright © 2009-2026 Indian Institute of Management Bangalore. All Rights Reserved.</span>
      <span class="legal-links"><a href="disclaimer.html">Disclaimer</a><a href="https://www.iimb.ac.in/sitemap">Site Map</a><a href="help.html">Help</a><a href="terms-of-use.html">Terms of Use</a></span>
    </div>
    <p class="concept-note">A design concept, not the official IIMB website. Content from iimb.ac.in and official IIMB channels, checked 16–24 October 2026. <a href="credits.html">Sources and credits</a></p>
  </div>
</footer>

{data_tags}
<script>try{{if(localStorage.getItem('j-lang')==='hi')document.write('<script src="data/i18n-hi.js" defer><\\/script>')}}catch(e){{}}</script>
<script src="assets/vendor/gsap.min.js" defer></script>
<script src="assets/vendor/ScrollTrigger.min.js" defer></script>
<script src="assets/vendor/lenis.min.js" defer></script>
<script src="assets/js/core.js" defer></script>
<script src="assets/js/pages/{script}.js" defer></script>
</body>
</html>
"""


def build_css():
    """Concatenate src/css/*.css (sorted) into assets/css/pages.css."""
    folder = os.path.join(ROOT, "src", "css")
    parts = []
    for fn in sorted(os.listdir(folder)):
        if fn.endswith(".css"):
            with open(os.path.join(folder, fn), encoding="utf-8") as f:
                parts.append(f"/* ---- {fn} ---- */\n" + f.read())
    with open(os.path.join(ROOT, "assets", "css", "pages.css"), "w", encoding="utf-8", newline="\n") as f:
        f.write("/* Generated by tools/build_pages.py from src/css/*.css. Edit those files, not this one. */\n" + "\n".join(parts))


_VER = {}


def versioned(page):
    """Add ?v=<content hash> to every local .css/.js link, so a browser never pairs new HTML with an old cached
    stylesheet or script (GitHub Pages lets browsers cache files for 10 minutes)."""
    def ver(m):
        path = m.group(2)
        if path not in _VER:
            with open(os.path.join(ROOT, *path.split("/")), "rb") as f:
                _VER[path] = hashlib.md5(f.read()).hexdigest()[:8]
        return f'{m.group(1)}="{path}?v={_VER[path]}"'
    page = re.sub(r'\b(href|src)="((?:assets|data)/[^"?]+\.(?:css|js))"', ver, page)
    if "{{PAGES_V}}" in page:  # page.html loads its content file before boot; one version for all of them
        with open(os.path.join(ROOT, "data", "pages-index.js"), "rb") as f:
            page = page.replace("{{PAGES_V}}", hashlib.md5(f.read()).hexdigest()[:8])
    return internal(page)


_MAP = None


def internal(page):
    """Official links in the shared chrome (footer, utility row) that have an in-site page go to that page
    (research/scrape-nov21/urlmap.json, written by tools/pages_nov21.py)."""
    global _MAP
    if _MAP is None:
        p = os.path.join(ROOT, "research", "scrape-nov21", "urlmap.json")
        _MAP = json.load(open(p, encoding="utf-8")) if os.path.exists(p) else {}
    from official_main import key_of

    def sub(m):
        k = key_of(html.unescape(m.group(3)))
        if k not in _MAP:
            return m.group(0)
        attrs = m.group(2).replace('class="ext" ', "").replace(' class="ext"', "")
        return f'{m.group(1)}{attrs}href="{_MAP[k]}"'
    return re.sub(r'(<a )((?:class="ext" )?)href="(https?://(?:www\.)?(?:ug\.|eep\.|dbe\.|library\.)?iimb\.ac\.in[^"]*)"', sub, page)


if __name__ == "__main__":
    build_css()
    built = 0
    for spec in PAGES:
        if not os.path.exists(os.path.join(SRC, spec[0] + ".html")):
            continue
        built += 1
        out = os.path.join(ROOT, spec[0] + ".html")
        with open(out, "w", encoding="utf-8", newline="\n") as f:
            f.write(versioned(build(*spec)))
    print(f"built {built} of {len(PAGES)} pages")
