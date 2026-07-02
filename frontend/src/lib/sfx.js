// Simple SFX helper — plays short local sounds. Fails silently if files are
// missing so the game keeps working without any audio assets.
const cache = {};
const base = (process.env.PUBLIC_URL || "") + "/audio/";

function get(name) {
  if (!cache[name]) {
    const a = new Audio(base + name);
    a.preload = "auto";
    a.volume = 0.5;
    cache[name] = a;
  }
  return cache[name];
}

export function playSfx(name) {
  try {
    const a = get(name);
    a.currentTime = 0;
    const p = a.play();
    if (p && typeof p.catch === "function") p.catch(() => {});
  } catch {
    /* ignore */
  }
}

export function stopSfx(name) {
  try {
    const a = get(name);
    a.pause();
    a.currentTime = 0;
  } catch {
    /* ignore */
  }
}

export const SFX = {
  win: "win.mp3",
  lose: "lose.mp3",
  draw: "draw.mp3",
};
