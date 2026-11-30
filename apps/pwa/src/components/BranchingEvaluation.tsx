import { ArrowLeft, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { EVAL_GRAPH } from '../lib/courseGraph.ts';

interface TrailStep {
  nodeId: string;
  chosenLabel?: string;
}

interface Props {
  alreadyCompleted: boolean;
  onCompleteEvaluation: () => void;
  onBackToIndex: () => void;
}

export function BranchingEvaluation({
  alreadyCompleted,
  onCompleteEvaluation,
  onBackToIndex,
}: Props) {
  const [history, setHistory] = useState<TrailStep[]>([{ nodeId: 'd1' }]);
  const current = history[history.length - 1];
  const node = EVAL_GRAPH[current.nodeId] ?? EVAL_GRAPH.d1;

  const chooseOption = (nextNodeId: string, recordInTrail: string) => {
    const nextNode = EVAL_GRAPH[nextNodeId];
    const nextHistory = [...history, { nodeId: nextNodeId, chosenLabel: recordInTrail }];
    setHistory(nextHistory);
    if (nextNode?.isFinal) {
      onCompleteEvaluation();
    }
  };

  const goBack = () => {
    if (history.length <= 1) return;
    setHistory((prev) => prev.slice(0, -1));
  };

  const resetAll = () => {
    setHistory([{ nodeId: 'd1' }]);
  };

  const trailEntries = history.filter((h) => Boolean(h.chosenLabel));

  return (
    <div className="space-y-4 max-w-[760px] mx-auto">
      <section className="rounded-3xl bg-[#FFFDF9] border border-[#E3D5CA] p-5 sm:p-6 space-y-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#9B3653]">
            {node.stepLabel}
          </span>
          {alreadyCompleted && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#EEF5E6] text-[#526B36]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Evaluación completada
            </span>
          )}
        </div>

        <p className="text-base sm:text-lg font-semibold text-[#242024] leading-relaxed">
          {node.prompt}
        </p>

        {/* Options for decision nodes */}
        {!node.isFeedback && !node.isFinal && (
          <div className="space-y-2.5">
            {node.options.map((opt) => (
              <button
                key={opt.nextNodeId + opt.label}
                type="button"
                onClick={() => chooseOption(opt.nextNodeId, opt.recordInTrail)}
                className="w-full text-left p-4 rounded-2xl border border-[#E3D5CA] bg-[#FAF6F0] hover:border-[#9B3653] hover:bg-[#F4E2EA]/40 text-sm font-medium text-[#242024] transition cursor-pointer"
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}

        {/* Non-punitive explanatory feedback (Fiscus pattern) */}
        {node.isFeedback && node.retryNodeId && (
          <div className="space-y-3">
            <div className="rounded-2xl bg-[#FFF8E6] border border-[#F0D38E] p-3.5 text-xs text-[#6B4E12]">
              No pasa nada si elegiste otra opción: aquí no se restan puntos. Lo importante es entender el porqué.
            </div>
            <button
              type="button"
              onClick={() => setHistory((prev) => [...prev, { nodeId: node.retryNodeId! }])}
              className="w-full py-3 px-4 rounded-2xl bg-[#9B3653] text-white text-sm font-semibold hover:bg-[#822B44] cursor-pointer"
            >
              Volver a intentar
            </button>
          </div>
        )}

        {/* Final synthesis node */}
        {node.isFinal && node.synthesisBullets && (
          <div className="space-y-4">
            <ul className="space-y-2">
              {node.synthesisBullets.map((b) => (
                <li
                  key={b}
                  className="text-xs sm:text-sm text-[#242024] bg-[#F5F8F2] border border-[#D8E2CE] rounded-xl px-3.5 py-2.5 flex items-start gap-2"
                >
                  <Sparkles className="w-4 h-4 text-[#7B9652] shrink-0 mt-0.5" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={onBackToIndex}
              className="w-full py-3 px-4 rounded-2xl bg-[#7B9652] text-white text-sm font-semibold hover:bg-[#667E42] cursor-pointer"
            >
              Volver al índice del Mini-Curso
            </button>
          </div>
        )}

        {/* Traversal controls */}
        <div className="pt-2 border-t border-[#EFE5DC] flex flex-wrap gap-2">
          <button
            type="button"
            disabled={history.length <= 1}
            onClick={goBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E3D5CA] text-xs font-semibold text-[#4A4448] disabled:opacity-40 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver atrás
          </button>
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E3D5CA] text-xs font-semibold text-[#4A4448] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Empezar de nuevo
          </button>
        </div>
      </section>

      {/* Live "Tu camino" reasoning log */}
      {trailEntries.length > 0 && (
        <section className="rounded-3xl bg-[#FAF6F0] border border-[#E3D5CA] p-4 sm:p-5 space-y-2">
          <h4 className="text-sm font-bold text-[#242024]">Tu camino</h4>
          <ol className="list-decimal list-inside space-y-1 text-xs text-[#6A5E63]">
            {trailEntries.map((item, idx) => (
              <li key={`${item.nodeId}-${idx}`}>{item.chosenLabel}</li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
