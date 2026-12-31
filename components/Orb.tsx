"use client";

import { motion } from "framer-motion";

export default function Orb() {
  return (
    <div className="relative w-64 h-64 sm:w-80 sm:h-80 mx-auto">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
        className="absolute inset-0 rounded-full"
        style={{
          background:
            "conic-gradient(from 0deg, rgba(212,175,55,0.3), rgba(168,85,247,0.6), rgba(212,175,55,0.3))",
          filter: "blur(40px)",
        }}
      />
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
        className="absolute inset-6 rounded-full"
        style={{
          background:
            "conic-gradient(from 90deg, rgba(139,92,246,0.5), rgba(212,175,55,0.4), rgba(76,29,149,0.6))",
          filter: "blur(30px)",
        }}
      />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-full glass-strong flex items-center justify-center">
          <span className="serif text-5xl sm:text-6xl gold-text font-semibold">27</span>
        </div>
      </div>
      <motion.div
        animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.9, 0.5] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        className="absolute inset-0 rounded-full border border-gold-400/40"
      />
    </div>
  );
}
