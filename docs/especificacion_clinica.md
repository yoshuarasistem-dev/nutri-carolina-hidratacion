# Especificación Clínica y Fisiológica — Hidratación Consciente (`@nutriologacarolinaa`)

**Autora clínica de marca:** Carolina Abarca, Lic. en Nutrición (`Cd: 1342535`) — Enfoque No Peso-Centrista, Educación en Diabetes y Salud Hormonal.  
**Naturaleza del software:** Herramienta educativa y de acompañamiento de bienestar general (**No es Software como Dispositivo Médico — No SaMD**).

---

## 1. Principios de Alineación Clínica (`AUD-01` a `AUD-03`)

### 1.1 Metas de hidratación responsables y sin enfoque peso-centrista
- **Onboarding sin báscula ni peso corporal:** Por respeto al enfoque **No Peso-Centrista**, la app nunca solicita peso, IMC ni fotografías corporales para calcular hidratación diaria.
- **Dos modalidades base por defecto (`apps/pwa/src/lib/physiology.ts`):**
  1. **Meta sugerida en consulta con Carolina:** volumen personalizado acordado directamente entre paciente y nutrióloga (`1,200` a `4,000 mL`).
  2. **Referencia poblacional NASEM/EFSA ajustada por aporte alimentario (`-20%`):**
     - Las ingestas adecuadas totales de NASEM (`~3.7 L` hombres / `~2.7 L` mujeres) y EFSA (`~2.5 L` / `~2.0 L`) incluyen agua proveniente de frutas, verduras, caldos y guisados (~20%).
     - La app **descuenta explícitamente ese ~20%**: usa como referencia orientativa base **`2,200 mL`** (perfil referencia femenino) o **`3,000 mL`** (perfil referencia masculino) o **`2,400 mL`** (referencia neutra sin especificar), explicando siempre que es un punto de partida flexible y **no una cuota rígida**.
- **Guardrail educativo contra sobrehidratación / hiponatremia (EAH):**
  - La excreción renal máxima en reposo ronda `0.7–1.0 L/h`.
  - Si se registran más de **`850 mL` en una ventana móvil de 60 minutos**, la app muestra un recordatorio gentil: *"Tómate un respiro: beber más rápido de ~0.7–1.0 L por hora no hidrata mejor. Escucha tu sed."*
  - Refuerzo constante de **beber conforme a la sed** en actividades cotidianas y prolongadas.

### 1.2 Modo Deporte / Resistencia (Opt-in Oculto por Defecto — `AUD-01`)
- Para corredores, ciclistas o personas que entrenan en calor intenso y desean conocer su pérdida real sin usar fórmulas ciegas de sudor/sodio (cuya varianza no explicada alcanza `77%–83%` en estudios de 1,944 pruebas de sudor y errores de `25%–33%` en relojes comerciales):
  - Existe una sección colapsada y **apagada por defecto** en `Guías → Modo Deporte (opcional)`.
  - Implementa la ecuación validada por ACSM (`1 g de cambio de masa corporal ≈ 1 mL de sudor`):
    $$\text{Pérdida neta (mL)} = (\text{Peso previo kg} - \text{Peso posterior kg}) \times 1000 + \text{Líquido ingerido (mL)} - \text{Orina estimada (mL)}$$
    $$\text{Tasa estimada (L/h)} = \frac{\text{Pérdida neta (mL)}}{1000 \times (\text{Duración min} / 60)}$$
  - Sirve únicamente como referencia personal de autoconocimiento; **no prescribe miligramos de sodio ni recomienda forzar líquidos por encima de la sed**.

---

## 2. Catálogo de Bebidas y BHI (Maughan et al., *Am J Clin Nutr*, 2016)

- **Principio científico:** En la ventana aguda de 2 horas en reposo, nueve bebidas evaluadas (agua natural, agua mineral, bebida isotónica comercial, refresco regular, refresco dietético, té caliente, té helado, café negro habitual y cerveza lager ~4% ABV) **no mostraron diferencia estadísticamente significativa frente al agua (`1.00`)**.
- **Implementación en la app:**
  - Todas las bebidas hidratantes cotidianas registran **factor `1.0` (`1:1`)** en el volumen líquido diario (eliminando el mito de que el café resta agua o el refresco vale `0`).
  - Únicamente **leche** y **solución de rehidratación oral (SRO)** muestran una etiqueta informativa positiva basada en la evidencia (`Mayor retención aguda en estudios en reposo`), sin multiplicar artificialmente el total diario a 24 h.
- **Etiquetas informativas neutrales para Diabetes y Resistencia a la Insulina (sin culpa):**
  - En lugar de un "semáforo prohibido", cada bebida incluye notas prácticas de contexto metabólico (por ejemplo: *azúcares simples que conviene considerar en monitoreo de glucosa*, *cafeína ~95 mg por taza — considerar si hay sensibilidad o cercanía al descanso*, *opción sin azúcares añadidos*).

---

## 3. Electrolitos con Seguridad Clínica (`AUD-02`)

- **Prohibición estricta:** La app **no calcula ni sugiere dosis suplementarias** de **potasio (`K⁺`)** ni de **magnesio (`Mg²⁺`)**.
  - Razón clínica: la pérdida real en sudor es baja (`0.49–9.72 mg/L` Mg²⁺ y `78–313 mg/L` K⁺) y se repone con alimentación habitual; el Mg²⁺ suplementario por encima de `350 mg/día` provoca diarrea osmótica, y el K⁺ oral sin tamizaje conlleva riesgo de **hiperkalemia grave** en enfermedad renal crónica no diagnosticada o uso de **IECA / diuréticos ahorradores de potasio**.
- **Contenido en app:** Educación alimentaria basada en comida mexicana accesible (aguacate, frijoles, plátano, jitomate, verduras de hoja verde, semillas, agua natural y preparación casera sencilla en calor intenso), acompañada de una **advertencia clara** para consultar con su médica/o o nutrióloga si existe padecimiento renal, hipertensión o tratamiento farmacológico cardiovascular.

---

## 4. Guía Educativa Segura de Color de Orina (`AUD-03`)

- **3 bandas visuales propias** (no reproduce láminas con derechos de Armstrong):
  1. **Muy claro / casi transparente:** Aporte abundante o ingesta reciente rápida (recordar escuchar la sed y no forzar volumen).
  2. **Amarillo pálido (paja clara):** Rango habitual compatible con buena hidratación cotidiana.
  3. **Ámbar / amarillo concentrado:** Señal orientativa de que podría convenir sumar líquidos poco a poco durante las siguientes horas.
- **Advertencias metodológicas visibles:**
  - El agua del inodoro **diluye el tono** y la iluminación artificial/pantalla altera la percepción.
  - **Checklist de confusores comunes:** Complejo B / riboflavina (B2, amarillo neón), multivitamínicos prenatales, betabel, moras, zanahoria/carotenos, y fármacos (fenazopiridina, rifampicina, nitrofurantoína).
- **Bandera roja médica obligatoria:**
  - Si la persona observa color **marrón oscuro, "color té/cola" o rojizo sin consumo de betabel/fármacos** (especialmente tras esfuerzo físico intenso), la app muestra un **aviso destacado de valoración médica inmediata** y **prohíbe recomendar beber más agua** como solución.
