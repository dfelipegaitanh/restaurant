import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  ALL_RECIPES,
  ALL_SHARED_BASES,
  RECIPE_CATEGORIES,
  buildRecipesQuerySuffix,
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

  assert.equal(seedIds.length, 68, `Expected 68 products in seed.sql, found ${seedIds.length}`);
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

test('all shared bases have unique IDs and existing support images inside public/', () => {
  assert.equal(ALL_SHARED_BASES.length, 30, `Expected 30 shared bases, found ${ALL_SHARED_BASES.length}`);
  const ids = new Set(ALL_SHARED_BASES.map((b) => b.id));
  assert.equal(ids.size, ALL_SHARED_BASES.length, 'Duplicate ID found in ALL_SHARED_BASES');

  for (const base of ALL_SHARED_BASES) {
    assert.equal(
      base.imageUrl,
      `/images/bases/${base.id}.jpeg`,
      `Unexpected imageUrl for shared base ${base.id}`
    );
    const fullPath = path.join(PUBLIC_DIR, base.imageUrl.replace(/^\/+/, ''));
    assert.ok(fs.existsSync(fullPath), `Missing image file for shared base ${base.id}: ${fullPath}`);
    assert.ok(base.ingredients.length > 0, `Shared base ${base.id} has no ingredients`);
    assert.ok(base.steps.length > 0, `Shared base ${base.id} has no steps`);
    assert.ok(base.beginnerTip.trim().length > 0, `Shared base ${base.id} missing beginnerTip`);
  }
});

test('all pizza recipes exclude onion, pineapple, and veggie toppings', () => {
  const pizzas = filterRecipes({ categoryId: 'pizzas' });
  assert.equal(pizzas.length, 10, `Expected 10 pizzas, found ${pizzas.length}`);

  const forbiddenTerms = ['piña', 'pineapple', 'champiñón', 'champiñon', 'hongo', 'portobello', 'aceituna', 'pimentón', 'pimenton', 'espinaca', 'rúgula', 'rugula', 'brócoli', 'brocoli'];
  for (const pizza of pizzas) {
    assert.ok((pizza.doughs || []).length >= 1, `Pizza ${pizza.productId} must document its dough`);
    assert.ok(pizza.dressings.length >= 1, `Pizza ${pizza.productId} must document sauces/dressings`);

    const ingredientNames = [
      ...pizza.ingredients.map((i) => i.name),
      ...(pizza.doughs || []).flatMap((d) => d.ingredients.map((i) => i.name)),
      ...pizza.marinades.flatMap((m) => m.ingredients.map((i) => i.name)),
      ...pizza.dressings.flatMap((d) => d.ingredients.map((i) => i.name)),
    ];

    for (const name of ingredientNames) {
      const lower = name.toLowerCase();
      assert.ok(!lower.includes('cebolla'), `Pizza ${pizza.productId} ingredient contains cebolla: ${name}`);
      for (const term of forbiddenTerms) {
        assert.ok(!lower.includes(term), `Pizza ${pizza.productId} ingredient contains forbidden term "${term}": ${name}`);
      }
    }
  }
});

test('all main dishes (burgers, dogs, salchipapas, pizzas) document at least one marinade or dressing', () => {
  const mainCategories = new Set(['burgers', 'dogs', 'salchipapas', 'pizzas']);
  const mainRecipes = ALL_RECIPES.filter((r) => mainCategories.has(r.categoryId));

  assert.equal(mainRecipes.length, 57, 'Expected 57 main dishes (16 burgers, 15 dogs, 16 salchipapas, 10 pizzas)');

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
  assert.equal(burgers.length, 16);

  const dogs = filterRecipes({ categoryId: 'dogs' });
  assert.equal(dogs.length, 15);

  const salchipapas = filterRecipes({ categoryId: 'salchipapas' });
  assert.equal(salchipapas.length, 16);

  const pizzas = filterRecipes({ categoryId: 'pizzas' });
  assert.equal(pizzas.length, 10);

  const easyDrinks = filterRecipes({ categoryId: 'drinks', difficulty: 'Fácil' });
  assert.equal(easyDrinks.length, 5);

  const hogaoMatches = filterRecipes({ query: 'hogao' });
  assert.ok(hogaoMatches.length >= 4, 'Expected multiple recipes matching hogao');

  const bogoMatches = filterRecipes({ query: 'bogo' });
  assert.ok(bogoMatches.some((r) => r.productId === 'bogotana-clasica'));
  assert.ok(bogoMatches.some((r) => r.productId === 'salchipapa-bogotana-mixta'));

  const noAccentMatch = filterRecipes({ query: 'pina' });
  assert.ok(
    noAccentMatch.some((r) => r.productId === 'callejero-monumental'),
    'Search without accents should match piña sauces'
  );
});

test('buildRecipesQuerySuffix omits defaults and encodes active filters', () => {
  assert.equal(buildRecipesQuerySuffix({}), '');
  assert.equal(
    buildRecipesQuerySuffix({ categoryId: 'ALL', difficulty: 'ALL', query: '   ' }),
    ''
  );
  assert.equal(
    buildRecipesQuerySuffix({ categoryId: 'salchipapas', difficulty: 'Media', query: 'bogo' }),
    '?category=salchipapas&difficulty=Media&q=bogo'
  );
  assert.equal(
    buildRecipesQuerySuffix({ categoryId: 'salchipapas', difficulty: 'Invalid', query: '' }),
    '?category=salchipapas'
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
