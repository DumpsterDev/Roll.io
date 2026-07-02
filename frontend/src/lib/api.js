// Local, static-first storage — no backend, works on CrazyGames / itch / any static host.
import { getUserId } from "./user";

const KEY = "rollio_progress_v1";

function readAll() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { user_id: getUserId(), levels: {}, total_stars: 0, updated_at: new Date().toISOString() };
    const parsed = JSON.parse(raw);
    return {
      user_id: parsed.user_id || getUserId(),
      levels: parsed.levels || {},
      total_stars: parsed.total_stars || 0,
      updated_at: parsed.updated_at || new Date().toISOString(),
    };
  } catch {
    return { user_id: getUserId(), levels: {}, total_stars: 0, updated_at: new Date().toISOString() };
  }
}

function writeAll(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* quota / private mode — ignore */
  }
}

export async function fetchProgress() {
  return readAll();
}

export async function submitResult({ levelId, stars, inkRemaining }) {
  const state = readAll();
  const key = String(levelId);
  const prior = state.levels[key];
  const nextResult = {
    level_id: levelId,
    stars: Math.max(0, Math.min(3, stars || 0)),
    ink_remaining: inkRemaining || 0,
    completed_at: new Date().toISOString(),
  };
  // Keep best result (stars, then ink)
  if (
    !prior ||
    nextResult.stars > (prior.stars || 0) ||
    (nextResult.stars === (prior.stars || 0) && nextResult.ink_remaining > (prior.ink_remaining || 0))
  ) {
    state.levels[key] = nextResult;
  }
  state.total_stars = Object.values(state.levels).reduce((sum, r) => sum + (r.stars || 0), 0);
  state.updated_at = new Date().toISOString();
  writeAll(state);
  return state;
}

export function resetProgress() {
  localStorage.removeItem(KEY);
}
