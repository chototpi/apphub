import { authenticate, requireWriter } from "@/lib/server/auth";
import { db, query } from "@/lib/server/db";
import { handle, toId } from "@/lib/server/http";

type Ctx = { params: Promise<{ id: string }> };

// One counted open per user, per app, per day; developers opening their own app never count.
export const POST = handle<Ctx>(async (req, ctx) => {
  const viewer = await authenticate(req);
  requireWriter(viewer);
  const id = toId((await ctx.params).id);
  const sql = await db();
  await query(
    sql,
    `INSERT INTO app_opens (app_id, user_uid)
     SELECT a.id, $2 FROM apps a WHERE a.id = $1 AND a.status = 'approved' AND a.developer_uid <> $2
     ON CONFLICT DO NOTHING`,
    [id, viewer.uid],
  );
  return { ok: true };
});
