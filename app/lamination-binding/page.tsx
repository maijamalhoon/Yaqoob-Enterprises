import { JobList } from "@/components/press/job-list";
import { ServiceLanding } from "@/components/printing-service-hero";
import { DELIVERY_ANSWER } from "@/lib/delivery";
import { ratePrice } from "@/lib/rate-list";
import { landingMetadata } from "@/lib/service-seo";

const soft = ratePrice("A4 Soft Lamination");
const tape = ratePrice("Tape Binding");
const spiral = ratePrice("Spiral Binding");

const service = {
  slug: "lamination-binding",
  title: "Lamination & Binding in Akhtar Colony",
  description: "Bring your pages, or send a file and we print it first.",
  searchDescription: `A4 lamination from ${soft}, tape binding ${tape} and spiral binding ${spiral} in Akhtar Colony, Karachi. Bring your pages or send a file to print and bind.`,
} as const;

export const metadata = landingMetadata(service);

export default function LaminationBindingPage() {
  return (
    <ServiceLanding
      service={service}
      heading="Lamination & binding"
      message="I need lamination or binding. Can you confirm the price and time?"
      actionLabel="Ask on WhatsApp"
      rateLabel="A4 Soft Lamination"
      ink="cyan"
      faqs={[
        { q: "Should I laminate my original degree?", a: "Not if you need HEC attestation. HEC tells students not to laminate their documents, because its stamp has to go on the paper. Laminate a photocopy instead." },
        { q: "Can you print and bind my assignment?", a: "Yes. Send the file and tell us tape or spiral." },
        { q: "Do you deliver?", a: DELIVERY_ANSWER },
      ]}
    >
      <JobList title="Which one do I need?" items={[
        { title: "Soft lamination", note: "Thin and easy to bend." },
        { title: "Hard lamination", note: "Thick and stiff." },
        { title: "Tape binding", note: "For reports and assignments." },
        { title: "Spiral binding", note: "Opens flat. Good for notes." },
      ]} />
    </ServiceLanding>
  );
}
