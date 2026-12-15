"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Sparkles, Lock, Mail, ArrowRight, ShieldCheck, Info } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { DEMO_CREDENTIALS } from "@/lib/services/authService";
import { loginSchema, LoginFormValues } from "@/lib/validations/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default function LoginPage() {
  const router = useRouter();
  const { hydrated, session, loginDemo } = useApp();
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  useEffect(() => {
    if (hydrated && session) {
      router.replace("/");
    }
  }, [hydrated, session, router]);

  const onSubmit = (values: LoginFormValues) => {
    setAuthError(null);
    const res = loginDemo(values.email, values.password);
    if (!res.ok) {
      setAuthError(res.error ?? "Authentication failed.");
      return;
    }
    router.replace("/");
  };

  const fillDemo = () => {
    setValue("email", DEMO_CREDENTIALS.email, { shouldValidate: true });
    setValue("password", DEMO_CREDENTIALS.password, { shouldValidate: true });
    setAuthError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/40 to-violet-50/50 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-blue-600 text-white shadow-card">
            <Sparkles className="h-6 w-6" />
          </div>
          <div className="flex items-center justify-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              InfluenceIQ
            </h1>
            <Badge variant="purple">Prototype</Badge>
          </div>
          <p className="text-sm text-slate-500">
            Influencer Campaign Performance & Audience Intelligence
          </p>
        </div>

        {/* Auth Card */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-7 shadow-elevated space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Sign in to your workspace
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Enter your demo credentials to explore the interactive analytics suite.
            </p>
          </div>

          {/* Demo Credentials Helper Banner */}
          <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/70 p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-800">
                <ShieldCheck className="h-3.5 w-3.5" />
                Demo Authentication Mode
              </span>
              <button
                type="button"
                onClick={fillDemo}
                className="text-xs font-semibold text-indigo-700 hover:text-indigo-900 underline underline-offset-2"
              >
                Auto-fill credentials
              </button>
            </div>
            <div className="grid grid-cols-1 gap-1 text-xs text-indigo-900/80 font-mono bg-white/70 rounded-lg px-2.5 py-2 border border-indigo-100">
              <div>Email: {DEMO_CREDENTIALS.email}</div>
              <div>Password: {DEMO_CREDENTIALS.password}</div>
            </div>
          </div>

          {authError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-700">
              {authError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  type="email"
                  placeholder="admin@influenceiq.com"
                  className="pl-9"
                  {...register("email")}
                />
              </div>
              {errors.email && (
                <p className="text-xs text-rose-600">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-slate-700">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  type="password"
                  placeholder="••••••••"
                  className="pl-9"
                  {...register("password")}
                />
              </div>
              {errors.password && (
                <p className="text-xs text-rose-600">{errors.password.message}</p>
              )}
            </div>

            <Button type="submit" className="w-full h-10" disabled={isSubmitting}>
              <span>Sign In to Dashboard</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <div className="pt-2 border-t border-slate-100 text-center text-xs text-slate-500">
            Need a custom demo user?{" "}
            <Link
              href="/signup"
              className="font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Create demo account
            </Link>
          </div>
        </div>

        {/* Clear Production vs Demo Separation Notice */}
        <div className="rounded-xl border border-slate-200 bg-white/80 p-3.5 text-[11px] text-slate-500 flex items-start gap-2.5">
          <Info className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
          <p>
            <strong className="text-slate-700">Architecture Note:</strong> This
            prototype uses isolated client-side Demo Auth stored in{" "}
            <code className="text-slate-700">LocalStorage</code>. Production
            deployments replace <code className="text-slate-700">authService.ts</code>{" "}
            with NextAuth.js / Supabase Auth and server-side HTTP-only sessions.
          </p>
        </div>
      </div>
    </div>
  );
}
