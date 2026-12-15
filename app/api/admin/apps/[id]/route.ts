import { z } from "zod";
import { authenticate, requireAdmin } from "@/lib/server/auth";
import { db, query } from "@/lib/server/db";
import { HttpError, handle, readJson, toId } from "@/lib/server/http";

type Ctx = { params: Promise<{ id: string }> };

const schema = z.object({
  action: z.enum(["approve", "reject"]),
  reason: z.string().trim().max(300).default(""),
});

export const POST = handle<Ctx>(async (req, ctx) => {
  const viewer = await authenticate(req);
  requireAdmin(viewer);
  const id = toId((await ctx.params).id);
  const { action, reason } = schema.parse(await readJson(req));
  const sql = await db();

  const rows =
    action === "approve"
      ? await query(
          sql,
          `UPDATE apps SET status = 'approved', reject_reason = '', approved_at = now() WHERE id = $1 RETURNING id`,
          [id],
        )
      : await query(sql, `UPDATE apps SET status = 'rejected', reject_reason = $2, approved_at = NULL WHERE id = $1 RETURNING id`, [
          id,
          reason || "Does not meet the listing guidelines.",
        ]);
  if (!rows[0]) throw new HttpError(404, "App not found");
  return { ok: true };
});
