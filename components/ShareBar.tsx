"use client";

import { Copy, Share2, MessageCircle, Instagram, Facebook, Twitter, Check } from "lucide-react";
import { useState } from "react";
import { track } from "@/lib/analytics";

export default function ShareBar({
  archetypeId,
  posterUrl,
}: {
  archetypeId: string;
  posterUrl: string | null;
}) {
  const [copied, setCopied] = useState(false);
  const shareText =
    "I just discovered what my 2027 might look like! What's yours? Find out on FATEFRAME.";
  const shareUrl =
    typeof window !== "undefined" ? `${window.location.origin}/?from=${archetypeId}` : "/";

  const openInNew = (url: string) => {
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const native = async () => {
    track.shareAttempt("native", archetypeId);
    try {
      if (navigator.share) {
        const files: File[] = [];
        if (posterUrl) {
          const r = await fetch(posterUrl);
          const blob = await r.blob();
          files.push(new File([blob], "fateframe-2027.png", { type: "image/png" }));
        }
        const payload: ShareData = { title: "FATEFRAME", text: shareText, url: shareUrl };
        if (files.length && navigator.canShare?.({ files })) payload.files = files;
        await navigator.share(payload);
        track.shareConfirm("native", archetypeId);
      } else {
        copyLink();
      }
    } catch {
      // user dismissed
    }
  };

  const copyLink = async () => {
    track.shareAttempt("copy_link", archetypeId);
    try {
      await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
      setCopied(true);
      track.shareConfirm("copy_link", archetypeId);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  const whatsapp = () => {
    track.shareAttempt("whatsapp", archetypeId);
    openInNew(`https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`);
  };
  const facebook = () => {
    track.shareAttempt("facebook", archetypeId);
    openInNew(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`
    );
  };
  const twitter = () => {
    track.shareAttempt("twitter", archetypeId);
    openInNew(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`
    );
  };
  const instagram = () => {
    track.shareAttempt("instagram", archetypeId);
    alert(
      "Instagram doesn't support direct image share from browsers. Your poster has been downloaded — upload it to your Story."
    );
  };

  const btn =
    "flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl glass hover:bg-violet-glow/10 transition-colors text-xs text-violet-100/85";

  return (
    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-3 w-full">
      <button onClick={native} className={btn} aria-label="Share">
        <Share2 className="w-5 h-5" />
        <span>Share</span>
      </button>
      <button onClick={whatsapp} className={btn} aria-label="WhatsApp">
        <MessageCircle className="w-5 h-5 text-emerald-300" />
        <span>WhatsApp</span>
      </button>
      <button onClick={instagram} className={btn} aria-label="Instagram">
        <Instagram className="w-5 h-5 text-pink-300" />
        <span>Instagram</span>
      </button>
      <button onClick={facebook} className={btn} aria-label="Facebook">
        <Facebook className="w-5 h-5 text-blue-300" />
        <span>Facebook</span>
      </button>
      <button onClick={twitter} className={btn} aria-label="X">
        <Twitter className="w-5 h-5 text-slate-200" />
        <span>X</span>
      </button>
      <button onClick={copyLink} className={btn} aria-label="Copy link">
        {copied ? <Check className="w-5 h-5 text-gold-400" /> : <Copy className="w-5 h-5" />}
        <span>{copied ? "Copied" : "Copy link"}</span>
      </button>
    </div>
  );
}
