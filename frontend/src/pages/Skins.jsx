import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Lock, Check } from "@phosphor-icons/react";
import { toast } from "sonner";
import { SKINS, isUnlocked, getEquippedSkinId, setEquippedSkinId } from "@/lib/skins";
import { fetchProgress } from "@/lib/api";

export default function Skins() {
  const [progress, setProgress] = useState({ levels: {}, total_stars: 0 });
  const [equipped, setEquipped] = useState(getEquippedSkinId());

  useEffect(() => {
    fetchProgress().then(setProgress).catch(() => {});
  }, []);

  const equip = (skin) => {
    if (!isUnlocked(skin, progress)) return;
    setEquippedSkinId(skin.id);
    setEquipped(skin.id);
    toast.success(`Equipped: ${skin.name}`);
  };

  return (
    <div data-testid="skins-page" className="min-h-screen bg-void text-white relative">
      <div className="absolute inset-0 bg-neon-grid pointer-events-none" />
      <main className="relative max-w-6xl mx-auto px-6 pt-20 pb-20">
        <Link
          to="/"
          data-testid="skins-back"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-white/50 hover:text-white transition mb-6"
        >
          <ArrowLeft size={14} weight="bold" /> Back
        </Link>

        <div className="flex items-end justify-between flex-wrap gap-4 mb-10">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/50">Wardrobe // Skins</p>
            <h1 className="mt-2 font-display font-black text-5xl lg:text-6xl tracking-tighter">
              Suit up, <span className="text-neon-cyan text-glow-cyan">roller</span>.
            </h1>
            <p className="mt-3 font-mono text-sm text-white/50 max-w-lg">
              Unlock skins by beating specific levels, scoring 3★, or collecting total stars.
              Tap an unlocked skin to equip it.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {SKINS.length === 0 && (
            <div className="col-span-full glass-panel rounded-2xl p-10 text-center">
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-neon-cyan">// Empty wardrobe</p>
              <h2 className="mt-2 font-display font-black text-3xl tracking-tighter">No skins yet.</h2>
              <p className="mt-3 font-mono text-sm text-white/60 max-w-md mx-auto">
                Drop PNG files into <span className="text-neon-cyan">src/skins/</span> and rebuild.
                Optional unlock rules go after <span className="text-neon-cyan">__</span> in the filename
                (e.g. <span className="text-neon-cyan">lime__beat_5.png</span>).
              </p>
            </div>
          )}
          {SKINS.map((skin) => {
            const unlocked = isUnlocked(skin, progress);
            const active = equipped === skin.id;
            return (
              <motion.button
                key={skin.id}
                whileHover={unlocked ? { y: -3 } : {}}
                whileTap={unlocked ? { scale: 0.98 } : {}}
                onClick={() => equip(skin)}
                data-testid={`skin-${skin.id}`}
                className={`relative glass-panel rounded-2xl p-5 text-left overflow-hidden transition ${
                  active ? "border-2 border-neon-cyan" : "border border-white/10"
                } ${unlocked ? "cursor-pointer hover:border-neon-cyan/60" : "opacity-55 cursor-not-allowed"}`}
                style={active ? { boxShadow: "0 0 24px rgba(0,240,255,0.35)" } : {}}
              >
                {active && (
                  <span className="absolute top-3 right-3 w-6 h-6 rounded-full bg-neon-cyan text-black inline-flex items-center justify-center">
                    <Check size={12} weight="bold" />
                  </span>
                )}
                {/* Orb preview */}
                <div className="relative aspect-square w-full flex items-center justify-center mb-3">
                  <div
                    className="w-20 h-20 rounded-full bg-cover bg-center"
                    style={{
                      backgroundImage: `url(${skin.image})`,
                      boxShadow: unlocked ? `0 0 30px rgba(0,240,255,0.35)` : "none",
                      filter: unlocked ? "none" : "grayscale(1) brightness(0.55)",
                    }}
                  />
                  {!unlocked && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Lock size={26} weight="fill" className="text-white/70" />
                    </div>
                  )}
                </div>
                <p className="font-display font-black text-base leading-none">{skin.name}</p>
                <p className="mt-1 font-mono text-[10px] text-neon-cyan/80">{skin.id}</p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-white/50">
                  {unlocked ? (active ? "Equipped" : "Tap to equip") : skin.unlock.label}
                </p>
              </motion.button>
            );
          })}
        </div>
      </main>
    </div>
  );
}
