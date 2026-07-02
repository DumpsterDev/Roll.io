import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CaretRight, Cursor, Drop, Target, WarningOctagon, Palette, X } from "@phosphor-icons/react";

const STORAGE_KEY = "rollio_tutorial_seen";

const STEPS = [
  {
    icon: Cursor,
    title: "Click & drag to draw",
    body: "Draw neon lines with your mouse (or finger). The ball rolls right automatically — your lines catch it before it falls.",
  },
  {
    icon: Drop,
    title: "Ink is limited",
    body: "Each line drains the ink meter (bottom-left). Draw short and clever, not long and lazy — extra ink = extra stars.",
  },
  {
    icon: Target,
    title: "Reach the yellow ring",
    body: "That's the goal. Land the ball on the platform under it and the level clears.",
  },
  {
    icon: WarningOctagon,
    title: "Avoid pink spikes",
    body: "Pink = death. Also don't fall off the world. If the ball gets stuck for 1 second, you retry automatically.",
  },
  {
    icon: Palette,
    title: "Unlock skins",
    body: "Beat levels, score 3★ on milestone stages, and rack up total stars to unlock 14 ball skins. Equip them from the Skins menu.",
  },
];

export default function TutorialOverlay({ forceShow = false, onClose, onOpenChange }) {
  const [step, setStep] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let shouldOpen = false;
    if (forceShow) {
      shouldOpen = true;
    } else if (!localStorage.getItem(STORAGE_KEY)) {
      shouldOpen = true;
    }
    setOpen(shouldOpen);
    if (shouldOpen) setStep(0);
    onOpenChange && onOpenChange(shouldOpen);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forceShow]);

  const finish = () => {
    localStorage.setItem(STORAGE_KEY, "1");
    setOpen(false);
    onOpenChange && onOpenChange(false);
    onClose && onClose();
  };

  const next = () => (step < STEPS.length - 1 ? setStep(step + 1) : finish());

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-30 bg-black/75 backdrop-blur-md flex items-center justify-center p-6"
          data-testid="tutorial-overlay"
        >
          <motion.div
            key={step}
            initial={{ scale: 0.94, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="glass-panel rounded-3xl max-w-lg w-full p-8 border-2 border-neon-cyan/40 relative"
          >
            <button
              onClick={finish}
              data-testid="tutorial-skip"
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 border border-white/10 hover:border-neon-cyan/60 text-white/70 inline-flex items-center justify-center"
            >
              <X size={14} weight="bold" />
            </button>

            <div className="flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-xl bg-neon-cyan text-black inline-flex items-center justify-center"
                style={{ boxShadow: "0 0 22px rgba(0,240,255,0.6)" }}
              >
                {(() => {
                  const Icon = STEPS[step].icon;
                  return <Icon size={22} weight="fill" />;
                })()}
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-neon-cyan">
                  // Tutorial · {step + 1} / {STEPS.length}
                </p>
                <h2 className="mt-1 font-display font-black text-2xl tracking-tighter">
                  {STEPS[step].title}
                </h2>
              </div>
            </div>

            <p className="mt-5 text-white/75 font-mono text-sm leading-relaxed">
              {STEPS[step].body}
            </p>

            {/* Progress dots */}
            <div className="mt-6 flex items-center gap-2">
              {STEPS.map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 rounded-full transition-all ${
                    i === step ? "w-6 bg-neon-cyan" : "w-1.5 bg-white/20"
                  }`}
                  style={i === step ? { boxShadow: "0 0 8px #00F0FF" } : {}}
                />
              ))}
            </div>

            <div className="mt-6 flex items-center justify-between gap-3">
              <button
                onClick={finish}
                data-testid="tutorial-skip-inline"
                className="text-xs uppercase tracking-[0.25em] text-white/40 hover:text-white transition"
              >
                Skip
              </button>
              <button
                onClick={next}
                data-testid="tutorial-next"
                className="btn-neon inline-flex items-center gap-2"
              >
                {step < STEPS.length - 1 ? "Next" : "Play"}
                <CaretRight size={14} weight="bold" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
