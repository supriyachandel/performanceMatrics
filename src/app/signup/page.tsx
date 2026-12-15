"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Sparkles, ArrowLeft, User, Building2, Mail, Lock } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { signupSchema, SignupFormValues } from "@/lib/validations/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default function SignupPage() {
  const router = useRouter();
  const { signupDemo } = useApp();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = (values: SignupFormValues) => {
    setErrorMsg(null);
    const res = signupDemo({
      name: values.name,
      agencyName: values.agencyName,
      email: values.email,
      password: values.password,
    });
    if (!res.ok) {
      setErrorMsg(res.error ?? "Signup failed.");
      return;
    }
    router.replace("/");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/40 to-violet-50/50 flex flex-col justify-center py-10 px-4 sm:px-6">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-card">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="flex items-center justify-center gap-2">
            <h1 className="text-xl font-bold text-slate-900">Create Demo Account</h1>
            <Badge variant="purple">Demo Auth</Badge>
          </div>
          <p className="text-xs text-slate-500">
            Creates a local browser-only demo profile for testing InfluenceIQ.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-elevated space-y-4">
          {errorMsg && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">Full Name</label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input placeholder="Jordan Ellis" className="pl-9" {...register("name")} />
              </div>
              {errors.name && <p className="text-xs text-rose-600">{errors.name.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">Agency or Brand Name</label>
              <div className="relative">
                <Building2 className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input placeholder="Northstar Media" className="pl-9" {...register("agencyName")} />
              </div>
              {errors.agencyName && (
                <p className="text-xs text-rose-600">{errors.agencyName.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">Work Email</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  type="email"
                  placeholder="jordan@agency.com"
                  className="pl-9"
                  {...register("email")}
                />
              </div>
              {errors.email && <p className="text-xs text-rose-600">{errors.email.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">Password</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input type="password" placeholder="Min. 8 characters" className="pl-9" {...register("password")} />
              </div>
              {errors.password && (
                <p className="text-xs text-rose-600">{errors.password.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">Confirm Password</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input type="password" placeholder="Repeat password" className="pl-9" {...register("confirmPassword")} />
              </div>
              {errors.confirmPassword && (
                <p className="text-xs text-rose-600">{errors.confirmPassword.message}</p>
              )}
            </div>

            <Button type="submit" className="w-full h-10 mt-2" disabled={isSubmitting}>
              Create Demo Workspace
            </Button>
          </form>

          <div className="pt-2 border-t border-slate-100 text-center">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-indigo-600"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
