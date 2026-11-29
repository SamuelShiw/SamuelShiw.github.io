#!/usr/bin/env python3
"""Comprobaciones de SEO técnico para jmael.me (JMael) y jmael.me/dao/ (DAO).

Solo biblioteca estándar. Se ejecuta desde la raíz del repositorio:
    python3 .github/scripts/seo_check.py

Política de indexación: editar ÚNICAMENTE este bloque.
"""
import fnmatch
import json
import re
import sys
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse, unquote

# ---------------------------------------------------------------------------
# Política
# ---------------------------------------------------------------------------
BASE = "https://jmael.me/"
# DAO vive en https://jmael.me/dao/. Cambiar a True SOLO el día de su lanzamiento aprobado.
DAO_INDEXABLE = False
ROOT = Path.cwd()
# Páginas que deben llevar noindex (patrones relativos a la raíz).
NOINDEX = ["404.html"]
if (ROOT / "dao").is_dir():
    NOINDEX.extend(["dao/prototipos/*.html", "dao/lab/*.html"])  # temporales: nunca indexables
    if not DAO_INDEXABLE:
        NOINDEX.append("dao/index.html")
# Páginas exentas de los requisitos de metadatos completos (técnicas o temporales).
METADATA_EXEMPT = ["404.html", "dao/prototipos/*.html", "dao/lab/*.html"]
IGNORED_DIRS = {".git", ".github", "node_modules"}
TITLE_LEN = (15, 70)
DESC_LEN = (70, 185)
errors: list[str] = []


def fail(msg: str) -> None:
    errors.append(msg)


def match(rel: str, patterns: list[str]) -> bool:
    return any(fnmatch.fnmatch(rel, p) for p in patterns)


def url_for(rel: str) -> str:
    if rel == "index.html":
        return BASE
    if rel.endswith("/index.html"):
        return BASE + rel[: -len("index.html")]
    return BASE + rel


def file_for(url_path: str) -> Path | None:
    """Ruta local servida por GitHub Pages para un path absoluto del sitio."""
    p = unquote(url_path).lstrip("/")
    cand = ROOT / p
    if p == "" or p.endswith("/"):
        cand = ROOT / p / "index.html"
    if cand.is_file():
        return cand
    if (ROOT / (p + ".html")).is_file():
        return ROOT / (p + ".html")
    if (ROOT / p / "index.html").is_file():
        return ROOT / p / "index.html"
    return None


class Page(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.lang = None
        self.title = ""
        self.h1 = 0
        self.ids: list[str] = []
        self.meta: dict[str, list[str]] = {}
        self.canonical: list[str] = []
        self.refs: list[str] = []
        self.imgs_without_alt = 0
        self.jsonld: list[str] = []
        self._in_title = self._in_ld = False
        self._svg_depth = 0  # <title> dentro de <svg> es accesibilidad del gráfico, no el título del documento
        self._buf = ""

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "html":
            self.lang = a.get("lang")
        if a.get("id"):
            self.ids.append(a["id"])
        if tag == "svg":
            self._svg_depth += 1
        if tag == "title" and not self._svg_depth:
            self._in_title = True
        if tag == "h1":
            self.h1 += 1
        if tag == "meta":
            key = a.get("name") or a.get("property")
            if key:
                self.meta.setdefault(key.lower(), []).append(a.get("content") or "")
        if tag == "link" and a.get("rel") == "canonical":
            self.canonical.append(a.get("href", ""))
        if tag == "img" and a.get("alt") is None:
            self.imgs_without_alt += 1
        for attr in ("href", "src"):
            if a.get(attr) and tag in ("a", "link", "img", "script", "source"):
                self.refs.append(a[attr])
        if tag == "script" and a.get("type") == "application/ld+json":
            self._in_ld, self._buf = True, ""

    def handle_endtag(self, tag):
        if tag == "svg" and self._svg_depth:
            self._svg_depth -= 1
        if tag == "title":
            self._in_title = False
        if tag == "script" and self._in_ld:
            self._in_ld = False
            self.jsonld.append(self._buf)

    def handle_data(self, data):
        if self._in_title:
            self.title += data
        if self._in_ld:
            self._buf += data


def first(meta: dict, key: str) -> str:
    return (meta.get(key) or [""])[0]


pages: dict[str, Page] = {}
for f in sorted(ROOT.rglob("*.html")):
    if IGNORED_DIRS & set(f.relative_to(ROOT).parts):
        continue
    rel = f.relative_to(ROOT).as_posix()
    p = Page()
    p.feed(f.read_text(encoding="utf-8"))
    pages[rel] = p

indexable: dict[str, str] = {}
titles: dict[str, str] = {}
descs: dict[str, str] = {}

for rel, p in pages.items():
    robots = first(p.meta, "robots").lower()
    has_noindex = "noindex" in robots
    should_noindex = match(rel, NOINDEX)
    if should_noindex and not has_noindex:
        fail(f"{rel}: debe llevar noindex según la política")
    if has_noindex and not should_noindex:
        fail(f"{rel}: lleva noindex pero la política la considera indexable")

    dup = sorted({i for i in p.ids if p.ids.count(i) > 1})
    if dup:
        fail(f"{rel}: IDs duplicados {dup}")
    if p.imgs_without_alt:
        fail(f"{rel}: {p.imgs_without_alt} <img> sin atributo alt")
    if "keywords" in p.meta:
        fail(f"{rel}: meta keywords no se usa como mecanismo de posicionamiento")

    # Enlaces y recursos internos
    for ref in p.refs:
        u = urlparse(ref)
        if u.scheme in ("mailto", "tel", "data", "javascript"):
            continue
        if u.scheme in ("http", "https") and u.netloc != "jmael.me":
            continue
        if not u.path and u.fragment:
            if u.fragment not in p.ids:
                fail(f"{rel}: ancla rota #{u.fragment}")
            continue
        if u.scheme in ("http", "https"):
            target_path = u.path
        elif u.path.startswith("/"):
            target_path = u.path
        else:
            base_dir = "/" + str(Path(rel).parent.as_posix()).strip(".") + "/"
            target_path = str(Path(base_dir.replace("//", "/") + u.path).as_posix())
            # normalizar ../
            parts: list[str] = []
            for seg in target_path.split("/"):
                if seg == "..":
                    parts and parts.pop()
                elif seg not in ("", "."):
                    parts.append(seg)
            target_path = "/" + "/".join(parts) + ("/" if u.path.endswith("/") else "")
        target = file_for(target_path)
        if target is None:
            fail(f"{rel}: enlace/recurso interno inexistente {ref}")
        elif u.fragment and target.suffix == ".html":
            tp = pages.get(target.relative_to(ROOT).as_posix())
            if tp and u.fragment not in tp.ids:
                fail(f"{rel}: ancla rota {ref}")

    # JSON-LD
    for block in p.jsonld:
        try:
            data = json.loads(block)
        except json.JSONDecodeError as e:
            fail(f"{rel}: JSON-LD inválido ({e})")
            continue
        if data.get("@context") != "https://schema.org":
            fail(f"{rel}: JSON-LD sin @context https://schema.org")
        graph = data.get("@graph", [data])
        if not all(isinstance(n, dict) and n.get("@type") for n in graph):
            fail(f"{rel}: JSON-LD con nodos sin @type")
        text = json.dumps(data)
        if rel.startswith("dao/") and "jmael.me/#website" in text:
            fail(f"{rel}: el grafo de DAO no debe colgar del WebSite de JMael")
        if not rel.startswith("dao/") and "jmael.me/dao" in text:
            fail(f"{rel}: el grafo de JMael no debe incluir entidades de DAO")
        for n in graph:
            if n.get("@type") in ("Organization", "LocalBusiness", "ProfessionalService"):
                for bad in ("address", "geo", "aggregateRating", "review", "numberOfEmployees", "priceRange"):
                    if bad in n:
                        fail(f"{rel}: {n['@type']}.{bad} no está autorizado")

    if match(rel, METADATA_EXEMPT):
        continue

    # Metadatos completos para páginas públicas (indexables o DAO en desarrollo)
    expected = url_for(rel)
    if p.lang not in ("es", "es-PE"):
        fail(f"{rel}: lang esperado 'es', encontrado {p.lang!r}")
    t = " ".join(p.title.split())
    if not TITLE_LEN[0] <= len(t) <= TITLE_LEN[1]:
        fail(f"{rel}: título de {len(t)} caracteres (esperado {TITLE_LEN})")
    d = first(p.meta, "description")
    if not DESC_LEN[0] <= len(d) <= DESC_LEN[1]:
        fail(f"{rel}: meta description de {len(d)} caracteres (esperado {DESC_LEN})")
    if p.h1 != 1:
        fail(f"{rel}: se esperaba un único h1, hay {p.h1}")
    if p.canonical != [expected]:
        fail(f"{rel}: canonical {p.canonical} (esperado [{expected}])")
    for key in ("og:title", "og:description", "og:url", "og:image", "og:image:alt", "twitter:card"):
        if not first(p.meta, key):
            fail(f"{rel}: falta {key}")
    if first(p.meta, "og:url") and first(p.meta, "og:url") != expected:
        fail(f"{rel}: og:url no coincide con canonical")
    img = first(p.meta, "og:image")
    if img and (not img.startswith(BASE) or file_for(urlparse(img).path) is None):
        fail(f"{rel}: og:image debe ser absoluta y existir en el repo ({img})")
    if t in titles:
        fail(f"{rel}: título duplicado con {titles[t]}")
    titles[t] = rel
    if d in descs:
        fail(f"{rel}: descripción duplicada con {descs[d]}")
    descs[d] = rel
    if not match(rel, NOINDEX):
        indexable[expected] = rel

# Sitemap
try:
    sm = ET.parse(ROOT / "sitemap.xml").getroot()
    ns = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
    locs = [u.findtext(ns + "loc") for u in sm.findall(ns + "url")]
    if len(locs) != len(set(locs)):
        fail("sitemap.xml: URLs duplicadas")
    if set(locs) != set(indexable):
        extra, missing = set(locs) - set(indexable), set(indexable) - set(locs)
        if extra:
            fail(f"sitemap.xml: contiene URLs no indexables o inexistentes {sorted(extra)}")
        if missing:
            fail(f"sitemap.xml: faltan URLs indexables {sorted(missing)}")
    for u in sm.findall(ns + "url"):
        if u.find(ns + "changefreq") is not None or u.find(ns + "priority") is not None:
            fail("sitemap.xml: changefreq/priority son ignorados por Google; no usarlos")
except (ET.ParseError, FileNotFoundError) as e:
    fail(f"sitemap.xml: no válido ({e})")

# robots.txt
robots_txt = (ROOT / "robots.txt").read_text(encoding="utf-8")
if f"Sitemap: {BASE}sitemap.xml" not in robots_txt:
    fail("robots.txt: falta la línea Sitemap")
for line in robots_txt.splitlines():
    m = re.match(r"\s*Disallow:\s*(\S+)", line, re.I)
    if m:
        blocked = m.group(1)
        for rel in pages:
            if match(rel, NOINDEX) and ("/" + rel).startswith(blocked):
                fail(f"robots.txt: bloquea {rel}, cuyo noindex debe poder rastrearse")

# Recursos de identidad
for asset in ("favicon.ico", "CNAME", ".nojekyll"):
    if not (ROOT / asset).is_file():
        fail(f"falta {asset}")
if (ROOT / "CNAME").read_text().strip() != "jmael.me":
    fail("CNAME modificado")

print(f"Páginas analizadas: {len(pages)} · indexables: {len(indexable)} · DAO indexable: {DAO_INDEXABLE}")
for e in errors:
    print("ERROR:", e)
print("SEO checks:", "OK" if not errors else f"{len(errors)} errores")
sys.exit(1 if errors else 0)
