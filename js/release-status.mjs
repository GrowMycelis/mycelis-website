// Bundle launch dates do not restrict individual replacement parts.
const laterKits = new Set(['watermill', 'citadel', 'alderwick-village']);
const laterPacks = new Set(['expand-canopy']);
export function comingSoon(product) {
  return laterKits.has(product.kitId || product.id) || laterPacks.has(product.id);
}
