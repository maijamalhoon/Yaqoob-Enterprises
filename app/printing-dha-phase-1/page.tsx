import { AreaLanding } from "@/components/area-landing";
import { DELIVERY_FEE } from "@/lib/delivery";
import { ratePrice } from "@/lib/rate-list";
import { landingMetadata } from "@/lib/service-seo";

const area = {
  slug: "printing-dha-phase-1",
  title: "Printing & Photocopy near DHA Phase 1",
  description: "Send your file on WhatsApp. We print it and bring it to your door.",
  searchDescription: `Prints, photocopies and passport photos brought to your home or office in DHA Phase 1 for ${DELIVERY_FEE}. A4 print ${ratePrice("A4 Print")}. Order on WhatsApp.`,
} as const;

export const metadata = landingMetadata(area);

export default function DhaPhase1Page() {
  return (
    <AreaLanding
      area={area}
      heading="Printing and photocopy for DHA Phase 1"
      distance="About 1 km on the map"
      withDelivery
      ordersTitle="Delivered to your door"
      orders={[
        { title: "8 passport photos", lines: [{ rate: "Passport Size Photos (Set of 8)", count: 1, words: "8 photos" }] },
        { title: "20-page document", lines: [{ rate: "A4 Print", count: 20, words: "20 pages" }] },
        { title: "10 pages with colour text", lines: [{ rate: "A4 · 70 GSM · Text", count: 10, words: "10 pages" }] },
        { title: "50-page report, spiral bound", lines: [{ rate: "A4 Print", count: 50, words: "50 pages" }, { rate: "Spiral Binding", count: 1, words: "binding" }] },
      ]}
      rates={["A4 Print", "A4 · 70 GSM · Text", "A4 · 70 GSM · Full Colour", "Passport Size Photos (Set of 8)"]}
      faqs={[
        { q: "Can I get passport photos without coming to the shop?", a: "Yes. Send a clear, front-facing photo on WhatsApp and tell us the background, white or blue. We bring the prints to you." },
        { q: "I’m going to the NADRA Mega Center. Are you close?", a: "Yes. It is on Korangi Road, about 400 metres from us on the map. Get your copies and photos first. We don’t do NADRA work at the shop." },
        { q: "Do you deliver to the other DHA phases?", a: `Yes, to all phases, for the same ${DELIVERY_FEE}.` },
      ]}
    />
  );
}
