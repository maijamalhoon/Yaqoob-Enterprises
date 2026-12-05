import { Clock, Navigation, Truck } from "lucide-react";
import Link from "next/link";
import { formatGroupedHours } from "@/lib/business-hours";
import { SHOP_DIRECTIONS_URL } from "@/lib/business-links";
import { TrackedLink } from "./tracked-link";
import type { BusinessHour, BusinessSettings } from "@/lib/types";
import styles from "./customer-site.module.css";

interface StitchVisitShopProps {
  settings: BusinessSettings;
  statusText: string;
  hours?: BusinessHour[];
}

export function StitchVisitShop({
  settings,
  statusText,
  hours = [],
}: StitchVisitShopProps) {
  const groupedHours = formatGroupedHours(hours);
  return (
    <section
      id="visit-shop"
      className={`public-section ${styles.visit}`}
      aria-labelledby="visit-shop-title"
    >
      <div className={`public-container ${styles.visitGrid}`}>
        <div>
          <h2 id="visit-shop-title">Find us in Akhtar Colony</h2>
          <p className={styles.address}>
            {settings.address || "Akhtar Colony, Karachi"}
          </p>
          <div className={styles.visitActions}>
            <TrackedLink
              href={SHOP_DIRECTIONS_URL}
              target="_blank"
              rel="noopener noreferrer"
              eventName="directions_click"
              className="text-link"
            >
              <Navigation size={16} aria-hidden="true" />
              Get directions
            </TrackedLink>
            <Link href="/contact" className="text-link">
              Contact the shop
            </Link>
          </div>
        </div>
        <div className={styles.hoursCard}>
          <h3 className={styles.hoursHeading}>
            <Clock size={18} aria-hidden="true" />
            Opening hours
          </h3>
          {groupedHours.length ? (
            <dl>
              {groupedHours.map((group) => (
                <div key={group.label}>
                  <dt>{group.label}</dt>
                  <dd>{group.time}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p>{statusText || "Check hours on WhatsApp."}</p>
          )}
          <p className={styles.delivery}>
            <Truck size={16} aria-hidden="true" />
            Local delivery available. Confirm your area and charges.
          </p>
        </div>
      </div>
    </section>
  );
}
