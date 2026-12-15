import { db, query } from "./db";
import { HttpError } from "./http";

export interface Viewer {
  uid: string;
  username: string;
  isAdmin: boolean;
  banned: boolean;
}

const verified = new Map<string, { uid: string; username: string; expires: number }>();

function adminUsernames(): string[] {
  return (process.env.ADMIN_PI_USERNAMES ?? "")
    .split(",")
    .map((name) => name.trim().toLowerCase())
    .filter(Boolean);
}

async function verifyPiToken(token: string): Promise<{ uid: string; username: string }> {
  const cached = verified.get(token);
  if (cached && cached.expires > Date.now()) return cached;

  let response: Response;
  try {
    response = await fetch("https://api.minepi.com/v2/me", {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
  } catch {
    throw new HttpError(503, "Could not reach Pi Network to verify your sign-in. Please try again.");
  }
  if (!response.ok) throw new HttpError(401, "Your Pi sign-in has expired. Please reopen the app.");

  const data = (await response.json()) as { uid?: string; username?: string };
  if (!data.uid || typeof data.uid !== "string") throw new HttpError(401, "Pi sign-in could not be verified.");

  const result = { uid: data.uid, username: (data.username || "Pioneer").slice(0, 64) };
  if (verified.size > 500) verified.clear();
  verified.set(token, { ...result, expires: Date.now() + 60_000 });
  return result;
}

export async function authenticate(req: Request): Promise<Viewer> {
  const header = req.headers.get("authorization") ?? "";
  const match = /^Bearer\s+(\S+)$/i.exec(header);
  if (!match || match[1].length > 4000) throw new HttpError(401, "Please sign in with Pi Network.");

  const identity = await verifyPiToken(match[1]);
  const sql = await db();
  const rows = await query(
    sql,
    `INSERT INTO users (uid, username) VALUES ($1, $2)
     ON CONFLICT (uid) DO UPDATE SET username = EXCLUDED.username, last_seen = now()
     RETURNING banned`,
    [identity.uid, identity.username],
  );

  return {
    uid: identity.uid,
    username: identity.username,
    isAdmin: adminUsernames().includes(identity.username.toLowerCase()),
    banned: Boolean(rows[0]?.banned),
  };
}

export function requireWriter(viewer: Viewer) {
  if (viewer.banned) throw new HttpError(403, "Your account has been restricted by the moderators.");
}

export function requireAdmin(viewer: Viewer) {
  if (!viewer.isAdmin) throw new HttpError(403, "Admins only.");
}
