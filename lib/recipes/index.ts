import type {
  RecipeCategoryMeta,
  RecipeFilterOptions,
  RecipeGuide,
  SauceOrMarinade,
} from '../../types/recipes.ts';
import { SHARED_BASES } from './data/shared-bases.ts';
import { BURGER_RECIPES } from './data/burgers.ts';
import { DOG_RECIPES } from './data/dogs.ts';
import { SALCHIPAPA_RECIPES } from './data/salchipapas.ts';
import { PIZZA_RECIPES } from './data/pizzas.ts';
import { SIDE_RECIPES } from './data/sides.ts';
import { DRINK_RECIPES } from './data/drinks.ts';
import { DESSERT_RECIPES } from './data/desserts.ts';

export const RECIPE_CATEGORIES: RecipeCategoryMeta[] = [
  {
    id: 'burgers',
    name: 'Hamburguesas Criollas',
    icon: '🍔',
    description: 'Sellado de carne, smash, caramelizados y montaje por capas.',
  },
  {
    id: 'dogs',
    name: 'Perros Calientes Salvajes',
    icon: '🌭',
    description: 'Embutidos, salsas clásicas, crocantes y gratinados.',
  },
  {
    id: 'salchipapas',
    name: 'Salchipapas Monumentales',
    icon: '🍟',
    description: 'Doble cocción de papa, chicharrón, carnes y baños de queso.',
  },
  {
    id: 'pizzas',
    name: 'Pizzas Carnívoras',
    icon: '🍕',
    description: 'Masas artesanales, pomodoro sin cebolla, puras carnes, quesos y salsa rosada.',
  },
  {
    id: 'sides',
    name: 'Acompañamientos & Entradas',
    icon: '🥟',
    description: 'Gajos rústicos, yuca crocante, empanaditas y arepas.',
  },
  {
    id: 'drinks',
    name: 'Bebidas Artesanales',
    icon: '🍹',
    description: 'Frappés, sodas frescas y clásicos fríos en su punto.',
  },
  {
    id: 'desserts',
    name: 'Postres Rápidos',
    icon: '🍮',
    description: 'Oblea deconstruida y churros crocantes con dip de café.',
  },
];

export { SHARED_BASES };

export const ALL_SHARED_BASES: SauceOrMarinade[] = Object.values(SHARED_BASES);

export function getSharedBaseById(id: string): SauceOrMarinade | undefined {
  return SHARED_BASES[id];
}

export const ALL_RECIPES: RecipeGuide[] = [
  ...BURGER_RECIPES,
  ...DOG_RECIPES,
  ...SALCHIPAPA_RECIPES,
  ...PIZZA_RECIPES,
  ...SIDE_RECIPES,
  ...DRINK_RECIPES,
  ...DESSERT_RECIPES,
];

const RECIPES_BY_ID = new Map<string, RecipeGuide>(
  ALL_RECIPES.map((recipe) => [recipe.productId, recipe])
);

export function getAllRecipes(): RecipeGuide[] {
  return ALL_RECIPES;
}

export function getRecipeByProductId(productId: string): RecipeGuide | undefined {
  return RECIPES_BY_ID.get(productId);
}

export function getRecipesByCategory(categoryId: string): RecipeGuide[] {
  return ALL_RECIPES.filter((recipe) => recipe.categoryId === categoryId);
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function filterRecipes(options: RecipeFilterOptions = {}): RecipeGuide[] {
  const { categoryId, query, difficulty } = options;
  const normalizedQuery = query ? normalizeText(query) : '';

  return ALL_RECIPES.filter((recipe) => {
    if (categoryId && categoryId !== 'ALL' && recipe.categoryId !== categoryId) {
      return false;
    }

    if (difficulty && difficulty !== 'ALL' && recipe.difficulty !== difficulty) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const haystackParts = [
      recipe.title,
      recipe.subtitle,
      recipe.categoryName,
      ...recipe.ingredients.map((i) => i.name),
      ...(recipe.doughs || []).map((d) => d.name),
      ...recipe.marinades.map((m) => m.name),
      ...recipe.dressings.map((d) => d.name),
    ];

    return normalizeText(haystackParts.join(' ')).includes(normalizedQuery);
  });
}

function formatScaledNumber(value: number): string {
  if (Math.abs(value - Math.round(value)) < 0.001) {
    return String(Math.round(value));
  }
  const rounded = Math.round(value * 100) / 100;
  return String(rounded).replace(/\.0+$/, '');
}

/**
 * Scales leading numeric, decimal, or simple fraction amounts (e.g. "160g", "1/2 cdta", "1.5 cdas")
 * while preserving qualitative strings like "Al gusto" or "1 pizca".
 */
export function scaleAmount(amount: string, multiplier: number): string {
  if (!Number.isFinite(multiplier) || multiplier <= 0 || multiplier === 1) {
    return amount;
  }

  const trimmed = amount.trim();
  if (/^al gusto$/i.test(trimmed)) {
    return amount;
  }

  // Match simple fraction at start: e.g. "1/2 cdta" or "3/4 taza"
  const fractionMatch = trimmed.match(/^(\d+)\s*\/\s*(\d+)(.*)$/);
  if (fractionMatch) {
    const num = Number(fractionMatch[1]);
    const den = Number(fractionMatch[2]);
    if (den > 0) {
      const scaled = (num / den) * multiplier;
      return `${formatScaledNumber(scaled)}${fractionMatch[3]}`;
    }
  }

  // Match integer or decimal at start: e.g. "160g", "2 cdas", "1.5 tazas"
  const numberMatch = trimmed.match(/^(\d+(?:\.\d+)?)(.*)$/);
  if (numberMatch) {
    const base = Number(numberMatch[1]);
    const scaled = base * multiplier;
    return `${formatScaledNumber(scaled)}${numberMatch[2]}`;
  }

  return amount;
}

const VALID_DIFFICULTY_FILTERS = new Set<string>(['Fácil', 'Media', 'Avanzada']);

/** Builds a clean query suffix (e.g. `?category=salchipapas&q=bogo`) omitting default values. */
export function buildRecipesQuerySuffix(filters: {
  categoryId?: string;
  difficulty?: string;
  query?: string;
}): string {
  const params = new URLSearchParams();
  if (filters.categoryId && filters.categoryId !== 'ALL') {
    params.set('category', filters.categoryId);
  }
  if (filters.difficulty && filters.difficulty !== 'ALL' && VALID_DIFFICULTY_FILTERS.has(filters.difficulty)) {
    params.set('difficulty', filters.difficulty);
  }
  const trimmedQuery = filters.query?.trim();
  if (trimmedQuery) {
    params.set('q', trimmedQuery);
  }
  const serialized = params.toString();
  return serialized ? `?${serialized}` : '';
}
