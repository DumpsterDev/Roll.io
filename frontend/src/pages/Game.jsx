import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowClockwise, Pause, Play as PlayIcon, Drop, CornersOut, CornersIn } from "@phosphor-icons/react";
import GameCanvas from "@/components/GameCanvas";
import ResultModal from "@/components/ResultModal";
import TutorialOverlay from "@/components/TutorialOverlay";
import { generateLevel, TOTAL_LEVELS } from "@/lib/levels";
import { fetchProgress, submitResult } from "@/lib/api";
import { playSfx, SFX } from "@/lib/sfx";
import { SKINS, isUnlocked } from "@/lib/skins";
import { toast } from "sonner";

export default function Game() {
  const { levelId } = useParams();
  const id = Math.max(1, Math.min(TOTAL_LEVELS, parseInt(levelId, 10) || 1));
  const navigate = useNavigate();
  const level = useMemo(() => generateLevel(id), [id]);

  const [paused, setPaused] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [inkRatio, setInkRatio] = useState(1);
  const [result, setResult] = useState(null); // { won, stars, inkRemaining }
  const [resetKey, setResetKey] = useState(0);
  const [isFs, setIsFs] = useState(false);

  useEffect(() => {
    const onFs = () => setIsFs(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  };

  useEffect(() => {
    setResult(null);
    setPaused(false);
    setInkRatio(1);
  }, [id, resetKey]);

  const handleWin = async ({ inkRemaining, stars }) => {
    setResult({ won: true, stars, inkRemaining });
    playSfx(SFX.win);
    try {
      const before = await fetchProgress();
      const after = await submitResult({ levelId: id, stars, inkRemaining });
      // Detect newly unlocked skins
      const newlyUnlocked = SKINS.filter(
        (s) => !isUnlocked(s, before) && isUnlocked(s, after)
      );
      newlyUnlocked.forEach((s) => {
        toast.success(`New skin unlocked: ${s.name}`, {
          description: s.unlock.label,
          duration: 4500,
        });
      });
    } catch (e) { /* offline is fine */ }
  };
  const handleLose = () => {
    setResult({ won: false });
    playSfx(SFX.lose);
  };
  const doRetry = () => {
    // Clear result FIRST so paused becomes false before we rebuild the engine
    setResult(null);
    setPaused(false);
    setInkRatio(1);
    setResetKey((k) => k + 1);
  };
  const goToNext = () => nextId && navigate(`/play/${nextId}`);

  const nextId = id < TOTAL_LEVELS ? id + 1 : null;
  const inkColor =
    inkRatio > 0.5 ? "#39FF14" : inkRatio > 0.2 ? "#FFE600" : "#FF003C";

  return (
    <div data-testid="game-page" className="w-screen h-screen bg-void relative overflow-hidden">
      <GameCanvas
        level={level}
        paused={paused || !!result || tutorialOpen}
        onWin={handleWin}
        onLose={handleLose}
        onInkChange={setInkRatio}
        resetKey={resetKey}
      />

      {/* HUD */}
      <div className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-between p-4 md:p-6">
        {/* Top bar */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between gap-3"
        >
          <div className="pointer-events-auto flex items-center gap-3">
            <Link
              to="/levels"
              data-testid="game-back"
              className="glass-panel rounded-full w-11 h-11 inline-flex items-center justify-center text-white/70 hover:text-white transition"
            >
              <ArrowLeft size={16} weight="bold" />
            </Link>
            <div className="glass-panel rounded-full px-4 py-2">
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/50">
                Level
              </p>
              <p data-testid="game-level-label" className="font-display font-black text-xl leading-none">
                {String(id).padStart(2, "0")}
                <span className="text-white/30 text-sm">/{TOTAL_LEVELS}</span>
              </p>
            </div>
          </div>

          <div className="pointer-events-auto flex items-center gap-3">
            <button
              onClick={toggleFullscreen}
              data-testid="game-fullscreen"
              aria-label="Toggle fullscreen"
              className="glass-panel rounded-full w-11 h-11 inline-flex items-center justify-center text-white/70 hover:text-white transition"
            >
              {isFs ? <CornersIn size={16} weight="bold" /> : <CornersOut size={16} weight="bold" />}
            </button>
            <button
              onClick={() => setPaused((p) => !p)}
              data-testid="game-pause"
              className="glass-panel rounded-full w-11 h-11 inline-flex items-center justify-center text-white/70 hover:text-white transition"
            >
              {paused ? <PlayIcon size={16} weight="fill" /> : <Pause size={16} weight="fill" />}
            </button>
            <button
              onClick={doRetry}
              data-testid="game-retry"
              className="glass-panel rounded-full w-11 h-11 inline-flex items-center justify-center text-white/70 hover:text-white transition"
            >
              <ArrowClockwise size={16} weight="bold" />
            </button>
          </div>
        </motion.div>

        {/* Bottom bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="pointer-events-auto flex items-end justify-between gap-4"
        >
          <div className="glass-panel rounded-2xl px-5 py-3 flex items-center gap-3 min-w-[240px]">
            <Drop size={18} weight="fill" style={{ color: inkColor }} />
            <div className="flex-1">
              <div className="flex items-baseline justify-between">
                <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/50">
                  Ink
                </p>
                <p
                  data-testid="ink-percent"
                  className="font-mono text-sm font-bold"
                  style={{ color: inkColor }}
                >
                  {Math.round(inkRatio * 100)}%
                </p>
              </div>
              <div className="mt-1.5 h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  data-testid="ink-bar"
                  className="h-full transition-[width] duration-100"
                  style={{
                    width: `${inkRatio * 100}%`,
                    background: inkColor,
                    boxShadow: `0 0 12px ${inkColor}`,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="hidden sm:block text-right">
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/40">
              Click & drag
            </p>
            <p className="font-mono text-xs text-white/70">
              Draw lines to save the ball
            </p>
          </div>
        </motion.div>
      </div>

      {/* Pause overlay */}
      {paused && !result && (
        <div
          data-testid="pause-overlay"
          className="absolute inset-0 z-20 flex items-center justify-center bg-black/60 backdrop-blur-md"
        >
          <div className="glass-panel rounded-3xl p-10 text-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-neon-cyan">
              // Paused
            </p>
            <h2 className="mt-2 font-display font-black text-4xl tracking-tighter text-glow-cyan">
              Take a breath.
            </h2>
            <button
              onClick={() => setPaused(false)}
              data-testid="resume-btn"
              className="btn-neon mt-6 inline-flex items-center gap-2"
            >
              <PlayIcon size={14} weight="fill" /> Resume
            </button>
          </div>
        </div>
      )}

      {/* Result */}
      {result && (
        <ResultModal
          won={result.won}
          stars={result.stars || 0}
          inkRemaining={result.inkRemaining || 0}
          onRetry={doRetry}
          onNext={goToNext}
          nextLevelId={result.won ? nextId : null}
        />
      )}

      {/* First-run tutorial (level 1 only, once) */}
      {id === 1 && <TutorialOverlay onOpenChange={setTutorialOpen} />}
    </div>
  );
}
