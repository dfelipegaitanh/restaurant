'use client';

import React, { useMemo, useState } from 'react';
import { ALL_RECIPES, ALL_SHARED_BASES, filterRecipes, RECIPE_CATEGORIES } from '@/lib/recipes';
import type { DifficultyLevel } from '@/types/recipes';
import { RecipesNavbar } from './_components/RecipesNavbar';
import { RecipeFiltersBar } from './_components/RecipeFiltersBar';
import { RecipeCatalogCard } from './_components/RecipeCatalogCard';
import { SauceQuickHoverCard } from './_components/SauceQuickHoverCard';

/** Catalog page listing all Bistro OS dishes and quick-preview house bases with filters. */
export default function RecipesCatalogPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [baseKindFilter, setBaseKindFilter] = useState<'ALL' | 'adobo' | 'aderezo'>('ALL');

  const visibleBases = useMemo(
    () =>
      baseKindFilter === 'ALL'
        ? ALL_SHARED_BASES
        : ALL_SHARED_BASES.filter((base) => base.kind === baseKindFilter),
    [baseKindFilter]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const recipe of ALL_RECIPES) {
      counts[recipe.categoryId] = (counts[recipe.categoryId] || 0) + 1;
    }
    return counts;
  }, []);

  const filteredRecipes = useMemo(
    () =>
      filterRecipes({
        categoryId: selectedCategory,
        difficulty: selectedDifficulty,
        query: searchQuery,
      }),
    [selectedCategory, selectedDifficulty, searchQuery]
  );

  const handleClearFilters = () => {
    setSelectedCategory('ALL');
    setSelectedDifficulty('ALL');
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-neutral-200 flex flex-col">
      <RecipesNavbar subtitle="Manual de Cocina" />

      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-10 space-y-8 flex-1">
        {/* Hero */}
        <header className="space-y-3 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-mono uppercase tracking-wider bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
            <span>📖 Guía visual para cero experiencia</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-serif font-light tracking-tight text-white">
            Manual de <span className="italic font-normal text-amber-200">Recetas & Preparación</span>
          </h1>
          <p className="text-sm sm:text-base text-neutral-400 leading-relaxed">
            Cada plato del menú explicado sin jerga enredada: adobos, salsas de la casa, nivel de fuego, tiempos con temporizador, señales visuales para no quemar nada y emplatado capa por capa.
          </p>
        </header>

        {/* Filters */}
        <RecipeFiltersBar
          categories={RECIPE_CATEGORIES}
          categoryCounts={categoryCounts}
          totalRecipes={ALL_RECIPES.length}
          filteredCount={filteredRecipes.length}
          selectedCategory={selectedCategory}
          selectedDifficulty={selectedDifficulty}
          searchQuery={searchQuery}
          onCategoryChange={setSelectedCategory}
          onDifficultyChange={setSelectedDifficulty}
          onSearchChange={setSearchQuery}
          onClearFilters={handleClearFilters}
        />

        {/* House Bases Quick-Recipe Library */}
        <section className="rounded-2xl bg-[#111114] border border-white/[0.08] p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-widest text-emerald-400">
                Biblioteca rápida
              </span>
              <h2 className="text-xl sm:text-2xl font-serif text-white mt-0.5">
                Salsas, Adobos & Bases de la Casa ({ALL_SHARED_BASES.length})
              </h2>
              <p className="text-xs text-neutral-400 mt-0.5">
                Pasa el cursor o toca cualquier base para ver la foto de textura esperada y su receta rápida.
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {([
                { id: 'ALL', label: `Todas (${ALL_SHARED_BASES.length})` },
                { id: 'adobo', label: '🧂 Adobos' },
                { id: 'aderezo', label: '🥣 Aderezos' },
              ] as const).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setBaseKindFilter(option.id)}
                  className={`min-h-[38px] px-3 rounded-xl text-[11px] font-mono border transition-colors ${
                    baseKindFilter === option.id
                      ? 'bg-amber-500 text-black border-amber-400 font-semibold'
                      : 'bg-[#09090b] text-neutral-300 border-white/[0.08] hover:border-amber-500/40'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 sauce-trigger-group">
            {visibleBases.map((base) => (
              <SauceQuickHoverCard key={base.id} item={base} variant="pill" />
            ))}
          </div>
        </section>

        {/* Grid */}
        {filteredRecipes.length > 0 ? (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredRecipes.map((recipe) => (
              <RecipeCatalogCard key={recipe.productId} recipe={recipe} />
            ))}
          </section>
        ) : (
          <div className="rounded-2xl bg-[#111114] border border-white/[0.08] p-12 text-center space-y-3">
            <div className="text-4xl">🍳</div>
            <h2 className="text-xl font-serif text-white">No encontramos recetas con ese filtro</h2>
            <p className="text-sm text-neutral-400">
              Prueba buscando otro ingrediente, salsa (como hogao, tártara o lulo) o limpia los filtros.
            </p>
            <button
              type="button"
              onClick={handleClearFilters}
              className="mt-2 min-h-[44px] px-5 rounded-xl bg-amber-500 text-black text-xs font-semibold hover:bg-amber-400 transition-colors"
            >
              Ver las {ALL_RECIPES.length} recetas
            </button>
          </div>
        )}
      </main>

      <footer className="border-t border-white/[0.06] py-6 px-6 text-center text-xs text-neutral-500 font-mono">
        Bistro OS — Manual de Cocina & Preparación ({ALL_RECIPES.length} platos documentados)
      </footer>
    </div>
  );
}
