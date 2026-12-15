"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import { Plus, X } from "lucide-react";
import { toast } from "sonner";
import { CATEGORIES } from "@/lib/categories";
import { errorMessage, fetcher, send } from "@/lib/hub-api";
import type { AppDetail } from "@/lib/hub-types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AppIcon } from "./common";

const MAX_SCREENSHOTS = 5;

export function SubmitForm({ appId }: { appId?: string }) {
  const router = useRouter();
  const { data } = useSWR<{ app: AppDetail }>(appId ? `/api/apps/${appId}` : null, fetcher);
  const [form, setForm] = useState({
    name: "",
    tagline: "",
    description: "",
    category: CATEGORIES[0] as string,
    logoUrl: "",
    launchUrl: "",
  });
  const [screenshots, setScreenshots] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!data) return;
    const { app } = data;
    setForm({
      name: app.name,
      tagline: app.tagline,
      description: app.description,
      category: app.category,
      logoUrl: app.logoUrl,
      launchUrl: app.launchUrl,
    });
    setScreenshots(app.screenshots);
  }, [data]);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const body = { ...form, screenshots: screenshots.map((s) => s.trim()).filter(Boolean) };
      const result = appId ? await send("PATCH", `/api/apps/${appId}`, body) : await send("POST", "/api/apps", body);
      toast.success(appId ? "Changes saved. Your app will be reviewed again." : "Submitted! We'll review your app shortly.");
      router.push(appId ? `/apps/${appId}` : `/dashboard`);
      void result;
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold">{appId ? "Edit your app" : "Submit your app"}</h1>
        <p className="text-sm text-muted-foreground text-pretty">
          Every submission is reviewed by moderators before it appears in the directory.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="name">App name</Label>
        <Input id="name" value={form.name} onChange={set("name")} maxLength={50} required />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="tagline">Short tagline</Label>
        <Input id="tagline" value={form.tagline} onChange={set("tagline")} maxLength={90} required />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="category">Category</Label>
        <select
          id="category"
          value={form.category}
          onChange={set("category")}
          className="h-11 rounded-md border border-input bg-card px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" value={form.description} onChange={set("description")} rows={6} maxLength={2000} required />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="launchUrl">Launch link</Label>
        <Input id="launchUrl" type="url" inputMode="url" placeholder="https://" value={form.launchUrl} onChange={set("launchUrl")} required />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="logoUrl">Logo image link</Label>
        <div className="flex items-center gap-3">
          <AppIcon name={form.name || "A"} src={form.logoUrl} size={48} />
          <Input id="logoUrl" type="url" inputMode="url" placeholder="https://" value={form.logoUrl} onChange={set("logoUrl")} required />
        </div>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="text-sm font-medium">Screenshot links (up to {MAX_SCREENSHOTS})</legend>
        {screenshots.map((s, i) => (
          <div key={i} className="flex items-center gap-2">
            <Input
              type="url"
              inputMode="url"
              placeholder="https://"
              aria-label={`Screenshot ${i + 1} link`}
              value={s}
              onChange={(e) => setScreenshots((list) => list.map((x, j) => (j === i ? e.target.value : x)))}
            />
            <Button type="button" variant="outline" size="icon" aria-label={`Remove screenshot ${i + 1}`} onClick={() => setScreenshots((l) => l.filter((_, j) => j !== i))}>
              <X aria-hidden="true" />
            </Button>
          </div>
        ))}
        {screenshots.length < MAX_SCREENSHOTS && (
          <Button type="button" variant="outline" onClick={() => setScreenshots((l) => [...l, ""])}>
            <Plus aria-hidden="true" />
            Add screenshot
          </Button>
        )}
      </fieldset>

      <Button type="submit" size="lg" disabled={busy}>
        {busy ? "Saving..." : appId ? "Save changes" : "Submit for review"}
      </Button>
    </form>
  );
}
