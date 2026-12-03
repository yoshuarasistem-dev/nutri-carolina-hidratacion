interface NutriaProps {
  className?: string;
  waving?: boolean;
  variant?: 'coach' | 'scene';
  moodLabel?: string;
}

/**
 * Carolina's signature Nutria mascot rendered natively as lightweight offline SVG.
 */
export function NutriaSvg({
  className = 'w-24 h-24',
  waving = false,
  variant = 'coach',
}: NutriaProps) {
  if (variant === 'scene') {
    return (
      <svg
        viewBox="0 0 600 320"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        role="img"
        aria-label="La nutria junto al río al amanecer con su batita rosa y gorro verde"
      >
        <rect width="600" height="320" rx="22" fill="#FDE3C8" />
        <circle cx="520" cy="50" r="28" fill="#F6C453" />
        <g stroke="#F6C453" strokeWidth="5" strokeLinecap="round">
          <line x1="520" y1="8" x2="520" y2="16" />
          <line x1="520" y1="84" x2="520" y2="92" />
          <line x1="478" y1="50" x2="486" y2="50" />
          <line x1="554" y1="50" x2="562" y2="50" />
        </g>
        <ellipse cx="120" cy="54" rx="54" ry="18" fill="#FFFDF9" />
        <ellipse cx="300" cy="36" rx="44" ry="15" fill="#FFFDF9" />
        <rect x="56" y="155" width="18" height="82" fill="#8D6E63" />
        <circle cx="65" cy="126" r="44" fill="#7A9B7E" />
        <circle cx="35" cy="154" r="28" fill="#7A9B7E" />
        <circle cx="95" cy="154" r="28" fill="#7A9B7E" />
        <path
          d="M0 215 Q150 202 300 215 T600 215 L600 268 Q450 282 300 268 T0 268 Z"
          fill="#BFE3F0"
        />
        <path
          d="M40 236 Q120 228 200 236"
          stroke="#8FC7DE"
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
        />
        <rect y="264" width="600" height="56" rx="0" fill="#BFE3A0" />
        <circle cx="90" cy="290" r="6" fill="#C24968" />
        <circle cx="150" cy="300" r="5" fill="#F6C453" />
        <circle cx="480" cy="292" r="6" fill="#FFFFFF" />
        <circle cx="535" cy="300" r="5" fill="#C24968" />

        <g transform="translate(0,-20)">
          <ellipse cx="386" cy="276" rx="44" ry="16" fill="#7B5E52" transform="rotate(-24 386 276)" />
          <ellipse cx="300" cy="246" rx="62" ry="74" fill="#8D6E63" />
          <ellipse cx="300" cy="264" rx="40" ry="52" fill="#F5E6C8" />
          <path
            d="M300,178 C262,178 240,208 240,246 C240,284 266,310 300,310 C334,310 360,284 360,246 C360,208 338,178 300,178 Z"
            fill="#F2A7C3"
          />
          <path d="M272,188 L300,234 L328,188 Z" fill="#F5E6C8" />
          <rect x="244" y="272" width="112" height="15" rx="7.5" fill="#D97AA6" />
          <circle cx="300" cy="280" r="7" fill="#C24968" />
          <ellipse cx="272" cy="320" rx="16" ry="9" fill="#7B5E52" />
          <ellipse cx="328" cy="320" rx="16" ry="9" fill="#7B5E52" />
          <ellipse cx="242" cy="256" rx="12" ry="20" fill="#8D6E63" transform="rotate(14 242 256)" />
          <ellipse cx="358" cy="256" rx="12" ry="20" fill="#8D6E63" transform="rotate(-14 358 256)" />
          <circle cx="256" cy="96" r="13" fill="#8D6E63" />
          <circle cx="256" cy="96" r="6" fill="#F5E6C8" />
          <circle cx="344" cy="96" r="13" fill="#8D6E63" />
          <circle cx="344" cy="96" r="6" fill="#F5E6C8" />
          <circle cx="300" cy="138" r="50" fill="#8D6E63" />
          <path d="M250 108 Q252 55 300 52 Q348 55 350 108 Q326 90 300 90 Q274 90 250 108 Z" fill="#2F5D33" />
          <circle cx="300" cy="36" r="9" fill="#fff" stroke="#2F5D33" strokeWidth="2" />
          <ellipse cx="300" cy="156" rx="34" ry="22" fill="#F5E6C8" />
          <ellipse cx="300" cy="146" rx="9" ry="6.5" fill="#5D4037" />
          <path d="M292 162 q8 6 16 0" stroke="#5D4037" strokeWidth="3" fill="none" strokeLinecap="round" />
          <ellipse cx="276" cy="130" rx="8" ry="11" fill="#5D4037" />
          <circle cx="279" cy="126" r="2.5" fill="#fff" />
          <ellipse cx="324" cy="130" rx="8" ry="11" fill="#5D4037" />
          <circle cx="327" cy="126" r="2.5" fill="#fff" />
        </g>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 120 132"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} ${waving ? 'animate-otter' : ''}`}
      role="img"
      aria-label="Mascota nutria nutrióloga"
    >
      <ellipse cx="60" cy="123" rx="30" ry="6" fill="#000" opacity="0.12" />
      <ellipse cx="30" cy="110" rx="18" ry="8" fill="#7B5E52" transform="rotate(-28 30 110)" />
      <ellipse cx="46" cy="118" rx="11" ry="6" fill="#7B5E52" />
      <ellipse cx="74" cy="118" rx="11" ry="6" fill="#7B5E52" />
      <ellipse cx="60" cy="90" rx="28" ry="34" fill="#8D6E63" />
      <ellipse cx="60" cy="96" rx="17" ry="23" fill="#F5E6C8" />
      <path
        d="M60,58 C44,58 34,71 34,90 C34,109 46,120 60,120 C74,120 86,109 86,90 C86,71 76,58 60,58 Z"
        fill="#F2A7C3"
      />
      <path d="M48,66 L60,86 L72,66 Z" fill="#F5E6C8" />
      <rect x="36" y="98" width="48" height="7" rx="3.5" fill="#D97AA6" />
      <circle cx="60" cy="101.5" r="3.5" fill="#C24968" />
      <ellipse cx="34" cy="92" rx="7" ry="14" fill="#8D6E63" transform="rotate(18 34 92)" />
      <ellipse cx="89" cy="68" rx="7" ry="15" fill="#8D6E63" transform="rotate(-35 89 68)" />
      <circle cx="97" cy="54" r="6.5" fill="#8D6E63" />
      <circle cx="60" cy="43" r="25" fill="#8D6E63" />
      <circle cx="38" cy="25" r="8" fill="#8D6E63" />
      <circle cx="38" cy="25" r="4" fill="#F5E6C8" />
      <circle cx="82" cy="25" r="8" fill="#8D6E63" />
      <circle cx="82" cy="25" r="4" fill="#F5E6C8" />
      <path d="M35,35 Q37,14 60,14 Q83,14 85,35 Q73,26 60,26 Q47,26 35,35 Z" fill="#2F5D33" />
      <circle cx="60" cy="7" r="4.5" fill="#fff" stroke="#2F5D33" strokeWidth="1.5" />
      <ellipse cx="60" cy="52" rx="15" ry="10" fill="#F5E6C8" />
      <ellipse cx="60" cy="48" rx="4.5" ry="3.5" fill="#5D4037" />
      <path d="M55,55 q5,4 10,0" stroke="#5D4037" strokeWidth="2" fill="none" strokeLinecap="round" />
      <ellipse cx="47" cy="40" rx="4.5" ry="6" fill="#5D4037" />
      <circle cx="48.5" cy="38" r="1.5" fill="#fff" />
      <ellipse cx="73" cy="40" rx="4.5" ry="6" fill="#5D4037" />
      <circle cx="74.5" cy="38" r="1.5" fill="#fff" />
    </svg>
  );
}
