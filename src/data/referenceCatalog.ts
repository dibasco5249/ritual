import { Fragrance, Family } from "../domain/types";
import {
  stylingFromNotes,
  researchLimitations,
} from "../domain/fragranceResearch";

type Entry = [string, string, string, string, string[], string, Family[]?];
const jm = "Jo Malone London",
  lv = "Louis Vuitton",
  creed = "Creed",
  dior = "Dior";
const jmAll = "https://www.jomalone.com/all-products";
const creedClassics =
  "https://www.creedfragrance.com/c/journal/creed-classics/";
const creedAll = "https://www.creedfragrance.com/c/bestsellers/";
const diorAll = "https://www.dior.com/en_us/beauty/fragrance/mens-fragrance";
const lvCollection =
  "https://eu.louisvuitton.com/eng-e1/stories/cologne-perfumes";
// Short factual identifiers/notes, independently transcribed from the linked brand pages.
// No product prose, third-party ratings, prices or bottle imagery are copied.
const entries: Entry[] = [
  [
    "jm-wood-sage",
    jm,
    "Wood Sage & Sea Salt",
    "Cologne",
    ["Ambrette seeds", "Sea salt", "Sage"],
    "https://www.jomalone.com/wood-sage-sea-salt",
    ["Woody", "Fresh"],
  ],
  [
    "jm-pear",
    jm,
    "English Pear & Freesia",
    "Cologne",
    ["Williams pear", "Freesia", "Patchouli"],
    "https://www.jomalone.com/product/25946/12553/colognes/english-pear-freesia-cologne",
  ],
  [
    "jm-lime",
    jm,
    "Lime Basil & Mandarin",
    "Cologne",
    ["Lime", "Basil", "White thyme"],
    "https://www.jomalone.com/scents/citrus/lime-basil-mandarin",
  ],
  [
    "jm-myrrh",
    jm,
    "Myrrh & Tonka",
    "Cologne Intense",
    ["Myrrh", "Tonka bean", "Vanilla", "Almond"],
    "https://www.jomalone.com/product/25946/110447/colognes/myrrh-tonka-cologne-intense",
  ],
  [
    "jm-cypress",
    jm,
    "Cypress & Grapevine",
    "Cologne Intense",
    ["Cypress", "Grapevine", "Amber"],
    "https://www.jomalone.com/scents/woody/cypress-grapevine",
    ["Woody", "Fresh"],
  ],
  [
    "jm-blackberry",
    jm,
    "Blackberry & Bay",
    "Cologne",
    ["Blackberry", "Bay"],
    "https://www.jomalone.com/product/25946/23540/colognes/blackberry-bay-cologne",
  ],
  [
    "jm-peony",
    jm,
    "Peony & Blush Suede",
    "Cologne",
    ["Peony", "Red apple", "Jasmine", "Rose", "Gillyflower", "Suede"],
    "https://www.jomalone.com/scents/floral/peony-blush-suede",
  ],
  [
    "jm-sea-bergamot",
    jm,
    "Sea Salt & Bergamot",
    "Cologne",
    ["Bergamot", "Sea salt", "Driftwood"],
    "https://www.jomalone.com/scents-of-adventure",
  ],
  ["jm-nectarine", jm, "Nectarine Blossom & Honey", "Cologne", [], jmAll],
  ["jm-orange", jm, "Orange Blossom", "Cologne", [], jmAll],
  ["jm-bluebell", jm, "Wild Bluebell", "Cologne", [], jmAll],
  ["jm-hinoki", jm, "Hinoki & Cedarwood", "Cologne Intense", [], jmAll],
  ["jm-scarlet", jm, "Scarlet Poppy", "Cologne Intense", [], jmAll],
  [
    "jm-vetiver",
    jm,
    "Vetiver & Golden Vanilla",
    "Cologne Intense",
    ["Vetiver", "Vanilla"],
    "https://www.jomalone.com/ingredient-glossary",
  ],
  [
    "lv-imagination",
    lv,
    "Imagination",
    "Not specified",
    ["Amber", "Black tea", "Bergamot"],
    "https://us.louisvuitton.com/eng-us/products/Imagination-nvprod7340011v/LP0476",
  ],
  [
    "lv-immensite",
    lv,
    "L’Immensité",
    "Not specified",
    ["Ginger", "Grapefruit", "Amber"],
    "https://en.louisvuitton.com/eng-nl/stories/limmensite",
  ],
  [
    "lv-afternoon",
    lv,
    "Afternoon Swim",
    "Not specified",
    ["Bergamot", "Orange", "Ginger"],
    "https://us.louisvuitton.com/eng-us/products/afternoon-swim-nvprod7330060v/LP0484",
  ],
  [
    "lv-pacific",
    lv,
    "Pacific Chill",
    "Not specified",
    ["Blackcurrant", "Citron", "Carrot seeds"],
    "https://us.louisvuitton.com/eng-us/products/pacific-chill-nvprod7220018v/LP0461",
  ],
  [
    "lv-ombre",
    lv,
    "Ombre Nomade",
    "Not specified",
    ["Oud"],
    "https://us.louisvuitton.com/eng-us/products/ombre-nomade-nvprod990245v/LP0095",
    ["Woody", "Spicy"],
  ],
  [
    "lv-meteore",
    lv,
    "Météore",
    "Not specified",
    [],
    "https://en.louisvuitton.com/eng-nl/perfumes-beauty/collections/men-s-perfumes/_/N-t1fkb2sq-bo14idkws",
  ],
  ["lv-california", lv, "California Dream", "Not specified", [], lvCollection],
  ["lv-beach", lv, "On the Beach", "Not specified", [], lvCollection],
  ["lv-stars", lv, "City of Stars", "Not specified", [], lvCollection],
  [
    "lv-sun",
    lv,
    "Sun Song",
    "Not specified",
    ["Orange blossom", "Musk"],
    lvCollection,
  ],
  [
    "creed-aventus",
    creed,
    "Aventus",
    "Eau de parfum",
    ["Bergamot", "Lemon", "Pink pepper", "Pineapple", "Birch"],
    creedClassics,
  ],
  [
    "creed-git",
    creed,
    "Green Irish Tweed",
    "Not specified",
    [
      "Bergamot",
      "Lemon",
      "Peppermint",
      "Lavender",
      "Geranium",
      "Oakmoss",
      "Woods",
    ],
    creedClassics,
  ],
  [
    "creed-smw",
    creed,
    "Silver Mountain Water",
    "Not specified",
    ["Bergamot", "Blackcurrant", "Tea", "Ozonic accord", "Sandalwood", "Musk"],
    creedClassics,
  ],
  [
    "creed-absolu",
    creed,
    "Absolu Aventus",
    "Not specified",
    [],
    "https://www.creedfragrance.com/p/absolu-aventus/16281794/",
    ["Woody", "Fresh", "Citrus"],
  ],
  [
    "creed-cologne",
    creed,
    "Aventus Cologne",
    "Not specified",
    [],
    "https://www.creedfragrance.com/p/aventus-cologne/12870030/",
    ["Woody", "Fresh", "Citrus"],
  ],
  [
    "creed-millesime",
    creed,
    "Millésime Impérial",
    "Not specified",
    [],
    "https://www.creedfragrance.com/p/millesime-imperial/12870041/",
  ],
  ["creed-carmina", creed, "Carmina", "Not specified", [], creedAll],
  ["creed-centaurus", creed, "Centaurus", "Not specified", [], creedAll],
  ["creed-delphinus", creed, "Delphinus", "Not specified", [], creedAll],
  ["creed-queen", creed, "Queen of Silk", "Not specified", [], creedAll],
  [
    "dior-sauvage-edt",
    dior,
    "Sauvage",
    "Eau de toilette",
    ["Citrus", "Ambroxan", "Elemi", "Woods"],
    "https://www.dior.com/en_us/beauty/products/sauvage-eau-de-toilette-F068524009.html",
    ["Citrus", "Woody"],
  ],
  [
    "dior-sauvage-edp",
    dior,
    "Sauvage",
    "Eau de parfum",
    ["Citrus", "Vanilla"],
    diorAll,
    ["Citrus", "Vanilla"],
  ],
  [
    "dior-sauvage-parfum",
    dior,
    "Sauvage",
    "Parfum",
    ["Citrus", "Woods"],
    diorAll,
    ["Citrus", "Woody"],
  ],
  [
    "dior-sauvage-elixir",
    dior,
    "Sauvage Elixir",
    "Elixir",
    [],
    "https://www.dior.com/en_int/beauty/fragrance/mens-fragrance/sauvage",
    ["Spicy", "Woody"],
  ],
  [
    "dior-homme-intense",
    dior,
    "Dior Homme Intense",
    "Eau de parfum intense",
    ["Iris", "Ambery woods", "Vanilla"],
    diorAll,
    ["Woody", "Vanilla"],
  ],
  [
    "dior-homme-parfum",
    dior,
    "Dior Homme",
    "Parfum",
    [],
    diorAll,
    ["Floral", "Woody"],
  ],
  [
    "dior-homme-sport",
    dior,
    "Dior Homme Sport",
    "Eau de toilette",
    [],
    diorAll,
    ["Woody", "Spicy"],
  ],
  [
    "dior-homme-cologne",
    dior,
    "Dior Homme Cologne",
    "Eau de toilette",
    [],
    diorAll,
    ["Citrus", "Musk"],
  ],
  [
    "dior-eau-sauvage",
    dior,
    "Eau Sauvage",
    "Eau de toilette",
    [],
    diorAll,
    ["Citrus", "Woody"],
  ],
  [
    "dior-fahrenheit",
    dior,
    "Fahrenheit",
    "Eau de toilette",
    [],
    diorAll,
    ["Woody", "Leather"],
  ],
  [
    "tf-tobacco",
    "Tom Ford",
    "Tobacco Vanille",
    "Eau de parfum",
    [],
    "https://www.tomfordbeauty.com/collections/fragrance?collection=fragrance&page=1",
  ],
  [
    "tf-oud-parfum",
    "Tom Ford",
    "Oud Wood",
    "Parfum",
    ["Woods", "Amber"],
    "https://www.tomfordbeauty.com/collections/fragrance?collection=fragrance&page=1",
  ],
  ...[
    "Layton",
    "Althaïr",
    "Percival",
    "Perseus",
    "Galloway",
    "Kalan",
    "Haltane",
    "Delina",
  ].map((name): Entry => [
    `pdm-${name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()}`,
    "Parfums de Marly",
    name,
    "Not specified",
    [],
    "https://parfums-de-marly.com/pages/masculine-signature-collection",
  ]),
  [
    "ysl-myslf",
    "Yves Saint Laurent",
    "MYSLF",
    "Eau de parfum",
    [],
    "https://www.yslbeautyus.com/fragrance/mens-fragrances/myslf/myslf-eau-de-parfum/WW-51115YSL.html",
  ],
  [
    "chanel-allure-sport",
    "Chanel",
    "Allure Homme Sport",
    "Eau de toilette",
    [],
    "https://www.chanel.com/us/fragrance/p/123640/allure-homme-sport-eau-de-toilette-spray/",
  ],
];
export const referenceCatalog: Fragrance[] = entries.map(
  ([id, brand, name, concentration, keyNotes, url, families]) => ({
    id,
    brand,
    name,
    concentration,
    keyNotes,
    category: "Not specified",
    tier:
      brand === creed || brand === "Parfums de Marly" ? "Niche" : "Designer",
    color: "#81978a",
    source: "Brand reference",
    notes: { top: [], middle: [], base: [] },
    ...stylingFromNotes(keyNotes, families),
    research: {
      sources: [{ title: `${brand} · ${name}`, url }],
      checkedAt: "2026-10-12T00:00:00.000Z",
      limitations: researchLimitations,
    },
  }),
);
// Only retain a pyramid when the brand explicitly publishes one.
for (const [id, top, middle, base] of [
  ["jm-wood-sage", "Ambrette seeds", "Sea salt", "Sage"],
  ["jm-pear", "Williams pear", "Freesia", "Patchouli"],
]) {
  referenceCatalog.find((p) => p.id === id)!.notes = {
    top: [top],
    middle: [middle],
    base: [base],
  };
}

// Additional profiles checked against individual product pages on 2026-10-12.
const enriched: [string, string, string, string[], string[], string[]][] = [
  [
    "pdm-layton",
    "Eau de parfum",
    "https://parfums-de-marly.com/products/layton?variant=39896357175447",
    ["Apple", "Bergamot", "Cardamom"],
    ["Lavender", "Violet", "Geranium"],
    ["Patchouli", "Vanilla", "Guaicwood", "Praline"],
  ],
  [
    "pdm-althair",
    "Eau de parfum",
    "https://parfums-de-marly.com/products/althair?variant=47095673323843",
    ["Bergamot", "Mandarin", "Elemi"],
    ["Orange blossom", "Cinnamon", "Cardamom"],
    ["Bourbon vanilla", "Guaicwood", "Praline"],
  ],
  [
    "pdm-haltane",
    "Eau de parfum",
    "https://parfums-de-marly.com/products/haltane?variant=47273990160707",
    ["Bergamot", "Pink peppercorn"],
    ["Saffron", "Praline", "Lavender", "Clary sage"],
    ["Oud", "Patchouli", "Vetiver", "Leather"],
  ],
  [
    "ysl-myslf",
    "Eau de parfum",
    "https://www.yslbeautyus.com/fragrance/mens-fragrances/myslf/myslf-eau-de-parfum/WW-51115YSL.html",
    ["Fresh accord", "Bergamot"],
    ["Orange blossom"],
    ["Woods", "Patchouli", "Ambrofix"],
  ],
];
for (const [id, concentration, url, top, middle, base] of enriched) {
  const p = referenceCatalog.find((f) => f.id === id)!;
  const keyNotes = [...top, ...middle, ...base];
  Object.assign(p, stylingFromNotes(keyNotes), {
    concentration,
    keyNotes,
    notes: { top, middle, base },
    research: {
      ...p.research,
      sources: [{ title: `${p.brand} · ${p.name}`, url }],
    },
  });
}
const allure = referenceCatalog.find((p) => p.id === "chanel-allure-sport")!;
allure.keyNotes = ["Mandarin", "Cedar", "Tonka bean", "White musk"];
Object.assign(allure, stylingFromNotes(allure.keyNotes));

const moreNotes: [string, string, string[]][] = [
  [
    "tf-tobacco",
    "https://www.tomfordbeauty.com/products/tobacco-vanille-eau-de-parfum",
    [
      "Tobacco leaf",
      "Ginger",
      "Spices",
      "Tonka bean",
      "Cocoa",
      "Fruit accord",
      "Vanilla",
      "Woods",
    ],
  ],
  [
    "creed-absolu",
    "https://www.creedfragrance.com/c/journal/absolu-aventus/",
    [
      "Bergamot",
      "Grapefruit",
      "Pineapple",
      "Cardamom",
      "Cinnamon",
      "Labdanum",
      "Vetiver",
    ],
  ],
  [
    "creed-cologne",
    "https://www.creedfragrance.com/c/journal/fathers-day-gift-guide/",
    ["Bergamot", "Ginger", "Mandarin", "Musk"],
  ],
  [
    "pdm-percival",
    "https://parfums-de-marly.com/products/percival?variant=46898950701379",
    [
      "Bergamot",
      "Mandarin",
      "Pink peppercorn",
      "Lavender",
      "Iris",
      "Cardamom",
      "Fir balsam",
      "Tonka bean",
      "Ambrox",
      "White musk",
    ],
  ],
  [
    "pdm-kalan",
    "https://us.parfums-de-marly.com/products/kalan/1000",
    [
      "Blood orange",
      "Black pepper",
      "Spices",
      "Lavender",
      "Solar notes",
      "Orange blossom",
      "Woods",
      "Oakmoss",
      "White sandalwood",
    ],
  ],
];
for (const [id, url, keyNotes] of moreNotes) {
  const p = referenceCatalog.find((f) => f.id === id)!;
  Object.assign(p, stylingFromNotes(keyNotes), {
    keyNotes,
    research: {
      ...p.research,
      sources: [{ title: `${p.brand} · ${p.name}`, url }],
    },
  });
  if (id.startsWith("pdm-")) p.concentration = "Eau de parfum";
}

const leLabo: [string, string, string[]][] = [
  [
    "santal",
    "Santal 33",
    [
      "Cardamom",
      "Iris",
      "Violet",
      "Sandalwood",
      "Cedarwood",
      "Leather",
      "Musk",
    ],
  ],
  [
    "the-noir",
    "Thé Noir 29",
    [
      "Bergamot",
      "Fig",
      "Bay leaves",
      "Cedarwood",
      "Vetiver",
      "Musk",
      "Black tea",
      "Tobacco",
    ],
  ],
  ["lelabo-another", "Another 13", ["Ambroxyde", "Jasmine", "Moss"]],
  [
    "lelabo-matcha",
    "Thé Matcha 26",
    ["Matcha tea", "Fig", "Vetiver", "Cedar", "Bitter orange"],
  ],
  [
    "lelabo-rose",
    "Rose 31",
    [
      "Rose",
      "Cumin",
      "Olibanum",
      "Cedar",
      "Amber",
      "Guaïac wood",
      "Cistus",
      "Musk",
    ],
  ],
  [
    "lelabo-bergamote",
    "Bergamote 22",
    ["Bergamot", "Petitgrain", "Grapefruit", "Amber", "Musk", "Vetiver"],
  ],
];
for (const [id, name, keyNotes] of leLabo)
  referenceCatalog.push({
    id,
    brand: "Le Labo",
    name,
    concentration: "Not specified",
    category: "Not specified",
    tier: "Niche",
    color: "#81978a",
    source: "Brand reference",
    keyNotes,
    notes: { top: [], middle: [], base: [] },
    ...stylingFromNotes(keyNotes),
    research: {
      sources: [
        {
          title: `Le Labo · ${name}`,
          url: "https://www.lelabofragrances.com/our-creations.html",
        },
      ],
      checkedAt: "2026-10-12T00:00:00.000Z",
      limitations: researchLimitations,
    },
  });
const imperial = referenceCatalog.find((p) => p.id === "creed-millesime")!;
imperial.keyNotes = [
  "Bergamot",
  "Blackcurrant",
  "Violet leaves",
  "Marine accord",
  "Orris",
  "Cedarwood",
  "Sandalwood",
  "Musk",
];
Object.assign(imperial, stylingFromNotes(imperial.keyNotes));
