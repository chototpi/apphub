import { z } from "zod";
import { authenticate, requireWriter } from "@/lib/server/auth";
import { db, query } from "@/lib/server/db";
import { assertCleanText, handle, readJson } from "@/lib/server/http";

export const GET = handle(async (req) => {
  const viewer = await authenticate(req);
  return { uid: viewer.uid, username: viewer.username, isAdmin: viewer.isAdmin, banned: viewer.banned };
});

const bioSchema = z.object({ bio: z.string().trim().max(200, "Bio must be 200 characters or fewer") });

export const PATCH = handle(async (req) => {
  const viewer = await authenticate(req);
  requireWriter(viewer);
  const { bio } = bioSchema.parse(await readJson(req));
  if (bio) assertCleanText(bio);
  const sql = await db();
  await query(sql, `UPDATE users SET bio = $1 WHERE uid = $2`, [bio, viewer.uid]);
  return { ok: true };
});
