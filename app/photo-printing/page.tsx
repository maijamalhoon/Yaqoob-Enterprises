import Link from "next/link";
import { JobList } from "@/components/press/job-list";
import { ServiceLanding } from "@/components/printing-service-hero";
import { SMALL_JOB_TIME } from "@/lib/delivery";
import { ratePrice } from "@/lib/rate-list";
import { landingMetadata } from "@/lib/service-seo";

const service = {
  slug: "photo-printing",
  title: "Passport Size Photos in Akhtar Colony",
  description: `Get eight passport-size photos in Akhtar Colony, Karachi. We take your photo at the shop, or you can send us a clear one on WhatsApp. Usually ready in ${SMALL_JOB_TIME}.`,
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
        { q: "How much are passport size photos?", a: `${ratePrice("Passport Size Photos (Set of 8)")} for a set of eight.` },
        { q: "Do you take the photo at the shop?", a: "Yes. Come in and we’ll take it, or bring a photo you already have." },
        { q: "How long do passport photos take?", a: `Usually ${SMALL_JOB_TIME} for a set of eight.` },
        { q: "Can I send a photo from my phone?", a: "Yes. Send a clear, well-lit, front-facing portrait on WhatsApp. Use the original file for the best print quality." },
        { q: "Which background should I choose?", a: "Check your application instructions for the exact size and background colour. We can prepare white or blue." },
        { q: "Can I get a digital copy?", a: "Yes. Tell us if your application specifies a file size or image dimensions." },
      ]}
    >
      <JobList title="Photo options" items={[
        { title: "Passport-size sets", note: "Eight photos for forms and applications." },
        { title: "Background editing", note: "White or blue to match your instructions." },
        { title: "4R prints", note: "Glossy photo paper for albums and frames." },
      ]}>
        <p className="jobs__links">
          <Link className="link" href="/rates#photos">Photo rates</Link>
          <Link className="link" href="/contact">Pickup and delivery</Link>
        </p>
      </JobList>
    </ServiceLanding>
  );
}
