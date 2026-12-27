import Link from "next/link";
import { JobList } from "@/components/press/job-list";
import { ServiceLanding } from "@/components/printing-service-hero";
import { landingMetadata } from "@/lib/service-seo";

const service = {
  slug: "nadra-esahulat",
  title: "NADRA e-Sahulat in Akhtar Colony",
  description: "Get biometric verification in Akhtar Colony, Karachi. Bring your original CNIC or Smart Card and registered phone. Check availability before visiting.",
} as const;

export const metadata = landingMetadata(service);

export default function NadraEsahulatPage() {
  return (
    <ServiceLanding
      service={service}
      heading="NADRA e-Sahulat biometrics"
      message="Is biometric verification available today? Please confirm what I should bring."
      actionLabel="Check availability"
      ink="key"
      faqs={[
        { q: "Can I get a new CNIC here?", a: "No. For CNICs, NICOPs or family registration certificates, visit a NADRA registration centre." },
        { q: "Can someone else go on my behalf?", a: "The person whose fingerprints are required must visit in person with their original ID." },
        { q: "Why should I check before visiting?", a: "Verification depends on the relevant department’s system. Call or message us to check availability and fees for your case." },
      ]}
    >
      <JobList title="Documents for your case" items={[
        { title: "Vehicle / ETO transfer", note: "Bring the vehicle registration number and excise transaction tracking ID." },
        { title: "FBR Sales Tax", note: "The principal individual or director should bring their NTN and FBR Iris reference." },
        { title: "Pakistan Single Window (PSW)", note: "The subscriber should bring their PSW reference or challan number." },
      ]}>
        <p className="fine-print">
          We also handle general identity checks. The relevant government department decides your application.
        </p>
        <p className="jobs__links">
          <Link className="link" href="/services/biometric/general-biometric-esahulat">Biometric verification guide</Link>
        </p>
      </JobList>
    </ServiceLanding>
  );
}
