import { JobList } from "@/components/press/job-list";
import { PrintingOrderDetails } from "@/components/printing-order-details";
import { ServiceLanding } from "@/components/printing-service-hero";
import { landingMetadata } from "@/lib/service-seo";

const service = {
  slug: "printing",
  title: "Document Printing in Akhtar Colony",
  description: "Print black-and-white or colour documents in Akhtar Colony, Karachi. Send your file on WhatsApp for a price and pickup time.",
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
        { q: "Can I get local delivery?", a: "Share your area on WhatsApp so we can check availability, delivery charges and timing." },
      ]}
    >
      <JobList title="Printing services" items={[
        { title: "Black and white", note: "Letters, forms and certificates." },
        { title: "Colour printing", note: "Diagrams, charts and presentations.", href: "/color-printing", linkLabel: "Colour options" },
        { title: "Study materials", note: "Assignments, handouts and past papers.", href: "/notes-printing", linkLabel: "Notes and assignments" },
        { title: "Office documents", note: "Reports, contracts and meeting packs.", href: "/office-printing", linkLabel: "Office printing" },
        { title: "Bulk orders", note: "Multiple sets for a class or team.", href: "/bulk-printing", linkLabel: "Bulk quotes" },
        { title: "Photos", note: "Passport sizes and glossy prints.", href: "/photo-printing", linkLabel: "Photo printing" },
      ]} />
      <PrintingOrderDetails service={service.slug} />
    </ServiceLanding>
  );
}
