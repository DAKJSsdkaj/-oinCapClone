// netlify/edge-functions/og.tsx
// CoinMarketCap OG card — "community vote" style: rounded near-full card, round
// token avatar, votes + progress bar, all tinted to the token color.
// Satori-safe: single linear-gradients only, no transform / box-shadow / radial.
// Logo comes in as a short weserv PNG URL (preview.js), so no huge data-URI.

import { ImageResponse } from "https://deno.land/x/og_edge/mod.ts";
import { INTER_400, INTER_800 } from "./_lib/font.ts";

const b64ToBytes = (b: string) => Uint8Array.from(atob(b), (c) => c.charCodeAt(0));

function el(type: string, style: Record<string, unknown>, children?: unknown) {
  return { type, props: { style, children } };
}
const R = (h: string) => { const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const mix = (a: number[], b: number[], t: number) => [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * t));
const hx = (r: number[]) => "#" + r.map((c) => Math.max(0, Math.min(255, c)).toString(16).padStart(2, "0")).join("");
const rgba = (r: number[], a: number) => `rgba(${r[0]},${r[1]},${r[2]},${a})`;
const lum = (r: number[]) => (0.299 * r[0] + 0.587 * r[1] + 0.114 * r[2]) / 255;
const nfmt = (n: number) => n.toLocaleString("en-US");

export default async function handler(req: Request) {
  const p = new URL(req.url).searchParams;
  const name = p.get("name") || "Token";
  const symbol = "$" + (p.get("symbol") || "TOKEN").replace(/^\$/, "");
  const logo = p.get("logo") || "";

  // vote numbers (overridable via params; defaults are the test placeholders)
  const votes = parseInt(p.get("votes") || "1783", 10) || 1783;
  const target = parseInt(p.get("target") || "5000", 10) || 5000;
  const pct = Math.max(0, Math.min(100, Math.round((votes / target) * 100)));

  const accentHex = (p.get("accent") || "").replace("#", "");
  const hasAcc = /^[0-9a-fA-F]{6}$/.test(accentHex);
  const acc = hasAcc ? R(accentHex) : R("3861FB");
  const stop2 = mix(acc, [0, 0, 0], 0.35);
  // accent brightness floor: dark/greyish token colors get lifted so accent
  // text and the bar stay readable on the dark card (bg tints keep raw acc).
  const accSafe = (lum(acc) < 0.45) ? mix(acc, [255, 255, 255], Math.min(0.6, (0.45 - lum(acc)) * 1.35)) : acc;

  const pageBG = `linear-gradient(135deg, ${hx(mix(acc, [14, 10, 10], hasAcc ? 0.55 : 0.86))} 0%, #0b0806 55%, #080606 100%)`;
  const cardBG = `linear-gradient(160deg, ${hx(mix(acc, [20, 15, 14], hasAcc ? 0.5 : 0.84))} 0%, #120d0c 60%, #0e0b0a 100%)`;
  const grad = `linear-gradient(100deg, ${hx(mix(accSafe, [255, 255, 255], 0.12))}, ${hx(mix(accSafe, stop2, 0.5))})`;
  const line = rgba(accSafe, 0.22), accCss = hx(accSafe), big = hx(mix(accSafe, [255, 255, 255], 0.35));
  const ct = lum(accSafe) > 0.6 ? "#0A0D15" : "#ffffff";

  const avatarInner = logo
    ? { type: "img", props: { src: logo, width: 190, height: 190, style: { borderRadius: 999 } } }
    : el("div", { display: "flex", width: 190, height: 190, borderRadius: 999, background: rgba(acc, 0.18) }, "");

  const tree = el("div", { width: "1200px", height: "630px", display: "flex", padding: "16px", background: pageBG, fontFamily: "Inter" }, [
    el("div", { display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", borderRadius: 32, background: cardBG, padding: "46px 54px", color: "#F5F3F2" }, [
      // brand top-left
      el("div", { display: "flex", alignItems: "center" }, [
        el("div", { display: "flex", fontSize: 20, fontWeight: 800, color: "rgba(255,255,255,0.85)" }, "CoinMarketCap"),
      ]),
      // main row: round avatar + content
      el("div", { display: "flex", alignItems: "center" }, [
        el("div", { display: "flex", width: 190, height: 190, borderRadius: 999, background: cardBG, border: `3px solid ${line}`, alignItems: "center", justifyContent: "center", overflow: "hidden" }, [avatarInner]),
        el("div", { display: "flex", flexDirection: "column", marginLeft: 46, flexGrow: 1 }, [
          el("div", { display: "flex", fontSize: 16, fontWeight: 800, letterSpacing: 3, color: accCss }, "COMMUNITY VOTE"),
          el("div", { display: "flex", fontSize: 52, fontWeight: 800, letterSpacing: -1, marginTop: 10, color: "#F5F3F2" }, name),
          el("div", { display: "flex", alignItems: "baseline", marginTop: 4 }, [
            el("div", { display: "flex", fontSize: 26, fontWeight: 800, color: "#F5F3F2" }, "Cast your "),
            el("div", { display: "flex", fontSize: 26, fontWeight: 800, color: accCss, marginLeft: 8 }, "free vote"),
          ]),
          // votes + bar
          el("div", { display: "flex", flexDirection: "column", marginTop: 22, width: 720 }, [
            el("div", { display: "flex", alignItems: "baseline", justifyContent: "space-between" }, [
              el("div", { display: "flex", alignItems: "baseline" }, [
                el("div", { display: "flex", fontSize: 34, fontWeight: 800, color: big }, nfmt(votes)),
                el("div", { display: "flex", fontSize: 18, fontWeight: 700, color: "rgba(245,243,242,0.4)", marginLeft: 8 }, "/ " + nfmt(target) + " votes"),
              ]),
              el("div", { display: "flex", fontSize: 18, fontWeight: 800, color: accCss }, pct + "%"),
            ]),
            el("div", { display: "flex", width: "100%", height: 20, borderRadius: 999, background: "rgba(255,255,255,0.07)", marginTop: 14, overflow: "hidden" }, [
              el("div", { display: "flex", width: pct + "%", height: "100%", borderRadius: 999, background: grad }, ""),
            ]),
          ]),
        ]),
      ]),
      // bottom row: subtext + CTA
      el("div", { display: "flex", alignItems: "center", justifyContent: "space-between" }, [
        el("div", { display: "flex", fontSize: 19, fontWeight: 600, color: "rgba(245,243,242,0.55)", width: 560 }, "Tap to vote for this token — every vote helps it climb the CoinMarketCap listing."),
        el("div", { display: "flex", alignItems: "center", justifyContent: "center", padding: "20px 56px", borderRadius: 16, background: grad, color: ct, fontSize: 26, fontWeight: 800 }, "Vote now"),
      ]),
    ]),
  ]);

  return new ImageResponse(tree, {
    width: 1200, height: 630,
    fonts: [
      { name: "Inter", data: b64ToBytes(INTER_400), weight: 400, style: "normal" },
      { name: "Inter", data: b64ToBytes(INTER_800), weight: 800, style: "normal" },
    ],
    headers: { "cache-control": "public, max-age=86400, s-maxage=86400" },
  });
}
