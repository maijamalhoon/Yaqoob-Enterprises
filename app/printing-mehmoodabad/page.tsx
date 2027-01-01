import { AreaLanding } from "@/components/area-landing";
import { DELIVERY_FEE } from "@/lib/delivery";
import { ratePrice } from "@/lib/rate-list";
import { landingMetadata } from "@/lib/service-seo";

const area = {
  slug: "printing-mehmoodabad",
  title: "Photocopy & Printing near Mehmoodabad",
  description: "For schools, tuition centres and homes. Send one clean copy, and we bring the rest.",
  searchDescription: `Test papers, notes, photocopies and passport photos for schools and homes in Mehmoodabad. A4 photocopy ${ratePrice("A4 Photocopy")}, delivery ${DELIVERY_FEE}. Order on WhatsApp.`,
} as const;

export const metadata = landingMetadata(area);

export default function MehmoodabadPage() {
  return (
    <AreaLanding
      area={area}
      heading="Photocopy and printing for Mehmoodabad"
      distance="About 1.6 km on the map"
      withDelivery
      ordersTitle="For a class or a family"
      orders={[
        { title: "2-page test for 40 students", lines: [{ rate: "A4 Photocopy", count: 80, words: "80 pages" }] },
        { title: "100 pages of notes, tape bound", lines: [{ rate: "A4 Photocopy", count: 100, words: "100 pages" }, { rate: "Tape Binding", count: 1, words: "binding" }] },
        { title: "Passport photos for 4 people", lines: [{ rate: "Passport Size Photos (Set of 8)", count: 4, words: "4 sets of 8" }] },
        { title: "50 pages from your file", lines: [{ rate: "A4 Print", count: 50, words: "50 pages" }] },
      ]}
      rates={["A4 Photocopy", "A4 Print", "Tape Binding", "Passport Size Photos (Set of 8)"]}
      faqs={[
        { q: "My test paper is handwritten. Can you type it?", a: "Yes, in Urdu or English. Send a clear photo of it. You check the typed paper, then we make the copies." },
        { q: "Will anyone else see our exam paper?", a: "We use it only for your order, and delete the file after printing." },
        { q: "Can I save the delivery fee?", a: `Yes. Collect it from the shop in Akhtar Colony and you pay only for the pages. Delivery is ${DELIVERY_FEE} for the whole order, not for each item.` },
      ]}
    />
  );
}
