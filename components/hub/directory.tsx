"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import useSWR from "swr";
import { Search } from "lucide-react";
import { CATEGORIES } from "@/lib/categories";
import { fetcher } from "@/lib/hub-api";
import type { AppSummary } from "@/lib/hub-types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AppCard, EmptyState, ErrorState } from "./common";

const SORTS = [
  { id: "trending", label: "Trending" },
  { id: "newest", label: "Newest" },
  { id: "top", label: "Top rated" },
] as const;

export function Directory() {
  const [input, setInput] = useState("");
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<(typeof SORTS)[number]["id"]>("trending");

  useEffect(() => {
    const timer = setTimeout(() => setQ(input.trim()), 300);
    return () => clearTimeout(timer);
  }, [input]);

  const params = new URLSearchParams({ sort });
  if (q) params.set("q", q);
  if (category) params.set("category", category);
  const { data, error, isLoading } = useSWR<{ apps: AppSummary[] }>(`/api/apps?${params}`, fetcher);

  return (
    <div className="flex flex-col gap-5">
      <section className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-balance">Discover Pi apps</h1>
        <p className="text-sm text-muted-foreground text-pretty">
          Community-rated apps and DApps for the Pi Network ecosystem.
        </p>
      </section>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <input
          type="search"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Search apps by name or keyword"
          aria-label="Search apps"
          className="h-12 w-full rounded-2xl border border-input bg-card pl-10 pr-4 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>

      <div className="hub-scroll-x -mx-4 flex gap-2 overflow-x-auto px-4" role="group" aria-label="Categories">
        {["", ...CATEGORIES].map((c) => (
          <button
            key={c || "all"}
            type="button"
            onClick={() => setCategory(c)}
            aria-pressed={category === c}
            className={cn(
              "h-9 shrink-0 rounded-full border px-4 text-sm font-medium transition-colors",
              category === c ? "border-foreground bg-foreground text-background" : "border-border bg-card text-muted-foreground",
            )}
          >
            {c || "All"}
          </button>
        ))}
      </div>

      <div className="flex gap-1 rounded-xl bg-secondary p-1" role="tablist" aria-label="Sort apps">
        {SORTS.map((s) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={sort === s.id}
            onClick={() => setSort(s.id)}
            className={cn(
              "h-9 flex-1 rounded-lg text-sm font-medium transition-colors",
              sort === s.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground",
            )}
          >
            {s.label}
          </button>
        ))}
      </div>

      <section aria-live="polite" className="flex flex-col gap-3">
        {error ? (
          <ErrorState message={error.message} />
        ) : isLoading ? (
          Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-[84px] rounded-2xl" />)
        ) : data && data.apps.length > 0 ? (
          data.apps.map((app) => <AppCard key={app.id} app={app} showOpens={sort === "trending"} />)
        ) : (
          <EmptyState
            title={q || category ? "No apps match your search" : "No apps listed yet"}
            text={q || category ? "Try a different keyword or category." : "Be the first to showcase your Pi app to the community."}
          >
            {!q && !category && (
              <Button asChild className="mt-2">
                <Link href="/submit">Submit your app</Link>
              </Button>
            )}
          </EmptyState>
        )}
      </section>
    </div>
  );
}
