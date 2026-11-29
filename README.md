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

La acción `SEO checks` valida metadatos, enlaces, JSON-LD, sitemap y política de indexación (ver sección SEO). La acción `JMael Creative Portfolio Checks` valida:
1. Sintaxis de `creative-portfolio.js` con `node --check`.
2. Existencia de archivos y referencias enlazadas.
3. IDs/anchors, recursos, el archivo CNAME y reglas básicas de accesibilidad/semántica.

También se debe comprobar visualmente en pantallas de escritorio y móvil. Una acción correcta no sustituye esa revisión.

## SEO e indexación

Dos identidades en el mismo dominio, con intenciones de búsqueda distintas para que no compitan entre sí:

| Identidad | URL | Intención | Estado |
|---|---|---|---|
| JMael (marca personal) | `https://jmael.me/` | Profesional: desarrollador de software, portafolio | Indexable, en `sitemap.xml` |
| DAO (marca comercial) | `https://jmael.me/dao/` | Comercial local: Puno, Juliaca, Lampa y remoto | **`noindex`**, fuera del sitemap (en desarrollo) |

- **Metadatos:** cada página pública tiene `title`, `description`, `canonical` absoluto, Open Graph y `twitter:card`. Imágenes sociales: `assets/og/jmael-og.jpg` y `dao/assets/og-dao.png` (1200×630).
- **Datos estructurados (JSON-LD):** grafos separados. JMael usa `WebSite`, `Person` (`https://jmael.me/#person`), `ProfilePage` en `/sobre-mi/` y `BreadcrumbList`. DAO usa `Organization` (`https://jmael.me/dao/#organization`) y `Service`; su única relación con JMael es `founder`. DAO no usa `LocalBusiness` porque Google exige una dirección física y no existe. No publicar dirección, coordenadas, horarios no confirmados, reseñas ni precios.
- **Favicon:** `favicon.ico` (Google Search no admite SVG y muestra un favicon por dominio; `/dao/` no puede tener uno propio en los resultados).
- **`robots.txt`:** permite todo. No bloquear `/dao/`: su `noindex` debe poder leerse.
- **`sitemap.xml`:** solo URLs canónicas indexables. Sin `changefreq`/`priority` (Google los ignora). `lastmod` solo con la fecha real del despliegue de una página modificada.
- **Pendientes heredados:** `projects/proyecto1.html` es un placeholder con `noindex`; su eliminación requiere decisión. `dao/prototipos/` es temporal y **debe borrarse antes de fusionar DAO en `main`**.
- **CI:** `.github/workflows/seo-checks.yml` ejecuta `.github/scripts/seo_check.py`. La política de indexación está en el bloque superior del script.

### Lanzamiento de DAO (no ejecutar sin aprobación)

1. Fusionar la versión aprobada de DAO en `main` (sin `dao/prototipos/`).
2. En `dao/index.html`, cambiar `<meta name="robots" content="noindex, nofollow">` por `index, follow` (o eliminarla).
3. En `.github/scripts/seo_check.py`, poner `DAO_INDEXABLE = True`.
4. Añadir `<url><loc>https://jmael.me/dao/</loc></url>` a `sitemap.xml`.
5. Verificar en producción: `https://jmael.me/dao/` responde 200, el `canonical` es `https://jmael.me/dao/` y no hay `noindex`.
6. En Search Console: inspeccionar la URL, solicitar indexación y reenviar el sitemap.
7. En el Perfil de Negocio de Google: cambiar el sitio web a `https://jmael.me/dao/`.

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
