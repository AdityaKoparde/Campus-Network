"use client";

import {
  Bell,
  BookOpen,
  ClipboardList,
  IdCard,
  LogOut,
  Menu,
  NotebookPen,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { BUG_MAILTO, SITE } from "@/lib/site";
import { useMyNotifications, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Avatar } from "./paper";
import { buttonStyles } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Tooltip } from "./ui/tooltip";

const links = [
  { href: "/browse", label: "The board", icon: ClipboardList },
  { href: "/helpers", label: "Who's free", icon: Users },
  { href: "/courses", label: "Courses", icon: BookOpen },
  { href: "/dashboard", label: "My desk", icon: NotebookPen },
];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const { me, ready, signOut } = useStore();
  const notifications = useMyNotifications();
  const unread = notifications.filter((notification) => !notification.read).length;
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    toast.success("Signed out of this board");
  };

  return (
    <header className="sticky top-0 z-50 border-b-2 border-ink bg-paper/95 backdrop-blur-[3px]">
      <div aria-hidden className="flex h-1">
        <span className="w-1/3 bg-indigo" />
        <span className="w-1/3 bg-highlight" />
        <span className="w-1/3 bg-riso-red" />
      </div>

      <div className="mx-auto flex min-h-16 w-full max-w-6xl items-center gap-2 px-3 py-2 sm:gap-4 sm:px-5">
        <Link
          href="/"
          aria-label={`${SITE.name} — home`}
          className="group flex min-w-0 items-center gap-2 sm:gap-3"
        >
          <span
            aria-hidden
            className="flex h-8 w-8 shrink-0 rotate-[-6deg] items-center justify-center border-2 border-ink bg-highlight font-display text-[13px] leading-none text-ink shadow-[2px_2px_0_var(--color-ink)] transition-transform group-hover:rotate-0 sm:h-9 sm:w-9 sm:text-sm"
          >
            CN
          </span>
          <span className="flex min-w-0 flex-col leading-none">
            <span className="truncate font-display text-[17px] tracking-tight text-ink group-hover:text-indigo sm:text-[24px]">
              <span className="min-[400px]:hidden">Campus</span>
              <span className="hidden min-[400px]:inline">{SITE.name}</span>
            </span>
            <span className="mt-1 hidden font-mono text-[12px] uppercase tracking-[0.18em] text-ink-soft sm:block">
              notes · doubts · deadlines
            </span>
          </span>
        </Link>

        <nav aria-label="Main" className="ml-auto hidden items-center gap-1 md:flex">
          {links.map((link) => {
            const active = isActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center gap-1.5 px-2.5 py-2 font-mono text-[13.5px] font-bold uppercase tracking-[0.11em] transition-colors",
                  active
                    ? "bg-ink text-paper shadow-[2px_2px_0_var(--color-highlight)]"
                    : "text-ink-soft hover:bg-paper-2 hover:text-ink",
                )}
              >
                <link.icon aria-hidden className="h-3.5 w-3.5" strokeWidth={2.5} />
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2.5 md:ml-0">
          {!ready ? (
            <span className="font-mono text-[12.5px] uppercase tracking-[0.12em] text-ink-faint">
              loading
            </span>
          ) : me ? (
            <>
              <Tooltip label={unread > 0 ? `${unread} new` : "Nothing new"}>
                <Link
                  href="/dashboard"
                  aria-label={unread > 0 ? `${unread} unread notifications` : "Notifications"}
                  className="relative flex h-10 w-10 shrink-0 items-center justify-center border-2 border-ink/25 text-ink transition-colors hover:border-ink hover:bg-paper-2 sm:h-9 sm:w-9"
                >
                  <Bell aria-hidden className="h-4 w-4" strokeWidth={2.5} />
                  {unread > 0 ? (
                    <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center border-2 border-paper bg-riso-red px-1 font-mono text-[11.5px] font-bold leading-none text-paper">
                      {unread}
                    </span>
                  ) : null}
                </Link>
              </Tooltip>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label="Your account"
                    className="flex items-center gap-2.5 outline-none transition-opacity hover:opacity-80"
                  >
                    <span className="hidden text-right leading-tight sm:block">
                      <span className="block font-mono text-[13px] uppercase tracking-[0.08em] text-ink">
                        @{me.handle}
                      </span>
                      <span className="block font-mono text-[11.5px] uppercase tracking-[0.1em] text-ink-faint">
                        {unread > 0 ? `${unread} new` : "your desk"}
                      </span>
                    </span>
                    <Avatar name={me.name} handle={me.handle} size="sm" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Signed in as @{me.handle}</DropdownMenuLabel>
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard">
                      <NotebookPen aria-hidden className="h-3.5 w-3.5" strokeWidth={2.5} />
                      My desk
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href={`/profile/${me.handle}`}>
                      <IdCard aria-hidden className="h-3.5 w-3.5" strokeWidth={2.5} />
                      My helper card
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/new">
                      <ClipboardList aria-hidden className="h-3.5 w-3.5" strokeWidth={2.5} />
                      Pin a doubt
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => void handleSignOut()}>
                    <LogOut aria-hidden className="h-3.5 w-3.5" strokeWidth={2.5} />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <Link
              href="/signin"
              className={buttonStyles({
                variant: "ink",
                size: "sm",
                className: "h-10 px-2.5 text-[12px] sm:h-auto sm:px-3 sm:text-[13px]",
              })}
            >
              Sign in
            </Link>
          )}

          <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
            <DialogTrigger asChild>
              <button
                type="button"
                aria-label="Open the menu"
                className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-ink text-ink sm:h-10 sm:w-10 md:hidden"
              >
                <Menu aria-hidden className="h-4 w-4" strokeWidth={2.5} />
              </button>
            </DialogTrigger>
            <DialogContent className="max-w-sm">
              <DialogHeader>
                <DialogTitle>The board, from your pocket</DialogTitle>
                <DialogDescription>
                  Four places on {SITE.name}. Everything else happens in the thread.
                </DialogDescription>
              </DialogHeader>
              <nav aria-label="Main, small screens" className="mt-4 grid gap-2">
                {links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className={cn(
                      "flex items-center gap-2.5 border-2 px-3 py-2.5 font-mono text-[13.5px] font-bold uppercase tracking-[0.1em]",
                      isActive(pathname, link.href)
                        ? "border-ink bg-ink text-paper"
                        : "border-ink/25 text-ink hover:border-ink",
                    )}
                  >
                    <link.icon aria-hidden className="h-4 w-4" strokeWidth={2.5} />
                    {link.label}
                  </Link>
                ))}
              </nav>
              <div className="mt-3 flex items-center justify-between gap-2 border-t border-dashed border-ink/25 pt-3 font-mono text-[12px] uppercase tracking-[0.12em] text-ink-soft">
                <span>Something broken?</span>
                <a href={BUG_MAILTO} className="underline decoration-dotted underline-offset-4 hover:text-ink">
                  Report a bug
                </a>
              </div>
              <div className="mt-3 border-t border-dashed border-ink/25 pt-3">
                {me ? (
                  <Link
                    href={`/profile/${me.handle}`}
                    onClick={() => setMenuOpen(false)}
                    className={buttonStyles({ variant: "outline", size: "md", className: "w-full" })}
                  >
                    My helper card
                  </Link>
                ) : (
                  <Link
                    href="/signin"
                    onClick={() => setMenuOpen(false)}
                    className={buttonStyles({ variant: "ink", size: "md", className: "w-full" })}
                  >
                    Sign in
                  </Link>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </header>
  );
}
