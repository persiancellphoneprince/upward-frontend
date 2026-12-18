import { BarChart3, Code2, Gauge, GraduationCap, Headset, Megaphone, Palette, ShoppingBag, Truck, Wallet, type LucideIcon } from "lucide-react"

const icons: Record<string, LucideIcon> = {
  code: Code2,
  palette: Palette,
  megaphone: Megaphone,
  chart: BarChart3,
  bag: ShoppingBag,
  headset: Headset,
  wallet: Wallet,
  graduation: GraduationCap,
  truck: Truck,
}

export function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const Icon = icons[name] ?? Gauge
  return <Icon className={className} />
}
