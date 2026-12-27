// Canonical manufacturer IDs authorized for XPmed's active catalog.
export const partnerBrands = Object.freeze(['double-medical','conmed','synimed','spinendos','bonss','xishan','boneunion','bns']);
export function assertPartnerCatalog(systems) {
  const allowed = new Set(partnerBrands);
  for (const system of systems) if (!allowed.has(system.brand))
    throw new Error(`Non-partner product cannot be published: ${system.brand}/${system.slug}`);
}
