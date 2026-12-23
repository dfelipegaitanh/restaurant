'use client';

import React from 'react';
import type { CookingStep, HeatLevel, RecipePhase } from '@/types/recipes';
import type { StepTimerState } from '../_hooks/useStepTimer';

interface CookingTimelineProps {
  steps: CookingStep[];
  completedSteps: Set<number>;
  onToggleStep: (stepNumber: number) => void;
  timer: StepTimerState & {
    startTimer: (stepNumber: number, totalSeconds: number) => void;
    pauseTimer: () => void;
    resumeTimer: () => void;
    resetTimer: () => void;
  };
}

const PHASE_LABELS: Record<RecipePhase, string> = {
  'mise-en-place': 'Alistamiento',
  masa: 'Masa',
  adobo: 'Adobo / Marinado',
  aderezo: 'Aderezo / Salsa',
  coccion: 'Cocción',
  emplatado: 'Emplatado',
};

const HEAT_META: Record<HeatLevel, { icon: string; style: string }> = {
  Frío: { icon: '❄️', style: 'bg-sky-500/15 text-sky-300 border-sky-500/25' },
  Bajo: { icon: '🕯️', style: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25' },
  'Medio-Bajo': { icon: '🕯️🔥', style: 'bg-teal-500/15 text-teal-300 border-teal-500/25' },
  Medio: { icon: '🔥', style: 'bg-amber-500/15 text-amber-300 border-amber-500/25' },
  'Medio-Alto': { icon: '🔥🔥', style: 'bg-orange-500/15 text-orange-300 border-orange-500/25' },
  Alto: { icon: '🔥🔥🔥', style: 'bg-rose-500/15 text-rose-300 border-rose-500/25' },
};

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatTimerButtonLabel(seconds: number): string {
  if (seconds >= 60 && seconds % 60 === 0) {
    return `Iniciar ${seconds / 60} min`;
  }
  if (seconds >= 60) {
    return `Iniciar ${formatClock(seconds)}`;
  }
  return `Iniciar ${seconds}s`;
}

/** Step-by-step cooking timeline with visual cues, warnings, and integrated Web Audio timer. */
export function CookingTimeline({
  steps,
  completedSteps,
  onToggleStep,
  timer,
}: CookingTimelineProps) {
  const doneCount = steps.filter((s) => completedSteps.has(s.stepNumber)).length;
  const pct = steps.length > 0 ? Math.round((doneCount / steps.length) * 100) : 0;

  return (
    <section id="coccion" className="space-y-4 scroll-mt-24">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-amber-400">
            Paso a paso guiado
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif text-white mt-0.5">
            Tiempos y cocción sin adivinar
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Sigue cada paso en orden. No te confíes solo del reloj: apóyate en la <strong className="text-emerald-300">señal visual</strong> para saber cuándo pasar al siguiente.
          </p>
        </div>

        <div className="min-w-[200px] bg-[#111114] border border-white/[0.08] rounded-xl p-3 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-neutral-400">Avance</span>
            <span className="text-amber-300 font-semibold">
              {doneCount}/{steps.length} pasos
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-white/[0.07] overflow-hidden">
            <div
              className="h-full bg-amber-400 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {steps.map((step) => {
          const isCompleted = completedSteps.has(step.stepNumber);
          const isTimerActive = timer.activeStepNumber === step.stepNumber;
          const heatInfo = step.heat ? HEAT_META[step.heat] : null;

          return (
            <article
              key={step.stepNumber}
              className={`rounded-2xl border p-4 sm:p-6 transition-all space-y-4 ${
                isCompleted
                  ? 'bg-emerald-500/[0.05] border-emerald-500/30'
                  : 'bg-[#111114] border-white/[0.08]'
              }`}
            >
              {/* Header row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-mono font-bold text-sm shrink-0 border ${
                      isCompleted
                        ? 'bg-emerald-500 text-black border-emerald-400'
                        : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                    }`}
                  >
                    {isCompleted ? '✓' : step.stepNumber}
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
                      <span className="px-2 py-0.5 rounded bg-white/[0.06] text-neutral-300">
                        {PHASE_LABELS[step.phase]}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-white/[0.06] text-neutral-300">
                        ⏱ ~{step.durationMinutes} min
                      </span>
                      {heatInfo && step.heat && (
                        <span className={`px-2 py-0.5 rounded border ${heatInfo.style}`}>
                          {heatInfo.icon} Fuego {step.heat}
                        </span>
                      )}
                      {step.targetTempC && (
                        <span className="px-2 py-0.5 rounded bg-rose-500/15 text-rose-200 border border-rose-500/30">
                          🌡️ {step.targetTempC} °C
                        </span>
                      )}
                    </div>
                    <h3
                      className={`text-lg sm:text-xl font-serif font-medium ${
                        isCompleted ? 'text-emerald-200 line-through decoration-emerald-500/50' : 'text-white'
                      }`}
                    >
                      {step.title}
                    </h3>
                  </div>
                </div>

                {/* Mark Step Done */}
                <button
                  type="button"
                  onClick={() => onToggleStep(step.stepNumber)}
                  className={`min-h-[44px] px-4 rounded-xl text-xs font-medium border transition-all shrink-0 ${
                    isCompleted
                      ? 'bg-emerald-500/20 text-emerald-200 border-emerald-500/40 hover:bg-emerald-500/30'
                      : 'bg-white/[0.04] text-neutral-200 border-white/[0.12] hover:border-amber-500/50 hover:text-amber-200'
                  }`}
                >
                  {isCompleted ? '✓ Paso listo' : 'Marcar paso listo'}
                </button>
              </div>

              {/* Main instruction */}
              <p className="text-sm sm:text-base text-neutral-200 leading-relaxed pl-0 sm:pl-13">
                {step.instruction}
              </p>

              {/* Built-in Timer */}
              {step.timerSeconds && step.timerSeconds > 0 && (
                <div className="flex flex-wrap items-center gap-2.5">
                  {!isTimerActive && (
                    <button
                      type="button"
                      onClick={() => timer.startTimer(step.stepNumber, step.timerSeconds!)}
                      className="min-h-[44px] px-4 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-amber-200 text-xs font-mono font-semibold flex items-center gap-2 transition-colors"
                    >
                      <span>⏱️</span>
                      <span>{formatTimerButtonLabel(step.timerSeconds)}</span>
                    </button>
                  )}

                  {isTimerActive && (
                    <div
                      className={`flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-xl border ${
                        timer.isFinished
                          ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-100'
                          : 'bg-amber-500/15 border-amber-400/40 text-amber-100'
                      }`}
                    >
                      <span className="font-mono text-lg font-bold tracking-wider min-w-[64px]">
                        {timer.isFinished ? '¡LISTO!' : formatClock(timer.remainingSeconds)}
                      </span>
                      {!timer.isFinished && (
                        <button
                          type="button"
                          onClick={timer.isRunning ? timer.pauseTimer : timer.resumeTimer}
                          className="min-h-[40px] px-3 rounded-lg bg-black/40 hover:bg-black/60 text-xs font-medium border border-white/15"
                        >
                          {timer.isRunning ? 'Pausar' : 'Reanudar'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={timer.resetTimer}
                        className="min-h-[40px] px-3 rounded-lg bg-black/30 hover:bg-black/50 text-xs text-neutral-300 border border-white/10"
                      >
                        Reiniciar
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Visual Cue + Common Mistake */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-xl bg-emerald-500/[0.08] border border-emerald-500/25 p-3.5 text-xs sm:text-sm text-emerald-100/95 leading-relaxed">
                  <div className="font-semibold text-emerald-300 text-xs uppercase tracking-wider font-mono mb-1">
                    👀 Señal de que está listo
                  </div>
                  {step.visualCue}
                </div>

                {step.commonMistake && (
                  <div className="rounded-xl bg-amber-500/[0.08] border border-amber-500/25 p-3.5 text-xs sm:text-sm text-amber-100/95 leading-relaxed">
                    <div className="font-semibold text-amber-300 text-xs uppercase tracking-wider font-mono mb-1">
                      ⚠️ Error común a evitar
                    </div>
                    {step.commonMistake}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
