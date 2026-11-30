# Plan Maestro de Proyecto — Plataforma Modular de Nutrición para Pacientes & Motor de Videos Educativos «Pizarra 90s»

- **Tipo de documento:** Especificación integral de producto, ciencia clínica, arquitectura técnica, motor de video procedural y cumplimiento regulatorio (proyecto independiente).
- **Fecha de corte normativo y técnico:** Noviembre de 2026 (México / EE. UU. / App Store / Google Play).
- **Enfoque inicial (MVP):** **2 pilares activos** sobre una arquitectura modular preparada para crecer con nuevos módulos de consulta nutricional:
  1. **Módulo 1 — App de Hidratación Inteligente para Pacientes** (100% remediada desde el diseño contra los 11 hallazgos de auditoría `AUD-01` a `AUD-11`).
  2. **Módulo 2 — Motor de Videos Educativos de Salud «Pizarra Mágica 90s + Puntos/Nodos de Colores»** (render determinístico rápido, cero alucinaciones clínicas, salida para redes sociales y cápsulas dentro de la app).
- **Módulos futuros (arquitectura enchufable, fuera de MVP):** Plan alimentario, diario de hábitos, recetario, seguimiento antropométrico y portal web para la Nutrióloga.

---

## 1. Visión del Producto y Propuesta de Valor Diferenciada

El mercado de apps genéricas para recordar vasos de agua está saturado y sufre tasas de retención promedio de **3%–4% al Día 30** (`AUD-11`). Sin embargo, construir una **plataforma propia de una Nutrióloga profesional para sus pacientes** resuelve dos problemas a la vez:

1. **Confianza y retención real (canal clínico-educativo):** los pacientes no descargan "otra app genérica", sino la herramienta oficial de su Nutrióloga, con metas responsables, sin mitos ni fórmulas peligrosas, y con cápsulas visuales cortas que explican el *porqué* de cada hábito.
2. **Identidad visual inconfundible (Pizarra 90s + Puntos y Nodos de Colores):** cada explicación nutricional se presenta mediante animaciones cálidas, nostálgicas e hipnóticas que se dibujan punto por punto y se borran con barra magnética o pulso LCD para dar paso a la siguiente escena — fáciles de entender para cualquier paciente y altamente compartibles en Reels, TikTok, Shorts y WhatsApp.
3. **Posicionamiento Android-first en México:** captura el **74.11%** del mercado móvil mexicano (StatCounter 2025–2026), funciona en modo **local-first sin cuenta obligatoria**, y convierte una báscula doméstica común en una guía práctica de calibración de sudoración en lugar de adivinar con promedios poblacionales riesgosos.

---

## 2. Matriz de Remediación Integral (App de Hidratación + Motor de Video)

Todos los bloqueadores identificados en la auditoría clínica/móvil (`AUD-01` a `AUD-11`) y en la auditoría práctica de producción de video (`VID-01` a `VID-04`) quedan cerrados por diseño antes de escribir código productivo:

| ID | Dominio | Severidad | Problema auditado | Remediación obligatoria integrada en este plan |
|---|---|---|---|---|
| **AUD-01** | Fisiología | Crítico | Estimación ciega de sudor/sodio (77%–83% varianza sin explicar; riesgo de hiponatremia EAH por sobrehidratación hasta +140%). | Sustituir prescripción fija por **Protocolo Guiado de Calibración por Pesaje** (`1 g ≈ 1 mL`), meta revisable por la Nutrióloga, descuento del **~20%** por agua alimentaria (NASEM/EFSA), techo renal en reposo (`0.7–1.0 L/h`) y pauta de beber conforme a la sed. |
| **AUD-02** | Seguridad clínica | Crítico | Sugerencia de suplementos de `K⁺` y `Mg²⁺` sin tamizaje (riesgo de hiperkalemia fatal en ERC/IECA y diarrea osmótica >UL 350 mg/día). | **Prohibir** cualquier cálculo o dosificación suplementaria de `K⁺` y `Mg²⁺`. Capa deportiva enfocada solo en agua y sodio educativo; potasio y magnesio únicamente como educación alimentaria general con advertencia renal/cardiovascular explícita. |
| **AUD-03** | Ciencia BHI / Orina | Alto | Multiplicadores arbitrarios de bebidas (penalizar café/refresco o inflar isotónicas) y lectura de orina en inodoro sin advertir confusores. | Factor **1:1** en las 9 bebidas sin diferencia estadística en Maughan (2016), separando **carga glucémica/calórica** de hidratación; destacar solo leche y SRO. Guía de orina con advertencia de dilución en inodoro (3 niveles tipo Wardenaar), confusores (vitamina B2, betabel, fármacos) y **bandera roja médica urgente** ante orina marrón oscuro / color cola. |
| **AUD-04** | Persistencia Flutter | Crítico | Isar estancado (2023), Realm deprecado (2025) y riesgo split-brain en doble DB con Firestore. | Estandarizar en **Drift (`2.35.1+`) sobre SQLite cifrado con SQLCipher** + tabla **Outbox transaccional append-only** (UUID + UTC + `deleted_at` + `opId` idempotente) sincronizada con **Supabase Pro**. |
| **AUD-05** | SO, Salud y Background | Crítico | HealthKit cifrado al bloquear (`Error Code 6`), doble conteo de calorías basales en Android (`TOTAL_CALORIES_BURNED`), Doze/OEMs (74.1% Android MX) y límite silencioso de 64 alertas iOS. | Sincronización al abrir/desbloquear (primer plano), normalización explícita de energía activa vs. total en Android, ventana histórica de 30 días, asistente de batería para Xiaomi/Samsung y **ventana deslizante `≤60` notificaciones en iOS** reservando las últimas 2 ranuras para recordatorios recurrentes estáticos. |
| **AUD-06** | Superficies nativas | Alto | Ilusión "100% Flutter" para widgets, Live Activities y relojes (requieren SwiftUI + Kotlin + APNs). | **Recorte radical de MVP:** eliminar Apple Watch, Wear OS y Live Activities de la v1; invertir código nativo únicamente en **1 widget de registro en 1 toque por SO** (WidgetKit SwiftUI + Jetpack Glance Kotlin). |
| **AUD-07** | Economía unitaria | Crítico | Sondeo cliente a OpenWeatherMap 3.0 sin caché + escalón de Firebase Auth >50k MAU (fuga de 1,038 a 11,078 USD/mes). | Caché servidor por **Geohash-5** (TTL 1 h) + **Open-Meteo Commercial Standard (29 USD/mes)** + **Supabase Pro (25 USD/mes base)** → OPEX total acotado a **54–104 USD/mes** hasta 100k MAU (**99.1% ahorro**). Ubicación gruesa bajo demanda. |
| **AUD-08** | Legal México | Crítico | Aviso citando al extinto INAI (LFPDPPP 2010) y exposición a multas duplicadas de hasta 75.08M MXN (SABG) o clasificación SaMD COFEPRIS Clase II/III. | Aviso integral conforme a **LFPDPPP marzo 2025** señalando a la **SABG**, consentimiento expreso electrónico auditable (Art. 8), derechos ARCO (20/15 días hábiles) y redacción estricta de **bienestar general / educación nutricional** (fuera de diagnóstico/prescripción COFEPRIS FEUM Regla 16 y dentro de FDA ene 2026). |
| **AUD-09** | Tiendas App/Play | Crítico | Respaldo automático de BD de salud en iCloud (`5.1.3(ii)`), falta de borrado in-app (`5.1.1(v)`) y desajuste de permisos en Play Console. | Excluir SQLite/Drift de respaldo iCloud, botón de eliminación total de cuenta y datos in-app, `.xcprivacy`, alertas neutras en pantalla bloqueada y emparejamiento 1:1 `AndroidManifest.xml` ↔ Declaración Health Connect. |
| **AUD-10** | Gobernanza IA | Alto | Dependencia ciega de multiagentes con topes semanales de cuota, deriva arquitectónica y falta de SOC 2. | Contratos inmutables en `AGENTS.md`, operación en *Review-driven Mode*, *Fast Mode* para cambios incrementales y **auditoría humana obligatoria** en 5 zonas críticas (Outbox/offline, canales nativos, permisos, fisiología y consentimiento legal). |
| **AUD-11** | Producto y Mercado | Alto | Registro manual repetitivo en nicho comoditizado (retención 3%–4% Día 30). | Cuña defendible: **app clínica-educativa de Nutrióloga** + registro en 1 toque vía widget + calibración real por pesaje + cápsulas visuales 90s integradas. |
| **VID-01** | Motor de Video (Difusión vs. Procedural) | Crítico | La difusión de video local (ej. Wan 2.2) tarda horas en GPU de 6 GB, corrompe texto/números en español, deriva en color tras múltiples saltos y alucina anatomía. | **NO usar difusión de video para cápsulas educativas.** Construir un **Motor Determinístico Procedural 2D** (vector/SVG → rejilla de puntos/nodos de colores + barrido borrador 90s): render 100× más rápido (segundos por video), texto exacto y cero alucinaciones. |
| **VID-02** | Subtítulos y Legibilidad | Alto | El ajuste `WrapStyle: 2` o líneas largas sin salto explícito cortan subtítulos en bordes laterales en formato vertical 9:16. | Estándar obligatorio ASS con `WrapStyle: 0`, saltos explícitos `≤30–32` caracteres/línea y márgenes laterales seguros (`≥80 px` en `1080×1920` / `64 px` en `720×1280`). |
| **VID-03** | Masterización de Audio | Alto | Limitadores mal configurados (`alimiter` sin `level=disabled`) empujan picos a `0.0 dBFS` o desincronizan voz/foley. | Masterizado interno a `48 kHz / 24-bit` estéreo con `alimiter=level=disabled`, techo `-1.5 dBFS`, cero clipping y mezcla limpia de voz de Nutrióloga (o TTS) + foley táctil de pizarra/borrado + fondo musical sutil. |
| **VID-04** | Peso y Distribución en App | Medio | Incrustar decenas de MP4 pesados infla la app y consume datos móviles del paciente. | Doble salida desde el mismo JSON de guion: (1) **MP4 `1080×1920` H.264/NVENC** para redes/WhatsApp, y (2) **reproducción ligera dentro de Flutter (`CustomPainter` 60 fps o video corto cacheado bajo demanda)** pesando solo kilobytes. |

---

## 3. Módulo 1 — App de Hidratación Inteligente para Pacientes (Especificación Remediada)

### 3.1 Reglas Fisiológicas y de Seguridad Clínica (No Negociables)

1. **Meta diaria base responsable:**
   - Permitir tres modos claros y transparentes:
     - **Modo Guiado por tu Nutrióloga:** meta sugerida manualmente por la especialista según historia clínica presencial.
     - **Modo Referencia General (NASEM/EFSA ajustado):** parte de las referencias poblacionales y **descuenta explícitamente ~20% de agua proveniente de alimentos sólidos** (ej. ~2.2 L en bebidas mujeres / ~3.0 L en bebidas hombres como punto de partida orientativo, nunca como prescripción médica).
     - **Modo Calibración Deportiva por Pesaje:** asistente guiado paso a paso (*peso antes del entreno − peso después + líquido ingerido − orina estimada*, aplicando `1 g ≈ 1 mL`) que construye la curva real del usuario tras varias sesiones en lugar de adivinar con fórmulas genéricas.
   - **Guardrails contra hiponatremia (EAH):**
     - Mostrar aviso educativo ante ingestas rápidas superiores al techo fisiológico renal en reposo (**0.7–1.0 L/h**).
     - Reforzar en sesiones prolongadas la pauta de **beber conforme a la sed** y nunca forzar volumen por encima de la pérdida real calibrada.
2. **Electrolitos seguros:**
   - **Prohibido** recomendar dosis en mg de suplementos de **potasio (`K⁺`)** o **magnesio (`Mg²⁺`)**.
   - Mostrar contenido meramente educativo sobre hidratación con agua y sodio en esfuerzos largos con sudoración elevada, relegando potasio y magnesio a ejemplos de alimentos naturales (frutas, verduras, leguminosas) con **aviso visible para pacientes con enfermedad renal, hipertensión o medicación cardiovascular (IECA, diuréticos ahorradores de potasio)**.
3. **Catálogo de bebidas científicamente honesto (BHI — Maughan 2016):**
   - **Factor 1:1** para agua natural, agua mineral, té, café negro habitual, bebidas isotónicas comerciales y refrescos en cuanto a volumen líquido base (evitando el mito falso de que el café "deshidrata" o que el refresco vale `0.00`).
   - **Etiqueta nutricional separada (valor clave de Nutrióloga):** mostrar un semáforo educativo independiente de **azúcar añadido / cafeína / alcohol** para que el paciente entienda por qué un refresco o bebida azucarada no es una elección saludable aunque aporte líquido.
   - Resaltar únicamente **leche** y **solución de rehidratación oral (SRO)** como bebidas con mayor retención aguda documentada en reposo (sin multiplicar artificialmente su volumen a 24 h).
4. **Guía educativa de color de orina (sin diagnóstico):**
   - Diseño gráfico propio de **3 bandas educativas** (claro / amarillo pálido / ámbar oscuro) adaptado a la realidad cotidiana (con advertencia explícita de que el agua del inodoro diluye el tono y la luz del baño o pantalla altera el color).
   - **Checklist visible de confusores:** complejo B / vitamina B2 (amarillo neón), suplementos prenatales, betabel, moras, zanahoria/carotenos, y fármacos (fenazopiridina, rifampicina, nitrofurantoína).
   - **Bandera roja obligatoria:** si el usuario selecciona o consulta tono **marrón oscuro / color cola / rojizo** (especialmente tras ejercicio intenso), la app **NO recomienda beber más agua**, sino **acudir a valoración médica inmediata** por posible rabdomiólisis o alteración renal/hepática.

### 3.2 Arquitectura Técnica Móvil y Nube (Limpia, Escalable y Económica)

```mermaid
flowchart LR
    subgraph Mobile["App Flutter (Android-first + iOS)"]
        UI["UI Modular + Reproductor Cápsulas 90s"]
        W["Widget 1-Toque (SwiftUI / Jetpack Glance)"]
        HC["Sync Salud Foreground (Health Connect / HealthKit)"]
        DB["Drift (SQLite + SQLCipher)\nSin respaldo iCloud"]
        OUT["Cola Outbox Append-Only\n(UUID, UTC, opId, tombstones)"]
        UI --> DB
        W --> DB
        HC --> DB
        DB --> OUT
    end

    subgraph Cloud["Backend Económico (Supabase Pro + Caché)"]
        SUPA["Supabase Pro (PostgreSQL + Auth)\n25 USD/mes hasta 100k MAU"]
        GEO["Edge Cache Clima (Geohash-5, TTL 1h)"]
        OM["Open-Meteo Commercial Standard\n29 USD/mes (1M req/mes)"]
        OUT <--> SUPA
        Mobile --> GEO
        GEO --> OM
    end
```

- **Persistencia local única:** `Drift (2.35.1+)` + `SQLCipher` (cifrado AES-256 en reposo). Cero Isar/Hive/Realm, cero doble caché con Firestore.
- **Modo Offline / Sin cuenta obligatoria:** cualquier paciente puede usar el rastreador de agua y ver cápsulas locales sin registrarse; crear cuenta activa respaldo cifrado y vinculación opcional con su Nutrióloga mediante `Outbox` append-only.
- **Integración con Salud (OS-aware):**
  - Sincronización al abrir la app o al desbloquear el teléfono (evitando `HKErrorDatabaseInaccessible` en iOS y bloqueos Doze/OEM en Android).
  - En Android (`Health Connect`): solicitar permisos granulares uno por uno, normalizar **calorías activas** separándolas de `TOTAL_CALORIES_BURNED` (que suma metabolismo basal), contemplar límite histórico de 30 días y ofrecer guía visual de exclusión de batería para **Xiaomi, Samsung y Huawei**.
  - En iOS: excluir explícitamente el archivo `.sqlite` del respaldo de iCloud (`NSURLIsExcludedFromBackupKey`), manejar la ventana deslizante de **≤60 notificaciones locales** reservando los últimos 2 slots a recordatorios repetitivos estáticos de reapertura.
- **Clima y ubicación eficientes:**
  - En el teléfono: ubicación gruesa bajo demanda (`PRIORITY_LOW_POWER` en Android; `Visits` o precisión `1 km` en iOS — cero GPS continuo).
  - En servidor: tabla/caché por **Geohash-5** (`~4.9×4.9 km`, TTL `60 min`) consultando **Open-Meteo Commercial Standard** (`29 USD/mes` fijos con licencia comercial explícita).

### 3.3 Economía Unitaria Proyectada (Noviembre 2026)

| Escala (MAU / 40% DAU) | Arquitectura ingenua rechazada | Arquitectura remediada (Supabase Pro + Drift + Open-Meteo Geohash-5) | Ahorro mensual |
|---|---:|---:|---:|
| **1,000 MAU** | 63.00 USD/mes | **54.00 USD/mes** | 14.3% |
| **10,000 MAU** | 1,038.06 USD/mes | **54.00 USD/mes** | **94.8%** |
| **50,000 MAU** | 5,378.22 USD/mes | **59.00 USD/mes** | **98.9%** |
| **100,000 MAU** | 11,078.42 USD/mes | **104.00 USD/mes** | **99.1%** |

*(Incluye 25 USD/mes de Supabase Pro + cómputo incremental en 50k/100k MAU + 29 USD/mes fijos de Open-Meteo Commercial Standard. No incluye PITR opcional ni egress extraordinario si se alojan videos pesados — por ello las animaciones en app usarán formato ligero o CDN optimizado).*

### 3.4 Cumplimiento Legal (México LFPDPPP 2025 / COFEPRIS / Tiendas)

- **México — LFPDPPP marzo 2025 (autoridad: SABG):**
  - Prohibido mencionar al extinto INAI en cualquier pantalla o texto legal. Toda referencia debe señalar a la **Secretaría Anticorrupción y Buen Gobierno (SABG)**.
  - **Consentimiento expreso y verificable (Art. 8):** pantalla dedicada con casilla desmarcada por defecto, registro auditable de fecha/hora/versión del aviso y autenticación antes de almacenar cualquier dato de salud.
  - **Aviso de Privacidad Integral (Art. 15):** identidad y domicilio del responsable, listado explícito de datos sensibles, finalidades primarias vs. secundarias, medios de limitación, proceso de **derechos ARCO** (respuesta `≤20 días hábiles`, ejecución `≤15 días hábiles`) y canal de notificación de cambios.
  - **Perímetro no-SaMD (COFEPRIS FEUM 5.0 Regla 16 / FDA ene 2026):** todo texto in-app, marketing y video debe permanecer estrictamente en **educación nutricional y bienestar general** — nunca prometer "prevenir hiponatremia", "diagnosticar deshidratación clínica" ni "prescribir dosis terapéuticas".
- **Tiendas (App Store y Google Play):**
  - Apple: exclusión iCloud de BD (`5.1.3(ii)`), cero envío de HealthKit a analítica/publicidad (`5.1.3(i)`), borrado total de cuenta y datos dentro de la app (`5.1.1(v)`), archivo `.xcprivacy`, notificaciones neutras en pantalla bloqueada (`4.5.4`), modal explícito si alguna función llegara a enviar datos a IA externa (`5.1.2(i)`).
  - Google Play: correspondencia exacta **1:1** entre permisos declarados en `AndroidManifest.xml` y la Declaración de Apps de Salud en Play Console, cifrado en tránsito (TLS 1.3) y en reposo (`SQLCipher`).

---

## 4. Módulo 2 — Motor de Videos Educativos «Pizarra Mágica 90s + Puntos/Nodos de Colores»

### 4.1 Auditoría Técnica del Enfoque de Video: Por qué abandonar la difusión pesada aquí

Con base en la producción real reciente en GPU local (`RTX 3060 6 GB` con `Wan 2.2`), un motor de difusión de video generativo funciona para cine atmosférico sin texto, **pero es la herramienta equivocada para videos educativos de nutrición** por cuatro razones comprobadas:

1. **Tiempo de iteración prohibitivo:** 10 minutos de video tardan ~6 horas de GPU; corregir un solo dato o escena clínica requiere regenerar segmentos enteros.
2. **Alucinaciones de texto y anatomía:** los modelos de difusión deforman palabras en español, números (`"2.2 L"`, `"350 mg"`), diagramas médicos y manos.
3. **Deriva visual y color:** tras varios segmentos encadenados, el color y la nitidez se degradan si no se interviene manualmente.
4. **Peso de distribución:** solo produce archivos MP4 pesados, difíciles de incrustar como decenas de cápsulas interactivas dentro de una app móvil económica.

**Solución arquitectónica elegida:** un **Motor Procedural Determinístico 2D** que convierte guiones estructurados (JSON/YAML) + figuras vectoriales limpias (SVG) en animaciones con la estética exacta de las **3 referencias visuales** — renderizando una cápsula completa de `45–60 s` en **10 a 20 segundos** con precisión clínica del **100%**.

### 4.2 Dirección de Arte Exacta (Fusión de las 3 Referencias Visuales)

El motor fusiona tres lenguajes visuales en una estética propia, cálida y reconocible al instante:

1. **Superficie táctil retro 90s (inspirada en la Pizarra Magnética / Magna Doodle):**
   - Rejilla micro-hexagonal sutil tipo panal (*honeycomb dot-matrix*) visible en el lienzo, dando la sensación física de puntos/celdas que se activan al pasar el lápiz.
   - Marco opcional minimalista en bordes superior/inferior (o pantalla completa vertical 9:16 para Reels/TikTok con el deslizador borrador abajo).
2. **Trazos de puntos-píxel de colores y diagramas de nodos (inspirados en la Tablet LCD + Red de Nodos):**
   - **Dos modos de paleta oficiales (seleccionables por serie o tema):**
     - **Modo A — Pizarra LCD Oscura Neón (ideal para Reels/TikTok de alto impacto):** fondo negro mate profundo (`#090B0E`) con retícula hexagonal muy tenue (`#14181F`) y trazos de puntos luminosos en gradiente suave por zonas (cian `#38E8E1` → verde menta `#5EF29A` → amarillo cálido `#FFD84D` → coral/magenta `#FF6B8B`), igual que una tableta LCD de dibujo.
     - **Modo B — Pizarra Editorial Clara / Constelación Clínica (ideal para infografías y dentro de la app):** fondo marfil/pizarra clara (`#F5F7F8`) con micro-panal gris suave (`#E1E6EA`) y diagramas formados por **puntos/nodos circulares con centro perforado conectados por líneas limpias**, usando una paleta nutricional moderna y armónica:
       - Carbón estructural: `#1E2226`
       - Turquesa hidratación: `#32ACA8`
       - Mostaza energía/electrolitos: `#F5B02B`
       - Coral alerta/mitos: `#E84A3C`
       - Verde salvia hábitos/dieta: `#5C8D58`
3. **Coreografía clásica de animación y borrado entre escenas (el "gancho" visual):**
   - **Entrada (Dibujo vivo):** cada escena se dibuja progresivamente en pantalla — los puntos-píxel y nodos aparecen siguiendo el recorrido natural de un trazo (con micro-rebote elástico suave de ~120 ms y punta de lápiz opcional), sincronizados con la frase exacta de la locución.
   - **Énfasis animado:** mientras la Nutrióloga explica, los elementos clave respiran sutilmente (ej. gotas cayendo a un vaso de puntos, nodos que se conectan en red, nivel de agua subiendo, marca de verificación o tache coral en un mito).
   - **Transición de borrado entre escenas (2 modos auténticos):**
     - **Borrado 1 — Barra deslizadora magnética 90s:** una barra física estilizada cruza el tablero de izquierda a derecha (o de derecha a izquierda) en `0.55–0.75 s`, **borrando celda por celda los puntos de la escena anterior** y dejando el panal limpio, acompañada de un sonido mecánico magnético corto y satisfactorio (*shhhhk*). Acto seguido comienza a dibujarse la escena nueva.
     - **Borrado 2 — Pulso de botón LCD:** el ícono circular de borrado en la base emite un pequeño pulso, la pantalla hace un parpadeo sutil de cristal líquido (`0.25 s`) desvaneciendo el trazo viejo con *ghosting* realista mínimo, y arranca el nuevo dibujo.

### 4.3 Arquitectura Técnica del Motor de Video (`video_engine_90s`)

```mermaid
flowchart TD
    G["Guion Clínico (JSON / YAML)\nAprobado por la Nutrióloga"] --> P["Parser & Validador\n(duración, límites de texto, canon clínico)"]
    SVG["Biblioteca Vectorial SVG\n(vaso, riñón, báscula, café, leche, gotas, nodos)"] --> Q["Cuantizador Hexagonal\n(Vector -> Puntos/Celdas + Orden de Trazo)"]
    P --> R["Renderizador 2D Determinístico\n(Python: Cairo / Pillow / NumPy / OpenCV)"]
    Q --> R
    R --> T["Motor de Transiciones 90s\n(Barra Magnética Wipe / Pulso LCD)"]
    T --> OUT1["Salida 1: MP4 1080x1920 30/60fps\n(FFmpeg h264_nvenc + Audio 48kHz + Subs ASS Seguros)"]
    P --> OUT2["Salida 2: Paquete JSON Ligero (<50 KB)\nReproducible nativo en Flutter CustomPainter"]
```

#### Especificación técnica del pipeline:
- **Lenguaje y renderizado:** Python (`3.11+` / `3.13`) con `NumPy`, `Pillow`/`pycairo`, `svgpathtools` (para convertir cualquier SVG en puntos ordenados por longitud de arco para dibujo progresivo) y `FFmpeg` con aceleración `h264_nvenc`.
- **Formato declarativo de guion (`escena.json`):** cada video se define como un archivo de texto sencillo que la Nutrióloga o un asistente puede editar en minutos:
  ```json
  {
    "titulo": "mito_cafe_deshidrata",
    "tema": "lcd_oscuro",
    "resolucion": [1080, 1920],
    "fps": 30,
    "escenas": [
      {
        "id": "E01",
        "duracion_s": 6.0,
        "dibujo": "taza_cafe_nodos.svg",
        "etiqueta": "¿El café te deshidrata?",
        "subtitulo": "Muchos creen que el café no cuenta como agua.",
        "transicion_salida": "barra_magnetica_izq_der"
      },
      {
        "id": "E02",
        "duracion_s": 8.0,
        "dibujo": "comparativa_bhi_vasos.svg",
        "etiqueta": "BHI ~ 1:1 en consumidores habituales",
        "subtitulo": "En consumo habitual hidrata casi igual que el agua.",
        "transicion_salida": "pulso_lcd"
      }
    ]
  }
  ```
- **Flujo para crear íconos nuevos sin dibujar desde cero:**
  - Mantener una biblioteca reutilizable de **30–50 SVGs limpios de nutrición e hidratación** (vaso, botella, gota, báscula, reloj, sol/clima, taza de café, caja de leche, suero oral, fruta, plato, silueta humana, riñón estilizado, red de nodos, palomita/tache).
  - Cuando falte una figura nueva, se genera un line-art minimalista blanco y negro (o SVG) una sola vez, se vectoriza (`potrace` / SVG limpio) y el motor lo anima automáticamente en puntos de colores con la identidad exacta de la marca.
- **Audio y Subtítulos Blindados (lecciones aprendidas en producción real):**
  - **Voz:** pista grabada directamente por la Nutrióloga (máxima autenticidad y confianza con sus pacientes) o TTS natural sincronizado por escena.
  - **Foley retro sutil:** micro-sonidos táctiles al dibujar (trazo suave sobre pizarra), sonido magnético al deslizar la barra borrador y clic tenue en pulso LCD, mezclados a `-24` a `-28 dBFS` para no competir jamás con la voz.
  - **Masterización limpia:** `48 kHz / 24-bit` interno → `AAC 192 kbps` estéreo, limitador FFmpeg con `alimiter=level=disabled` y techo de pico `-1.5 dBFS` (**cero clipping**).
  - **Subtítulos infalibles:** archivo `.ass` con `WrapStyle: 0`, saltos manuales balanceados `≤30 caracteres/línea` y márgenes laterales amplios (`MarginL=84, MarginR=84, MarginV=190` en `1080×1920` para respetar la zona segura de TikTok/Reels/Shorts y evitar cualquier recorte).
  - **Control de calidad automatizado:** `ffprobe` verificando duración exacta de video = audio + extracción individual de frames de control (`-ss` antes de `-i`) en inicio, clímax, subtítulo más largo y transición de borrado.

### 4.4 Primer Catálogo Sugerido de Cápsulas Educativas (Listas para Grabar con la Nutrióloga)

| # | Título de la cápsula (30–45 s) | Tema visual sugerido | Módulo vinculado en App |
|---|---|---|---|
| 1 | *¿Cuánta agua necesitas realmente? (y el 20% que comes)* | Pizarra LCD Oscura | Onboarding / Meta diaria |
| 2 | *Cómo calibrar tu sudor con una báscula en casa* | Constelación Nodos Clara | Protocolo Calibración Pesaje |
| 3 | *¿El café deshidrata? Lo que dice la ciencia (BHI)* | Pizarra LCD Oscura | Catálogo de Bebidas |
| 4 | *Refresco vs. Agua: hidratación no es lo mismo que azúcar* | Constelación Nodos Clara | Semáforo Nutricional |
| 5 | *Por qué el color de la orina en el baño puede engañarte* | Pizarra LCD Oscura | Guía Segura de Orina |
| 6 | *Electrolitos sin mitos: cuándo sí sodio y por qué cuidado con el potasio* | Constelación Nodos Clara | Educación Deportiva |

---

## 5. Estructura Modular del Nuevo Proyecto (Lista para GitHub)

Diseñada desde el día uno como monorepo limpio para empezar solo con **Hidratación + Videos 90s** y conectar módulos futuros de nutrición sin rehacer la base:

```text
nutri_platform/
├── AGENTS.md                         # Contratos inmutables, reglas clínicas, legales y límites de IA (AUD-10)
├── README.md                         # Guía rápida de instalación y arquitectura
├── docs/
│   ├── especificacion_clinica.md     # Reglas fisiológicas validadas por la Nutrióloga (AUD-01..03)
│   ├── aviso_privacidad_sabg.md      # Aviso LFPDPPP 2025 + consentimiento Art. 8 + ARCO (AUD-08)
│   └── checklist_tiendas.md          # Checklist Apple 5.1.3/5.1.1 + Play Console 1:1 (AUD-09)
├── app_flutter/                      # App móvil Android-first + iOS
│   ├── lib/
│   │   ├── core/                     # Drift + SQLCipher, Outbox, Auth opcional, Consentimiento SABG
│   │   ├── features/
│   │   │   ├── hydration/            # Módulo 1 MVP: registro 1-toque, calibración pesaje, BHI, orina segura
│   │   │   ├── capsules_player/      # Módulo 2 MVP: visor de cápsulas 90s (JSON/video ligero)
│   │   │   └── _future_modules/      # Contratos preparados: meal_plan/, habits/, anthropometry/
│   └── native_widgets/               # Único código nativo MVP: WidgetKit (SwiftUI) + Jetpack Glance (Kotlin)
├── backend_supabase/
│   ├── migrations/                   # Esquema SQL append-only + políticas RLS + borrado total de cuenta
│   └── edge_functions/
│       └── weather_geohash5/         # Caché Geohash-5 (TTL 1h) -> Open-Meteo Commercial Standard
└── video_engine_90s/                 # Motor independiente de generación de videos educativos
    ├── engine/
    │   ├── hex_grid.py               # Rejilla micro-hexagonal Magna Doodle + paletas LCD / Nodos
    │   ├── stroke_animator.py        # Conversor SVG -> trazos animados punto a punto y nodos conectados
    │   ├── transitions_90s.py        # Barrido barra magnética + pulso borrado LCD
    │   └── mux_subtitles_audio.py    # FFmpeg NVENC + ASS safe-margins + master audio 48kHz
    ├── assets_svg/                   # Biblioteca vectorial reutilizable de nutrición
    ├── sfx/                          # Foley sutil de pizarra, trazo y barra magnética
    └── guiones/                      # Guiones JSON/YAML aprobados por la Nutrióloga
```

---

## 6. Gobernanza de Desarrollo con IA (`AGENTS.md` — Remediación `AUD-10`)

Para evitar deriva arquitectónica, agotamiento de cuotas o bugs silenciosos en código crítico:

1. **Modo de operación:** trabajar siempre en *Review-driven Mode* (aprobación humana antes de agregar dependencias, borrar archivos o modificar esquemas). Usar cambios incrementales pequeños para conservar cuota.
2. **Cinco zonas de revisión humana obligatoria (prohibido fusionar sin auditoría):**
   - Motor local **Drift + SQLCipher + Cola Outbox** y exclusión iCloud.
   - Código nativo **SwiftUI / Kotlin** (widgets y canales de plataforma).
   - Flujos de **permisos** (`Health Connect`, `HealthKit`, ubicación gruesa, notificaciones iOS `≤60`).
   - Toda lógica **fisiológica / numérica** (calibración pesaje, descuento 20%, límites renales, alertas rojas).
   - Flujos legales de **consentimiento expreso SABG** y **borrado total de cuenta in-app**.
3. **Respaldo de continuidad:** mantener todo el proyecto versionado en **GitHub** (ramas limpias, PRs cortos y tests automatizados) para no depender jamás de un único agente o sesión local.

---

## 7. Hoja de Ruta por Compuertas (Orden Estricto de Ejecución)

### Fase 0 — Compuerta Clínica, Legal y Prueba Visual 90s (Semanas 1–2)
- [ ] Revisión y visto bueno de la Nutrióloga sobre reglas fisiológicas (pesaje, cero `K⁺`/`Mg²⁺`, BHI 1:1 con semáforo glucémico, guía de orina con bandera roja).
- [ ] Redacción del Aviso de Privacidad LFPDPPP 2025 (**SABG**), flujo de consentimiento expreso electrónico (Art. 8) y auditoría de lenguaje no-SaMD.
- [ ] **Prototipo del Motor de Video 90s (`video_engine_90s`):** generar las primeras **2 cápsulas piloto de 30 s** (una en *Modo LCD Oscuro* y otra en *Modo Nodos Pizarra Clara*) con barra deslizadora magnética real, subtítulos seguros y voz de prueba para validar la estética con tu esposa antes de producir en serie.

### Fase 1 — Núcleo Técnico de la App y Economía Unitaria (Semanas 3–5)
- [ ] Base Flutter modular con **Drift + SQLCipher**, exclusión de respaldo iCloud y modo **local-first sin cuenta obligatoria**.
- [ ] Backend **Supabase Pro** con sincronización **Outbox append-only**, borrado total de cuenta in-app y microservicio de clima **Geohash-5 + Open-Meteo Comercial**.
- [ ] Integración segura **Health Connect / HealthKit** (en primer plano, normalización calórica en Android, guía batería Xiaomi/Samsung, ventana `≤60` alertas iOS).

### Fase 2 — MVP Funcional, Widgets y Lanzamiento Piloto con Pacientes (Semanas 6–8)
- [ ] Pantallas completas del Módulo 1 (Hidratación + Calibración por Pesaje + Semáforo Bebidas + Guía Orina) y Módulo 2 (Biblioteca de Cápsulas 90s).
- [ ] Desarrollo nativo mínimo acotado a **1 widget de registro en 1 toque** (WidgetKit SwiftUI + Jetpack Glance Kotlin).
- [ ] Validación de checklist Apple (`5.1.3(ii)`, `5.1.1(v)`, `.xcprivacy`) y Google Play (declaración 1:1 Health Connect).
- [ ] Piloto cerrado con **20–50 pacientes reales de la Nutrióloga** midiendo retención a Día 14 y Día 30 antes de abrir publicidad o tiendas masivas.

### Fase 3 — Expansión Modular Post-Validación (Solo tras superar tracción MVP)
- [ ] Módulos adicionales de consulta nutricional: plan de comidas, registro de hábitos, recetario y panel de seguimiento para la Nutrióloga.
- [ ] Evaluar wearables nativos (Apple Watch / Wear OS) solo si la métrica de retención justifica mantener bases nativas adicionales.
