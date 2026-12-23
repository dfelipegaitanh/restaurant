'use client';

import React, { useState } from 'react';
import type { RecipeGuide } from '@/types/recipes';
import { useRecipeChecklist } from '../_hooks/useRecipeChecklist';
import { useStepTimer } from '../_hooks/useStepTimer';
import { RecipesNavbar } from './RecipesNavbar';
import { RecipeHeroHeader } from './RecipeHeroHeader';
import { IngredientsChecklist } from './IngredientsChecklist';
import { MarinadesAndDressingsPanel } from './MarinadesAndDressingsPanel';
import { CookingTimeline } from './CookingTimeline';
import { PlatingBlueprint } from './PlatingBlueprint';
import { BeginnerTipsBox } from './BeginnerTipsBox';

type SectionTab = 'all' | 'ingredientes' | 'salsas' | 'coccion' | 'emplatado';

interface RecipeDetailViewProps {
  recipe: RecipeGuide;
  prevRecipe: RecipeGuide | null;
  nextRecipe: RecipeGuide | null;
  returnQuerySuffix?: string;
}

/** Client orchestrator for an individual recipe manual page. */
export function RecipeDetailView({
  recipe,
  prevRecipe,
  nextRecipe,
  returnQuerySuffix = '',
}: RecipeDetailViewProps) {
  const [activeTab, setActiveTab] = useState<SectionTab>('all');
  const {
    checkedIngredients,
    completedSteps,
    servingsMultiplier,
    toggleIngredient,
    toggleStep,
    setMultiplier,
    resetProgress,
  } = useRecipeChecklist(recipe.productId);
  const timer = useStepTimer();

  const doughs = recipe.doughs || [];
  const hasSauces = doughs.length > 0 || recipe.marinades.length > 0 || recipe.dressings.length > 0;

  const tabs: Array<{ id: SectionTab; label: string; show: boolean }> = [
    { id: 'all', label: 'Vista completa', show: true },
    { id: 'ingredientes', label: `Ingredientes (${recipe.ingredients.length})`, show: true },
    {
      id: 'salsas',
      label:
        doughs.length > 0
          ? `Masas, adobos y salsas (${doughs.length + recipe.marinades.length + recipe.dressings.length})`
          : `Adobos y aderezos (${recipe.marinades.length + recipe.dressings.length})`,
      show: hasSauces,
    },
    { id: 'coccion', label: `Cocción (${recipe.cookingSteps.length} pasos)`, show: true },
    { id: 'emplatado', label: `Emplatado (${recipe.platingLayers.length} capas)`, show: true },
  ];

  const showSection = (id: SectionTab) => activeTab === 'all' || activeTab === id;

  const backToCatalogHref = `/recipes${returnQuerySuffix}`;

  return (
    <div className="min-h-screen bg-[#09090b] text-neutral-200 flex flex-col">
      <RecipesNavbar subtitle={recipe.categoryName} recipesHref={backToCatalogHref} />

      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-8 space-y-8 flex-1">
        <RecipeHeroHeader
          recipe={recipe}
          servingsMultiplier={servingsMultiplier}
          onMultiplierChange={setMultiplier}
          backHref={backToCatalogHref}
        />

        {/* Quick View Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {tabs
            .filter((tab) => tab.show)
            .map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`shrink-0 min-h-[44px] px-4 rounded-xl text-xs font-medium border transition-all ${
                    active
                      ? 'bg-amber-500 text-black border-amber-400'
                      : 'bg-[#111114] text-neutral-300 border-white/[0.08] hover:border-amber-500/40'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
        </div>

        {/* Active Timer Banner (floating when user scrolls away from step) */}
        {timer.activeStepNumber !== null && (
          <div
            className={`rounded-2xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 ${
              timer.isFinished
                ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-100'
                : 'bg-amber-500/15 border-amber-500/35 text-amber-100'
            }`}
          >
            <div className="text-xs sm:text-sm font-mono flex items-center gap-2.5">
              <span>{timer.isFinished ? '🔔' : '⏱️'}</span>
              <span>
                {timer.isFinished
                  ? `¡Se cumplió el tiempo del Paso ${timer.activeStepNumber}! Revisa la señal visual.`
                  : `Temporizador activo — Paso ${timer.activeStepNumber}: ${String(
                      Math.floor(timer.remainingSeconds / 60)
                    ).padStart(2, '0')}:${String(timer.remainingSeconds % 60).padStart(2, '0')}`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {!timer.isFinished && (
                <button
                  type="button"
                  onClick={timer.isRunning ? timer.pauseTimer : timer.resumeTimer}
                  className="min-h-[38px] px-3 rounded-lg bg-black/40 border border-white/15 text-xs"
                >
                  {timer.isRunning ? 'Pausar' : 'Reanudar'}
                </button>
              )}
              <button
                type="button"
                onClick={timer.resetTimer}
                className="min-h-[38px] px-3 rounded-lg bg-black/30 border border-white/10 text-xs"
              >
                Cerrar
              </button>
            </div>
          </div>
        )}

        <div className="space-y-12">
          {showSection('ingredientes') && (
            <IngredientsChecklist
              ingredients={recipe.ingredients}
              checkedIngredients={checkedIngredients}
              servingsMultiplier={servingsMultiplier}
              onToggleIngredient={toggleIngredient}
            />
          )}

          {showSection('salsas') && hasSauces && (
            <MarinadesAndDressingsPanel
              doughs={doughs}
              marinades={recipe.marinades}
              dressings={recipe.dressings}
            />
          )}

          {showSection('coccion') && (
            <CookingTimeline
              steps={recipe.cookingSteps}
              completedSteps={completedSteps}
              onToggleStep={toggleStep}
              timer={timer}
            />
          )}

          {showSection('emplatado') && (
            <PlatingBlueprint
              title={recipe.title}
              imageUrl={recipe.imageUrl}
              layers={recipe.platingLayers}
              summary={recipe.platingSummary}
            />
          )}
        </div>

        <BeginnerTipsBox
          tips={recipe.chefTipsForBeginners}
          prevRecipe={prevRecipe}
          nextRecipe={nextRecipe}
          onResetProgress={resetProgress}
          querySuffix={returnQuerySuffix}
        />
      </main>

      <footer className="border-t border-white/[0.06] py-6 px-6 text-center text-xs text-neutral-500 font-mono mt-10">
        Bistro OS — Manual de Cocina & Preparación
      </footer>
    </div>
  );
}
