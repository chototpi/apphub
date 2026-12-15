import { authenticate } from "@/lib/server/auth";
import { db, query } from "@/lib/server/db";
import { HttpError, handle, toId } from "@/lib/server/http";

type Ctx = { params: Promise<{ id: string }> };

export const DELETE = handle<Ctx>(async (req, ctx) => {
  const viewer = await authenticate(req);
  const id = toId((await ctx.params).id);
  const sql = await db();
  const rows = viewer.isAdmin
    ? await query(sql, `DELETE FROM comments WHERE id = $1 RETURNING id`, [id])
    : await query(sql, `DELETE FROM comments WHERE id = $1 AND user_uid = $2 RETURNING id`, [id, viewer.uid]);
  if (!rows[0]) throw new HttpError(404, "Comment not found");
  return { ok: true };
});
