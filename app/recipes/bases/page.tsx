'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ALL_RECIPES, ALL_SHARED_BASES } from '@/lib/recipes';
import type { RecipeGuide } from '@/types/recipes';
import { RecipesNavbar } from '../_components/RecipesNavbar';
import { SauceQuickHoverCard } from '../_components/SauceQuickHoverCard';

type BaseKindFilter = 'ALL' | 'masa' | 'adobo' | 'aderezo';

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

/** Dedicated library page for the 24 house sauces, marinades, and culinary bases. */
export default function RecipesBasesPage() {
  const [kindFilter, setKindFilter] = useState<BaseKindFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const recipesByBaseId = useMemo(() => {
    const map = new Map<string, RecipeGuide[]>();
    for (const recipe of ALL_RECIPES) {
      for (const base of [...(recipe.doughs || []), ...recipe.marinades, ...recipe.dressings]) {
        const list = map.get(base.id) || [];
        if (!list.some((r) => r.productId === recipe.productId)) {
          list.push(recipe);
        }
        map.set(base.id, list);
      }
    }
    return map;
  }, []);

  const counts = useMemo(() => {
    let masas = 0;
    let adobos = 0;
    let aderezos = 0;
    for (const base of ALL_SHARED_BASES) {
      if (base.kind === 'masa') masas += 1;
      else if (base.kind === 'adobo') adobos += 1;
      else aderezos += 1;
    }
    return { total: ALL_SHARED_BASES.length, masas, adobos, aderezos };
  }, []);

  const filteredBases = useMemo(() => {
    const q = normalizeText(searchQuery);
    return ALL_SHARED_BASES.filter((base) => {
      if (kindFilter !== 'ALL' && base.kind !== kindFilter) return false;
      if (!q) return true;

      const linkedDishes = (recipesByBaseId.get(base.id) || []).map((r) => r.title);
      const haystack = normalizeText(
        [
          base.name,
          base.beginnerTip,
          ...base.ingredients.map((i) => i.name),
          ...linkedDishes,
        ].join(' ')
      );
      return haystack.includes(q);
    });
  }, [kindFilter, searchQuery, recipesByBaseId]);

  return (
    <div className="min-h-screen bg-[#09090b] text-neutral-200 flex flex-col">
      <RecipesNavbar subtitle="Salsas & Bases" />

      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-10 space-y-8 flex-1">
        {/* Hero */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-mono uppercase tracking-wider bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
              <span>🥣 Mis en place previo de la casa</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-serif font-light tracking-tight text-white">
              Salsas, Adobos & <span className="italic font-normal text-emerald-300">Bases</span>
            </h1>
            <p className="text-sm sm:text-base text-neutral-400 leading-relaxed">
              Las {ALL_SHARED_BASES.length} preparaciones maestras de la cocina. Pasa el cursor o toca cualquier base para abrir la receta rápida en pantalla, o revisa en qué platos del menú se usa.
            </p>
          </div>

          <Link
            href="/recipes"
            className="self-start md:self-auto min-h-[44px] px-4 rounded-xl bg-[#111114] border border-white/[0.1] hover:border-amber-500/45 text-xs font-medium text-neutral-200 hover:text-amber-200 transition-colors inline-flex items-center gap-2 shrink-0"
          >
            <span>←</span>
            <span>Ver catálogo de platos ({ALL_RECIPES.length})</span>
          </Link>
        </header>

        {/* Search + Filter Bar */}
        <section className="bg-[#111114] border border-white/[0.08] rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
            <div className="relative flex-1">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500 text-sm pointer-events-none">
                🔎
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar salsa, adobo, ingrediente o plato (ej. ajo, lulo, chicharrón)..."
                aria-label="Buscar salsas y bases"
                className="w-full min-h-[46px] pl-10 pr-4 rounded-xl bg-[#09090b] border border-white/[0.1] text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-emerald-500/60 transition-colors"
              />
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {([
                { id: 'ALL', label: `Todas (${counts.total})` },
                { id: 'masa', label: `🥖 Masas (${counts.masas})` },
                { id: 'adobo', label: `🧂 Adobos (${counts.adobos})` },
                { id: 'aderezo', label: `🥣 Aderezos y Salsas (${counts.aderezos})` },
              ] as const).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setKindFilter(option.id)}
                  className={`min-h-[44px] px-3.5 rounded-xl text-xs font-medium border transition-colors ${
                    kindFilter === option.id
                      ? 'bg-emerald-500/20 text-emerald-200 border-emerald-500/45'
                      : 'bg-[#09090b] text-neutral-400 border-white/[0.08] hover:text-white hover:border-white/[0.18]'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-neutral-400">
            <span className="font-mono">
              Mostrando <strong className="text-white">{filteredBases.length}</strong> de {counts.total} bases
            </span>
            {(kindFilter !== 'ALL' || searchQuery.trim().length > 0) && (
              <button
                type="button"
                onClick={() => {
                  setKindFilter('ALL');
                  setSearchQuery('');
                }}
                className="text-emerald-400 hover:text-emerald-300 font-medium min-h-[36px] px-2"
              >
                Limpiar filtros
              </button>
            )}
          </div>
        </section>

        {/* Bases Cards Grid */}
        {filteredBases.length > 0 ? (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sauce-trigger-group">
            {filteredBases.map((base) => {
              const isDough = base.kind === 'masa';
              const isMarinade = base.kind === 'adobo';
              const usedIn = recipesByBaseId.get(base.id) || [];

              return (
                <article
                  key={base.id}
                  className={`rounded-2xl bg-[#111114] border p-4 sm:p-5 flex flex-col gap-4 transition-colors ${
                    isDough
                      ? 'border-orange-500/20 hover:border-orange-500/40'
                      : isMarinade
                      ? 'border-amber-500/20 hover:border-amber-500/40'
                      : 'border-emerald-500/20 hover:border-emerald-500/40'
                  }`}
                >
                  {/* Support photo + quick-recipe hovercard trigger */}
                  <SauceQuickHoverCard item={base} variant="thumbnail" />

                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`text-[10px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                          isDough
                            ? 'bg-orange-500/15 text-orange-300 border-orange-500/30'
                            : isMarinade
                            ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                            : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        }`}
                      >
                        {isDough
                          ? '🥖 Masa artesanal'
                          : isMarinade
                          ? '🧂 Adobo / Marinado'
                          : '🥣 Aderezo / Salsa'}
                      </span>
                      {base.restTime && (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/[0.05] text-neutral-300 border border-white/[0.08]">
                          ⏳ {base.restTime}
                        </span>
                      )}
                    </div>

                    <h2 className="text-lg font-serif font-medium text-white leading-snug">
                      {base.name}
                    </h2>

                    <div className="text-xs font-mono text-neutral-400 space-y-0.5">
                      <div>Rendimiento: <span className="text-neutral-200">{base.yield}</span></div>
                      {base.shelfLife && (
                        <div>Conservación: <span className="text-neutral-300">{base.shelfLife}</span></div>
                      )}
                    </div>
                  </div>

                  {/* Quick-recipe pill trigger (handy for touch & keyboard) */}
                  <div>
                    <SauceQuickHoverCard
                      item={base}
                      variant="pill"
                      compactLabel="Receta rápida (pasos e ingredientes)"
                    />
                  </div>

                  {/* Linked Dishes */}
                  {usedIn.length > 0 && (
                    <div className="pt-3 border-t border-white/[0.06] space-y-1.5">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">
                        Se usa en ({usedIn.length} {usedIn.length === 1 ? 'plato' : 'platos'})
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {usedIn.slice(0, 3).map((recipe) => (
                          <Link
                            key={recipe.productId}
                            href={`/recipes/${recipe.productId}`}
                            className="text-[11px] px-2 py-1 rounded-lg bg-[#09090b] border border-white/[0.08] hover:border-amber-500/45 text-neutral-300 hover:text-amber-200 transition-colors truncate max-w-[14rem]"
                          >
                            {recipe.title}
                          </Link>
                        ))}
                        {usedIn.length > 3 && (
                          <span className="text-[11px] font-mono px-2 py-1 rounded-lg bg-white/[0.04] text-neutral-400">
                            +{usedIn.length - 3} más
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </section>
        ) : (
          <div className="rounded-2xl bg-[#111114] border border-white/[0.08] p-12 text-center space-y-3">
            <div className="text-4xl">🥣</div>
            <h2 className="text-xl font-serif text-white">No encontramos bases con ese filtro</h2>
            <p className="text-sm text-neutral-400">
              Prueba buscando otro ingrediente o limpia los filtros para ver las {counts.total} bases de la casa.
            </p>
            <button
              type="button"
              onClick={() => {
                setKindFilter('ALL');
                setSearchQuery('');
              }}
              className="mt-2 min-h-[44px] px-5 rounded-xl bg-emerald-500 text-black text-xs font-semibold hover:bg-emerald-400 transition-colors"
            >
              Ver las {counts.total} bases
            </button>
          </div>
        )}
      </main>

      <footer className="border-t border-white/[0.06] py-6 px-6 text-center text-xs text-neutral-500 font-mono">
        Bistro OS — Biblioteca de Salsas, Adobos & Bases ({ALL_SHARED_BASES.length} recetas base)
      </footer>
    </div>
  );
}
