import React from "react";
import { MobileShell } from "@/components/layout/mobile-shell";
import { DesktopSidebar } from "@/components/layout/desktop-sidebar";
import { AppHeader } from "@/components/layout/app-header";
import { BottomNav } from "@/components/layout/bottom-nav";
import { PreferencesSync } from "@/components/settings/preferences-sync";
import { EmailVerificationBanner } from "@/components/layout/email-verification-banner";
import { PrivacyLockProvider } from "@/components/layout/privacy-lock-provider";

interface AppLayoutProps {
  children: React.ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  return (
    <MobileShell>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <PreferencesSync />
      <PrivacyLockProvider>
        <DesktopSidebar />
        <div className="flex-1 flex flex-col min-w-0 min-h-dvh">
          <AppHeader />
          <EmailVerificationBanner />
          <main
            id="main-content"
            tabIndex={-1}
            className="flex-1 overflow-y-auto relative flex flex-col bg-background text-neutral-800 dark:text-neutral-200"
          >
            {children}
          </main>
          <BottomNav />
        </div>
      </PrivacyLockProvider>
    </MobileShell>
  );
}
