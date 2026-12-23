'use client';

import React from 'react';
import Link from 'next/link';
import type { RecipeGuide } from '@/types/recipes';

interface BeginnerTipsBoxProps {
  tips: string[];
  prevRecipe: RecipeGuide | null;
  nextRecipe: RecipeGuide | null;
  onResetProgress: () => void;
  querySuffix?: string;
}

/** Final beginner notes, progress reset button, and sibling recipe navigation. */
export function BeginnerTipsBox({
  tips,
  prevRecipe,
  nextRecipe,
  onResetProgress,
  querySuffix = '',
}: BeginnerTipsBoxProps) {
  return (
    <section className="space-y-6 pt-2">
      <div className="rounded-2xl bg-gradient-to-br from-amber-500/[0.08] to-[#111114] border border-amber-500/25 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-widest text-amber-300">
              Trucos de cocina real
            </span>
            <h2 className="text-xl sm:text-2xl font-serif text-white mt-0.5">
              Consejos clave si es tu primera vez
            </h2>
          </div>

          <button
            type="button"
            onClick={onResetProgress}
            className="min-h-[44px] px-4 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.12] text-xs font-medium text-neutral-200 transition-colors shrink-0"
          >
            ↺ Reiniciar checklist
          </button>
        </div>

        <ul className="space-y-2.5">
          {tips.map((tip, idx) => (
            <li
              key={`tip-${idx}`}
              className="flex items-start gap-2.5 text-sm text-neutral-200 leading-relaxed"
            >
              <span className="text-amber-400 font-bold mt-0.5">•</span>
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Sibling navigation */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {prevRecipe ? (
          <Link
            href={`/recipes/${prevRecipe.productId}${querySuffix}`}
            className="rounded-2xl bg-[#111114] border border-white/[0.08] hover:border-amber-500/40 p-4 flex items-center gap-3.5 transition-colors group"
          >
            <img
              src={prevRecipe.imageUrl}
              alt={prevRecipe.title}
              className="w-16 h-16 rounded-xl object-cover shrink-0 bg-[#18181b]"
            />
            <div className="min-w-0">
              <div className="text-[11px] font-mono text-neutral-500">← Receta anterior</div>
              <div className="text-sm font-serif text-white group-hover:text-amber-200 truncate mt-0.5">
                {prevRecipe.title}
              </div>
            </div>
          </Link>
        ) : (
          <div />
        )}

        {nextRecipe && (
          <Link
            href={`/recipes/${nextRecipe.productId}${querySuffix}`}
            className="rounded-2xl bg-[#111114] border border-white/[0.08] hover:border-amber-500/40 p-4 flex items-center justify-between gap-3.5 transition-colors group text-right"
          >
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-mono text-neutral-500">Siguiente receta →</div>
              <div className="text-sm font-serif text-white group-hover:text-amber-200 truncate mt-0.5">
                {nextRecipe.title}
              </div>
            </div>
            <img
              src={nextRecipe.imageUrl}
              alt={nextRecipe.title}
              className="w-16 h-16 rounded-xl object-cover shrink-0 bg-[#18181b]"
            />
          </Link>
        )}
      </div>
    </section>
  );
}
