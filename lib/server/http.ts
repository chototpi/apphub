import { NextResponse } from "next/server";
import { ZodError } from "zod";

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function handle<C = unknown>(fn: (req: Request, ctx: C) => Promise<unknown>) {
  return async (req: Request, ctx: C): Promise<Response> => {
    try {
      const data = await fn(req, ctx);
      return NextResponse.json(data ?? { ok: true }, { headers: { "Cache-Control": "no-store" } });
    } catch (error) {
      if (error instanceof HttpError) {
        return NextResponse.json({ error: error.message }, { status: error.status });
      }
      if (error instanceof ZodError) {
        return NextResponse.json({ error: error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
      }
      console.error("[Pi App Hub] Unhandled API error:", error);
      return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
    }
  };
}

export async function readJson(req: Request): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    throw new HttpError(400, "Invalid request body");
  }
}

export function toId(value: string): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) throw new HttpError(404, "Not found");
  return id;
}

export function assertCleanText(text: string) {
  const links = (text.match(/https?:\/\/|www\./gi) ?? []).length;
  if (links > 1) throw new HttpError(400, "Please include at most one link.");
  if (/(.)\1{9,}/.test(text)) throw new HttpError(400, "That looks like spam. Please write something meaningful.");
  if (text.length > 40 && new Set(text.toLowerCase()).size < 6) {
    throw new HttpError(400, "That looks like spam. Please write something meaningful.");
  }
}
