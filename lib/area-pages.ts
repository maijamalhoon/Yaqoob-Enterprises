/** Areas close enough to the shop for a page of their own. Each page answers what people there ask for. */
export const AREA_PAGES = [
  { slug: "printing-dha-phase-1", name: "DHA Phase 1" },
  { slug: "printing-defence-view", name: "Defence View" },
  { slug: "printing-mehmoodabad", name: "Mehmoodabad" },
] as const;

export type AreaSlug = (typeof AREA_PAGES)[number]["slug"];
