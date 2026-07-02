import { Link } from "react-router-dom";
import { Star, ArrowClockwise, CaretRight, House } from "@phosphor-icons/react";
import { motion } from "framer-motion";

export default function ResultModal({ won, stars = 0, inkRemaining = 0, onRetry, onNext, nextLevelId }) {
  return (
    <div
      data-testid="result-modal"
      className="absolute inset-0 z-20 flex items-center justify-center bg-black/70 backdrop-blur-md p-6"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3, type: "spring" }}
        className="glass-panel rounded-3xl max-w-md w-full p-8 border-2 relative overflow-hidden"
        style={{ borderColor: won ? "rgba(0,240,255,0.3)" : "rgba(255,0,60,0.3)" }}
      >
        <div
          className="absolute inset-0 opacity-30 pointer-events-none"
          style={{
            background: won
              ? "radial-gradient(circle at 50% 0%, rgba(0,240,255,0.35), transparent 60%)"
              : "radial-gradient(circle at 50% 0%, rgba(255,0,60,0.35), transparent 60%)",
          }}
        />
        <div className="relative">
          <p
            className={`font-mono text-[10px] uppercase tracking-[0.3em] ${
              won ? "text-neon-cyan" : "text-neon-pink"
            }`}
          >
            {won ? "// Level cleared" : "// Ball lost"}
          </p>
          <h2
            className={`mt-2 font-display font-black text-5xl tracking-tighter ${
              won ? "text-glow-cyan" : "text-glow-pink"
            }`}
          >
            {won ? "You made it." : "Try again."}
          </h2>

          {won && (
            <>
              <div className="mt-6 flex items-center justify-center gap-3" data-testid="result-stars">
                {[1, 2, 3].map((s) => (
                  <motion.div
                    key={s}
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: 0.2 + s * 0.15, type: "spring" }}
                  >
                    <Star
                      size={44}
                      weight={s <= stars ? "fill" : "regular"}
                      className={s <= stars ? "text-neon-yellow" : "text-white/15"}
                      style={s <= stars ? { filter: "drop-shadow(0 0 12px #FFE600)" } : {}}
                    />
                  </motion.div>
                ))}
              </div>
              <p className="mt-4 text-center font-mono text-sm text-white/60">
                Ink remaining: <span className="text-neon-green">{Math.round(inkRemaining * 100)}%</span>
              </p>
            </>
          )}

          <div className="mt-8 flex flex-col gap-3">
            {won && nextLevelId && (
              <Link to={`/play/${nextLevelId}`} data-testid="result-next-btn">
                <button className="btn-neon w-full inline-flex items-center justify-center gap-2">
                  Next level <CaretRight size={16} weight="bold" />
                </button>
              </Link>
            )}
            <button
              onClick={onRetry}
              data-testid="result-retry-btn"
              className="btn-neon-outline w-full inline-flex items-center justify-center gap-2"
            >
              <ArrowClockwise size={14} weight="bold" /> Retry
            </button>
            <Link to="/levels" data-testid="result-levels-btn">
              <button className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full text-xs uppercase tracking-[0.2em] text-white/50 hover:text-white transition">
                <House size={14} weight="bold" /> Levels
              </button>
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
