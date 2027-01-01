import { ServiceLanding } from "@/components/printing-service-hero";
import { SMALL_JOB_TIME } from "@/lib/delivery";
import { ratePrice } from "@/lib/rate-list";
import { landingMetadata } from "@/lib/service-seo";

const service = {
  slug: "photo-printing",
  title: "Passport Size Photos in Akhtar Colony",
  description: `We take your photo at the shop, or you can send us a clear one on WhatsApp. Usually ready in ${SMALL_JOB_TIME}.`,
  searchDescription: `Eight passport size photos for ${ratePrice("Passport Size Photos (Set of 8)")} in Akhtar Colony, Karachi. Taken at the shop or from your own photo, usually ready in ${SMALL_JOB_TIME}.`,
} as const;

export const metadata = landingMetadata(service);

export default function PhotoPrintingPage() {
  return (
    <ServiceLanding
      service={service}
      heading="Passport size photos"
      message="I need photo prints. Can you confirm the size, background and collection time?"
      actionLabel="Ask about photos"
      rateLabel="Passport Size Photos (Set of 8)"
      ink="cyan"
      faqs={[
        { q: "Do you take the photo at the shop?", a: "Yes. Come in and we’ll take it, or send a photo you already have." },
        { q: "Can I use a photo from my phone?", a: "Yes. Send a clear, front-facing photo in good light. Send the original file, not a screenshot." },
        { q: "Which background can I get?", a: "White or blue. Check your form for the colour and size it needs." },
        { q: "Can I get a digital copy?", a: "Yes. Tell us the file size your form allows." },
      ]}
    />
  );
}
