import { authenticate, requireWriter } from "@/lib/server/auth";
import { db, enforceLimit, query } from "@/lib/server/db";
import { HttpError, handle, readJson } from "@/lib/server/http";
import { reportSchema } from "@/lib/server/schemas";

const TARGET_TABLE = { app: "apps", comment: "comments", review: "ratings" } as const;

export const POST = handle(async (req) => {
  const viewer = await authenticate(req);
  requireWriter(viewer);
  const input = reportSchema.parse(await readJson(req));
  const sql = await db();

  await enforceLimit(
    sql,
    `SELECT COUNT(*)::int AS c FROM reports WHERE reporter_uid = $1 AND created_at > now() - interval '1 day'`,
    [viewer.uid],
    15,
    "You've reached today's report limit.",
  );

  const exists = await query(sql, `SELECT id FROM ${TARGET_TABLE[input.type]} WHERE id = $1`, [input.id]);
  if (!exists[0]) throw new HttpError(404, "That item no longer exists.");

  await query(
    sql,
    `INSERT INTO reports (target_type, target_id, reporter_uid, reason) VALUES ($1, $2, $3, $4)
     ON CONFLICT (target_type, target_id, reporter_uid) DO NOTHING`,
    [input.type, input.id, viewer.uid, input.reason],
  );
  return { ok: true };
});
