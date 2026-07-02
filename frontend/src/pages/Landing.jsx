import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Play, CaretRight, ArrowUUpLeft, Question, MedalMilitary, ListBullets, Palette, X } from "@phosphor-icons/react";
import { fetchProgress } from "@/lib/api";
import { TOTAL_LEVELS } from "@/lib/levels";

/**
 * Traditional stacked game menu — reimagined in Roll.io's neon aesthetic.
 * PLAY / CONTINUE / LEVELS / HOW TO PLAY / CREDITS
 */
export default function Landing() {
  const navigate = useNavigate();
  const [continueId, setContinueId] = useState(1);
  const [totalStars, setTotalStars] = useState(0);
  const [modal, setModal] = useState(null); // 'how' | 'credits' | null

  useEffect(() => {
    fetchProgress()
      .then((p) => {
        setTotalStars(p.total_stars || 0);
        const cleared = Object.keys(p.levels || {})
          .map((k) => Number(k))
          .sort((a, b) => a - b);
        const nextUncleared = cleared.length ? Math.min(cleared[cleared.length - 1] + 1, TOTAL_LEVELS) : 1;
        setContinueId(nextUncleared);
      })
      .catch(() => {});
  }, []);

  const go = (path) => () => navigate(path);

  const items = [
    { key: "play", label: "Play", sub: "Start from level 01", icon: Play, action: go("/play/1"), primary: true },
    {
      key: "continue",
      label: "Continue",
      sub: `Jump to level ${String(continueId).padStart(2, "0")}`,
      icon: ArrowUUpLeft,
      action: go(`/play/${continueId}`),
    },
    { key: "levels", label: "Levels", sub: "50 hand-tuned stages", icon: ListBullets, action: go("/levels") },
    { key: "skins", label: "Skins", sub: "Unlock ball styles", icon: Palette, action: go("/skins") },
    { key: "how", label: "How to play", sub: "Master the ink", icon: Question, action: () => setModal("how") },
    { key: "credits", label: "Credits", sub: "Built with pixels & physics", icon: MedalMilitary, action: () => setModal("credits") },
  ];

  return (
    <div data-testid="landing-page" className="min-h-screen bg-void text-white relative overflow-hidden">
      {/* Ambient background */}
      <div className="absolute inset-0 bg-neon-grid-animated" />
      <div className="absolute inset-0" style={{
        background:
          "radial-gradient(ellipse at 20% 30%, rgba(0,240,255,0.18), transparent 55%), radial-gradient(ellipse at 80% 70%, rgba(255,0,60,0.12), transparent 60%)",
      }} />
      {/* Floating decorative ball */}
      <div
        className="hidden md:block absolute right-[10%] top-1/2 -translate-y-1/2 w-24 h-24 rounded-full bg-neon-cyan animate-float-y"
        style={{ boxShadow: "0 0 40px #00F0FF, 0 0 120px rgba(0,240,255,0.5)" }}
      />
      <div
        className="hidden md:block absolute right-[8%] top-[68%] w-6 h-6 rounded-full bg-neon-pink"
        style={{ boxShadow: "0 0 20px #FF003C" }}
      />

      <main className="relative z-10 min-h-screen flex flex-col items-center justify-center px-6 py-14">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center gap-2 mb-4 px-3 py-1.5 rounded-full glass-panel">
            <span className="w-1.5 h-1.5 rounded-full bg-neon-green shadow-[0_0_8px_#39FF14]" />
            <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/70">
              Neon physics · 50 levels
            </span>
          </div>
          <h1 className="font-display font-black tracking-tighter leading-none text-6xl sm:text-7xl md:text-8xl">
            ROLL<span className="text-neon-cyan text-glow-cyan">.IO</span>
          </h1>
          <p className="mt-3 font-mono text-xs uppercase tracking-[0.4em] text-white/40">
            Draw · Roll · Survive
          </p>
        </motion.div>

        {/* Stacked menu */}
        <motion.nav
          initial="hidden"
          animate="show"
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.06, delayChildren: 0.15 } },
          }}
          className="w-full max-w-md flex flex-col gap-3"
          data-testid="menu-stack"
        >
          {items.map((item) => (
            <motion.button
              key={item.key}
              variants={{
                hidden: { opacity: 0, y: 16 },
                show: { opacity: 1, y: 0, transition: { duration: 0.35 } },
              }}
              whileHover={{ x: 4 }}
              whileTap={{ scale: 0.98 }}
              onClick={item.action}
              data-testid={`menu-${item.key}`}
              className={`group relative overflow-hidden rounded-2xl px-6 py-4 text-left flex items-center gap-4 transition-all border ${
                item.primary
                  ? "bg-neon-cyan/10 border-neon-cyan/60 hover:border-neon-cyan hover:shadow-[0_0_28px_rgba(0,240,255,0.5)]"
                  : "glass-panel hover:border-neon-cyan/50 hover:shadow-[0_0_20px_rgba(0,240,255,0.25)]"
              }`}
            >
              {/* Left accent bar */}
              <span
                className={`absolute left-0 top-0 bottom-0 w-1 ${
                  item.primary ? "bg-neon-cyan" : "bg-white/20 group-hover:bg-neon-cyan"
                } transition-colors`}
                style={item.primary ? { boxShadow: "0 0 12px #00F0FF" } : {}}
              />
              {/* Icon block */}
              <span
                className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                  item.primary ? "bg-neon-cyan text-black" : "bg-white/5 text-neon-cyan border border-white/10"
                }`}
                style={item.primary ? { boxShadow: "0 0 20px rgba(0,240,255,0.55)" } : {}}
              >
                <item.icon size={20} weight={item.primary ? "fill" : "duotone"} />
              </span>
              {/* Text */}
              <span className="flex-1">
                <span className="block font-display font-black text-lg tracking-tight leading-none">
                  {item.label}
                </span>
                <span className="block mt-1 font-mono text-[10px] uppercase tracking-[0.22em] text-white/50">
                  {item.sub}
                </span>
              </span>
              <CaretRight
                size={18}
                weight="bold"
                className={`${item.primary ? "text-neon-cyan" : "text-white/30 group-hover:text-neon-cyan"} transition-colors`}
              />
            </motion.button>
          ))}
        </motion.nav>

        {/* Footer stats */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-10 flex items-center gap-6 font-mono text-[10px] uppercase tracking-[0.3em] text-white/40"
        >
          <span>⚡ Stars: <span className="text-neon-yellow">{totalStars}/{TOTAL_LEVELS * 3}</span></span>
          <span className="w-px h-3 bg-white/10" />
          <span>v1.0</span>
        </motion.div>
      </main>

      {/* Modals */}
      <AnimatePresence>
        {modal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 bg-black/70 backdrop-blur-md flex items-center justify-center p-6"
            onClick={() => setModal(null)}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel rounded-3xl max-w-lg w-full p-8 border-2 border-neon-cyan/30 relative"
              data-testid={`modal-${modal}`}
            >
              <button
                onClick={() => setModal(null)}
                data-testid="modal-close"
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 border border-white/10 hover:border-neon-cyan/60 text-white/70 inline-flex items-center justify-center"
              >
                <X size={14} weight="bold" />
              </button>
              {modal === "how" && (
                <>
                  <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-neon-cyan">// How to play</p>
                  <h2 className="mt-2 font-display font-black text-3xl tracking-tighter">Draw the way.</h2>
                  <ul className="mt-6 space-y-3 font-mono text-sm text-white/70">
                    <li className="flex gap-3"><span className="text-neon-cyan">01</span> The cyan ball rolls right automatically.</li>
                    <li className="flex gap-3"><span className="text-neon-cyan">02</span> Click &amp; drag on the screen to draw neon lines.</li>
                    <li className="flex gap-3"><span className="text-neon-cyan">03</span> Each line consumes ink. Watch the meter.</li>
                    <li className="flex gap-3"><span className="text-neon-cyan">04</span> Reach the yellow ring to clear the level.</li>
                    <li className="flex gap-3"><span className="text-neon-pink">05</span> Avoid pink spikes and bottomless gaps.</li>
                  </ul>
                </>
              )}
              {modal === "credits" && (
                <>
                  <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-neon-cyan">// Credits</p>
                  <h2 className="mt-2 font-display font-black text-3xl tracking-tighter">Made with pixels &amp; physics.</h2>
                  <div className="mt-6 space-y-2 font-mono text-sm text-white/70">
                    <p><span className="text-white/40">Engine · </span>Matter.js</p>
                    <p><span className="text-white/40">UI · </span>React + Tailwind + Framer Motion</p>
                    <p><span className="text-white/40">Icons · </span>Phosphor</p>
                    <p><span className="text-white/40">Fonts · </span>Unbounded / Azeret Mono</p>
                    <p className="pt-4 text-white/40">© Roll.io — a neon lab experiment.</p>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
