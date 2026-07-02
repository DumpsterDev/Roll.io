import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Star, Trophy, ArrowLeft } from "@phosphor-icons/react";
import Nav from "@/components/Nav";
import { fetchProgress } from "@/lib/api";
import { TOTAL_LEVELS } from "@/lib/levels";
import { getUserId } from "@/lib/user";

export default function Profile() {
  const [progress, setProgress] = useState({ levels: {}, total_stars: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProgress()
      .then(setProgress)
      .finally(() => setLoading(false));
  }, []);

  const completed = Object.keys(progress.levels || {}).length;
  const totalStars = progress.total_stars || 0;
  const maxStars = TOTAL_LEVELS * 3;

  return (
    <div data-testid="profile-page" className="min-h-screen bg-void text-white relative">
      <Nav current="profile" />
      <div className="absolute inset-0 bg-neon-grid pointer-events-none" />

      <main className="relative max-w-5xl mx-auto px-6 pt-32 pb-20">
        <Link
          to="/"
          data-testid="profile-back"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-white/50 hover:text-white transition mb-6"
        >
          <ArrowLeft size={14} weight="bold" /> Back
        </Link>

        <h1 className="font-display font-black text-5xl lg:text-6xl tracking-tighter">
          Your <span className="text-neon-cyan text-glow-cyan">progress</span>
        </h1>
        <p className="mt-3 font-mono text-sm text-white/50 uppercase tracking-[0.2em]">
          Player · <span data-testid="profile-user-id" className="text-white/80">{getUserId()}</span>
        </p>

        <div className="mt-10 grid sm:grid-cols-3 gap-4">
          <div className="glass-panel rounded-2xl p-6">
            <Trophy size={22} weight="duotone" className="text-neon-yellow" />
            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.25em] text-white/50">
              Levels cleared
            </p>
            <p data-testid="stat-levels-cleared" className="mt-1 font-display font-black text-4xl">
              {completed}<span className="text-white/30 text-xl">/{TOTAL_LEVELS}</span>
            </p>
          </div>
          <div className="glass-panel rounded-2xl p-6">
            <Star size={22} weight="duotone" className="text-neon-yellow" />
            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.25em] text-white/50">
              Total stars
            </p>
            <p data-testid="stat-total-stars" className="mt-1 font-display font-black text-4xl">
              {totalStars}<span className="text-white/30 text-xl">/{maxStars}</span>
            </p>
          </div>
          <div className="glass-panel rounded-2xl p-6">
            <div className="w-6 h-6 rounded-full bg-neon-cyan animate-pulse-glow" />
            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.25em] text-white/50">
              Completion
            </p>
            <p data-testid="stat-completion" className="mt-1 font-display font-black text-4xl">
              {Math.round((totalStars / maxStars) * 100)}<span className="text-white/30 text-xl">%</span>
            </p>
          </div>
        </div>

        {loading ? (
          <p className="mt-10 font-mono text-white/40">Loading…</p>
        ) : completed === 0 ? (
          <div className="mt-10 glass-panel rounded-2xl p-8 text-center">
            <p className="font-mono text-white/60">
              No levels completed yet. Time to start rolling.
            </p>
            <Link to="/levels" className="btn-neon inline-flex mt-6" data-testid="profile-play-btn">
              Play now
            </Link>
          </div>
        ) : (
          <div className="mt-10">
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/50 mb-3">
              Cleared levels
            </p>
            <div className="grid grid-cols-6 sm:grid-cols-10 gap-2">
              {Object.entries(progress.levels)
                .sort((a, b) => Number(a[0]) - Number(b[0]))
                .map(([id, r]) => (
                  <div
                    key={id}
                    data-testid={`profile-level-${id}`}
                    className="aspect-square rounded-lg bg-white/5 border border-white/10 flex flex-col items-center justify-center"
                  >
                    <span className="font-display font-black">{id}</span>
                    <div className="flex gap-0.5 mt-1">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          size={8}
                          weight={s <= r.stars ? "fill" : "regular"}
                          className={s <= r.stars ? "text-neon-yellow" : "text-white/20"}
                        />
                      ))}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
