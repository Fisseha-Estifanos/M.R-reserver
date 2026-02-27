import { randomBytes, timingSafeEqual, scryptSync } from "node:crypto";
import { getDb } from "./db";
import { getCookie, setCookie, deleteCookie, H3Event, createError } from "h3";

const SESSION_COOKIE = "rr_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 365; // 1 year

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const derived = scryptSync(password, salt, 64).toString("hex");
  return timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(derived, "hex"));
}

export function createSession(userId: number) {
  const token = randomBytes(32).toString("hex");
  const db = getDb();
  const createdAt = new Date().toISOString();
  db.prepare("INSERT INTO sessions (token, user_id, created_at) VALUES (?, ?, ?)").run(
    token,
    userId,
    createdAt
  );
  return token;
}

export function setSessionCookie(event: H3Event, token: string) {
  setCookie(event, SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS
  });
}

export function clearSessionCookie(event: H3Event) {
  deleteCookie(event, SESSION_COOKIE, { path: "/" });
}

export function getSessionUser(event: H3Event) {
  const token = getCookie(event, SESSION_COOKIE);
  if (!token) return null;

  const db = getDb();
  const session = db
    .prepare(
      "SELECT users.id, users.name, users.email FROM sessions JOIN users ON sessions.user_id = users.id WHERE sessions.token = ?"
    )
    .get(token) as { id: number; name: string; email: string } | undefined;

  return session || null;
}

export function deleteSession(token: string) {
  const db = getDb();
  db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
}

export function requireUser(event: H3Event) {
  const user = getSessionUser(event);
  if (!user) {
    throw createError({ statusCode: 401, statusMessage: "Unauthorized" });
  }
  return user;
}
