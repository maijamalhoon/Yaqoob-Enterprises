import { visitorPlace } from "@/lib/visitor-place";

/** Only for the test copy: what this host tells us about a visit. Removed before the site goes live. */
export const dynamic = "force-dynamic";
export function GET(request: Request) {
  const names = [...request.headers.keys()].filter((name) => /^x-|^cf-|host|forwarded/.test(name));
  return Response.json({ url: request.url, place: visitorPlace(request.headers), ip: Boolean(request.headers.get("x-nf-client-connection-ip")), names, env: { NETLIFY: process.env.NETLIFY, CONTEXT: process.env.CONTEXT, NODE_ENV: process.env.NODE_ENV, AWS_REGION: process.env.AWS_REGION, deployment: process.env.NEXT_PUBLIC_DEPLOYMENT_ENV } });
}
