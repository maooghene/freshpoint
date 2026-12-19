"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SignInButton, useClerk, useUser } from "@clerk/nextjs";
import {
  CalendarDays,
  ClipboardList,
  Compass,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Menu,
  Moon,
  Search,
  ShoppingCart,
  Store,
  Sun,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";

interface MobileNavProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onSearch: (e: React.FormEvent) => void;
  theme: string | undefined;
  setTheme: (theme: string) => void;
  cartItemsCount: number;
  hasBusinessAccess: boolean;
  displayLabel: string;
  handlePortalNavigation: () => void;
  isNavigating: boolean;
}

/* ---------------------------------------------------------------------------
 * Swipe the panel to the right to close it. Touch and pen only, so a mouse
 * can still select text. The transform is written straight to the element
 * (no React state) so dragging stays smooth on low-end phones.
 * ------------------------------------------------------------------------- */
function useSwipeToClose(onClose: () => void) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const drag = React.useRef({ id: -1, x: 0, y: 0, t: 0, dx: 0, active: false });

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") return;
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      t: e.timeStamp,
      dx: 0,
      active: false,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const el = ref.current;
    if (!el || d.id !== e.pointerId) return;

    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;

    if (!d.active) {
      // Wait to see which way the finger is going: vertical = list scroll.
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) d.id = -1;
      if (dx < 10 || Math.abs(dx) < Math.abs(dy)) return;
      d.active = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      el.style.transition = "none";
    }

    d.dx = Math.max(0, dx);
    el.style.transform = `translateX(${d.dx}px)`;
  };

  const onPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const el = ref.current;
    if (!el || d.id !== e.pointerId || !d.active) return;

    d.active = false;
    d.id = -1;
    const speed = d.dx / Math.max(1, e.timeStamp - d.t); // px per ms
    const shouldClose = d.dx > el.offsetWidth * 0.3 || speed > 0.6;

    el.style.transition = "transform 180ms ease-out";
    if (shouldClose) {
      el.style.transform = "translateX(100%)";
      window.setTimeout(() => {
        el.dataset.swiped = "1"; // tells the CSS to skip the exit animation
        onClose();
      }, 180);
    } else {
      el.style.transform = "translateX(0)";
      window.setTimeout(() => {
        el.style.transition = "";
        el.style.transform = "";
      }, 200);
    }
  };

  return [
    ref,
    {
      onPointerDown,
      onPointerMove,
      onPointerUp: onPointerEnd,
      onPointerCancel: onPointerEnd,
    },
  ] as const;
}

/* --------------------------------- rows ---------------------------------- */

function NavRow({
  href,
  icon: Icon,
  label,
  active,
  badge,
  onNavigate,
}: {
  href: string;
  icon: LucideIcon;
  label: string;
  active: boolean;
  badge?: number;
  onNavigate: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "fp-press relative flex min-h-12 items-center gap-3 rounded-xl px-3 text-base transition-colors focus-visible:outline-2 focus-visible:outline-ring",
        active
          ? "bg-primary/10 font-semibold text-primary"
          : "font-medium text-foreground hover:bg-muted",
      )}
    >
      {active && (
        <span
          aria-hidden
          className="absolute top-2.5 bottom-2.5 left-0 w-1 rounded-full bg-primary"
        />
      )}
      <Icon className="size-5 shrink-0" aria-hidden />
      <span className="flex-1">{label}</span>
      {badge ? (
        <span className="min-w-6 rounded-full bg-primary px-2 py-0.5 text-center text-xs font-bold text-primary-foreground">
          {badge}
        </span>
      ) : null}
    </Link>
  );
}

function Group({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  const id = React.useId();
  return (
    <section aria-labelledby={id} className="flex flex-col gap-1">
      <h3
        id={id}
        className="px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground"
      >
        {label}
      </h3>
      {children}
    </section>
  );
}

/* ------------------------------ user card -------------------------------- */

function UserCard({ closeMenu }: { closeMenu: () => void }) {
  const { user, isLoaded, isSignedIn } = useUser();

  if (!isLoaded) {
    return (
      <div className="flex items-center gap-3" aria-hidden>
        <div className="size-12 animate-pulse rounded-full bg-muted motion-reduce:animate-none" />
        <div className="flex flex-1 flex-col gap-2">
          <div className="h-4 w-2/3 animate-pulse rounded bg-muted motion-reduce:animate-none" />
          <div className="h-3 w-full animate-pulse rounded bg-muted motion-reduce:animate-none" />
        </div>
      </div>
    );
  }

  if (isSignedIn && user) {
    const email = user.primaryEmailAddress?.emailAddress ?? "";
    const name =
      user.fullName || user.firstName || email.split("@")[0] || "Your account";
    const initials =
      name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join("") || "F";

    return (
      <div className="flex min-w-0 items-center gap-3">
        <Avatar className="size-12">
          <AvatarImage src={user.imageUrl} alt="" />
          <AvatarFallback className="bg-primary/10 text-base font-semibold text-primary">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-col">
          <p className="truncate text-base font-semibold text-foreground">
            {name}
          </p>
          {email && (
            <p className="truncate text-sm text-muted-foreground">{email}</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-0.5">
        <p className="text-lg font-bold tracking-tight text-foreground">
          Welcome to FreshPoint
        </p>
        <p className="text-sm text-muted-foreground">
          Sign in to book, pay and track your appointments.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <SignInButton mode="modal">
          <Button
            type="button"
            variant="outline"
            onClick={closeMenu}
            className="h-11 rounded-xl text-base font-semibold"
          >
            Sign in
          </Button>
        </SignInButton>
        <Button
          asChild
          className="h-11 rounded-xl text-base font-semibold"
        >
          <Link href="/sign-up" onClick={closeMenu}>
            Sign up
          </Link>
        </Button>
      </div>
    </div>
  );
}

/* ------------------------------- the panel -------------------------------- */

export function MobileNav({
  searchQuery,
  setSearchQuery,
  onSearch,
  theme,
  setTheme,
  cartItemsCount,
  hasBusinessAccess,
  displayLabel,
  handlePortalNavigation,
  isNavigating,
}: MobileNavProps): React.JSX.Element {
  const pathname = usePathname() ?? "";
  const { isSignedIn } = useUser();
  const { signOut } = useClerk();

  // The panel counts as open only on the page it was opened from, so any
  // navigation closes it without needing an effect.
  const [state, setState] = React.useState({ open: false, path: "" });
  const open = state.open && state.path === pathname;
  const setOpen = (next: boolean) => setState({ open: next, path: pathname });
  const closeMenu = () => setOpen(false);

  const [panelRef, swipeHandlers] = useSwipeToClose(closeMenu);

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label="Open menu"
          className="fp-press relative ml-2 flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring lg:hidden"
        >
          <Menu className="size-5" aria-hidden />
          {cartItemsCount > 0 && isSignedIn && (
            <span
              aria-hidden
              className="absolute -top-1 -right-1 size-3 rounded-full border-2 border-background bg-accent"
            />
          )}
        </button>
      </SheetTrigger>

      <SheetContent
        ref={panelRef}
        {...swipeHandlers}
        side="right"
        aria-modal="true"
        showCloseButton={false}
        overlayClassName="fp-overlay bg-black/50 supports-backdrop-filter:backdrop-blur-none"
        className="fp-drawer w-[84%] max-w-sm gap-0 touch-pan-y p-0 data-[side=right]:w-[84%] data-[side=right]:sm:max-w-sm"
      >
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <SheetDescription className="sr-only">
          Site navigation and your account
        </SheetDescription>

        {/* User card */}
        <div className="flex shrink-0 items-start gap-2 border-b border-border p-4 pt-[max(1rem,env(safe-area-inset-top))]">
          <div className="min-w-0 flex-1">
            <UserCard closeMenu={closeMenu} />
          </div>
          <SheetClose asChild>
            <button
              type="button"
              aria-label="Close menu"
              className="fp-press -mt-1 -mr-1 flex size-11 shrink-0 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              <X className="size-5" aria-hidden />
            </button>
          </SheetClose>
        </div>

        {/* Links */}
        <div className="flex flex-1 flex-col gap-5 overflow-y-auto overscroll-contain p-3">
          <form
            role="search"
            onSubmit={(e) => {
              onSearch(e);
              closeMenu();
            }}
            className="relative"
          >
            <label htmlFor="mobile-nav-search" className="sr-only">
              Search providers and services
            </label>
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted-foreground"
            />
            <input
              id="mobile-nav-search"
              type="search"
              enterKeyHint="search"
              autoComplete="off"
              placeholder="Search providers"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-12 w-full rounded-xl border border-input bg-background pr-3 pl-11 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
            />
          </form>

          <nav aria-label="Mobile" className="flex flex-col gap-5">
            <Group label="Discover">
              <NavRow href="/explore" icon={Compass} label="Explore" active={isActive("/explore")} onNavigate={closeMenu} />
              <NavRow href="/contact" icon={LifeBuoy} label="Support" active={isActive("/contact")} onNavigate={closeMenu} />
            </Group>

            {isSignedIn && (
              <Group label="My activity">
                <NavRow href="/bookings" icon={CalendarDays} label="Bookings" active={isActive("/bookings")} onNavigate={closeMenu} />
                <NavRow href="/orders/history" icon={ClipboardList} label="Orders" active={isActive("/orders")} onNavigate={closeMenu} />
                <NavRow href="/cart" icon={ShoppingCart} label="Cart" active={isActive("/cart")} badge={cartItemsCount} onNavigate={closeMenu} />
              </Group>
            )}

            <Group label="For business">
              <NavRow href="/register-business" icon={Store} label="Register your business" active={isActive("/register-business")} onNavigate={closeMenu} />
              {!isSignedIn && (
                <NavRow href="/staff/sign-in" icon={Users} label="Staff sign in" active={isActive("/staff/sign-in")} onNavigate={closeMenu} />
              )}
            </Group>
          </nav>

          <Group label="Preferences">
            <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl px-3 text-base font-medium text-foreground hover:bg-muted">
              {theme === "dark" ? (
                <Moon className="size-5 shrink-0" aria-hidden />
              ) : (
                <Sun className="size-5 shrink-0" aria-hidden />
              )}
              <span className="flex-1">Dark mode</span>
              <Switch
                checked={theme === "dark"}
                onCheckedChange={(checked) =>
                  setTheme(checked ? "dark" : "light")
                }
                aria-label="Dark mode"
              />
            </label>
          </Group>
        </div>

        {/* Bottom actions */}
        <div className="flex shrink-0 flex-col gap-2 border-t border-border p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          {hasBusinessAccess ? (
            <Button
              type="button"
              disabled={isNavigating}
              onClick={() => {
                closeMenu();
                handlePortalNavigation();
              }}
              className="fp-press h-12 w-full rounded-2xl text-base font-semibold"
            >
              <LayoutDashboard className="size-5" aria-hidden />
              {displayLabel}
            </Button>
          ) : (
            <Button
              asChild
              className="fp-press h-12 w-full rounded-2xl text-base font-semibold"
            >
              <Link href="/explore" onClick={closeMenu}>
                <Search className="size-5" aria-hidden />
                Find a provider
              </Link>
            </Button>
          )}

          {isSignedIn && (
            <button
              type="button"
              onClick={() => {
                closeMenu();
                void signOut();
              }}
              className="fp-press flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl text-base font-semibold text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
            >
              <LogOut className="size-5" aria-hidden />
              Sign out
            </button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
