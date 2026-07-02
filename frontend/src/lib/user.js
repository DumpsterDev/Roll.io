// Simple localStorage-backed anonymous user id
const KEY = "rollio_user_id";

export function getUserId() {
  let id = localStorage.getItem(KEY);
  if (!id) {
    id = `u_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`;
    localStorage.setItem(KEY, id);
  }
  return id;
}
