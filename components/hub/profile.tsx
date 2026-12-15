"use client";

import Link from "next/link";
import { useState } from "react";
import useSWR from "swr";
import { format } from "date-fns";
import { toast } from "sonner";
import { errorMessage, fetcher, send } from "@/lib/hub-api";
import type { AppSummary } from "@/lib/hub-types";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { AppCard, ErrorState, Stars } from "./common";

interface ProfileData {
  profile: { uid: string; username: string; bio: string; joinedAt: string; banned: boolean };
  apps: AppSummary[];
  reviews: { id: number; appId: number; appName: string; stars: number; review: string }[];
  ratingCount: number;
  commentCount: number;
  isSelf: boolean;
}

export function Profile({ uid }: { uid: string }) {
  const { data, error, mutate } = useSWR<ProfileData>(uid ? `/api/users/${encodeURIComponent(uid)}` : null, fetcher);
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState("");

  if (error) return <ErrorState message={error.message} />;
  if (!data) return <Skeleton className="h-40 rounded-2xl" />;
  const { profile, apps, reviews, isSelf } = data;

  async function saveBio() {
    try {
      await send("PATCH", "/api/me", { bio });
      setEditing(false);
      await mutate();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
        <div className="flex items-center gap-4">
          <span className="flex size-16 items-center justify-center rounded-full bg-primary font-heading text-2xl font-bold text-primary-foreground" aria-hidden="true">
            {profile.username.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-xl font-bold">@{profile.username}</h1>
            <p className="text-xs text-muted-foreground">Joined {format(new Date(profile.joinedAt), "MMM yyyy")}</p>
          </div>
        </div>

        {editing ? (
          <div className="flex flex-col gap-2">
            <Textarea value={bio} onChange={(e) => setBio(e.target.value)} maxLength={200} rows={3} aria-label="Bio" />
            <div className="flex gap-2">
              <Button onClick={saveBio} className="flex-1">
                Save
              </Button>
              <Button variant="outline" onClick={() => setEditing(false)}>
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <>
            <p className="whitespace-pre-wrap break-words text-sm text-pretty">{profile.bio || (isSelf ? "Add a short bio so people know you." : "No bio yet.")}</p>
            {isSelf && (
              <Button
                variant="outline"
                size="sm"
                className="self-start"
                onClick={() => {
                  setBio(profile.bio);
                  setEditing(true);
                }}
              >
                Edit bio
              </Button>
            )}
          </>
        )}

        <dl className="grid grid-cols-3 gap-2 text-center">
          {[
            ["Apps", apps.length],
            ["Ratings", data.ratingCount],
            ["Comments", data.commentCount],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl bg-secondary py-2">
              <dd className="font-heading text-lg font-bold">{value}</dd>
              <dt className="text-xs text-muted-foreground">{label}</dt>
            </div>
          ))}
        </dl>
      </section>

      {apps.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">Apps by @{profile.username}</h2>
          {apps.map((a) => (
            <AppCard key={a.id} app={a} />
          ))}
        </section>
      )}

      {reviews.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">Recent reviews</h2>
          {reviews.map((r) => (
            <div key={r.id} className="flex flex-col gap-1 rounded-2xl border border-border bg-card p-4">
              <Link href={`/apps/${r.appId}`} className="text-sm font-semibold">
                {r.appName}
              </Link>
              <Stars value={r.stars} size={13} />
              <p className="whitespace-pre-wrap break-words text-sm">{r.review}</p>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
