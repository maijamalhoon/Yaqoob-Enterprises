import Image from "next/image";
import { Fingerprint } from "lucide-react";

import documentPrint from "@/public/images/document-print.webp";
import copies from "@/public/images/photocopies.webp";
import colourProof from "@/public/images/colour-proof.webp";
import passportPrints from "@/public/images/passport-prints.webp";

const samples = {
  printing: documentPrint,
  photocopying: copies,
  "color-printing": colourProof,
  "notes-printing": documentPrint,
  "bulk-printing": documentPrint,
  "photo-printing": passportPrints,
  "office-printing": documentPrint,
  "lamination-binding": documentPrint,
  "document-scanning": copies,
} as const;

export type FigureId = keyof typeof samples | "nadra-esahulat";

/** Set lead when the picture is the first thing on the page, so it loads at once. */
export function SheetFigure({ id, sizes, lead = false }: { id: FigureId; sizes: string; lead?: boolean }) {
  if (id === "nadra-esahulat") {
    return (
      <div className="biometric-mark" aria-hidden="true">
        <span><Fingerprint strokeWidth={1} /></span>
      </div>
    );
  }

  return <Image src={samples[id]} alt="" sizes={sizes} preload={lead} fetchPriority={lead ? "high" : undefined} />;
}
