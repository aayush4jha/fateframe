"use client";

import { forwardRef } from "react";
import type { Prediction } from "@/lib/predictions";

type Props = {
  prediction: Prediction;
  selfieDataUrl: string | null;
  format: "story" | "square";
  withFace: boolean;
};

// Rendered as a real DOM node, then rasterised by html-to-image at 2x pixel
// density (540 → 1080 output).
const PosterCanvas = forwardRef<HTMLDivElement, Props>(function PosterCanvas(
  { prediction, selfieDataUrl, format, withFace },
  ref
) {
  const isStory = format === "story";
  const width = 540;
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

      {/* Header strip */}
      <div
        style={{
          position: "absolute",
          top: isStory ? 36 : 24,
          left: 36,
          right: 36,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          letterSpacing: "0.3em",
          fontSize: 10,
          color: "#c4b5fd",
          textTransform: "uppercase",
        }}
      >
        <span style={{ fontWeight: 700 }}>FATEFRAME</span>
        <span>2027</span>
      </div>

      {isStory ? (
        <StoryBody prediction={prediction} selfieDataUrl={selfieDataUrl} withFace={withFace} c1={c1} c2={c2} />
      ) : (
        <SquareBody prediction={prediction} selfieDataUrl={selfieDataUrl} withFace={withFace} c1={c1} c2={c2} />
      )}

      {/* Footer brand strip */}
      <div
        style={{
          position: "absolute",
          bottom: isStory ? 28 : 20,
          left: 36,
          right: 36,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          letterSpacing: "0.3em",
          fontSize: 9,
          textTransform: "uppercase",
          color: prediction.accent,
          borderTop: `1px solid ${prediction.accent}44`,
          paddingTop: 10,
          fontWeight: 600,
        }}
      >
        <span>THIS IS MY 2027.</span>
        <span>fateframe</span>
      </div>
    </div>
  );
});

function StoryBody({
  prediction,
  selfieDataUrl,
  withFace,
  c1,
  c2,
}: {
  prediction: Prediction;
  selfieDataUrl: string | null;
  withFace: boolean;
  c1: string;
  c2: string;
}) {
  return (
    <>
      {/* Photo / emblem */}
      <Portrait
        size={180}
        top={88}
        selfieDataUrl={selfieDataUrl}
        withFace={withFace}
        accent={prediction.accent}
        emoji={prediction.emoji}
        c1={c1}
        c2={c2}
      />

      {/* Archetype */}
      <div style={labelStyle(290)}>Your 2027 Archetype</div>
      <div style={archetypeStyle(314, 30)}>{prediction.archetype}</div>

      {/* Headline quote */}
      <div
        style={{
          position: "absolute",
          top: 388,
          left: 32,
          right: 32,
          textAlign: "center",
          fontFamily: "'Playfair Display', serif",
          fontStyle: "italic",
          fontSize: 19,
          lineHeight: 1.3,
          color: "#f5f3ff",
          opacity: 0.95,
        }}
      >
        &ldquo;{prediction.headline}&rdquo;
      </div>

      {/* Career / Love / Adventure */}
      <div
        style={{
          position: "absolute",
          top: 490,
          left: 32,
          right: 32,
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        <Facet label="Career" text={prediction.career} accent={prediction.accent} />
        <Facet label="Love" text={prediction.love} accent={prediction.accent} />
        <Facet label="Adventure" text={prediction.adventure} accent={prediction.accent} />
      </div>

      {/* Tagline */}
      <div
        style={{
          position: "absolute",
          bottom: 78,
          left: 36,
          right: 36,
          textAlign: "center",
          fontFamily: "'Playfair Display', serif",
          fontStyle: "italic",
          fontSize: 14,
          color: prediction.accent,
          lineHeight: 1.4,
        }}
      >
        {prediction.oneLiner}
      </div>
    </>
  );
}

function SquareBody({
  prediction,
  selfieDataUrl,
  withFace,
  c1,
  c2,
}: {
  prediction: Prediction;
  selfieDataUrl: string | null;
  withFace: boolean;
  c1: string;
  c2: string;
}) {
  return (
    <>
      <Portrait
        size={120}
        top={58}
        selfieDataUrl={selfieDataUrl}
        withFace={withFace}
        accent={prediction.accent}
        emoji={prediction.emoji}
        c1={c1}
        c2={c2}
      />

      <div style={labelStyle(192)}>Your 2027 Archetype</div>
      <div style={archetypeStyle(212, 22)}>{prediction.archetype}</div>

      <div
        style={{
          position: "absolute",
          top: 262,
          left: 28,
          right: 28,
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}
      >
        <Facet label="Career" text={prediction.career} accent={prediction.accent} compact />
        <Facet label="Love" text={prediction.love} accent={prediction.accent} compact />
        <Facet label="Adventure" text={prediction.adventure} accent={prediction.accent} compact />
      </div>
    </>
  );
}

function Portrait({
  size,
  top,
  selfieDataUrl,
  withFace,
  accent,
  emoji,
  c1,
  c2,
}: {
  size: number;
  top: number;
  selfieDataUrl: string | null;
  withFace: boolean;
  accent: string;
  emoji: string;
  c1: string;
  c2: string;
}) {
  const shell: React.CSSProperties = {
    position: "absolute",
    top,
    left: "50%",
    transform: "translateX(-50%)",
    width: size,
    height: size,
    borderRadius: "50%",
    overflow: "hidden",
    border: `3px solid ${accent}`,
    boxShadow: `0 0 36px ${c1}aa, 0 0 72px ${c2}66`,
  };
  if (withFace && selfieDataUrl) {
    return (
      <div style={shell}>
        <img src={selfieDataUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
    );
  }
  return (
    <div
      style={{
        ...shell,
        border: "none",
        background: `conic-gradient(from 0deg, ${c1}, ${c2}, ${c1})`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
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
          fontSize: size * 0.4,
          color: accent,
        }}
      >
        {emoji}
      </div>
    </div>
  );
}

function Facet({
  label,
  text,
  accent,
  compact,
}: {
  label: string;
  text: string;
  accent: string;
  compact?: boolean;
}) {
  return (
    <div
      style={{
        background: "rgba(255,255,255,0.05)",
        border: "1px solid rgba(255,255,255,0.12)",
        borderRadius: 14,
        padding: compact ? "8px 12px" : "10px 14px",
        display: "flex",
        alignItems: "flex-start",
        gap: 10,
      }}
    >
      <div
        style={{
          flexShrink: 0,
          minWidth: compact ? 56 : 72,
          fontSize: compact ? 8 : 9,
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          fontWeight: 700,
          color: accent,
          lineHeight: 1.6,
          paddingTop: 1,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: compact ? 10 : 12,
          lineHeight: 1.4,
          color: "#f5f3ff",
          opacity: 0.95,
        }}
      >
        {text}
      </div>
    </div>
  );
}

const labelStyle = (top: number): React.CSSProperties => ({
  position: "absolute",
  top,
  left: 32,
  right: 32,
  textAlign: "center",
  letterSpacing: "0.3em",
  fontSize: 10,
  color: "#c4b5fd",
  textTransform: "uppercase",
  fontWeight: 600,
});

const archetypeStyle = (top: number, fontSize: number): React.CSSProperties => ({
  position: "absolute",
  top,
  left: 24,
  right: 24,
  textAlign: "center",
  fontFamily: "'Playfair Display', serif",
  fontSize,
  lineHeight: 1.1,
  fontWeight: 700,
  background: "linear-gradient(135deg, #fff, #f0d070)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
  WebkitTextFillColor: "transparent",
});

export default PosterCanvas;
