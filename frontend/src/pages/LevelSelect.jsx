import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Star, Lock, Play } from "@phosphor-icons/react";
import Nav from "@/components/Nav";
import { getAllLevels, TOTAL_LEVELS } from "@/lib/levels";
import { fetchProgress } from "@/lib/api";

export default function LevelSelect() {
  const levels = getAllLevels();
  const [progress, setProgress] = useState({ levels: {}, total_stars: 0 });

  useEffect(() => {
    fetchProgress().then(setProgress).catch(() => {});
  }, []);

  const isUnlocked = (id) => {
    if (id === 1) return true;
    return Boolean(progress.levels?.[String(id - 1)]);
  };

  return (
    <div data-testid="level-select-page" className="min-h-screen bg-void text-white relative">
      <Nav current="levels" />
      <div className="absolute inset-0 bg-neon-grid pointer-events-none" />

      <main className="relative max-w-7xl mx-auto px-6 pt-32 pb-20">
        <div className="flex items-end justify-between flex-wrap gap-4 mb-10">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-white/50">
              Chapter // 001
            </p>
            <h1 className="mt-2 font-display font-black text-5xl lg:text-6xl tracking-tighter">
              Choose your <span className="text-neon-cyan text-glow-cyan">level</span>
            </h1>
          </div>
          <div className="glass-panel rounded-2xl px-5 py-3 flex items-center gap-3">
            <Star size={18} weight="fill" className="text-neon-yellow" />
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/50">
                Total stars
              </p>
              <p data-testid="total-stars" className="font-display font-black text-xl">
                {progress.total_stars || 0}
                <span className="text-white/30 text-sm">/{TOTAL_LEVELS * 3}</span>
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-8 lg:grid-cols-10 gap-3">
          {levels.map((lvl, idx) => {
            const unlocked = isUnlocked(lvl.id);
            const result = progress.levels?.[String(lvl.id)];
            const stars = result?.stars || 0;
            return (
              <motion.div
                key={lvl.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: idx * 0.015 }}
              >
                {unlocked ? (
                  <Link
                    to={`/play/${lvl.id}`}
                    data-testid={`level-card-${lvl.id}`}
                    className="group relative aspect-square rounded-xl flex flex-col items-center justify-center bg-white/5 border border-neon-cyan/40 hover:border-neon-cyan hover:-translate-y-1 hover:shadow-[0_0_20px_rgba(0,240,255,0.5)] transition-all"
                  >
                    <span className="font-display font-black text-2xl leading-none">
                      {lvl.id}
                    </span>
                    <div className="mt-2 flex items-center gap-0.5">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          size={10}
                          weight={s <= stars ? "fill" : "regular"}
                          className={s <= stars ? "text-neon-yellow" : "text-white/20"}
                        />
                      ))}
                    </div>
                    <Play
                      size={14}
                      weight="fill"
                      className="absolute top-2 right-2 text-neon-cyan opacity-0 group-hover:opacity-100 transition-opacity"
                    />
                  </Link>
                ) : (
                  <div
                    data-testid={`level-card-locked-${lvl.id}`}
                    className="aspect-square rounded-xl flex flex-col items-center justify-center bg-white/5 border border-white/10 opacity-50 cursor-not-allowed"
                  >
                    <Lock size={16} weight="bold" className="text-white/40" />
                    <span className="mt-1 font-mono text-[10px] text-white/40">
                      {lvl.id}
                    </span>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
