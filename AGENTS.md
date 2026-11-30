# AGENTS.md — Contratos Inmutables de Ingeniería, Clínica, Video y Cumplimiento

Este archivo define las reglas **no negociables** del monorepo `nutri-carolina-hidratacion` (Proyecto **@nutriologacarolinaa** — Lic. en Nutrición Carolina Abarca, Cd: `1342535`).  
Cualquier agente de IA (Antigravity, **Muse Code CLI** en WSL/Linux, Copilot o colaborador humano) debe leer y respetar este documento antes de proponer cambios.

---

## 1. Identidad Clínica y de Marca (`@nutriologacarolinaa`)

1. **Enfoque No Peso-Centrista y Sin Culpa por Defecto:**
   - **Prohibido** mostrar básculas, pedir peso corporal o usar lenguaje punitivo ("fallaste", "bebida prohibida", "compensar") en el onboarding o en la pestaña principal (`Hoy`).
   - El lenguaje es **aditivo** (*"¿qué le sumamos hoy a tu hidratación?"*), cálido, práctico y adaptado a la vida cotidiana en México.
   - La **Calibración por Pesaje (`1 g ≈ 1 mL`)** solo existe dentro de un interruptor **apagado y oculto por defecto** (`Modo Deporte / Resistencia` en la pestaña `Guías`) para deportistas que opten explícitamente por usarlo.
2. **Educación en Diabetes / Resistencia a la Insulina (RI):**
   - Todas las bebidas del catálogo cuentan con notas informativas **neutrales** sobre azúcares simples y cafeína (sin restar hidratación ni culpabilizar).
3. **Paleta Visual Oficial:**
   - Crema editorial `#FAF6F0`, blanco cálido `#FFFDF9`, borde `#EADFD5`, Vino/Berry `#9B3653`, Malva/Rubor `#C498B8` / `#E8B4D0`, Verde salvia/aguacate `#7B9652` / `#9FB06C`, Azul cielo `#3DA3B5`, Mostaza cempasúchil `#E9A825`.
   - El rojo `#C93B3B` se reserva exclusivamente para alertas clínicas de seguridad (bandera roja de orina).

---

## 2. Reglas Clínicas y de Remediación Inmutables (`AUD-01` a `AUD-11`)

- **`AUD-01` (Sin estimación ciega de sudor/sodio):** Prohibido convertir promedios poblacionales de sudor o relojes inteligentes en prescripciones fijas al mililitro o miligramo. Metas generales usan NASEM/EFSA **descontando ~20% de agua proveniente de alimentos** (`~2,200 mL` mujeres / `~3,000 mL` hombres) o meta manual acordada en consulta con Carolina. Guardrail educativo activo si la ingesta supera `850 mL` en 60 min (respetando excreción renal en reposo `0.7–1.0 L/h`) y énfasis constante en **beber conforme a la sed**.
- **`AUD-02` (Cero suplementación de `K⁺` y `Mg²⁺`):** Prohibido calcular, dosificar o recomendar suplementos de potasio o magnesio. Solo educación alimentaria con alimentos cotidianos mexicanos y **advertencia visible** para personas con enfermedad renal, hipertensión o medicación cardiovascular (IECA, diuréticos ahorradores de potasio).
- **`AUD-03` (BHI Maughan 2016 y Orina Segura):**
  - Factor de hidratación **`1.0` (`1:1`)** para agua, mineral, té, café negro habitual, isotónicas y refresco (separando carga glucémica/calórica de hidratación). Destacar únicamente **leche** y **solución de rehidratación oral (SRO)** con etiqueta de mayor retención aguda en estudios en reposo.
  - Guía propia de orina de **3 bandas educativas** (claro / amarillo pálido / ámbar oscuro) advirtiendo dilución del inodoro, luz ambiental y **confusores** (vitamina B2/complejo B, prenatales, betabel, moras, carotenos, fenazopiridina, rifampicina, nitrofurantoína).
  - Ante tono **marrón oscuro / color cola / rojizo**, mostrar **alerta roja de valoración médica urgente** y **jamás** recomendar beber más agua.
- **`AUD-04` (Persistencia Local-First Append-Only):** Sin Isar/Hive/Realm y sin doble base de datos en conflicto. Datos en **IndexedDB cifrado con WebCrypto AES-GCM**, eventos inmutables (`id`, `opId`, `timestampUtc`, `deletedAt`, `synced`) preparados para cola Outbox y borrado lógico (*tombstones*).
- **`AUD-05` & `AUD-06` (Alcance MVP Pragmático):** En Fase 1 PWA ($0/mes), cero SDKs pesados ni sincronización en segundo plano opaca; recordatorios neutros y experiencia móvil instalable (`manifest.webmanifest` + Service Worker). Si en Fase 2 se compila nativo (Flutter/SwiftUI/Kotlin), aplicar ventana `≤60` alertas iOS, normalización `TOTAL_CALORIES_BURNED` en Health Connect y solo 1 widget 1-toque por SO.
- **`AUD-07` (Economía $0 USD/mes):** Prohibido usar APIs de pago por petición sin caché o planes gratuitos que prohíban uso comercial (como Open-Meteo Free). Clima servido por **Cloudflare Worker + Caché Geohash-5 (TTL 1 h)** consultando **MET Norway (`api.met.no`, licencia CC BY 4.0)** con `User-Agent` real y atribución visible. Cero GPS continuo: solo ciudad seleccionada o consulta gruesa bajo demanda.
- **`AUD-08` (Legal México — LFPDPPP marzo 2025 & No-SaMD):**
  - **CERO menciones al extinto INAI.** Toda referencia de autoridad en México debe señalar exclusivamente a la **Secretaría Anticorrupción y Buen Gobierno (SABG)**.
  - Consentimiento expreso electrónico verificable (**Art. 8**) con casilla **desmarcada por defecto**, versión `2026.1-SABG` y marca temporal antes de guardar datos de salud.
  - Aviso de Privacidad Integral (**Art. 15**) y derechos ARCO (`20 días hábiles` respuesta / `15 días hábiles` ejecución).
  - Lenguaje 100% de **bienestar general y educación nutricional** (fuera de SaMD COFEPRIS FEUM 5.0 Regla 16 y FDA ene 2026). Prohibido afirmar "previene hiponatremia", "diagnostica deshidratación" o "prescribe dosis".
- **`AUD-09` (Privacidad Tiendas / Apple & Play):** Borrado íntegro de todos los datos en 1 clic desde la app, exportación cifrada/resumen voluntario, sin analítica de terceros sobre datos de salud y sin notificaciones con métricas sensibles en pantalla bloqueada.

---

## 3. Reglas del Motor de Video Procedural 90s (`VID-01` a `VID-04`)

- **`VID-01` (Determinismo):** Prohibido usar difusión de video para cápsulas clínicas con texto/números. Todo el render sale de `packages/video-engine-90s` en Canvas 2D unificado (corre a 60 fps en la PWA y genera MP4 en CLI).
- **`VID-02` (Subtítulos Seguros ASS):** `PlayResX: 1080`, `PlayResY: 1920`, `WrapStyle: 0`, saltos explícitos `<=30` caracteres por línea, `MarginL >= 84`, `MarginR >= 84`, `MarginV >= 190`. En Windows, ejecutar `ffmpeg` dentro del `cwd` donde reside `subtitles.ass` para evitar errores de ruta `C:\` en `libass`.
- **`VID-03` (Audio sin Clipping):** Masterización a `48000 Hz` estéreo; en FFmpeg usar siempre `alimiter=level=disabled:limit=0.84` para mantener picos `<= -1.5 dBFS`.
- **`VID-04` (Separación Browser vs. Node):** Los archivos en `packages/video-engine-90s/src/*` deben mantenerse **100% libres de imports `node:*` o `@napi-rs/canvas`** para que el bundle de Vite en navegador funcione limpio y sin polyfills.

---

## 4. Las 5 Zonas de Revisión Humana Obligatoria (`AUD-10`)

Ningún cambio producido por un agente puede considerarse listo para pacientes reales sin revisión humana en:
1. Cifrado local WebCrypto / IndexedDB, esquema append-only y borrado total de datos.
2. Proxy climático (`workers/weather-geohash5`), `User-Agent` MET Norway y política de ubicación gruesa bajo demanda.
3. Reglas numéricas y fisiológicas (`apps/pwa/src/lib/physiology.ts`).
4. Textos legales, consentimiento expreso SABG (`2026.1-SABG`) y deslinde no-SaMD (`docs/aviso_privacidad_sabg.md`).
5. Guiones clínicos de cápsulas (`packages/video-engine-90s/src/capsules.ts`).

---

## 5. Interoperabilidad con Muse Code u Otros Revisores Externos (`AUD-10`)

Este repositorio está diseñado sin bloqueo a un solo proveedor de IA:
- **Contratos locales puros:** Toda regla clínica, legal y técnica reside en este `AGENTS.md`, `docs/` y `tests/`.
- **Cómo usar Muse Code como revisor o respaldo:**
  1. Abrir el directorio en WSL/Linux (`cd /mnt/c/BEBER`) e iniciar `muse` o pasar `AGENTS.md` como contexto al revisor.
  2. Pedir únicamente ediciones acotadas en ramas separadas y ejecutar `npm test && npm run typecheck && npm run build:pwa` antes de fusionar.
  3. **Nunca** conectar modelos generativos en tiempo real dentro de la app de pacientes para responder dudas médicas (rompe el perímetro no-SaMD de COFEPRIS/FDA y genera costos variables).

---

## 6. Arquitectura 100% Local-First y Evolución Incremental Segura

- **Cero dependencias CDN externas en la app y el APK:** Tipografía nativa del sistema, diagramas SVG vectoriales propios, buscador offline (`NFD`) y progreso local en bóveda cifrada. Cualquier visor de redes (`Instagram`/`TikTok`) carga solo bajo clic explícito del usuario y nunca almacena rastreadores de terceros.
- **Crecimiento paso a paso sin romper seguridad:** Toda nueva función educativa, curso o módulo clínico debe aprobar primero `npm test && npm run typecheck && npm run build:pwa` y cumplir intactos los contratos de seguridad (`AUD-01..03`), privacidad SABG (`AUD-08..09`) y 5 zonas de revisión humana (`AUD-10`).
