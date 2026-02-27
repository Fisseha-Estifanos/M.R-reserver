import { z } from "zod";
import { createError, readBody } from "h3";
import { getDb } from "../../utils/db";
import { hashPassword, createSession, setSessionCookie } from "../../utils/auth";

const schema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8)
});

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const input = schema.parse(body);
  const db = getDb();

  const existing = db
    .prepare("SELECT id FROM users WHERE email = ?")
    .get(input.email) as { id: number } | undefined;
  if (existing) {
    throw createError({ statusCode: 409, statusMessage: "Email already in use" });
  }

  const createdAt = new Date().toISOString();
  const passwordHash = hashPassword(input.password);
  const result = db
    .prepare("INSERT INTO users (name, email, password_hash, created_at) VALUES (?, ?, ?, ?)")
    .run(input.name, input.email, passwordHash, createdAt);

  const userId = Number(result.lastInsertRowid);
  const token = createSession(userId);
  setSessionCookie(event, token);

  return { id: userId, name: input.name, email: input.email };
});
