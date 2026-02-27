import { z } from "zod";
import { createError, readBody } from "h3";
import { getDb } from "../../utils/db";
import { verifyPassword, createSession, setSessionCookie } from "../../utils/auth";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const input = schema.parse(body);
  const db = getDb();

  const user = db
    .prepare("SELECT id, name, email, password_hash FROM users WHERE email = ?")
    .get(input.email) as { id: number; name: string; email: string; password_hash: string } | undefined;

  if (!user || !verifyPassword(input.password, user.password_hash)) {
    throw createError({ statusCode: 401, statusMessage: "Invalid credentials" });
  }

  const token = createSession(user.id);
  setSessionCookie(event, token);

  return { id: user.id, name: user.name, email: user.email };
});
