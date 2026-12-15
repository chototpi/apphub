"use client";

import Link from "next/link";
import useSWR from "swr";
import { toast } from "sonner";
import { errorMessage, fetcher, send } from "@/lib/hub-api";
import type { AppSummary } from "@/lib/hub-types";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AppIcon, EmptyState, ErrorState, Stars, StatusBadge } from "./common";

export function Dashboard() {
  const { data, error, mutate } = useSWR<{ apps: AppSummary[] }>("/api/me/apps", fetcher);

  async function remove(app: AppSummary) {
    if (!window.confirm(`Delete "${app.name}"? This also removes its ratings and comments.`)) return;
    try {
      await send("DELETE", `/api/apps/${app.id}`);
      await mutate();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  const apps = data?.apps ?? [];
  const totals = {
    opens: apps.reduce((n, a) => n + (a.totalOpens ?? 0), 0),
    ratings: apps.reduce((n, a) => n + a.ratingCount, 0),
    comments: apps.reduce((n, a) => n + (a.commentCount ?? 0), 0),
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Developer dashboard</h1>
          <p className="text-sm text-muted-foreground">Track how your apps perform.</p>
        </div>
        <Button asChild>
          <Link href="/submit">New app</Link>
        </Button>
      </div>

      {apps.length > 0 && (
        <dl className="grid grid-cols-3 gap-2">
          {[
            ["Opens", totals.opens],
            ["Ratings", totals.ratings],
            ["Comments", totals.comments],
          ].map(([label, value]) => (
            <div key={label} className="rounded-2xl border border-border bg-card p-3 text-center">
              <dd className="font-heading text-2xl font-bold">{value}</dd>
              <dt className="text-xs text-muted-foreground">{label}</dt>
            </div>
          ))}
        </dl>
      )}

      {error ? (
        <ErrorState message={error.message} />
      ) : !data ? (
        <Skeleton className="h-28 rounded-2xl" />
      ) : apps.length === 0 ? (
        <EmptyState title="You haven't submitted an app yet" text="Showcase your Pi app or DApp to the whole community." />
      ) : (
        <ul className="flex flex-col gap-3">
          {apps.map((app) => (
            <li key={app.id} className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4">
              <div className="flex items-center gap-3">
                <AppIcon name={app.name} src={app.logoUrl} size={48} />
                <div className="min-w-0 flex-1">
                  <Link href={`/apps/${app.id}`} className="block truncate font-semibold">
                    {app.name}
                  </Link>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Stars value={app.avgRating} size={12} />
                    <span>{app.ratingCount} ratings</span>
                  </div>
                </div>
                <StatusBadge status={app.status} />
              </div>
              {app.status === "rejected" && app.rejectReason && <p className="text-sm text-destructive">Reason: {app.rejectReason}</p>}
              <p className="text-xs text-muted-foreground">
                {app.totalOpens ?? 0} opens ({app.weeklyOpens} this week) &middot; {app.commentCount ?? 0} comments
              </p>
              <div className="flex gap-2">
                <Button asChild variant="outline" size="sm" className="flex-1">
                  <Link href={`/apps/${app.id}/edit`}>Edit</Link>
                </Button>
                <Button variant="outline" size="sm" className="text-destructive" onClick={() => remove(app)}>
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
