import { getDb } from "../../utils/db";
import { getQuery } from "h3";
import { requireUser } from "../../utils/auth";

export default defineEventHandler((event) => {
  const user = requireUser(event);
  const db = getDb();
  const query = getQuery(event);
  const from = typeof query.from === "string" ? query.from : "";
  const to = typeof query.to === "string" ? query.to : "";

  const rows = db
    .prepare(
      `SELECT reservations.id, reservations.start_time, reservations.end_time, reservations.room_id,
              rooms.name as room_name
       FROM reservations
       JOIN rooms ON rooms.id = reservations.room_id
       WHERE reservations.user_id = ?
         AND reservations.start_time >= ?
         AND reservations.end_time <= ?
       ORDER BY reservations.start_time`
    )
    .all(user.id, from, to);

  return rows;
});
