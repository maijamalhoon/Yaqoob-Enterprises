import Image from "next/image";
import { Fingerprint } from "lucide-react";

const samples = {
  printing: "document-print",
  photocopying: "photocopies",
  "color-printing": "colour-proof",
  "notes-printing": "document-print",
  "bulk-printing": "document-print",
  "photo-printing": "passport-prints",
  "office-printing": "document-print",
} as const;

export type FigureId = keyof typeof samples | "nadra-esahulat";

export function SheetFigure({ id, sizes }: { id: FigureId; sizes: string }) {
  if (id === "nadra-esahulat") {
    return (
      <div className="biometric-mark" aria-hidden="true">
        <span><Fingerprint strokeWidth={1} /></span>
      </div>
    );
  }

  return <Image src={`/images/${samples[id]}.webp`} alt="" width={768} height={512} sizes={sizes} />;
}
