import Link from "next/link";
import styles from "./printing-landing.module.css";

export function PrintingOrderDetails({
  student = false,
  currentPath,
}: {
  student?: boolean;
  currentPath?: string;
}) {
  return (
    <section className={styles.options} aria-labelledby="print-options-title">
      <div className={styles.optionsInner}>
        <h2 id="print-options-title">How to order</h2>
        <ol className={styles.steps}>
          <li>Send your {student ? "PDF" : "file"} on WhatsApp</li>
          <li>Choose paper, colour &amp; copies</li>
          <li>Confirm price &amp; pickup or delivery</li>
        </ol>
        <details className={styles.more}>
          <summary>Paper sizes &amp; finishing options</summary>
          <p>
            A4, A3 and Legal options. Single- or double-sided printing,
            stapling, tape/spiral binding and lamination. See rates for GSM and
            paper finishes; confirm availability for your job.
          </p>
        </details>
        <nav aria-label="Related printing services" className={styles.links}>
          <Link href="/rates">Rates &amp; paper options</Link>
          <Link href={student ? "/printing" : "/notes-printing"}>
            {student ? "All printing" : "Notes & assignments"}
          </Link>
          {currentPath !== "/color-printing" && (
            <Link href="/color-printing">Colour printing</Link>
          )}
          {currentPath !== "/bulk-printing" && (
            <Link href="/bulk-printing">Bulk orders</Link>
          )}
          <Link href="/contact">Shop &amp; delivery</Link>
        </nav>
      </div>
    </section>
  );
}
