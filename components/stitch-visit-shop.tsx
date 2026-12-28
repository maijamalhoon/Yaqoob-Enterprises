import { Clock, MapPin, Navigation, Phone } from "lucide-react";
import { formatGroupedHours } from "@/lib/business-hours";
import { SHOP_DIRECTIONS_URL } from "@/lib/business-links";
import { TrackedLink } from "./tracked-link";
import { StitchShopLoop } from "./stitch-shop-loop";
import type { BusinessHour, BusinessSettings, GalleryImage } from "@/lib/types";

interface StitchVisitShopProps {
  settings: BusinessSettings;
  hours: BusinessHour[];
  gallery: GalleryImage[];
  locationLabel: string;
}

export function StitchVisitShop({ settings, hours, gallery, locationLabel }: StitchVisitShopProps) {
  const groupedHours = formatGroupedHours(hours);
  const phone = settings.phone_e164 || "+923492568864";
  const photos = gallery.filter((image) => image.is_active && image.media_kind === "real");
  return (
    <div id="visit-shop" className="visit">
      <h2>Visit the shop</h2>
      <div className="visit__details">
        <div className="visit__row">
          <MapPin size={20} aria-hidden="true" />
          <div><h3>Address</h3><address>{settings.address || locationLabel}</address></div>
        </div>
        {groupedHours.length > 0 && (
          <div className="visit__row">
            <Clock size={20} aria-hidden="true" />
            <div>
              <h3>Opening hours</h3>
              <dl>{groupedHours.map(({ label, time }) => (
                <div key={label}><dt>{label}</dt><dd>{time}</dd></div>
              ))}</dl>
            </div>
          </div>
        )}
        <div className="visit__row">
          <Phone size={20} aria-hidden="true" />
          <div><h3>Phone</h3><TrackedLink href={`tel:${phone}`} eventName="call_click">{settings.phone_display || phone}</TrackedLink></div>
        </div>
      </div>
      <TrackedLink href={SHOP_DIRECTIONS_URL} target="_blank" rel="noopener noreferrer" eventName="directions_click" className="btn btn--line">
        <Navigation size={17} aria-hidden="true" /> Get directions
      </TrackedLink>
      {photos.length > 0 && <StitchShopLoop galleryImages={photos} locationLabel={locationLabel} />}
    </div>
  );
}
