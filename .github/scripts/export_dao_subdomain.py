#!/usr/bin/env python3
"""Exporta DAO (carpeta dao/ de este repositorio) como sitio independiente para
https://dao.jmael.me/, listo para copiarse a la raíz de su propio repositorio de
GitHub Pages.

    python3 .github/scripts/export_dao_subdomain.py <carpeta_destino>

- Excluye dao/prototipos/ (temporal, nunca va a producción).
- Reescribe https://jmael.me/dao/ -> https://dao.jmael.me/ (canonical, Open Graph, JSON-LD).
- Conserva la relación founder -> https://jmael.me/#person (entidad de JMael).
- Añade CNAME, .nojekyll, robots.txt y 404.html propios.
- Mantiene noindex: el lanzamiento (quitar noindex y añadir sitemap.xml) es un paso aparte.
"""
import shutil
import sys
from pathlib import Path

SRC = Path(__file__).resolve().parents[2] / "dao"
OLD, NEW = "https://jmael.me/dao/", "https://dao.jmael.me/"

if len(sys.argv) != 2:
    sys.exit(__doc__)
dst = Path(sys.argv[1]).resolve()
if dst.exists() and any(dst.iterdir()):
    sys.exit(f"El destino {dst} no está vacío.")
dst.mkdir(parents=True, exist_ok=True)

for item in SRC.iterdir():
    if item.name == "prototipos":
        continue
    target = dst / item.name
    shutil.copytree(item, target) if item.is_dir() else shutil.copy2(item, target)

index = dst / "index.html"
html = index.read_text(encoding="utf-8")
html = html.replace(OLD, NEW)
html = html.replace(
    "<!-- En desarrollo: no indexar ni incluir en sitemap.xml (decisión D5). -->",
    "<!-- En desarrollo: no indexar. Al lanzar: quitar noindex y crear sitemap.xml. -->",
)
assert OLD not in html and "noindex" in html
index.write_text(html, encoding="utf-8")

(dst / "CNAME").write_text("dao.jmael.me\n", encoding="utf-8")
(dst / ".nojekyll").write_text("", encoding="utf-8")
(dst / "robots.txt").write_text(
    "User-agent: *\nAllow: /\n\n# Al lanzar, añadir: Sitemap: https://dao.jmael.me/sitemap.xml\n",
    encoding="utf-8",
)
(dst / "404.html").write_text("""<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>Página no encontrada · DAO.</title>
  <link rel="icon" href="/favicon.ico" sizes="48x48">
  <link rel="stylesheet" href="/dao.css">
</head>
<body>
  <main class="container" style="min-height:100svh;display:grid;align-content:center;gap:1.25rem;max-width:36rem">
    <img src="/assets/logo.svg" alt="DAO." width="74" height="24">
    <h1 style="font-size:clamp(2rem,6vw,3rem);line-height:1.05;letter-spacing:-.03em">No encontramos esta página.</h1>
    <p style="color:var(--muted)">Puede que el enlace esté incompleto o que la página ya no exista.</p>
    <p><a class="button" href="/">Ir al inicio</a></p>
  </main>
</body>
</html>
""", encoding="utf-8")

files = sorted(p.relative_to(dst).as_posix() for p in dst.rglob("*") if p.is_file())
print(f"Exportado a {dst} ({len(files)} archivos):")
for f in files:
    print("  ", f)
