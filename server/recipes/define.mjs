/**
 * Compact recipe authoring helper.
 *
 * const r = maker('yue');
 * r(slug, slotSpec, spicy, minutes, photoVariant, names, tagline, ingredients, steps)
 *   slotSpec : 'main:chicken' | 'veg' | 'soup'
 *   spicy    : 0 | 1
 *   photo    : 'a' | 'b' for mains (ignored for veg / soup)
 *   names    : 'zh|en|id|tl'
 *   tagline  : 'zh|en|id|tl'
 *   ing      : 'key:amount key:amount ...'   (2 servings)
 *   steps    : ['anim heat minutes|zh|en|id|tl|cueZh|cueEn|cueId|cueTl', ...]
 */
export function maker(prefix) {
  const list = [];
  const r = (slug, slotSpec, spicy, min, photo, names, tag, ing, steps) => {
    const [slot, g] = slotSpec.split(':');
    const recipe = {
      id: `${prefix}-${slug}`,
      slot,
      ...(g ? { g } : {}),
      spicy: Boolean(spicy),
      min,
      photo:
        photo && photo.includes('_')
          ? photo
          : slot === 'main'
            ? `${prefix}_main_${photo || 'a'}`
            : `${prefix}_${slot}`,
      name: names.split('|').map((s) => s.trim()),
      tag: tag.split('|').map((s) => s.trim()),
      ing: ing
        .trim()
        .split(/\s+/)
        .map((pair) => {
          const [k, v] = pair.split(':');
          return [k, Number(v)];
        }),
      steps: steps.map((line) => {
        const parts = line.split('|').map((s) => s.trim());
        const [a, h, m] = parts[0].split(/\s+/);
        return { a, h, m: Number(m), t: parts.slice(1, 5), c: parts.slice(5, 9) };
      }),
    };
    list.push(recipe);
    return recipe;
  };
  r.list = list;
  return r;
}
