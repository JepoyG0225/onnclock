"use client";
import { globalStorageKey } from '@/lib/global/paths'

import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { enableNotificationSound } from "./notifications-live";
import { toast } from "sonner";
export function NotificationSoundControl({ compact = false }: { compact?: boolean }) {
  const [muted, setMuted] = useState(false);
  useEffect(() => {
    const sync = () => {
      try {
        setMuted(localStorage.getItem(globalStorageKey("onclock-notification-muted")) === "true");
      } catch {}
    };
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("notification-sound-setting", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("notification-sound-setting", sync);
    };
  }, []);
  async function change() {
    const next = !muted;
    try {
      if (!next) await enableNotificationSound();
      localStorage.setItem(globalStorageKey("onclock-notification-muted"), String(next));
      setMuted(next);
      window.dispatchEvent(new Event("notification-sound-setting"));
      toast.success(
        next ? "Notification sound muted" : "Notification sound enabled",
      );
    } catch {
      toast.error("Allow audio in your browser to enable notification sound");
    }
  }
  if (compact) return <button type="button" aria-label={muted ? "Enable notification sound" : "Mute notification sound"} title={muted ? "Enable notification sound" : "Mute notification sound"} aria-pressed={!muted} onClick={change} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[#162d54] hover:bg-orange-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500">{muted ? <VolumeX className="h-5 w-5" aria-hidden="true"/> : <Volume2 className="h-5 w-5" aria-hidden="true"/>}</button>;
  return (
    <div className="flex items-center justify-between gap-2 px-3 py-2">
      <button
        type="button"
        aria-pressed={!muted}
        className="inline-flex items-center gap-2 text-xs text-primary"
        onClick={change}
      >
        {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}Sound{" "}
        {muted ? "off" : "on"}
      </button>
      {!muted && (
        <button
          type="button"
          className="text-xs text-[#0054d7]"
          onClick={() =>
            void enableNotificationSound().catch(() =>
              toast.error("Allow browser audio to hear alerts"),
            )
          }
        >
          Test / enable audio
        </button>
      )}
    </div>
  );
}
