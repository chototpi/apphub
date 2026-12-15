import { authenticate, requireWriter } from "@/lib/server/auth";
import { db, query } from "@/lib/server/db";
import { HttpError, handle, readJson, toId } from "@/lib/server/http";
import { APP_COLUMNS, APP_JOINS } from "@/lib/server/queries";
import { appInputSchema } from "@/lib/server/schemas";

type Ctx = { params: Promise<{ id: string }> };

export const GET = handle<Ctx>(async (req, ctx) => {
  const viewer = await authenticate(req);
  const id = toId((await ctx.params).id);
  const sql = await db();

  const rows = await query(
    sql,
    `SELECT ${APP_COLUMNS}, a.description, a.screenshots, a.launch_url AS "launchUrl",
            u.banned AS "developerBanned"
     ${APP_JOINS} WHERE a.id = $1`,
    [id],
  );
  const app = rows[0];
  if (!app) throw new HttpError(404, "App not found");

  const isOwner = app.developerUid === viewer.uid;
  const visible = app.status === "approved" && !app.developerBanned;
  if (!visible && !isOwner && !viewer.isAdmin) throw new HttpError(404, "App not found");

  const dist = await query(
    sql,
    `SELECT rt.stars, COUNT(*)::int AS c FROM ratings rt
     JOIN users ru ON ru.uid = rt.user_uid AND NOT ru.banned
     WHERE rt.app_id = $1 GROUP BY rt.stars`,
    [id],
  );
  const distribution = [1, 2, 3, 4, 5].map((s) => Number(dist.find((d) => d.stars === s)?.c ?? 0));

  const mine = await query(sql, `SELECT stars, review FROM ratings WHERE app_id = $1 AND user_uid = $2`, [
    id,
    viewer.uid,
  ]);

  return {
    app: { ...app, developerBanned: undefined },
    distribution,
    myRating: mine[0] ? { stars: mine[0].stars, review: mine[0].review } : null,
    isOwner,
    isAdmin: viewer.isAdmin,
  };
});

export const PATCH = handle<Ctx>(async (req, ctx) => {
  const viewer = await authenticate(req);
  requireWriter(viewer);
  const id = toId((await ctx.params).id);
  const input = appInputSchema.parse(await readJson(req));
  const sql = await db();

  try {
    const rows = await query(
      sql,
      `UPDATE apps SET name = $1, tagline = $2, description = $3, category = $4, logo_url = $5,
              screenshots = $6::jsonb, launch_url = $7, status = 'pending', reject_reason = '', approved_at = NULL
       WHERE id = $8 AND developer_uid = $9 RETURNING id`,
      [
        input.name,
        input.tagline,
        input.description,
        input.category,
        input.logoUrl,
        JSON.stringify(input.screenshots),
        input.launchUrl,
        id,
        viewer.uid,
      ],
    );
    if (!rows[0]) throw new HttpError(404, "App not found");
    return { id };
  } catch (error) {
    if ((error as { code?: string }).code === "23505") {
      throw new HttpError(409, "An app with this launch link has already been submitted.");
    }
    throw error;
  }
});

export const DELETE = handle<Ctx>(async (req, ctx) => {
  const viewer = await authenticate(req);
  const id = toId((await ctx.params).id);
  const sql = await db();
  const rows = viewer.isAdmin
    ? await query(sql, `DELETE FROM apps WHERE id = $1 RETURNING id`, [id])
    : await query(sql, `DELETE FROM apps WHERE id = $1 AND developer_uid = $2 RETURNING id`, [id, viewer.uid]);
  if (!rows[0]) throw new HttpError(404, "App not found");
  return { ok: true };
});
