import { Maximize2, X } from 'lucide-react';
import { useState } from 'react';
import type { DiagramId } from '../lib/courseGraph.ts';

function Water20Svg() {
  return (
    <svg
      viewBox="0 0 640 280"
      className="w-full h-auto"
      role="img"
      aria-label="Comparativa: 80% bebidas y 20% agua en alimentos cotidianos descontados de la guía diaria"
    >
      <rect x="0" y="0" width="640" height="280" rx="20" fill="#FAF6F0" />
      <text x="32" y="38" fontSize="16" fontWeight="700" fill="#242024" fontFamily="Georgia, serif">
        De dónde viene tu agua diaria (Referencia NASEM / EFSA)
      </text>
      <text x="32" y="60" fontSize="12" fill="#6A5E63" fontFamily="system-ui, sans-serif">
        Ejemplo orientativo (2,700 mL totales = 2,160 mL bebidas + 540 mL comida)
      </text>

      {/* Stacked horizontal bar */}
      <rect x="32" y="88" width="460" height="58" rx="14" fill="#3DA3B5" />
      <rect x="498" y="88" width="110" height="58" rx="14" fill="#7B9652" />

      <text x="262" y="114" textAnchor="middle" fontSize="16" fontWeight="700" fill="#FFFFFF">
        ~80% Bebidas (agua, café, té...)
      </text>
      <text x="262" y="134" textAnchor="middle" fontSize="12" fill="#E9F8FA">
        ~2,200 a 3,000 mL orientativos
      </text>

      <text x="553" y="114" textAnchor="middle" fontSize="15" fontWeight="700" fill="#FFFFFF">
        ~20%
      </text>
      <text x="553" y="133" textAnchor="middle" fontSize="11" fill="#F2F9EC">
        Comida real
      </text>

      {/* Food examples connected */}
      <g fontFamily="system-ui, sans-serif" fontSize="12" fontWeight="600">
        <rect x="32" y="180" width="134" height="68" rx="14" fill="#FFFDF9" stroke="#E3D5CA" />
        <circle cx="54" cy="204" r="8" fill="#7B9652" />
        <text x="70" y="208" fill="#242024">Pepino y jícama</text>
        <text x="48" y="230" fontSize="11" fontWeight="400" fill="#6A5E63">~95% agua natural</text>

        <rect x="178" y="180" width="134" height="68" rx="14" fill="#FFFDF9" stroke="#E3D5CA" />
        <circle cx="200" cy="204" r="8" fill="#E9A825" />
        <text x="216" y="208" fill="#242024">Naranja / sandía</text>
        <text x="194" y="230" fontSize="11" fontWeight="400" fill="#6A5E63">~86–91% agua</text>

        <rect x="324" y="180" width="134" height="68" rx="14" fill="#FFFDF9" stroke="#E3D5CA" />
        <circle cx="346" cy="204" r="8" fill="#9B3653" />
        <text x="362" y="208" fill="#242024">Caldos y sopas</text>
        <text x="340" y="230" fontSize="11" fontWeight="400" fill="#6A5E63">Suman directo</text>

        <rect x="470" y="180" width="138" height="68" rx="14" fill="#FFFDF9" stroke="#E3D5CA" />
        <circle cx="492" cy="204" r="8" fill="#C498B8" />
        <text x="508" y="208" fill="#242024">Verdura y frijol</text>
        <text x="486" y="230" fontSize="11" fontWeight="400" fill="#6A5E63">Hidratan sin culpa</text>
      </g>
    </svg>
  );
}

function BhiBarsSvg() {
  const rows = [
    { label: 'Agua natural', pct: 64, tag: '1.00 (Base)', color: '#3DA3B5' },
    { label: 'Café negro habitual', pct: 62, tag: '~1:1 (Sin dif. est.)', color: '#8A6354' },
    { label: 'Té caliente / helado', pct: 65, tag: '~1:1 (Sin dif. est.)', color: '#9B3653' },
    { label: 'Refresco (en volumen)', pct: 66, tag: '~1:1 (Ojo azúcar)', color: '#E9A825' },
    { label: 'Leche / Suero Oral (SRO)', pct: 95, tag: 'Mayor retención aguda', color: '#7B9652' },
  ];

  return (
    <svg
      viewBox="0 0 640 300"
      className="w-full h-auto"
      role="img"
      aria-label="Índice de Hidratación de Bebidas (Maughan 2016): café y refresco cuentan 1:1, mientras leche y SRO destacan en retención aguda en reposo"
    >
      <rect x="0" y="0" width="640" height="300" rx="20" fill="#FAF6F0" />
      <text x="30" y="36" fontSize="16" fontWeight="700" fill="#242024" fontFamily="Georgia, serif">
        BHI en reposo (Maughan et al., AJCN 2016)
      </text>
      <text x="30" y="56" fontSize="11.5" fill="#6A5E63" fontFamily="system-ui, sans-serif">
        Todas cuentan 1:1 en tu registro diario; solo leche y SRO muestran retención aguda superior
      </text>

      {rows.map((r, i) => {
        const y = 80 + i * 41;
        const barW = Math.round((r.pct / 100) * 280);
        return (
          <g key={r.label} fontFamily="system-ui, sans-serif">
            <text x="30" y={y + 18} fontSize="12.5" fontWeight="600" fill="#242024">
              {r.label}
            </text>
            <rect x="200" y={y + 3} width="280" height="22" rx="8" fill="#EFE7DF" />
            <rect x="200" y={y + 3} width={barW} height="22" rx="8" fill={r.color} />
            <text x="490" y={y + 18} fontSize="11.5" fontWeight="700" fill="#242024">
              {r.tag}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function UrineConfoundersSvg() {
  return (
    <svg
      viewBox="0 0 640 270"
      className="w-full h-auto"
      role="img"
      aria-label="Bandas educativas de orina, confusores comunes como vitamina B2 y betabel, y bandera roja médica ante color marrón o cola"
    >
      <rect x="0" y="0" width="640" height="270" rx="20" fill="#FAF6F0" />
      <text x="30" y="36" fontSize="16" fontWeight="700" fill="#242024" fontFamily="Georgia, serif">
        Lectura segura de color de orina (no diagnóstica)
      </text>

      <rect x="30" y="56" width="136" height="68" rx="14" fill="#F3F4DE" stroke="#D5D8B8" />
      <text x="42" y="84" fontSize="12.5" fontWeight="700" fill="#242024">Muy claro</text>
      <text x="42" y="104" fontSize="11" fill="#4A4448">No fuerces más agua</text>

      <rect x="178" y="56" width="136" height="68" rx="14" fill="#EDE08A" stroke="#D4C25B" />
      <text x="190" y="84" fontSize="12.5" fontWeight="700" fill="#242024">Paja suave</text>
      <text x="190" y="104" fontSize="11" fill="#4A4448">Rango cómodo</text>

      <rect x="326" y="56" width="136" height="68" rx="14" fill="#D19A2E" stroke="#AD7B1D" />
      <text x="338" y="84" fontSize="12.5" fontWeight="700" fill="#FFFFFF">Ámbar</text>
      <text x="338" y="104" fontSize="11" fill="#FFFDF9">Suma sorbos suaves</text>

      <rect x="474" y="56" width="136" height="68" rx="14" fill="#C93B3B" />
      <text x="486" y="82" fontSize="12.5" fontWeight="700" fill="#FFFFFF">Marrón / Cola</text>
      <text x="486" y="101" fontSize="11" fill="#FFFDF9">Bandera roja:</text>
      <text x="486" y="115" fontSize="11" fontWeight="700" fill="#FFFDF9">Ir al médico hoy</text>

      <rect x="30" y="146" width="580" height="96" rx="16" fill="#FFFDF9" stroke="#E3D5CA" />
      <text x="48" y="172" fontSize="13" fontWeight="700" fill="#9B3653">
        Factores que alteran el tono sin indicar deshidratación:
      </text>
      <text x="48" y="196" fontSize="12" fill="#242024">
        • El agua de la taza del baño diluye el color · La luz artificial engaña
      </text>
      <text x="48" y="218" fontSize="12" fill="#242024">
        • Vitamina B2 / Complejo B (neón) · Betabel y moras · Fármacos (fenazopiridina)
      </text>
    </svg>
  );
}

export function CourseDiagramCard({ diagramId }: { diagramId: DiagramId }) {
  const [zoomed, setZoomed] = useState(false);

  const renderGraphic = () => {
    switch (diagramId) {
      case 'water_20_svg':
        return <Water20Svg />;
      case 'bhi_bars_svg':
        return <BhiBarsSvg />;
      case 'urine_confounders_svg':
        return <UrineConfoundersSvg />;
    }
  };

  return (
    <>
      <div className="rounded-2xl border border-[#E3D5CA] bg-[#FAF6F0] p-3 space-y-2">
        <button
          type="button"
          onClick={() => setZoomed(true)}
          className="w-full block cursor-zoom-in text-left rounded-xl overflow-hidden focus:outline-none focus:ring-2 focus:ring-[#9B3653]/40"
          title="Abrir diagrama en tamaño completo"
        >
          {renderGraphic()}
        </button>
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setZoomed(true)}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#9B3653] hover:underline cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            Ampliar diagrama
          </button>
        </div>
      </div>

      {zoomed && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setZoomed(false)}
        >
          <div
            className="w-full max-w-3xl bg-[#FAF6F0] rounded-3xl p-4 space-y-3 shadow-2xl border border-[#E3D5CA]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setZoomed(false)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#9B3653] text-white text-xs font-semibold cursor-pointer"
              >
                <X className="w-4 h-4" />
                Cerrar vista
              </button>
            </div>
            {renderGraphic()}
          </div>
        </div>
      )}
    </>
  );
}
