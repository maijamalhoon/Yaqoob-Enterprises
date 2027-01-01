import { cache } from "react";
import { unstable_cache } from "next/cache";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { withPublicSiteFallback } from "@/lib/public-site-fallback";
import { GOOGLE_BUSINESS_PROFILE_URL, SHOP_DIRECTIONS_URL } from "@/lib/business-links";
import type {
  Announcement,
  BusinessHour,
  BusinessSettings,
  CoverageArea,
  GalleryImage,
  Service,
  ServiceCategory,
} from "@/lib/types";
import { MAIN_SERVICE_PAGES } from "@/lib/service-paths";

const fallbackSettings: BusinessSettings = {
  business_name: "Yaqoob Enterprises",
  phone_display: "+92 349 2568864",
  phone_e164: "+923492568864",
  whatsapp_e164: "+923492568864",
  address: "Plot No. 7, Street No. 1, Sector B, Akhtar Colony, Karachi, Pakistan",
  map_url: SHOP_DIRECTIONS_URL,
  google_business_profile_url: GOOGLE_BUSINESS_PROFILE_URL,
  pricing_message:
    "Service charges vary by work type, quantity, urgency, delivery location and any applicable official fees. We confirm the exact quotation before work begins, either on WhatsApp or at the shop.",
  concept_image_notice: "Storefront concept preview — actual shop photos coming soon.",
};

const businessSettingsColumns = [
  "business_name",
  "phone_display",
  "phone_e164",
  "whatsapp_e164",
  "address",
  "map_url",
  "google_business_profile_url",
  "pricing_message",
  "concept_image_notice",
].join(",");

const businessHoursColumns = [
  "id",
  "weekday",
  "label",
  "opens_at",
  "closes_at",
  "periods",
  "is_closed",
  "display_order",
].join(",");

const serviceCategoryColumns = [
  "id",
  "slug",
  "title",
  "description",
  "icon_key",
  "display_order",
  "is_active",
  "updated_at",
].join(",");

const serviceColumns = [
  "id",
  "category_id",
  "slug",
  "title",
  "short_description",
  "detailed_description",
  "status",
  "available_at_shop",
  "whatsapp_request",
  "pickup_available",
  "delivery_available",
  "doorstep_available",
  "appointment_required",
  "requirements",
  "important_note",
  "display_order",
  "is_featured",
  "seo_title",
  "seo_description",
  "updated_at",
].join(",");

const coverageColumns = [
  "id",
  "name",
  "delivery_available",
  "doorstep_biometric_available",
  "pickup_available",
  "extra_charge_may_apply",
  "notes",
  "display_order",
  "is_active",
].join(",");

const galleryColumns = [
  "id",
  "storage_path",
  "alt_text",
  "caption",
  "media_kind",
  "is_featured",
  "display_order",
  "focal_x",
  "focal_y",
  "is_active",
].join(",");

const announcementColumns = ["id", "title", "message", "link_label", "link_url"].join(",");

function logOptionalDataError(dataset: string, error: { message?: string } | null) {
  if (!error) return;
  console.error(`[site-data] Failed to load optional ${dataset}: ${error.message || "Unknown Supabase error"}`);
}

function requireCoreData(dataset: string, error: { message?: string } | null) {
  if (!error) return;
  throw new Error(`[site-data] Failed to load required ${dataset}: ${error.message || "Unknown Supabase error"}`);
}

async function loadSiteData() {
  const supabase = createPublicSupabaseClient();

  const [settingsResult, hoursResult, categoriesResult, servicesResult, coverageResult, galleryResult, announcementsResult] =
    await Promise.all([
      supabase.from("business_settings").select(businessSettingsColumns).eq("id", true).maybeSingle(),
      supabase.from("business_hours").select(businessHoursColumns).order("display_order"),
      supabase.from("service_categories").select(serviceCategoryColumns).eq("is_active", true).neq("slug", "biometric").order("display_order"),
      supabase.from("services").select(serviceColumns).neq("status", "hidden").order("display_order"),
      supabase.from("coverage_areas").select(coverageColumns).eq("is_active", true).order("display_order"),
      supabase.from("gallery_images").select(galleryColumns).eq("is_active", true).order("display_order"),
      supabase.from("announcements").select(announcementColumns).eq("is_active", true).order("display_order"),
    ]);

  requireCoreData("business settings", settingsResult.error);
  requireCoreData("service categories", categoriesResult.error);
  requireCoreData("services", servicesResult.error);

  logOptionalDataError("business hours", hoursResult.error);
  logOptionalDataError("coverage areas", coverageResult.error);
  logOptionalDataError("gallery images", galleryResult.error);
  logOptionalDataError("announcements", announcementsResult.error);

  const settings = (settingsResult.data as unknown as BusinessSettings | null) || fallbackSettings;
  const hours = hoursResult.error ? [] : ((hoursResult.data || []) as unknown as BusinessHour[]);
  const rawCategories = (categoriesResult.data || []) as unknown as ServiceCategory[];
  const activeCategoryIds = new Set(rawCategories.map((category) => category.id));
  const services = ((servicesResult.data || []) as unknown as Service[]).filter((service) => activeCategoryIds.has(service.category_id));
  const categories = rawCategories
    .map((category) => ({
      ...category,
      services: services.filter((service) => service.category_id === category.id),
    }))
    .filter((category) => category.services.length > 0);
  const visibleCategoryIds = new Set(categories.map((category) => category.id));
  const publicServices = services.filter((service) => visibleCategoryIds.has(service.category_id));

  return {
    settings,
    hours,
    categories,
    services: publicServices,
    coverage: coverageResult.error ? [] : ((coverageResult.data || []) as unknown as CoverageArea[]),
    gallery: galleryResult.error ? [] : ((galleryResult.data || []) as unknown as GalleryImage[]),
    announcements: announcementsResult.error ? [] : ((announcementsResult.data || []) as unknown as Announcement[]),
  };
}

/**
 * Keep customer-facing contact and price pages reachable if the catalogue
 * is unavailable. Do not claim the shop is open when hours cannot be read.
 * Admin updates invalidate this cache alongside the full public catalogue.
 */
async function loadContactSiteData(): Promise<{ settings: BusinessSettings; hours: BusinessHour[] }> {
  try {
    const supabase = createPublicSupabaseClient();
    const [settingsResult, hoursResult] = await Promise.all([
      supabase.from("business_settings").select(businessSettingsColumns).eq("id", true).maybeSingle(),
      supabase.from("business_hours").select(businessHoursColumns).order("display_order"),
    ]);

    if (settingsResult.error) logOptionalDataError("contact settings", settingsResult.error);
    if (hoursResult.error) logOptionalDataError("contact hours", hoursResult.error);

    return {
      settings: settingsResult.error
        ? fallbackSettings
        : ((settingsResult.data as unknown as BusinessSettings | null) || fallbackSettings),
      hours: hoursResult.error
        ? []
        : ((hoursResult.data || []) as unknown as BusinessHour[]),
    };
  } catch (error) {
    console.error("[contact-data] Using published fallback contact details", error instanceof Error ? error.message : "Unknown error");
    return { settings: fallbackSettings, hours: [] };
  }
}

export const getContactSiteData = unstable_cache(loadContactSiteData, ["public-contact-data-v3"], {
  // Admin saves refresh pages at once. This is only the fallback, and each refresh is a KV write.
  revalidate: 3600,
  tags: ["site-data"],
});

const getCachedSiteData = unstable_cache(loadSiteData, ["public-site-data-v10"], {
  // Admin saves refresh pages at once. This is only the fallback, and each refresh is a KV write.
  revalidate: 3600,
  tags: ["site-data"],
});

/**
 * Keep core public pages reachable when the CMS cannot be reached. Never
 * cache the fallback as live CMS data, so recovery is picked up immediately
 * on a subsequent request.
 */
export const getSiteData = cache(function getSiteData() {
  return withPublicSiteFallback(getCachedSiteData, fallbackSettings, (error) => {
    console.error(
      "[site-data] Live catalogue unavailable; serving published reference information",
      error instanceof Error ? error.message : "Unknown error",
    );
  });
});

export async function getCategoryBySlug(slug: string) {
  const { categories } = await getSiteData();
  return categories.find((category) => category.slug === slug) || null;
}

export async function getServiceBySlugs(categorySlug: string, serviceSlug: string) {
  const { categories } = await getSiteData();
  const category = categories.find((item) => item.slug === categorySlug);
  if (!category) return null;
  const service = category.services?.find((item) => item.slug === serviceSlug);
  return service ? { category, service } : null;
}

export async function getPublicServicePaths() {
  const { categories } = await getSiteData();
  return categories.flatMap((category) =>
    (category.services || []).filter((service) => !MAIN_SERVICE_PAGES[service.slug]).map((service) => ({
      categorySlug: category.slug,
      serviceSlug: service.slug,
    })),
  );
}

export { whatsappUrl } from "@/lib/business-links";
export { formatTime, getHourPeriods, formatBusinessHours, formatGroupedHours, getCurrentBusinessStatus } from "@/lib/business-hours";
