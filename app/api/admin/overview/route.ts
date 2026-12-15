import { authenticate, requireAdmin } from "@/lib/server/auth";
import { db, query } from "@/lib/server/db";
import { handle } from "@/lib/server/http";

export const GET = handle(async (req) => {
  const viewer = await authenticate(req);
  requireAdmin(viewer);
  const sql = await db();
  const q = (new URL(req.url).searchParams.get("q") ?? "").trim().slice(0, 60);

  const stats = await query(
    sql,
    `SELECT (SELECT COUNT(*)::int FROM users) AS users,
            (SELECT COUNT(*)::int FROM apps WHERE status = 'approved') AS approved,
            (SELECT COUNT(*)::int FROM apps WHERE status = 'pending') AS pending,
            (SELECT COUNT(*)::int FROM reports WHERE NOT resolved) AS reports`,
  );

  const pending = await query(
    sql,
    `SELECT a.id, a.name, a.tagline, a.description, a.category, a.logo_url AS "logoUrl", a.launch_url AS "launchUrl",
            a.screenshots, a.created_at AS "createdAt", u.username AS developer, a.developer_uid AS "developerUid"
     FROM apps a JOIN users u ON u.uid = a.developer_uid
     WHERE a.status = 'pending' ORDER BY a.created_at ASC LIMIT 50`,
  );

  const reports = await query(
    sql,
    `SELECT rp.id, rp.target_type AS "targetType", rp.target_id AS "targetId", rp.reason, rp.created_at AS "createdAt",
            ru.username AS reporter,
            CASE rp.target_type
              WHEN 'app' THEN (SELECT name FROM apps WHERE id = rp.target_id)
              WHEN 'comment' THEN (SELECT body FROM comments WHERE id = rp.target_id)
              WHEN 'review' THEN (SELECT review FROM ratings WHERE id = rp.target_id)
            END AS preview,
            CASE rp.target_type
              WHEN 'app' THEN rp.target_id
              WHEN 'comment' THEN (SELECT app_id FROM comments WHERE id = rp.target_id)
              WHEN 'review' THEN (SELECT app_id FROM ratings WHERE id = rp.target_id)
            END AS "appId"
     FROM reports rp JOIN users ru ON ru.uid = rp.reporter_uid
     WHERE NOT rp.resolved ORDER BY rp.created_at ASC LIMIT 50`,
  );

  const params: unknown[] = [];
  let filter = "";
  if (q) {
    params.push(`%${q.replace(/[\\%_]/g, "\\$&")}%`);
    filter = `WHERE u.username ILIKE $1`;
  }
  const users = await query(
    sql,
    `SELECT u.uid, u.username, u.banned, u.created_at AS "joinedAt",
            (SELECT COUNT(*)::int FROM apps WHERE developer_uid = u.uid) AS apps,
            (SELECT COUNT(*)::int FROM ratings WHERE user_uid = u.uid) AS ratings,
            (SELECT COUNT(*)::int FROM comments WHERE user_uid = u.uid) AS comments
     FROM users u ${filter} ORDER BY u.last_seen DESC LIMIT 60`,
    params,
  );

  return { stats: stats[0], pending, reports, users };
});
