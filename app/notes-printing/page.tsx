import { JobList } from "@/components/press/job-list";
import { PrintingOrderDetails } from "@/components/printing-order-details";
import { ServiceLanding } from "@/components/printing-service-hero";
import { DELIVERY_ANSWER } from "@/lib/delivery";
import { landingMetadata } from "@/lib/service-seo";

const service = {
  slug: "notes-printing",
  title: "Notes & Exam Paper Printing in Karachi",
  description: "We compose, type and print notes, exam papers and assignments for schools, colleges, universities and students.",
  searchDescription: "Composing, typing and printing of notes, exam papers and assignments for schools, colleges and universities in Karachi. Send your draft on WhatsApp.",
} as const;

export const metadata = landingMetadata(service);

export default function NotesPrintingPage() {
  return (
    <ServiceLanding
      service={service}
      heading="Notes, exam papers & assignments"
      message="I need notes, exam papers or assignments. Can you tell me the price?"
      rateLabel="A4 Print"
      ink="yellow"
      faqs={[
        { q: "Can you type our exam paper?", a: "Yes. Send a clear handwritten or typed draft on WhatsApp. We compose it, you check it, and then we print it." },
        { q: "Do you keep a copy of our exam paper?", a: "No. We delete your files after printing." },
        { q: "How do I order for a whole class?", a: "Tell us the number of students and the date you need it. We’ll confirm the price before printing." },
        { q: "Can you print on both sides?", a: "Yes. Tell us if some pages should be single-sided or in colour." },
        { q: "Can you deliver to our school?", a: DELIVERY_ANSWER },
      ]}
    >
      <JobList title="What we make" items={[
        { title: "Notes", note: "Send clear handwritten pages or a file. We type, arrange and print them." },
        { title: "Exam papers", note: "Composed and printed in Urdu or English, for class tests and exams." },
        { title: "Assignments", note: "Typing, page layout, printing and binding." },
        { title: "Class sets", note: "The same notes or paper for every student.", href: "/bulk-printing", linkLabel: "Bulk printing" },
        { title: "Past papers", note: "One paper or a full set." },
        { title: "Projects and theses", note: "Printed in your own layout, with tape or spiral binding.", href: "/lamination-binding", linkLabel: "Binding prices" },
      ]} />
      <PrintingOrderDetails service={service.slug} />
    </ServiceLanding>
  );
}
