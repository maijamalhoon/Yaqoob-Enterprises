import { JobList } from "@/components/press/job-list";
import { PrintingOrderDetails } from "@/components/printing-order-details";
import { ServiceLanding } from "@/components/printing-service-hero";
import { DELIVERY_ANSWER } from "@/lib/delivery";
import { ratePrice } from "@/lib/rate-list";
import { landingMetadata } from "@/lib/service-seo";

const soft = ratePrice("A4 Soft Lamination");
const hard = ratePrice("A4 Hard Lamination");
const tape = ratePrice("Tape Binding");
const spiral = ratePrice("Spiral Binding");

const service = {
  slug: "lamination-binding",
  title: "Lamination & Binding in Akhtar Colony",
  description: "Laminate a certificate, or bind your notes, reports and assignments. Bring your pages to the shop or send us a file to print first.",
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
        { q: "Can you print and bind my assignment?", a: "Yes. Send the file on WhatsApp and tell us if you want tape or spiral binding." },
        { q: "Should I laminate my original degree?", a: "Not if you need HEC attestation. HEC tells students not to laminate their documents, because its stamp has to go on the paper. Laminate a photocopy instead." },
        { q: "Can I get it delivered?", a: DELIVERY_ANSWER },
      ]}
    >
      <JobList title="Choose a finish" items={[
        { title: "Soft lamination", note: `${soft} for A4. Thin and easy to bend.` },
        { title: "Hard lamination", note: `${hard} for A4. Thick and stiff.` },
        { title: "Tape binding", note: `${tape}. For reports and assignments.` },
        { title: "Spiral binding", note: `${spiral}. Opens flat, so it’s good for notes.` },
        { title: "Staples", note: "For handouts and short sets." },
        { title: "Print and bind", note: "Send a file and collect it ready.", href: "/printing", linkLabel: "Document printing" },
      ]} />
      <PrintingOrderDetails service={service.slug} />
    </ServiceLanding>
  );
}
