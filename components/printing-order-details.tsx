import Link from "next/link";

/** Practical ordering information shared by the printing and student service pages. */
export function PrintingOrderDetails({ student = false }: { student?: boolean }) {
  return (
    <section className="py-12 sm:py-16 bg-slate-50 border-b border-slate-200" aria-labelledby="print-options-title">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl space-y-6 text-slate-700 leading-relaxed">
          <h2 id="print-options-title" className="text-2xl sm:text-3xl font-bold text-slate-900">
            {student ? "Preparing your notes or assignment for printing" : "Paper sizes, finishing and document printing options"}
          </h2>
          <p>
            {student
              ? "Send your assignment, lecture notes or handouts as a PDF so page breaks and formatting stay consistent. Tell us the pages to print, the number of complete sets, and whether any covers or diagrams need colour."
              : "Choose black-and-white printing for everyday documents, or colour printing for diagrams, reports and presentations. Send your file on WhatsApp with the pages and number of copies you need."}
          </p>
          <div>
            <h3 className="font-bold text-slate-900">A4, A3, Legal and paper GSM</h3>
            <p>
              A4 and Legal document printing are available, with A3 options on the published rate list.
              Document paper includes 75 and 80 GSM options; the colour rate list also covers 70 GSM,
              130 GSM photo paper and 200+ GSM photo paper. These suit different jobs—confirm the
              size, paper and finish for your file when ordering.
            </p>
            <Link href="/rates" className="text-link">See paper options and printing rates →</Link>
          </div>
          <div>
            <h3 className="font-bold text-slate-900">Single-sided, double-sided and finishing</h3>
            <p>
              Choose single-sided or double-sided printing. For a multi-page document, specify
              whether you need separate collated sets, stapling, tape binding or spiral binding.
              Lamination and document scanning are also available; the rate list shows the published options.
            </p>
            <Link href="/rates#lamination-and-binding" className="text-link">Lamination and binding options →</Link>
          </div>
          <div>
            <h3 className="font-bold text-slate-900">Collection and local delivery in Karachi</h3>
            <p>
              Collect from Plot No. 7, Street No. 1, Sector B, Akhtar Colony. The shop is open
              24 hours. For local delivery, share your location so we can confirm availability,
              charges and timing. For urgent or bulk work, agree the ready time before travelling.
            </p>
            <Link href="/contact" className="text-link">Shop location and directions →</Link>
          </div>
          <div>
            <h3 className="font-bold text-slate-900">Include these details with your file</h3>
            <ol className="list-decimal pl-5 space-y-1">
              <li>Pages to print and number of copies or complete sets.</li>
              <li>Black-and-white or colour, paper size/GSM, and single- or double-sided printing.</li>
              <li>Stapling, binding or lamination, if needed.</li>
              <li>Your deadline and whether you want collection or local delivery.</li>
            </ol>
            <p className="mt-3">We confirm the quotation and ready time on WhatsApp before printing.</p>
          </div>
          <nav aria-label="Related printing services" className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href={student ? "/printing" : "/notes-printing"} className="text-link">
              {student ? "All document printing" : "College and university assignment printing"}
            </Link>
            <Link href="/color-printing" className="text-link">Colour printing</Link>
            <Link href="/bulk-printing" className="text-link">Bulk printing</Link>
            <Link href="/photocopying" className="text-link">Photocopying</Link>
          </nav>
        </div>
      </div>
    </section>
  );
}
