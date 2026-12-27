import { JobList } from "@/components/press/job-list";
import { PrintingOrderDetails } from "@/components/printing-order-details";
import { ServiceLanding } from "@/components/printing-service-hero";
import { landingMetadata } from "@/lib/service-seo";

const service = {
  slug: "bulk-printing",
  title: "Bulk Printing & Photocopying in Karachi",
  description: "Get a bulk quote for class packs, handouts and office copies in Akhtar Colony, Karachi. Send the page count, number of sets and deadline on WhatsApp.",
} as const;

export const metadata = landingMetadata(service);

export default function BulkPrintingPage() {
  return (
    <ServiceLanding
      service={service}
      heading="Bulk printing & photocopying"
      message="Could you quote for a bulk order? I’ll share the page count, number of sets and deadline."
      actionLabel="Get a bulk quote"
      ink="cyan"
      faqs={[
        { q: "What affects the bulk rate?", a: "The price depends on the total number of pages, paper size, colour and finishing. We confirm your discount before printing." },
        { q: "Can I bring a paper original?", a: "Yes. Bring the original in page order and tell us the number of complete copies you need." },
        { q: "Can you deliver a large order?", a: "Send your area and deadline on WhatsApp. We’ll check delivery availability and charges for your address." },
      ]}
    >
      <JobList title="Orders by the set" items={[
        { title: "Schools and tuition centres", note: "Worksheets, practice tests and revision packs." },
        { title: "Colleges and universities", note: "Course notes, lab manuals and handouts." },
        { title: "Offices and organisations", note: "Training guides, reports and document sets." },
      ]} />
      <PrintingOrderDetails service={service.slug} />
    </ServiceLanding>
  );
}
