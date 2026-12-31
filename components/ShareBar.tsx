"use client";

import {
  Copy,
  Share2,
  MessageCircle,
  Instagram,
  Facebook,
  Twitter,
  Check,
  Download,
  Loader2,
} from "lucide-react";
import { useCallback, useState } from "react";
import { track } from "@/lib/analytics";

type Props = {
  archetypeId: string;
  rasterisePoster: () => Promise<Blob | null>;
};

const SHARE_TEXT =
  "I just discovered what my 2027 might look like! What's yours? Find out on FATEFRAME.";

export default function ShareBar({ archetypeId, rasterisePoster }: Props) {
  const [busy, setBusy] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  };

  const shareUrl =
    typeof window !== "undefined" ? `${window.location.origin}/?from=${archetypeId}` : "/";

  const getFile = useCallback(async (): Promise<File | null> => {
    const blob = await rasterisePoster();
    if (!blob) return null;
    return new File([blob], `fateframe-${archetypeId}.png`, { type: "image/png" });
  }, [rasterisePoster, archetypeId]);

  const downloadFile = (file: File) => {
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  // Mobile share: opens the system sheet with the actual image file. User can
  // pick WhatsApp, Instagram, Messages, Telegram, etc., and the image is sent
  // directly to that app — in a chat, as a story, as a tweet composer, etc.
  const nativeShareImage = async (channel: string): Promise<boolean> => {
    track.shareAttempt(channel, archetypeId);
    const file = await getFile();
    if (!file) return false;

    const payload: ShareData = { title: "FATEFRAME", text: SHARE_TEXT };
    const canFiles =
      typeof navigator !== "undefined" &&
      typeof navigator.canShare === "function" &&
      navigator.canShare({ files: [file] });

    if (canFiles && typeof navigator.share === "function") {
      try {
        await navigator.share({ ...payload, files: [file] });
        track.shareConfirm(channel, archetypeId);
        return true;
      } catch (e) {
        // User dismissed — not a real failure.
        return true;
      }
    }

    // Desktop / unsupported browsers: hand them the file and tell them.
    downloadFile(file);
    try {
      await navigator.clipboard?.writeText(`${SHARE_TEXT} ${shareUrl}`);
    } catch {}
    return false;
  };

  const handle = async (channel: string, fallback?: () => void) => {
    setBusy(channel);
    try {
      const ok = await nativeShareImage(channel);
      if (!ok) {
        if (fallback) {
          fallback();
        } else {
          showToast(
            "Image downloaded. Open your app and attach it — your caption is on your clipboard."
          );
        }
      }
    } finally {
      setBusy(null);
    }
  };

  const copyLink = async () => {
    track.shareAttempt("copy_link", archetypeId);
    try {
      await navigator.clipboard.writeText(`${SHARE_TEXT} ${shareUrl}`);
      setCopied(true);
      track.shareConfirm("copy_link", archetypeId);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast("Clipboard unavailable in this browser.");
    }
  };

  const downloadOnly = async () => {
    track.shareAttempt("download", archetypeId);
    setBusy("download");
    try {
      const file = await getFile();
      if (!file) {
        showToast("Could not generate the image. Try the Export buttons above.");
        return;
      }
      downloadFile(file);
      track.shareConfirm("download", archetypeId);
    } finally {
      setBusy(null);
    }
  };

  // Desktop fallbacks per platform: open the platform (user attaches the
  // downloaded image themselves).
  const openInNewTab = (url: string) => {
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const whatsappDesktop = () =>
    openInNewTab(`https://web.whatsapp.com/send?text=${encodeURIComponent(SHARE_TEXT)}`);
  const instagramDesktop = () => openInNewTab("https://www.instagram.com/");
  const facebookDesktop = () =>
    openInNewTab(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`);
  const xDesktop = () =>
    openInNewTab(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(SHARE_TEXT)}&url=${encodeURIComponent(shareUrl)}`
    );

  const platform = (
    key: string,
    label: string,
    Icon: React.ElementType,
    iconColor: string,
    fallback?: () => void
  ) => (
    <button
      disabled={!!busy}
      onClick={() => handle(key, fallback)}
      className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl glass hover:bg-violet-glow/10 transition-colors text-xs text-violet-100/85 disabled:opacity-60"
      aria-label={`Share to ${label}`}
    >
      {busy === key ? (
        <Loader2 className="w-5 h-5 animate-spin" />
      ) : (
        <Icon className="w-5 h-5" style={{ color: iconColor }} />
      )}
      <span>{label}</span>
    </button>
  );

  return (
    <div className="space-y-3">
      <button
        disabled={!!busy}
        onClick={() => handle("native")}
        className="btn-primary w-full text-sm disabled:opacity-60"
      >
        {busy === "native" ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" /> PREPARING IMAGE…
          </>
        ) : (
          <>
            <Share2 className="w-5 h-5" /> SHARE MY POSTER
          </>
        )}
      </button>

      <div className="grid grid-cols-4 gap-2 sm:gap-3">
        {platform("whatsapp", "WhatsApp", MessageCircle, "#34d399", whatsappDesktop)}
        {platform("instagram", "Instagram", Instagram, "#f9a8d4", instagramDesktop)}
        {platform("facebook", "Facebook", Facebook, "#93c5fd", facebookDesktop)}
        {platform("twitter", "X", Twitter, "#e2e8f0", xDesktop)}
      </div>

      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        <button
          disabled={!!busy}
          onClick={downloadOnly}
          className="flex items-center justify-center gap-2 p-3 rounded-2xl glass hover:bg-violet-glow/10 text-xs text-violet-100/85 disabled:opacity-60"
        >
          {busy === "download" ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Download className="w-4 h-4" />
          )}
          Download image
        </button>
        <button
          onClick={copyLink}
          className="flex items-center justify-center gap-2 p-3 rounded-2xl glass hover:bg-violet-glow/10 text-xs text-violet-100/85"
        >
          {copied ? <Check className="w-4 h-4 text-gold-400" /> : <Copy className="w-4 h-4" />}
          {copied ? "Link copied" : "Copy link"}
        </button>
      </div>

      {toast && (
        <div className="text-[0.7rem] text-center text-violet-200/80 bg-midnight-900/70 border border-white/10 rounded-xl px-3 py-2 leading-snug">
          {toast}
        </div>
      )}
    </div>
  );
}
