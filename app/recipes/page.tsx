'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ALL_RECIPES,
  buildRecipesQuerySuffix,
  filterRecipes,
  RECIPE_CATEGORIES,
} from '@/lib/recipes';
import type { DifficultyLevel } from '@/types/recipes';
import { RecipesNavbar } from './_components/RecipesNavbar';
import { RecipeFiltersBar } from './_components/RecipeFiltersBar';
import { RecipeCatalogCard } from './_components/RecipeCatalogCard';

const VALID_CATEGORY_IDS = new Set<string>(RECIPE_CATEGORIES.map((c) => c.id));
const VALID_DIFFICULTIES = new Set<DifficultyLevel>(['Fácil', 'Media', 'Avanzada']);

function parseCategoryParam(value: string | null): string {
  return value && VALID_CATEGORY_IDS.has(value) ? value : 'ALL';
}

function parseDifficultyParam(value: string | null): DifficultyLevel | 'ALL' {
  return value && VALID_DIFFICULTIES.has(value as DifficultyLevel)
    ? (value as DifficultyLevel)
    : 'ALL';
}

function RecipesCatalogContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [selectedCategory, setSelectedCategory] = useState<string>(() =>
    parseCategoryParam(searchParams.get('category'))
  );
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel | 'ALL'>(() =>
    parseDifficultyParam(searchParams.get('difficulty'))
  );
  const [searchQuery, setSearchQuery] = useState<string>(() => searchParams.get('q') || '');

  // Keep state synced when navigating via browser Back/Forward or navbar links
  useEffect(() => {
    const nextCat = parseCategoryParam(searchParams.get('category'));
    const nextDiff = parseDifficultyParam(searchParams.get('difficulty'));
    const nextQ = searchParams.get('q') || '';
    setSelectedCategory((prev) => (prev === nextCat ? prev : nextCat));
    setSelectedDifficulty((prev) => (prev === nextDiff ? prev : nextDiff));
    setSearchQuery((prev) => (prev === nextQ ? prev : nextQ));
  }, [searchParams]);

  const updateUrlFilters = useCallback(
    (next: { categoryId: string; difficulty: DifficultyLevel | 'ALL'; query: string }) => {
      const suffix = buildRecipesQuerySuffix(next);
      router.replace(`/recipes${suffix}`, { scroll: false });
    },
    [router]
  );

  const handleCategoryChange = useCallback(
    (categoryId: string) => {
      setSelectedCategory(categoryId);
      updateUrlFilters({ categoryId, difficulty: selectedDifficulty, query: searchQuery });
    },
    [selectedDifficulty, searchQuery, updateUrlFilters]
  );

  const handleDifficultyChange = useCallback(
    (difficulty: DifficultyLevel | 'ALL') => {
      setSelectedDifficulty(difficulty);
      updateUrlFilters({ categoryId: selectedCategory, difficulty, query: searchQuery });
    },
    [selectedCategory, searchQuery, updateUrlFilters]
  );

  const handleSearchChange = useCallback(
    (query: string) => {
      setSearchQuery(query);
      updateUrlFilters({ categoryId: selectedCategory, difficulty: selectedDifficulty, query });
    },
    [selectedCategory, selectedDifficulty, updateUrlFilters]
  );

  const activeQuerySuffix = useMemo(
    () =>
      buildRecipesQuerySuffix({
        categoryId: selectedCategory,
        difficulty: selectedDifficulty,
        query: searchQuery,
      }),
    [selectedCategory, selectedDifficulty, searchQuery]
  );

  const matchingWithoutCategory = useMemo(
    () =>
      filterRecipes({
        difficulty: selectedDifficulty,
        query: searchQuery,
      }),
    [selectedDifficulty, searchQuery]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const recipe of matchingWithoutCategory) {
      counts[recipe.categoryId] = (counts[recipe.categoryId] || 0) + 1;
    }
    return counts;
  }, [matchingWithoutCategory]);

  const filteredRecipes = useMemo(
    () =>
      selectedCategory === 'ALL'
        ? matchingWithoutCategory
        : matchingWithoutCategory.filter((recipe) => recipe.categoryId === selectedCategory),
    [matchingWithoutCategory, selectedCategory]
  );

  const handleClearFilters = useCallback(() => {
    setSelectedCategory('ALL');
    setSelectedDifficulty('ALL');
    setSearchQuery('');
    router.replace('/recipes', { scroll: false });
  }, [router]);

  return (
    <div className="min-h-screen bg-[#09090b] text-neutral-200 flex flex-col">
      <RecipesNavbar subtitle="Manual de Cocina" recipesHref={`/recipes${activeQuerySuffix}`} />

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
          totalMatching={matchingWithoutCategory.length}
          totalRecipes={ALL_RECIPES.length}
          filteredCount={filteredRecipes.length}
          selectedCategory={selectedCategory}
          selectedDifficulty={selectedDifficulty}
          searchQuery={searchQuery}
          onCategoryChange={handleCategoryChange}
          onDifficultyChange={handleDifficultyChange}
          onSearchChange={handleSearchChange}
          onClearFilters={handleClearFilters}
        />

        {/* Grid */}
        {filteredRecipes.length > 0 ? (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredRecipes.map((recipe) => (
              <RecipeCatalogCard
                key={recipe.productId}
                recipe={recipe}
                querySuffix={activeQuerySuffix}
              />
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

/** Catalog page listing all Bistro OS dishes with URL-persisted search, category, and difficulty filters. */
export default function RecipesCatalogPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#09090b]" />}>
      <RecipesCatalogContent />
    </Suspense>
  );
}
