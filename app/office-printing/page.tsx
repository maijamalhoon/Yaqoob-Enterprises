import { ServiceLanding } from "@/components/printing-service-hero";
import { DELIVERY_ANSWER } from "@/lib/delivery";
import { landingMetadata } from "@/lib/service-seo";

const service = {
  slug: "office-printing",
  title: "Office Printing in Akhtar Colony",
  description: "Reports, contracts, letterheads and forms, sorted into sets and bound.",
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
        { q: "Can we order every week or month?", a: "Yes. Tell us how much you print and which days suit you. We’ll agree on a rate." },
        { q: "Which paper do you have for legal documents?", a: "A4 and Legal, in 75 and 80 GSM." },
        { q: "Can you deliver to our office?", a: DELIVERY_ANSWER },
      ]}
    />
  );
}
