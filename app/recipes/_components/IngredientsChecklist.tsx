'use client';

import React from 'react';
import { scaleAmount } from '@/lib/recipes';
import type { IngredientGroup, RecipeIngredient, SauceOrMarinade } from '@/types/recipes';
import { SauceQuickHoverCard } from './SauceQuickHoverCard';

interface IngredientsChecklistProps {
  ingredients: RecipeIngredient[];
  checkedIngredients: Set<string>;
  servingsMultiplier: number;
  onToggleIngredient: (key: string) => void;
  sauces?: SauceOrMarinade[];
}

const GROUP_META: Record<IngredientGroup, { label: string; icon: string }> = {
  proteina: { label: 'Proteína principal', icon: '🥩' },
  adobo: { label: 'Adobo y sazón', icon: '🧂' },
  aderezo: { label: 'Salsas y aderezos', icon: '🥣' },
  base: { label: 'Base', icon: '🍞' },
  toppings: { label: 'Toppings y crocantes', icon: '🧀' },
  acompanamiento: { label: 'Acompañamiento', icon: '🍋' },
};

const GROUP_ORDER: IngredientGroup[] = [
  'proteina',
  'base',
  'adobo',
  'aderezo',
  'toppings',
  'acompanamiento',
];

/** Grouped, scalable, touch-friendly ingredient checklist (mise en place). */
export function IngredientsChecklist({
  ingredients,
  checkedIngredients,
  servingsMultiplier,
  onToggleIngredient,
  sauces = [],
}: IngredientsChecklistProps) {
  const totalCount = ingredients.length;
  const doneCount = ingredients.reduce((acc, ing, idx) => {
    const key = `${ing.group}:${idx}:${ing.name}`;
    return acc + (checkedIngredients.has(key) ? 1 : 0);
  }, 0);
  const progressPct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  return (
    <section id="ingredientes" className="space-y-4 scroll-mt-24">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-amber-400">
            Paso 0 — Alistamiento (Mise en place)
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif text-white mt-0.5">
            Ingredientes por grupo
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Marca cada ingrediente apenas lo tengas pesado y picado sobre la mesa. Así no se te quema nada por buscar sal a mitad de cocción.
          </p>
        </div>

        <div className="min-w-[200px] bg-[#111114] border border-white/[0.08] rounded-xl p-3 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-neutral-400">Mise en place</span>
            <span className="text-emerald-300 font-semibold">
              {doneCount}/{totalCount} listos
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-white/[0.07] overflow-hidden">
            <div
              className="h-full bg-emerald-400 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {sauces.length > 0 && (
        <div className="rounded-2xl bg-[#111114] border border-white/[0.08] p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-300">
              ⚡ Salsas y adobos de este plato — pasa el cursor o toca para receta rápida
            </span>
            <span className="text-[11px] font-mono text-neutral-500">
              {sauces.length} {sauces.length === 1 ? 'base' : 'bases'}
            </span>
          </div>
          <div className="flex flex-wrap gap-2 sauce-trigger-group">
            {sauces.map((sauce) => (
              <SauceQuickHoverCard key={sauce.id} item={sauce} variant="pill" />
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {GROUP_ORDER.map((group) => {
          const items = ingredients
            .map((ing, originalIndex) => ({ ing, originalIndex }))
            .filter(({ ing }) => ing.group === group);

          if (items.length === 0) return null;
          const meta = GROUP_META[group];

          return (
            <div
              key={group}
              className="bg-[#111114] border border-white/[0.08] rounded-2xl p-4 sm:p-5 space-y-3"
            >
              <div className="flex items-center gap-2 pb-2 border-b border-white/[0.06]">
                <span className="text-lg">{meta.icon}</span>
                <h3 className="text-sm font-semibold text-white">{meta.label}</h3>
                <span className="ml-auto text-[11px] font-mono text-neutral-500">
                  {items.length}
                </span>
              </div>

              <ul className="space-y-2">
                {items.map(({ ing, originalIndex }) => {
                  const key = `${ing.group}:${originalIndex}:${ing.name}`;
                  const checked = checkedIngredients.has(key);
                  const scaled = scaleAmount(ing.amount, servingsMultiplier);

                  return (
                    <li key={key}>
                      <button
                        type="button"
                        onClick={() => onToggleIngredient(key)}
                        className={`w-full min-h-[48px] text-left rounded-xl px-3 py-2.5 flex items-start gap-3 transition-all border ${
                          checked
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-neutral-400'
                            : 'bg-[#09090b] border-white/[0.06] hover:border-amber-500/35 text-neutral-100'
                        }`}
                      >
                        <span
                          className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 text-xs font-bold transition-colors ${
                            checked
                              ? 'bg-emerald-500 border-emerald-400 text-black'
                              : 'border-white/25 bg-transparent'
                          }`}
                        >
                          {checked ? '✓' : ''}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <span
                              className={`text-sm font-medium ${
                                checked ? 'line-through text-neutral-500' : 'text-white'
                              }`}
                            >
                              {ing.name}
                            </span>
                            <span
                              className={`text-xs font-mono px-2 py-0.5 rounded-md ${
                                checked
                                  ? 'bg-emerald-500/10 text-emerald-300/70'
                                  : 'bg-amber-500/15 text-amber-300'
                              }`}
                            >
                              {scaled}
                            </span>
                          </div>
                          {ing.prepNote && (
                            <p className="text-xs text-neutral-400 mt-0.5">{ing.prepNote}</p>
                          )}
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
