import { authenticate } from "@/lib/server/auth";
import { db, query } from "@/lib/server/db";
import { HttpError, handle } from "@/lib/server/http";
import { APP_COLUMNS, APP_JOINS } from "@/lib/server/queries";

type Ctx = { params: Promise<{ uid: string }> };

export const GET = handle<Ctx>(async (req, ctx) => {
  const viewer = await authenticate(req);
  const { uid } = await ctx.params;
  if (!uid || uid.length > 100) throw new HttpError(404, "User not found");
  const sql = await db();

  const users = await query(sql, `SELECT uid, username, bio, banned, created_at AS "joinedAt" FROM users WHERE uid = $1`, [uid]);
  const profile = users[0];
  if (!profile || (profile.banned && !viewer.isAdmin)) throw new HttpError(404, "User not found");

  const apps = await query(
    sql,
    `SELECT ${APP_COLUMNS} ${APP_JOINS} WHERE a.developer_uid = $1 AND a.status = 'approved' ORDER BY a.created_at DESC`,
    [uid],
  );
  const reviews = await query(
    sql,
    `SELECT rt.id, rt.app_id AS "appId", a.name AS "appName", rt.stars, rt.review, rt.updated_at AS "createdAt"
     FROM ratings rt JOIN apps a ON a.id = rt.app_id
     WHERE rt.user_uid = $1 AND rt.review <> '' AND NOT rt.hidden AND a.status = 'approved'
     ORDER BY rt.updated_at DESC LIMIT 30`,
    [uid],
  );
  const counts = await query(
    sql,
    `SELECT (SELECT COUNT(*)::int FROM ratings WHERE user_uid = $1) AS ratings,
            (SELECT COUNT(*)::int FROM comments WHERE user_uid = $1 AND NOT hidden) AS comments`,
    [uid],
  );

  return {
    profile: { uid: profile.uid, username: profile.username, bio: profile.bio, joinedAt: profile.joinedAt, banned: profile.banned },
    apps,
    reviews,
    ratingCount: counts[0].ratings,
    commentCount: counts[0].comments,
    isSelf: viewer.uid === uid,
  };
});
