# ANTO — Antonio Toxqui (`antoniotoxqui.com`)

Portafolio personal de **UX/UI, Producto Digital y Frontend Vanilla** (ES / EN) + landing de **ANTO Studio** (`/servicios`) para clínicas y consultorios privados, desplegado como sitio estático en **Cloudflare Workers Static Assets** (`$0/mes`).

## Arquitectura y Stack
- **100 % Vanilla:** HTML5 semántico, CSS3 moderno externo y JavaScript Vanilla puro (`0` frameworks, `0` dependencias de runtime en `/`, `/en/` y `/servicios`; GSAP 3.12.5 local únicamente en `404.html`).
- **Páginas principales:**
  - `/` (`index.html`) y `/en/` (`en/index.html`) — Portafolio ES / EN con switch instantáneo que preserva la posición de scroll y tema (`OLED #151515` / `Mineral #F5F5F5`).
  - `/casos/` — 3 Case Studies estáticos con formato de doble lectura (resumen ejecutivo + desglose técnico en `<details>`).
  - `/servicios` (`servicios.html`) — ANTO Studio para clínicas en México (MXN) con cotizador interactivo sin backend.
  - `/demos/` — 2 prototipos conceptuales ficticios (`dental-veralba.html` y `mova-fisioterapia.html`).
  - `/404.html` — Página de error configurada vía `wrangler.jsonc` (`not_found_handling: "404-page"`).

## Estándares de Ingeniería
- **Seguridad (`_headers`):** CSP estricta (`script-src 'self' https://static.cloudflareinsights.com`), cero `<script>` inline, cero `.innerHTML`, enlaces `target="_blank"` con `rel="noopener noreferrer"` y WhatsApp hidratado en runtime.
- **Privacidad por defecto:** cero cookies de rastreo ni seguimiento de terceros; `.assetsignore` y `.gitignore` excluyen documentación interna y CVs privados.
- **Accesibilidad (WCAG 2.2 AAA):** contraste `> 7:1` en texto, objetivos táctiles `>= 44×44px`, elementos nativos (`<dialog>`, `<details>`, `<button>`), `scrollbar-gutter: stable`, `prefers-reduced-motion`, `prefers-contrast: more` y `forced-colors: active`.
- **Rendimiento:** imágenes en WebP optimizado, CSS externo cacheable en `assets/css/` (`max-age=604800, stale-while-revalidate=86400`), `favicon.ico` en raíz y datos estructurados JSON-LD.

## Vista previa local
```bash
python -m http.server 8000 --bind 127.0.0.1
```

## Contacto
- **Web:** https://antoniotoxqui.com · https://antoniotoxqui.com/en/
- **Correo:** `hola@antoniotoxqui.com`
