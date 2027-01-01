# ANTO — Antonio Toxqui (`antoniotoxqui.com`)

Portafolio personal de **UX/UI, Producto Digital y Frontend Vanilla** (ES / EN) + landing de **ANTO Studio** (`/servicios`) para clínicas y consultorios privados, desplegado como sitio estático en **Cloudflare Workers Static Assets** (`$0/mes`).

## Arquitectura y Stack
- **100 % Vanilla sin runtime externo:** HTML5 semántico, CSS3 moderno externo y JavaScript Vanilla puro (`0` frameworks, `0` GSAP en todo el sitio, incluyendo `404.html`).
- **Páginas principales:**
  - `/` (`index.html`) y `/en/` (`en/index.html`) — Portafolio ES / EN con switch instantáneo que preserva la posición de scroll y tema (`OLED #151515` / `Mineral #F5F5F5`), respetando `prefers-color-scheme` en la primera visita.
  - `/casos/` (`casos/index.html`) — Índice con los 3 Case Studies estáticos en formato de doble lectura (`mova-fisioterapia`, `veralba-dental`, `sistemas-marca-uvm`).
  - `/servicios` (`servicios.html`) — ANTO Studio para clínicas en México (MXN) con cotizador interactivo sin backend y barra inferior móvil.
  - `/links` (`links.html`) — Página propia tipo *link in bio* mobile-first para Instagram y X con propagación UTM sin cookies.
  - `/demos/` — 2 prototipos conceptuales ficticios con `noindex` (`dental-veralba.html` y `mova-fisioterapia.html`).
  - `/404.html` — Página de error configurada vía `wrangler.jsonc` (`not_found_handling: "404-page"`).

## Estándares de Ingeniería
- **Seguridad (`_headers`):** CSP `script-src 'self' https://static.cloudflareinsights.com`, cero `<script>` inline (excepto JSON-LD), cero `.innerHTML`, `target="_blank"` con `rel="noopener noreferrer"` y WhatsApp hidratado en runtime. *(Nota: `style-src` conserva `'unsafe-inline'` por compatibilidad con los `<style>` de las demos legacy).*
- **Privacidad por defecto:** cero cookies de rastreo ni seguimiento de terceros; `.assetsignore` y `.gitignore` excluyen documentación interna y CVs privados.
- **Accesibilidad (WCAG 2.2 AA · lectura > 7:1):** botones primarios `#2563EB` (`5.17:1` AA), contraste `> 7:1` (AAA) en texto de lectura, objetivos táctiles `>= 44×44px`, controles nativos (`<dialog>`, `<details>`, `<button>`), `scrollbar-gutter: stable`, `prefers-reduced-motion`, `prefers-contrast: more` y `forced-colors: active`.
- **Rendimiento y SEO:** imágenes WebP optimizadas (miniaturas `160×108` para el sandbox), CSS/JS externos cacheables en `assets/` (`max-age=31536000, immutable` con versionado `?v=`), rutas internas limpias sin `.html`, set completo de favicons (`favicon.ico`, `icon.svg`, `apple-touch-icon.png`, `site.webmanifest`) y grafos JSON-LD (`@graph`).

## Vista previa local
```bash
python -m http.server 8000 --bind 127.0.0.1
```

## Contacto
- **Web:** https://antoniotoxqui.com · https://antoniotoxqui.com/en/
- **Correo:** `hola@antoniotoxqui.com`
