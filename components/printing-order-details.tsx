import Link from "next/link";
import { TYPING_PAGE } from "@/lib/service-seo";
import type { FigureId } from "./press/sheet-figures";

const counterSteps: Partial<Record<FigureId, string[]>> = {
  photocopying: ["Bring the original document.", "Choose paper size, colour and number of copies.", "Check the price before we copy."],
  "lamination-binding": ["Bring your pages, or send a file to print.", "Choose lamination or binding.", "Check the price before we start."],
  "document-scanning": ["Bring the original pages.", "Tell us if you need a PDF or JPG.", "Get your file on WhatsApp or email."],
};

const orderSteps = [
  "Send your file on WhatsApp.",
  "Choose paper size, colour and number of copies.",
  "Confirm the price and arrange pickup or delivery.",
];

export function PrintingOrderDetails({ service }: { service: FigureId }) {
  const steps = counterSteps[service];
  return (
    <section className="band band--desk how" aria-labelledby="print-options-title">
      <div className="wrap how__grid">
        <div>
          <h2 id="print-options-title">{steps ? "At the counter" : "How to order"}</h2>
          <ol>
            {(steps ?? orderSteps).map((step) => <li key={step}>{step}</li>)}
          </ol>
        </div>
        <div className="how__side">
          {service !== "document-scanning" && (
            <details>
              <summary>Paper sizes and finishing options</summary>
              <p>
                Choose A4, A3 or Legal paper and one or both sides. Ask about
                stapling, tape or spiral binding, and lamination.
              </p>
            </details>
          )}
          <nav aria-label="Related printing services">
            <Link href="/rates">Full rate list</Link>
            {service !== "printing" && <Link href="/printing">Document printing</Link>}
            {service !== "bulk-printing" && <Link href="/bulk-printing">Bulk orders</Link>}
            {service !== "lamination-binding" && <Link href="/lamination-binding">Lamination and binding</Link>}
            {service !== "document-scanning" && <Link href="/document-scanning">Document scanning</Link>}
            <Link href={TYPING_PAGE}>Composing and typing</Link>
            <Link href="/contact#delivery">Delivery areas</Link>
          </nav>
        </div>
      </div>
    </section>
  );
}
