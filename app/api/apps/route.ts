import { CATEGORIES } from "@/lib/categories";
import { authenticate, requireWriter } from "@/lib/server/auth";
import { db, enforceLimit, query } from "@/lib/server/db";
import { HttpError, handle, readJson } from "@/lib/server/http";
import { APP_COLUMNS, APP_JOINS, APP_ORDER } from "@/lib/server/queries";
import { appInputSchema } from "@/lib/server/schemas";

export const GET = handle(async (req) => {
  await authenticate(req);
  const sql = await db();
  const params = new URL(req.url).searchParams;
  const q = (params.get("q") ?? "").trim().slice(0, 60);
  const category = params.get("category") ?? "";
  const sort = params.get("sort") ?? "trending";
  const offset = Math.max(0, Math.min(Number(params.get("offset")) || 0, 10000));

  const where = ["a.status = 'approved'", "NOT u.banned"];
  const values: unknown[] = [];
  if ((CATEGORIES as readonly string[]).includes(category)) {
    values.push(category);
    where.push(`a.category = $${values.length}`);
  }
  if (q) {
    values.push(`%${q.replace(/[\\%_]/g, "\\$&")}%`);
    const n = values.length;
    where.push(`(a.name ILIKE $${n} OR a.tagline ILIKE $${n} OR a.description ILIKE $${n})`);
  }

  const order = APP_ORDER[sort] ?? APP_ORDER.trending;
  const apps = await query(
    sql,
    `SELECT ${APP_COLUMNS} ${APP_JOINS} WHERE ${where.join(" AND ")} ORDER BY ${order} LIMIT 30 OFFSET ${offset}`,
    values,
  );
  return { apps };
});

export const POST = handle(async (req) => {
  const viewer = await authenticate(req);
  requireWriter(viewer);
  const input = appInputSchema.parse(await readJson(req));
  const sql = await db();

  await enforceLimit(
    sql,
    `SELECT COUNT(*)::int AS c FROM apps WHERE developer_uid = $1 AND created_at > now() - interval '1 day'`,
    [viewer.uid],
    3,
    "You can submit up to 3 apps per day. Please try again tomorrow.",
  );
  await enforceLimit(
    sql,
    `SELECT COUNT(*)::int AS c FROM apps WHERE developer_uid = $1 AND status = 'pending'`,
    [viewer.uid],
    5,
    "You already have 5 apps waiting for review. Please wait for approval first.",
  );

  try {
    const rows = await query(
      sql,
      `INSERT INTO apps (name, tagline, description, category, logo_url, screenshots, launch_url, developer_uid)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8) RETURNING id`,
      [
        input.name,
        input.tagline,
        input.description,
        input.category,
        input.logoUrl,
        JSON.stringify(input.screenshots),
        input.launchUrl,
        viewer.uid,
      ],
    );
    return { id: rows[0].id };
  } catch (error) {
    if ((error as { code?: string }).code === "23505") {
      throw new HttpError(409, "An app with this launch link has already been submitted.");
    }
    throw error;
  }
});
