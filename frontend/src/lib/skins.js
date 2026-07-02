// Skins registry + unlock logic. Images are optional — drop PNGs into
// /public/skins/<id>.png later and they will be used automatically.
// Falls back to a colored/gradient orb when no image is present.

export const SKINS = [
  { id: "cyan",       name: "Default",       color: "#00F0FF", glow: "#00F0FF", unlock: { type: "default" } },
  { id: "lime",       name: "Lime Bolt",     color: "#39FF14", glow: "#39FF14", unlock: { type: "beat_level",   value: 5,  label: "Beat level 05" } },
  { id: "magenta",    name: "Hot Magenta",   color: "#FF3CE0", glow: "#FF3CE0", unlock: { type: "beat_level",   value: 10, label: "Beat level 10" } },
  { id: "sunburst",   name: "Sunburst",      color: "#FFB800", glow: "#FF6A00", unlock: { type: "beat_level",   value: 20, label: "Beat level 20" } },
  { id: "ice",        name: "Ice Core",      color: "#B8F1FF", glow: "#7CE0FF", unlock: { type: "beat_level",   value: 30, label: "Beat level 30" } },
  { id: "eclipse",    name: "Eclipse",       color: "#0B0B12", glow: "#FFFFFF", unlock: { type: "beat_level",   value: 40, label: "Beat level 40" } },
  { id: "prism",      name: "Prism",         color: "#FFFFFF", glow: "#FF00E6", unlock: { type: "beat_level",   value: 50, label: "Beat all 50 levels" } },
  { id: "sniper",     name: "Sniper",        color: "#FF003C", glow: "#FF003C", unlock: { type: "three_stars",  value: 10, label: "3★ on level 10" } },
  { id: "artisan",    name: "Artisan",       color: "#C77BFF", glow: "#C77BFF", unlock: { type: "three_stars",  value: 25, label: "3★ on level 25" } },
  { id: "godhand",    name: "God Hand",      color: "#FFE600", glow: "#FFE600", unlock: { type: "three_stars",  value: 50, label: "3★ on level 50" } },
  { id: "rising",     name: "Rising Star",   color: "#FF9BE7", glow: "#FF9BE7", unlock: { type: "total_stars",  value: 15, label: "Collect 15 stars" } },
  { id: "constellation", name: "Constellation", color: "#8BD3FF", glow: "#8BD3FF", unlock: { type: "total_stars", value: 50,  label: "Collect 50 stars" } },
  { id: "galaxy",     name: "Galaxy",        color: "#8A5CFF", glow: "#00F0FF", unlock: { type: "total_stars",  value: 100, label: "Collect 100 stars" } },
  { id: "cosmos",     name: "Cosmos",        color: "#00FFA6", glow: "#FF00E6", unlock: { type: "total_stars",  value: 150, label: "Collect all 150 stars" } },
];

const EQUIPPED_KEY = "rollio_skin_v1";

export function getEquippedSkinId() {
  return localStorage.getItem(EQUIPPED_KEY) || "cyan";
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

export function getUnlockedIds(progress) {
  return SKINS.filter((s) => isUnlocked(s, progress)).map((s) => s.id);
}

export function getSkinById(id) {
  return SKINS.find((s) => s.id === id) || SKINS[0];
}

export function skinImageUrl(id) {
  return `${process.env.PUBLIC_URL || ""}/skins/${id}.png`;
}
