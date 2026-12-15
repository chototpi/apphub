"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import useSWR from "swr";
import { Compass, LayoutGrid, PlusCircle, ShieldCheck, UserRound } from "lucide-react";
import { usePiAuth } from "@/contexts/pi-auth-context";
import { fetcher, setHubToken } from "@/lib/hub-api";
import type { Me } from "@/lib/hub-types";
import { cn } from "@/lib/utils";

export function HubShell({ children }: { children: React.ReactNode }) {
  const { accessToken, user } = usePiAuth();
  // Set synchronously so child data fetches always carry the current Pi token.
  setHubToken(accessToken);
  const pathname = usePathname();
  const { data: me } = useSWR<Me>(accessToken ? "/api/me" : null, fetcher);

  const items = [
    { href: "/", label: "Discover", icon: Compass, active: pathname === "/" || pathname.startsWith("/apps") },
    { href: "/submit", label: "Submit", icon: PlusCircle, active: pathname === "/submit" },
    { href: "/dashboard", label: "My apps", icon: LayoutGrid, active: pathname === "/dashboard" },
    {
      href: `/u/${encodeURIComponent(user?.uid ?? "")}`,
      label: "Profile",
      icon: UserRound,
      active: pathname.startsWith("/u/"),
    },
    ...(me?.isAdmin ? [{ href: "/admin", label: "Admin", icon: ShieldCheck, active: pathname === "/admin" }] : []),
  ];

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-3xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2 font-heading text-lg font-bold tracking-tight">
            <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground" aria-hidden="true">
              π
            </span>
            Pi App Hub
          </Link>
          {user && (
            <Link
              href={`/u/${encodeURIComponent(user.uid)}`}
              className="max-w-[40%] truncate rounded-full bg-secondary px-3 py-1.5 text-sm font-medium"
            >
              @{user.username}
            </Link>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 pb-28 pt-5">
        {me?.banned && (
          <p role="alert" className="mb-4 rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
            Your account is restricted. You can browse apps but can&apos;t post, rate or comment.
          </p>
        )}
        {children}
      </main>

      <nav
        aria-label="Main"
        className="hub-safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 backdrop-blur"
      >
        <ul className="mx-auto flex max-w-3xl items-stretch justify-around">
          {items.map(({ href, label, icon: Icon, active }) => (
            <li key={label} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors",
                  active ? "text-foreground" : "text-muted-foreground",
                )}
              >
                <span className={cn("flex h-7 w-12 items-center justify-center rounded-full", active && "bg-primary")}>
                  <Icon width={20} height={20} aria-hidden="true" />
                </span>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
