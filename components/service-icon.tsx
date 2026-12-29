import {
  BriefcaseBusiness,
  Camera,
  ClipboardList,
  FileText,
  Fingerprint,
  Keyboard,
  Laptop,
  Printer,
  ScrollText,
  ShoppingBag,
  Ticket,
  WalletCards,
} from "lucide-react";

const icons = {
  camera: Camera,
  clipboard: ClipboardList,
  keyboard: Keyboard,
  printer: Printer,
  "file-text": FileText,
  fingerprint: Fingerprint,
  "scroll-text": ScrollText,
  "wallet-cards": WalletCards,
  ticket: Ticket,
  "shopping-bag": ShoppingBag,
  laptop: Laptop,
  briefcase: BriefcaseBusiness,
};

// These services share a category but have different tasks at the counter.
const serviceIcons: Record<string, string> = {
  "passport-size-photos": "camera",
  "online-forms-applications": "clipboard",
  "urdu-english-typing": "keyboard",
};

export function ServiceIcon({ iconKey, serviceSlug, size = 24 }: { iconKey: string; serviceSlug?: string; size?: number }) {
  const key = (serviceSlug && serviceIcons[serviceSlug]) || iconKey;
  const Icon = icons[key as keyof typeof icons] || BriefcaseBusiness;
  return <Icon size={size} strokeWidth={2} aria-hidden="true" />;
}
