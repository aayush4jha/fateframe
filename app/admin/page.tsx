"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { LogOut, RefreshCw, Download } from "lucide-react";

type AdminStats = {
  overview: {
    totalVisitors: number;
    totalPredictions: number;
    totalExports: number;
    totalShares: number;
    visitors24h: number;
    predictions24h: number;
    exports24h: number;
    liveNow: number;
    cameraAllowed: number;
    cameraDenied: number;
  };
  predsByArchetype: Record<string, number>;
  exportFlags: { withFace: number; withoutFace: number; story: number; square: number };
  countries: Record<string, number>;
  devices: Record<string, number>;
  hourly: Record<string, number>;
};

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<AdminStats | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const r = await fetch("/api/admin/stats", { cache: "no-store" });
      if (r.status === 401) {
        setAuthed(false);
        return;
      }
      const d = await r.json();
      setStats(d);
      setAuthed(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const int = setInterval(load, 30_000);
    return () => clearInterval(int);
  }, []);

  const signIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const r = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (r.ok) {
      setAuthed(true);
      load();
    } else if (r.status === 503) {
      setError("ADMIN_PASSWORD not configured on the server.");
    } else {
      setError("Wrong password.");
    }
  };

  const signOut = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthed(false);
    setStats(null);
  };

  if (!authed) {
    return (
      <main className="min-h-screen flex items-center justify-center px-4">
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={signIn}
          className="glass-strong rounded-3xl p-8 w-full max-w-sm"
        >
          <h1 className="serif text-3xl mb-1">
            <span className="gold-text">Admin</span> Access
          </h1>
          <p className="text-xs text-violet-200/60 uppercase tracking-[0.25em] mb-6">
            FATEFRAME Analytics
          </p>
          <input
            type="password"
            autoFocus
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full px-4 py-3 rounded-xl bg-midnight-900 border border-violet-glow/30 text-violet-50 placeholder-violet-200/30 mb-4 outline-none focus:border-gold-400"
          />
          {error && <p className="text-xs text-red-300 mb-3">{error}</p>}
          <button type="submit" className="btn-primary w-full">
            Enter
          </button>
        </motion.form>
      </main>
    );
  }

  if (!stats) {
    return (
      <main className="min-h-screen flex items-center justify-center text-violet-200">
        Loading…
      </main>
    );
  }

  const topArchs = Object.entries(stats.predsByArchetype)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);
  const topCountries = Object.entries(stats.countries)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15);
  const maxArch = Math.max(1, ...topArchs.map(([, n]) => n));
  const maxCountry = Math.max(1, ...topCountries.map(([, n]) => n));

  const hourlyEntries = Object.entries(stats.hourly).sort(([a], [b]) => a.localeCompare(b));
  const maxHourly = Math.max(1, ...hourlyEntries.map(([, n]) => n));

  const expRate =
    stats.overview.totalPredictions > 0
      ? (stats.overview.totalExports / stats.overview.totalPredictions) * 100
      : 0;
  const predRate =
    stats.overview.totalVisitors > 0
      ? (stats.overview.totalPredictions / stats.overview.totalVisitors) * 100
      : 0;

  return (
    <main className="min-h-screen px-4 py-8 max-w-7xl mx-auto">
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="serif text-3xl sm:text-4xl">
            <span className="gold-text">FATEFRAME</span> Admin
          </h1>
          <p className="text-xs text-violet-200/50 uppercase tracking-[0.2em]">
            Live every 30s · Last refresh now
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={load} className="btn-secondary text-xs" disabled={loading}>
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
          <button onClick={signOut} className="btn-secondary text-xs">
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </div>
      </header>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
        <Metric label="Visitors (all time)" value={stats.overview.totalVisitors} />
        <Metric label="Predictions" value={stats.overview.totalPredictions} />
        <Metric label="Exports (success)" value={stats.overview.totalExports} />
        <Metric label="Shares" value={stats.overview.totalShares} />
        <Metric label="Live now" value={stats.overview.liveNow} accent />
        <Metric label="Visitors 24h" value={stats.overview.visitors24h} />
        <Metric label="Predictions 24h" value={stats.overview.predictions24h} />
        <Metric label="Exports 24h" value={stats.overview.exports24h} />
      </section>

      <section className="grid lg:grid-cols-2 gap-6 mb-8">
        <Panel title="Conversion Funnel">
          <div className="space-y-3 text-sm">
            <Funnel label="Visitor → Prediction" pct={predRate} />
            <Funnel label="Prediction → Export" pct={expRate} />
          </div>
        </Panel>

        <Panel title="Camera Consent">
          <div className="grid grid-cols-2 gap-3">
            <SmallStat label="Allowed" value={stats.overview.cameraAllowed} tint="#86efac" />
            <SmallStat label="Denied" value={stats.overview.cameraDenied} tint="#fda4af" />
          </div>
        </Panel>
      </section>

      <section className="grid lg:grid-cols-2 gap-6 mb-8">
        <Panel title="Export Breakdown">
          <div className="grid grid-cols-2 gap-3">
            <SmallStat label="With face" value={stats.exportFlags.withFace} tint="#fbbf24" />
            <SmallStat label="Without face" value={stats.exportFlags.withoutFace} tint="#c4b5fd" />
            <SmallStat label="Story 1080×1920" value={stats.exportFlags.story} tint="#a855f7" />
            <SmallStat label="Square 1080×1080" value={stats.exportFlags.square} tint="#60a5fa" />
          </div>
        </Panel>

        <Panel title="Device">
          <div className="space-y-2">
            {Object.entries(stats.devices).map(([d, n]) => (
              <BarRow key={d} label={d} value={n} max={Math.max(1, ...Object.values(stats.devices))} />
            ))}
          </div>
        </Panel>
      </section>

      <section className="grid lg:grid-cols-2 gap-6 mb-8">
        <Panel title="Top Archetypes (24h)">
          {topArchs.length === 0 ? (
            <p className="text-sm text-violet-200/60">No predictions yet.</p>
          ) : (
            <div className="space-y-2">
              {topArchs.map(([a, n]) => (
                <BarRow key={a} label={a} value={n} max={maxArch} />
              ))}
            </div>
          )}
        </Panel>

        <Panel title="Top Countries">
          {topCountries.length === 0 ? (
            <p className="text-sm text-violet-200/60">No sessions yet.</p>
          ) : (
            <div className="space-y-2">
              {topCountries.map(([c, n]) => (
                <BarRow key={c} label={c} value={n} max={maxCountry} />
              ))}
            </div>
          )}
        </Panel>
      </section>

      <section className="mb-8">
        <Panel title="Landing Visits — Last 24 hours">
          {hourlyEntries.length === 0 ? (
            <p className="text-sm text-violet-200/60">No data in the last 24 hours.</p>
          ) : (
            <div className="flex items-end gap-1 h-32">
              {hourlyEntries.map(([h, n]) => (
                <div
                  key={h}
                  className="flex-1 rounded-t"
                  title={`${new Date(h).toLocaleString()} — ${n}`}
                  style={{
                    height: `${(n / maxHourly) * 100}%`,
                    minHeight: 3,
                    background: "linear-gradient(180deg, #d4af37, #8b5cf6)",
                  }}
                />
              ))}
            </div>
          )}
        </Panel>
      </section>

      <section>
        <Panel title="Download CSV">
          <div className="flex flex-wrap gap-2">
            {[
              "anonymous_sessions",
              "visitor_events",
              "prediction_events",
              "export_events",
              "share_events",
            ].map((t) => (
              <a key={t} className="btn-secondary text-xs" href={`/api/admin/export?table=${t}`}>
                <Download className="w-4 h-4" /> {t}
              </a>
            ))}
          </div>
        </Panel>
      </section>
    </main>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="glass rounded-3xl p-5">
      <h2 className="text-xs uppercase tracking-[0.25em] text-violet-200/70 mb-4">{title}</h2>
      {children}
    </div>
  );
}

function Metric({ label, value, accent }: { label: string; value: number; accent?: boolean }) {
  return (
    <div className={`glass rounded-2xl p-4 ${accent ? "ring-1 ring-gold-400/40" : ""}`}>
      <div className="text-[0.6rem] uppercase tracking-[0.25em] text-violet-200/60 mb-1">{label}</div>
      <div className={`text-2xl font-semibold tabular-nums ${accent ? "gold-text" : "text-violet-50"}`}>
        {value.toLocaleString()}
      </div>
    </div>
  );
}

function SmallStat({ label, value, tint }: { label: string; value: number; tint: string }) {
  return (
    <div className="rounded-xl p-3 bg-midnight-900/60 border border-white/5">
      <div className="text-[0.6rem] uppercase tracking-[0.2em] text-violet-200/60 mb-1">{label}</div>
      <div className="text-xl font-semibold tabular-nums" style={{ color: tint }}>
        {value.toLocaleString()}
      </div>
    </div>
  );
}

function Funnel({ label, pct }: { label: string; pct: number }) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1 text-violet-200/70">
        <span>{label}</span>
        <span className="tabular-nums">{pct.toFixed(1)}%</span>
      </div>
      <div className="h-2 bg-midnight-900 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full"
          style={{
            width: `${Math.min(100, pct)}%`,
            background: "linear-gradient(90deg, #d4af37, #a855f7)",
          }}
        />
      </div>
    </div>
  );
}

function BarRow({ label, value, max }: { label: string; value: number; max: number }) {
  const pct = (value / max) * 100;
  return (
    <div>
      <div className="flex justify-between text-xs mb-1 text-violet-100/80">
        <span className="truncate">{label}</span>
        <span className="tabular-nums text-violet-200/70">{value.toLocaleString()}</span>
      </div>
      <div className="h-1.5 bg-midnight-900 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full"
          style={{
            width: `${pct}%`,
            background: "linear-gradient(90deg, #8b5cf6, #d4af37)",
          }}
        />
      </div>
    </div>
  );
}
