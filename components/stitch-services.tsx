import Link from "next/link";
import {
  ArrowRight,
  Printer,
  Copy,
  Palette,
  BookOpen,
  Layers,
  Camera,
  Briefcase,
  Fingerprint,
} from "lucide-react";
import type { ServiceCategory } from "@/lib/types";
import styles from "./customer-site.module.css";

const PRIMARY_SERVICES = [
  {
    id: "printing",
    title: "Printing",
    note: "Documents & everyday jobs",
    icon: Printer,
  },
  {
    id: "photocopying",
    title: "Photocopying",
    note: "Single pages or full sets",
    icon: Copy,
  },
  {
    id: "color-printing",
    title: "Colour printing",
    note: "Reports, diagrams & more",
    icon: Palette,
  },
  {
    id: "notes-printing",
    title: "Notes & assignments",
    note: "School, college & university",
    icon: BookOpen,
  },
  {
    id: "bulk-printing",
    title: "Bulk printing",
    note: "Class packs & larger orders",
    icon: Layers,
  },
  {
    id: "photo-printing",
    title: "Passport photos",
    note: "Photo sheets & prints",
    icon: Camera,
  },
  {
    id: "office-printing",
    title: "Office printing",
    note: "Forms, reports & handouts",
    icon: Briefcase,
  },
  {
    id: "nadra-esahulat",
    title: "NADRA e-Sahulat",
    note: "Biometric services",
    icon: Fingerprint,
  },
];

export function StitchServices({
  categories,
}: {
  categories: ServiceCategory[];
}) {
  const moreCategories = categories.filter(
    (category) =>
      category.slug !== "printing-photos" && category.slug !== "biometric",
  );
  return (
    <section
      id="services"
      className={`public-section ${styles.services}`}
      aria-labelledby="home-services-title"
    >
      <div className="public-container">
        <div className="public-section__heading">
          <h2 id="home-services-title">What do you need?</h2>
          <Link href="/services" className="text-link">
            All services <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <ul className={styles.serviceGrid}>
          {PRIMARY_SERVICES.map(({ id, title, note, icon: Icon }) => (
            <li key={id} id={`service-card-${id}`}>
              <Link href={`/${id}`} className={styles.serviceCard}>
                <span className={styles.serviceIcon}>
                  <Icon size={22} aria-hidden="true" />
                </span>
                <h3 className={styles.cardTitle}>{title}</h3>
                <p className={styles.cardNote}>{note}</p>
                <ArrowRight
                  className={styles.cardArrow}
                  size={16}
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ul>
        {moreCategories.length > 0 && (
          <details className={styles.more}>
            <summary>More services</summary>
            <nav aria-label="More service categories">
              <ul>
                {moreCategories.map((category) => (
                  <li key={category.id}>
                    <Link href={`/services/${category.slug}`}>
                      {category.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </details>
        )}
      </div>
    </section>
  );
}
