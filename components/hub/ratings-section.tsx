"use client";

import Link from "next/link";
import { useState } from "react";
import useSWR, { useSWRConfig } from "swr";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { errorMessage, fetcher, send } from "@/lib/hub-api";
import type { Review } from "@/lib/hub-types";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Stars, StarInput } from "./common";
import { ReportButton } from "./report-button";

interface Props {
  appId: number;
  avgRating: number;
  ratingCount: number;
  distribution: number[];
  myRating: { stars: number; review: string } | null;
  canRate: boolean;
  viewerUid: string;
  isAdmin: boolean;
  onChanged: () => void;
}

export function RatingsSection({ appId, avgRating, ratingCount, distribution, myRating, canRate, viewerUid, onChanged }: Props) {
  const { mutate } = useSWRConfig();
  const { data } = useSWR<{ reviews: Review[] }>(`/api/apps/${appId}/reviews`, fetcher);
  const [stars, setStars] = useState(myRating?.stars ?? 0);
  const [review, setReview] = useState(myRating?.review ?? "");
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    try {
      await send("PUT", `/api/apps/${appId}/rating`, { stars, review });
      toast.success(myRating ? "Your rating was updated" : "Thanks for rating!");
      await mutate(`/api/apps/${appId}/reviews`);
      onChanged();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    try {
      await send("DELETE", `/api/apps/${appId}/rating`);
      setStars(0);
      setReview("");
      await mutate(`/api/apps/${appId}/reviews`);
      onChanged();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  const max = Math.max(1, ...distribution);

  return (
    <section aria-labelledby="ratings-heading" className="flex flex-col gap-4">
      <h2 id="ratings-heading" className="text-lg font-semibold">
        Ratings and reviews
      </h2>

      <div className="flex items-center gap-5 rounded-2xl border border-border bg-card p-4">
        <div className="flex flex-col items-center gap-1">
          <span className="font-heading text-4xl font-bold">{ratingCount ? avgRating.toFixed(1) : "-"}</span>
          <Stars value={avgRating} size={14} />
          <span className="text-xs text-muted-foreground">{ratingCount} rating{ratingCount === 1 ? "" : "s"}</span>
        </div>
        <ul className="flex flex-1 flex-col gap-1" aria-label="Rating breakdown">
          {[5, 4, 3, 2, 1].map((s) => (
            <li key={s} className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="w-3 text-right">{s}</span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-secondary">
                <span className="block h-full rounded-full bg-primary" style={{ width: `${(distribution[s - 1] / max) * 100}%` }} />
              </span>
              <span className="w-6 text-right">{distribution[s - 1]}</span>
            </li>
          ))}
        </ul>
      </div>

      {canRate ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4">
          <p className="text-sm font-medium">{myRating ? "Your rating" : "Rate this app"}</p>
          <StarInput value={stars} onChange={setStars} />
          <Textarea
            value={review}
            onChange={(e) => setReview(e.target.value)}
            maxLength={600}
            rows={3}
            placeholder="Share what you liked or what could be better (optional)"
            aria-label="Written review"
          />
          <div className="flex gap-2">
            <Button onClick={save} disabled={busy || stars === 0} className="flex-1">
              {busy ? "Saving..." : myRating ? "Update rating" : "Submit rating"}
            </Button>
            {myRating && (
              <Button variant="outline" onClick={remove} disabled={busy}>
                Remove
              </Button>
            )}
          </div>
        </div>
      ) : (
        <p className="rounded-2xl bg-secondary px-4 py-3 text-sm text-muted-foreground">
          Developers can&apos;t rate their own apps, and restricted accounts can&apos;t post.
        </p>
      )}

      <ul className="flex flex-col gap-3">
        {data?.reviews.map((r) => (
          <li key={r.id} className="flex flex-col gap-1.5 rounded-2xl border border-border bg-card p-4">
            <div className="flex items-center justify-between gap-2">
              <Link href={`/u/${encodeURIComponent(r.uid)}`} className="truncate text-sm font-semibold">
                @{r.username}
              </Link>
              <time className="shrink-0 text-xs text-muted-foreground">{formatDistanceToNow(new Date(r.createdAt), { addSuffix: true })}</time>
            </div>
            <Stars value={r.stars} size={13} />
            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{r.review}</p>
            {r.uid !== viewerUid && (
              <div>
                <ReportButton type="review" id={r.id} />
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
