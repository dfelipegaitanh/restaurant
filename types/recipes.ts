// ============================================================================
// types/recipes.ts — Domain Models for the Kitchen Recipe & Prep Manual
// ============================================================================

export type DifficultyLevel = 'Fácil' | 'Media' | 'Avanzada';

export type HeatLevel = 'Frío' | 'Bajo' | 'Medio-Bajo' | 'Medio' | 'Medio-Alto' | 'Alto';

export type IngredientGroup =
  | 'proteina'
  | 'base'
  | 'adobo'
  | 'aderezo'
  | 'toppings'
  | 'acompanamiento';

export type RecipePhase =
  | 'mise-en-place'
  | 'masa'
  | 'adobo'
  | 'aderezo'
  | 'coccion'
  | 'emplatado';

export interface RecipeIngredient {
  name: string;
  amount: string;
  prepNote?: string;
  group: IngredientGroup;
  baseId?: string;
}

export interface SauceIngredient {
  name: string;
  amount: string;
  note?: string;
}

export interface SauceOrMarinade {
  id: string;
  name: string;
  kind: 'adobo' | 'aderezo' | 'masa';
  imageUrl?: string;
  yield: string;
  restTime?: string;
  shelfLife?: string;
  ingredients: SauceIngredient[];
  steps: string[];
  beginnerTip: string;
}

export interface CookingStep {
  stepNumber: number;
  phase: RecipePhase;
  title: string;
  durationMinutes: number;
  heat?: HeatLevel;
  targetTempC?: number;
  instruction: string;
  visualCue: string;
  commonMistake?: string;
  timerSeconds?: number;
}

export interface PlatingLayer {
  order: number;
  element: string;
  placement: string;
  visualNote: string;
}

export interface RecipeCategoryMeta {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export interface RecipeGuide {
  productId: string;
  categoryId: string;
  categoryName: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  difficulty: DifficultyLevel;
  prepMinutes: number;
  cookMinutes: number;
  restMinutes?: number;
  totalMinutes: number;
  servings: number;
  equipment: string[];
  safetyNote?: string;
  ingredients: RecipeIngredient[];
  doughs?: SauceOrMarinade[];
  marinades: SauceOrMarinade[];
  dressings: SauceOrMarinade[];
  cookingSteps: CookingStep[];
  platingLayers: PlatingLayer[];
  platingSummary: string;
  chefTipsForBeginners: string[];
}

export interface RecipeFilterOptions {
  categoryId?: string;
  query?: string;
  difficulty?: DifficultyLevel | 'ALL';
}
