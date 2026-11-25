#!/usr/bin/env node
/**
 * Validates recipe library files against server/recipes/README.md rules.
 * Usage: node scripts/validate-recipes.mjs [cantonese|japanese|southeastAsian|italian|american|western ...]
 * With no args validates every cuisine file that exists.
 */
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { ING, registerExtraIngredients } from '../server/recipes/ingredients.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FILES = {
  cantonese: { prefix: 'yue-', photos: ['yue_main_a', 'yue_main_b', 'yue_veg', 'yue_soup'] },
  japanese: { prefix: 'jp-', photos: ['jp_main_a', 'jp_main_b', 'jp_veg', 'jp_soup'] },
  southeastAsian: { prefix: 'sea-', photos: ['sea_main_a', 'sea_main_b', 'sea_veg', 'sea_soup'] },
  italian: { prefix: 'it-', photos: ['it_main_a', 'it_main_b', 'it_veg', 'it_soup'] },
  american: { prefix: 'us-', photos: ['us_main_a', 'us_main_b', 'us_veg', 'us_soup'] },
  western: { prefix: 'w-', photos: ['w_main_a', 'w_main_b', 'w_veg', 'w_soup'] },
};
const ANIMS = ['cut', 'mix', 'sear', 'stirfry', 'fry', 'simmer', 'boil', 'steam', 'bake', 'glaze', 'plate'];
const HEATS = ['off', 'low', 'medLow', 'med', 'medHigh', 'high', 'oven'];
const GROUPS = ['chicken', 'pork', 'beef', 'lamb', 'fish', 'seafood', 'egg_tofu'];

const zhLen = (s) => [...String(s).replace(/\s/g, '')].length;
const words = (s) => String(s).trim().split(/\s+/).filter(Boolean).length;

const args = process.argv.slice(2);
const targets = args.length ? args : Object.keys(FILES);
const allNames = new Map();
const allIds = new Set();
let totalErrors = 0;
let totalRecipes = 0;

for (const name of targets) {
  const meta = FILES[name];
  if (!meta) {
    console.error(`Unknown cuisine file: ${name}`);
    process.exitCode = 1;
    continue;
  }
  const file = path.join(root, 'server', 'recipes', `${name}.mjs`);
  if (!existsSync(file)) {
    if (args.length) console.error(`Missing ${file}`);
    continue;
  }
  const mod = await import(pathToFileURL(file).href);
  if (mod.extraIngredients) registerExtraIngredients(mod.extraIngredients);
  const recipes = mod.recipes || [];
  const errs = [];
  const err = (r, msg) => errs.push(`${r?.id || '?'}: ${msg}`);

  const lenCheck = (r, label, arr, zhMax, enMax, otherMax) => {
    if (!Array.isArray(arr) || arr.length !== 4 || arr.some((x) => typeof x !== 'string' || !x.trim())) {
      err(r, `${label} must be 4 non-empty strings`);
      return;
    }
    if (zhLen(arr[0]) > zhMax) err(r, `${label} zh too long (${zhLen(arr[0])}>${zhMax}): ${arr[0]}`);
    if (words(arr[1]) > enMax) err(r, `${label} en too long (${words(arr[1])}>${enMax}): ${arr[1]}`);
    if (words(arr[2]) > otherMax) err(r, `${label} id too long (${words(arr[2])}>${otherMax}): ${arr[2]}`);
    if (words(arr[3]) > otherMax) err(r, `${label} tl too long (${words(arr[3])}>${otherMax}): ${arr[3]}`);
  };

  for (const r of recipes) {
    if (!r.id?.startsWith(meta.prefix)) err(r, `id must start with ${meta.prefix}`);
    if (allIds.has(r.id)) err(r, 'duplicate id');
    allIds.add(r.id);
    if (!['main', 'veg', 'soup'].includes(r.slot)) err(r, 'bad slot');
    if (r.slot === 'main' && !GROUPS.includes(r.g)) err(r, 'main needs valid g');
    if (typeof r.spicy !== 'boolean') err(r, 'spicy must be boolean');
    if (!Number.isInteger(r.min) || r.min < 5 || r.min > 120) err(r, 'min must be int 5..120');
    if (!existsSync(path.join(root, 'public', 'images', 'dishes', `${r.photo}.webp`))) err(r, `missing photo file ${r.photo}.webp`);
    lenCheck(r, 'name', r.name, 10, 8, 9);
    lenCheck(r, 'tag', r.tag, 14, 8, 10);
    if (r.name?.[0]) {
      if (allNames.has(r.name[0])) err(r, `duplicate zh name with ${allNames.get(r.name[0])}`);
      allNames.set(r.name[0], r.id);
    }
    if (!Array.isArray(r.ing) || r.ing.length < 3 || r.ing.length > 10) err(r, 'ing must have 3-10 entries');
    for (const pair of r.ing || []) {
      if (!Array.isArray(pair) || !ING[pair[0]]) err(r, `unknown ingredient ${JSON.stringify(pair)}`);
      else if (!(pair[1] > 0)) err(r, `bad amount for ${pair[0]}`);
    }
    if (!Array.isArray(r.steps) || r.steps.length < 3 || r.steps.length > 4) err(r, 'steps must be 3-4');
    let sum = 0;
    for (const [i, s] of (r.steps || []).entries()) {
      if (!ANIMS.includes(s.a)) err(r, `step ${i + 1} bad anim ${s.a}`);
      if (!HEATS.includes(s.h)) err(r, `step ${i + 1} bad heat ${s.h}`);
      if (!Number.isInteger(s.m) || s.m < 1) err(r, `step ${i + 1} bad minutes`);
      sum += s.m || 0;
      lenCheck(r, `step ${i + 1} text`, s.t, 24, 14, 16);
      lenCheck(r, `step ${i + 1} cue`, s.c, 10, 6, 7);
    }
    if (sum > r.min) err(r, `step minutes ${sum} > min ${r.min}`);
  }

  // Coverage
  const by = (f) => recipes.filter(f).length;
  const mains = recipes.filter((r) => r.slot === 'main');
  const vegs = recipes.filter((r) => r.slot === 'veg');
  const soups = recipes.filter((r) => r.slot === 'soup');
  const cov = [];
  if (recipes.length < 5) cov.push(`total ${recipes.length} < 5`);
  if (mains.length < 3) cov.push(`mains ${mains.length} < 3`);
  if (vegs.length < 1) cov.push('no veg');
  if (soups.length < 1) cov.push('no soup');
  if (new Set(mains.map((r) => r.g)).size < 2) cov.push('mains need >= 2 protein groups');
  if (!recipes.some((r) => r.spicy)) cov.push('no spicy recipe');
  for (const [label, list] of [['main', mains], ['veg', vegs], ['soup', soups]]) {
    if (!list.some((r) => r.min <= 30)) cov.push(`no quick (<=30 min) ${label}`);
  }
  void by;

  totalRecipes += recipes.length;
  totalErrors += errs.length + cov.length;
  const status = errs.length + cov.length === 0 ? 'OK' : 'FAIL';
  console.log(`[${status}] ${name}: ${recipes.length} recipes (main ${mains.length} / veg ${vegs.length} / soup ${soups.length})`);
  for (const e of errs.slice(0, 80)) console.log(`   - ${e}`);
  if (errs.length > 80) console.log(`   ... ${errs.length - 80} more`);
  for (const c of cov) console.log(`   * coverage: ${c}`);
}

console.log(`\nTotal recipes: ${totalRecipes}; problems: ${totalErrors}`);
if (totalErrors) process.exitCode = 1;
