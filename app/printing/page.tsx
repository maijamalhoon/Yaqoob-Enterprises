import { JobList } from "@/components/press/job-list";
import { ServiceLanding } from "@/components/printing-service-hero";
import { DELIVERY_ANSWER, SMALL_JOB_TIME } from "@/lib/delivery";
import { ratePrice } from "@/lib/rate-list";
import { landingMetadata } from "@/lib/service-seo";

const service = {
  slug: "printing",
  title: "Document Printing in Akhtar Colony",
  description: "Black and white or colour, from your file or from paper.",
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
        { q: "How long does it take?", a: `Small jobs usually take ${SMALL_JOB_TIME}. For a big order, ask us on WhatsApp.` },
        { q: "Which file should I send?", a: "PDF is best. Word files and pictures work too." },
        { q: "Which paper sizes do you have?", a: "A4, A3 and Legal, on one side or both." },
        { q: "Do you deliver?", a: DELIVERY_ANSWER },
      ]}
    >
      <JobList title="More printing" items={[
        { title: "Colour printing", href: "/color-printing" },
        { title: "Notes and exam papers", href: "/notes-printing" },
        { title: "Office printing", href: "/office-printing" },
        { title: "Bulk printing", href: "/bulk-printing" },
        { title: "Document scanning", href: "/document-scanning" },
        { title: "Lamination and binding", href: "/lamination-binding" },
      ]} />
    </ServiceLanding>
  );
}
