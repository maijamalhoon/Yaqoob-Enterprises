import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { featuredRates } from "@/lib/rate-list";
import { servicePath } from "@/lib/service-paths";
import type { ServiceCategory } from "@/lib/types";
import { SheetFigure, type FigureId } from "./press/sheet-figures";

const featured: { id: FigureId; title: string; rate: string; unit: string }[] = [
  { id: "printing", title: "Printing", rate: "A4 Print", unit: "A4 page" },
  { id: "photocopying", title: "Photocopy", rate: "A4 Photocopy", unit: "A4 copy" },
  { id: "color-printing", title: "Colour printing", rate: "A4 · 70 GSM · Text", unit: "A4 page" },
  { id: "photo-printing", title: "Passport photos", rate: "Passport Size Photos (Set of 8)", unit: "8 photos" },
];

const related = [
  { id: "document-scanning", title: "Scanning" },
  { id: "lamination-binding", title: "Lamination and binding" },
  { id: "notes-printing", title: "Notes and exam papers" },
  { id: "bulk-printing", title: "Bulk printing" },
];

export function StitchServices() {
  return (
    <section id="services" className="popular-services" aria-labelledby="home-services-title">
      <div className="wrap">
        <h2 id="home-services-title">What do you need?</h2>
        <ul className="service-prints">
          {featured.map(({ id, title, rate, unit }) => {
            const item = featuredRates.find((entry) => entry.label === rate);
            return (
              <li key={id} id={`service-card-${id}`}>
                <Link prefetch={false} href={`/${id}`}>
                  <div className="service-prints__picture" data-figure={id}>
                    <SheetFigure id={id} sizes="(max-width: 359px) 94vw, (max-width: 850px) 46vw, (max-width: 1440px) 23vw, 300px" />
                  </div>
                  <div className="service-prints__caption">
                    <h3>{title}</h3>
                    {item && <p><strong>Rs. {item.price}</strong> / {unit}</p>}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
        <ul className="link-rows">
          {related.map(({ id, title }) => (
            <li key={id} id={`service-card-${id}`}>
              <Link href={`/${id}`}>{title}<ChevronRight size={18} aria-hidden="true" /></Link>
            </li>
          ))}
        </ul>
        <Link href="/services" className="link">All services <ArrowRight size={17} aria-hidden="true" /></Link>
      </div>
    </section>
  );
}

export function CounterServices({ categories }: { categories: ServiceCategory[] }) {
  const others = categories.filter(({ slug }) => slug !== "printing-photos");
  return (
    <section className="band band--desk counter">
      <div className="wrap">
        <div className="counter__feature">
          <div>
            <h2>Schools and offices</h2>
            <p>Notes, exam papers and large orders. We type, print and bind.</p>
          </div>
          <Link href="/bulk-printing" className="btn btn--key btn--big">Get a bulk price</Link>
        </div>
        {others.length > 0 && <div className="counter__others">
          <h2>We also do</h2>
          <nav aria-label="Other services">
            <ul className="link-rows">
              {others.map(({ id, slug, title, services = [] }) => (
                // A category with one service goes straight to it.
                <li key={id}><Link prefetch={false} href={services.length === 1 ? servicePath(slug, services[0].slug) : `/services/${slug}`}>{title}<ChevronRight size={18} aria-hidden="true" /></Link></li>
              ))}
            </ul>
          </nav>
        </div>}
      </div>
    </section>
  );
}
