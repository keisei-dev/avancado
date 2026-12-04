import {
  Coffee,
  Dog,
  Hotel,
  MapPin,
  Mountain,
  Scissors,
  Stethoscope,
  Store,
  Trees,
  UtensilsCrossed,
  Waves,
  type LucideIcon,
} from "lucide-react";

// One icon per category. The category slug picks the icon.
export const CATEGORY_ICONS: {
  slug: string;
  label: string;
  Icon: LucideIcon;
}[] = [
  { slug: "parks", label: "Tree", Icon: Trees },
  { slug: "food-drink", label: "Food", Icon: UtensilsCrossed },
  { slug: "cafes", label: "Coffee", Icon: Coffee },
  { slug: "vets", label: "Vet", Icon: Stethoscope },
  { slug: "services", label: "Grooming", Icon: Scissors },
  { slug: "shops", label: "Shop", Icon: Store },
  { slug: "stays", label: "Hotel", Icon: Hotel },
  { slug: "trails", label: "Mountain", Icon: Mountain },
  { slug: "beaches", label: "Water", Icon: Waves },
  { slug: "dog-parks", label: "Dog", Icon: Dog },
];

const ICONS = new Map(CATEGORY_ICONS.map((item) => [item.slug, item.Icon]));

// Short names for seed categories
const LABELS: Record<string, string> = {
  "Food & Drink": "Food & drink",
  Services: "Pet services",
};

export function categoryLabel(category: { name: string; slug: string }) {
  return LABELS[category.name] ?? category.name;
}

export function categoryIcon(slug: string): LucideIcon {
  return ICONS.get(slug) ?? MapPin;
}
