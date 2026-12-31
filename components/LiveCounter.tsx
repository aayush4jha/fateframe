"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

type Stats = { visitors: number; predictions: number; exports: number; shares: number };

const INITIAL: Stats = { visitors: 0, predictions: 0, exports: 0, shares: 0 };

export default function LiveCounter() {
  const [stats, setStats] = useState<Stats>(INITIAL);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let alive = true;
    const fetchIt = async () => {
      try {
        const r = await fetch("/api/stats", { cache: "no-store" });
        const d = await r.json();
        if (!alive) return;
        setStats({
          visitors: d.visitors ?? 0,
          predictions: d.predictions ?? 0,
          exports: d.exports ?? 0,
          shares: d.shares ?? 0,
        });
        setLoaded(true);
      } catch {
        setLoaded(true);
      }
    };
    fetchIt();
    const id = setInterval(fetchIt, 15_000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  const items = [
    { label: "Visitors", value: stats.visitors },
    { label: "Predictions", value: stats.predictions },
    { label: "Posters Exported", value: stats.exports },
    { label: "Shares Initiated", value: stats.shares },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: loaded ? 1 : 0.4, y: 0 }}
      transition={{ duration: 0.8, delay: 0.4 }}
      className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 w-full max-w-3xl mx-auto"
    >
      {items.map((it) => (
        <div
          key={it.label}
          className="glass rounded-2xl px-4 py-3 text-center"
        >
          <div className="text-xl sm:text-2xl font-semibold tabular-nums gold-text">
            {it.value.toLocaleString()}
          </div>
          <div className="text-[0.6rem] sm:text-xs uppercase tracking-[0.2em] text-violet-200/70 mt-1">
            {it.label}
          </div>
        </div>
      ))}
    </motion.div>
  );
}
