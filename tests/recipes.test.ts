import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  ALL_RECIPES,
  RECIPE_CATEGORIES,
  filterRecipes,
  getRecipeByProductId,
  scaleAmount,
} from '../lib/recipes/index.ts';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const SEED_SQL_PATH = path.join(ROOT_DIR, 'lib', 'db', 'seed.sql');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

function parseSeedProductIds(sql: string): string[] {
  const productsSectionMatch = sql.match(
    /INSERT INTO products\s*\([^)]+\)\s*VALUES([\s\S]*?)ON CONFLICT/i
  );
  assert.ok(productsSectionMatch, 'Could not locate INSERT INTO products block in seed.sql');

  const section = productsSectionMatch[1];
  const ids: string[] = [];
  const rowRegex = /^\s*\('([^']+)'\s*,\s*'([^']+)'/gm;
  let match: RegExpExecArray | null;
  while ((match = rowRegex.exec(section)) !== null) {
    ids.push(match[1]);
  }
  return ids;
}

test('covers 100% of product IDs from lib/db/seed.sql without duplicates', () => {
  const seedSql = fs.readFileSync(SEED_SQL_PATH, 'utf8');
  const seedIds = parseSeedProductIds(seedSql);

  assert.equal(seedIds.length, 42, `Expected 42 products in seed.sql, found ${seedIds.length}`);
  assert.equal(ALL_RECIPES.length, seedIds.length, 'Recipe count should match seed.sql product count');

  const recipeIds = ALL_RECIPES.map((r) => r.productId);
  const uniqueIds = new Set(recipeIds);
  assert.equal(uniqueIds.size, recipeIds.length, 'Duplicate productId found in ALL_RECIPES');

  for (const seedId of seedIds) {
    assert.ok(
      getRecipeByProductId(seedId),
      `Missing recipe guide for seed productId: ${seedId}`
    );
  }
});

test('every recipe references an existing image file inside public/', () => {
  for (const recipe of ALL_RECIPES) {
    assert.equal(
      recipe.imageUrl,
      `/images/products/${recipe.productId}.jpeg`,
      `Unexpected imageUrl for ${recipe.productId}`
    );
    const relativePath = recipe.imageUrl.replace(/^\/+/, '');
    const fullPath = path.join(PUBLIC_DIR, relativePath);
    assert.ok(
      fs.existsSync(fullPath),
      `Missing image file for ${recipe.productId}: ${fullPath}`
    );
  }
});

test('every recipe satisfies pedagogical and structural completeness', () => {
  const validCategories = new Set(RECIPE_CATEGORIES.map((c) => c.id));

  for (const recipe of ALL_RECIPES) {
    assert.ok(validCategories.has(recipe.categoryId), `Invalid categoryId on ${recipe.productId}`);
    assert.ok(recipe.title.trim().length > 0, `Empty title on ${recipe.productId}`);
    assert.ok(recipe.subtitle.trim().length > 0, `Empty subtitle on ${recipe.productId}`);
    assert.ok(recipe.ingredients.length > 0, `No ingredients on ${recipe.productId}`);
    assert.ok(recipe.cookingSteps.length > 0, `No cookingSteps on ${recipe.productId}`);
    assert.ok(recipe.platingLayers.length > 0, `No platingLayers on ${recipe.productId}`);
    assert.ok(recipe.equipment.length > 0, `No equipment on ${recipe.productId}`);
    assert.ok(recipe.chefTipsForBeginners.length > 0, `No beginner tips on ${recipe.productId}`);
    assert.ok(recipe.platingSummary.trim().length > 0, `Empty platingSummary on ${recipe.productId}`);

    const expectedTotal = recipe.prepMinutes + recipe.cookMinutes + (recipe.restMinutes ?? 0);
    assert.equal(
      recipe.totalMinutes,
      expectedTotal,
      `totalMinutes mismatch on ${recipe.productId}: got ${recipe.totalMinutes}, expected ${expectedTotal}`
    );

    recipe.cookingSteps.forEach((step, idx) => {
      assert.equal(
        step.stepNumber,
        idx + 1,
        `Non-sequential stepNumber on ${recipe.productId}`
      );
      assert.ok(
        step.instruction.trim().length > 0,
        `Empty instruction on ${recipe.productId} step ${step.stepNumber}`
      );
      assert.ok(
        step.visualCue.trim().length > 0,
        `Missing visualCue on ${recipe.productId} step ${step.stepNumber}`
      );
    });

    recipe.platingLayers.forEach((layer, idx) => {
      assert.equal(
        layer.order,
        idx + 1,
        `Non-sequential plating order on ${recipe.productId}`
      );
    });
  }
});

test('all main dishes (burgers, dogs, salchipapas) document at least one marinade or dressing', () => {
  const mainCategories = new Set(['burgers', 'dogs', 'salchipapas']);
  const mainRecipes = ALL_RECIPES.filter((r) => mainCategories.has(r.categoryId));

  assert.equal(mainRecipes.length, 31, 'Expected 31 main dishes');

  for (const recipe of mainRecipes) {
    const sauces = [...recipe.marinades, ...recipe.dressings];
    assert.ok(
      sauces.length >= 1,
      `Main dish ${recipe.productId} must document at least 1 marinade or dressing`
    );

    for (const sauce of sauces) {
      assert.ok(sauce.ingredients.length > 0, `Sauce ${sauce.id} has no ingredients`);
      assert.ok(sauce.steps.length > 0, `Sauce ${sauce.id} has no steps`);
      assert.ok(sauce.beginnerTip.trim().length > 0, `Sauce ${sauce.id} missing beginnerTip`);
    }
  }
});

test('filterRecipes filters by category, difficulty, and accent-insensitive text', () => {
  const burgers = filterRecipes({ categoryId: 'burgers' });
  assert.equal(burgers.length, 11);

  const easyDrinks = filterRecipes({ categoryId: 'drinks', difficulty: 'Fácil' });
  assert.equal(easyDrinks.length, 5);

  const hogaoMatches = filterRecipes({ query: 'hogao' });
  assert.ok(hogaoMatches.length >= 4, 'Expected multiple recipes matching hogao');

  const noAccentMatch = filterRecipes({ query: 'pina' });
  assert.ok(
    noAccentMatch.some((r) => r.productId === 'callejero-monumental'),
    'Search without accents should match piña sauces'
  );
});

test('scaleAmount scales integers, decimals, and simple fractions cleanly', () => {
  assert.equal(scaleAmount('160g', 2), '320g');
  assert.equal(scaleAmount('160g', 1), '160g');
  assert.equal(scaleAmount('1/2 cdta', 2), '1 cdta');
  assert.equal(scaleAmount('3/4 taza', 2), '1.5 taza');
  assert.equal(scaleAmount('1.5 cdas', 2), '3 cdas');
  assert.equal(scaleAmount('Al gusto', 4), 'Al gusto');
  assert.equal(scaleAmount('Al gusto', 2), 'Al gusto');
});
