import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { CAPSULE_SCRIPTS } from '@nutri-carolina/video-engine-90s';
import {
  COURSE_LESSONS,
  EVAL_GRAPH,
  searchAppContent,
} from '../src/lib/courseGraph.ts';
import { applyAppendOnlyMutation, createHydrationAppendEvent } from '../src/lib/outbox.ts';
import {
  mergeCatalogFeeds,
  normalizeSocialAccount,
  normalizeWhatsappDigits,
  parseSocialVideoUrl,
  textToCapsuleScript,
} from '../src/lib/socialFeed.ts';
import {
  BEVERAGE_CATALOG,
  calculateOptionalSweatRate,
  calculateReferenceGoalMl,
  ELECTROLYTE_EDUCATION,
  RENAL_HOURLY_GUARDRAIL_ML,
  summarizeHydrationDay,
  URINE_BANDS,
} from '../src/lib/physiology.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PWA_SRC = path.resolve(__dirname, '..', 'src');

test('NASEM reference goals explicitly discount ~20% food water', () => {
  assert.equal(calculateReferenceGoalMl('na_fem'), 2200);
  assert.equal(calculateReferenceGoalMl('na_masc'), 3000);
  assert.equal(calculateReferenceGoalMl('na_neutra'), 2400);
  assert.equal(calculateReferenceGoalMl('consulta', 1800), 1800);
});

test('BHI catalog applies 1:1 across everyday beverages and badges only Leche/SRO', () => {
  assert.ok(BEVERAGE_CATALOG.length >= 9);
  for (const bev of BEVERAGE_CATALOG) {
    assert.equal(bev.hydrationFactor, 1);
    if (bev.id === 'leche' || bev.id === 'sro_suero') {
      assert.ok(bev.retentionBadge, `${bev.id} should have retentionBadge`);
    } else {
      assert.equal(bev.retentionBadge, undefined, `${bev.id} must not have retentionBadge`);
    }
  }
});

test('Renal hourly guardrail warns gently above 850 mL in 60 minutes', () => {
  const now = Date.parse('2026-11-29T18:00:00Z');
  const e1 = createHydrationAppendEvent({
    id: '1',
    opId: 'op-1',
    timestampUtc: '2026-11-29T17:30:00Z',
    beverageId: 'agua_natural',
    label: 'Agua natural',
    volumeMl: 500,
  });
  const e2 = createHydrationAppendEvent({
    id: '2',
    opId: 'op-2',
    timestampUtc: '2026-11-29T17:50:00Z',
    beverageId: 'agua_natural',
    label: 'Agua natural',
    volumeMl: 500,
  });
  const res = summarizeHydrationDay([e1, e2], now);
  assert.equal(res.totalFluidMl, 1000);
  assert.equal(res.last60MinMl, 1000);
  assert.ok(res.last60MinMl > RENAL_HOURLY_GUARDRAIL_ML);
  assert.equal(res.hourlyRateWarning, true);
});

test('Urine dark brown/cola band triggers urgent medical flag without advising extra water', () => {
  const redFlag = URINE_BANDS.find((b) => b.id === 'marron_cola');
  assert.ok(redFlag);
  assert.equal(redFlag.urgentMedicalAction, true);
  assert.match(redFlag.message, /valoración médica/i);
  assert.match(redFlag.message, /No intentes resolverlo tomando más agua/i);
});

test('Electrolyte education prohibits supplemental K+/Mg2+ dosing', () => {
  assert.equal(ELECTROLYTE_EDUCATION.allowSupplementalKOrMg, false);
  assert.match(ELECTROLYTE_EDUCATION.renalMedicationWarning, /enfermedad renal/i);
  assert.match(ELECTROLYTE_EDUCATION.renalMedicationWarning, /IECA/i);
});

test('Optional Sport Mode sweat calibration uses 1g ≈ 1mL accurately', () => {
  const res = calculateOptionalSweatRate({
    preWeightKg: 70.0,
    postWeightKg: 69.2,
    fluidIntakeMl: 500,
    urineMl: 0,
    durationMin: 60,
  });
  // 800g lost + 500ml intake = 1300mL in 1h => 1.3 L/h
  assert.equal(res.netLossMl, 1300);
  assert.equal(res.rateLPerHour, 1.3);
});

test('Append-only outbox reducer is idempotent and handles tombstones cleanly', () => {
  const ev = createHydrationAppendEvent({
    id: 'a1',
    opId: 'op-a1',
    timestampUtc: '2026-11-29T18:00:00Z',
    beverageId: 'cafe_negro',
    label: 'Café negro',
    volumeMl: 200,
  });
  const first = applyAppendOnlyMutation([], { type: 'append', event: ev });
  assert.equal(first.events.length, 1);
  assert.equal(first.outboxEntry?.action, 'append');

  const dup = applyAppendOnlyMutation(first.events, { type: 'append', event: ev });
  assert.equal(dup.events.length, 1);
  assert.equal(dup.outboxEntry, null);

  const tomb = applyAppendOnlyMutation(first.events, {
    type: 'tombstone',
    targetId: 'a1',
    opId: 'op-del-1',
    deletedAtUtc: '2026-11-29T18:05:00Z',
  });
  assert.equal(tomb.events[0].deletedAt, '2026-11-29T18:05:00Z');
  assert.equal(tomb.outboxEntry?.action, 'tombstone');
  assert.equal(summarizeHydrationDay(tomb.events).totalFluidMl, 0);
});

test('Legal compliance: zero INAI mentions in PWA UI/docs and SABG present', () => {
  const filesToCheck = [
    path.join(PWA_SRC, 'components', 'ConsentGateModal.tsx'),
    path.join(PWA_SRC, 'components', 'ConsultPrivacyView.tsx'),
    path.resolve(__dirname, '..', '..', '..', 'docs', 'aviso_privacidad_sabg.md'),
  ];
  for (const f of filesToCheck) {
    const content = fs.readFileSync(f, 'utf8');
    assert.doesNotMatch(content, /\bINAI\b/, `Forbidden INAI reference found in ${f}`);
    assert.match(content, /SABG/, `Missing SABG authority reference in ${f}`);
  }
});

test('parseSocialVideoUrl detects Instagram Reel/Post, TikTok, Facebook, and YouTube Shorts', () => {
  const igReel = parseSocialVideoUrl('https://www.instagram.com/reel/Ddo92Wfvk-5/?igsh=abc');
  assert.equal(igReel.platform, 'instagram');
  assert.equal(igReel.embedUrl, 'https://www.instagram.com/reel/Ddo92Wfvk-5/embed/');
  assert.equal(igReel.openUrl, 'https://www.instagram.com/reel/Ddo92Wfvk-5/');

  const igPost = parseSocialVideoUrl('https://www.instagram.com/p/Ddo92Wfvk-5/');
  assert.equal(igPost.embedUrl, 'https://www.instagram.com/p/Ddo92Wfvk-5/embed/');

  const tt = parseSocialVideoUrl('https://www.tiktok.com/@carolina/video/7693953839174569224');
  assert.equal(tt.platform, 'tiktok');
  assert.equal(tt.embedUrl, 'https://www.tiktok.com/embed/v2/7693953839174569224');

  const fb = parseSocialVideoUrl('https://www.facebook.com/reel/2294379061356755/');
  assert.equal(fb.platform, 'facebook');
  assert.match(fb.embedUrl, /facebook\.com\/plugins\/video\.php/);

  const yt = parseSocialVideoUrl('https://www.youtube.com/shorts/dQw4w9WgXcQ');
  assert.equal(yt.platform, 'youtube');
  assert.equal(yt.embedUrl, 'https://www.youtube.com/embed/dQw4w9WgXcQ');
});

test('textToCapsuleScript splits multi-paragraph text into valid scenes with transitions', () => {
  const script = textToCapsuleScript({
    title: 'Hidratación en la oficina',
    category: 'Hábitos',
    theme: 'editorial_carolina',
    artwork: 'water_food_20',
    rawText: 'Ten una botella cerca.\n\nLas frutas frescas también suman líquido.\n\nEscucha tu sed.',
  });
  assert.equal(script.scenes.length, 3);
  assert.equal(script.scenes[0].transitionOut, 'magnetic_wipe_lr');
  assert.equal(script.scenes[2].transitionOut, 'none');
});

test('mergeCatalogFeeds deduplicates by id while preserving base capsules', () => {
  const base = textToCapsuleScript({
    id: 'base-1',
    title: 'Base',
    theme: 'editorial_carolina',
    artwork: 'water_food_20',
    rawText: 'Uno.\n\nDos.',
  });
  const custom = textToCapsuleScript({
    id: 'custom-1',
    title: 'Custom',
    theme: 'lcd_neon',
    artwork: 'coffee_bhi_balance',
    rawText: 'Tres.\n\nCuatro.',
  });
  const merged = mergeCatalogFeeds([base], [custom], [base]);
  assert.equal(merged.length, 2);
  assert.deepEqual(merged.map((c) => c.id), ['base-1', 'custom-1']);
});

test('EVAL_GRAPH has valid 6-step branching links reaching final node without INAI or K+/Mg2+ dosing', () => {
  for (const step of ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'final']) {
    assert.ok(EVAL_GRAPH[step], `Missing node ${step}`);
  }
  assert.equal(EVAL_GRAPH.final.isFinal, true);

  for (const node of Object.values(EVAL_GRAPH)) {
    assert.doesNotMatch(node.prompt, /\bINAI\b/i);
    if (node.retryNodeId) {
      assert.ok(EVAL_GRAPH[node.retryNodeId], `Broken retryNodeId ${node.retryNodeId}`);
    }
    for (const opt of node.options) {
      assert.ok(EVAL_GRAPH[opt.nextNodeId], `Broken nextNodeId ${opt.nextNodeId}`);
    }
  }
  for (const lesson of COURSE_LESSONS) {
    assert.doesNotMatch(lesson.paragraphs.join(' '), /\bINAI\b/i);
  }
});

test('searchAppContent matches accent-folded NFD queries and prioritizes title matches', () => {
  const hits = searchAppContent('cafe', CAPSULE_SCRIPTS);
  assert.ok(hits.length >= 2);
  assert.ok(hits.some((h) => h.kind === 'leccion' && h.id === '03-cafe-bhi'));
  assert.ok(hits.some((h) => h.kind === 'bebida' && h.id === 'cafe_negro'));
  assert.ok(hits[0].score >= 10);
});

test('PWA index.html loads zero external Google Fonts CDNs for pure local-first APK speed', () => {
  const html = fs.readFileSync(path.resolve(__dirname, '..', 'index.html'), 'utf8');
  assert.doesNotMatch(html, /fonts\.googleapis\.com/i);
  assert.doesNotMatch(html, /fonts\.gstatic\.com/i);
});

test('normalizeSocialAccount accepts @handles and full URLs across platforms', () => {
  assert.deepEqual(normalizeSocialAccount('instagram', '@nutriologacarolinaa'), {
    handle: '@nutriologacarolinaa',
    url: 'https://www.instagram.com/nutriologacarolinaa/',
  });
  assert.deepEqual(normalizeSocialAccount('tiktok', 'caronutri'), {
    handle: '@caronutri',
    url: 'https://www.tiktok.com/@caronutri',
  });
  assert.deepEqual(
    normalizeSocialAccount('youtube', 'https://www.youtube.com/@nutriologacarolinaa'),
    {
      handle: '@nutriologacarolinaa',
      url: 'https://www.youtube.com/@nutriologacarolinaa',
    },
  );
  assert.deepEqual(normalizeSocialAccount('threads', ''), { handle: '', url: '' });
  assert.equal(normalizeWhatsappDigits('+52 1 (998) 269-1057'), '5219982691057');
});

test('PWA uses relative asset paths compatible with GitHub Pages subpaths', () => {
  const viteCfg = fs.readFileSync(path.resolve(__dirname, '..', 'vite.config.ts'), 'utf8');
  const html = fs.readFileSync(path.resolve(__dirname, '..', 'index.html'), 'utf8');
  const manifest = JSON.parse(
    fs.readFileSync(path.resolve(__dirname, '..', 'public', 'manifest.webmanifest'), 'utf8'),
  );
  assert.match(viteCfg, /base:\s*['"]\.\/['"]/);
  assert.match(html, /href="\.\/manifest\.webmanifest"/);
  assert.match(html, /href="\.\/logo-corazon-trigo\.png"/);
  assert.equal(manifest.start_url, '.');
  assert.equal(manifest.scope, '.');
});

import {
  computeGentleWeekProgress,
} from '../src/lib/gamification.ts';
import {
  METAMORFOSIS_WEEK_ROUTINES,
  NUTRIA_BREAKFASTS,
  NUTRIA_MOMENTS,
  SEMAFORO_FOODS,
} from '../src/lib/gamesData.ts';
import {
  evaluatePlate,
  getPlateLevel,
  SMAE_CATEGORIES,
  SMAE_FOODS,
} from '../src/lib/smaePlateData.ts';

test('SMAE 5a ed. catalog includes >=60 foods with valid portions and macros', () => {
  assert.ok(SMAE_FOODS.length >= 60);
  for (const f of SMAE_FOODS) {
    assert.ok(f.name.length > 0);
    assert.ok(f.portion.length > 0);
    assert.ok(f.kcal >= 25);
  }
});

test('evaluatePlate detects iron + vitamin C synergy and awards 5 stars for complete plate', () => {
  const espinacas = SMAE_FOODS.find((f) => f.imgKey === 'espinacas');
  const brocoli = SMAE_FOODS.find((f) => f.imgKey === 'brocoli');
  const bistec = SMAE_FOODS.find((f) => f.imgKey === 'carne');
  const frijoles = SMAE_FOODS.find((f) => f.imgKey === 'frijoles');
  const tortilla = SMAE_FOODS.find((f) => f.imgKey === 'tortilla-maiz');
  const aguacate = SMAE_FOODS.find((f) => f.imgKey === 'aguacate');
  const naranja = SMAE_FOODS.find((f) => f.imgKey === 'naranja');
  assert.ok(espinacas && brocoli && bistec && frijoles && tortilla && aguacate && naranja);

  const res = evaluatePlate(
    [espinacas, brocoli, bistec, frijoles, tortilla, aguacate, naranja],
    'libre',
    'Tacos completos de bistec',
    0,
    [],
    10,
  );
  assert.equal(res.score, 5);
  assert.equal(res.ironVitCSynergy, true);
  assert.ok(res.unlockedBadgeIds.includes('combo'));
  assert.ok(res.unlockedBadgeIds.includes('cinco'));
  assert.equal(getPlateLevel(150).current.name, 'Brote');
});

test('Semaforo, Nutria and Metamorfosis datasets obey non-guilt and 11-moment contracts', () => {
  assert.ok(SEMAFORO_FOODS.length >= 35);
  assert.equal(NUTRIA_MOMENTS.length, 11);
  assert.equal(METAMORFOSIS_WEEK_ROUTINES.length, 5);
  for (const tip of SEMAFORO_FOODS) {
    assert.doesNotMatch(tip.tip, /\b(fallaste|culpable|báscula)\b/i);
  }
});

test('computeGentleWeekProgress preserves kindness streak across 1 rest day', () => {
  const dayMs = 24 * 60 * 60 * 1000;
  const now = new Date('2026-12-02T15:00:00Z').getTime();
  const evToday = createHydrationAppendEvent({
    id: 'h1',
    opId: 'op-h1',
    timestampUtc: new Date(now).toISOString(),
    beverageId: 'agua_natural',
    label: 'Agua natural',
    volumeMl: 500,
  });
  const evTwoDaysAgo = createHydrationAppendEvent({
    id: 'h2',
    opId: 'op-h2',
    timestampUtc: new Date(now - 2 * dayMs).toISOString(),
    beverageId: 'agua_natural',
    label: 'Agua natural',
    volumeMl: 500,
  });
  const week = computeGentleWeekProgress([evToday, evTwoDaysAgo], 2200, now);
  assert.equal(week.gentleStreakDays, 2);
  assert.equal(week.weekSlots.length, 7);
});

test('every food imgKey has a valid bundled offline JPEG photo and zero external image CDNs are used in src', () => {
  const foodsDir = path.resolve(__dirname, '..', 'public', 'foods');
  const keys = new Set([
    ...SMAE_FOODS.map((f) => f.imgKey),
    ...SMAE_CATEGORIES.map((c) => c.sampleKey),
    ...SEMAFORO_FOODS.map((s) => s.imgKey),
    ...NUTRIA_BREAKFASTS.map((b) => b.imgKey),
  ]);
  for (const key of keys) {
    const filePath = path.join(foodsDir, `${key}.jpg`);
    assert.ok(fs.existsSync(filePath), `Missing local food photo: ${key}.jpg`);
    const buf = fs.readFileSync(filePath);
    assert.ok(buf.length > 1500, `Food photo too small: ${key}.jpg (${buf.length} B)`);
    assert.equal(buf[0], 0xff, `Invalid JPEG header in ${key}.jpg`);
    assert.equal(buf[1], 0xd8, `Invalid JPEG header in ${key}.jpg`);
  }

  const foodArtSrc = fs.readFileSync(
    path.resolve(__dirname, '..', 'src', 'components', 'FoodArtSvg.tsx'),
    'utf8',
  );
  assert.doesNotMatch(foodArtSrc, /live\.staticflickr\.com|wikimedia\.org|unsplash\.com/i);
});
