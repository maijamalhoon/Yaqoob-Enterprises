import { JobList } from "@/components/press/job-list";
import { ServiceLanding } from "@/components/printing-service-hero";
import { DELIVERY_ANSWER } from "@/lib/delivery";
import { landingMetadata } from "@/lib/service-seo";

const service = {
  slug: "bulk-printing",
  title: "Bulk Printing & Photocopying in Karachi",
  description: "For schools, colleges and offices. Send the pages and the number of copies, and we’ll tell you the price.",
  searchDescription: "Bulk printing and photocopying for schools, colleges, universities and offices in Karachi. Send your pages and number of copies on WhatsApp for a price.",
} as const;

export const metadata = landingMetadata(service);

export default function BulkPrintingPage() {
  return (
    <ServiceLanding
      service={service}
      heading="Bulk printing & photocopying"
      message="I need a price for bulk printing. I’ll send the pages, number of copies and date."
      actionLabel="Get a bulk price"
      ink="cyan"
      faqs={[
        { q: "Can you type it for us first?", a: "Yes. We type notes, exam papers and assignments, then print them." },
        { q: "Can I bring a paper original?", a: "Yes. Bring the pages in order and tell us how many copies you need." },
        { q: "Can you deliver a bulk order?", a: DELIVERY_ANSWER },
      ]}
    >
      <JobList title="Popular orders" items={[
        { title: "Notes and exam papers", href: "/notes-printing" },
        { title: "Office printing", href: "/office-printing" },
        { title: "Lamination and binding", href: "/lamination-binding" },
      ]} />
    </ServiceLanding>
  );
}
