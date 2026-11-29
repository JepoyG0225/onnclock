"use client";
import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { enableNotificationSound } from "./notifications-live";
import { toast } from "sonner";
export function NotificationSoundControl() {
  const [muted, setMuted] = useState(false);
  useEffect(() => {
    const sync = () => {
      try {
        setMuted(localStorage.getItem("onclock-notification-muted") === "true");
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
      localStorage.setItem("onclock-notification-muted", String(next));
      setMuted(next);
      window.dispatchEvent(new Event("notification-sound-setting"));
      toast.success(
        next ? "Notification sound muted" : "Notification sound enabled",
      );
    } catch {
      toast.error("Allow audio in your browser to enable notification sound");
    }
  }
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
