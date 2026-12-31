import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "FATEFRAME — Your 2027 Is Waiting";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Rendered at the edge on first request per URL, then cached by Vercel.
// Satori (next/og) supports a tightly-scoped CSS subset: no filters, no
// box-shadow glows — we lean on gradient layers for the cinematic look.
export default function OGImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          background:
            "radial-gradient(ellipse at 20% 20%, rgba(139,92,246,0.55), transparent 55%),\
             radial-gradient(ellipse at 80% 80%, rgba(76,29,149,0.75), transparent 55%),\
             radial-gradient(ellipse at 50% 50%, rgba(212,175,55,0.14), transparent 70%),\
             linear-gradient(180deg, #05030d 0%, #0a0616 55%, #05030d 100%)",
          fontFamily: "sans-serif",
          color: "#f5f3ff",
        }}
      >
        {/* Star specks */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            backgroundImage:
              "radial-gradient(1.5px 1.5px at 10% 20%, #fff, transparent),\
               radial-gradient(2px 2px at 30% 70%, #fbbf24, transparent),\
               radial-gradient(1.5px 1.5px at 60% 40%, #c4b5fd, transparent),\
               radial-gradient(2px 2px at 80% 10%, #fff, transparent),\
               radial-gradient(1.5px 1.5px at 25% 85%, #d4af37, transparent),\
               radial-gradient(2px 2px at 75% 65%, #fff, transparent),\
               radial-gradient(1.5px 1.5px at 50% 30%, #e9d5ff, transparent),\
               radial-gradient(2px 2px at 90% 90%, #fbbf24, transparent)",
            opacity: 0.8,
          }}
        />

        {/* Top strip */}
        <div
          style={{
            position: "absolute",
            top: 50,
            left: 70,
            right: 70,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            letterSpacing: 6,
            fontSize: 18,
            color: "#c4b5fd",
            textTransform: "uppercase",
            fontWeight: 700,
          }}
        >
          <span>FATEFRAME</span>
          <span style={{ color: "#f0d070" }}>2027</span>
        </div>

        {/* Central orb */}
        <div
          style={{
            width: 170,
            height: 170,
            borderRadius: 999,
            marginBottom: 36,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background:
              "radial-gradient(circle at 30% 30%, #fbbf24, #d4af37 45%, #8b5cf6 100%)",
          }}
        >
          <div
            style={{
              width: 118,
              height: 118,
              borderRadius: 999,
              background: "#05030d",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 72,
              fontStyle: "italic",
              fontWeight: 700,
              color: "transparent",
              backgroundImage:
                "linear-gradient(135deg, #f0d070 0%, #d4af37 50%, #e6c158 100%)",
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
            }}
          >
            27
          </div>
        </div>

        {/* Headline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            fontSize: 92,
            lineHeight: 1,
            letterSpacing: -2,
            fontWeight: 700,
            textAlign: "center",
          }}
        >
          <div style={{ display: "flex", gap: 20 }}>
            <span style={{ color: "#f5f3ff" }}>Your</span>
            <span
              style={{
                fontStyle: "italic",
                color: "transparent",
                backgroundImage:
                  "linear-gradient(135deg, #f0d070 0%, #d4af37 50%, #e6c158 100%)",
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
              }}
            >
              2027
            </span>
          </div>
          <div style={{ display: "flex", gap: 20, marginTop: 8 }}>
            <span style={{ color: "#f5f3ff" }}>Is</span>
            <span
              style={{
                color: "transparent",
                backgroundImage:
                  "linear-gradient(135deg, #c4b5fd 0%, #a855f7 50%, #8b5cf6 100%)",
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
              }}
            >
              Waiting.
            </span>
          </div>
        </div>

        {/* Subhead */}
        <div
          style={{
            marginTop: 32,
            fontSize: 26,
            color: "rgba(245,243,255,0.75)",
            textAlign: "center",
            maxWidth: 820,
          }}
        >
          Face the camera. Reveal your archetype. Share your 2027.
        </div>

        {/* Bottom strip */}
        <div
          style={{
            position: "absolute",
            bottom: 50,
            left: 70,
            right: 70,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            letterSpacing: 5,
            fontSize: 16,
            color: "rgba(196,181,253,0.8)",
            textTransform: "uppercase",
            fontWeight: 600,
          }}
        >
          <span>No sign-up · 20 seconds</span>
          <span style={{ color: "#f0d070" }}>fateframe</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
