"use client";

import React, { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { PremiumGate } from "@/components/shared/premium-gate";
import { PERMISSIONS } from "@/config/permissions";
import { cn } from "@/lib/utils";

interface ExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type ExportFormat = "pdf" | "txt" | "json";

export function ExportDialog({ open, onOpenChange }: ExportDialogProps) {
  const [format, setFormat] = useState<ExportFormat>("pdf");
  const [includeStories, setIncludeStories] = useState(true);
  const [includeInsights, setIncludeInsights] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const res = await fetch("/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ format, includeStories, includeInsights }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Export failed");
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `mindweave-export.${format}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      toast.success(`Your journal is ready (${format.toUpperCase()}).`);
      onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not prepare your download.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="font-serif text-lg">Keep a Copy of Your Journal</DialogTitle>
          <DialogDescription className="text-xs">
            Download a personal copy of your entries, stories, and patterns.
          </DialogDescription>
        </DialogHeader>

        <PremiumGate
          permission={PERMISSIONS.EXPORT_DATA}
          feature="Journal Downloads"
          description="Save your entries and weekly stories as PDF, TXT, or JSON with Premium."
        >
          <div className="flex flex-col gap-4 py-1">
            <div className="flex flex-col gap-2">
              <Label className="text-xs text-muted-foreground">Format</Label>
              <div className="grid grid-cols-3 gap-2">
                {(["pdf", "txt", "json"] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setFormat(fmt)}
                    className={cn(
                      "py-2 rounded-xl border text-xs font-semibold uppercase transition-all",
                      format === fmt
                        ? "bg-[#4A5B7C]/10 border-[#4A5B7C] text-[#4A5B7C] dark:bg-[#8FA1C4]/15 dark:border-[#8FA1C4] dark:text-[#8FA1C4]"
                        : "border-border text-muted-foreground"
                    )}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <Label className="text-sm font-normal">Include weekly stories</Label>
              <Switch checked={includeStories} onCheckedChange={setIncludeStories} />
            </div>

            <div className="flex items-center justify-between">
              <Label className="text-sm font-normal">Include emotional patterns</Label>
              <Switch checked={includeInsights} onCheckedChange={setIncludeInsights} />
            </div>

            <Button
              onClick={handleExport}
              disabled={isExporting}
              className="w-full rounded-xl bg-[#4A5B7C] hover:bg-[#3A4A68] text-white h-10 gap-2"
            >
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              Download {format.toUpperCase()}
            </Button>
          </div>
        </PremiumGate>
      </DialogContent>
    </Dialog>
  );
}
