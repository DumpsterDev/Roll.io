import { Link } from "react-router-dom";
import { CaretRight, User } from "@phosphor-icons/react";

export default function Nav({ current = "" }) {
  return (
    <header
      data-testid="site-nav"
      className="fixed top-0 left-0 right-0 z-30 glass-panel border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
        <Link to="/" data-testid="nav-logo" className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-neon-cyan shadow-[0_0_12px_#00F0FF] animate-pulse-glow" />
          <span className="font-display font-black text-lg tracking-tighter text-white text-glow-cyan">
            ROLL<span className="text-neon-cyan">.IO</span>
          </span>
        </Link>
        <nav className="flex items-center gap-2">
          <Link
            data-testid="nav-levels"
            to="/levels"
            className={`px-3 py-1.5 rounded-full text-xs uppercase tracking-[0.2em] font-bold transition ${
              current === "levels"
                ? "text-neon-cyan text-glow-cyan"
                : "text-white/60 hover:text-white"
            }`}
          >
            Levels
          </Link>
          <Link
            data-testid="nav-profile"
            to="/profile"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs uppercase tracking-[0.2em] font-bold transition ${
              current === "profile"
                ? "text-neon-cyan text-glow-cyan"
                : "text-white/60 hover:text-white"
            }`}
          >
            <User size={14} weight="bold" />
            Profile
            <CaretRight size={12} weight="bold" />
          </Link>
        </nav>
      </div>
    </header>
  );
}
