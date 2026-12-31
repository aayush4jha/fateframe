import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background:
            "radial-gradient(circle at 30% 30%, rgba(212,175,55,0.5), transparent 60%),\
             linear-gradient(135deg, #05030d 0%, #1a0f3a 60%, #4c1d95 100%)",
          borderRadius: 112,
        }}
      >
        <div
          style={{
            fontSize: 320,
            fontFamily: "serif",
            fontWeight: 700,
            fontStyle: "italic",
            letterSpacing: -12,
            color: "transparent",
            backgroundImage:
              "linear-gradient(135deg, #f0d070 0%, #d4af37 50%, #e6c158 100%)",
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
          }}
        >
          F
        </div>
      </div>
    ),
    { ...size }
  );
}
