import { Sparkles, Volume2, VolumeX } from 'lucide-react';
import { useState } from 'react';
import {
  computePlateTotals,
  countPlateZone,
  evaluatePlate,
  getPlateLevel,
  pickSurprisePlateIds,
  PLATE_BADGES,
  PLATE_CHALLENGES,
  SMAE_CATEGORIES,
  SMAE_FOODS,
  SMAE_SUBGROUPS,
  SMAE_ZONES,
  type PlateEvaluationResult,
  type PlateModeId,
} from '../lib/smaePlateData.ts';
import type { GamesProgressState } from '../lib/storage.ts';
import { FoodArtSvg } from './FoodArtSvg.tsx';
import { NutriaSvg } from './NutriaSvg.tsx';

interface Props {
  gamesProgress: GamesProgressState;
  whatsappPhone: string;
  onUpdateGames: (patch: Partial<GamesProgressState>) => void;
}

function playSoftChime(kind: 'add' | 'remove' | 'zone' | 'celebrate') {
  try {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime + 0.01;
    osc.type = kind === 'celebrate' || kind === 'zone' ? 'triangle' : 'sine';
    const freqs =
      kind === 'add'
        ? [659, 880]
        : kind === 'remove'
          ? [494, 370]
          : kind === 'zone'
            ? [523, 659, 784]
            : [523, 659, 784, 1047];
    freqs.forEach((f, idx) => osc.frequency.setValueAtTime(f, now + idx * 0.08));
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.07, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + freqs.length * 0.09 + 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + freqs.length * 0.09 + 0.14);
  } catch {
    // WebAudio optional
  }
}

export function PlatoSaludableGame({ gamesProgress, whatsappPhone, onUpdateGames }: Props) {
  const [mode, setMode] = useState<PlateModeId>('libre');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [dishNameInput, setDishNameInput] = useState('');
  const [coachMessage, setCoachMessage] = useState(
    '¡Hola! Toca cualquier alimento para sumarlo a tu plato: cada elección suma puntos. Sin prisa y sin culpa.',
  );
  const [soundOn, setSoundOn] = useState(false);
  const [evalResult, setEvalResult] = useState<PlateEvaluationResult | null>(null);
  const [showSmaeRef, setShowSmaeRef] = useState(false);

  const selectedFoods = SMAE_FOODS.filter((f) => selectedIds.includes(f.id));
  const totals = computePlateTotals(selectedFoods);
  const challenge = PLATE_CHALLENGES[mode];
  const levelInfo = getPlateLevel(gamesProgress.points);

  const reqZones = SMAE_ZONES.filter((z) => z.need > 0);
  const completedReqCount = reqZones.filter((z) => countPlateZone(selectedFoods, z.id) >= z.need).length;
  const platePct = Math.round((completedReqCount / reqZones.length) * 100);

  const toggleFood = (id: number) => {
    const food = SMAE_FOODS.find((f) => f.id === id);
    if (!food) return;
    setEvalResult(null);

    if (selectedIds.includes(id)) {
      setSelectedIds((prev) => prev.filter((x) => x !== id));
      if (soundOn) playSoftChime('remove');
      setCoachMessage(`Quitaste ${food.name}. Tu plato, tus reglas: prueba otras combinaciones cuando quieras.`);
      return;
    }

    const nextIds = [...selectedIds, id];
    const nextFoods = SMAE_FOODS.filter((f) => nextIds.includes(f.id));
    setSelectedIds(nextIds);

    const prevZoneCount = countPlateZone(selectedFoods, food.zone);
    const zoneMeta = SMAE_ZONES.find((z) => z.id === food.zone);
    const zoneCompletedNow =
      zoneMeta && zoneMeta.need > 0 && prevZoneCount < zoneMeta.need && countPlateZone(nextFoods, food.zone) >= zoneMeta.need;

    const triedSet = new Set([...gamesProgress.triedFoodIds, id]);
    const nextBadges = new Set(gamesProgress.unlockedBadges);
    if (triedSet.size >= 10) nextBadges.add('explorador');

    const gained = 5 + (zoneCompletedNow ? 15 : 0);
    onUpdateGames({
      points: gamesProgress.points + gained,
      triedFoodIds: Array.from(triedSet),
      unlockedBadges: Array.from(nextBadges),
    });

    if (soundOn) playSoftChime(zoneCompletedNow ? 'zone' : 'add');
    if (zoneCompletedNow && zoneMeta) {
      setCoachMessage(`🎉 ¡Completaste ${zoneMeta.shortLabel}! +15 puntos extra por cerrar ese grupo.`);
    } else {
      setCoachMessage(`¡Muy bien! ${food.name} ya está en tu plato (+5 puntos).`);
    }
  };

  const handleEvaluate = () => {
    const res = evaluatePlate(
      selectedFoods,
      mode,
      dishNameInput,
      gamesProgress.plateStreak,
      gamesProgress.unlockedBadges,
      gamesProgress.triedFoodIds.length,
    );
    setEvalResult(res);

    const nextStreak = res.score >= 4 ? gamesProgress.plateStreak + 1 : 0;
    const nextBadges = Array.from(new Set([...gamesProgress.unlockedBadges, ...res.unlockedBadgeIds]));
    onUpdateGames({
      points: gamesProgress.points + res.earnedPoints,
      platesEvaluated: gamesProgress.platesEvaluated + 1,
      plateStreak: nextStreak,
      bestPlateStreak: Math.max(gamesProgress.bestPlateStreak, nextStreak),
      unlockedBadges: nextBadges,
    });
    if (soundOn) playSoftChime('celebrate');
  };

  const handleSurprise = () => {
    const ids = pickSurprisePlateIds();
    setSelectedIds(ids);
    setEvalResult(null);
    const tried = Array.from(new Set([...gamesProgress.triedFoodIds, ...ids]));
    onUpdateGames({ triedFoodIds: tried });
    if (soundOn) playSoftChime('zone');
    setCoachMessage('🎲 ¡Plato sorpresa listo! Échale un ojo, cámbiale lo que quieras y evalúalo.');
  };

  const handleClear = () => {
    setSelectedIds([]);
    setEvalResult(null);
    setDishNameInput('');
    setCoachMessage('Plato vacío y listo para una nueva creación. Tus puntos e insignias se quedan contigo 🌱');
  };

  const byZone = (z: string) => selectedFoods.filter((f) => f.zone === z);

  return (
    <div className="space-y-6">
      {/* Muse Header */}
      <section className="muse-surface rounded-[28px] p-5 sm:p-7 text-center space-y-4">
        <span className="inline-block bg-[#EEF3E1] text-[#56703A] border border-[#B9CBA0] font-bold text-xs uppercase tracking-wider px-4 py-1.5 rounded-full">
          Juego de nutrición · Para armar y aprender
        </span>
        <h2 className="text-3xl sm:text-4xl font-bold text-[#2C3524]">
          Arma tu plato <span className="text-[#C24968]">saludable</span> 🥗
        </h2>
        <p className="text-sm text-[#59684E] max-w-2xl mx-auto">
          Elige alimentos de cada grupo: mitad de verduras, un cuarto de proteína, un cuarto de carbohidratos y grasa saludable al centro. La fruta va opcional como postre.
        </p>

        <div className="muse-cream rounded-[18px] p-4 text-xs text-left max-w-3xl mx-auto">
          <strong className="text-[#8A5A00]">📚 Actualizado al SMAE, 5ª edición:</strong> cada alimento vale <strong>1 equivalente</strong> con su medida casera (Pérez Lizaur y Palacios González, 5ª ed.). Los gramos y aportes promedio corresponden a la Tabla 2 educativa del SMAE.
        </div>

        {/* 5 Challenge Mode Pills */}
        <div className="flex flex-wrap justify-center gap-2 pt-1">
          {(Object.keys(PLATE_CHALLENGES) as PlateModeId[]).map((mKey) => {
            const active = mode === mKey;
            return (
              <button
                key={mKey}
                type="button"
                onClick={() => {
                  setMode(mKey);
                  setEvalResult(null);
                }}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold border transition cursor-pointer ${
                  active
                    ? 'bg-[#56703A] text-white border-[#56703A] shadow-md'
                    : 'bg-[#FFFEFA] text-[#2C3524] border-[#E6DCC8] hover:border-[#8AA86B]'
                }`}
              >
                {PLATE_CHALLENGES[mKey].buttonLabel}
              </button>
            );
          })}
        </div>

        {/* Dynamic Challenge Checklist */}
        <div className="muse-surface rounded-[22px] p-4 sm:p-5 text-left max-w-3xl mx-auto space-y-3">
          <h3 className="text-base sm:text-lg font-bold text-[#2C3524]">{challenge.title}</h3>
          <p className="text-xs text-[#59684E]">{challenge.desc}</p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {challenge.checks.map((c) => {
              const done = selectedFoods.length > 0 && c.test(selectedFoods);
              return (
                <li
                  key={c.label}
                  className={`flex items-start gap-2.5 px-3 py-2 rounded-xl border text-xs transition ${
                    done
                      ? 'bg-[#EEF3E1] border-[#B9CBA0] text-[#56703A] font-semibold'
                      : 'bg-[#FBF6EC] border-[#EFE7D6] text-[#2C3524]'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-md border-2 shrink-0 grid place-items-center text-[11px] font-bold ${
                      done ? 'bg-[#56703A] border-[#56703A] text-white' : 'border-[#8AA86B] bg-white'
                    }`}
                  >
                    {done ? '✓' : ''}
                  </span>
                  <span>{c.label}</span>
                </li>
              );
            })}
          </ul>
          <p className="rounded-xl bg-[#EEF3E1] px-3.5 py-2.5 text-xs text-[#2C3524]">
            🔗 <strong>Combinaciones que suman:</strong> la vitamina C (naranja, kiwi, fresas, pimiento, jitomate) ayuda a absorber mejor el <strong>hierro</strong> de carne, lentejas, frijoles y espinacas.
          </p>
        </div>
      </section>

      {/* Main Two-Column Muse Layout: Sticky Plate + Food Catalog */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Sticky Plate Panel */}
        <aside className="lg:col-span-5 lg:sticky lg:top-16 muse-surface rounded-[26px] p-4 space-y-3">
          <div className="lg:max-h-[calc(100vh-5rem)] lg:overflow-y-auto lg:pr-1 space-y-3">
          {/* HUD */}
          <div className="muse-surface-soft rounded-[18px] p-2.5 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display font-bold text-xs sm:text-sm text-[#2C3524]">
                {levelInfo.current.icon} Nivel {levelInfo.levelIndex} · {levelInfo.current.name}
              </span>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                <span className="px-2 py-0.5 rounded-full bg-[#FFFEFA] border border-[#EFE7D6]">
                  ⭐ <strong>{gamesProgress.points}</strong>
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#FFFEFA] border border-[#EFE7D6]">
                  🔥 <strong>{gamesProgress.plateStreak}</strong>
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#FFFEFA] border border-[#EFE7D6]">
                  🍽️ <strong>{gamesProgress.platesEvaluated}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setSoundOn((s) => !s)}
                  aria-label={soundOn ? 'Silenciar sonidos del juego' : 'Activar sonidos del juego'}
                  className="p-1.5 rounded-full bg-[#FFFEFA] border border-[#E6DCC8] text-[#2C3524] cursor-pointer"
                  title="Efectos de sonido"
                >
                  {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 opacity-50" />}
                </button>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-2 rounded-full bg-[#EFE7D6] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#C08A2D] to-[#C24968] transition-all duration-500"
                  style={{ width: `${levelInfo.progressPct}%` }}
                />
              </div>
              <span className="text-[10px] font-medium text-[#59684E] shrink-0">
                {levelInfo.next ? `-${levelInfo.pointsToNext} pts` : 'Nivel máx'}
              </span>
            </div>
          </div>

          {/* Circular Segmented Plate + Dessert Bowl */}
          <div className="flex flex-col items-center gap-2.5">
            <div
              className="relative w-[min(272px,82vw)] h-[min(272px,82vw)] lg:w-[264px] lg:h-[264px] rounded-full border-[5px] border-[#E9DEC9] overflow-hidden shadow-lg"
              style={{
                background:
                  'radial-gradient(circle at 50% 42%, #FFFFFF 0 58%, #F3ECDC 59% 72%, #E6D9BF 73% 100%)',
              }}
            >
              {/* Top 52%: Verduras */}
              <div className="absolute top-0 left-0 w-full h-[52%] bg-[#3E8F4C]/12 border-b-2 border-dashed border-[#5A5028]/25 flex flex-wrap items-center justify-center content-center gap-1 pt-6 pb-9 px-3">
                <span className="absolute top-2 left-1/2 -translate-x-1/2 text-[9px] font-bold uppercase tracking-wider bg-[#FFFEFA]/95 px-2.5 py-0.5 rounded-full text-[#59684E] shadow-xs">
                  ½ · Verduras
                </span>
                {byZone('verdura').map((f) => (
                  <FoodArtSvg
                    key={f.id}
                    imgKey={f.imgKey}
                    alt={f.name}
                    variant="plate"
                    size={50}
                    className="animate-pop -m-1 odd:-rotate-3 even:rotate-2"
                  />
                ))}
              </div>

              {/* Bottom Left: Proteína */}
              <div className="absolute bottom-0 left-0 w-1/2 h-[48%] bg-[#C24968]/10 border-r-2 border-dashed border-[#5A5028]/25 flex flex-wrap items-center justify-center content-center gap-1 pt-8 pr-5 px-2">
                <span className="absolute top-1.5 left-2 text-[9px] font-bold uppercase tracking-wider bg-[#FFFEFA]/95 px-2 py-0.5 rounded-full text-[#59684E] shadow-xs">
                  ¼ · Proteína
                </span>
                {byZone('proteina').map((f) => (
                  <FoodArtSvg
                    key={f.id}
                    imgKey={f.imgKey}
                    alt={f.name}
                    variant="plate"
                    size={46}
                    className="animate-pop -m-1 odd:rotate-2 even:-rotate-3"
                  />
                ))}
              </div>

              {/* Bottom Right: Carbohidratos */}
              <div className="absolute bottom-0 right-0 w-1/2 h-[48%] bg-[#C07F24]/12 flex flex-wrap items-center justify-center content-center gap-1 pt-8 pl-5 px-2">
                <span className="absolute top-1.5 right-2 text-[9px] font-bold uppercase tracking-wider bg-[#FFFEFA]/95 px-2 py-0.5 rounded-full text-[#59684E] shadow-xs">
                  ¼ · Cereales
                </span>
                {byZone('carbo').map((f) => (
                  <FoodArtSvg
                    key={f.id}
                    imgKey={f.imgKey}
                    alt={f.name}
                    variant="plate"
                    size={46}
                    className="animate-pop -m-1 odd:-rotate-2 even:rotate-3"
                  />
                ))}
              </div>

              {/* Center Circle: Grasa saludable */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[38%] h-[38%] rounded-full bg-[#7A9A3E]/20 border-2 border-dashed border-[#56703A]/50 z-10 flex flex-wrap items-center justify-center content-center gap-0.5 pt-5 p-1 backdrop-blur-[1px]">
                <span className="absolute top-1 left-1/2 -translate-x-1/2 text-[8px] font-bold uppercase tracking-wider bg-[#FFFEFA]/95 px-2 py-0.5 rounded-full text-[#56703A] shadow-xs">
                  Grasa
                </span>
                {byZone('grasa').map((f) => (
                  <FoodArtSvg
                    key={f.id}
                    imgKey={f.imgKey}
                    alt={f.name}
                    variant="plate"
                    size={36}
                    className="animate-pop -m-0.5 odd:rotate-2 even:-rotate-2"
                  />
                ))}
              </div>
            </div>

            {selectedFoods.length === 0 && (
              <p className="bg-[#FFFEFA] border border-[#E6DCC8] rounded-full px-3.5 py-1 text-[11px] font-bold text-[#59684E] shadow-xs text-center">
                Toca alimentos del catálogo para llenar tu plato 👇
              </p>
            )}

            {/* Side Bowls: Fruit Dessert + Milk Glass */}
            <div className="flex items-center justify-center gap-4 flex-wrap">
              <div className="flex items-center gap-2">
                <div className="w-16 h-16 rounded-full border-3 border-[#F0D4DD] bg-[#FCEEF1]/60 flex flex-wrap items-center justify-center content-center gap-0.5 relative p-1 shadow-inner">
                  {byZone('fruta').length === 0 ? (
                    <span className="text-[9px] font-semibold text-[#59684E] leading-tight text-center px-1">
                      sin postre
                    </span>
                  ) : (
                    byZone('fruta').map((f) => (
                      <FoodArtSvg
                        key={f.id}
                        imgKey={f.imgKey}
                        alt={f.name}
                        variant="plate"
                        size={32}
                        className="animate-pop -m-1"
                      />
                    ))
                  )}
                </div>
                <span className="text-[11px] font-semibold text-[#A23652] leading-tight">
                  Postre:
                  <br />
                  fruta 🍓
                </span>
              </div>

              <div className="flex items-center gap-2">
                <div className="w-16 h-16 rounded-full border-3 border-[#CFE3F7] bg-[#E0F2FE]/60 flex flex-wrap items-center justify-center content-center gap-0.5 relative p-1 shadow-inner">
                  {byZone('leche').length === 0 ? (
                    <span className="text-[9px] font-semibold text-[#59684E] leading-tight text-center px-1">
                      sin vaso
                    </span>
                  ) : (
                    byZone('leche').map((f) => (
                      <FoodArtSvg
                        key={f.id}
                        imgKey={f.imgKey}
                        alt={f.name}
                        variant="plate"
                        size={32}
                        className="animate-pop -m-1"
                      />
                    ))
                  )}
                </div>
                <span className="text-[11px] font-semibold text-[#0369A1] leading-tight">
                  Vaso:
                  <br />
                  lácteo 🥛
                </span>
              </div>
            </div>
          </div>

          {/* Progress Bar + Totals */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-[#2C3524]">
              <span>Avance del reto</span>
              <span>{platePct}% · {selectedFoods.length} eq.</span>
            </div>
            <div className="h-2 rounded-full bg-[#EFE7D6] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#A9BC7A] to-[#56703A] transition-all duration-500"
                style={{ width: `${platePct}%` }}
              />
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { val: totals.kcal, lbl: 'kcal' },
                { val: `${totals.prot}g`, lbl: 'proteína' },
                { val: `${totals.fat}g`, lbl: 'grasa' },
                { val: `${totals.hc}g`, lbl: 'HC' },
              ].map((m) => (
                <div
                  key={m.lbl}
                  className="bg-[#EEF3E1] border border-[#EFE7D6] rounded-xl py-1.5 px-1 text-center"
                >
                  <b className="block font-display text-sm text-[#2C3524]">{m.val}</b>
                  <small className="text-[9px] uppercase font-bold text-[#59684E]">{m.lbl}</small>
                </div>
              ))}
            </div>
          </div>

          {/* Primary Actions visible above fold */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={completedReqCount < reqZones.length}
              onClick={handleEvaluate}
              className="col-span-2 py-2.5 rounded-2xl bg-[#C24968] hover:bg-[#A23652] disabled:opacity-45 disabled:cursor-not-allowed text-white font-bold text-sm shadow-md cursor-pointer transition"
            >
              ⭐ Evaluar mi plato
            </button>
            <button
              type="button"
              onClick={handleSurprise}
              className="py-2 px-3 rounded-2xl bg-[#FFFEFA] border border-[#E6DCC8] hover:border-[#8AA86B] text-xs font-bold text-[#2C3524] cursor-pointer"
            >
              🎲 Plato sorpresa
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="py-2 px-3 rounded-2xl bg-[#FFFEFA] border border-[#E6DCC8] hover:border-[#C24968] text-xs font-bold text-[#2C3524] cursor-pointer"
            >
              🧹 Vaciar plato
            </button>
          </div>

          {/* Coach Bubble */}
          <div className="muse-sage rounded-2xl p-3 text-xs flex gap-2.5 items-start">
            <NutriaSvg className="w-10 h-10 shrink-0" />
            <p className="text-[#2C3524] font-medium leading-relaxed">{coachMessage}</p>
          </div>

          {/* Selected Chips */}
          {selectedFoods.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {selectedFoods.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => toggleFood(f.id)}
                  className="inline-flex items-center gap-1.5 bg-[#EEF3E1] border border-[#B9CBA0] rounded-full px-2.5 py-1 text-xs font-semibold text-[#2C3524] hover:bg-[#FCEEF1] cursor-pointer"
                >
                  <span>{f.name}</span>
                  <span className="text-[#C24968] font-bold">×</span>
                </button>
              ))}
            </div>
          )}

          {/* Dish Name */}
          <div className="muse-cream rounded-2xl p-3 space-y-1.5 border-dashed border-[#EFD9A7]">
            <label htmlFor="plate-name-input" className="block text-xs font-bold text-[#2C3524]">
              ✏️ Ponle nombre a tu platillo
            </label>
            <input
              id="plate-name-input"
              type="text"
              maxLength={60}
              value={dishNameInput}
              onChange={(e) => setDishNameInput(e.target.value)}
              placeholder="Ej. Fajitas de pollo"
              className="w-full rounded-xl bg-[#FFFEFA] border border-[#E6DCC8] px-3 py-1.5 text-sm text-[#2C3524]"
            />
          </div>

          {/* Evaluation Result */}
          {evalResult && (
            <div className="muse-surface rounded-[22px] border-[#EFD9A7] p-4 space-y-3 animate-pop">
              <div className="text-center space-y-1">
                <p className="text-2xl tracking-widest text-[#C08A2D]">
                  {'★'.repeat(evalResult.score)}
                  {'☆'.repeat(5 - evalResult.score)}
                </p>
                <h4 className="text-lg font-bold text-[#2C3524]">{evalResult.verdict}</h4>
                <p className="text-xs text-[#59684E]">
                  {evalResult.passedChecks} de {evalResult.totalChecks} metas del reto · +{evalResult.earnedPoints} pts
                </p>
              </div>
              <div className="muse-sage rounded-xl p-3 text-center">
                <small className="block text-[10px] uppercase font-bold text-[#56703A]">
                  Tu creación se llama
                </small>
                <strong className="font-display text-sm text-[#2C3524]">
                  “{evalResult.plateName}”
                </strong>
              </div>
              {evalResult.goodPoints.length > 0 && (
                <div className="text-xs space-y-1">
                  <p className="font-bold text-[#56703A]">✅ Lo que hiciste muy bien:</p>
                  <ul className="list-disc pl-4 space-y-0.5 text-[#2C3524]">
                    {evalResult.goodPoints.map((g) => (
                      <li key={g}>{g}</li>
                    ))}
                  </ul>
                </div>
              )}
              {evalResult.combos.length > 0 && (
                <div className="muse-cream rounded-xl p-3 text-xs space-y-1">
                  <p className="font-bold text-[#8A5A00]">🔗 Combinaciones que suman:</p>
                  {evalResult.combos.map((c) => (
                    <p key={c.text} className="text-[#2C3524]">
                      • {c.text}
                    </p>
                  ))}
                </div>
              )}
              <div className="muse-pink rounded-xl p-3 flex items-center gap-3 text-xs">
                <NutriaSvg waving className="w-12 h-12 shrink-0" />
                <div className="space-y-1">
                  <p className="font-bold text-[#A23652]">Tip de tu nutrióloga Carolina:</p>
                  <p className="text-[#2C3524]">{evalResult.nutritionTip}</p>
                </div>
              </div>
              <a
                href={`https://wa.me/${whatsappPhone}?text=${encodeURIComponent(
                  `¡Armé mi plato "${evalResult.plateName}" (${evalResult.score}/5 estrellas) en la app de @nutriologacarolinaa!`,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-center py-2.5 rounded-xl bg-[#0E7C40] text-white text-xs font-bold hover:opacity-90"
              >
                Compartir mi plato por WhatsApp
              </a>
            </div>
          )}
          </div>
        </aside>

        {/* Right: Categorized Food Catalog */}
        <div className="lg:col-span-7 space-y-7">
          {SMAE_CATEGORIES.map((cat) => {
            const foods = SMAE_FOODS.filter((f) => f.category === cat.id);
            return (
              <section key={cat.id} className="space-y-3">
                <div className="flex flex-wrap items-start gap-3">
                  <FoodArtSvg imgKey={cat.sampleKey} alt={cat.name} size={58} variant="thumb" />
                  <div className="flex-1 min-w-0 space-y-0.5">
                    <h3 className="text-xl font-bold" style={{ color: cat.accentHex }}>
                      {cat.name}
                    </h3>
                    <p className="text-xs text-[#59684E] leading-relaxed">{cat.desc}</p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#FFFEFA] border border-[#E6DCC8] text-[11px] font-bold text-[#2C3524] shadow-xs">
                    {cat.needLabel}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {foods.map((food) => {
                    const isSelected = selectedIds.includes(food.id);
                    return (
                      <button
                        key={food.id}
                        type="button"
                        onClick={() => toggleFood(food.id)}
                        aria-pressed={isSelected}
                        className={`group relative rounded-[20px] p-2.5 text-center transition border cursor-pointer flex flex-col items-center gap-1.5 ${
                          isSelected
                            ? 'bg-[#EEF3E1] border-[#56703A] shadow-md'
                            : 'bg-[#FFFEFA] border-[#E6DCC8] hover:border-[#8AA86B] shadow-xs'
                        }`}
                      >
                        <div className="relative w-full overflow-hidden rounded-[14px]">
                          {food.badgeTag && (
                            <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#FFFEFA]/95 text-[#A23652] text-[9px] font-bold uppercase tracking-wider border border-[#F2C9D2] z-10 shadow-xs">
                              {food.badgeTag}
                            </span>
                          )}
                          <FoodArtSvg
                            imgKey={food.imgKey}
                            alt={food.name}
                            variant="card"
                            className="transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        </div>
                        <span className="font-bold text-xs sm:text-sm text-[#2C3524] leading-snug pt-0.5">
                          {food.name}
                        </span>
                        <span className="text-[11px] font-semibold text-[#56703A]">
                          1 eq.: {food.portion}
                        </span>
                        <span className="text-[10px] text-[#59684E] leading-tight">
                          {food.kcal} kcal · {food.prot}g P · {food.fat}g G · {food.hc}g HC
                        </span>
                        {food.plusNote && (
                          <span className="text-[10px] font-semibold text-[#56703A] leading-tight">
                            ✦ {food.plusNote}
                          </span>
                        )}
                        {isSelected && (
                          <span className="mt-1 px-2.5 py-0.5 rounded-full bg-[#56703A] text-white text-[10px] font-bold">
                            ✓ En tu plato
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}

          {/* 7 Insignias */}
          <div className="muse-surface rounded-[24px] p-5 space-y-3">
            <h4 className="text-base font-bold text-[#2C3524]">🏅 Tus insignias de Arma tu plato</h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
              {PLATE_BADGES.map((b) => {
                const earned = gamesProgress.unlockedBadges.includes(b.id);
                return (
                  <div
                    key={b.id}
                    className={`rounded-2xl p-3 text-center border text-[11px] ${
                      earned
                        ? 'muse-cream border-[#EFD9A7] opacity-100'
                        : 'bg-[#FFFEFA] border-[#EFE7D6] opacity-55 grayscale'
                    }`}
                  >
                    <span className="text-2xl block">{earned ? b.icon : '🔒'}</span>
                    <strong className="block text-[#2C3524] leading-tight mt-1">{b.name}</strong>
                    <span className="text-[10px] text-[#59684E] leading-tight block mt-0.5">{b.desc}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Collapsible SMAE Tabla 2 Reference */}
          <div className="muse-surface rounded-[24px] p-5 space-y-3">
            <button
              type="button"
              onClick={() => setShowSmaeRef((v) => !v)}
              className="w-full flex items-center justify-between text-left cursor-pointer"
            >
              <span className="font-display font-bold text-base text-[#2C3524] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#C24968]" />
                Tabla 2 de equivalentes del SMAE, 5ª edición
              </span>
              <span className="text-xs font-bold text-[#C24968]">
                {showSmaeRef ? 'Ocultar' : 'Ver tabla'}
              </span>
            </button>
            {showSmaeRef && (
              <div className="overflow-x-auto pt-2">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="border-b-2 border-[#E6DCC8] text-[#56703A]">
                      <th className="py-2 pr-2">Grupo / subgrupo</th>
                      <th className="py-2 px-2 text-right">kcal</th>
                      <th className="py-2 px-2 text-right">Prot.</th>
                      <th className="py-2 px-2 text-right">Grasa</th>
                      <th className="py-2 pl-2 text-right">HC</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.values(SMAE_SUBGROUPS).map((row) => (
                      <tr key={row.label} className="border-b border-[#EFE7D6]">
                        <td className="py-1.5 pr-2 font-medium text-[#2C3524]">{row.label}</td>
                        <td className="py-1.5 px-2 text-right">{row.kcal}</td>
                        <td className="py-1.5 px-2 text-right">{row.prot} g</td>
                        <td className="py-1.5 px-2 text-right">{row.fat} g</td>
                        <td className="py-1.5 pl-2 text-right">{row.hc} g</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
