import { ServiceLanding } from "@/components/printing-service-hero";
import { DELIVERY_ANSWER } from "@/lib/delivery";
import { landingMetadata } from "@/lib/service-seo";

const service = {
  slug: "notes-printing",
  title: "Notes & Exam Paper Printing in Karachi",
  description: "We type, print and bind, for teachers, students and whole classes.",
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
        { q: "Can you type our exam paper?", a: "Yes, in Urdu or English. Send a clear handwritten or typed draft. You check it, then we print it." },
        { q: "Do you keep a copy of our exam paper?", a: "No. We delete your files after printing." },
        { q: "How do I order for a whole class?", a: "Tell us the number of students and the date. We confirm the price before printing." },
        { q: "Can you deliver to our school?", a: DELIVERY_ANSWER },
      ]}
    />
  );
}
