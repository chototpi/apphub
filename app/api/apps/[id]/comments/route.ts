import { authenticate, requireWriter } from "@/lib/server/auth";
import { db, enforceLimit, query } from "@/lib/server/db";
import { HttpError, assertCleanText, handle, readJson, toId } from "@/lib/server/http";
import { commentSchema } from "@/lib/server/schemas";

type Ctx = { params: Promise<{ id: string }> };

export const GET = handle<Ctx>(async (req, ctx) => {
  await authenticate(req);
  const id = toId((await ctx.params).id);
  const sql = await db();
  const comments = await query(
    sql,
    `SELECT c.id, c.parent_id AS "parentId", c.user_uid AS uid, u.username, c.body, c.created_at AS "createdAt"
     FROM comments c JOIN users u ON u.uid = c.user_uid
     WHERE c.app_id = $1 AND NOT c.hidden AND NOT u.banned
     ORDER BY c.created_at ASC LIMIT 400`,
    [id],
  );
  return { comments };
});

export const POST = handle<Ctx>(async (req, ctx) => {
  const viewer = await authenticate(req);
  requireWriter(viewer);
  const id = toId((await ctx.params).id);
  const input = commentSchema.parse(await readJson(req));
  assertCleanText(input.body);
  const sql = await db();

  const apps = await query(sql, `SELECT status FROM apps WHERE id = $1`, [id]);
  if (!apps[0] || apps[0].status !== "approved") throw new HttpError(404, "App not found");

  let parentId: number | null = null;
  if (input.parentId) {
    const parents = await query(sql, `SELECT id, parent_id FROM comments WHERE id = $1 AND app_id = $2 AND NOT hidden`, [
      input.parentId,
      id,
    ]);
    if (!parents[0]) throw new HttpError(404, "The comment you're replying to no longer exists.");
    parentId = parents[0].parent_id ?? parents[0].id;
  }

  await enforceLimit(
    sql,
    `SELECT COUNT(*)::int AS c FROM comments WHERE user_uid = $1 AND created_at > now() - interval '1 minute'`,
    [viewer.uid],
    4,
    "You're posting too quickly. Please wait a moment.",
  );
  await enforceLimit(
    sql,
    `SELECT COUNT(*)::int AS c FROM comments WHERE user_uid = $1 AND created_at > now() - interval '1 day'`,
    [viewer.uid],
    50,
    "You've reached today's comment limit.",
  );
  await enforceLimit(
    sql,
    `SELECT COUNT(*)::int AS c FROM comments WHERE user_uid = $1 AND lower(body) = lower($2) AND created_at > now() - interval '1 day'`,
    [viewer.uid, input.body],
    1,
    "You already posted that comment.",
  );

  const rows = await query(
    sql,
    `INSERT INTO comments (app_id, user_uid, parent_id, body) VALUES ($1, $2, $3, $4) RETURNING id`,
    [id, viewer.uid, parentId, input.body],
  );
  return { id: rows[0].id };
});
