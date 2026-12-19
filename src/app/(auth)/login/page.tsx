"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { loginSchema, type LoginInput } from "@/lib/validators/auth";
import { sanitizeRedirectPath } from "@/lib/security";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);

  const callbackUrl = sanitizeRedirectPath(searchParams.get("callbackUrl"), "/journal");

  useEffect(() => {
    router.prefetch(callbackUrl);
  }, [router, callbackUrl]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginInput) => {
    setIsLoading(true);
    try {
      const res = await signIn("credentials", {
        email: data.email.toLowerCase(),
        password: data.password,
        redirect: false,
      });

      if (res?.error) {
        toast.error("Invalid email or password. Please try again.");
        setIsLoading(false);
      } else {
        toast.success("Welcome back to MindWeave!");
        router.replace(callbackUrl);
      }
    } catch (error) {
      console.error("Login submission error:", error);
      toast.error("Something went wrong. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <Card className="rounded-2xl border-border/60 bg-card shadow-sm animate-fade-in">
      <CardHeader className="px-6 pt-2 space-y-1.5">
        <CardTitle className="text-2xl font-serif font-semibold tracking-tight text-foreground text-center">
          Welcome back
        </CardTitle>
        <CardDescription className="text-center text-muted-foreground font-sans">
          Enter your email and password to access your journal
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
        <CardContent className="px-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-medium text-foreground">
              Email Address
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="name@example.com"
              disabled={isLoading}
              className="bg-background border-border/80 focus-visible:ring-primary h-11"
              {...register("email")}
            />
            {errors.email && (
              <p className="text-xs text-destructive mt-1 font-sans">{errors.email.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password" className="text-sm font-medium text-foreground">
                Password
              </Label>
              <Link
                href="/forgot-password"
                className="text-xs text-primary hover:underline hover:opacity-85 font-sans font-medium"
              >
                Forgot password?
              </Link>
            </div>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              disabled={isLoading}
              className="bg-background border-border/80 focus-visible:ring-primary h-11"
              {...register("password")}
            />
            {errors.password && (
              <p className="text-xs text-destructive mt-1 font-sans">{errors.password.message}</p>
            )}
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-3.5 px-6 py-5">
          <Button
            type="submit"
            disabled={isLoading}
            className="w-full bg-primary hover:bg-brand-hover text-primary-foreground font-medium font-sans h-[50px] text-base rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Signing in...
              </>
            ) : (
              "Sign In"
            )}
          </Button>
          <p className="text-sm text-center text-muted-foreground font-sans">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="text-primary hover:underline hover:opacity-85 font-medium"
            >
              Sign up
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <Card className="border-border/60 bg-card shadow-sm text-center py-12">
        <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
        <p className="text-muted-foreground mt-4 text-sm font-sans">Opening sign in...</p>
      </Card>
    }>
      <LoginForm />
    </Suspense>
  );
}

