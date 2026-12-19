"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AccountSettings } from "@/components/settings/account-settings";

export default function AccountSettingsPage() {
  return (
    <div className="flex flex-col gap-5 p-5 sm:p-6 md:p-8 lg:p-10 pb-24 max-w-3xl w-full mx-auto">
      <div className="flex items-center gap-3">
        <Link
          href="/settings"
          className="p-1.5 rounded-full hover:bg-muted transition-colors text-muted-foreground"
          aria-label="Back to settings"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <h2 className="text-xl font-bold font-serif text-[#4A5B7C] dark:text-[#8FA1C4]">
          Profile & Security
        </h2>
      </div>

      <AccountSettings />
    </div>
  );
}
