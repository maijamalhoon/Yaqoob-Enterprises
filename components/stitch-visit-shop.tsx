import { Navigation } from "lucide-react";
import { formatGroupedHours } from "@/lib/business-hours";
import { SHOP_DIRECTIONS_URL, SHOP_LANDMARK } from "@/lib/business-links";
import { DELIVERY_FEE, DELIVERY_SUMMARY } from "@/lib/delivery";
import { TrackedLink } from "./tracked-link";
import { StitchShopLoop } from "./stitch-shop-loop";
import type { BusinessHour, BusinessSettings, GalleryImage } from "@/lib/types";

interface StitchVisitShopProps {
  settings: BusinessSettings;
  hours: BusinessHour[];
  gallery?: GalleryImage[];
  locationLabel: string;
}

export function StitchVisitShop({ settings, hours, gallery = [], locationLabel }: StitchVisitShopProps) {
  const groupedHours = formatGroupedHours(hours);
  const phone = settings.phone_e164 || "+923492568864";
  const photos = gallery.filter((image) => image.is_active && image.media_kind === "real");
  return (
    <div id="visit-shop" className="visit">
      <h2>Visit the shop</h2>
      <dl className="facts">
        <div><dt>Address</dt><dd><address>{settings.address || locationLabel}<small>{SHOP_LANDMARK}</small></address></dd></div>
        {groupedHours.length > 0 && (
          <div><dt>Hours</dt><dd>{groupedHours.map(({ label, time }) => <span key={label}>{label}, {time.replaceAll(":00 ", " ")}</span>)}</dd></div>
        )}
        <div><dt>Phone</dt><dd><TrackedLink href={`tel:${phone}`} eventName="call_click">{settings.phone_display || phone}</TrackedLink></dd></div>
        <div><dt>Delivery</dt><dd>{DELIVERY_FEE} in {DELIVERY_SUMMARY}</dd></div>
      </dl>
      <TrackedLink href={SHOP_DIRECTIONS_URL} target="_blank" rel="noopener noreferrer" eventName="directions_click" className="btn btn--key btn--big">
        <Navigation size={17} aria-hidden="true" /> Get directions
      </TrackedLink>
      {photos.length > 0 && <StitchShopLoop galleryImages={photos} locationLabel={locationLabel} />}
    </div>
  );
}
