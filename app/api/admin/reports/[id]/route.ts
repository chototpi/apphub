import { z } from "zod";
import { authenticate, requireAdmin } from "@/lib/server/auth";
import { db, query } from "@/lib/server/db";
import { HttpError, handle, readJson, toId } from "@/lib/server/http";

type Ctx = { params: Promise<{ id: string }> };

const schema = z.object({ action: z.enum(["dismiss", "takedown"]) });

export const POST = handle<Ctx>(async (req, ctx) => {
  const viewer = await authenticate(req);
  requireAdmin(viewer);
  const id = toId((await ctx.params).id);
  const { action } = schema.parse(await readJson(req));
  const sql = await db();

  const reports = await query(sql, `SELECT target_type, target_id FROM reports WHERE id = $1`, [id]);
  const report = reports[0];
  if (!report) throw new HttpError(404, "Report not found");

  if (action === "takedown") {
    if (report.target_type === "comment") {
      await query(sql, `UPDATE comments SET hidden = true WHERE id = $1`, [report.target_id]);
    } else if (report.target_type === "review") {
      await query(sql, `UPDATE ratings SET hidden = true WHERE id = $1`, [report.target_id]);
    } else {
      await query(
        sql,
        `UPDATE apps SET status = 'rejected', reject_reason = 'Removed by moderators after a report.', approved_at = NULL WHERE id = $1`,
        [report.target_id],
      );
    }
  }

  await query(sql, `UPDATE reports SET resolved = true WHERE target_type = $1 AND target_id = $2`, [
    report.target_type,
    report.target_id,
  ]);
  return { ok: true };
});
