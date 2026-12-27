import { JobList } from "@/components/press/job-list";
import { PrintingOrderDetails } from "@/components/printing-order-details";
import { ServiceLanding } from "@/components/printing-service-hero";
import { landingMetadata } from "@/lib/service-seo";

const service = {
  slug: "notes-printing",
  title: "Notes & Assignment Printing in Karachi",
  description: "Send your lecture notes, assignments or past papers as a PDF. Collect in Akhtar Colony, Karachi, or ask about local delivery and class discounts.",
} as const;

export const metadata = landingMetadata(service);

export default function NotesPrintingPage() {
  return (
    <ServiceLanding
      service={service}
      heading="Notes & assignments"
      message="I’d like to print study materials. Can you quote for my PDF and number of sets?"
      actionLabel="Send PDF on WhatsApp"
      rateLabel="A4 Print"
      ink="yellow"
      faqs={[
        { q: "Can I save paper with double-sided notes?", a: "Yes. Tell us the page range, number of sets and which pages need colour." },
        { q: "Can you bind an assignment?", a: "Choose staples, tape or spiral binding. Send any cover or formatting instructions with your file." },
        { q: "How do I order for my class?", a: "Send one PDF, the number of students and your deadline. We’ll quote for the full class before printing." },
      ]}
    >
      <JobList title="Student printing" items={[
        { title: "Revision notes", note: "Worksheets, practice questions and past papers." },
        { title: "Lecture handouts", note: "Slides, course readings and class sets." },
        { title: "Projects and theses", note: "Your supplied layout with a choice of binding." },
      ]} />
      <PrintingOrderDetails service={service.slug} />
    </ServiceLanding>
  );
}
