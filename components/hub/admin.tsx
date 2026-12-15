"use client";

import Link from "next/link";
import { useState } from "react";
import useSWR from "swr";
import { toast } from "sonner";
import { errorMessage, fetcher, send } from "@/lib/hub-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AppIcon, EmptyState, ErrorState } from "./common";

interface Overview {
  stats: { users: number; approved: number; pending: number; reports: number };
  pending: { id: number; name: string; tagline: string; description: string; category: string; logoUrl: string; launchUrl: string; developer: string }[];
  reports: { id: number; targetType: string; targetId: number; reason: string; reporter: string; preview: string | null; appId: number | null }[];
  users: { uid: string; username: string; banned: boolean; apps: number; ratings: number; comments: number }[];
}

export function AdminDashboard() {
  const [search, setSearch] = useState("");
  const key = `/api/admin/overview${search.trim() ? `?q=${encodeURIComponent(search.trim())}` : ""}`;
  const { data, error, mutate } = useSWR<Overview>(key, fetcher, { keepPreviousData: true });

  async function act(url: string, body: unknown) {
    try {
      await send("POST", url, body);
      await mutate();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  if (error) return <ErrorState message={error.message} />;
  if (!data) return <Skeleton className="h-48 rounded-2xl" />;

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-2xl font-bold">Admin dashboard</h1>
      <dl className="grid grid-cols-4 gap-2">
        {[
          ["Users", data.stats.users],
          ["Live", data.stats.approved],
          ["Pending", data.stats.pending],
          ["Reports", data.stats.reports],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-border bg-card p-2 text-center">
            <dd className="font-heading text-xl font-bold">{value}</dd>
            <dt className="text-[11px] text-muted-foreground">{label}</dt>
          </div>
        ))}
      </dl>

      <Tabs defaultValue="apps">
        <TabsList className="w-full">
          <TabsTrigger value="apps" className="flex-1">
            Approvals
          </TabsTrigger>
          <TabsTrigger value="reports" className="flex-1">
            Reports
          </TabsTrigger>
          <TabsTrigger value="users" className="flex-1">
            Users
          </TabsTrigger>
        </TabsList>

        <TabsContent value="apps" className="mt-4 flex flex-col gap-3">
          {data.pending.length === 0 && <EmptyState title="Nothing waiting for review" />}
          {data.pending.map((a) => (
            <div key={a.id} className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4">
              <div className="flex items-center gap-3">
                <AppIcon name={a.name} src={a.logoUrl} size={48} />
                <div className="min-w-0">
                  <p className="truncate font-semibold">{a.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {a.category} &middot; by @{a.developer}
                  </p>
                </div>
              </div>
              <p className="line-clamp-4 whitespace-pre-wrap break-words text-sm">{a.description}</p>
              <a href={a.launchUrl} target="_blank" rel="noopener noreferrer nofollow" className="truncate text-sm text-accent underline">
                {a.launchUrl}
              </a>
              <div className="flex gap-2">
                <Button className="flex-1" onClick={() => act(`/api/admin/apps/${a.id}`, { action: "approve" })}>
                  Approve
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 text-destructive"
                  onClick={() => {
                    const reason = window.prompt("Reason for rejection (shown to the developer)") ?? null;
                    if (reason !== null) act(`/api/admin/apps/${a.id}`, { action: "reject", reason });
                  }}
                >
                  Reject
                </Button>
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="reports" className="mt-4 flex flex-col gap-3">
          {data.reports.length === 0 && <EmptyState title="No open reports" />}
          {data.reports.map((r) => (
            <div key={r.id} className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-4">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                {r.targetType} reported by @{r.reporter}
              </p>
              <p className="line-clamp-3 whitespace-pre-wrap break-words text-sm font-medium">{r.preview ?? "(removed)"}</p>
              <p className="text-sm text-muted-foreground">Reason: {r.reason}</p>
              {r.appId && (
                <Link href={`/apps/${r.appId}`} className="text-sm text-accent underline">
                  View app
                </Link>
              )}
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => act(`/api/admin/reports/${r.id}`, { action: "dismiss" })}>
                  Dismiss
                </Button>
                <Button variant="destructive" className="flex-1" onClick={() => act(`/api/admin/reports/${r.id}`, { action: "takedown" })}>
                  Take down
                </Button>
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="users" className="mt-4 flex flex-col gap-3">
          <Input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search username" aria-label="Search users" />
          {data.users.map((u) => (
            <div key={u.uid} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3">
              <div className="min-w-0 flex-1">
                <Link href={`/u/${encodeURIComponent(u.uid)}`} className="block truncate font-semibold">
                  @{u.username}
                </Link>
                <p className="text-xs text-muted-foreground">
                  {u.apps} apps &middot; {u.ratings} ratings &middot; {u.comments} comments
                </p>
              </div>
              <Button
                variant={u.banned ? "outline" : "destructive"}
                size="sm"
                onClick={() => act(`/api/admin/users/${encodeURIComponent(u.uid)}`, { action: u.banned ? "unban" : "ban" })}
              >
                {u.banned ? "Restore" : "Restrict"}
              </Button>
            </div>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
