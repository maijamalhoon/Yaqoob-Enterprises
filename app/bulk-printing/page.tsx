import { JobList } from "@/components/press/job-list";
import { PrintingOrderDetails } from "@/components/printing-order-details";
import { ServiceLanding } from "@/components/printing-service-hero";
import { DELIVERY_ANSWER } from "@/lib/delivery";
import { landingMetadata } from "@/lib/service-seo";

const service = {
  slug: "bulk-printing",
  title: "Bulk Printing & Photocopying in Karachi",
  description: "We print and photocopy in bulk for schools, colleges, universities and offices. Send the pages and the number of copies, and we’ll tell you the price.",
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
        { q: "How do I get a bulk price?", a: "Send the pages, number of copies, paper size and colour on WhatsApp. We’ll confirm your discount before printing." },
        { q: "Can you type it for us first?", a: "Yes. We compose and type notes, exam papers and assignments, and then print them." },
        { q: "Can I bring a paper original?", a: "Yes. Bring the pages in order and tell us how many full copies you need." },
        { q: "Can you deliver a bulk order?", a: DELIVERY_ANSWER },
      ]}
    >
      <JobList title="Who we print for" items={[
        { title: "Schools and tuition centres", note: "Worksheets, test papers and notes for every class.", href: "/notes-printing", linkLabel: "Notes and exam papers" },
        { title: "Colleges and universities", note: "Course notes, assignments and lab manuals.", href: "/notes-printing", linkLabel: "Notes and assignments" },
        { title: "Offices", note: "Reports, forms and training papers, sorted into sets.", href: "/office-printing", linkLabel: "Office printing" },
      ]} />
      <PrintingOrderDetails service={service.slug} />
    </ServiceLanding>
  );
}
