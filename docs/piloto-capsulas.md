# Piloto de Cápsulas Educativas 90s (`packages/video-engine-90s`)

Registro verificable de las **2 cápsulas piloto** generadas con el motor procedural determinístico Canvas 2D unificado (`packages/video-engine-90s`) para validación estética y clínica de `@nutriologacarolinaa` (**Auditoría CERO §6**).

---

## 1. Entregables Renderizados y Guiones JSON

| # | Tema visual | Video MP4 (`1080×1920`) | Guion JSON |
|---|---|---|---|
| 1 | **Pizarra Editorial Clara / Constelación de Nodos** (`editorial_carolina`) | [01_agua_y_el_20_que_comes_editorial.mp4](file:///c:/BEBER/output_videos/01_agua_y_el_20_que_comes_editorial.mp4) | [01_agua_y_el_20_que_comes.json](file:///c:/BEBER/output_videos/01_agua_y_el_20_que_comes.json) |
| 2 | **Pizarra LCD Oscura Neón** (`lcd_neon`) | [02_mito_cafe_bhi_lcd_neon.mp4](file:///c:/BEBER/output_videos/02_mito_cafe_bhi_lcd_neon.mp4) | [02_mito_cafe_bhi.json](file:///c:/BEBER/output_videos/02_mito_cafe_bhi.json) |

---

## 2. Verificación Técnica Medida (`ffprobe` + `volumedetect`)

| Métrica | Cápsula 1 (`01_agua_y_el_20_que_comes_editorial.mp4`) | Cápsula 2 (`02_mito_cafe_bhi_lcd_neon.mp4`) | Estándar objetivo |
|---|---|---|---|
| Resolución & FPS | `1080×1920`, `30/1 fps`, `h264` (`yuv420p`) | `1080×1920`, `30/1 fps`, `h264` (`yuv420p`) | `1080×1920`, `30 fps` |
| Audio | `AAC`, `48000 Hz`, `2 ch` (estéreo) | `AAC`, `48000 Hz`, `2 ch` (estéreo) | `48 kHz` estéreo |
| Duración Video vs. Audio | `26.000000 s` = `26.000000 s` | `26.000000 s` = `26.000000 s` | Diferencia `0.000 s` |
| Pico máximo (`volumedetect`) | `-17.1 dB` (media `-35.9 dB`) | `-15.9 dB` (media `-36.1 dB`) | `<= -1.5 dBFS` (cero clipping) |
| Subtítulos ASS (`VID-02`) | `WrapStyle: 0`, `<=30` car./línea, márgenes `84/84/190` | `WrapStyle: 0`, `<=30` car./línea, márgenes `84/84/190` | Cero recortes |

*(Nota: la pista de audio piloto incluye cama armónica y foley táctil de pizarra/barra magnética/pulso LCD listos para mezclarse debajo de la voz real de Carolina pasando `--voice su_voz.wav` en `cli/render.mjs`, o con `--script archivo.json` para cualquier guion creado en el Estudio Admin).*

---

## 3. Frames de Control Extraídos (`-ss` antes de `-i`)

Ubicados en [output_videos/qc_frames](file:///c:/BEBER/output_videos/qc_frames):
- **Cápsula 1 (Editorial Carolina + barra magnética 90s):**
  - Dibujo inicial + nodos + subtítulo seguro: [d1_01_draw.png](file:///c:/BEBER/output_videos/qc_frames/d1_01_draw.png)
  - Transición física de barra deslizadora magnética (`6.15 s`): [d1_02_wipe.png](file:///c:/BEBER/output_videos/qc_frames/d1_02_wipe.png)
  - Escena del vaso + gotas (`9.0 s`): [d1_03_glass.png](file:///c:/BEBER/output_videos/qc_frames/d1_03_glass.png)
  - Cierre ritmo fisiológico (`22.5 s`): [d1_04_end.png](file:///c:/BEBER/output_videos/qc_frames/d1_04_end.png)
- **Cápsula 2 (LCD Neón + pulso borrado):**
  - Dibujo taza neón (`1.8 s`): [d2_01_coffee.png](file:///c:/BEBER/output_videos/qc_frames/d2_01_coffee.png)
  - Pulso circular LCD + *ghosting* (`6.25 s`): [d2_02_pulse.png](file:///c:/BEBER/output_videos/qc_frames/d2_02_pulse.png)
  - Balanza BHI `1:1` Maughan 2016 (`9.2 s`): [d2_03_bhi.png](file:///c:/BEBER/output_videos/qc_frames/d2_03_bhi.png)
  - Nodos leche y SRO (`15.5 s`): [d2_04_retention.png](file:///c:/BEBER/output_videos/qc_frames/d2_04_retention.png)
