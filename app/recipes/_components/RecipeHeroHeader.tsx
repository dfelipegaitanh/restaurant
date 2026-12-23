'use client';

import React from 'react';
import Link from 'next/link';
import type { DifficultyLevel, RecipeGuide } from '@/types/recipes';

interface RecipeHeroHeaderProps {
  recipe: RecipeGuide;
  servingsMultiplier: number;
  onMultiplierChange: (multiplier: number) => void;
  backHref?: string;
}

const DIFFICULTY_STYLES: Record<DifficultyLevel, string> = {
  Fácil: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Media: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Avanzada: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
};

const MULTIPLIERS = [1, 2, 4];

/** Hero banner for an individual recipe with timing cards, equipment, and servings scaler. */
export function RecipeHeroHeader({
  recipe,
  servingsMultiplier,
  onMultiplierChange,
  backHref = '/recipes',
}: RecipeHeroHeaderProps) {
  const scaledServings = recipe.servings * servingsMultiplier;

  return (
    <header className="space-y-5">
      <Link
        href={backHref}
        className="inline-flex items-center gap-2 text-xs text-neutral-400 hover:text-amber-300 transition-colors min-h-[40px]"
      >
        <span>←</span>
        <span>Volver al catálogo de recetas</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-[#111114] border border-white/[0.08] rounded-3xl overflow-hidden">
        {/* Image Column */}
        <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-full bg-[#18181b]">
          <img
            src={recipe.imageUrl}
            alt={recipe.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111114]/90 via-transparent to-black/20 lg:bg-gradient-to-r lg:from-transparent lg:to-[#111114]/40" />
          <div className="absolute top-4 left-4 flex items-center gap-2">
            <span
              className={`text-xs font-semibold px-3 py-1 rounded-full border backdrop-blur-md ${DIFFICULTY_STYLES[recipe.difficulty]}`}
            >
              {recipe.difficulty}
            </span>
            <span className="text-xs font-mono px-3 py-1 rounded-full bg-black/70 text-neutral-200 border border-white/15 backdrop-blur-md">
              {recipe.categoryName}
            </span>
          </div>
        </div>

        {/* Info Column */}
        <div className="lg:col-span-7 p-5 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-2.5">
            <h1 className="text-3xl sm:text-4xl font-serif font-medium text-white tracking-tight leading-tight">
              {recipe.title}
            </h1>
            <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
              {recipe.subtitle}
            </p>
          </div>

          {/* Timing Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="rounded-xl bg-[#09090b] border border-white/[0.08] p-3">
              <div className="text-[11px] font-mono text-neutral-500">🔪 Prep</div>
              <div className="text-base font-semibold text-white mt-0.5">{recipe.prepMinutes} min</div>
            </div>
            <div className="rounded-xl bg-[#09090b] border border-white/[0.08] p-3">
              <div className="text-[11px] font-mono text-neutral-500">🔥 Cocción</div>
              <div className="text-base font-semibold text-white mt-0.5">{recipe.cookMinutes} min</div>
            </div>
            <div className="rounded-xl bg-[#09090b] border border-white/[0.08] p-3">
              <div className="text-[11px] font-mono text-neutral-500">❄️ Reposo</div>
              <div className="text-base font-semibold text-white mt-0.5">
                {recipe.restMinutes ? `${recipe.restMinutes} min` : '0 min'}
              </div>
            </div>
            <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-3">
              <div className="text-[11px] font-mono text-amber-300">⏱ Total</div>
              <div className="text-base font-semibold text-amber-200 mt-0.5">{recipe.totalMinutes} min</div>
            </div>
          </div>

          {/* Servings Scaler & Equipment */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-white/[0.06]">
            <div className="space-y-1.5">
              <div className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                Ajustar porciones ({scaledServings} {scaledServings === 1 ? 'porción' : 'porciones'})
              </div>
              <div className="flex items-center gap-2">
                {MULTIPLIERS.map((m) => {
                  const active = servingsMultiplier === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => onMultiplierChange(m)}
                      className={`min-h-[44px] min-w-[52px] px-3 rounded-xl text-xs font-mono font-semibold border transition-all ${
                        active
                          ? 'bg-amber-500 text-black border-amber-400'
                          : 'bg-[#09090b] text-neutral-300 border-white/[0.1] hover:border-amber-500/40'
                      }`}
                    >
                      {m}x
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5 sm:max-w-[60%]">
              <div className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                Utensilios que vas a necesitar
              </div>
              <div className="flex flex-wrap gap-1.5">
                {recipe.equipment.map((item) => (
                  <span
                    key={item}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.08] text-neutral-200"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {recipe.safetyNote && (
            <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-3.5 text-xs sm:text-sm text-rose-200 flex items-start gap-2.5">
              <span className="text-base leading-none mt-0.5">🌡️</span>
              <div>
                <strong className="font-semibold text-rose-100">Punto seguro de cocción: </strong>
                {recipe.safetyNote}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
