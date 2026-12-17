/** Plain-language definitions for terms the UI uses. */
export const glossaryTerms = {
  swale: {
    term: "swale",
    definition:
      "A shallow, level ditch dug along the contour of a slope. It catches rainwater, lets it soak into the soil, and slowly feeds plants downhill.",
  },
  guild: {
    term: "guild",
    definition:
      "A small group of plants placed around one main plant so they help each other. A guild around a fruit tree might add a nitrogen fixer, a groundcover, and flowers that bring in pollinators.",
  },
  "dynamic-accumulator": {
    term: "dynamic accumulator",
    definition:
      "A plant with deep roots that pulls minerals up from far below the surface. Its leaves can be cut and left as mulch to feed the plants around it.",
  },
  "chop-and-drop": {
    term: "chop and drop",
    definition:
      "Cutting a plant's leaves or stems and letting them fall as mulch right where they grew. The nutrients stay in the soil instead of being hauled away.",
  },
} as const;

export type GlossaryTermKey = keyof typeof glossaryTerms;
