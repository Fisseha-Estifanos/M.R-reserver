import { getDb } from "../../../utils/db";
import { createError, getQuery } from "h3";

export default defineEventHandler((event) => {
  const db = getDb();
  const roomId = Number(event.context.params?.id);
  const query = getQuery(event);
  const from = typeof query.from === "string" ? query.from : "";
  const to = typeof query.to === "string" ? query.to : "";

  if (!roomId) {
    throw createError({ statusCode: 400, statusMessage: "Invalid room" });
  }

  const rows = db
    .prepare(
      `SELECT reservations.id, reservations.start_time, reservations.end_time, reservations.user_id,
              users.name as user_name
       FROM reservations
       JOIN users ON users.id = reservations.user_id
       WHERE reservations.room_id = ?
         AND reservations.start_time >= ?
         AND reservations.end_time <= ?
       ORDER BY reservations.start_time`
    )
    .all(roomId, from, to);

  return rows;
});
