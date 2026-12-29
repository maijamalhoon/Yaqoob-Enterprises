import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, BriefcaseBusiness, FileStack, Layers, ScanLine } from "lucide-react";
import { featuredRates } from "@/lib/rate-list";
import type { ServiceCategory } from "@/lib/types";
import { SheetFigure, type FigureId } from "./press/sheet-figures";
import { ServiceIcon } from "./service-icon";

const featured: { id: FigureId; title: string; rate: string; unit: string }[] = [
  { id: "printing", title: "Document printing", rate: "A4 Print", unit: "A4 B&W page" },
  { id: "photocopying", title: "Photocopying", rate: "A4 Photocopy", unit: "A4 copy" },
  { id: "color-printing", title: "Colour printing", rate: "A4 · 70 GSM · Text", unit: "A4 text page" },
  { id: "photo-printing", title: "Passport photos", rate: "Passport Size Photos (Set of 8)", unit: "set of 8" },
];

const related = [
  { id: "notes-printing", title: "Notes & assignments", icon: BookOpen },
  { id: "bulk-printing", title: "Bulk printing", icon: FileStack },
  { id: "office-printing", title: "Office printing", icon: BriefcaseBusiness },
  { id: "scanning", title: "Document scanning", icon: ScanLine, href: "/services/printing-photos/colour-black-white-printing" },
];

export function StitchServices() {
  return (
    <section id="services" className="popular-services" aria-labelledby="home-services-title">
      <div className="wrap">
        <div className="band__head">
          <h2 id="home-services-title">Popular services</h2>
          <Link href="/services" className="link">All services <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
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
                    <div>
                      <h3>{title}</h3>
                      {item && <p><strong>Rs. {item.price}</strong> / {unit}</p>}
                    </div>
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
        <ul className="service-links">
          {related.map(({ id, title, icon: Icon, href }) => (
            <li key={id} id={`service-card-${id}`}>
              <Link href={href ?? `/${id}`}><Icon size={19} aria-hidden="true" /> {title}<ArrowRight size={15} aria-hidden="true" /></Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function CounterServices({ categories }: { categories: ServiceCategory[] }) {
  const others = categories.filter(({ slug }) => slug !== "printing-photos");
  return (
    <section className="band counter">
      <div className="wrap counter__grid">
        <div className="counter__feature">
          <div className="counter__symbol" aria-hidden="true"><Layers size={50} strokeWidth={1.2} /></div>
          <h2>Lamination &amp; binding</h2>
          <p>Protect a document with lamination or bind your reports and assignments. Compare soft and hard lamination, tape binding and spiral binding.</p>
          <Link href="/rates#lamination-and-binding" className="btn btn--line">See finishing rates <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
        {others.length > 0 && <div>
          <h2>Other services</h2>
          <nav aria-label="Other services">
            {others.map(({ id, slug, title, icon_key }) => (
              <Link key={id} prefetch={false} href={`/services/${slug}`}><ServiceIcon iconKey={icon_key} size={19} /><span>{title}</span><ArrowUpRight size={16} aria-hidden="true" /></Link>
            ))}
          </nav>
        </div>}
      </div>
    </section>
  );
}
