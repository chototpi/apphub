"use client";

import Link from "next/link";
import { useState } from "react";
import useSWR from "swr";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { errorMessage, fetcher, send } from "@/lib/hub-api";
import type { CommentItem } from "@/lib/hub-types";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ReportButton } from "./report-button";

interface Props {
  appId: number;
  viewerUid: string;
  isAdmin: boolean;
  canPost: boolean;
}

export function CommentsSection({ appId, viewerUid, isAdmin, canPost }: Props) {
  const key = `/api/apps/${appId}/comments`;
  const { data, mutate } = useSWR<{ comments: CommentItem[] }>(key, fetcher);
  const [body, setBody] = useState("");
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  const comments = data?.comments ?? [];
  const roots = comments.filter((c) => c.parentId === null);
  const repliesOf = (id: number) => comments.filter((c) => c.parentId === id);

  async function post() {
    setBusy(true);
    try {
      await send("POST", key, { body, parentId: replyTo ?? undefined });
      setBody("");
      setReplyTo(null);
      await mutate();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: number) {
    try {
      await send("DELETE", `/api/comments/${id}`);
      await mutate();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  function Item({ c, nested }: { c: CommentItem; nested?: boolean }) {
    return (
      <li className={nested ? "flex flex-col gap-1 border-l-2 border-border pl-3" : "flex flex-col gap-1.5 rounded-2xl border border-border bg-card p-4"}>
        <div className="flex items-center justify-between gap-2">
          <Link href={`/u/${encodeURIComponent(c.uid)}`} className="truncate text-sm font-semibold">
            @{c.username}
          </Link>
          <time className="shrink-0 text-xs text-muted-foreground">{formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}</time>
        </div>
        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{c.body}</p>
        <div className="flex items-center gap-4">
          {canPost && (
            <button type="button" onClick={() => setReplyTo(c.parentId ?? c.id)} className="min-h-8 text-xs font-medium text-accent">
              Reply
            </button>
          )}
          {c.uid === viewerUid || isAdmin ? (
            <button type="button" onClick={() => remove(c.id)} className="min-h-8 text-xs text-muted-foreground hover:text-destructive">
              Delete
            </button>
          ) : (
            <ReportButton type="comment" id={c.id} />
          )}
        </div>
      </li>
    );
  }

  return (
    <section aria-labelledby="comments-heading" className="flex flex-col gap-3">
      <h2 id="comments-heading" className="text-lg font-semibold">
        Comments ({comments.length})
      </h2>

      {canPost && (
        <div className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-4">
          {replyTo && (
            <p className="flex items-center justify-between text-xs text-muted-foreground">
              Replying to a comment
              <button type="button" onClick={() => setReplyTo(null)} className="font-medium text-foreground">
                Cancel
              </button>
            </p>
          )}
          <Textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            maxLength={500}
            rows={3}
            placeholder={replyTo ? "Write a reply" : "Add a comment"}
            aria-label="Comment"
          />
          <Button onClick={post} disabled={busy || body.trim().length === 0}>
            {busy ? "Posting..." : replyTo ? "Post reply" : "Post comment"}
          </Button>
        </div>
      )}

      <ul className="flex flex-col gap-3">
        {roots.map((c) => (
          <div key={c.id} className="flex flex-col gap-2">
            <Item c={c} />
            {repliesOf(c.id).length > 0 && (
              <ul className="ml-4 flex flex-col gap-3">
                {repliesOf(c.id).map((r) => (
                  <Item key={r.id} c={r} nested />
                ))}
              </ul>
            )}
          </div>
        ))}
        {data && roots.length === 0 && <li className="text-sm text-muted-foreground">No comments yet. Start the conversation.</li>}
      </ul>
    </section>
  );
}
