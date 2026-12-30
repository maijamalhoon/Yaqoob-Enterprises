import { JobList } from "@/components/press/job-list";
import { PrintingOrderDetails } from "@/components/printing-order-details";
import { ServiceLanding } from "@/components/printing-service-hero";
import { DELIVERY_ANSWER } from "@/lib/delivery";
import { landingMetadata } from "@/lib/service-seo";

const service = {
  slug: "office-printing",
  title: "Office Printing in Akhtar Colony",
  description: "Reports, contracts, letterheads and forms for your office, printed, sorted into sets and bound.",
  searchDescription: "Office printing in Akhtar Colony, Karachi. Reports, contracts, letterheads and forms, sorted and bound, with delivery in DHA, PECHS and Mehmoodabad.",
} as const;

export const metadata = landingMetadata(service);

export default function OfficePrintingPage() {
  return (
    <ServiceLanding
      service={service}
      heading="Office printing"
      message="I need printing for my office. Can you confirm the price and time?"
      rateLabel="Letterhead Print"
      ink="key"
      faqs={[
        { q: "Can we order every week or month?", a: "Yes. Tell us how much you print and which days suit you, and we’ll agree on a rate." },
        { q: "Which paper should I choose for legal documents?", a: "Check the required page size on your document. We stock A4 and Legal paper in 75 and 80 GSM." },
        { q: "How soon can I collect a large order?", a: "Tell us the date you need it, the number of sets and the binding. We’ll confirm the time before printing." },
        { q: "Can you deliver to our office?", a: DELIVERY_ANSWER },
      ]}
    >
      <JobList title="Office documents" items={[
        { title: "Contracts and forms", note: "Agreements, HR forms and signed copies." },
        { title: "Meetings and training", note: "Presentations, proposals and handouts, in order.", href: "/bulk-printing", linkLabel: "Bulk printing" },
        { title: "Business stationery", note: "Letterheads, invoices and receipts." },
      ]} />
      <PrintingOrderDetails service={service.slug} />
    </ServiceLanding>
  );
}
