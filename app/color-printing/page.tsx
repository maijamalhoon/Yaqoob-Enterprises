import { ServiceLanding } from "@/components/printing-service-hero";
import { ratePrice } from "@/lib/rate-list";
import { landingMetadata } from "@/lib/service-seo";

const service = {
  slug: "color-printing",
  title: "Colour Printing in Akhtar Colony",
  description: "A4 and A3, on plain, glossy or photo paper.",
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
        { q: "Why do colour prices vary?", a: "A full picture uses more ink than coloured text. Paper and size change the price too." },
        { q: "Can I print only some pages in colour?", a: "Yes. Send the page numbers. We print the rest in black and white." },
        { q: "Do you make colour photocopies?", a: "Yes, in A4 and A3. Bring the original." },
      ]}
    />
  );
}
