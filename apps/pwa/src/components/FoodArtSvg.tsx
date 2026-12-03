import { useState } from 'react';

export type FoodArtVariant = 'thumb' | 'card' | 'plate' | 'hero';

interface FoodArtProps {
  imgKey: string;
  alt?: string;
  size?: number;
  variant?: FoodArtVariant;
  className?: string;
}

interface VisualStyle {
  bg: string;
  ring: string;
  emoji: string;
  accent: string;
}

const FOOD_VISUALS: Record<string, VisualStyle> = {
  // Verduras
  espinacas: { bg: '#E3F3E4', ring: '#4CAF50', emoji: '🥬', accent: '#2E7D32' },
  brocoli: { bg: '#E2F4E3', ring: '#3E8F4C', emoji: '🥦', accent: '#2D6A36' },
  zanahoria: { bg: '#FFF0DC', ring: '#E67E22', emoji: '🥕', accent: '#D35400' },
  jitomate: { bg: '#FDE6E6', ring: '#E53935', emoji: '🍅', accent: '#C62828' },
  pepino: { bg: '#E8F7E8', ring: '#52A447', emoji: '🥒', accent: '#2E7D32' },
  calabacita: { bg: '#E7F5DC', ring: '#7CB342', emoji: '🫑', accent: '#558B2F' },
  ejotes: { bg: '#E6F5E1', ring: '#689F38', emoji: '🫛', accent: '#33691E' },
  pimiento: { bg: '#FFF0DF', ring: '#F4511E', emoji: '🫑', accent: '#BF360C' },
  nopales: { bg: '#E5F4DE', ring: '#558B2F', emoji: '🌵', accent: '#33691E' },
  champinones: { bg: '#F4EFE8', ring: '#8D6E63', emoji: '🍄', accent: '#5D4037' },
  coliflor: { bg: '#F6F4EC', ring: '#A9BC7A', emoji: '🥦', accent: '#6B7D47' },
  lechuga: { bg: '#E8F8E5', ring: '#66BB6A', emoji: '🥗', accent: '#2E7D32' },
  acelga: { bg: '#E1F2E4', ring: '#388E3C', emoji: '🥬', accent: '#1B5E20' },
  berenjena: { bg: '#F2E7F7', ring: '#7E57C2', emoji: '🍆', accent: '#4527A0' },
  cebolla: { bg: '#FBF1F6', ring: '#AB47BC', emoji: '🧅', accent: '#6A1B9A' },
  esparragos: { bg: '#E7F4DF', ring: '#689F38', emoji: '🥬', accent: '#33691E' },
  apio: { bg: '#ECFAE8', ring: '#7CB342', emoji: '🥬', accent: '#558B2F' },
  jicama: { bg: '#F9F3EC', ring: '#BCAAA4', emoji: '🥔', accent: '#6D4C41' },
  betabel: { bg: '#FAE4EC', ring: '#AD1457', emoji: '🫒', accent: '#880E4F' },
  chayote: { bg: '#ECF7E2', ring: '#8BC34A', emoji: '🍐', accent: '#558B2F' },
  // AOA & Leguminosas
  pollo: { bg: '#FDECE8', ring: '#D96B4E', emoji: '🍗', accent: '#B84A2E' },
  atun: { bg: '#E6F2FA', ring: '#2980B9', emoji: '🐟', accent: '#1A5276' },
  camarones: { bg: '#FDECE6', ring: '#E65100', emoji: '🦐', accent: '#BF360C' },
  pescado: { bg: '#E7F4FB', ring: '#0288D1', emoji: '🐟', accent: '#01579B' },
  pavo: { bg: '#FBEAEF', ring: '#C24968', emoji: '🍗', accent: '#8E2A44' },
  salmon: { bg: '#FFEBE4', ring: '#E64A19', emoji: '🍣', accent: '#BF360C' },
  carne: { bg: '#FAE4E6', ring: '#A93226', emoji: '🥩', accent: '#7B241C' },
  panela: { bg: '#FFF8E7', ring: '#D4AC0D', emoji: '🧀', accent: '#9A7D0A' },
  requeson: { bg: '#FBF9F2', ring: '#C5B37D', emoji: '🧀', accent: '#7D6E3E' },
  huevos: { bg: '#FFF7DF', ring: '#E59866', emoji: '🥚', accent: '#A04000' },
  sardinas: { bg: '#E6F1F8', ring: '#1F618D', emoji: '🐟', accent: '#154360' },
  frijoles: { bg: '#F0EAE8', ring: '#6D4C41', emoji: '🫘', accent: '#4E342E' },
  lentejas: { bg: '#F7EFE4', ring: '#A0522D', emoji: '🫘', accent: '#6E3519' },
  garbanzos: { bg: '#FBF3E0', ring: '#C08A2D', emoji: '🫘', accent: '#8A5A00' },
  // Cereales
  'tortilla-maiz': { bg: '#FFF5D9', ring: '#D4AC0D', emoji: '🫓', accent: '#9A7D0A' },
  'arroz-integral': { bg: '#F6EDE0', ring: '#A67C52', emoji: '🍚', accent: '#6E4F32' },
  'arroz-blanco': { bg: '#F8F7F2', ring: '#B0A996', emoji: '🍚', accent: '#6C6658' },
  avena: { bg: '#FBF1E1', ring: '#C08A2D', emoji: '🥣', accent: '#8A5A00' },
  quinoa: { bg: '#F8EEDC', ring: '#B78338', emoji: '🌾', accent: '#7D5821' },
  'pan-integral': { bg: '#F5E9DC', ring: '#8D6E63', emoji: '🍞', accent: '#5D4037' },
  pasta: { bg: '#FFF3DA', ring: '#E09F3E', emoji: '🍝', accent: '#A36B16' },
  'pasta-integral': { bg: '#F4E8D8', ring: '#9C6644', emoji: '🍝', accent: '#6B4226' },
  camote: { bg: '#FBECE2', ring: '#D35400', emoji: '🍠', accent: '#933B00' },
  papa: { bg: '#FBF3DF', ring: '#B7950B', emoji: '🥔', accent: '#7D6608' },
  elote: { bg: '#FFF7D6', ring: '#F1C40F', emoji: '🌽', accent: '#9A7D0A' },
  tostadas: { bg: '#FFF0D4', ring: '#D68910', emoji: '🌮', accent: '#935116' },
  salmas: { bg: '#FBF1D9', ring: '#C08A2D', emoji: '🍘', accent: '#8A5A00' },
  // Leche y grasas
  yogur: { bg: '#EAF4FC', ring: '#4E82A8', emoji: '🥛', accent: '#2C5D80' },
  'aceite-oliva': { bg: '#F1F6DF', ring: '#7A9A3E', emoji: '🫒', accent: '#556B2F' },
  'aceite-aguacate': { bg: '#EEF6DF', ring: '#7A9A3E', emoji: '🥑', accent: '#556B2F' },
  aguacate: { bg: '#EAF5E1', ring: '#558B2F', emoji: '🥑', accent: '#33691E' },
  aceitunas: { bg: '#EFF5DF', ring: '#6B8E23', emoji: '🫒', accent: '#486016' },
  nueces: { bg: '#F5ECE2', ring: '#8D6E63', emoji: '🌰', accent: '#5D4037' },
  almendras: { bg: '#F6EDE4', ring: '#A1887F', emoji: '🌰', accent: '#6D4C41' },
  pistaches: { bg: '#ECF5E1', ring: '#7CB342', emoji: '🌰', accent: '#4A7023' },
  chia: { bg: '#EDEFF2', ring: '#5D6D7E', emoji: '🌱', accent: '#34495E' },
  linaza: { bg: '#F6EDE1', ring: '#9C6B3B', emoji: '🌾', accent: '#694422' },
  'crema-cacahuate': { bg: '#FAEBD7', ring: '#C07F24', emoji: '🥜', accent: '#8A5A00' },
  cacahuates: { bg: '#FBF0DA', ring: '#C08A2D', emoji: '🥜', accent: '#8A5A00' },
  pepitas: { bg: '#EBF4DF', ring: '#689F38', emoji: '🌻', accent: '#33691E' },
  ajonjoli: { bg: '#F9F3E6', ring: '#C5B083', emoji: '🌾', accent: '#7D6A43' },
  girasol: { bg: '#FFF6D9', ring: '#D4AC0D', emoji: '🌻', accent: '#9A7D0A' },
  tahini: { bg: '#F7EFE2', ring: '#B7950B', emoji: '🥣', accent: '#7D6608' },
  // Frutas & Semaforo extras
  manzana: { bg: '#FCE6E8', ring: '#D32F2F', emoji: '🍎', accent: '#9A1F1F' },
  platano: { bg: '#FFF9DB', ring: '#FBC02D', emoji: '🍌', accent: '#9E780E' },
  fresas: { bg: '#FCE6EC', ring: '#E91E63', emoji: '🍓', accent: '#AD1457' },
  arandanos: { bg: '#E9EEF9', ring: '#3F51B5', emoji: '🫐', accent: '#283593' },
  papaya: { bg: '#FFF0E0', ring: '#FB8C00', emoji: '🍈', accent: '#E65100' },
  naranja: { bg: '#FFF1DC', ring: '#F57C00', emoji: '🍊', accent: '#BF360C' },
  mango: { bg: '#FFF3D6', ring: '#FFA000', emoji: '🥭', accent: '#E65100' },
  pera: { bg: '#EFF8DF', ring: '#8BC34A', emoji: '🍐', accent: '#558B2F' },
  kiwi: { bg: '#EAF7DE', ring: '#689F38', emoji: '🥝', accent: '#33691E' },
  sandia: { bg: '#FCE7EC', ring: '#E91E63', emoji: '🍉', accent: '#AD1457' },
  guayaba: { bg: '#FDE8EE', ring: '#D81B60', emoji: '🍈', accent: '#880E4F' },
  melon: { bg: '#FFF2DF', ring: '#FFA726', emoji: '🍈', accent: '#EF6C00' },
  uvas: { bg: '#F1E8F9', ring: '#7B1FA2', emoji: '🍇', accent: '#4A148C' },
  toronja: { bg: '#FCE8EB', ring: '#E53935', emoji: '🍊', accent: '#B71C1C' },
  pina: { bg: '#FFF7D6', ring: '#FBC02D', emoji: '🍍', accent: '#9E780E' },
  mandarina: { bg: '#FFF0DB', ring: '#FB8C00', emoji: '🍊', accent: '#E65100' },
  agua: { bg: '#E0F2FE', ring: '#0284C7', emoji: '💧', accent: '#0369A1' },
  jamaica: { bg: '#FCE7F1', ring: '#C2185B', emoji: '🌺', accent: '#880E4F' },
  refresco: { bg: '#FCEAE8', ring: '#C0392B', emoji: '🥤', accent: '#922B21' },
  dulce: { bg: '#FCEAF4', ring: '#C24968', emoji: '🍩', accent: '#8E2A44' },
  helado: { bg: '#F3EAF9', ring: '#8E24AA', emoji: '🍨', accent: '#5E1673' },
  'pan-dulce': { bg: '#FAECE0', ring: '#C07F24', emoji: '🥐', accent: '#8A5A00' },
  jugo: { bg: '#FFF0DD', ring: '#EF6C00', emoji: '🧃', accent: '#BF360C' },
};

const DEFAULT_STYLE: VisualStyle = {
  bg: '#EEF3E1',
  ring: '#8AA86B',
  emoji: '🥗',
  accent: '#56703A',
};

/**
 * Renders the local bundled real food photograph (`./foods/<imgKey>.jpg`) with zero external CDNs,
 * falling back seamlessly to an offline pastel botanical emblem if an image fails to load.
 */
export function FoodArtSvg({
  imgKey,
  alt = '',
  size = 64,
  variant = 'thumb',
  className = '',
}: FoodArtProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const s = FOOD_VISUALS[imgKey] ?? DEFAULT_STYLE;
  const photoSrc = `${import.meta.env.BASE_URL}foods/${imgKey}.jpg`;

  const wrapperSizeStyle =
    variant === 'card' || variant === 'hero'
      ? undefined
      : { width: size, height: size };

  const variantClasses: Record<FoodArtVariant, string> = {
    thumb: 'rounded-2xl border-2 border-[#FFFEFA] shadow-xs',
    card: 'w-full h-32 sm:h-36 rounded-[14px] border border-[#EFE7D6] shadow-xs',
    plate: 'rounded-[13px] border-2 border-white shadow-md',
    hero: 'w-48 h-36 sm:w-56 sm:h-40 rounded-[20px] border-4 border-[#FFFEFA] shadow-md mx-auto',
  };

  if (!imgFailed) {
    return (
      <div
        className={`relative overflow-hidden shrink-0 bg-[#EFE7D6] ${variantClasses[variant]} ${className}`}
        style={wrapperSizeStyle}
      >
        <img
          src={photoSrc}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover block select-none"
        />
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center justify-center shrink-0 relative overflow-hidden ${variantClasses[variant]} ${className}`}
      style={{
        ...wrapperSizeStyle,
        background: `radial-gradient(circle at 30% 25%, #FFFFFF 0%, ${s.bg} 78%)`,
        borderColor: `${s.ring}55`,
        boxShadow: `0 6px 14px ${s.ring}22`,
      }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 64 64"
        className="absolute inset-0 w-full h-full pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="32" cy="32" r="24" fill="none" stroke={s.ring} strokeOpacity="0.22" strokeWidth="2" strokeDasharray="4 4" />
        <circle cx="52" cy="14" r="5" fill={s.ring} fillOpacity="0.16" />
      </svg>
      <span
        style={{ fontSize: variant === 'card' || variant === 'hero' ? 44 : Math.round(size * 0.5) }}
        className="relative z-10 leading-none select-none"
      >
        {s.emoji}
      </span>
    </div>
  );
}
