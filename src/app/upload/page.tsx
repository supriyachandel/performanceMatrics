"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ExcelUploadModule } from "@/components/upload/ExcelUploadModule";
import { Button } from "@/components/ui/button";

export default function UploadPage() {
  return (
    <DashboardShell
      title="Excel / CSV Upload"
      subtitle="Bulk import creator deliverables, validate live URLs, map columns, and update analytics"
      actions={
        <Button variant="outline" size="sm" asChild>
          <Link href="/campaigns">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Campaigns</span>
          </Link>
        </Button>
      }
    >
      <ExcelUploadModule />
    </DashboardShell>
  );
}
