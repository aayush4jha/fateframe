"use client";

import { forwardRef } from "react";
import type { Prediction } from "@/lib/predictions";

type Props = {
  prediction: Prediction;
  selfieDataUrl: string | null;
  format: "story" | "square";
  withFace: boolean;
};

// The poster is rendered as a real DOM node, then rasterised by html-to-image.
// Dimensions: story 1080x1920, square 1080x1080. We render at a scaled-down
// size (visually) but html-to-image will upscale via pixelRatio.
const PosterCanvas = forwardRef<HTMLDivElement, Props>(function PosterCanvas(
  { prediction, selfieDataUrl, format, withFace },
  ref
) {
  const isStory = format === "story";
  const width = isStory ? 540 : 540;
  const height = isStory ? 960 : 540;

  const [c1, c2] = prediction.gradient;

  return (
    <div
      ref={ref}
      style={{
        width,
        height,
        position: "relative",
        overflow: "hidden",
        fontFamily: "'Inter', system-ui, sans-serif",
        color: "#f5f3ff",
        background: `radial-gradient(ellipse at 20% 15%, ${c1}66, transparent 55%),
                     radial-gradient(ellipse at 80% 85%, ${c2}88, transparent 55%),
                     linear-gradient(180deg, #05030d 0%, #0a0616 55%, #05030d 100%)`,
      }}
    >
      {/* Star specks */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `
            radial-gradient(1px 1px at 10% 20%, #fff, transparent),
            radial-gradient(1.5px 1.5px at 30% 70%, ${prediction.accent}, transparent),
            radial-gradient(1px 1px at 60% 40%, #fbbf24, transparent),
            radial-gradient(1px 1px at 80% 10%, #fff, transparent),
            radial-gradient(1.5px 1.5px at 25% 85%, #c4b5fd, transparent),
            radial-gradient(1px 1px at 75% 65%, #fff, transparent),
            radial-gradient(1px 1px at 50% 30%, #d4af37, transparent),
            radial-gradient(1px 1px at 90% 90%, #e9d5ff, transparent)
          `,
          backgroundSize: "100% 100%",
          opacity: 0.8,
        }}
      />

      {/* Header */}
      <div
        style={{
          position: "absolute",
          top: isStory ? 48 : 32,
          left: 40,
          right: 40,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          letterSpacing: "0.3em",
          fontSize: 11,
          color: "#c4b5fd",
          textTransform: "uppercase",
        }}
      >
        <span style={{ fontWeight: 700 }}>FATEFRAME</span>
        <span>2027</span>
      </div>

      {/* Selfie circle */}
      {withFace && selfieDataUrl && (
        <div
          style={{
            position: "absolute",
            top: isStory ? 110 : 80,
            left: "50%",
            transform: "translateX(-50%)",
            width: isStory ? 200 : 150,
            height: isStory ? 200 : 150,
            borderRadius: "50%",
            overflow: "hidden",
            border: `3px solid ${prediction.accent}`,
            boxShadow: `0 0 40px ${c1}aa, 0 0 80px ${c2}66`,
          }}
        >
          <img
            src={selfieDataUrl}
            alt=""
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
      )}

      {/* Archetype emblem (no face) */}
      {!withFace && (
        <div
          style={{
            position: "absolute",
            top: isStory ? 110 : 80,
            left: "50%",
            transform: "translateX(-50%)",
            width: isStory ? 200 : 150,
            height: isStory ? 200 : 150,
            borderRadius: "50%",
            background: `conic-gradient(from 0deg, ${c1}, ${c2}, ${c1})`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: `0 0 50px ${c1}cc, 0 0 100px ${c2}66`,
          }}
        >
          <div
            style={{
              width: "72%",
              height: "72%",
              borderRadius: "50%",
              background: "#05030d",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: isStory ? 80 : 60,
              color: prediction.accent,
            }}
          >
            {prediction.emoji}
          </div>
        </div>
      )}

      {/* Archetype label */}
      <div
        style={{
          position: "absolute",
          top: isStory ? 340 : 250,
          left: 40,
          right: 40,
          textAlign: "center",
          letterSpacing: "0.35em",
          fontSize: 12,
          color: prediction.accent,
          textTransform: "uppercase",
          fontWeight: 600,
        }}
      >
        Your 2027 Archetype
      </div>

      <div
        style={{
          position: "absolute",
          top: isStory ? 370 : 275,
          left: 24,
          right: 24,
          textAlign: "center",
          fontFamily: "'Playfair Display', serif",
          fontSize: isStory ? 36 : 28,
          lineHeight: 1.1,
          fontWeight: 700,
          background: `linear-gradient(135deg, ${prediction.accent}, #fff)`,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
          WebkitTextFillColor: "transparent",
        }}
      >
        {prediction.archetype}
      </div>

      <div
        style={{
          position: "absolute",
          top: isStory ? 460 : 340,
          left: 40,
          right: 40,
          textAlign: "center",
          fontFamily: "'Playfair Display', serif",
          fontStyle: "italic",
          fontSize: isStory ? 20 : 15,
          lineHeight: 1.3,
          color: "#f5f3ff",
          opacity: 0.95,
        }}
      >
        &ldquo;{prediction.headline}&rdquo;
      </div>

      {/* Stat grid */}
      <div
        style={{
          position: "absolute",
          bottom: isStory ? 200 : 110,
          left: 40,
          right: 40,
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: 10,
        }}
      >
        {[
          { label: "Lucky Color", value: prediction.luckyColor, swatch: prediction.luckyColorHex },
          { label: "Lucky Number", value: String(prediction.luckyNumber) },
          { label: "Element", value: prediction.element },
        ].map((s) => (
          <div
            key={s.label}
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: 12,
              padding: "10px 8px",
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontSize: 9,
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                color: "#c4b5fd",
                marginBottom: 4,
              }}
            >
              {s.label}
            </div>
            <div
              style={{
                fontSize: isStory ? 14 : 12,
                fontWeight: 700,
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
              }}
            >
              {s.swatch && (
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: "50%",
                    background: s.swatch,
                    display: "inline-block",
                  }}
                />
              )}
              {s.value}
            </div>
          </div>
        ))}
      </div>

      {/* Tagline */}
      <div
        style={{
          position: "absolute",
          bottom: isStory ? 120 : 65,
          left: 40,
          right: 40,
          textAlign: "center",
          fontSize: isStory ? 13 : 11,
          color: "rgba(245,243,255,0.75)",
          lineHeight: 1.4,
        }}
      >
        {prediction.oneLiner}
      </div>

      {/* Footer brand strip */}
      <div
        style={{
          position: "absolute",
          bottom: 40,
          left: 40,
          right: 40,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          letterSpacing: "0.3em",
          fontSize: 10,
          textTransform: "uppercase",
          color: prediction.accent,
          borderTop: `1px solid ${prediction.accent}44`,
          paddingTop: 14,
          fontWeight: 600,
        }}
      >
        <span>THIS IS MY 2027.</span>
        <span>fateframe</span>
      </div>
    </div>
  );
});

export default PosterCanvas;
