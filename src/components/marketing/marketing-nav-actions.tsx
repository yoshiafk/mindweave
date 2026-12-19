"use client";

import React from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/layout/theme-toggle";

interface MarketingNavActionsProps {
  variant: "header" | "footer";
}

export function MarketingNavActions({ variant }: MarketingNavActionsProps) {
  const { data: session, status } = useSession();
  const isAuthenticated = status === "authenticated" && Boolean(session?.user);
  const workspaceHref = session?.user?.onboardingCompleted
    ? "/journal"
    : "/onboarding";

  if (variant === "footer") {
    return (
      <div className="flex items-center gap-2 sm:gap-5">
        <Link
          href="/pricing"
          className="hover:text-foreground transition-colors min-h-11 inline-flex items-center px-2"
        >
          Pricing
        </Link>
        {isAuthenticated ? (
          <>
            <Link
              href={workspaceHref}
              className="hover:text-foreground transition-colors min-h-11 inline-flex items-center px-2"
            >
              Open Journal
            </Link>
            <Link
              href="/settings"
              className="hover:text-foreground transition-colors min-h-11 inline-flex items-center px-2"
            >
              Settings
            </Link>
          </>
        ) : (
          <>
            <Link
              href="/login"
              className="hover:text-foreground transition-colors min-h-11 inline-flex items-center px-2"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="hover:text-foreground transition-colors min-h-11 inline-flex items-center px-2"
            >
              Create Account
            </Link>
          </>
        )}
      </div>
    );
  }

  return (
    <nav
      aria-label="Main navigation"
      className="flex items-center gap-0 sm:gap-3 text-xs sm:text-sm shrink-0"
    >
      <Link
        href="/pricing"
        className="text-muted-foreground hover:text-foreground transition-colors px-1.5 sm:px-3 min-h-11 inline-flex items-center whitespace-nowrap"
      >
        Pricing
      </Link>
      {isAuthenticated ? (
        <>
          <ThemeToggle />
          <Button
            size="sm"
            nativeButton={false}
            render={<Link href={workspaceHref} />}
            className="rounded-lg bg-primary hover:bg-brand-hover text-primary-foreground px-2.5 sm:px-4 min-h-11 h-11 text-xs whitespace-nowrap"
          >
            <span className="sm:hidden">Journal</span>
            <span className="hidden sm:inline">Open Journal</span>
          </Button>
        </>
      ) : (
        <>
          <Link
            href="/login"
            className="text-muted-foreground hover:text-foreground transition-colors px-1.5 sm:px-3 min-h-11 inline-flex items-center whitespace-nowrap"
          >
            Sign In
          </Link>
          <ThemeToggle />
          <Button
            size="sm"
            nativeButton={false}
            render={<Link href="/register" />}
            className="rounded-lg bg-primary hover:bg-brand-hover text-primary-foreground px-2.5 sm:px-4 min-h-11 h-11 text-xs whitespace-nowrap"
          >
            <span className="sm:hidden">Start</span>
            <span className="hidden sm:inline">Start Writing</span>
          </Button>
        </>
      )}
    </nav>
  );
}
