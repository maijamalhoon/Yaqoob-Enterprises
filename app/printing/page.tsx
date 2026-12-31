import { JobList } from "@/components/press/job-list";
import { PrintingOrderDetails } from "@/components/printing-order-details";
import { ServiceLanding } from "@/components/printing-service-hero";
import { DELIVERY_ANSWER, SMALL_JOB_TIME } from "@/lib/delivery";
import { ratePrice } from "@/lib/rate-list";
import { landingMetadata } from "@/lib/service-seo";

const service = {
  slug: "printing",
  title: "Document Printing in Akhtar Colony",
  description: "Print black-and-white or colour documents in Akhtar Colony, Karachi. Send your file on WhatsApp for a price and pickup time.",
  searchDescription: `A4 black-and-white prints for ${ratePrice("A4 Print")} and colour from ${ratePrice("A4 · 70 GSM · Text")} in Akhtar Colony, Karachi. Send your file on WhatsApp for pickup or delivery.`,
} as const;

export const metadata = landingMetadata(service);

export default function PrintingPage() {
  return (
    <ServiceLanding
      service={service}
      heading="Document printing"
      message="I’d like to print a document. Can you confirm the price and pickup time?"
      rateLabel="A4 Print"
      ink="cyan"
      faqs={[
        { q: "Which file format should I send?", a: "A PDF keeps your layout and fonts in place. We also accept Word files and images." },
        { q: "Can you print selected pages?", a: "Yes. Send the page numbers and tell us if any pages need colour or double-sided printing." },
        { q: "How long does printing take?", a: `A small job usually takes ${SMALL_JOB_TIME}. For a big order, ask us on WhatsApp for a time.` },
        { q: "Can I get local delivery?", a: DELIVERY_ANSWER },
      ]}
    >
      <JobList title="Printing services" items={[
        { title: "Black and white", note: "Letters, forms and certificates." },
        { title: "Colour printing", note: "Diagrams, charts and presentations.", href: "/color-printing", linkLabel: "Colour options" },
        { title: "Notes and exam papers", note: "Composing, typing and printing.", href: "/notes-printing", linkLabel: "Notes and exam papers" },
        { title: "Office documents", note: "Reports, contracts and letterheads.", href: "/office-printing", linkLabel: "Office printing" },
        { title: "Bulk orders", note: "For schools, colleges and offices.", href: "/bulk-printing", linkLabel: "Bulk printing" },
        { title: "Photos", note: "Passport sizes and glossy prints.", href: "/photo-printing", linkLabel: "Photo printing" },
      ]} />
      <PrintingOrderDetails service={service.slug} />
    </ServiceLanding>
  );
}
