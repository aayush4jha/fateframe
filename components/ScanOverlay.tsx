"use client";

import { motion } from "framer-motion";

export default function ScanOverlay({ message, countdown }: { message: string; countdown: number | null }) {
  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Corner brackets */}
      <div className="corner corner-tl" />
      <div className="corner corner-tr" />
      <div className="corner corner-bl" />
      <div className="corner corner-br" />

      {/* Horizontal scan line */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="scan-line animate-scan-vertical" />
      </div>

      {/* Facial outline ellipse */}
      <svg
        className="absolute inset-0 w-full h-full"
        viewBox="0 0 400 600"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden
      >
        <defs>
          <linearGradient id="faceGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#d4af37" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#a855f7" stopOpacity="0.9" />
          </linearGradient>
        </defs>
        <ellipse
          cx="200"
          cy="260"
          rx="110"
          ry="150"
          fill="none"
          stroke="url(#faceGrad)"
          strokeWidth="1.5"
          strokeDasharray="8 10"
          className="animate-pulse-glow"
          style={{ filter: "drop-shadow(0 0 8px rgba(168,85,247,0.7))" }}
        />
        <ellipse
          cx="200"
          cy="260"
          rx="80"
          ry="110"
          fill="none"
          stroke="rgba(212,175,55,0.3)"
          strokeWidth="1"
          strokeDasharray="4 8"
        />
      </svg>

      {/* Countdown */}
      {countdown !== null && countdown > 0 && (
        <motion.div
          key={countdown}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 1.4, opacity: 0 }}
          className="absolute inset-0 flex items-center justify-center"
        >
          <div className="serif text-[8rem] sm:text-[10rem] gold-text font-semibold leading-none">
            {countdown}
          </div>
        </motion.div>
      )}

      {/* Message */}
      <div className="absolute bottom-6 left-0 right-0 text-center px-4">
        <motion.p
          key={message}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-sm sm:text-base tracking-[0.3em] uppercase text-violet-100 font-medium"
          style={{ textShadow: "0 0 20px rgba(139,92,246,0.9)" }}
        >
          {message}
        </motion.p>
      </div>
    </div>
  );
}
