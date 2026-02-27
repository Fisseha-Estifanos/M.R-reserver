import { z } from "zod";
import { createError, readBody } from "h3";
import { getDb } from "../../../utils/db";
import { requireUser } from "../../../utils/auth";

const schema = z.object({
  startTime: z.string(),
  endTime: z.string()
});

const MAX_DURATION_MS = 2 * 60 * 60 * 1000;

export default defineEventHandler(async (event) => {
  const user = requireUser(event);
  const db = getDb();
  const roomId = Number(event.context.params?.id);
  if (!roomId) {
    throw createError({ statusCode: 400, statusMessage: "Invalid room" });
  }

  const body = await readBody(event);
  const input = schema.parse(body);
  const start = new Date(input.startTime);
  const end = new Date(input.endTime);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    throw createError({ statusCode: 400, statusMessage: "Invalid time" });
  }

  if (end <= start) {
    throw createError({ statusCode: 400, statusMessage: "End must be after start" });
  }

  if (end.getTime() - start.getTime() > MAX_DURATION_MS) {
    throw createError({ statusCode: 400, statusMessage: "Max reservation is 2 hours" });
  }

  const overlap = db
    .prepare(
      `SELECT id FROM reservations
       WHERE room_id = ?
         AND start_time < ?
         AND end_time > ?
       LIMIT 1`
    )
    .get(roomId, end.toISOString(), start.toISOString()) as { id: number } | undefined;

  if (overlap) {
    throw createError({ statusCode: 409, statusMessage: "Time slot is already reserved" });
  }

  const createdAt = new Date().toISOString();
  const result = db
    .prepare(
      "INSERT INTO reservations (room_id, user_id, start_time, end_time, created_at) VALUES (?, ?, ?, ?, ?)"
    )
    .run(roomId, user.id, start.toISOString(), end.toISOString(), createdAt);

  return { id: Number(result.lastInsertRowid) };
});
