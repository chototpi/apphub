"use client";

import Link from "next/link";
import { useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import type { AppStatus, AppSummary } from "@/lib/hub-types";

export function Stars({ value, size = 14, className }: { value: number; size?: number; className?: string }) {
  const rounded = Math.round(value);
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)} role="img" aria-label={`${value.toFixed(1)} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          width={size}
          height={size}
          aria-hidden="true"
          className={n <= rounded ? "fill-primary text-primary" : "fill-transparent text-muted-foreground/40"}
        />
      ))}
    </span>
  );
}

export function StarInput({ value, onChange }: { value: number; onChange: (stars: number) => void }) {
  return (
    <div role="radiogroup" aria-label="Your rating" className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
          onClick={() => onChange(n)}
          className="flex size-11 items-center justify-center rounded-lg transition-transform active:scale-90 focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Star
            width={30}
            height={30}
            className={n <= value ? "fill-primary text-primary" : "fill-transparent text-muted-foreground/40"}
          />
        </button>
      ))}
    </div>
  );
}

export function AppIcon({ name, src, size = 56 }: { name: string; src: string; size?: number }) {
  const [failed, setFailed] = useState(false);
  const style = { width: size, height: size };
  if (failed || !src) {
    return (
      <span
        style={style}
        className="flex shrink-0 items-center justify-center rounded-2xl bg-secondary font-heading text-lg font-semibold text-foreground"
        aria-hidden="true"
      >
        {name.charAt(0).toUpperCase()}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src || "/placeholder.svg"}
      alt=""
      style={style}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="shrink-0 rounded-2xl border border-border bg-secondary object-cover"
    />
  );
}

export function StatusBadge({ status }: { status: AppStatus }) {
  if (status === "approved") return <Badge className="bg-accent text-accent-foreground">Live</Badge>;
  if (status === "pending") return <Badge variant="secondary">In review</Badge>;
  return <Badge variant="destructive">Rejected</Badge>;
}

export function AppCard({ app, showOpens }: { app: AppSummary; showOpens?: boolean }) {
  return (
    <Link
      href={`/apps/${app.id}`}
      className="hub-rise flex items-center gap-3 rounded-2xl border border-border bg-card p-3 transition-colors hover:bg-secondary/60 focus-visible:ring-2 focus-visible:ring-ring"
    >
      <AppIcon name={app.name} src={app.logoUrl} size={60} />
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-base font-semibold leading-tight">{app.name}</h3>
        <p className="truncate text-sm text-muted-foreground">{app.tagline}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
          {app.ratingCount > 0 ? (
            <span className="inline-flex items-center gap-1">
              <Stars value={app.avgRating} size={12} />
              <span className="font-medium text-foreground">{app.avgRating.toFixed(1)}</span>
              <span>({app.ratingCount})</span>
            </span>
          ) : (
            <span>No ratings yet</span>
          )}
          <span aria-hidden="true">&middot;</span>
          <span>{app.category}</span>
          {showOpens && app.weeklyOpens > 0 && (
            <>
              <span aria-hidden="true">&middot;</span>
              <span>{app.weeklyOpens} opens this week</span>
            </>
          )}
        </div>
      </div>
    </Link>
  );
}

export function EmptyState({ title, text, children }: { title: string; text?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-border px-6 py-10 text-center">
      <p className="font-heading text-base font-semibold">{title}</p>
      {text && <p className="max-w-xs text-sm text-muted-foreground text-pretty">{text}</p>}
      {children}
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-6 text-center text-sm text-destructive">
      {message}
    </div>
  );
}
