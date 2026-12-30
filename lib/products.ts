export const categories = [
  "All Products",
  "Chicken",
  "Mutton",
  "Marinades",
  "Weekend Combos",
];
export const weights = ["250g", "500g", "1kg"];
export const business = {
  email: "",
  instagram: "",
  facebook: "",
  verified: false,
  claims: [
    "100% Halal Certified",
    "Cut After You Order",
    "0–4°C Chilled Cold-Chain Delivery",
  ],
  threshold: 999,
  fee: 59,
};
function item(
  id: number,
  category: number,
  name: string,
  type: string,
  description: string,
  base: number,
) {
  return {
    id,
    category: categories[category],
    name,
    type,
    description,
    prices: [Math.ceil(base * 0.54), base, base * 2 - 10],
  };
}
export const products = [
  item(
    0,
    1,
    "Premium Chicken Curry Cut",
    "Bone-in",
    "Small pieces for homestyle chicken curry.",
    199,
  ),
  item(
    1,
    1,
    "Boneless Chicken Breast",
    "Boneless",
    "Lean fillets for quick pan sears and tikka.",
    269,
  ),
  item(
    2,
    1,
    "Chicken Drumsticks",
    "Bone-in",
    "Skin-on legs for the grill or tandoor.",
    249,
  ),
  item(
    3,
    1,
    "Chicken Biryani Cut",
    "Bone-in",
    "Larger pieces for slow dum cooking.",
    229,
  ),
  item(
    4,
    2,
    "Fresh Mutton Curry Cut",
    "Bone-in",
    "Marrow-rich pieces for a deep gravy.",
    549,
  ),
  item(
    5,
    2,
    "Premium Mutton Biryani Cut",
    "Bone-in",
    "Thick cuts for fragrant rice and spices.",
    599,
  ),
  item(
    6,
    2,
    "Mutton Nalli",
    "Shanks",
    "For slow braises and rich nihari.",
    649,
  ),
  item(
    7,
    2,
    "Boneless Mutton",
    "Boneless",
    "Even cubes for kebabs and sukka.",
    749,
  ),
  item(
    8,
    3,
    "Tandoori Chicken Tikka",
    "Marinated",
    "Chicken in spiced yoghurt and chilli.",
    349,
  ),
  item(
    9,
    4,
    "Weekend Grill Duo",
    "Mixed cuts",
    "Equal parts drumsticks and mutton chops.",
    499,
  ),
  item(
    10,
    1,
    "Chicken Wings",
    "Bone-in",
    "For a crisp roast or sticky glaze.",
    189,
  ),
];
export type Product = (typeof products)[number];
export type Line = { id: number; w: number; q: number };
export const money = (n: number) => "₹" + n.toLocaleString("en-IN");
export function merge(lines: Line[], line: Line) {
  const same = (l: Line) => line.id === l.id && line.w === l.w;
  const q = line.q + (lines.find(same)?.q || 0);
  return lines.some(same)
    ? lines.map((l) => (same(l) ? { ...l, q } : l)).filter((l) => l.q > 0)
    : [...lines, line];
}
export const info = {
  Contact:
    business.email ||
    "Contact details and social profiles are not yet available for this preview.",
  Delivery: `Sample delivery fee: ₹${business.fee}, waived from ₹${business.threshold}. A pincode sets your preview destination, not service availability.`,
  FAQ: "Can I change my pack size? Yes. Choose a weight in your bag. Matching packs are combined. Can I place an order? This preview stops at checkout review.",
  "Privacy policy":
    "Your bag is saved in this browser only. Removing all items clears its contents. Pincodes and searches last only for this page session.",
  Terms:
    "Preview only. Prices, product images, customer quotes and service standards are illustrative. No purchase or delivery agreement is created.",
};
