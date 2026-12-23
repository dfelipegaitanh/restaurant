'use client';

import { useCallback, useEffect, useState } from 'react';

interface PersistedChecklistState {
  checkedIngredients: string[];
  completedSteps: number[];
  servingsMultiplier: number;
}

const VALID_MULTIPLIERS = new Set([1, 2, 4]);

function getStorageKey(productId: string): string {
  return `bistro-recipe-progress:${productId}`;
}

function readPersistedState(productId: string): PersistedChecklistState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(getStorageKey(productId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedChecklistState>;
    const multiplier =
      typeof parsed.servingsMultiplier === 'number' &&
      VALID_MULTIPLIERS.has(parsed.servingsMultiplier)
        ? parsed.servingsMultiplier
        : 1;
    return {
      checkedIngredients: Array.isArray(parsed.checkedIngredients)
        ? parsed.checkedIngredients.filter((item): item is string => typeof item === 'string')
        : [],
      completedSteps: Array.isArray(parsed.completedSteps)
        ? parsed.completedSteps.filter((step): step is number => typeof step === 'number')
        : [],
      servingsMultiplier: multiplier,
    };
  } catch {
    return null;
  }
}

/**
 * Manages persisted ingredient checklist, completed cooking steps,
 * and servings multiplier (1x / 2x / 4x) per recipe.
 */
export function useRecipeChecklist(productId: string) {
  const [checkedIngredients, setCheckedIngredients] = useState<Set<string>>(() => new Set());
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(() => new Set());
  const [servingsMultiplier, setServingsMultiplier] = useState<number>(1);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const saved = readPersistedState(productId);
    if (saved) {
      setCheckedIngredients(new Set(saved.checkedIngredients));
      setCompletedSteps(new Set(saved.completedSteps));
      setServingsMultiplier(saved.servingsMultiplier);
    } else {
      setCheckedIngredients(new Set());
      setCompletedSteps(new Set());
      setServingsMultiplier(1);
    }
    setHydrated(true);
  }, [productId]);

  useEffect(() => {
    if (!hydrated || typeof window === 'undefined') return;
    try {
      const payload: PersistedChecklistState = {
        checkedIngredients: Array.from(checkedIngredients),
        completedSteps: Array.from(completedSteps),
        servingsMultiplier,
      };
      window.localStorage.setItem(getStorageKey(productId), JSON.stringify(payload));
    } catch {
      // Ignore quota / private mode storage errors
    }
  }, [productId, hydrated, checkedIngredients, completedSteps, servingsMultiplier]);

  const toggleIngredient = useCallback((key: string) => {
    setCheckedIngredients((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  }, []);

  const toggleStep = useCallback((stepNumber: number) => {
    setCompletedSteps((prev) => {
      const next = new Set(prev);
      if (next.has(stepNumber)) {
        next.delete(stepNumber);
      } else {
        next.add(stepNumber);
      }
      return next;
    });
  }, []);

  const setMultiplier = useCallback((multiplier: number) => {
    if (VALID_MULTIPLIERS.has(multiplier)) {
      setServingsMultiplier(multiplier);
    }
  }, []);

  const resetProgress = useCallback(() => {
    setCheckedIngredients(new Set());
    setCompletedSteps(new Set());
    setServingsMultiplier(1);
  }, []);

  return {
    checkedIngredients,
    completedSteps,
    servingsMultiplier,
    toggleIngredient,
    toggleStep,
    setMultiplier,
    resetProgress,
  };
}
