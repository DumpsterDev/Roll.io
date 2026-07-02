// Procedural, deterministic level generator for Roll.io
// World coordinates: 1600 x 900 (we scale on render)
// Each level returns:
//   platforms: [{x,y,w,h}] static rectangles
//   hazards:   [{x,y,w,h}] falling triggers (kill zones)
//   start:     {x,y}
//   goal:      {x,y,r}
//   ink:       number (drawing budget in px)
//   name:      string

// Deterministic pseudo-random from seed
function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const WORLD_W = 1600;
export const WORLD_H = 900;
export const TOTAL_LEVELS = 50;

export function generateLevel(levelId) {
  const rand = mulberry32(levelId * 9973 + 17);
  const difficulty = Math.min(1, levelId / 50); // 0..1

  const platforms = [];
  const hazards = [];

  // Difficulty-scaled parameters
  const gapMin = 90 + difficulty * 90;   // 90..180
  const gapMax = 140 + difficulty * 220; // 140..360
  const segMin = 120 - difficulty * 40;  // 120..80
  const segMax = 220 - difficulty * 60;  // 220..160

  const startX = 60;
  const startY = 300 + rand() * 120;

  // Start platform
  platforms.push({ x: startX + 90, y: startY + 40, w: 200, h: 20 });

  let cursorX = startX + 190;
  let cursorY = startY + 40;

  while (cursorX < WORLD_W - 300) {
    // Gap
    const gap = gapMin + rand() * (gapMax - gapMin);
    cursorX += gap;

    // Optional vertical shift
    const dy = (rand() - 0.5) * (120 + difficulty * 200);
    cursorY = Math.max(200, Math.min(WORLD_H - 200, cursorY + dy));

    // Next platform
    const segLen = segMin + rand() * (segMax - segMin);
    platforms.push({ x: cursorX + segLen / 2, y: cursorY, w: segLen, h: 20 });

    // Occasional spike/hazard on the platform after level 5
    if (levelId > 5 && rand() < 0.3 + difficulty * 0.3) {
      const hw = 30 + rand() * 40;
      hazards.push({
        x: cursorX + segLen / 2 + (rand() - 0.5) * (segLen - hw - 30),
        y: cursorY - 24,
        w: hw,
        h: 18,
      });
    }

    cursorX += segLen;
  }

  // Ending platform (goal pedestal)
  const goalPlat = { x: WORLD_W - 90, y: cursorY, w: 180, h: 20 };
  platforms.push(goalPlat);

  const goal = { x: WORLD_W - 90, y: cursorY - 40, r: 22 };
  const start = { x: startX + 50, y: startY - 20, r: 18 };

  // Ink budget: harder levels get less
  const baseInk = 1600;
  const ink = Math.round(baseInk - difficulty * 900); // ~1600 -> ~700

  return {
    id: levelId,
    name: `Level ${String(levelId).padStart(2, "0")}`,
    platforms,
    hazards,
    start,
    goal,
    ink,
    difficulty,
  };
}

export function getAllLevels() {
  return Array.from({ length: TOTAL_LEVELS }, (_, i) => generateLevel(i + 1));
}
