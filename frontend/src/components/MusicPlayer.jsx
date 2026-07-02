import { useEffect, useRef, useState } from "react";
import { SpeakerHigh, SpeakerSlash } from "@phosphor-icons/react";

const TRACK_URL =
  "https://customer-assets.emergentagent.com/job_ball-draw-puzzle/artifacts/dr51bjhc_djartmusic-i-love-my-8-bit-game-console-301272.mp3";
const STORAGE_KEY = "rollio_muted";

/**
 * Persistent 8-bit soundtrack. Because browsers block autoplay until the
 * user interacts, we prime playback on the first pointer/key event.
 */
export default function MusicPlayer() {
  const audioRef = useRef(null);
  const [muted, setMuted] = useState(() => localStorage.getItem(STORAGE_KEY) === "1");
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.loop = true;
    audio.volume = 0.35;
    audio.muted = muted;

    const tryStart = () => {
      if (started) return;
      audio.play()
        .then(() => setStarted(true))
        .catch(() => {});
    };

    // Kick off after the first user interaction of any kind
    const events = ["pointerdown", "keydown", "touchstart"];
    events.forEach((ev) => window.addEventListener(ev, tryStart, { once: true }));

    // Also attempt eager start (works in some browsers)
    tryStart();

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, tryStart));
    };
  }, [started, muted]);

  const toggle = () => {
    const next = !muted;
    setMuted(next);
    localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
    if (audioRef.current) {
      audioRef.current.muted = next;
      if (!next && audioRef.current.paused) {
        audioRef.current.play().catch(() => {});
      }
    }
  };

  return (
    <>
      <audio ref={audioRef} src={TRACK_URL} preload="auto" />
      <button
        onClick={toggle}
        data-testid="music-toggle"
        aria-label={muted ? "Unmute soundtrack" : "Mute soundtrack"}
        className="fixed bottom-4 right-4 z-40 glass-panel w-11 h-11 rounded-full inline-flex items-center justify-center text-white/70 hover:text-neon-cyan border border-white/10 hover:border-neon-cyan/50 transition"
        style={muted ? {} : { boxShadow: "0 0 16px rgba(0,240,255,0.25)" }}
      >
        {muted ? <SpeakerSlash size={16} weight="bold" /> : <SpeakerHigh size={16} weight="bold" />}
      </button>
    </>
  );
}
