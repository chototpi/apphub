import { authenticate, requireWriter } from "@/lib/server/auth";
import { db, enforceLimit, query } from "@/lib/server/db";
import { HttpError, assertCleanText, handle, readJson, toId } from "@/lib/server/http";
import { ratingSchema } from "@/lib/server/schemas";

type Ctx = { params: Promise<{ id: string }> };

export const PUT = handle<Ctx>(async (req, ctx) => {
  const viewer = await authenticate(req);
  requireWriter(viewer);
  const id = toId((await ctx.params).id);
  const input = ratingSchema.parse(await readJson(req));
  if (input.review) assertCleanText(input.review);
  const sql = await db();

  const apps = await query(sql, `SELECT developer_uid, status FROM apps WHERE id = $1`, [id]);
  if (!apps[0] || apps[0].status !== "approved") throw new HttpError(404, "App not found");
  if (apps[0].developer_uid === viewer.uid) throw new HttpError(403, "You can't rate your own app.");

  await enforceLimit(
    sql,
    `SELECT COUNT(*)::int AS c FROM ratings WHERE user_uid = $1 AND updated_at > now() - interval '1 day'`,
    [viewer.uid],
    20,
    "You've reached today's rating limit. Please come back tomorrow.",
  );

  // One rating per user per app is enforced by the primary key; re-rating updates the existing row.
  await query(
    sql,
    `INSERT INTO ratings (app_id, user_uid, stars, review) VALUES ($1, $2, $3, $4)
     ON CONFLICT (app_id, user_uid) DO UPDATE SET stars = EXCLUDED.stars, review = EXCLUDED.review, updated_at = now()`,
    [id, viewer.uid, input.stars, input.review],
  );
  return { ok: true };
});

export const DELETE = handle<Ctx>(async (req, ctx) => {
  const viewer = await authenticate(req);
  const id = toId((await ctx.params).id);
  const sql = await db();
  await query(sql, `DELETE FROM ratings WHERE app_id = $1 AND user_uid = $2`, [id, viewer.uid]);
  return { ok: true };
});
