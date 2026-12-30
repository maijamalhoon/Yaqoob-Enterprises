import { JobList } from "@/components/press/job-list";
import { PrintingOrderDetails } from "@/components/printing-order-details";
import { ServiceLanding } from "@/components/printing-service-hero";
import { ratePrice } from "@/lib/rate-list";
import { landingMetadata } from "@/lib/service-seo";

const service = {
  slug: "document-scanning",
  title: "Document Scanning in Akhtar Colony",
  description: "Bring your papers and get a clear PDF or JPG on WhatsApp or email. We can join many pages in one file.",
  searchDescription: `Document scanning for ${ratePrice("Scanning (Per Page)")} per page in Akhtar Colony, Karachi. Get a clear PDF or JPG on WhatsApp or email, with many pages in one file.`,
} as const;

export const metadata = landingMetadata(service);

export default function DocumentScanningPage() {
  return (
    <ServiceLanding
      service={service}
      heading="Document scanning"
      message="I need documents scanned. Can you confirm the price and time?"
      actionLabel="Ask on WhatsApp"
      rateLabel="Scanning (Per Page)"
      ink="yellow"
      faqs={[
        { q: "How will I get my scan?", a: "As a PDF or JPG, on WhatsApp or by email." },
        { q: "The website says my file is too big. Can you help?", a: "Yes. Tell us the size it allows and we’ll make the file smaller." },
        { q: "Can you fill the online form too?", a: "Yes. We help with job, admission and other online forms. Bring the papers the form asks for." },
      ]}
    >
      <JobList title="What we scan" items={[
        { title: "ID cards and certificates", note: "For job, admission and other online forms.", href: "/services/typing-online/online-forms-applications", linkLabel: "Online forms" },
        { title: "Long documents", note: "All pages in order, in one PDF." },
        { title: "Office papers", note: "Contracts, bills and records.", href: "/office-printing", linkLabel: "Office printing" },
      ]} />
      <PrintingOrderDetails service={service.slug} />
    </ServiceLanding>
  );
}
