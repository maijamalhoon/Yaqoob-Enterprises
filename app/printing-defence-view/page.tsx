import { AreaLanding } from "@/components/area-landing";
import { DELIVERY_FEE } from "@/lib/delivery";
import { ratePrice } from "@/lib/rate-list";
import { landingMetadata } from "@/lib/service-seo";

const area = {
  slug: "printing-defence-view",
  title: "Printing & Binding near Defence View",
  description: "Assignments, notes and theses. We are about 900 metres from Iqra University’s main campus.",
  searchDescription: `Assignments, notes and theses printed and bound near Defence View, about 900 metres from Iqra University. A4 print ${ratePrice("A4 Print")}, spiral binding ${ratePrice("Spiral Binding")}.`,
} as const;

export const metadata = landingMetadata(area);

export default function DefenceViewPage() {
  return (
    <AreaLanding
      area={area}
      heading="Printing and binding near Defence View"
      distance="Under 1 km on the map"
      ordersTitle="For students"
      orders={[
        { title: "30-page assignment, tape bound", lines: [{ rate: "A4 Print", count: 30, words: "30 pages" }, { rate: "Tape Binding", count: 1, words: "binding" }] },
        { title: "80-page thesis, spiral bound", lines: [{ rate: "A4 Print", count: 80, words: "80 pages" }, { rate: "Spiral Binding", count: 1, words: "binding" }] },
        { title: "60 pages of notes, photocopied", lines: [{ rate: "A4 Photocopy", count: 60, words: "60 pages" }] },
        { title: "15 slides with colour text", lines: [{ rate: "A4 · 70 GSM · Text", count: 15, words: "15 pages" }] },
      ]}
      rates={["A4 Print", "A4 Photocopy", "Tape Binding", "Spiral Binding"]}
      faqs={[
        { q: "Can I send my file before I leave class?", a: "Yes. Send it on WhatsApp with the number of copies. We tell you the price and when to collect it." },
        { q: "Which binding can I get for a thesis?", a: `Tape binding for ${ratePrice("Tape Binding")} or spiral binding for ${ratePrice("Spiral Binding")}. Check which one your department accepts.` },
        { q: "How should I send my slides?", a: "Save them as a PDF, so nothing moves on the page. Tell us if you want them in colour." },
        { q: "Do you deliver in Defence View?", a: `Yes, for ${DELIVERY_FEE}. The ready prices above are for collecting from the shop.` },
      ]}
    />
  );
}
