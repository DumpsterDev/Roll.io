import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Play, Sparkle, Lightning, Trophy } from "@phosphor-icons/react";
import Nav from "@/components/Nav";

const HERO_BG =
  "https://images.unsplash.com/photo-1625685554446-9c0dc87d506a?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMzN8MHwxfHNlYXJjaHwxfHxuZW9uJTIwbGFzZXIlMjBhYnN0cmFjdCUyMGRhcmslMjBiYWNrZ3JvdW5kfGVufDB8fHx8MTc4Mjk3MzE1MXww&ixlib=rb-4.1.0&q=85";

export default function Landing() {
  return (
    <div data-testid="landing-page" className="min-h-screen bg-void text-white relative overflow-hidden">
      <Nav current="home" />

      {/* Hero background */}
      <div className="absolute inset-0 z-0">
        <img
          src={HERO_BG}
          alt=""
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-void/80 bg-neon-grid" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-void/40 to-void" />
      </div>

      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-40 pb-24">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 mb-6 px-3 py-1.5 rounded-full glass-panel"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-neon-green shadow-[0_0_8px_#39FF14]" />
              <span className="font-mono text-xs uppercase tracking-[0.25em] text-white/70">
                50 hand-tuned neon levels
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="font-display font-black tracking-tighter leading-[0.85] text-[64px] sm:text-[96px] lg:text-[144px] text-white"
            >
              ROLL.<span className="text-neon-cyan text-glow-cyan">IO</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25 }}
              className="mt-6 max-w-xl text-lg text-white/70 leading-relaxed font-mono"
            >
              A ball rolls right. The world drops away. You have a limited
              amount of neon ink — draw bridges, ramps and last-ditch loops to
              keep it moving. 50 levels. One line at a time.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="mt-10 flex flex-wrap items-center gap-4"
            >
              <Link to="/levels" data-testid="landing-play-btn">
                <button className="btn-neon inline-flex items-center gap-2">
                  <Play size={16} weight="fill" />
                  Play now
                </button>
              </Link>
              <Link to="/profile" data-testid="landing-profile-btn">
                <button className="btn-neon-outline inline-flex items-center gap-2">
                  <Trophy size={14} weight="bold" />
                  Progress
                </button>
              </Link>
            </motion.div>

            <div className="mt-14 grid grid-cols-3 gap-4 max-w-xl">
              {[
                { icon: Sparkle, label: "Draw physics", color: "text-neon-cyan" },
                { icon: Lightning, label: "50 levels", color: "text-neon-yellow" },
                { icon: Trophy, label: "Earn 3 stars", color: "text-neon-green" },
              ].map((f) => (
                <div key={f.label} className="glass-panel rounded-2xl p-4">
                  <f.icon size={20} weight="duotone" className={f.color} />
                  <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.2em] text-white/70">
                    {f.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right-hand decorative preview */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="lg:col-span-4"
          >
            <div className="glass-panel rounded-3xl p-8 relative overflow-hidden">
              <div className="absolute inset-0 bg-neon-grid opacity-40" />
              <div className="relative">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/50">
                    Preview
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-neon-green">
                    ● Live
                  </span>
                </div>
                {/* Mini scene */}
                <div className="relative mt-6 h-56">
                  <div className="absolute left-4 bottom-16 w-16 h-1.5 bg-white/60 rounded-full" />
                  <div className="absolute right-4 bottom-8 w-20 h-1.5 bg-white/60 rounded-full" />
                  <svg className="absolute inset-0 w-full h-full" viewBox="0 0 200 200">
                    <path
                      d="M 30 130 Q 100 200 170 150"
                      stroke="#39FF14"
                      strokeWidth="3"
                      fill="none"
                      strokeLinecap="round"
                      style={{ filter: "drop-shadow(0 0 6px #39FF14)" }}
                    />
                  </svg>
                  <div
                    className="absolute left-6 top-16 w-6 h-6 rounded-full bg-neon-cyan animate-float-y"
                    style={{ boxShadow: "0 0 20px #00F0FF, 0 0 40px #00F0FF" }}
                  />
                  <div
                    className="absolute right-8 bottom-6 w-4 h-4 rounded-full bg-neon-pink"
                    style={{ boxShadow: "0 0 20px #FF003C" }}
                  />
                </div>
                <div className="mt-6 flex items-center justify-between font-mono text-xs">
                  <span className="text-white/50 uppercase tracking-[0.25em]">Ink</span>
                  <span className="text-neon-green">72%</span>
                </div>
                <div className="mt-2 h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-neon-green"
                    style={{ width: "72%", boxShadow: "0 0 12px #39FF14" }}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      <footer className="relative z-10 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between text-white/40 font-mono text-[11px] uppercase tracking-[0.25em]">
          <span>© Roll.io</span>
          <span>Neon physics · Draw · Roll · Survive</span>
        </div>
      </footer>
    </div>
  );
}
