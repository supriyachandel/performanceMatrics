"use client";

import React from "react";
import Link from "next/link";
import { Upload } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { OverviewDashboard } from "@/components/dashboard/OverviewDashboard";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <DashboardShell
      title="Overview Dashboard"
      subtitle="Real-time creator campaign KPIs, cross-platform benchmarks, and top creator rankings"
      actions={
        <Button size="sm" asChild className="hidden sm:inline-flex">
          <Link href="/upload">
            <Upload className="h-3.5 w-3.5" />
            <span>Import Data</span>
          </Link>
        </Button>
      }
    >
      <OverviewDashboard />
    </DashboardShell>
  );
}
