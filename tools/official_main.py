"""Shared helpers for the 21 Nov 2026 in-site pages: find the main content of an official IIMB page
(iimb.ac.in and its microsites) and list the official links inside it."""
import re
from urllib.parse import urljoin, urlparse, unquote
try:
    import lxml.html as LH
except ImportError:
    LH = None

OFFICIAL_HOSTS = {"www.iimb.ac.in", "iimb.ac.in", "ug.iimb.ac.in", "dbe.iimb.ac.in", "eep.iimb.ac.in", "library.iimb.ac.in"}
# never follow: application systems, payment, login, lead-capture forms, social
SKIP = re.compile(r"campus\.iimb\.ac\.in|nopaperforms|viewpage\.co|/user/|/login|facebook|twitter|x\.com|linkedin|instagram|youtube\.com/(channel|@)|whatsapp|mailto:|tel:|/search|/rss|\.(zip|docx?|xlsx?|pptx?)$", re.I)

MAIN = [  # (host pattern, xpath) in priority order
    ("www.iimb.ac.in", '//section[@id="block-robotic-content"]'),
    ("www.iimb.ac.in", '//div[contains(concat(" ",@class," ")," region-content ")]'),
    ("www.iimb.ac.in/gnam", '//section[@id="about-content"]'),
    ("www.iimb.ac.in/archives", '//section[contains(@class,"bg-people-work-section")]'),
    ("library.iimb.ac.in", '//div[@id="s-lg-guide-main"]'),
    ("dbe.iimb.ac.in", '//div[@id="main-content"]//article'),
    ("ug.iimb.ac.in", '//main[@id="content"]//div[contains(@class,"page-content")]'),
    ("ug.iimb.ac.in", '//main[@id="content"]'),
    ("eep.iimb.ac.in", '//div[@id="kingster-page-wrapper"]'),
]
JUNK = ('//script|//style|//noscript|//form|//button|//select|//input|//textarea|//nav|//*[contains(@class,"breadcrumb")]'
        '|//*[contains(@class,"social")]|//*[@id="block-socialmedia"]|//*[contains(@class,"visually-hidden")]|//svg')


def main_of(html, url):
    d = LH.fromstring(html)
    host_path = urlparse(url).netloc + urlparse(url).path
    for pat, xp in MAIN:
        if not host_path.startswith(pat.split("/")[0]):
            continue
        if "/" in pat and not host_path.startswith(pat):
            continue
        found = d.xpath(xp)
        if found:
            el = max(found, key=lambda e: len(e.text_content()))
            for j in el.xpath("." + JUNK.replace("|//", "|.//")):
                if j is not el:
                    j.drop_tree()
            return d, el
    return d, None


def clean_url(href, base):
    if not href:
        return None
    h = href.strip()
    m = re.search(r"confirmDeletee\('([^']+)'\)", h)
    if m:
        h = m.group(1)
    if h.startswith(("javascript:", "#")):
        return None
    try:
        u = urljoin(base, h)
        p = urlparse(u)
    except ValueError:
        return None
    if p.scheme not in ("http", "https"):
        return None
    return u


def official_links(el, base):
    out = []
    for a in el.xpath(".//a[@href]"):
        u = clean_url(a.get("href"), base)
        if not u or SKIP.search(u):
            continue
        if urlparse(u).netloc not in OFFICIAL_HOSTS:
            continue
        out.append((u.split("#")[0], re.sub(r"\s+", " ", a.text_content()).strip()))
    return out


def key_of(u):
    """Normalised identity of an official URL (scheme, www, trailing slash, case of path ignored)."""
    p = urlparse(u)
    host = p.netloc.lower().replace("iimb.ac.in", "www.iimb.ac.in") if p.netloc.lower() == "iimb.ac.in" else p.netloc.lower()
    return host + unquote(p.path).rstrip("/").lower() + (("?" + p.query) if p.query else "")
