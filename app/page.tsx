"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect } from "react";
import { ArrowRight, Sparkles, Camera } from "lucide-react";
import LiveCounter from "@/components/LiveCounter";
import Orb from "@/components/Orb";
import { track } from "@/lib/analytics";

export default function Landing() {
  useEffect(() => {
    track.landing();
  }, []);

  return (
    <main className="relative min-h-screen flex flex-col items-center justify-between px-5 py-8 sm:py-14 overflow-hidden">
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-6xl flex items-center justify-between"
      >
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-gold-400 to-violet-electric flex items-center justify-center font-bold text-midnight-950 text-sm">
            F
          </div>
          <span className="tracking-[0.3em] text-sm font-semibold text-violet-100/80">
            FATEFRAME
          </span>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-violet-200/50">
          <Sparkles className="w-3 h-3" />
          New Year 2027 Edition
        </div>
      </motion.header>

      <div className="flex-1 flex flex-col items-center justify-center text-center w-full max-w-4xl py-10 sm:py-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1 }}
          className="mb-8 sm:mb-12"
        >
          <Orb />
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-[0.65rem] sm:text-xs uppercase tracking-[0.25em] text-violet-200 mb-5 sm:mb-6"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-gold-400 animate-pulse" />
          Jan 1, 2027 · Live Globally
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.4 }}
          className="serif text-5xl sm:text-7xl md:text-8xl leading-[0.95] mb-5 sm:mb-6"
        >
          Your <span className="gold-text italic">2027</span>
          <br />
          Is <span className="violet-text">Waiting.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.6 }}
          className="text-base sm:text-lg text-violet-100/75 max-w-xl mx-auto mb-8 sm:mb-10 leading-relaxed"
        >
          Ready to discover what the universe might have planned for you?
          Face the camera, let the stars align, and meet your 2027.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.8 }}
          className="flex flex-col items-center gap-4 mb-10 sm:mb-14"
        >
          <Link href="/experience" className="btn-primary text-sm sm:text-base">
            <Camera className="w-5 h-5" />
            REVEAL MY 2027
            <ArrowRight className="w-5 h-5" />
          </Link>
          <span className="text-xs text-violet-200/50 tracking-wider">
            No sign-up · No data stored · ~20 seconds
          </span>
        </motion.div>

        <LiveCounter />
      </div>

      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1 }}
        className="w-full max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-3 text-[0.65rem] sm:text-xs uppercase tracking-[0.25em] text-violet-200/40"
      >
        <span>For Entertainment Only · Not a Real Prediction</span>
        <span>© FATEFRAME 2027</span>
      </motion.footer>
    </main>
  );
}
