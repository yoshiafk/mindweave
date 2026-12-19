"use client";

import React, { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { triggerHaptic } from "@/lib/haptics";

interface ConfirmDeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  confirmationText?: string;
  onConfirm: () => Promise<void> | void;
  isLoading?: boolean;
}

export function ConfirmDeleteDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Delete",
  confirmationText,
  onConfirm,
  isLoading = false,
}: ConfirmDeleteDialogProps) {
  const [typed, setTyped] = useState("");
  const canConfirm = !confirmationText || typed.trim() === confirmationText;

  const handleOpenChange = (next: boolean) => {
    if (!next) setTyped("");
    onOpenChange(next);
  };

  const handleConfirm = async () => {
    if (!canConfirm || isLoading) return;
    triggerHaptic("warning");
    await onConfirm();
    setTyped("");
  };

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent className="rounded-2xl">
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/10 text-destructive">
            <Trash2 className="w-5 h-5" />
          </AlertDialogMedia>
          <AlertDialogTitle className="font-serif text-lg">{title}</AlertDialogTitle>
          <AlertDialogDescription className="text-xs leading-relaxed">
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {confirmationText && (
          <div className="flex flex-col gap-1.5 py-1">
            <Label htmlFor="confirm-delete-input" className="text-xs text-muted-foreground">
              Type <span className="font-semibold text-foreground">{confirmationText}</span> to confirm
            </Label>
            <Input
              id="confirm-delete-input"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              placeholder={confirmationText}
              autoComplete="off"
              className="text-base md:text-sm"
            />
          </div>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirm}
            disabled={!canConfirm || isLoading}
            className="bg-destructive hover:bg-destructive/90 text-white gap-1.5"
          >
            {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
