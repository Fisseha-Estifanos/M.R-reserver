import { getDb } from "../../utils/db";

export default defineEventHandler(() => {
  const db = getDb();
  const rooms = db.prepare("SELECT id, slug, name FROM rooms ORDER BY id").all();
  return rooms;
});
