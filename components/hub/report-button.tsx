"use client";

import { useState } from "react";
import { Flag } from "lucide-react";
import { toast } from "sonner";
import { errorMessage, send } from "@/lib/hub-api";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

export function ReportButton({ type, id, label = "Report" }: { type: "app" | "comment" | "review"; id: number; label?: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    try {
      await send("POST", "/api/report", { type, id, reason });
      toast.success("Thanks. Our moderators will take a look.");
      setOpen(false);
      setReason("");
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" className="inline-flex min-h-8 items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
          <Flag className="size-3" aria-hidden="true" />
          {label}
        </button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Report this {type}</DialogTitle>
          <DialogDescription>Tell moderators what is wrong, such as spam, scam, fake reviews or abuse.</DialogDescription>
        </DialogHeader>
        <Textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          maxLength={300}
          rows={4}
          placeholder="Describe the problem"
          aria-label="Reason for report"
        />
        <Button onClick={submit} disabled={busy || reason.trim().length < 3}>
          {busy ? "Sending..." : "Send report"}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
