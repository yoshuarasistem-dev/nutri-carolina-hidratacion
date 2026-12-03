import { useState } from 'react';
import type { GamesProgressState, MovementProgressState } from '../lib/storage.ts';
import { MetamorfosisMoveView } from './MetamorfosisMoveView.tsx';
import { PlatoSaludableGame } from './PlatoSaludableGame.tsx';
import { NutriaDayGame, SemaforoGame } from './SemaforoNutriaGames.tsx';

export type GameSubTab = 'plato' | 'semaforo' | 'nutria' | 'metamorfosis';

interface Props {
  firstName: string;
  todayMl: number;
  goalMl: number;
  activeWeekHydrationDays: number;
  streakDays: number;
  whatsappPhone: string;
  gamesProgress: GamesProgressState;
  movementProgress: MovementProgressState;
  onUpdateGames: (patch: Partial<GamesProgressState>) => void;
  onUpdateMovement: (patch: Partial<MovementProgressState>) => void;
}

const SUB_TABS: Array<{ id: GameSubTab; label: string }> = [
  { id: 'plato', label: '🥗 Arma tu plato (SMAE)' },
  { id: 'semaforo', label: '🚦 Semáforo sin culpa' },
  { id: 'nutria', label: '🦦 Día de la nutria' },
  { id: 'metamorfosis', label: '🦋 Metamorfosis' },
];

export function GamesAndMoveView({
  firstName,
  todayMl,
  goalMl,
  activeWeekHydrationDays,
  streakDays,
  whatsappPhone,
  gamesProgress,
  movementProgress,
  onUpdateGames,
  onUpdateMovement,
}: Props) {
  const [subTab, setSubTab] = useState<GameSubTab>('plato');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Juegos y bienestar">
        {SUB_TABS.map((t) => {
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSubTab(t.id)}
              className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold border transition cursor-pointer ${
                active
                  ? 'bg-[#C24968] text-white border-[#C24968] shadow-md'
                  : 'bg-[#FFFEFA] text-[#2C3524] border-[#E6DCC8] hover:border-[#8AA86B]'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {subTab === 'plato' && (
        <PlatoSaludableGame
          gamesProgress={gamesProgress}
          whatsappPhone={whatsappPhone}
          onUpdateGames={onUpdateGames}
        />
      )}

      {subTab === 'semaforo' && (
        <SemaforoGame gamesProgress={gamesProgress} onUpdateGames={onUpdateGames} />
      )}

      {subTab === 'nutria' && (
        <NutriaDayGame gamesProgress={gamesProgress} onUpdateGames={onUpdateGames} />
      )}

      {subTab === 'metamorfosis' && (
        <MetamorfosisMoveView
          firstName={firstName}
          todayMl={todayMl}
          goalMl={goalMl}
          activeWeekHydrationDays={activeWeekHydrationDays}
          streakDays={streakDays}
          movementProgress={movementProgress}
          gamesProgress={gamesProgress}
          whatsappPhone={whatsappPhone}
          onUpdateMovement={onUpdateMovement}
        />
      )}
    </div>
  );
}
