"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { toPng } from "html-to-image";
import { ArrowLeft, Download, User, UserX, RotateCw, Camera, CameraOff } from "lucide-react";
import ScanOverlay from "@/components/ScanOverlay";
import PosterCanvas from "@/components/PosterCanvas";
import ShareBar from "@/components/ShareBar";
import { generatePrediction, type Prediction } from "@/lib/predictions";
import { track } from "@/lib/analytics";

type Stage = "intro" | "camera" | "scanning" | "reveal";

const MESSAGES = [
  "CONNECTING TO YOUR 2027...",
  "SCANNING THE POSSIBILITIES...",
  "YOUR FUTURE IS TAKING SHAPE...",
  "THE REVEAL IS READY.",
];

export default function Experience() {
  const [stage, setStage] = useState<Stage>("intro");
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [selfie, setSelfie] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [withFace, setWithFace] = useState(true);
  const [format, setFormat] = useState<"story" | "square">("story");
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const posterRef = useRef<HTMLDivElement>(null);
  const startedAt = useRef<number>(Date.now());

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => stopCamera, [stopCamera]);

  const startCamera = useCallback(async () => {
    track.cameraPromptShown();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 720 }, height: { ideal: 960 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      track.cameraAllowed();
      setCameraError(null);
      beginScan(true);
    } catch (e) {
      track.cameraDenied();
      setCameraError("Camera unavailable — don't worry, your 2027 is still here.");
      beginScan(false);
    }
  }, []);

  const captureSelfie = useCallback(() => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return null;
    const canvas = document.createElement("canvas");
    const size = Math.min(video.videoWidth, video.videoHeight);
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const sx = (video.videoWidth - size) / 2;
    const sy = (video.videoHeight - size) / 2;
    // Mirror the selfie
    ctx.translate(size, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, sx, sy, size, size, 0, 0, size, size);
    return canvas.toDataURL("image/jpeg", 0.9);
  }, []);

  const [scanMsgIdx, setScanMsgIdx] = useState(0);
  const [countdown, setCountdown] = useState<number | null>(null);

  const beginScan = useCallback(
    (hasCamera: boolean) => {
      setStage("scanning");
      startedAt.current = Date.now();

      // Cycle messages every ~1.1s
      let idx = 0;
      setScanMsgIdx(0);
      const msgInt = setInterval(() => {
        idx++;
        if (idx >= MESSAGES.length) {
          clearInterval(msgInt);
          return;
        }
        setScanMsgIdx(idx);
      }, 1200);

      // Countdown starts around 2.5s in
      setTimeout(() => {
        setCountdown(3);
        const cdInt = setInterval(() => {
          setCountdown((c) => {
            if (c === null || c <= 1) {
              clearInterval(cdInt);
              return null;
            }
            return c - 1;
          });
        }, 1000);
      }, 2400);

      // Capture selfie near end of scan, then reveal
      setTimeout(() => {
        if (hasCamera) {
          const dataUrl = captureSelfie();
          if (dataUrl) setSelfie(dataUrl);
        }
      }, 5500);

      setTimeout(() => {
        const p = generatePrediction(crypto.randomUUID());
        setPrediction(p);
        setStage("reveal");
        clearInterval(msgInt);
        stopCamera();
        track.reveal(p.id, Date.now() - startedAt.current);
      }, 6000);
    },
    [captureSelfie, stopCamera]
  );

  const beginExperience = useCallback(() => {
    setStage("camera");
    // Brief frame so the user sees camera opens, then permission prompt
    setTimeout(() => startCamera(), 400);
  }, [startCamera]);

  const skipCamera = useCallback(() => {
    track.cameraDenied();
    beginScan(false);
  }, [beginScan]);

  const regenerate = () => {
    const p = generatePrediction(crypto.randomUUID());
    setPrediction(p);
    setPosterUrl(null);
  };

  const exportPoster = async (nextWithFace: boolean, nextFormat: "story" | "square") => {
    if (!prediction) return;
    setWithFace(nextWithFace);
    setFormat(nextFormat);
    track.exportClick(prediction.id, nextWithFace, nextFormat);
    setExporting(true);

    // Wait a frame so PosterCanvas re-renders with new props
    await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 60)));

    try {
      const node = posterRef.current;
      if (!node) throw new Error("no-node");
      const pixelRatio = nextFormat === "story" ? 2 : 2; // 540 -> 1080
      const dataUrl = await toPng(node, {
        pixelRatio,
        cacheBust: true,
        backgroundColor: "#05030d",
      });
      setPosterUrl(dataUrl);

      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `fateframe-${prediction.id}-${nextFormat}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      track.exportSuccess(prediction.id, nextWithFace, nextFormat);
    } catch (e) {
      track.exportFailed(prediction.id, nextWithFace, nextFormat);
    } finally {
      setExporting(false);
    }
  };

  return (
    <main className="relative min-h-screen px-4 py-6 sm:py-10 flex flex-col items-center">
      <div className="w-full max-w-5xl flex items-center justify-between mb-6 sm:mb-10">
        <Link
          href="/"
          onClick={stopCamera}
          className="flex items-center gap-2 text-xs sm:text-sm text-violet-200/70 hover:text-violet-100 transition-colors tracking-[0.2em] uppercase"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>
        <span className="tracking-[0.3em] text-xs sm:text-sm font-semibold text-violet-100/80">
          FATEFRAME
        </span>
      </div>

      <AnimatePresence mode="wait">
        {stage === "intro" && (
          <motion.section
            key="intro"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-col items-center text-center max-w-xl mx-auto py-10"
          >
            <h2 className="serif text-4xl sm:text-5xl mb-5">
              Ready to <span className="gold-text italic">meet</span> your 2027?
            </h2>
            <p className="text-violet-100/75 mb-8 leading-relaxed">
              We'll open your front-facing camera and run a short cinematic scan.
              Nothing is uploaded — your photo stays on your device.
            </p>
            <div className="flex flex-col gap-3 w-full sm:w-auto">
              <button onClick={beginExperience} className="btn-primary">
                <Camera className="w-5 h-5" /> OPEN CAMERA
              </button>
              <button onClick={skipCamera} className="btn-secondary">
                <CameraOff className="w-4 h-4" /> Reveal without camera
              </button>
            </div>
          </motion.section>
        )}

        {(stage === "camera" || stage === "scanning") && (
          <motion.section
            key="camera"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            className="w-full max-w-md mx-auto"
          >
            <div
              className="scan-frame relative bg-midnight-900"
              style={{ aspectRatio: "3/4", maxHeight: "72vh" }}
            >
              {!cameraError ? (
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className="absolute inset-0 w-full h-full object-cover"
                  style={{ transform: "scaleX(-1)" }}
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center px-6">
                    <CameraOff className="w-10 h-10 mx-auto mb-3 text-violet-300" />
                    <p className="text-violet-100/80 text-sm">{cameraError}</p>
                  </div>
                </div>
              )}
              {stage === "scanning" && (
                <ScanOverlay message={MESSAGES[scanMsgIdx]} countdown={countdown} />
              )}
            </div>
            <p className="text-center text-xs text-violet-200/50 tracking-[0.2em] mt-4 uppercase">
              For entertainment only
            </p>
          </motion.section>
        )}

        {stage === "reveal" && prediction && (
          <motion.section
            key="reveal"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="w-full max-w-5xl mx-auto"
          >
            <RevealView
              prediction={prediction}
              selfie={selfie}
              exporting={exporting}
              withFace={withFace}
              format={format}
              onExport={exportPoster}
              onRegenerate={regenerate}
              posterRef={posterRef}
              posterUrl={posterUrl}
            />
          </motion.section>
        )}
      </AnimatePresence>
    </main>
  );
}

function RevealView({
  prediction,
  selfie,
  exporting,
  withFace,
  format,
  onExport,
  onRegenerate,
  posterRef,
  posterUrl,
}: {
  prediction: Prediction;
  selfie: string | null;
  exporting: boolean;
  withFace: boolean;
  format: "story" | "square";
  onExport: (withFace: boolean, format: "story" | "square") => void;
  onRegenerate: () => void;
  posterRef: React.RefObject<HTMLDivElement>;
  posterUrl: string | null;
}) {
  return (
    <div className="grid md:grid-cols-[1fr_auto] gap-8 items-start">
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-[0.65rem] uppercase tracking-[0.25em] text-violet-200"
        >
          <span
            className="w-2 h-2 rounded-full"
            style={{ background: prediction.accent, boxShadow: `0 0 10px ${prediction.accent}` }}
          />
          Your 2027 Archetype
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="serif text-4xl sm:text-6xl leading-[1.05]"
        >
          <span
            style={{
              background: `linear-gradient(135deg, ${prediction.accent}, #fff)`,
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            {prediction.archetype}
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="serif italic text-xl sm:text-2xl text-violet-100"
        >
          &ldquo;{prediction.headline}&rdquo;
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-violet-100/70 max-w-xl"
        >
          {prediction.tagline}
        </motion.p>

        <motion.ul
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="space-y-3"
        >
          {prediction.predictions.map((p, i) => (
            <li key={i} className="flex items-start gap-3 glass rounded-2xl p-3 sm:p-4">
              <span
                className="w-7 h-7 shrink-0 rounded-full flex items-center justify-center text-xs font-bold text-midnight-950"
                style={{ background: prediction.accent }}
              >
                {i + 1}
              </span>
              <span className="text-sm sm:text-base text-violet-50/90 leading-relaxed">{p}</span>
            </li>
          ))}
        </motion.ul>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="grid sm:grid-cols-3 gap-3"
        >
          <Facet label="Career" text={prediction.career} />
          <Facet label="Love" text={prediction.love} />
          <Facet label="Adventure" text={prediction.adventure} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="grid grid-cols-3 gap-3"
        >
          <Stat label="Lucky Color" value={prediction.luckyColor} swatch={prediction.luckyColorHex} />
          <Stat label="Lucky Number" value={String(prediction.luckyNumber)} />
          <Stat label="Element" value={prediction.element} />
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="serif italic text-lg text-gold-300"
        >
          {prediction.oneLiner}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="space-y-4"
        >
          <div className="text-xs uppercase tracking-[0.25em] text-violet-200/70">
            Export Your Poster
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => onExport(true, "story")}
              disabled={exporting || !selfie}
              className="btn-primary text-xs sm:text-sm disabled:opacity-40 disabled:cursor-not-allowed"
              title={!selfie ? "Camera was off — try 'Without face'" : ""}
            >
              <User className="w-4 h-4" /> With Face
            </button>
            <button
              onClick={() => onExport(false, "story")}
              disabled={exporting}
              className="btn-secondary text-xs sm:text-sm disabled:opacity-40"
            >
              <UserX className="w-4 h-4" /> Without Face
            </button>
          </div>
          <div className="flex gap-2 text-xs">
            <button
              onClick={() => onExport(withFace, "story")}
              disabled={exporting}
              className="flex-1 rounded-xl py-2 glass hover:bg-violet-glow/15 transition"
            >
              <Download className="inline w-3.5 h-3.5 mr-1" /> Story 1080×1920
            </button>
            <button
              onClick={() => onExport(withFace, "square")}
              disabled={exporting}
              className="flex-1 rounded-xl py-2 glass hover:bg-violet-glow/15 transition"
            >
              <Download className="inline w-3.5 h-3.5 mr-1" /> Square 1080×1080
            </button>
          </div>

          <div className="text-xs uppercase tracking-[0.25em] text-violet-200/70 pt-2">
            Share Everywhere
          </div>
          <ShareBar archetypeId={prediction.id} posterUrl={posterUrl} />

          <button
            onClick={onRegenerate}
            className="w-full btn-secondary text-xs mt-2"
          >
            <RotateCw className="w-4 h-4" /> Try a different archetype
          </button>
        </motion.div>
      </div>

      {/* Visible desktop preview (scaled) */}
      <div className="hidden md:block relative">
        <div className="sticky top-6 scan-frame" style={{ transform: "scale(0.7)", transformOrigin: "top right" }}>
          <PosterCanvas
            prediction={prediction}
            selfieDataUrl={selfie}
            format={format}
            withFace={withFace}
          />
        </div>
      </div>

      {/* Hidden off-screen poster for rasterisation (ref'd) */}
      <div
        aria-hidden
        style={{
          position: "fixed",
          left: -9999,
          top: -9999,
          pointerEvents: "none",
          opacity: 0,
        }}
      >
        <PosterCanvas
          ref={posterRef}
          prediction={prediction}
          selfieDataUrl={selfie}
          format={format}
          withFace={withFace}
        />
      </div>
    </div>
  );
}

function Facet({ label, text }: { label: string; text: string }) {
  return (
    <div className="glass rounded-2xl p-3 sm:p-4">
      <div className="text-[0.65rem] uppercase tracking-[0.25em] text-violet-200/70 mb-1.5">
        {label}
      </div>
      <div className="text-sm text-violet-50/90 leading-snug">{text}</div>
    </div>
  );
}

function Stat({ label, value, swatch }: { label: string; value: string; swatch?: string }) {
  return (
    <div className="glass rounded-2xl p-3 text-center">
      <div className="text-[0.6rem] uppercase tracking-[0.25em] text-violet-200/70 mb-1">
        {label}
      </div>
      <div className="font-semibold text-violet-50 flex items-center justify-center gap-1.5 text-sm">
        {swatch && (
          <span
            className="inline-block w-3 h-3 rounded-full"
            style={{ background: swatch, boxShadow: `0 0 10px ${swatch}` }}
          />
        )}
        {value}
      </div>
    </div>
  );
}
