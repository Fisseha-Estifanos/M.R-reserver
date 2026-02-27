import { getDb } from "../../utils/db";
import { createError } from "h3";
import { requireUser } from "../../utils/auth";

export default defineEventHandler((event) => {
  const user = requireUser(event);
  const db = getDb();
  const reservationId = Number(event.context.params?.id);
  if (!reservationId) {
    throw createError({ statusCode: 400, statusMessage: "Invalid reservation" });
  }

  const existing = db
    .prepare("SELECT user_id FROM reservations WHERE id = ?")
    .get(reservationId) as { user_id: number } | undefined;

  if (!existing) {
    throw createError({ statusCode: 404, statusMessage: "Reservation not found" });
  }

  if (existing.user_id !== user.id) {
    throw createError({ statusCode: 403, statusMessage: "Forbidden" });
  }

  db.prepare("DELETE FROM reservations WHERE id = ?").run(reservationId);
  return { ok: true };
});
