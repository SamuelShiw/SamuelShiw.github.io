# JMael · Portafolio profesional

Sitio personal de **J. Samuel (Jose Samuel Quispe Mamani)**, desarrollador full-stack y estudiante de Ingeniería de Software con IA en SENATI.

**Sitio público:** https://jmael.me/

## Propósito

Ofrecer una presentación clara a dos audiencias:
- **Empresas / reclutadores** que quieren conocer experiencia, proyectos, tecnologías y criterio de ingeniería.
- **Clientes / colaboradores** que necesitan evaluar un desarrollo de software.

El sitio combina una portada monocromática con el retrato personal, una lista de proyectos y accesos para clientes y reclutadores.

## Tecnología

GitHub Pages desde `main` y raíz del repositorio; HTML, CSS y JavaScript estáticos, sin backend ni proceso de compilación.

Archivos activos:
- `index.html`: estructura, SEO y contenido.
- `creative-portfolio.css`: diseño adaptable y estilo editorial.
- `creative-portfolio.js`: navegación, transiciones, movimiento y vistas previas de proyectos.
- `assets/lenis-1.3.29.*`: desplazamiento suave de escritorio con Lenis 1.3.29 y su licencia MIT. Los archivos se sirven localmente.
- `assets/j-samuel-portrait-lossless.webp` y `assets/j-samuel-alpha.webp`: fotografía y su máscara alineadas en proporción 2:3.
- Tipografía del sistema, con Helvetica y Arial como alternativas.
- `CNAME`: dominio personalizado. **No eliminarlo ni cambiarlo**.
- `robots.txt` / `sitemap.xml`: descubrimiento básico.

Los archivos `style.css`, `app.js`, `editorial-v2.css` y `story-engine.*` corresponden a versiones anteriores y ya no se cargan en el documento principal. Se conservan para facilitar referencia histórica y rollback.

## Casos y privacidad

- **BRACKET**: trabajo en contexto de prácticas preprofesionales para una clínica real. El código funcional y los datos privados no se publican ni se enlazan. La representación gráfica en la web es *conceptual*, no una captura real.
- **EcoRegistro**: aplicación Android académica, enlazada a su repositorio público, con descripción acorde con su README.
- **JMael**: este sitio, con repositorio público enlazado.

No se publican testimonios, métricas, cifras de impacto o estados de producción sin evidencia.

## Comprobaciones

La acción `SEO checks` valida metadatos, enlaces, JSON-LD, sitemap y política de indexación. La acción `JMael Creative Portfolio Checks` valida:
1. Sintaxis de `creative-portfolio.js` con `node --check`.
2. Existencia de archivos y referencias enlazadas.
3. IDs/anchors, recursos, el archivo CNAME y reglas básicas de accesibilidad/semántica.

También se debe comprobar visualmente en pantallas de escritorio y móvil. Una acción correcta no sustituye esa revisión.

## SEO e indexación

Todas las páginas públicas están orientadas a búsquedas profesionales (desarrollador de software, portafolio, nombre propio).

- **Metadatos:** cada página tiene `title` y `description` propios, `canonical` absoluto, Open Graph y `twitter:card` (`summary_large_image`) con `assets/og/jmael-og.jpg` (1200×630).
- **Datos estructurados (JSON-LD):** `WebSite` (`https://jmael.me/#website`, nombre de sitio "JMael"), `Person` (`https://jmael.me/#person`), `ProfilePage` en `/sobre-mi/`, `BreadcrumbList` en las páginas internas y `SoftwareSourceCode` solo para los proyectos con repositorio público. Solo hechos visibles en el sitio: sin reseñas, empleadores ni fechas inventadas.
- **Favicon:** `favicon.ico` e `icon-192.png`. Google Search no admite SVG como favicon y usa uno por dominio.
- **`robots.txt`:** permite todo. Para excluir una página se usa `noindex`, nunca `Disallow` (Google debe poder leer la directiva).
- **`sitemap.xml`:** solo URLs canónicas indexables, sin `changefreq`/`priority`. `lastmod` solo con la fecha real de despliegue de una página modificada.
- **`404.html`:** página propia, independiente del JS compartido, con `noindex`.
- **CI:** `.github/workflows/seo-checks.yml` ejecuta `.github/scripts/seo_check.py` (solo biblioteca estándar).
- **DAO** (marca comercial) se publicará en `https://jmael.me/dao/`, dentro de este mismo repositorio, con `noindex` hasta su lanzamiento comercial.

## Desarrollo local

```bash
python -m http.server 8080
```

Abrir http://localhost:8080 y verificar navegación, contacto, proyectos, preferencia de movimiento reducido y diseños responsive.

## Publicación y rollback

GitHub Pages publica automáticamente los cambios fusionados a `main`. Para revertir una entrega, restaurar el commit anterior o revertir el merge desde GitHub. Conservar `CNAME` y `.nojekyll`.

## Contacto

- Correo: sumailqm10@gmail.com
- GitHub: https://github.com/SamuelShiw
- LinkedIn: https://www.linkedin.com/in/j-samuell/
