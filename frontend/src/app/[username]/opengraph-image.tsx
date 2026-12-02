import {readFile} from "node:fs/promises";
import {join} from "node:path";
import {ImageResponse} from "next/og";
import {normalizeUsernameParam} from "@/lib/routes";

export const alt = "Pay privately on Midnight with Hushh";
export const size = {width: 1200, height: 630};
export const contentType = "image/png";

const INK = "#0a0a0a";
const PAPER = "#f4f2ed";
const GRAPHITE = "#6b6b6b";
const SIGNAL = "#00a676";

/** Midnight mark (ring + three dots), same geometry as MidnightMark.tsx. */
function Mark({size: s, color}: {size: number; color: string}) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="8.6" stroke={color} strokeWidth="1.9" />
      <rect x="11.15" y="5.9" width="1.7" height="1.7" rx="0.3" fill={color} />
      <rect x="11.15" y="8.55" width="1.7" height="1.7" rx="0.3" fill={color} />
      <rect x="11.15" y="11.2" width="1.7" height="1.7" rx="0.3" fill={color} />
    </svg>
  );
}

/** Pay-me card for `/@name` links (OG images cannot see `?amount=`). */
export default async function ProfileOgImage({params}: {params: Promise<{username: string}>}) {
  const username = normalizeUsernameParam((await params).username).slice(0, 32) || "anyone";
  const root = process.cwd();
  const [extraBold, semiBold, logo] = await Promise.all([
    readFile(join(root, "src/app/_og/PlusJakartaSans-ExtraBold.ttf")),
    readFile(join(root, "src/app/_og/PlusJakartaSans-SemiBold.ttf")),
    readFile(join(root, "public/logomark.png")),
  ]);
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;
  const nameSize = username.length > 16 ? 92 : 128;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          position: "relative",
          background: PAPER,
          fontFamily: "Jakarta",
          color: INK,
          padding: "64px 72px",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -140,
            top: -180,
            width: 640,
            height: 640,
            borderRadius: 9999,
            background: "radial-gradient(circle, rgba(0,166,118,0.22), rgba(0,166,118,0) 70%)",
          }}
        />
        <div style={{display: "flex", alignItems: "center", gap: 18}}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoSrc} width={56} height={56} style={{borderRadius: 16}} alt="" />
          <div style={{fontSize: 30, fontWeight: 800, letterSpacing: "-0.02em"}}>Hushh</div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              marginLeft: 10,
              padding: "8px 18px",
              borderRadius: 9999,
              background: INK,
              color: "#ffffff",
              fontSize: 20,
              fontWeight: 600,
            }}
          >
            <Mark size={20} color="#ffffff" />
            Midnight
          </div>
        </div>

        <div style={{display: "flex", flexDirection: "column"}}>
          <div style={{fontSize: 34, fontWeight: 600, color: GRAPHITE}}>Pay</div>
          <div
            style={{
              display: "flex",
              fontSize: nameSize,
              fontWeight: 800,
              letterSpacing: "-0.045em",
              lineHeight: 1,
              marginTop: 8,
            }}
          >
            @{username}
          </div>
          <div style={{display: "flex", fontSize: 30, fontWeight: 600, color: GRAPHITE, marginTop: 18}}>
            {username}.night
          </div>
        </div>

        <div style={{display: "flex", alignItems: "center", gap: 14, fontSize: 26, fontWeight: 600}}>
          <div style={{width: 14, height: 14, borderRadius: 9999, background: SIGNAL}} />
          Privately in NIGHT. Sealed so only they can claim it.
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        {name: "Jakarta", data: extraBold, weight: 800, style: "normal"},
        {name: "Jakarta", data: semiBold, weight: 600, style: "normal"},
      ],
    },
  );
}
