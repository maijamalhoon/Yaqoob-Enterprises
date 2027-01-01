import Link from "next/link";
import { ChevronRight } from "lucide-react";

export type JobItem = { title: string; note?: string; href?: string };

/** Choices that need a word of help, or links to a closer page. Leave it out when the page is clear without it. */
export function JobList({ title, items }: { title: string; items: JobItem[] }) {
  return (
    <section className="band jobs">
      <div className="wrap">
        <h2>{title}</h2>
        <ul className="link-rows">
          {items.map(({ title: name, note, href }) => (
            <li key={name}>
              {href ? <Link href={href}>{name}<ChevronRight size={18} aria-hidden="true" /></Link> : <p><strong>{name}</strong> {note}</p>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
