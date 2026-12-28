import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { businessLocationLabel } from "@/lib/business-display";
import { getSiteData } from "@/lib/data";

export const alt = "Yaqoob Enterprises, printing and photocopying in Akhtar Colony, Karachi";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const [{ settings }, sans, serif, sample] = await Promise.all([
    getSiteData(),
    readFile(join(process.cwd(), "assets/inter-extrabold.ttf")),
    readFile(join(process.cwd(), "app/fonts/instrument-serif-italic.woff")),
    readFile(join(process.cwd(), "assets/share-print-study.jpg"), "base64"),
  ]);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", background: "#f5f3eb", color: "#172722", fontFamily: "Inter", padding: 42 }}>
        <div style={{ display: "flex", flexDirection: "column", width: 520, paddingRight: 24 }}>
          <div style={{ fontSize: 24, color: "#14543e" }}>{settings.business_name}</div>
          <div style={{ display: "flex", marginTop: 48, fontSize: 85, lineHeight: 1.05, letterSpacing: -5 }}>Your local</div>
          <div style={{ display: "flex", fontFamily: "Instrument", fontStyle: "italic", fontSize: 113, lineHeight: 1.05, color: "#14543e" }}>print shop.</div>
          <div style={{ marginTop: 42, fontSize: 23 }}>{businessLocationLabel(settings.address)}</div>
        </div>
        <img src={`data:image/jpeg;base64,${sample}`} alt="" width={596} height={516} style={{ objectFit: "cover", borderRadius: 6 }} />
      </div>
    ),
    { ...size, fonts: [
      { name: "Inter", data: sans, weight: 800, style: "normal" },
      { name: "Instrument", data: serif, weight: 400, style: "italic" },
    ] },
  );
}
