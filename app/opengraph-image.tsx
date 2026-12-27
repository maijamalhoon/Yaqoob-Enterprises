import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { businessLocationLabel } from "@/lib/business-display";
import { getSiteData } from "@/lib/data";

export const alt = "Yaqoob Enterprises, printing and photocopying in Akhtar Colony, Karachi";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const [{ settings }, font, printer] = await Promise.all([
    getSiteData(),
    readFile(join(process.cwd(), "assets/inter-extrabold.ttf")),
    readFile(join(process.cwd(), "assets/share-printer.jpg"), "base64"),
  ]);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#f6f7fa", color: "#0a203a", fontFamily: "Inter" }}>
        <img src={`data:image/jpeg;base64,${printer}`} alt="" height={630} style={{ position: "absolute", right: -290, top: 0 }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: 620, paddingLeft: 64 }}>
          <div style={{ display: "flex", fontSize: 66, lineHeight: 1.05, letterSpacing: -3 }}>Printing &amp; photocopying</div>
          <div style={{ display: "flex", marginTop: 34, fontSize: 36, lineHeight: 1.15 }}>{settings.business_name}</div>
          <div style={{ display: "flex", marginTop: 6, fontSize: 28 }}>{businessLocationLabel(settings.address)}</div>
        </div>
        <div style={{ position: "absolute", bottom: 0, left: 0, width: "100%", height: 12, background: "#00786b" }} />
      </div>
    ),
    { ...size, fonts: [{ name: "Inter", data: font, weight: 800, style: "normal" }] },
  );
}
