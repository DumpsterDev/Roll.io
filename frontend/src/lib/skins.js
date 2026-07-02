// File-driven skins template.
//
// Any PNG dropped into `src/skins/` becomes a skin at build time.
// If the folder is empty, there are no skins.
//
// Unlock rules are optional and encoded in the filename after `__`:
//   cosmos.png                → always unlocked
//   lime__beat_5.png          → beat level 5
//   sniper__star_10.png       → 3★ on level 10
//   galaxy__total_100.png     → 100 total stars

const req = require.context("../skins", false, /\.png$/);

function titleCase(s) {
  return s
    .split(/[-_]/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function parseUnlock(rule) {
  if (!rule) return { type: "default", label: "Always unlocked" };
  const [type, rawVal] = rule.split("_");
  const value = parseInt(rawVal, 10);
  if (Number.isNaN(value)) return { type: "default", label: "Always unlocked" };
  if (type === "beat") {
    return { type: "beat_level", value, label: `Beat level ${String(value).padStart(2, "0")}` };
  }
  if (type === "star") {
    return { type: "three_stars", value, label: `3★ on level ${String(value).padStart(2, "0")}` };
  }
  if (type === "total") {
    return { type: "total_stars", value, label: `Collect ${value} stars` };
  }
  return { type: "default", label: "Always unlocked" };
}

function fromFile(fileName) {
  // e.g. "./lime__beat_5.png"
  const base = fileName.replace(/^\.\//, "").replace(/\.png$/i, "");
  const [id, rule] = base.split("__");
  return {
    id,
    name: titleCase(id),
    image: req(fileName),
    unlock: parseUnlock(rule),
  };
}

// Always-present built-in skin (no file required).
const DEFAULT_SKIN = {
  id: "default",
  name: "Default",
  image: null,
  color: "#00F0FF",
  glow: "#00F0FF",
  unlock: { type: "default", label: "Always unlocked" },
  builtin: true,
};

export const SKINS = [DEFAULT_SKIN, ...req.keys().map(fromFile)];

const EQUIPPED_KEY = "rollio_skin_v1";

export function getEquippedSkinId() {
  const stored = localStorage.getItem(EQUIPPED_KEY);
  if (stored && SKINS.some((s) => s.id === stored)) return stored;
  return SKINS[0]?.id || null;
}

export function setEquippedSkinId(id) {
  localStorage.setItem(EQUIPPED_KEY, id);
}

export function isUnlocked(skin, progress) {
  const { unlock } = skin;
  const levels = progress?.levels || {};
  const totalStars = progress?.total_stars || 0;
  switch (unlock.type) {
    case "default":
      return true;
    case "beat_level":
      return Boolean(levels[String(unlock.value)]);
    case "three_stars":
      return (levels[String(unlock.value)]?.stars || 0) >= 3;
    case "total_stars":
      return totalStars >= unlock.value;
    default:
      return false;
  }
}

export function getSkinById(id) {
  return SKINS.find((s) => s.id === id) || SKINS[0] || null;
}

export function skinImageUrl(id) {
  const skin = getSkinById(id);
  return skin?.image || "";
}
