# Recipe Library Schema (v3)

Each cuisine lives in its own ES module and exports `recipes` (array) and optionally `extraIngredients`.

| File | Cuisine (zh) | id prefix | Allowed `photo` keys |
| --- | --- | --- | --- |
| `cantonese.mjs` | 廣東菜 | `yue-` | `yue_main_a` (stir-fry/braise meat), `yue_main_b` (steamed fish/seafood/egg-tofu), `yue_veg`, `yue_soup` |
| `japanese.mjs` | 日本菜 | `jp-` | `jp_main_a` (teriyaki/grill/simmer), `jp_main_b` (fried: karaage/katsu/tempura), `jp_veg`, `jp_soup` |
| `southeastAsian.mjs` | 東南亞菜 | `sea-` | `sea_main_a` (curry/coconut braise), `sea_main_b` (stir-fry/grill/satay), `sea_veg`, `sea_soup` |
| `italian.mjs` | 意大利菜 | `it-` | `it_main_a` (braised/pan meat), `it_main_b` (fish/seafood), `it_veg`, `it_soup` |
| `american.mjs` | 美國菜 | `us-` | `us_main_a` (BBQ/grill/skillet meat), `us_main_b` (fried/baked chicken or fish), `us_veg`, `us_soup` |
| `western.mjs` | 其他西餐 (French/Spanish/Greek/German/British/Mexican/Middle-East etc.) | `w-` | `w_main_a` (steak/roast/stew meat), `w_main_b` (fish/seafood), `w_veg`, `w_soup` |

## Recipe object

```js
{
  id: 'yue-ginger-scallion-fish',   // unique, kebab-case, cuisine prefix
  slot: 'main',                     // 'main' | 'veg' | 'soup'
  g: 'fish',                        // protein group, REQUIRED for mains only:
                                    // 'chicken' | 'pork' | 'beef' | 'lamb' | 'fish' | 'seafood' | 'egg_tofu'
  spicy: false,
  min: 20,                          // realistic total minutes (prep + wait + cook), 2 servings, <= 120
  photo: 'yue_main_b',
  name: ['薑蔥蒸魚柳', 'Ginger-Scallion Steamed Fish', 'Ikan Kukus Jahe Daun Bawang', 'Isdang Steamed sa Luya'],
  tag:  ['嫩滑清蒸，熱油淋香', 'Silky steamed, sizzling scallion oil', 'Kukus lembut, siram minyak panas', 'Malambot, binuhusan ng mainit na mantika'],
  ing: [                            // [ingredientKey, amountFor2Servings] — keys from ingredients.mjs (or extraIngredients)
    ['fish_fillet', 300], ['ginger', 4], ['spring_onion', 2], ['soy_sauce', 2], ['oil', 2], ['sugar', 1],
  ],
  steps: [                          // 3 or 4 steps, ultra-concise, precise
    { a: 'cut',   h: 'off',  m: 3, t: ['魚柳印乾；薑、蔥切幼絲', 'Pat fish dry; finely shred ginger and scallion', 'Keringkan ikan; iris tipis jahe dan daun bawang', 'Patuyuin ang isda; hiwain nang manipis ang luya at sibuyas'], c: ['表面乾爽', 'Surface dry', 'Permukaan kering', 'Tuyo ang ibabaw'] },
    { a: 'steam', h: 'high', m: 8, t: ['水滾後放魚，加蓋蒸 8 分鐘', 'Steam over boiling water, covered, 8 min', 'Kukus di air mendidih, tertutup, 8 menit', 'I-steam sa kumukulong tubig, may takip, 8 minuto'], c: ['魚肉全白易散', 'Opaque, flakes easily', 'Putih, mudah terpisah', 'Puti at madaling mahimay'] },
    { a: 'glaze', h: 'high', m: 2, t: ['鋪薑蔥絲，淋滾油及豉油糖', 'Top with shreds; pour sizzling oil, then sweet soy', 'Taburi irisan; siram minyak panas lalu kecap', 'Lagyan ng hiwa; buhusan ng mainit na mantika at toyo'], c: ['吱吱作響', 'Loud sizzle', 'Berdesis keras', 'Malakas na sagitsit'] },
  ],
}
```

### Field rules (enforced by `scripts/validate-recipes.mjs`)
- Languages order everywhere: `[zh-HK (Hong Kong Traditional Chinese, Cantonese-friendly wording), en, id (Bahasa Indonesia), tl (Filipino/Tagalog)]`.
- `name`: zh ≤ 10 chars; must be a real, recognisable dish of that cuisine; unique across ALL cuisines.
- `tag`: one line. zh ≤ 14 chars, en ≤ 8 words, id/tl ≤ 10 words.
- `steps[].t`: zh ≤ 24 chars (spaces ignored); en ≤ 14 words; id/tl ≤ 16 words. Imperative, precise: name the cut size, heat, exact minutes/temperature. No filler words.
- `steps[].c` (doneness/visual cue): zh ≤ 10 chars; en ≤ 6 words; id/tl ≤ 7 words.
- `steps[].a` (3D animation): `'cut' | 'mix' | 'sear' | 'stirfry' | 'fry' | 'simmer' | 'boil' | 'steam' | 'bake' | 'glaze' | 'plate'`.
- `steps[].h` (heat): `'off' | 'low' | 'medLow' | 'med' | 'medHigh' | 'high' | 'oven'` (if `oven`, put the temperature in the text, e.g. `200°C`).
- `steps[].m`: minutes for that step (integer ≥ 1). Sum of step minutes ≤ `min` (marinating/resting can be the gap).
- `ing`: 3–10 entries, amounts > 0, written for 2 servings using the ingredient's unit (`g`, `ml`, `pc`, `tbsp`, `tsp`, `clove`, `slice`, `stalk`, `bunch`, `pinch`=1, `can`, `sheet`, `leaf`). Use pantry staples (`rice, oil, salt, sugar, soy_sauce, ginger, garlic, black_pepper`) where natural. Never list `water` unless soup/braise (water is free).
- `extraIngredients` (optional): `{ key: [zh, en, id, tl, unit, cat('p'|'v'|'s'), { g?: proteinGroup, a?: [aliases], zu?: zhUnit }] }`. Only add if truly missing from `ingredients.mjs`.

### Per-cuisine coverage (minimum)
- ≥ 52 recipes total: ≥ 30 mains, ≥ 11 veg, ≥ 11 soups.
- Mains by group: chicken ≥ 6, pork ≥ 5, beef (or lamb) ≥ 5, fish ≥ 5, seafood ≥ 4, egg_tofu ≥ 3.
- Spicy: mains ≥ 8, veg ≥ 3, soup ≥ 2 — and at least one spicy recipe with `min` ≤ 30 in every slot.
- Time spread: in every slot ≥ 55% have `min` ≤ 30; ≥ 2 mains and ≥ 2 soups with `min` > 60 (slow braise / slow soup).
