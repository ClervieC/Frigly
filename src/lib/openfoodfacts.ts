export type OpenFoodFactsResult = {
  found: boolean;
  name?: string;
  category?: string;
  quantityUnitCount?: number;
  totalWeightGrams?: number;
};

const CATEGORY_KEYWORDS: { category: string; keywords: string[] }[] = [
  { category: "dairy", keywords: ["dairies", "yogurt", "yaourt", "milk", "lait"] },
  { category: "cheese", keywords: ["cheese", "fromage"] },
  { category: "meat_raw", keywords: ["meat", "viande", "poultry", "volaille"] },
  { category: "fish", keywords: ["fish", "poisson", "seafood"] },
  { category: "eggs", keywords: ["egg", "oeuf", "œuf"] },
  { category: "bread", keywords: ["bread", "pain", "bakery", "boulangerie"] },
  { category: "deli", keywords: ["deli", "charcuterie", "cold-cuts"] },
  { category: "vegetable_fresh", keywords: ["vegetable", "legume", "légume"] },
  { category: "fruit_fresh", keywords: ["fruit"] },
  { category: "canned", keywords: ["canned", "conserve"] },
  { category: "frozen", keywords: ["frozen", "surgele", "surgelé"] },
  { category: "condiment", keywords: ["condiment", "sauce"] },
  { category: "beverage", keywords: ["beverage", "boisson", "drink"] },
];

function guessCategory(categoriesTags: string[] | undefined): string | undefined {
  if (!categoriesTags) return undefined;
  const joined = categoriesTags.join(" ").toLowerCase();
  for (const { category, keywords } of CATEGORY_KEYWORDS) {
    if (keywords.some((kw) => joined.includes(kw))) return category;
  }
  return undefined;
}

function parseMultipackCount(quantityText: string | undefined): number | undefined {
  if (!quantityText) return undefined;
  const match = quantityText.match(/(\d+)\s*x/i);
  return match ? Number(match[1]) : undefined;
}

export async function fetchProductByBarcode(barcode: string): Promise<OpenFoodFactsResult> {
  const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${barcode}.json`);
  if (!res.ok) return { found: false };

  const json = await res.json();
  if (json.status !== 1 || !json.product) return { found: false };

  const product = json.product;
  const name: string | undefined = product.product_name_fr || product.product_name;
  const category = guessCategory(product.categories_tags);
  const totalWeightGrams: number | undefined =
    typeof product.product_quantity === "number" ? product.product_quantity : undefined;
  const quantityUnitCount = parseMultipackCount(product.quantity);

  return {
    found: true,
    name,
    category,
    quantityUnitCount,
    totalWeightGrams,
  };
}
