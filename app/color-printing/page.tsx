import { JobList } from "@/components/press/job-list";
import { PrintingOrderDetails } from "@/components/printing-order-details";
import { ServiceLanding } from "@/components/printing-service-hero";
import { ratePrice } from "@/lib/rate-list";
import { landingMetadata } from "@/lib/service-seo";

const service = {
  slug: "color-printing",
  title: "Colour Printing in Akhtar Colony",
  description: "Get A4 and A3 colour prints in Akhtar Colony, Karachi. Choose paper for certificates, diagrams and presentations, or bring an original for colour copies.",
  searchDescription: `Colour printing and colour photocopy in Akhtar Colony, Karachi. A4 colour text for ${ratePrice("A4 · 70 GSM · Text")}, plus A3, glossy and photo paper. Send your file on WhatsApp.`,
} as const;

export const metadata = landingMetadata(service);

export default function ColorPrintingPage() {
  return (
    <ServiceLanding
      service={service}
      heading="Colour printing"
      message="I need colour prints. Can you check my file and recommend a paper and price?"
      rateLabel="A4 · 70 GSM · Text"
      ink="magenta"
      faqs={[
        { q: "Why do colour prices vary?", a: "A page of coloured text uses less ink than a full-page image. Paper weight, finish and size also affect the price." },
        { q: "Do you make colour photocopies?", a: "Yes. Bring the original and we’ll copy it in colour, in A4 or A3." },
        { q: "Can I print only some pages in colour?", a: "Yes. List the colour page numbers and we’ll print the rest in black and white." },
        { q: "Which file formats do you accept?", a: "We recommend PDF for documents. You can also send JPG, PNG and Word files." },
      ]}
    >
      <JobList title="Paper options" items={[
        { title: "Everyday prints", note: "A4 sheets for text, charts and presentations." },
        { title: "Larger diagrams", note: "A3 prints for wide tables and illustrations." },
        { title: "Photo paper", note: "Glossy or matte finishes for images and covers." },
      ]} />
      <PrintingOrderDetails service={service.slug} />
    </ServiceLanding>
  );
}
