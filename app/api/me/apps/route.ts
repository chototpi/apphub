import { authenticate } from "@/lib/server/auth";
import { db, query } from "@/lib/server/db";
import { handle } from "@/lib/server/http";
import { APP_COLUMNS, APP_JOINS } from "@/lib/server/queries";

export const GET = handle(async (req) => {
  const viewer = await authenticate(req);
  const sql = await db();
  const apps = await query(
    sql,
    `SELECT ${APP_COLUMNS},
       (SELECT COUNT(*)::int FROM app_opens ao WHERE ao.app_id = a.id) AS "totalOpens",
       (SELECT COUNT(*)::int FROM comments c WHERE c.app_id = a.id AND NOT c.hidden) AS "commentCount"
     ${APP_JOINS} WHERE a.developer_uid = $1 ORDER BY a.created_at DESC`,
    [viewer.uid],
  );
  return { apps };
});
