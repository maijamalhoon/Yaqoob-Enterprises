import { canIngestPublicAnalytics } from "./analytics-ingest-guard.ts";

/**
 * Records one anonymous visit or click. Plain Request and Response only, so the
 * Cloudflare entry file can answer without starting Next.js for every visitor.
 */
const allowedEvents = new Set(["page_view", "whatsapp_click", "call_click", "directions_click", "service_view"]);
const botPattern = /bot|crawler|spider|slurp|bingpreview|facebookexternalhit|whatsapp|telegrambot|uptimerobot/i;
const rateLimitWindowMs = 60_000;
const rateLimitMaximum = 30;
const attributionMaxAge = 60 * 60 * 24 * 30;
const rateLimitBuckets = new Map<string, { count: number; resetAt: number }>();

type AnalyticsPayload = {
  eventName?: string;
  pagePath?: string;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
};

function deviceType(userAgent: string) {
  if (/tablet|ipad/i.test(userAgent)) return "tablet";
  if (/mobile|android|iphone/i.test(userAgent)) return "mobile";
  return "desktop";
}

function safeDecode(value: string | null) {
  if (!value) return null;
  try {
    return decodeURIComponent(value.replace(/\+/g, " "));
  } catch {
    return value;
  }
}

function safeReferrerHost(value: string | null) {
  if (!value) return null;
  try {
    return new URL(value).hostname.slice(0, 160);
  } catch {
    return null;
  }
}

function trackingValue(value: unknown, maxLength: number) {
  if (typeof value !== "string") return null;
  const normalized = value.trim().replace(/[\u0000-\u001f\u007f]/g, "").slice(0, maxLength);
  return normalized || null;
}

function clientIp(requestHeaders: Headers) {
  return (
    requestHeaders.get("x-nf-client-connection-ip") ||
    requestHeaders.get("cf-connecting-ip") ||
    requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    requestHeaders.get("x-real-ip") ||
    "unknown"
  );
}

function isRateLimited(key: string) {
  const now = Date.now();

  if (rateLimitBuckets.size > 1_000) {
    for (const [bucketKey, bucket] of rateLimitBuckets) {
      if (bucket.resetAt <= now) rateLimitBuckets.delete(bucketKey);
    }
  }

  const current = rateLimitBuckets.get(key);
  if (!current || current.resetAt <= now) {
    rateLimitBuckets.set(key, { count: 1, resetAt: now + rateLimitWindowMs });
    return false;
  }

  current.count += 1;
  return current.count > rateLimitMaximum;
}

function json(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store", ...headers },
  });
}

function readCookie(requestHeaders: Headers, name: string) {
  for (const part of (requestHeaders.get("cookie") || "").split(";")) {
    const at = part.indexOf("=");
    if (at > 0 && part.slice(0, at).trim() === name) return safeDecode(part.slice(at + 1).trim());
  }
  return null;
}

function cookie(name: string, value: string, maxAge: number, secure: boolean) {
  return `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Lax${secure ? "; Secure" : ""}`;
}

async function sha256(value: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export type VisitSettings = {
  siteUrl: string;
  supabaseUrl: string;
  supabaseKey: string;
  ingestSecret: string | undefined;
  nodeEnv: string | undefined;
  vercel?: string | undefined;
  vercelEnv?: string | undefined;
  deploymentEnv?: string | undefined;
  country?: string | null;
  city?: string | null;
};

export async function recordVisit(request: Request, settings: VisitSettings): Promise<Response> {
  // Preview deployments share infrastructure, but must never write live analytics.
  // Ignore before parsing or calling Supabase; never leak server credentials.
  if (!canIngestPublicAnalytics({
    requestUrl: request.url,
    canonicalSiteUrl: settings.siteUrl,
    nodeEnv: settings.nodeEnv,
    vercel: settings.vercel,
    vercelEnv: settings.vercelEnv,
    deploymentEnv: settings.deploymentEnv,
  })) {
    return json({ ok: true, ignored: true });
  }
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 2_048) return json({ ok: false }, 413);
  if (!request.headers.get("content-type")?.includes("application/json")) return json({ ok: false }, 415);

  let body: AnalyticsPayload;
  try {
    body = (await request.json()) as AnalyticsPayload;
  } catch {
    return json({ ok: false }, 400);
  }
  if (!body?.eventName || !allowedEvents.has(body.eventName)) return json({ ok: false }, 400);

  const pagePath = String(body.pagePath || "/").trim().slice(0, 240);
  if (!pagePath.startsWith("/") || pagePath === "/admin" || pagePath.startsWith("/admin/")) {
    return json({ ok: true, ignored: true });
  }

  const requestHeaders = request.headers;
  const userAgent = requestHeaders.get("user-agent") || "";
  if (botPattern.test(userAgent) || requestHeaders.get("dnt") === "1" || requestHeaders.get("sec-gpc") === "1") {
    return json({ ok: true, ignored: true });
  }

  const secure = settings.nodeEnv === "production";
  const setCookies: string[] = [];
  let sessionId = readCookie(requestHeaders, "ye_session");
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    setCookies.push(cookie("ye_session", sessionId, 60 * 60 * 24 * 365, secure));
  }

  const incomingSource = trackingValue(body.utmSource, 80);
  let utmSource = trackingValue(readCookie(requestHeaders, "ye_utm_source"), 80);
  let utmMedium = trackingValue(readCookie(requestHeaders, "ye_utm_medium"), 80);
  let utmCampaign = trackingValue(readCookie(requestHeaders, "ye_utm_campaign"), 120);
  if (incomingSource) {
    utmSource = incomingSource;
    utmMedium = trackingValue(body.utmMedium, 80);
    utmCampaign = trackingValue(body.utmCampaign, 120);
    setCookies.push(cookie("ye_utm_source", utmSource, attributionMaxAge, secure));
    setCookies.push(cookie("ye_utm_medium", utmMedium || "", utmMedium ? attributionMaxAge : 0, secure));
    setCookies.push(cookie("ye_utm_campaign", utmCampaign || "", utmCampaign ? attributionMaxAge : 0, secure));
  }

  function answer(payload: unknown, status = 200, headers: Record<string, string> = {}) {
    const response = json(payload, status, headers);
    for (const value of setCookies) response.headers.append("set-cookie", value);
    return response;
  }

  try {
    const sessionHash = await sha256(sessionId);
    if (isRateLimited(`${clientIp(requestHeaders)}:${sessionHash.slice(0, 20)}`)) {
      return answer({ ok: false }, 429, { "Retry-After": String(rateLimitWindowMs / 1_000) });
    }

    // The dedicated server-only token only authorizes this one narrow RPC.
    // Never put it in NEXT_PUBLIC_* variables, client components or logs.
    if (!settings.ingestSecret || settings.ingestSecret.length < 64) {
      console.error("Analytics ingestion credential is not configured");
      return answer({ ok: false }, 503);
    }

    // The public key only: a visitor's own cookies are never passed on.
    const saved = await fetch(`${settings.supabaseUrl}/rest/v1/rpc/record_public_analytics_event`, {
      method: "POST",
      headers: {
        apikey: settings.supabaseKey,
        authorization: `Bearer ${settings.supabaseKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        p_secret: settings.ingestSecret,
        p_event: {
          event_name: body.eventName,
          page_path: pagePath,
          referrer_host: safeReferrerHost(requestHeaders.get("referer")),
          country_code: settings.country?.slice(0, 8) || null,
          city_name: safeDecode(settings.city ?? null)?.slice(0, 120) || null,
          device_type: deviceType(userAgent),
          session_hash: sessionHash,
          utm_source: utmSource,
          utm_medium: utmMedium,
          utm_campaign: utmCampaign,
        },
      }),
    });
    if (!saved.ok) {
      console.error("Analytics ingestion RPC failed", { status: saved.status });
      return answer({ ok: false }, 503);
    }
    return answer({ ok: true });
  } catch (error) {
    console.error("Analytics request failed", error instanceof Error ? error.message : "Unknown error");
    return answer({ ok: false }, 500);
  }
}
