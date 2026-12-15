import { neon } from "@neondatabase/serverless";
import { HttpError } from "./http";

export type Row = Record<string, any>;
type Sql = ReturnType<typeof neon>;

let client: Sql | null = null;
let ready: Promise<void> | null = null;

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (
    uid text PRIMARY KEY,
    username text NOT NULL,
    bio text NOT NULL DEFAULT '',
    banned boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now(),
    last_seen timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS apps (
    id serial PRIMARY KEY,
    name text NOT NULL,
    tagline text NOT NULL,
    description text NOT NULL,
    category text NOT NULL,
    logo_url text NOT NULL,
    screenshots jsonb NOT NULL DEFAULT '[]',
    launch_url text NOT NULL,
    developer_uid text NOT NULL REFERENCES users(uid),
    status text NOT NULL DEFAULT 'pending',
    reject_reason text NOT NULL DEFAULT '',
    created_at timestamptz NOT NULL DEFAULT now(),
    approved_at timestamptz
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS apps_launch_url_unique ON apps (lower(launch_url))`,
  `CREATE INDEX IF NOT EXISTS apps_status_idx ON apps (status, created_at DESC)`,
  `CREATE TABLE IF NOT EXISTS ratings (
    id serial UNIQUE,
    app_id integer NOT NULL REFERENCES apps(id) ON DELETE CASCADE,
    user_uid text NOT NULL REFERENCES users(uid),
    stars smallint NOT NULL CHECK (stars BETWEEN 1 AND 5),
    review text NOT NULL DEFAULT '',
    hidden boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (app_id, user_uid)
  )`,
  `CREATE TABLE IF NOT EXISTS comments (
    id serial PRIMARY KEY,
    app_id integer NOT NULL REFERENCES apps(id) ON DELETE CASCADE,
    user_uid text NOT NULL REFERENCES users(uid),
    parent_id integer REFERENCES comments(id) ON DELETE CASCADE,
    body text NOT NULL,
    hidden boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS comments_app_idx ON comments (app_id, created_at)`,
  `CREATE TABLE IF NOT EXISTS app_opens (
    app_id integer NOT NULL REFERENCES apps(id) ON DELETE CASCADE,
    user_uid text NOT NULL REFERENCES users(uid),
    day date NOT NULL DEFAULT CURRENT_DATE,
    PRIMARY KEY (app_id, user_uid, day)
  )`,
  `CREATE TABLE IF NOT EXISTS reports (
    id serial PRIMARY KEY,
    target_type text NOT NULL,
    target_id integer NOT NULL,
    reporter_uid text NOT NULL REFERENCES users(uid),
    reason text NOT NULL,
    resolved boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (target_type, target_id, reporter_uid)
  )`,
];

async function initSchema(sql: Sql) {
  for (const statement of SCHEMA) {
    await sql.query(statement);
  }
}

export async function db() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new HttpError(503, "The database is not connected yet. Please add the database connection in project settings.");
  }
  client ??= neon(url);
  const sql = client;
  ready ??= initSchema(sql).catch((error) => {
    ready = null;
    throw error;
  });
  await ready;
  return sql;
}

export async function query(sql: Sql, text: string, params: unknown[] = []): Promise<Row[]> {
  return (await sql.query(text, params)) as Row[];
}

export async function enforceLimit(
  sql: Sql,
  countQuery: string,
  params: unknown[],
  max: number,
  message: string,
) {
  const rows = await query(sql, countQuery, params);
  if (Number(rows[0]?.c ?? 0) >= max) throw new HttpError(429, message);
}
