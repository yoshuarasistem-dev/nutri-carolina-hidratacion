import type {
  ArtworkId,
  CapsuleScene,
  CapsuleScript,
  ThemeMode,
  TransitionMode,
} from '@nutri-carolina/video-engine-90s';

export type SocialPlatform = 'instagram' | 'tiktok' | 'facebook' | 'youtube';
export type AccountPlatform = SocialPlatform | 'threads';

export interface SocialAccountsConfig {
  displayName: string;
  instagramHandle: string;
  instagramUrl: string;
  tiktokUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  threadsUrl: string;
  whatsappPhone: string;
}

export const DEFAULT_SOCIAL_ACCOUNTS: SocialAccountsConfig = {
  displayName: 'Nutrióloga Carolina Abarca',
  instagramHandle: '@nutriologacarolinaa',
  instagramUrl: 'https://www.instagram.com/nutriologacarolinaa/',
  tiktokUrl: '',
  facebookUrl: '',
  youtubeUrl: '',
  threadsUrl: 'https://www.threads.com/@nutriologacarolinaa',
  whatsappPhone: '5219982691057',
};

export function normalizeWhatsappDigits(raw: string): string {
  return raw.replace(/\D+/g, '');
}

export function normalizeSocialAccount(
  platform: AccountPlatform,
  rawInput: string,
): { handle: string; url: string } {
  const trimmed = rawInput.trim();
  if (!trimmed) return { handle: '', url: '' };

  if (/^https?:\/\//i.test(trimmed) || trimmed.includes('.com') || trimmed.includes('youtu.be')) {
    const parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    const seg = parsed.pathname.split('/').filter(Boolean)[0] ?? '';
    const cleanHandle = seg
      ? seg.startsWith('@')
        ? seg
        : `@${seg}`
      : '';
    return {
      handle: platform === 'facebook' ? seg : cleanHandle,
      url: parsed.toString(),
    };
  }

  const cleanUser = trimmed.replace(/^@+/, '').replace(/\/+$/, '');
  if (!cleanUser) return { handle: '', url: '' };

  switch (platform) {
    case 'instagram':
      return {
        handle: `@${cleanUser}`,
        url: `https://www.instagram.com/${cleanUser}/`,
      };
    case 'tiktok':
      return {
        handle: `@${cleanUser}`,
        url: `https://www.tiktok.com/@${cleanUser}`,
      };
    case 'threads':
      return {
        handle: `@${cleanUser}`,
        url: `https://www.threads.com/@${cleanUser}`,
      };
    case 'youtube':
      return {
        handle: `@${cleanUser}`,
        url: `https://www.youtube.com/@${cleanUser}`,
      };
    case 'facebook':
      return {
        handle: cleanUser,
        url: `https://www.facebook.com/${cleanUser}`,
      };
  }
}

export interface SocialVideoLink {
  id: string;
  platform: SocialPlatform;
  platformLabel: string;
  title: string;
  subtitle: string;
  handle: string;
  openUrl: string;
  embedUrl: string;
  coverTheme: ThemeMode;
  coverArtwork: ArtworkId;
  createdAtUtc: string;
}

export interface RemoteCatalogFeed {
  version?: string;
  updatedAtUtc?: string;
  socialAccounts?: SocialAccountsConfig;
  capsules?: CapsuleScript[];
  socialLinks?: SocialVideoLink[];
}

export function parseSocialVideoUrl(rawUrl: string): {
  platform: SocialPlatform;
  platformLabel: string;
  openUrl: string;
  embedUrl: string;
} {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    throw new Error('Pega el enlace completo de Instagram, TikTok, Facebook o YouTube.');
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
  } catch {
    throw new Error('El enlace no tiene un formato URL válido.');
  }

  const host = parsed.hostname.toLowerCase();
  const path = parsed.pathname;

  if (host.includes('instagram.com')) {
    const reelMatch = path.match(/\/(?:reel|reels|p)\/([A-Za-z0-9_-]+)/i);
    if (reelMatch) {
      const code = reelMatch[1];
      const kind = path.toLowerCase().includes('/p/') ? 'p' : 'reel';
      const openUrl = `https://www.instagram.com/${kind}/${code}/`;
      const embedUrl = `https://www.instagram.com/${kind}/${code}/embed/`;
      return {
        platform: 'instagram',
        platformLabel: kind === 'p' ? 'Instagram Post' : 'Instagram Reel',
        openUrl,
        embedUrl,
      };
    }
    const cleanProfile = `https://www.instagram.com${path.replace(/\/+$/, '')}/`;
    return {
      platform: 'instagram',
      platformLabel: 'Instagram @nutriologacarolinaa',
      openUrl: cleanProfile,
      embedUrl: `${cleanProfile}embed`,
    };
  }

  if (host.includes('tiktok.com')) {
    const vidMatch = path.match(/\/video\/(\d+)/);
    if (vidMatch) {
      return {
        platform: 'tiktok',
        platformLabel: 'TikTok',
        openUrl: `${parsed.origin}${path}`,
        embedUrl: `https://www.tiktok.com/embed/v2/${vidMatch[1]}`,
      };
    }
    return {
      platform: 'tiktok',
      platformLabel: 'TikTok',
      openUrl: parsed.toString(),
      embedUrl: parsed.toString(),
    };
  }

  if (host.includes('facebook.com') || host.includes('fb.watch')) {
    const cleanUrl = `${parsed.origin}${path}${parsed.search ? parsed.search : ''}`;
    return {
      platform: 'facebook',
      platformLabel: 'Facebook Reel',
      openUrl: cleanUrl,
      embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(cleanUrl)}&show_text=false&width=267&t=0`,
    };
  }

  if (host.includes('youtube.com') || host.includes('youtu.be')) {
    let vid = '';
    if (host.includes('youtu.be')) {
      vid = path.replace(/^\//, '').split('/')[0] ?? '';
    } else if (path.includes('/shorts/')) {
      vid = path.split('/shorts/')[1]?.split('/')[0] ?? '';
    } else {
      vid = parsed.searchParams.get('v') ?? '';
    }
    if (vid) {
      return {
        platform: 'youtube',
        platformLabel: path.includes('/shorts/') ? 'YouTube Short' : 'YouTube',
        openUrl: `https://www.youtube.com/watch?v=${vid}`,
        embedUrl: `https://www.youtube.com/embed/${vid}`,
      };
    }
  }

  throw new Error(
    'Usa un enlace válido de Instagram (Reel/Post), TikTok, Facebook Reel o YouTube.',
  );
}

function makeShortHeadline(sentence: string, fallbackIdx: number): string {
  const colonIdx = sentence.indexOf(':');
  if (colonIdx > 2 && colonIdx <= 26) {
    return sentence.slice(0, colonIdx).trim();
  }
  const words = sentence.trim().split(/\s+/);
  if (words.length <= 4 && sentence.length <= 28) {
    return sentence.replace(/[.!?]+$/, '');
  }
  let out = '';
  for (const w of words.slice(0, 4)) {
    const candidate = out ? `${out} ${w}` : w;
    if (candidate.length <= 26) out = candidate;
    else break;
  }
  return out || `Idea clave ${fallbackIdx + 1}`;
}

export function textToCapsuleScript(input: {
  id?: string;
  title: string;
  category?: string;
  theme: ThemeMode;
  artwork: ArtworkId;
  rawText: string;
}): CapsuleScript {
  const cleanTitle = input.title.trim() || 'Nueva cápsula educativa';
  const category = input.category?.trim() || 'Educación nutricional';

  let blocks = input.rawText
    .split(/\r?\n\s*\r?\n/)
    .map((b) => b.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  if (blocks.length <= 1) {
    const lines = input.rawText
      .split(/\r?\n/)
      .map((b) => b.trim())
      .filter(Boolean);
    if (lines.length >= 2) {
      blocks = lines;
    } else if (blocks.length === 1) {
      const bySentence = blocks[0]
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter(Boolean);
      if (bySentence.length >= 2) {
        blocks = bySentence;
      }
    }
  }

  if (blocks.length === 0) {
    blocks = [
      'Acompaña tu hidratación diaria escuchando tu sed y sin culpa.',
      'Suma opciones cotidianas que disfrutes junto a tu comida real.',
    ];
  } else if (blocks.length === 1) {
    blocks.push('Pequeños hábitos diarios construyen bienestar sostenible.');
  }

  const capped = blocks.slice(0, 6);
  const transitions: TransitionMode[] =
    input.theme === 'lcd_neon'
      ? ['lcd_pulse', 'magnetic_wipe_lr', 'lcd_pulse', 'magnetic_wipe_rl']
      : ['magnetic_wipe_lr', 'magnetic_wipe_rl', 'magnetic_wipe_lr', 'lcd_pulse'];

  const scenes: CapsuleScene[] = capped.map((block, idx) => {
    const isLast = idx === capped.length - 1;
    const subtitle = block.length > 74 ? `${block.slice(0, 71).trim()}...` : block;
    const trans = isLast ? 'none' : transitions[idx % transitions.length];
    return {
      id: `E0${idx + 1}`,
      durationSec: 6.0,
      drawDurationSec: 2.2,
      transitionOut: trans,
      transitionDurationSec: trans === 'lcd_pulse' ? 0.45 : trans === 'none' ? 0 : 0.65,
      artwork: input.artwork,
      variant: idx % 4,
      kicker: `${category} · ${idx + 1}/${capped.length}`,
      headline: makeShortHeadline(block, idx),
      subtitle,
    };
  });

  const slug = cleanTitle
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');

  return {
    id: input.id ?? `custom_${slug || 'capsula'}_${Date.now().toString(36)}`,
    title: cleanTitle,
    category,
    theme: input.theme,
    durationHintSec: scenes.reduce((s, x) => s + x.durationSec, 0),
    clinicalTag: 'Creada desde Estudio Admin (@nutriologacarolinaa)',
    linkedModule: 'hoy',
    scenes,
  };
}

export const DEFAULT_SOCIAL_LINKS: SocialVideoLink[] = [
  {
    id: 'social-ig-hidratacion',
    platform: 'instagram',
    platformLabel: 'Instagram · @nutriologacarolinaa',
    title: 'Hidratación sin culpa y alimentación cotidiana',
    subtitle: 'Conecta directamente con los Reels educativos y recetas prácticas en Instagram.',
    handle: '@nutriologacarolinaa',
    openUrl: 'https://www.instagram.com/nutriologacarolinaa/',
    embedUrl: 'https://www.instagram.com/nutriologacarolinaa/embed',
    coverTheme: 'editorial_carolina',
    coverArtwork: 'water_food_20',
    createdAtUtc: '2026-11-29T00:00:00Z',
  },
  {
    id: 'social-ig-ri-diabetes',
    platform: 'instagram',
    platformLabel: 'Instagram Reels · Diabetes y RI',
    title: 'Café, bebidas y glucosa sin mitos',
    subtitle: 'Aprende a sumar líquidos sin culpas ni restricciones extremas.',
    handle: '@nutriologacarolinaa',
    openUrl: 'https://www.instagram.com/nutriologacarolinaa/reels/',
    embedUrl: 'https://www.instagram.com/nutriologacarolinaa/embed',
    coverTheme: 'lcd_neon',
    coverArtwork: 'coffee_bhi_balance',
    createdAtUtc: '2026-11-29T00:00:00Z',
  },
  {
    id: 'social-ig-electrolitos',
    platform: 'instagram',
    platformLabel: 'Instagram · Enfoque No Peso-Centrista',
    title: 'Electrolitos reales desde tu plato mexicano',
    subtitle: 'Educación nutricional práctica para consulta presencial en GDL y online.',
    handle: '@nutriologacarolinaa',
    openUrl: 'https://www.instagram.com/nutriologacarolinaa/',
    embedUrl: 'https://www.instagram.com/nutriologacarolinaa/embed',
    coverTheme: 'editorial_carolina',
    coverArtwork: 'electrolytes_foods',
    createdAtUtc: '2026-11-29T00:00:00Z',
  },
];

export function mergeCatalogFeeds(
  baseCapsules: CapsuleScript[],
  customCapsules: CapsuleScript[],
  remoteCapsules: CapsuleScript[] = [],
): CapsuleScript[] {
  const map = new Map<string, CapsuleScript>();
  for (const c of baseCapsules) map.set(c.id, c);
  for (const c of remoteCapsules) {
    if (c && c.id && Array.isArray(c.scenes) && c.scenes.length > 0) {
      map.set(c.id, c);
    }
  }
  for (const c of customCapsules) {
    if (c && c.id && Array.isArray(c.scenes) && c.scenes.length > 0) {
      map.set(c.id, c);
    }
  }
  return Array.from(map.values());
}

export function mergeSocialLinks(
  localLinks: SocialVideoLink[],
  remoteLinks: SocialVideoLink[] = [],
): SocialVideoLink[] {
  const map = new Map<string, SocialVideoLink>();
  for (const s of remoteLinks) {
    if (s && s.id && s.openUrl) map.set(s.id, s);
  }
  for (const s of localLinks) {
    if (s && s.id && s.openUrl) map.set(s.id, s);
  }
  return Array.from(map.values());
}
