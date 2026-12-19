import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { MindWeaveLogo, MindWeaveMark } from "@/components/brand/mindweave-logo";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh flex flex-col bg-background text-foreground">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/95 backdrop-blur-sm">
        <div className="max-w-[1440px] mx-auto px-2.5 sm:px-6 lg:px-10 xl:px-12 min-h-16 flex flex-nowrap items-center justify-between gap-1 sm:gap-4">
          <Link
            href="/"
            className="min-h-11 inline-flex items-center shrink-0 hover:opacity-85 transition-opacity"
          >
            <MindWeaveLogo size="sm" className="gap-1.5 sm:gap-2 [&_svg]:w-5 [&_svg]:h-5 sm:[&_svg]:w-7 sm:[&_svg]:h-7 [&>span:last-child]:text-[15px] sm:[&>span:last-child]:text-xl" />
          </Link>

          <nav aria-label="Main navigation" className="flex items-center gap-0 sm:gap-3 text-xs sm:text-sm shrink-0">
            <Link
              href="/pricing"
              className="text-muted-foreground hover:text-foreground transition-colors px-1.5 sm:px-3 min-h-11 inline-flex items-center whitespace-nowrap"
            >
              Pricing
            </Link>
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
              className="rounded-lg bg-[#4A5B7C] hover:bg-[#3A4A68] text-white px-2.5 sm:px-4 min-h-11 h-11 text-xs whitespace-nowrap"
            >
              <span className="sm:hidden">Start</span>
              <span className="hidden sm:inline">Start Writing</span>
            </Button>
          </nav>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="flex-1">
        {children}
      </main>

      <footer className="border-t border-border/70 py-10 px-4 sm:px-6 lg:px-10 xl:px-12">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <div className="inline-flex items-center gap-2 font-serif text-sm font-semibold text-[#4A5B7C] dark:text-[#8FA1C4]">
            <MindWeaveMark size="xs" />
            <span>MindWeave: weave your thoughts into stories of healing</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-5">
            <Link href="/pricing" className="hover:text-foreground transition-colors min-h-11 inline-flex items-center px-2">
              Pricing
            </Link>
            <Link href="/login" className="hover:text-foreground transition-colors min-h-11 inline-flex items-center px-2">
              Sign In
            </Link>
            <Link href="/register" className="hover:text-foreground transition-colors min-h-11 inline-flex items-center px-2">
              Create Account
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
