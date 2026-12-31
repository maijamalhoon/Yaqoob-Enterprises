import { resolveSiteUrl } from "@/lib/site-address";

export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://ienwbrrzsutbispaiymi.supabase.co";

export const SUPABASE_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_K6qL_aGnLxBufKVxHD_0pQ_bjyx4Sk6";

export const SITE_URL = resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);
