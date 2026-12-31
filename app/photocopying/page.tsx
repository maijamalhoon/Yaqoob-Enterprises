import { JobList } from "@/components/press/job-list";
import { PrintingOrderDetails } from "@/components/printing-order-details";
import { ServiceLanding } from "@/components/printing-service-hero";
import { ratePrice } from "@/lib/rate-list";
import { landingMetadata } from "@/lib/service-seo";

const service = {
  slug: "photocopying",
  title: "Photocopy & Photostat in Akhtar Colony",
  description: "Bring your CNIC, forms or notes to our shop in Akhtar Colony, Karachi. We make photostat copies in black and white or colour, on one side or both.",
  searchDescription: `Photostat shop in Akhtar Colony, Karachi. A4 photocopy for ${ratePrice("A4 Photocopy")} and eight CNIC copies for ${ratePrice("CNIC Photocopy (8 copies)")}. Black and white or colour, one side or both.`,
} as const;

export const metadata = landingMetadata(service);

export default function PhotocopyingPage() {
  return (
    <ServiceLanding
      service={service}
      heading="Photocopy & photostat"
      message="I need photocopies. Can you confirm the rate for my documents?"
      actionLabel="Ask about copies"
      rateLabel="A4 Photocopy"
      ink="yellow"
      faqs={[
        { q: "How many CNIC copies can I order?", a: "Our rate list includes sets of four and eight. Bring your original card to the counter." },
        { q: "What happens if I send my CNIC on WhatsApp?", a: "We print it and then delete the file." },
        { q: "Can I copy a page from a book?", a: "Yes. Mark the pages you need and bring the book with you." },
        { q: "Is the shop near the NADRA Mega Center in DHA?", a: "Yes, about 400 metres away on the map. Get your copies and prints before you go. NADRA services are not available at our shop." },
        { q: "Can I get a PDF as well?", a: "Yes. Ask for scanning at the counter. We can join many pages in one PDF." },
      ]}
    >
      <JobList title="What we copy" items={[
        { title: "IDs and certificates", note: "CNICs, degrees and application documents." },
        { title: "Notes and handouts", note: "Individual pages or sets for the class." },
        { title: "Office paperwork", note: "Forms, agreements and reports." },
      ]} />
      <PrintingOrderDetails service={service.slug} />
    </ServiceLanding>
  );
}
