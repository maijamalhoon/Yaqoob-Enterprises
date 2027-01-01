import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/press/page-head";
import { StitchHeader } from "@/components/stitch-header";
import { StitchFooter } from "@/components/stitch-footer";
import { getContactSiteData } from "@/lib/data";

export const metadata: Metadata = {
  title: "NADRA e-Sahulat availability",
  description: "NADRA e-Sahulat is currently unavailable at Yaqoob Enterprises in Akhtar Colony. Browse the shop’s available services.",
  alternates: { canonical: "/nadra-esahulat" },
  robots: { index: false, follow: true },
};

export default async function NadraStatusPage() {
  const { settings, hours } = await getContactSiteData();
  return (
    <div className="press">
      <StitchHeader settings={settings} hours={hours} />
      <main id="main-content">
        <PageHead title="NADRA e-Sahulat" ink="desk">
          <p>This service is currently unavailable at our shop. We can still make your copies and prints before you go to NADRA.</p>
          <div className="page-head__actions">
            <Link href="/photocopying" className="btn btn--line">Photocopy</Link>
            <Link href="/services" className="btn btn--key">All services</Link>
          </div>
        </PageHead>
      </main>
      <StitchFooter settings={settings} />
    </div>
  );
}
