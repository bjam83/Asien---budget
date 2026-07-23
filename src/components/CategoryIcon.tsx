import {
  Plane,
  Hotel,
  UtensilsCrossed,
  Bus,
  Compass,
  ShieldCheck,
  ShoppingBag,
  MoreHorizontal,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Plane,
  Hotel,
  UtensilsCrossed,
  Bus,
  Compass,
  ShieldCheck,
  ShoppingBag,
  MoreHorizontal,
  Wallet,
};

export const CATEGORY_ICON_LABELS: Record<string, string> = {
  Plane: "Fly",
  Hotel: "Ophold",
  UtensilsCrossed: "Mad & drikke",
  Bus: "Transport",
  Compass: "Aktiviteter",
  ShieldCheck: "Forsikring",
  ShoppingBag: "Shopping",
  MoreHorizontal: "Andet",
  Wallet: "Pung",
};

export function CategoryIcon({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const Icon = CATEGORY_ICONS[name] ?? Wallet;
  return <Icon className={className} />;
}
