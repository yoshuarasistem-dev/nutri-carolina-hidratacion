# Plataforma Gratuita ($0/mes) — Hidratación Consciente & Videos 90s (`@nutriologacarolinaa`)

Proyecto modular open-source diseñado para la consulta nutricional de **Carolina Abarca (`@nutriologacarolinaa`, Cd: 1342535)** con costo operativo **$0 USD/mes**:

- **`apps/pwa`**: PWA instalable offline-first (Android + iPhone) con enfoque **No Peso-Centrista**, BHI 1:1 con notas educativas para Diabetes/RI, cifrado local WebCrypto AES-GCM, cumplimiento **LFPDPPP 2025 (SABG)** y reproductor interactivo en vivo de cápsulas a 60 fps.
- **`packages/video-engine-90s`**: Motor procedural determinístico 2D «Pizarra Mágica 90s + Puntos/Nodos de Colores» (corre en navegador y exporta MP4 verticales `1080×1920` con subtítulos `.ass` seguros y audio masterizado a `48 kHz / -1.5 dBFS` usando `ffmpeg` + `h264_nvenc` / `libx264`).
- **`workers/weather-geohash5`**: Proxy climático gratuito en Cloudflare Workers con caché **Geohash-5** (TTL 1 h) conectado a **MET Norway (`api.met.no`, licencia CC BY 4.0 con uso comercial permitido)**.

---

## Requisitos previos

- **Node.js `>= 20`** (verificado con `v24.21.0`) y `npm`.
- **FFmpeg / FFprobe** en el `PATH` del sistema (solo necesario para exportar MP4 desde CLI).

---

## Instalación y comandos principales

```powershell
# 1. Instalar dependencias de todo el monorepo
npm install

# 2. Correr pruebas automatizadas (fisiología, geohash, subtítulos ASS, outbox)
npm test

# 3. Levantar la app en desarrollo local
npm run dev:pwa

# 4. Compilar la PWA lista para publicar en Cloudflare Pages / GitHub Pages
npm run build:pwa

# 5. Renderizar las 2 cápsulas piloto MP4 (1080x1920) en output_videos/
npm run render:demos
```

---

## Generar una nueva cápsula MP4 (con o sin voz de Carolina)

1. Crea o edita un guion dentro de `packages/video-engine-90s/src/capsules.ts` (o pasa `--voice` con un archivo `.wav`/`.mp3` grabado por Carolina):

```powershell
node packages/video-engine-90s/cli/render.mjs --id agua_y_el_20_que_comes --out output_videos/mi_reel.mp4
```

Con grabación de voz real:

```powershell
node packages/video-engine-90s/cli/render.mjs --id mito_cafe_bhi --voice grabacion_carolina.wav --out output_videos/cafe_con_voz.mp4
```

---

## Despliegue gratuito ($0 USD/mes)

### 1. App PWA en Cloudflare Pages (o GitHub Pages)
- **Build command:** `npm run build:pwa`
- **Build output directory:** `apps/pwa/dist`
- Las pacientes pueden abrir la URL desde Instagram/WhatsApp y tocar **"Agregar a pantalla de inicio"** en Android o Safari iOS.

### 2. Proxy Climático MET Norway en Cloudflare Workers (opcional)
```powershell
cd workers/weather-geohash5
npx wrangler deploy
```
Edita `MET_USER_AGENT` en `workers/weather-geohash5/wrangler.toml` con tu dominio y correo real antes de desplegar (requisito obligatorio de `api.met.no`). Luego define `VITE_WEATHER_PROXY_URL` en Cloudflare Pages apuntando a la URL del Worker.

---

## Muse Code y revisión humana (`AGENTS.md`)

Revisa [AGENTS.md](file:///c:/BEBER/AGENTS.md) para consultar las reglas inmutables clínicas/legales y cómo usar **Muse Code CLI** en WSL como revisor externo o respaldo de desarrollo.
