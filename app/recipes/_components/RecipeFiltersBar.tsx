'use client';

import React from 'react';
import type { DifficultyLevel, RecipeCategoryMeta } from '@/types/recipes';

interface RecipeFiltersBarProps {
  categories: RecipeCategoryMeta[];
  categoryCounts: Record<string, number>;
  totalMatching: number;
  totalRecipes: number;
  filteredCount: number;
  selectedCategory: string;
  selectedDifficulty: DifficultyLevel | 'ALL';
  searchQuery: string;
  onCategoryChange: (categoryId: string) => void;
  onDifficultyChange: (difficulty: DifficultyLevel | 'ALL') => void;
  onSearchChange: (query: string) => void;
  onClearFilters: () => void;
}

const DIFFICULTIES: Array<{ value: DifficultyLevel | 'ALL'; label: string }> = [
  { value: 'ALL', label: 'Todas' },
  { value: 'Fácil', label: '🟢 Fácil' },
  { value: 'Media', label: '🟠 Media' },
  { value: 'Avanzada', label: '🔴 Avanzada' },
];

/** Search, category pills, and difficulty selector for the recipes catalog. */
export function RecipeFiltersBar({
  categories,
  categoryCounts,
  totalMatching,
  totalRecipes,
  filteredCount,
  selectedCategory,
  selectedDifficulty,
  searchQuery,
  onCategoryChange,
  onDifficultyChange,
  onSearchChange,
  onClearFilters,
}: RecipeFiltersBarProps) {
  const hasFilters =
    selectedCategory !== 'ALL' || selectedDifficulty !== 'ALL' || searchQuery.trim().length > 0;

  return (
    <section className="space-y-4 bg-[#111114] border border-white/[0.08] rounded-2xl p-4 sm:p-5">
      <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
        {/* Search Input */}
        <div className="relative flex-1">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500 text-sm pointer-events-none">
            🔎
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar plato, ingrediente o salsa (ej. hogao, chicharrón, lulo)..."
            aria-label="Buscar recetas"
            className="w-full min-h-[46px] pl-10 pr-4 rounded-xl bg-[#09090b] border border-white/[0.1] text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-amber-500/60 transition-colors"
          />
        </div>

        {/* Difficulty Pills */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {DIFFICULTIES.map((diff) => {
            const active = selectedDifficulty === diff.value;
            return (
              <button
                key={diff.value}
                type="button"
                onClick={() => onDifficultyChange(diff.value)}
                className={`min-h-[44px] px-3.5 rounded-xl text-xs font-medium transition-all border ${
                  active
                    ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                    : 'bg-[#09090b] text-neutral-400 border-white/[0.08] hover:text-white hover:border-white/[0.18]'
                }`}
              >
                {diff.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => onCategoryChange('ALL')}
          className={`shrink-0 min-h-[44px] px-4 rounded-xl text-xs font-medium transition-all border flex items-center gap-2 ${
            selectedCategory === 'ALL'
              ? 'bg-white text-black border-white'
              : 'bg-white/[0.03] text-neutral-300 border-white/[0.08] hover:bg-white/[0.07]'
          }`}
        >
          <span>Todas</span>
          <span
            className={`text-[11px] font-mono px-1.5 py-0.5 rounded-full ${
              selectedCategory === 'ALL' ? 'bg-black/15 text-black' : 'bg-white/[0.08] text-neutral-400'
            }`}
          >
            {totalMatching}
          </span>
        </button>

        {categories.map((cat) => {
          const active = selectedCategory === cat.id;
          const count = categoryCounts[cat.id] || 0;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onCategoryChange(cat.id)}
              className={`shrink-0 min-h-[44px] px-4 rounded-xl text-xs font-medium transition-all border flex items-center gap-2 ${
                active
                  ? 'bg-amber-500 text-black border-amber-400'
                  : count === 0
                  ? 'bg-white/[0.02] text-neutral-500 border-white/[0.06] opacity-65 hover:opacity-100 hover:bg-white/[0.05]'
                  : 'bg-white/[0.03] text-neutral-300 border-white/[0.08] hover:bg-white/[0.07]'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.name}</span>
              <span
                className={`text-[11px] font-mono px-1.5 py-0.5 rounded-full ${
                  active ? 'bg-black/15 text-black' : 'bg-white/[0.08] text-neutral-400'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Results counter */}
      <div className="flex items-center justify-between text-xs text-neutral-400 pt-1">
        <span className="font-mono">
          Mostrando <strong className="text-white">{filteredCount}</strong> de {totalRecipes} recetas
        </span>
        {hasFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="text-amber-400 hover:text-amber-300 font-medium min-h-[36px] px-2"
          >
            Limpiar filtros
          </button>
        )}
      </div>
    </section>
  );
}
