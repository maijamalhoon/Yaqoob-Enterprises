import { SITE_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/lib/env";
import { recordVisit } from "@/lib/record-visit";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  // The shop's own visits while signed in to the admin are not customers.
  if (/(?:^|;\s*)sb-[\w-]+-auth-token/.test(request.headers.get("cookie") || "")) {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase.auth.getUser();
    if (data.user) return Response.json({ ok: true, ignored: true }, { headers: { "Cache-Control": "no-store" } });
  }

  return recordVisit(request, {
    siteUrl: SITE_URL,
    supabaseUrl: SUPABASE_URL,
    supabaseKey: SUPABASE_PUBLISHABLE_KEY,
    ingestSecret: process.env.ANALYTICS_INGEST_SECRET,
    nodeEnv: process.env.NODE_ENV,
    vercel: process.env.VERCEL,
    vercelEnv: process.env.VERCEL_ENV,
    deploymentEnv: process.env.NEXT_PUBLIC_DEPLOYMENT_ENV,
    country: request.headers.get("x-vercel-ip-country"),
    city: request.headers.get("x-vercel-ip-city"),
  });
}
