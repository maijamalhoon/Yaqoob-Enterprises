import { visitorPlace } from "@/lib/visitor-place";

/** Only for the test copy: what this host tells us about a visit, and how much it carries. Removed before the site goes live. */
export const dynamic = "force-dynamic";
export function GET(request: Request) {
  const megabytes = Number(new URL(request.url).searchParams.get("mb"));
  if (megabytes > 0 && megabytes <= 48) {
    let left = megabytes * 16;
    return new Response(new ReadableStream({ pull(controller) { if (left-- > 0) controller.enqueue(crypto.getRandomValues(new Uint8Array(65536))); else controller.close(); } }), { headers: { "Content-Type": "application/octet-stream", "Cache-Control": "private, no-store" } });
  }
  const names = [...request.headers.keys()].filter((name) => /^x-|^cf-|host|forwarded/.test(name));
  return Response.json({ url: request.url, place: visitorPlace(request.headers), ip: Boolean(request.headers.get("x-nf-client-connection-ip")), names, env: { NETLIFY: process.env.NETLIFY, CONTEXT: process.env.CONTEXT, NODE_ENV: process.env.NODE_ENV, AWS_REGION: process.env.AWS_REGION, deployment: process.env.NEXT_PUBLIC_DEPLOYMENT_ENV } });
}
export async function POST(request: Request) {
  return Response.json({ bytes: (await request.arrayBuffer()).byteLength });
}
