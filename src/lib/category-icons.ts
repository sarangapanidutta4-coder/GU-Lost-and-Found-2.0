import {
  Award, Backpack, BookOpen, Contact, CreditCard, FileText, Fingerprint, GraduationCap, Gem, Glasses,
  Headphones, KeyRound, Laptop, Package, PlugZap, Shirt, Smartphone, Wallet, Watch, type LucideIcon,
} from "lucide-react";

const MAP: Record<string, LucideIcon> = {
  "id-card": Contact,
  fingerprint: Fingerprint,
  "credit-card": CreditCard,
  "file-text": FileText,
  wallet: Wallet,
  smartphone: Smartphone,
  laptop: Laptop,
  headphones: Headphones,
  "key-round": KeyRound,
  "book-open": BookOpen,
  backpack: Backpack,
  watch: Watch,
  gem: Gem,
  glasses: Glasses,
  award: Award,
  "graduation-cap": GraduationCap,
  "plug-zap": PlugZap,
  shirt: Shirt,
  package: Package,
};

export function categoryIcon(name: string | null | undefined): LucideIcon {
  return (name && MAP[name]) || Package;
}
