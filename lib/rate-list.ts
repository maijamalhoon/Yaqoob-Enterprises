/** Published rate list supplied by Yaqoob Enterprises. Prices in Pakistani rupees. */
/** The year shown with the rates. The shop confirmed on 1 January 2027 that these prices still apply. */
export const RATES_YEAR = 2027;

export type RateItem = {
  label: string;
  price: string;
  featured?: boolean;
  previewLabel?: string;
};

export type RateGroup = {
  id: string;
  title: string;
  items: RateItem[];
};

export const rateGroups: RateGroup[] = [
  {
    id: "black-and-white",
    title: "Black & white",
    items: [
      { label: "A4 Photocopy", price: "10", featured: true },
      { label: "A4 Print", price: "15", featured: true, previewLabel: "A4 B&W Print" },
      { label: "A3 Print / Photocopy", price: "50" },
      { label: "CNIC Photocopy (4 copies)", price: "20" },
      { label: "CNIC Photocopy (8 copies)", price: "30" },
    ],
  },
  {
    id: "colour-printing",
    title: "Colour printing",
    items: [
      { label: "A4 · 70 GSM · Text", price: "30", featured: true, previewLabel: "A4 Colour, text" },
      { label: "A4 · 70 GSM · Full Colour", price: "40–50", previewLabel: "A4 Colour, full page" },
      { label: "A4 · 130 GSM Photo Paper", price: "60–100*", previewLabel: "A4 Photo Paper, 130 GSM" },
      { label: "A4 · 200+ GSM Photo Paper", price: "80–200*", previewLabel: "A4 Photo Paper, 200+ GSM" },
      { label: "A4 Glossy Sticker Print", price: "100–200*" },
      { label: "A3 Colour Print", price: "150–300*" },
    ],
  },
  {
    id: "photos",
    title: "Photos",
    items: [
      { label: "Passport Size Photos (Set of 8)", price: "200", featured: true, previewLabel: "8 Passport Photos" },
      { label: "4R Glossy Photo (200 GSM)", price: "80–120*" },
    ],
  },
  {
    id: "lamination-and-binding",
    title: "Lamination & binding",
    items: [
      { label: "A4 Soft Lamination", price: "70", featured: true },
      { label: "A4 Hard Lamination", price: "100" },
      { label: "Tape Binding", price: "100" },
      { label: "Spiral Binding", price: "200" },
    ],
  },
  {
    id: "other-services",
    title: "Other services",
    items: [
      { label: "PVC Card Printing", price: "200" },
      { label: "Letterhead Print", price: "20" },
      { label: "Scanning (Per Page)", price: "20", featured: true, previewLabel: "Scan, 1 page" },
    ],
  },
];

export const featuredRates = rateGroups.flatMap((group) =>
  group.items.filter((item) => item.featured),
);

/** One published rate. Fails the build if the label is renamed. */
function findRate(label: string) {
  const item = rateGroups.flatMap((group) => group.items).find((entry) => entry.label === label);
  if (!item) throw new Error(`No published rate for "${label}"`);
  return item;
}

export function ratePrice(label: string) {
  return `Rs. ${findRate(label).price}`;
}

/** The rates a customer can work out on each service page. */
const serviceRates: Record<string, RateItem[]> = {
  printing: ["A4 Print", "A4 · 70 GSM · Text", "A4 · 70 GSM · Full Colour", "A3 Print / Photocopy"].map(findRate),
  photocopying: ["A4 Photocopy", "A3 Print / Photocopy", "CNIC Photocopy (4 copies)", "CNIC Photocopy (8 copies)"].map(findRate),
  "color-printing": rateGroups.find((group) => group.id === "colour-printing")!.items,
  "photo-printing": rateGroups.find((group) => group.id === "photos")!.items,
  "lamination-binding": rateGroups.find((group) => group.id === "lamination-and-binding")!.items,
  "notes-printing": ["A4 Print", "A4 Photocopy", "Tape Binding", "Spiral Binding"].map(findRate),
};

/** Named rates for a page that picks its own. */
export function pickRates(labels: string[]) {
  return labels.map(findRate);
}

export function ratesForService(slug: string) {
  return serviceRates[slug];
}

/** Lowest and highest amount in a published price such as "80–120*". */
export function priceBounds(price: string) {
  const [low, high = low] = price.replaceAll("*", "").split("–").map(Number);
  return { low, high };
}
