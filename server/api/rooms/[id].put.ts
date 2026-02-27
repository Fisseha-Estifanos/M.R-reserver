import { z } from "zod";
import { getDb } from "../../utils/db";
import { requireUser } from "../../utils/auth";
import { createError, readBody } from "h3";

const schema = z.object({
  name: z.string().min(1)
});

export default defineEventHandler(async (event) => {
  requireUser(event);
  const db = getDb();
  const roomId = Number(event.context.params?.id);
  if (!roomId) {
    throw createError({ statusCode: 400, statusMessage: "Invalid room" });
  }

  const body = await readBody(event);
  const input = schema.parse(body);

  const existing = db.prepare("SELECT id FROM rooms WHERE id = ?").get(roomId) as { id: number } | undefined;
  if (!existing) {
    throw createError({ statusCode: 404, statusMessage: "Room not found" });
  }

  db.prepare("UPDATE rooms SET name = ? WHERE id = ?").run(input.name, roomId);
  return { ok: true };
});
