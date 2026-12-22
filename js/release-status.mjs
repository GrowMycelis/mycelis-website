// Only hold a part when every compatible kit and expansion is still to come.
const laterKits = new Set(['watermill', 'citadel', 'alderwick-village']);
const laterPacks = new Set(['expand-canopy']);
export function comingSoon(product) {
  if (laterKits.has(product.kitId || product.id) || laterPacks.has(product.id)) return true;
  if (product.kitOnly) return true;
  if (!product.model || !product.fits || !product.packs) return false;
  return (product.fits.length + product.packs.length > 0)
    && product.fits.every(id => laterKits.has(id))
    && product.packs.every(name => name === 'Canopy');
}
