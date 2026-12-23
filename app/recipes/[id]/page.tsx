import React from 'react';
import { notFound } from 'next/navigation';
import {
  buildRecipesQuerySuffix,
  getRecipeByProductId,
  getRecipesByCategory,
} from '@/lib/recipes';
import { RecipeDetailView } from '../_components/RecipeDetailView';

export async function generateMetadata(context: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await context.params;
  const recipe = getRecipeByProductId(id);

  if (!recipe) {
    return { title: 'Receta no encontrada — Bistro OS' };
  }

  return {
    title: `${recipe.title} — Manual de Recetas | Bistro OS`,
    description: recipe.subtitle,
  };
}

export default async function RecipeDetailPage(context: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ category?: string; difficulty?: string; q?: string }>;
}) {
  const [{ id }, query] = await Promise.all([context.params, context.searchParams]);
  const recipe = getRecipeByProductId(id);

  if (!recipe) {
    notFound();
  }

  const returnQuerySuffix = buildRecipesQuerySuffix({
    categoryId: typeof query.category === 'string' ? query.category : undefined,
    difficulty: typeof query.difficulty === 'string' ? query.difficulty : undefined,
    query: typeof query.q === 'string' ? query.q : undefined,
  });

  const siblings = getRecipesByCategory(recipe.categoryId);
  const currentIndex = siblings.findIndex((item) => item.productId === recipe.productId);
  const prevRecipe = currentIndex > 0 ? siblings[currentIndex - 1] : null;
  const nextRecipe =
    currentIndex >= 0 && currentIndex < siblings.length - 1
      ? siblings[currentIndex + 1]
      : null;

  return (
    <RecipeDetailView
      recipe={recipe}
      prevRecipe={prevRecipe}
      nextRecipe={nextRecipe}
      returnQuerySuffix={returnQuerySuffix}
    />
  );
}
