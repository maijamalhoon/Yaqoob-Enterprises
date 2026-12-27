import { JobList } from "@/components/press/job-list";
import { PrintingOrderDetails } from "@/components/printing-order-details";
import { ServiceLanding } from "@/components/printing-service-hero";
import { landingMetadata } from "@/lib/service-seo";

const service = {
  slug: "office-printing",
  title: "Office Printing in Akhtar Colony",
  description: "Print contracts, reports and meeting handouts in Akhtar Colony, Karachi. Ask for sorted sets, colour covers or binding for your team.",
} as const;

export const metadata = landingMetadata(service);

export default function OfficePrintingPage() {
  return (
    <ServiceLanding
      service={service}
      heading="Office printing"
      message="I need printed sets for my office. Can we confirm paper size, finishing and timing?"
      rateLabel="Letterhead Print"
      ink="key"
      faqs={[
        { q: "Can I order on a regular schedule?", a: "Send your expected volume and preferred pickup days so we can agree on a schedule and rate." },
        { q: "Which paper should I choose for legal documents?", a: "Check the required page size on your document. We stock A4 and Legal paper in 75 and 80 GSM." },
        { q: "How soon can I collect a large order?", a: "Tell us your deadline, number of sets and finishing requirements. We’ll confirm a pickup time before printing." },
      ]}
    >
      <JobList title="Office documents" items={[
        { title: "Contracts and forms", note: "Agreements, HR forms and signed copies." },
        { title: "Meeting packs", note: "Agendas, proposals and presentations in order." },
        { title: "Business stationery", note: "Letterheads, invoices and receipts." },
      ]} />
      <PrintingOrderDetails service={service.slug} />
    </ServiceLanding>
  );
}
