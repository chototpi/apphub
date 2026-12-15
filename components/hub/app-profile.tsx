"use client";

import Link from "next/link";
import useSWR from "swr";
import { ExternalLink, Pencil } from "lucide-react";
import { usePiAuth } from "@/contexts/pi-auth-context";
import { fetcher, send } from "@/lib/hub-api";
import type { AppDetail } from "@/lib/hub-types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AppIcon, ErrorState, Stars, StatusBadge } from "./common";
import { CommentsSection } from "./comments-section";
import { RatingsSection } from "./ratings-section";
import { ReportButton } from "./report-button";

interface Detail {
  app: AppDetail;
  distribution: number[];
  myRating: { stars: number; review: string } | null;
  isOwner: boolean;
  isAdmin: boolean;
}

export function AppProfile({ id }: { id: string }) {
  const { user } = usePiAuth();
  const { data, error, mutate } = useSWR<Detail>(`/api/apps/${id}`, fetcher);
  const { data: me } = useSWR<{ banned: boolean }>("/api/me", fetcher);

  if (error) return <ErrorState message={error.message} />;
  if (!data) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-48 rounded-2xl" />
      </div>
    );
  }

  const { app, isOwner, isAdmin } = data;
  const approved = app.status === "approved";
  const canPost = approved && !me?.banned;

  function recordOpen() {
    send("POST", `/api/apps/${app.id}/open`).catch(() => {});
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-4">
        <div className="flex items-start gap-4">
          <AppIcon name={app.name} src={app.logoUrl} size={84} />
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-bold leading-tight text-balance">{app.name}</h1>
            <p className="text-sm text-muted-foreground text-pretty">{app.tagline}</p>
            <Link href={`/u/${encodeURIComponent(app.developerUid)}`} className="mt-1 inline-block text-sm font-medium text-accent">
              by @{app.developer}
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">{app.category}</Badge>
          {!approved && <StatusBadge status={app.status} />}
          {app.ratingCount > 0 && (
            <span className="inline-flex items-center gap-1 text-sm">
              <Stars value={app.avgRating} size={14} />
              <span className="font-semibold">{app.avgRating.toFixed(1)}</span>
              <span className="text-muted-foreground">({app.ratingCount})</span>
            </span>
          )}
        </div>

        {!approved && (
          <p className="rounded-xl bg-secondary px-4 py-3 text-sm text-pretty">
            {app.status === "pending"
              ? "This app is waiting for review. It becomes public once approved."
              : `This app was rejected${app.rejectReason ? `: ${app.rejectReason}` : "."} Edit it and it will be reviewed again.`}
          </p>
        )}

        <div className="flex gap-2">
          <Button asChild size="lg" className="flex-1">
            <a href={app.launchUrl} target="_blank" rel="noopener noreferrer nofollow" onClick={recordOpen}>
              Open app
              <ExternalLink aria-hidden="true" />
            </a>
          </Button>
          {(isOwner || isAdmin) && (
            <Button asChild size="lg" variant="outline">
              <Link href={`/apps/${app.id}/edit`} aria-label="Edit app">
                <Pencil aria-hidden="true" />
              </Link>
            </Button>
          )}
        </div>
      </section>

      {app.screenshots.length > 0 && (
        <section aria-label="Screenshots" className="hub-scroll-x -mx-4 flex snap-x gap-3 overflow-x-auto px-4">
          {app.screenshots.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={src}
              src={src || "/placeholder.svg"}
              alt={`${app.name} screenshot ${i + 1}`}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-64 w-auto max-w-none shrink-0 snap-start rounded-2xl border border-border bg-secondary object-cover"
            />
          ))}
        </section>
      )}

      <section aria-labelledby="about-heading" className="flex flex-col gap-2">
        <h2 id="about-heading" className="text-lg font-semibold">
          About
        </h2>
        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{app.description}</p>
        {approved && !isOwner && (
          <div>
            <ReportButton type="app" id={app.id} label="Report this app" />
          </div>
        )}
      </section>

      {approved && (
        <>
          <RatingsSection
            appId={app.id}
            avgRating={app.avgRating}
            ratingCount={app.ratingCount}
            distribution={data.distribution}
            myRating={data.myRating}
            canRate={canPost && !isOwner}
            viewerUid={user?.uid ?? ""}
            isAdmin={isAdmin}
            onChanged={() => mutate()}
          />
          <CommentsSection appId={app.id} viewerUid={user?.uid ?? ""} isAdmin={isAdmin} canPost={canPost} />
        </>
      )}
    </div>
  );
}
