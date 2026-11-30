import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Info,
  PenTool,
  Star,
} from 'lucide-react';
import {
  COURSE_LESSONS,
  type CalloutKind,
  type CourseProgress,
} from '../lib/courseGraph.ts';
import { BranchingEvaluation } from './BranchingEvaluation.tsx';
import { CourseDiagramCard } from './CourseDiagrams.tsx';

export type CourseViewTarget = 'hub' | 'evaluacion' | string;

interface Props {
  progress: CourseProgress;
  activeView: CourseViewTarget;
  onSelectView: (target: CourseViewTarget) => void;
  onMarkLessonVisited: (lessonId: string) => void;
  onCompleteEvaluation: () => void;
}

function CalloutBlock({
  kind,
  title,
  text,
}: {
  kind: CalloutKind;
  title: string;
  text: string;
}) {
  const styles: Record<
    CalloutKind,
    { box: string; badge: string; icon: typeof Star }
  > = {
    recordar: {
      box: 'bg-[#F4E2EA]/45 border-[#E3C1D1]',
      badge: 'bg-[#9B3653] text-white',
      icon: Star,
    },
    practica: {
      box: 'bg-[#F5F8F2] border-[#D8E2CE]',
      badge: 'bg-[#7B9652] text-white',
      icon: CheckCircle2,
    },
    atencion: {
      box: 'bg-[#FFF8E6] border-[#F0D38E]',
      badge: 'bg-[#C93B3B] text-white',
      icon: AlertTriangle,
    },
    profundizar: {
      box: 'bg-[#FAF6F0] border-[#E3D5CA]',
      badge: 'bg-[#6A5E63] text-white',
      icon: Info,
    },
  };

  const cfg = styles[kind];
  const Icon = cfg.icon;

  return (
    <div className={`rounded-2xl border p-4 flex items-start gap-3 ${cfg.box}`}>
      <span
        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${cfg.badge}`}
      >
        <Icon className="w-3.5 h-3.5" />
      </span>
      <div className="space-y-0.5 text-xs sm:text-sm leading-relaxed">
        <p className="font-bold text-[#242024]">{title}</p>
        <p className="text-[#4A4448]">{text}</p>
      </div>
    </div>
  );
}

export function MiniCourseSection({
  progress,
  activeView,
  onSelectView,
  onMarkLessonVisited,
  onCompleteEvaluation,
}: Props) {
  const totalSteps = COURSE_LESSONS.length + 1;
  const completedSteps =
    progress.visitedLessons.length + (progress.evaluationCompleted ? 1 : 0);
  const progressPct = Math.round((completedSteps / totalSteps) * 100);

  const resumeLesson =
    COURSE_LESSONS.find((l) => l.id === progress.lastLessonId) ?? COURSE_LESSONS[0];

  const openLesson = (id: string) => {
    onMarkLessonVisited(id);
    onSelectView(id);
  };

  if (activeView === 'evaluacion') {
    return (
      <div className="space-y-4">
        <div className="max-w-[760px] mx-auto flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onSelectView('hub')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9B3653] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Índice del Mini-Curso
          </button>
          <span className="text-xs text-[#6A5E63]">
            Evaluación · Tu camino
          </span>
        </div>

        <BranchingEvaluation
          alreadyCompleted={progress.evaluationCompleted}
          onCompleteEvaluation={onCompleteEvaluation}
          onBackToIndex={() => onSelectView('hub')}
        />
      </div>
    );
  }

  const lessonIdx = COURSE_LESSONS.findIndex((l) => l.id === activeView);
  if (lessonIdx >= 0) {
    const lesson = COURSE_LESSONS[lessonIdx];
    const prevLesson = lessonIdx > 0 ? COURSE_LESSONS[lessonIdx - 1] : null;
    const nextLesson =
      lessonIdx < COURSE_LESSONS.length - 1 ? COURSE_LESSONS[lessonIdx + 1] : null;

    return (
      <article className="max-w-[760px] mx-auto rounded-3xl bg-[#FFFDF9] border border-[#E3D5CA] p-5 sm:p-7 space-y-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6A5E63]">
          <button
            type="button"
            onClick={() => onSelectView('hub')}
            className="inline-flex items-center gap-1.5 font-semibold text-[#9B3653] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Mini-Curso ({completedSteps}/{totalSteps})
          </button>
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            Lección {lesson.number} de {COURSE_LESSONS.length} · ~{lesson.readTimeMin} min
          </span>
        </div>

        <header className="space-y-1.5">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#242024] leading-tight">
            {lesson.title}
          </h2>
          <p className="text-sm text-[#6A5E63]">{lesson.summary}</p>
        </header>

        <div className="space-y-3.5 text-sm sm:text-base text-[#242024] leading-relaxed">
          {lesson.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>

        {lesson.analogy && (
          <blockquote className="rounded-2xl bg-[#FAF6F0] border-l-4 border-[#9B3653] px-4 py-3 text-sm italic text-[#4A4448]">
            {lesson.analogy}
          </blockquote>
        )}

        {lesson.diagramId && <CourseDiagramCard diagramId={lesson.diagramId} />}

        <div className="space-y-2.5">
          {lesson.callouts.map((c) => (
            <CalloutBlock
              key={c.title + c.text}
              kind={c.kind}
              title={c.title}
              text={c.text}
            />
          ))}
        </div>

        {lesson.deepDiveTitle && lesson.deepDiveText && (
          <details className="rounded-2xl bg-[#FAF6F0] border border-[#E3D5CA] p-4 text-xs sm:text-sm">
            <summary className="font-bold text-[#9B3653] cursor-pointer">
              {lesson.deepDiveTitle}
            </summary>
            <p className="mt-2 text-[#4A4448] leading-relaxed">{lesson.deepDiveText}</p>
          </details>
        )}

        {lesson.sources && lesson.sources.length > 0 && (
          <div className="pt-2 border-t border-[#EFE5DC] text-[11px] text-[#6A5E63] space-y-1">
            <p className="font-bold uppercase tracking-wider">Fuentes científicas</p>
            {lesson.sources.map((src) => (
              <p key={src}>• {src}</p>
            ))}
          </div>
        )}

        <footer className="pt-3 border-t border-[#EFE5DC] flex flex-wrap items-center justify-between gap-2">
          {prevLesson ? (
            <button
              type="button"
              onClick={() => openLesson(prevLesson.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E3D5CA] text-xs font-semibold text-[#242024] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {prevLesson.number}. Anterior
            </button>
          ) : (
            <span />
          )}

          {nextLesson ? (
            <button
              type="button"
              onClick={() => openLesson(nextLesson.id)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#9B3653] text-white text-xs font-semibold hover:bg-[#822B44] cursor-pointer"
            >
              Siguiente: {nextLesson.number}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSelectView('evaluacion')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7B9652] text-white text-xs font-semibold hover:bg-[#667E42] cursor-pointer"
            >
              Ir a Evaluación (Tu camino)
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </footer>
      </article>
    );
  }

  // Course Hub view (Fiscus chapter hub pattern)
  return (
    <div className="max-w-[760px] mx-auto space-y-4">
      <section className="rounded-3xl bg-[#FFFDF9] border border-[#E3D5CA] p-5 sm:p-6 space-y-4 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#9B3653]">
              <BookOpen className="w-3.5 h-3.5" />
              Curso interactivo local (0 KB externos)
            </span>
            <h2 className="text-2xl font-bold text-[#242024]">
              Aprende hidratación sin culpa
            </h2>
            <p className="text-xs sm:text-sm text-[#6A5E63]">
              Micro-lecciones de 2 minutos: primero el concepto claro, después las decisiones prácticas.
            </p>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#FAF6F0] border border-[#E3D5CA] text-[#242024]">
            {completedSteps} de {totalSteps} completadas
          </span>
        </div>

        {/* Overall progress bar */}
        <div className="w-full h-2.5 rounded-full bg-[#FAF6F0] border border-[#E3D5CA] overflow-hidden">
          <div
            className="h-full bg-[#7B9652] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <button
          type="button"
          onClick={() => openLesson(resumeLesson.id)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#9B3653] text-white text-xs font-bold hover:bg-[#822B44] transition cursor-pointer"
        >
          {progress.lastLessonId
            ? `Continuar: ${resumeLesson.number}. ${resumeLesson.title}`
            : 'Empezar desde la lección 1'}
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>

      {/* Numbered Lesson List + Branching Evaluation item */}
      <section className="rounded-3xl bg-[#FFFDF9] border border-[#E3D5CA] divide-y divide-[#EFE5DC] overflow-hidden">
        {COURSE_LESSONS.map((lesson) => {
          const done = progress.visitedLessons.includes(lesson.id);
          return (
            <button
              key={lesson.id}
              type="button"
              onClick={() => openLesson(lesson.id)}
              className="w-full text-left px-5 py-4 hover:bg-[#FAF6F0] transition flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="flex items-start gap-3">
                <span
                  className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                    done
                      ? 'bg-[#7B9652] text-white'
                      : 'bg-[#FAF6F0] border border-[#E3D5CA] text-[#6A5E63]'
                  }`}
                >
                  {done ? '✓' : lesson.number}
                </span>
                <div className="space-y-0.5">
                  <h3 className="text-sm font-bold text-[#242024]">{lesson.title}</h3>
                  <p className="text-xs text-[#6A5E63]">{lesson.summary}</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#8B7D82] shrink-0" />
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => onSelectView('evaluacion')}
          className="w-full text-left px-5 py-4 bg-[#F4E2EA]/35 hover:bg-[#F4E2EA]/65 transition flex items-center justify-between gap-3 cursor-pointer"
        >
          <div className="flex items-start gap-3">
            <span
              className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                progress.evaluationCompleted
                  ? 'bg-[#7B9652] text-white'
                  : 'bg-[#9B3653] text-white'
              }`}
            >
              {progress.evaluationCompleted ? '✓' : <PenTool className="w-3.5 h-3.5" />}
            </span>
            <div className="space-y-0.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#9B3653]">
                Evaluación práctica · 6 decisiones
              </span>
              <h3 className="text-sm font-bold text-[#242024]">
                Escenarios cotidianos («Tu camino», cero castigo)
              </h3>
              <p className="text-xs text-[#6A5E63]">
                Pon en práctica lo aprendido con explicaciones amables en cada paso.
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-[#9B3653] shrink-0" />
        </button>
      </section>
    </div>
  );
}
