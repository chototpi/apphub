import { authenticate } from "@/lib/server/auth";
import { db, query } from "@/lib/server/db";
import { handle, toId } from "@/lib/server/http";

type Ctx = { params: Promise<{ id: string }> };

export const GET = handle<Ctx>(async (req, ctx) => {
  await authenticate(req);
  const id = toId((await ctx.params).id);
  const sql = await db();
  const reviews = await query(
    sql,
    `SELECT rt.id, rt.user_uid AS uid, u.username, rt.stars, rt.review, rt.updated_at AS "createdAt"
     FROM ratings rt JOIN users u ON u.uid = rt.user_uid
     WHERE rt.app_id = $1 AND rt.review <> '' AND NOT rt.hidden AND NOT u.banned
     ORDER BY rt.updated_at DESC LIMIT 100`,
    [id],
  );
  return { reviews };
});
