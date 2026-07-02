import axios from "axios";
import { getUserId } from "./user";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export async function fetchProgress() {
  const uid = getUserId();
  const res = await axios.get(`${API}/progress/${uid}`);
  return res.data;
}

export async function submitResult({ levelId, stars, inkRemaining }) {
  const uid = getUserId();
  const res = await axios.post(`${API}/progress`, {
    user_id: uid,
    level_id: levelId,
    stars,
    ink_remaining: inkRemaining,
  });
  return res.data;
}
