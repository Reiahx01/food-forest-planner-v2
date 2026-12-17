export interface Feature {
  id: string;
  title: string;
  href: string;
  order: number;
  dependsOn: string[];
  schemaNames: string[];
  blurb: string;
}
export const features: Feature[] = [
  {
    "id": "site-map",
    "title": "Site map",
    "href": "/modules/site-map",
    "order": 10,
    "dependsOn": [],
    "schemaNames": [
      "mapObject",
      "mapPlan"
    ],
    "blurb": "Draw your land once, then place plants on it in real-world feet."
  },
  {
    "id": "plants",
    "title": "Plants",
    "href": "/modules/plants",
    "order": 20,
    "dependsOn": [],
    "schemaNames": [
      "plant"
    ],
    "blurb": "The plant library is the shared vocabulary of the planner. Every other module reads plants through the `PlantSchema` contract in `@ffp/core`, so adding data never breaks geometry, guild, or timeline features."
  },
  {
    "id": "companions",
    "title": "Companions",
    "href": "/modules/companions",
    "order": 30,
    "dependsOn": [
      "plants"
    ],
    "schemaNames": [
      "edge",
      "graph"
    ],
    "blurb": "A typed graph of plant relationships plus a first-pass guild builder."
  },
  {
    "id": "succession",
    "title": "Succession timeline",
    "href": "/modules/succession",
    "order": 40,
    "dependsOn": [
      "plants"
    ],
    "schemaNames": [],
    "blurb": "See how canopy spacing changes across years 1, 3, 5, 10, and 20."
  },
  {
    "id": "earthworks",
    "title": "Earthworks and water",
    "href": "/modules/earthworks",
    "order": 50,
    "dependsOn": [],
    "schemaNames": [],
    "blurb": "Rainwater math and a rule-engine stub with guardrails that can never be turned off."
  },
  {
    "id": "lunar",
    "title": "Moon calendar",
    "href": "/modules/lunar",
    "order": 60,
    "dependsOn": [],
    "schemaNames": [],
    "blurb": "A local-first moon phase calendar with clearly labelled traditional guidance."
  }
];
