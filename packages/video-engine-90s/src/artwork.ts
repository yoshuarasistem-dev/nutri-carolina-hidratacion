import type {
  ArtworkComposition,
  ArtworkId,
  PerforatedNode,
  Point2D,
  VectorStroke,
} from './types.ts';

function arcPoints(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  startRad: number,
  endRad: number,
  steps = 28,
): Point2D[] {
  const pts: Point2D[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = startRad + ((endRad - startRad) * i) / steps;
    pts.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry });
  }
  return pts;
}

function dropletPoints(cx: number, cy: number, w: number, h: number): Point2D[] {
  const pts: Point2D[] = [];
  const top = { x: cx, y: cy - h * 0.55 };
  const steps = 32;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = -Math.PI / 2 + t * Math.PI * 2;
    const pinch = t < 0.18 || t > 0.82 ? 0.38 : 1;
    const px = cx + Math.sin(t * Math.PI * 2) * (w * 0.52) * pinch;
    const py =
      t === 0 || t === 1
        ? top.y
        : cy + (0.45 - Math.cos(ang)) * (h * 0.38);
    pts.push({ x: px, y: py });
  }
  return pts;
}

function spokeNetwork(
  cx: number,
  cy: number,
  nodesInput: Array<{
    x: number;
    y: number;
    r: number;
    colorKey: PerforatedNode['colorKey'];
    label?: string;
    pulse?: boolean;
  }>,
  centerColor: PerforatedNode['colorKey'],
  centerLabel?: string,
): { strokes: VectorStroke[]; nodes: PerforatedNode[] } {
  const strokes: VectorStroke[] = [];
  const nodes: PerforatedNode[] = [
    {
      x: cx,
      y: cy,
      radius: 0.055,
      holeRatio: 0.32,
      colorKey: centerColor,
      appearAt: 0.05,
      label: centerLabel,
      pulse: true,
    },
  ];

  nodesInput.forEach((n, idx) => {
    const start = 0.1 + idx * 0.08;
    const end = Math.min(0.85, start + 0.18);
    strokes.push({
      points: [
        { x: cx, y: cy },
        { x: n.x, y: n.y },
      ],
      colorKey: n.colorKey,
      width: 4,
      dotSpacing: 16,
      appearStart: start,
      appearEnd: end,
    });
    nodes.push({
      x: n.x,
      y: n.y,
      radius: n.r,
      holeRatio: 0.34,
      colorKey: n.colorKey,
      appearAt: end,
      label: n.label,
      pulse: n.pulse,
    });
  });

  return { strokes, nodes };
}

function buildWaterFood20(variant: number): ArtworkComposition {
  if (variant === 0) {
    // Escena 1: NASEM total vs 80% bebidas + 20% alimentos
    const net = spokeNetwork(
      0.5,
      0.52,
      [
        { x: 0.24, y: 0.28, r: 0.044, colorKey: 'teal', label: '80% Bebidas', pulse: true },
        { x: 0.76, y: 0.28, r: 0.044, colorKey: 'sage', label: '20% Comida', pulse: true },
        { x: 0.22, y: 0.72, r: 0.036, colorKey: 'mustard', label: 'Frutas' },
        { x: 0.78, y: 0.72, r: 0.036, colorKey: 'berry', label: 'Caldos' },
        { x: 0.5, y: 0.2, r: 0.032, colorKey: 'mauve', label: 'Verduras' },
      ],
      'ink',
      '100%',
    );
    net.strokes.push({
      points: arcPoints(0.5, 0.52, 0.34, 0.3, 0, Math.PI * 2, 48),
      colorKey: 'teal',
      width: 3.5,
      dotSpacing: 18,
      dashed: true,
      appearStart: 0.55,
      appearEnd: 0.92,
    });
    return {
      strokes: net.strokes,
      nodes: net.nodes,
      badges: [
        { x: 0.5, y: 0.89, text: 'Tu plato también hidrata', tone: 'sage', appearAt: 0.75 },
      ],
    };
  }

  if (variant === 1) {
    // Escena 2: Vaso geométrico al 80% + gotas
    const strokes: VectorStroke[] = [
      {
        points: [
          { x: 0.34, y: 0.24 },
          { x: 0.38, y: 0.76 },
          { x: 0.62, y: 0.76 },
          { x: 0.66, y: 0.24 },
          { x: 0.34, y: 0.24 },
        ],
        colorKey: 'ink',
        width: 5,
        dotSpacing: 15,
        appearStart: 0.02,
        appearEnd: 0.4,
      },
      {
        points: [
          { x: 0.365, y: 0.44 },
          { x: 0.43, y: 0.41 },
          { x: 0.5, y: 0.44 },
          { x: 0.57, y: 0.41 },
          { x: 0.635, y: 0.44 },
        ],
        colorKey: 'teal',
        width: 5,
        dotSpacing: 14,
        appearStart: 0.38,
        appearEnd: 0.68,
        pulseAmp: 0.012,
      },
      {
        points: [
          { x: 0.68, y: 0.34 },
          { x: 0.78, y: 0.34 },
        ],
        colorKey: 'berry',
        width: 3.5,
        appearStart: 0.65,
        appearEnd: 0.82,
      },
    ];
    return {
      strokes,
      nodes: [
        { x: 0.24, y: 0.36, radius: 0.036, colorKey: 'sage', appearAt: 0.5, label: 'Pepino' },
        { x: 0.22, y: 0.58, radius: 0.036, colorKey: 'mustard', appearAt: 0.62, label: 'Naranja' },
        { x: 0.79, y: 0.34, radius: 0.044, colorKey: 'teal', appearAt: 0.78, label: '~2.2–3.0 L', pulse: true },
        { x: 0.78, y: 0.6, radius: 0.036, colorKey: 'mauve', appearAt: 0.85, label: 'Sopa' },
      ],
      badges: [
        { x: 0.5, y: 0.89, text: 'Meta base descontando ~20% comida', tone: 'teal', appearAt: 0.82 },
      ],
      animatedDrops: [
        { x: 0.5, yStart: 0.14, yEnd: 0.39, phaseOffset: 0, colorKey: 'teal' },
      ],
    };
  }

  if (variant === 2) {
    // Escena 3: Cero culpa y escuchar la sed
    const strokes: VectorStroke[] = [
      {
        points: dropletPoints(0.5, 0.45, 0.24, 0.34),
        colorKey: 'teal',
        width: 5,
        dotSpacing: 14,
        appearStart: 0.05,
        appearEnd: 0.52,
      },
      {
        points: arcPoints(0.5, 0.48, 0.26, 0.24, Math.PI * 0.15, Math.PI * 0.85, 24),
        colorKey: 'sage',
        width: 4,
        dotSpacing: 16,
        appearStart: 0.48,
        appearEnd: 0.8,
      },
    ];
    return {
      strokes,
      nodes: [
        { x: 0.24, y: 0.45, radius: 0.038, colorKey: 'berry', appearAt: 0.4, label: 'Sin culpa' },
        { x: 0.76, y: 0.45, radius: 0.038, colorKey: 'mustard', appearAt: 0.55, label: 'Con tu sed' },
        { x: 0.5, y: 0.76, radius: 0.042, colorKey: 'sage', appearAt: 0.72, label: 'Paso a paso', pulse: true },
      ],
      badges: [
        { x: 0.5, y: 0.9, text: 'No es cuota rígida ni examen', tone: 'berry', appearAt: 0.8 },
      ],
    };
  }

  // Escena 4: Guardrail renal suave (no forzar >0.85 L/h)
  const strokes: VectorStroke[] = [
    {
      points: [
        { x: 0.2, y: 0.68 },
        { x: 0.42, y: 0.44 },
        { x: 0.65, y: 0.44 },
        { x: 0.82, y: 0.44 },
      ],
      colorKey: 'teal',
      width: 5,
      dotSpacing: 15,
      appearStart: 0.05,
      appearEnd: 0.65,
    },
    {
      points: [
        { x: 0.2, y: 0.32 },
        { x: 0.82, y: 0.32 },
      ],
      colorKey: 'mustard',
      width: 3.5,
      dashed: true,
      appearStart: 0.55,
      appearEnd: 0.88,
    },
  ];
  return {
    strokes,
    nodes: [
      { x: 0.2, y: 0.68, radius: 0.032, colorKey: 'sage', appearAt: 0.12, label: 'Sorbos' },
      { x: 0.42, y: 0.44, radius: 0.038, colorKey: 'teal', appearAt: 0.4, label: 'Ritmo' },
      { x: 0.76, y: 0.32, radius: 0.04, colorKey: 'mustard', appearAt: 0.72, label: '~0.7-1 L/h', pulse: true },
    ],
    badges: [
      { x: 0.5, y: 0.88, text: 'Constancia tranquila gana', tone: 'teal', appearAt: 0.8 },
    ],
  };
}

function buildCoffeeBhi(variant: number): ArtworkComposition {
  if (variant === 0) {
    // Taza de café con ondas de vapor
    const strokes: VectorStroke[] = [
      {
        points: [
          { x: 0.32, y: 0.38 },
          { x: 0.35, y: 0.68 },
          { x: 0.62, y: 0.68 },
          { x: 0.65, y: 0.38 },
          { x: 0.32, y: 0.38 },
        ],
        colorKey: 'ink',
        width: 5,
        dotSpacing: 15,
        appearStart: 0.05,
        appearEnd: 0.45,
      },
      {
        points: arcPoints(0.64, 0.51, 0.08, 0.09, -Math.PI / 2, Math.PI / 2, 18),
        colorKey: 'berry',
        width: 5,
        dotSpacing: 12,
        appearStart: 0.42,
        appearEnd: 0.62,
      },
      {
        points: [
          { x: 0.42, y: 0.31 },
          { x: 0.39, y: 0.24 },
          { x: 0.44, y: 0.18 },
        ],
        colorKey: 'mustard',
        width: 4,
        dotSpacing: 12,
        appearStart: 0.55,
        appearEnd: 0.8,
        pulseAmp: 0.01,
      },
      {
        points: [
          { x: 0.54, y: 0.31 },
          { x: 0.51, y: 0.24 },
          { x: 0.56, y: 0.18 },
        ],
        colorKey: 'teal',
        width: 4,
        dotSpacing: 12,
        appearStart: 0.6,
        appearEnd: 0.85,
        pulseAmp: 0.01,
      },
    ];
    return {
      strokes,
      nodes: [
        { x: 0.48, y: 0.53, radius: 0.044, colorKey: 'mustard', appearAt: 0.72, label: '¿Resta?', pulse: true },
      ],
      badges: [
        { x: 0.5, y: 0.87, text: 'Mito muy común en consulta', tone: 'mustard', appearAt: 0.75 },
      ],
    };
  }

  if (variant === 1) {
    // Balanza 1:1 Agua vs Café (Maughan 2016)
    const strokes: VectorStroke[] = [
      {
        points: [
          { x: 0.5, y: 0.24 },
          { x: 0.5, y: 0.72 },
        ],
        colorKey: 'ink',
        width: 4.5,
        appearStart: 0.05,
        appearEnd: 0.35,
      },
      {
        points: [
          { x: 0.22, y: 0.42 },
          { x: 0.78, y: 0.42 },
        ],
        colorKey: 'teal',
        width: 5,
        dotSpacing: 15,
        appearStart: 0.3,
        appearEnd: 0.65,
      },
      {
        points: [
          { x: 0.34, y: 0.72 },
          { x: 0.66, y: 0.72 },
        ],
        colorKey: 'ink',
        width: 4.5,
        appearStart: 0.5,
        appearEnd: 0.7,
      },
    ];
    return {
      strokes,
      nodes: [
        { x: 0.24, y: 0.42, radius: 0.05, colorKey: 'teal', appearAt: 0.62, label: 'Agua 1:1', pulse: true },
        { x: 0.76, y: 0.42, radius: 0.05, colorKey: 'mustard', appearAt: 0.72, label: 'Café 1:1', pulse: true },
        { x: 0.5, y: 0.42, radius: 0.04, colorKey: 'sage', appearAt: 0.82, label: 'BHI' },
      ],
      badges: [
        { x: 0.5, y: 0.88, text: 'Maughan 2016: sin diferencia significativa', tone: 'teal', appearAt: 0.78 },
      ],
    };
  }

  if (variant === 2) {
    // Leche y SRO destacan en retención aguda
    const net = spokeNetwork(
      0.5,
      0.46,
      [
        { x: 0.26, y: 0.32, r: 0.048, colorKey: 'teal', label: 'Leche', pulse: true },
        { x: 0.74, y: 0.32, r: 0.048, colorKey: 'sage', label: 'Suero SRO', pulse: true },
        { x: 0.3, y: 0.68, r: 0.036, colorKey: 'mustard', label: 'Té 1:1' },
        { x: 0.7, y: 0.68, r: 0.036, colorKey: 'mauve', label: 'Agua 1:1' },
      ],
      'berry',
      'Retención',
    );
    return {
      strokes: net.strokes,
      nodes: net.nodes,
      badges: [
        { x: 0.5, y: 0.88, text: 'Leche y SRO retienen un poco más', tone: 'sage', appearAt: 0.75 },
      ],
    };
  }

  // Escena 4: Contexto de cafeína y sueño
  const strokes: VectorStroke[] = [
    {
      points: arcPoints(0.5, 0.48, 0.25, 0.25, -Math.PI * 0.6, Math.PI * 0.75, 36),
      colorKey: 'mauve',
      width: 5,
      dotSpacing: 15,
      appearStart: 0.06,
      appearEnd: 0.58,
    },
  ];
  return {
    strokes,
    nodes: [
      { x: 0.3, y: 0.36, radius: 0.04, colorKey: 'mustard', appearAt: 0.45, label: 'Mañana' },
      { x: 0.68, y: 0.62, radius: 0.042, colorKey: 'teal', appearAt: 0.68, label: 'Descanso', pulse: true },
    ],
    badges: [
      { x: 0.5, y: 0.88, text: 'Tu taza matutina sí suma agua', tone: 'berry', appearAt: 0.78 },
    ],
  };
}

function buildGlucoseNodes(variant: number): ArtworkComposition {
  const palettes: Array<Array<{ x: number; y: number; r: number; colorKey: PerforatedNode['colorKey']; label: string }>> = [
    [
      { x: 0.24, y: 0.28, r: 0.044, colorKey: 'teal', label: 'Agua' },
      { x: 0.76, y: 0.28, r: 0.044, colorKey: 'mustard', label: 'Refresco' },
      { x: 0.26, y: 0.7, r: 0.038, colorKey: 'sage', label: 'Té sin azúcar' },
      { x: 0.74, y: 0.7, r: 0.038, colorKey: 'berry', label: 'Jugo' },
    ],
    [
      { x: 0.24, y: 0.34, r: 0.048, colorKey: 'teal', label: 'Hidrata 1:1' },
      { x: 0.76, y: 0.34, r: 0.048, colorKey: 'mustard', label: 'Azúcares' },
      { x: 0.5, y: 0.72, r: 0.044, colorKey: 'sage', label: 'Sin culpa' },
    ],
    [
      { x: 0.24, y: 0.3, r: 0.04, colorKey: 'sage', label: 'Jamaica' },
      { x: 0.76, y: 0.3, r: 0.04, colorKey: 'teal', label: 'Mineral' },
      { x: 0.5, y: 0.73, r: 0.044, colorKey: 'berry', label: 'Tu glucosa' },
    ],
    [
      { x: 0.25, y: 0.4, r: 0.042, colorKey: 'berry', label: 'Más opciones' },
      { x: 0.75, y: 0.4, r: 0.042, colorKey: 'sage', label: 'Disfrutar' },
      { x: 0.5, y: 0.74, r: 0.045, colorKey: 'teal', label: 'Equilibrio' },
    ],
  ];
  const chosen = palettes[variant % palettes.length];
  const net = spokeNetwork(0.5, 0.48, chosen, 'ink', variant === 1 ? '2 Datos' : 'Contexto');
  const badgeTexts = [
    'Hidratación y azúcar son ejes distintos',
    'Un refresco hidrata, pero suma azúcar rápido',
    'En diabetes/RI conviene mirar ambas pistas',
    'Sumar opciones que disfrutes cada día',
  ];
  return {
    strokes: net.strokes,
    nodes: net.nodes,
    badges: [
      {
        x: 0.5,
        y: 0.89,
        text: badgeTexts[variant % badgeTexts.length],
        tone: variant === 1 ? 'mustard' : 'berry',
        appearAt: 0.76,
      },
    ],
  };
}

function buildUrineGuide(variant: number): ArtworkComposition {
  if (variant === 0) {
    // 3 bandas educativas propias
    const strokes: VectorStroke[] = [
      { points: [{ x: 0.22, y: 0.28 }, { x: 0.78, y: 0.28 }], colorKey: 'teal', width: 12, appearStart: 0.08, appearEnd: 0.34 },
      { points: [{ x: 0.22, y: 0.46 }, { x: 0.78, y: 0.46 }], colorKey: 'sage', width: 12, appearStart: 0.3, appearEnd: 0.56 },
      { points: [{ x: 0.22, y: 0.64 }, { x: 0.78, y: 0.64 }], colorKey: 'mustard', width: 12, appearStart: 0.52, appearEnd: 0.78 },
    ];
    return {
      strokes,
      nodes: [
        { x: 0.22, y: 0.28, radius: 0.036, colorKey: 'teal', appearAt: 0.2, label: 'Muy claro' },
        { x: 0.22, y: 0.46, radius: 0.036, colorKey: 'sage', appearAt: 0.45, label: 'Paja suave', pulse: true },
        { x: 0.22, y: 0.64, radius: 0.036, colorKey: 'mustard', appearAt: 0.7, label: 'Ámbar' },
      ],
      badges: [
        { x: 0.5, y: 0.88, text: 'Referencia orientativa, nunca diagnóstico', tone: 'teal', appearAt: 0.8 },
      ],
    };
  }

  if (variant === 1) {
    // Dilución en inodoro + luz
    const strokes: VectorStroke[] = [
      { points: arcPoints(0.5, 0.46, 0.26, 0.18, 0, Math.PI * 2, 36), colorKey: 'teal', width: 4.5, dotSpacing: 15, appearStart: 0.06, appearEnd: 0.5 },
      { points: [{ x: 0.5, y: 0.17 }, { x: 0.5, y: 0.35 }], colorKey: 'mustard', width: 4, dashed: true, appearStart: 0.45, appearEnd: 0.75 },
    ];
    return {
      strokes,
      nodes: [
        { x: 0.5, y: 0.46, radius: 0.048, colorKey: 'teal', appearAt: 0.5, label: 'Agua taza', pulse: true },
        { x: 0.24, y: 0.64, radius: 0.036, colorKey: 'mustard', appearAt: 0.68, label: 'Luz baño' },
        { x: 0.76, y: 0.64, radius: 0.036, colorKey: 'mauve', appearAt: 0.75, label: 'Pantalla' },
      ],
      badges: [
        { x: 0.5, y: 0.88, text: 'El agua del baño aclara el tono real', tone: 'mustard', appearAt: 0.8 },
      ],
    };
  }

  if (variant === 2) {
    // Confusores (B2, betabel, fármacos)
    const net = spokeNetwork(
      0.5,
      0.48,
      [
        { x: 0.24, y: 0.3, r: 0.042, colorKey: 'mustard', label: 'Vitamina B2', pulse: true },
        { x: 0.76, y: 0.3, r: 0.042, colorKey: 'berry', label: 'Betabel', pulse: true },
        { x: 0.5, y: 0.74, r: 0.042, colorKey: 'mauve', label: 'Fármacos' },
      ],
      'ink',
      'Confusores',
    );
    return {
      strokes: net.strokes,
      nodes: net.nodes,
      badges: [
        { x: 0.5, y: 0.89, text: 'Tiñen el color aunque estés bien hidratado', tone: 'berry', appearAt: 0.76 },
      ],
    };
  }

  // Bandera roja médica: marrón / cola -> NO beber de más, acudir a valoración
  const strokes: VectorStroke[] = [
    {
      points: [
        { x: 0.5, y: 0.22 },
        { x: 0.24, y: 0.68 },
        { x: 0.76, y: 0.68 },
        { x: 0.5, y: 0.22 },
      ],
      colorKey: 'alert',
      width: 6,
      dotSpacing: 14,
      appearStart: 0.05,
      appearEnd: 0.6,
    },
    {
      points: [
        { x: 0.5, y: 0.38 },
        { x: 0.5, y: 0.54 },
      ],
      colorKey: 'alert',
      width: 6,
      appearStart: 0.55,
      appearEnd: 0.78,
    },
  ];
  return {
    strokes,
    nodes: [
      { x: 0.5, y: 0.61, radius: 0.025, colorKey: 'alert', appearAt: 0.78, pulse: true },
    ],
    badges: [
      { x: 0.5, y: 0.87, text: 'Tono marrón/cola: acudir a valoración médica', tone: 'alert', appearAt: 0.72 },
    ],
  };
}

function buildElectrolytesFoods(variant: number): ArtworkComposition {
  const configs: Array<Array<{ x: number; y: number; r: number; colorKey: PerforatedNode['colorKey']; label: string }>> = [
    [
      { x: 0.24, y: 0.3, r: 0.044, colorKey: 'sage', label: 'Aguacate' },
      { x: 0.76, y: 0.3, r: 0.044, colorKey: 'mustard', label: 'Plátano' },
      { x: 0.24, y: 0.68, r: 0.04, colorKey: 'berry', label: 'Frijoles' },
      { x: 0.76, y: 0.68, r: 0.04, colorKey: 'teal', label: 'Verduras' },
    ],
    [
      { x: 0.25, y: 0.32, r: 0.044, colorKey: 'teal', label: 'Sudor: Sodio' },
      { x: 0.75, y: 0.32, r: 0.04, colorKey: 'sage', label: 'Dieta: K⁺/Mg²⁺' },
      { x: 0.5, y: 0.72, r: 0.042, colorKey: 'mustard', label: 'Sin pastillas' },
    ],
    [
      { x: 0.24, y: 0.35, r: 0.042, colorKey: 'alert', label: 'Riñón / PA' },
      { x: 0.76, y: 0.35, r: 0.042, colorKey: 'alert', label: 'Fármacos' },
      { x: 0.5, y: 0.72, r: 0.046, colorKey: 'teal', label: 'Tu médica/o' },
    ],
    [
      { x: 0.25, y: 0.32, r: 0.042, colorKey: 'teal', label: 'Agua fresca' },
      { x: 0.75, y: 0.32, r: 0.042, colorKey: 'sage', label: 'Comida real' },
      { x: 0.5, y: 0.72, r: 0.044, colorKey: 'berry', label: 'Suficiente' },
    ],
  ];
  const net = spokeNetwork(0.5, 0.48, configs[variant % configs.length], 'ink', 'Balance');
  const notes = [
    'La comida diaria aporta potasio y magnesio',
    'En sudor se pierde sobre todo agua y sodio',
    'Evitar suplementar K⁺/Mg²⁺ sin revisión médica',
    'Hidratación práctica y segura cada día',
  ];
  return {
    strokes: net.strokes,
    nodes: net.nodes,
    badges: [
      {
        x: 0.5,
        y: 0.89,
        text: notes[variant % notes.length],
        tone: variant === 2 ? 'alert' : 'sage',
        appearAt: 0.75,
      },
    ],
  };
}

function buildThirstHeat(variant: number): ArtworkComposition {
  if (variant === 0) {
    // Sol y ondas térmicas
    const strokes: VectorStroke[] = [
      { points: arcPoints(0.5, 0.42, 0.14, 0.14, 0, Math.PI * 2, 32), colorKey: 'mustard', width: 5, dotSpacing: 13, appearStart: 0.05, appearEnd: 0.45 },
      { points: [{ x: 0.22, y: 0.64 }, { x: 0.36, y: 0.59 }, { x: 0.5, y: 0.64 }, { x: 0.64, y: 0.59 }, { x: 0.78, y: 0.64 }], colorKey: 'coral', width: 4.5, dotSpacing: 14, appearStart: 0.4, appearEnd: 0.82 },
    ];
    return {
      strokes,
      nodes: [
        { x: 0.5, y: 0.42, radius: 0.045, colorKey: 'mustard', appearAt: 0.35, label: 'Calor', pulse: true },
        { x: 0.24, y: 0.26, radius: 0.03, colorKey: 'teal', appearAt: 0.65, label: 'Sombra' },
        { x: 0.76, y: 0.26, radius: 0.03, colorKey: 'teal', appearAt: 0.72, label: 'Pausas' },
      ],
      badges: [
        { x: 0.5, y: 0.88, text: 'En días cálidos ofrece agua más seguido', tone: 'mustard', appearAt: 0.78 },
      ],
    };
  }

  return buildWaterFood20(variant === 1 ? 2 : variant === 2 ? 3 : 1);
}

export function getArtworkComposition(id: ArtworkId, variant: number): ArtworkComposition {
  switch (id) {
    case 'water_food_20':
      return buildWaterFood20(variant);
    case 'coffee_bhi_balance':
      return buildCoffeeBhi(variant);
    case 'glucose_hydration_nodes':
      return buildGlucoseNodes(variant);
    case 'urine_toilet_confounders':
      return buildUrineGuide(variant);
    case 'electrolytes_foods':
      return buildElectrolytesFoods(variant);
    case 'thirst_heat_wave':
      return buildThirstHeat(variant);
  }
}
