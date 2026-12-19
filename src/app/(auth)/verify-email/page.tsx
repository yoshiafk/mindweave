"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { CheckCircle2, Loader2, MailWarning } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type VerifyStatus = "verifying" | "success" | "error";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const { status: sessionStatus, update } = useSession();
  const hasAttemptedRef = useRef(false);

  const [verifyState, setVerifyState] = useState<{
    status: VerifyStatus;
    message: string;
  }>(() =>
    token
      ? { status: "verifying", message: "Confirming your email address..." }
      : {
          status: "error",
          message: "This confirmation link is missing a token.",
        }
  );
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (!token || hasAttemptedRef.current) return;
    hasAttemptedRef.current = true;

    let active = true;
    fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as {
          success?: boolean;
          message?: string;
        };
        if (!active) return;

        if (res.ok && data.success) {
          setVerifyState({
            status: "success",
            message:
              data.message || "Your email address is now confirmed.",
          });
          if (sessionStatus === "authenticated") {
            void update();
          }
        } else {
          setVerifyState({
            status: "error",
            message:
              data.message ||
              "This confirmation link is invalid or has expired.",
          });
        }
      })
      .catch(() => {
        if (!active) return;
        setVerifyState({
          status: "error",
          message: "Could not confirm your email address right now.",
        });
      });

    return () => {
      active = false;
    };
  }, [token, sessionStatus, update]);

  async function handleResend() {
    setResending(true);
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
      });
      const data = (await res.json().catch(() => ({}))) as {
        message?: string;
      };
      if (res.ok) {
        toast.success(
          data.message || "A new confirmation link has been sent."
        );
      } else {
        toast.error(
          data.message || "Could not send a new confirmation link right now."
        );
      }
    } catch {
      toast.error("Could not send a new confirmation link right now.");
    } finally {
      setResending(false);
    }
  }

  const isAuthenticated = sessionStatus === "authenticated";

  return (
    <Card className="w-full rounded-2xl border-border/80 bg-card shadow-xs">
      <CardHeader className="px-6 pt-6 text-center items-center gap-2">
        {verifyState.status === "verifying" && (
          <Loader2
            aria-hidden="true"
            className="w-9 h-9 text-brand animate-spin"
          />
        )}
        {verifyState.status === "success" && (
          <CheckCircle2 aria-hidden="true" className="w-9 h-9 text-success" />
        )}
        {verifyState.status === "error" && (
          <MailWarning aria-hidden="true" className="w-9 h-9 text-warning" />
        )}

        <CardTitle className="font-serif text-2xl text-brand">
          {verifyState.status === "verifying" && "Confirming your email"}
          {verifyState.status === "success" && "Email confirmed"}
          {verifyState.status === "error" && "Link unavailable"}
        </CardTitle>
        <CardDescription className="text-sm leading-relaxed max-w-sm">
          {verifyState.message}
        </CardDescription>
      </CardHeader>

      <CardContent className="px-6 pb-2 text-center text-sm text-muted-foreground">
        {verifyState.status === "success" && (
          <p>
            Weekly story notes and account security alerts are now enabled for
            your address.
          </p>
        )}
        {verifyState.status === "error" && (
          <p>
            Confirmation links expire after 24 hours.{" "}
            {isAuthenticated
              ? "You can request a fresh link below."
              : "Sign in to request a fresh confirmation link."}
          </p>
        )}
      </CardContent>

      <CardFooter className="px-6 py-5 flex flex-col gap-3">
        {verifyState.status === "success" && (
          <Button
            nativeButton={false}
            render={<Link href={isAuthenticated ? "/journal" : "/login"} />}
            className="w-full h-11 rounded-xl bg-primary hover:bg-brand-hover text-primary-foreground font-medium"
          >
            {isAuthenticated ? "Continue to MindWeave" : "Sign In"}
          </Button>
        )}

        {verifyState.status === "error" && isAuthenticated && (
          <Button
            type="button"
            onClick={handleResend}
            disabled={resending}
            className="w-full h-11 rounded-xl bg-primary hover:bg-brand-hover text-primary-foreground font-medium"
          >
            {resending ? "Sending..." : "Send a New Confirmation Link"}
          </Button>
        )}

        {verifyState.status === "error" && (
          <Button
            variant={isAuthenticated ? "outline" : "default"}
            nativeButton={false}
            render={<Link href={isAuthenticated ? "/journal" : "/login"} />}
            className={
              isAuthenticated
                ? "w-full h-11 rounded-xl"
                : "w-full h-11 rounded-xl bg-primary hover:bg-brand-hover text-primary-foreground font-medium"
            }
          >
            {isAuthenticated ? "Back to Your Journal" : "Go to Sign In"}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <Card className="w-full rounded-2xl border-border/80 bg-card shadow-xs">
          <CardHeader className="px-6 py-10 text-center items-center gap-3">
            <Loader2
              aria-hidden="true"
              className="w-8 h-8 text-brand animate-spin"
            />
            <CardTitle className="font-serif text-xl text-brand">
              Confirming your email
            </CardTitle>
          </CardHeader>
        </Card>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
