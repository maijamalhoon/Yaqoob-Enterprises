import Link from "next/link";
import type { FigureId } from "./press/sheet-figures";

export function PrintingOrderDetails({ service }: { service: FigureId }) {
  const photocopy = service === "photocopying";
  return (
    <section className="band band--desk how" aria-labelledby="print-options-title">
      <div className="wrap how__grid">
        <div>
          <h2 id="print-options-title">{photocopy ? "At the counter" : "How to order"}</h2>
          <ol>
            <li>{photocopy ? "Bring the original document." : "Send your file on WhatsApp."}</li>
            <li>Choose paper size, colour and number of copies.</li>
            <li>{photocopy ? "Check the price before we copy." : "Confirm the price and arrange pickup or delivery."}</li>
          </ol>
        </div>
        <div className="how__side">
          <details>
            <summary>Paper sizes and finishing options</summary>
            <p>
              Choose A4, A3 or Legal paper and one or both sides. Ask about
              stapling, tape or spiral binding, and lamination.
            </p>
          </details>
          <nav aria-label="Related printing services">
            <Link href="/rates">Full rate list</Link>
            {service !== "printing" && <Link href="/printing">Document printing</Link>}
            {service !== "bulk-printing" && <Link href="/bulk-printing">Bulk orders</Link>}
            <Link href="/contact">Pickup and delivery</Link>
          </nav>
        </div>
      </div>
    </section>
  );
}
