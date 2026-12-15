import { z } from "zod";
import { authenticate, requireAdmin } from "@/lib/server/auth";
import { db, query } from "@/lib/server/db";
import { HttpError, handle, readJson } from "@/lib/server/http";

type Ctx = { params: Promise<{ uid: string }> };

const schema = z.object({ action: z.enum(["ban", "unban"]) });

export const POST = handle<Ctx>(async (req, ctx) => {
  const viewer = await authenticate(req);
  requireAdmin(viewer);
  const { uid } = await ctx.params;
  const { action } = schema.parse(await readJson(req));
  if (uid === viewer.uid) throw new HttpError(400, "You can't restrict your own account.");
  const sql = await db();
  const rows = await query(sql, `UPDATE users SET banned = $2 WHERE uid = $1 RETURNING uid`, [uid, action === "ban"]);
  if (!rows[0]) throw new HttpError(404, "User not found");
  return { ok: true };
});
