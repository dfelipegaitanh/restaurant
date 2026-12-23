import { NextRequest, NextResponse } from 'next/server';
import { filterRecipes, RECIPE_CATEGORIES } from '@/lib/recipes';
import type { DifficultyLevel } from '@/types/recipes';

export const dynamic = 'force-dynamic';

const VALID_DIFFICULTIES = new Set<string>(['Fácil', 'Media', 'Avanzada', 'ALL']);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get('category') || undefined;
    const query = searchParams.get('q') || undefined;
    const rawDifficulty = searchParams.get('difficulty') || undefined;
    const difficulty =
      rawDifficulty && VALID_DIFFICULTIES.has(rawDifficulty)
        ? (rawDifficulty as DifficultyLevel | 'ALL')
        : undefined;

    const recipes = filterRecipes({
      categoryId,
      query,
      difficulty,
    });

    return NextResponse.json({
      success: true,
      categories: RECIPE_CATEGORIES,
      total: recipes.length,
      recipes,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error consultando recetas';
    console.error('Error in GET /api/recipes:', err);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
