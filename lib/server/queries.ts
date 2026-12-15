export const APP_COLUMNS = `a.id, a.name, a.tagline, a.category, a.logo_url AS "logoUrl", a.status,
  a.reject_reason AS "rejectReason", a.created_at AS "createdAt",
  u.username AS developer, a.developer_uid AS "developerUid",
  COALESCE(r.avg_stars, 0)::float AS "avgRating", COALESCE(r.cnt, 0)::int AS "ratingCount",
  COALESCE(o.opens, 0)::int AS "weeklyOpens",
  (COALESCE(o.opens, 0) + 3 * COALESCE(rr.cnt, 0))::int AS trending`;

export const APP_JOINS = `FROM apps a
  JOIN users u ON u.uid = a.developer_uid
  LEFT JOIN (
    SELECT rt.app_id, AVG(rt.stars) AS avg_stars, COUNT(*) AS cnt
    FROM ratings rt JOIN users ru ON ru.uid = rt.user_uid AND NOT ru.banned
    GROUP BY rt.app_id
  ) r ON r.app_id = a.id
  LEFT JOIN (
    SELECT ao.app_id, COUNT(*) AS opens
    FROM app_opens ao JOIN users ou ON ou.uid = ao.user_uid AND NOT ou.banned
    WHERE ao.day > CURRENT_DATE - 7
    GROUP BY ao.app_id
  ) o ON o.app_id = a.id
  LEFT JOIN (
    SELECT rt.app_id, COUNT(*) AS cnt
    FROM ratings rt JOIN users ru ON ru.uid = rt.user_uid AND NOT ru.banned
    WHERE rt.created_at > now() - interval '7 days'
    GROUP BY rt.app_id
  ) rr ON rr.app_id = a.id`;

export const APP_ORDER: Record<string, string> = {
  trending: "trending DESC, a.created_at DESC",
  newest: "COALESCE(a.approved_at, a.created_at) DESC",
  top: `((COALESCE(r.cnt, 0) * COALESCE(r.avg_stars, 0) + 3 * 3.5) / (COALESCE(r.cnt, 0) + 3)) DESC, a.created_at DESC`,
};
