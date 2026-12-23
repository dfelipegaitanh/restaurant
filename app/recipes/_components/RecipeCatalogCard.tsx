'use client';

import React from 'react';
import Link from 'next/link';
import type { DifficultyLevel, RecipeGuide } from '@/types/recipes';

interface RecipeCatalogCardProps {
  recipe: RecipeGuide;
  querySuffix?: string;
}

const DIFFICULTY_STYLES: Record<DifficultyLevel, string> = {
  Fácil: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Media: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Avanzada: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
};

/** Catalog card linking to the full step-by-step preparation manual of a dish. */
export function RecipeCatalogCard({ recipe, querySuffix = '' }: RecipeCatalogCardProps) {
  const saucesCount = recipe.dressings.length;
  const marinadesCount = recipe.marinades.length;

  return (
    <Link
      href={`/recipes/${recipe.productId}${querySuffix}`}
      className="group flex flex-col rounded-2xl overflow-hidden bg-[#111114] border border-white/[0.08] hover:border-amber-500/45 transition-all duration-200 hover:-translate-y-0.5"
    >
      <div className="relative aspect-[16/10] bg-[#18181b] overflow-hidden">
        <img
          src={recipe.imageUrl}
          alt={recipe.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111114] via-transparent to-black/25" />

        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span
            className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border backdrop-blur-md ${DIFFICULTY_STYLES[recipe.difficulty]}`}
          >
            {recipe.difficulty}
          </span>
        </div>

        <div className="absolute top-3 right-3">
          <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-black/70 text-neutral-100 border border-white/15 backdrop-blur-md">
            ⏱ {recipe.totalMinutes} min
          </span>
        </div>
      </div>

      <div className="p-4 sm:p-5 flex-1 flex flex-col gap-3">
        <div className="space-y-1.5 flex-1">
          <span className="text-[11px] font-mono uppercase tracking-wider text-amber-400/90">
            {recipe.categoryName}
          </span>
          <h3 className="text-lg font-serif font-medium text-white group-hover:text-amber-200 transition-colors leading-snug">
            {recipe.title}
          </h3>
          <p className="text-xs text-neutral-400 leading-relaxed line-clamp-2">
            {recipe.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 text-[11px] font-mono text-neutral-300">
          <span className="px-2 py-1 rounded-md bg-white/[0.04] border border-white/[0.07]">
            🧂 {marinadesCount} {marinadesCount === 1 ? 'adobo' : 'adobos'}
          </span>
          <span className="px-2 py-1 rounded-md bg-white/[0.04] border border-white/[0.07]">
            🥣 {saucesCount} {saucesCount === 1 ? 'aderezo' : 'aderezos'}
          </span>
          <span className="px-2 py-1 rounded-md bg-white/[0.04] border border-white/[0.07]">
            👣 {recipe.cookingSteps.length} pasos
          </span>
        </div>

        <div className="pt-3 mt-auto border-t border-white/[0.06] flex items-center justify-between text-xs">
          <span className="text-neutral-500 font-mono">
            {recipe.servings} {recipe.servings === 1 ? 'porción' : 'porciones'}
          </span>
          <span className="text-amber-400 font-medium group-hover:translate-x-1 transition-transform">
            Ver paso a paso →
          </span>
        </div>
      </div>
    </Link>
  );
}
