import { ServiceLanding } from "@/components/printing-service-hero";
import { ratePrice } from "@/lib/rate-list";
import { landingMetadata } from "@/lib/service-seo";

const service = {
  slug: "photocopying",
  title: "Photocopy & Photostat in Akhtar Colony",
  description: "CNIC, certificates, forms, notes and books. Black and white or colour, one side or both.",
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
        { q: "Is the shop near the NADRA Mega Center in DHA?", a: "Yes, about 400 metres away on the map. Get your copies before you go. NADRA services are not available at our shop." },
        { q: "Can I copy a page from a book?", a: "Yes. Bring the book and mark the pages." },
        { q: "Can I get a PDF as well?", a: "Yes. Ask for scanning at the counter. We can join many pages in one PDF." },
      ]}
    />
  );
}
