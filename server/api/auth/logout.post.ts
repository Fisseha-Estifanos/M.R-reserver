import { getCookie } from "h3";
import { clearSessionCookie, deleteSession } from "../../utils/auth";

export default defineEventHandler((event) => {
  const token = getCookie(event, "rr_session");
  if (token) {
    deleteSession(token);
  }
  clearSessionCookie(event);
  return { ok: true };
});
