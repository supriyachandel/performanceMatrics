"use client";

import React, { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  SlidersHorizontal,
  Sparkles,
  UploadCloud,
  XCircle,
  ArrowRight,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import {
  autoDetectColumnMapping,
  ColumnMapping,
  downloadErrorReport,
  downloadSampleTemplate,
  EXPECTED_IMPORT_COLUMNS,
  parseSpreadsheetFile,
  validateMappedRows,
} from "@/lib/services/importService";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils/cn";

export function ExcelUploadModule() {
  const { store, importRecords, showToast } = useApp();

  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<Record<string, string>[]>([]);
  const [mapping, setMapping] = useState<ColumnMapping | null>(null);
  const [showMappingEditor, setShowMappingEditor] = useState(false);
  const [rowTab, setRowTab] = useState<"all" | "valid" | "invalid">("all");
  const [parseError, setParseError] = useState<string | null>(null);
  const [importSummary, setImportSummary] = useState<{
    createdCampaignsCount: number;
    createdInfluencersCount: number;
    importedContentCount: number;
  } | null>(null);

  const handleFile = useCallback(
    async (file: File) => {
      setParseError(null);
      setImportSummary(null);
      try {
        const parsed = await parseSpreadsheetFile(file);
        if (parsed.rows.length === 0) {
          setParseError("The uploaded file contains headers but no data rows.");
          return;
        }
        const detected = autoDetectColumnMapping(parsed.headers);
        const missingRequiredMappings = EXPECTED_IMPORT_COLUMNS.filter(
          (col) => col.required && !detected[col.key]
        );

        setFileName(file.name);
        setHeaders(parsed.headers);
        setRawRows(parsed.rows);
        setMapping(detected);
        setShowMappingEditor(missingRequiredMappings.length > 0);
        setRowTab("all");

        showToast(
          "File parsed successfully",
          `Loaded ${parsed.rows.length} rows from ${file.name}. Review validation below.`,
          "info"
        );
      } catch (err) {
        setParseError(
          err instanceof Error ? err.message : "Failed to parse uploaded file."
        );
      }
    },
    [showToast]
  );

  const loadDemoTestFile = () => {
    const demoHeaders = [
      "Campaign Name",
      "Creator Name",
      "Handle",
      "Niche",
      "Channel",
      "Format",
      "Content Link",
      "Brand",
    ];
    const demoRows: Record<string, string>[] = [
      {
        "Campaign Name": "Pulse Buds Pro Launch",
        "Creator Name": "Mina Tech Lab",
        Handle: "@minatechlab",
        Niche: "Technology",
        Channel: "YouTube",
        Format: "Video",
        "Content Link": `https://youtube.com/watch?v=demo-import-${Date.now()}-1`,
        Brand: "Pulse Audio",
      },
      {
        "Campaign Name": "Holiday Creator Sprint",
        "Creator Name": "DankMeme Archive",
        Handle: "@dankmemearchive",
        Niche: "Meme Pages",
        Channel: "Instagram",
        Format: "Reel",
        "Content Link": `https://instagram.com/reel/demo-import-${Date.now()}-2`,
        Brand: "Peak Beverages",
      },
      {
        "Campaign Name": "Holiday Creator Sprint",
        "Creator Name": "Broken Row Creator",
        Handle: "@brokenrow",
        Niche: "Lifestyle",
        Channel: "TikTok", // Invalid platform on purpose to demonstrate validation!
        Format: "Reel",
        "Content Link": "not-a-valid-url",
        Brand: "Peak Beverages",
      },
      {
        "Campaign Name": "Pulse Buds Pro Launch",
        "Creator Name": "Alex Rivera",
        Handle: "@alexriveratech",
        Niche: "Technology",
        Channel: "YouTube",
        Format: "Video",
        // Duplicate existing URL on purpose
        "Content Link": store.contents[0]?.url ?? "https://youtube.com/watch?v=pulse-buds-review-01",
        Brand: "Pulse Audio",
      },
    ];

    const detected = autoDetectColumnMapping(demoHeaders);
    setFileName("sample_mapped_import.csv");
    setHeaders(demoHeaders);
    setRawRows(demoRows);
    setMapping(detected);
    setShowMappingEditor(true);
    setParseError(null);
    setImportSummary(null);
    setRowTab("all");
  };

  const validatedRows = useMemo(() => {
    if (!mapping || rawRows.length === 0) return [];
    return validateMappedRows(rawRows, mapping, store.contents);
  }, [rawRows, mapping, store.contents]);

  const validRows = useMemo(
    () => validatedRows.filter((r) => r.isValid),
    [validatedRows]
  );
  const invalidRows = useMemo(
    () => validatedRows.filter((r) => !r.isValid),
    [validatedRows]
  );

  const displayedRows =
    rowTab === "valid"
      ? validRows
      : rowTab === "invalid"
        ? invalidRows
        : validatedRows;

  const handleConfirmImport = () => {
    if (validRows.length === 0) return;
    const result = importRecords(validRows);
    setImportSummary(result);
    // Clear staged rows after successful commit
    setRawRows([]);
    setFileName(null);
    setMapping(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Action & Template Strip */}
      <Card>
        <CardContent className="p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5 text-indigo-600" />
              <h2 className="text-base font-semibold text-slate-900">
                Excel & CSV Campaign Data Importer
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Upload <code>.xlsx</code>, <code>.xls</code>, or <code>.csv</code>{" "}
              files to validate creator URLs, map custom columns, and sync campaigns
              automatically.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={loadDemoTestFile}>
              <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
              Load Demo Sample (w/ Validation)
            </Button>
            <Button variant="secondary" size="sm" onClick={downloadSampleTemplate}>
              <Download className="h-3.5 w-3.5" />
              Download Sample Excel Template
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Import Success Banner */}
      {importSummary && (
        <Card className="border-emerald-200 bg-emerald-50/70">
          <CardContent className="p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-emerald-900">
                  Import Committed to Workspace
                </p>
                <p className="text-xs text-emerald-800 mt-0.5">
                  Added <strong>{importSummary.importedContentCount}</strong> content
                  records, <strong>{importSummary.createdCampaignsCount}</strong> new
                  campaigns, and <strong>{importSummary.createdInfluencersCount}</strong>{" "}
                  new influencers. All dashboard analytics have been updated.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button variant="outline" size="sm" asChild>
                <Link href="/content">
                  View Content Library
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/">View Overview</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Drag & Drop Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const dropped = e.dataTransfer.files?.[0];
          if (dropped) void handleFile(dropped);
        }}
        className={cn(
          "relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed bg-white px-6 py-10 text-center transition-all",
          isDragging
            ? "border-indigo-500 bg-indigo-50/50 shadow-card"
            : "border-slate-300 hover:border-indigo-400"
        )}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 mb-3">
          <UploadCloud className="h-6 w-6" />
        </div>
        <p className="text-sm font-semibold text-slate-900">
          Drag & drop your Excel or CSV file here
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Supports <strong>.xlsx</strong>, <strong>.xls</strong>, and{" "}
          <strong>.csv</strong> · Expected columns: Campaign Name, Influencer Name,
          Handle, Category, Platform, Content Format, Live Content URL
        </p>

        <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white shadow-soft hover:bg-slate-800 transition-colors">
          <span>Browse File from Computer</span>
          <input
            type="file"
            accept=".xlsx,.xls,.csv"
            className="hidden"
            onChange={(e) => {
              const selected = e.target.files?.[0];
              if (selected) void handleFile(selected);
              e.target.value = "";
            }}
          />
        </label>

        {fileName && (
          <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 border border-indigo-200">
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Loaded: {fileName} ({rawRows.length} rows)
          </div>
        )}

        {parseError && (
          <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-medium text-rose-700">
            {parseError}
          </div>
        )}
      </div>

      {/* Column Mapping Editor (if file is loaded) */}
      {mapping && rawRows.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-indigo-600" />
                Column Mapping Configuration
              </CardTitle>
              <CardDescription>
                Map columns from your uploaded spreadsheet to InfluenceIQ fields.
                Validation updates live.
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowMappingEditor((v) => !v)}
            >
              {showMappingEditor ? "Hide Mapping" : "Adjust Column Mapping"}
            </Button>
          </CardHeader>
          {showMappingEditor && (
            <CardContent>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {EXPECTED_IMPORT_COLUMNS.map((col) => (
                  <div key={col.key} className="space-y-1">
                    <label className="block text-[11px] font-medium text-slate-700">
                      {col.label}{" "}
                      {col.required && <span className="text-rose-500">*</span>}
                    </label>
                    <Select
                      value={mapping[col.key]}
                      onChange={(e) =>
                        setMapping((prev) =>
                          prev ? { ...prev, [col.key]: e.target.value } : prev
                        )
                      }
                    >
                      <option value="">-- Not Mapped --</option>
                      {headers.map((h) => (
                        <option key={h} value={h}>
                          {h}
                        </option>
                      ))}
                    </Select>
                  </div>
                ))}
              </div>
            </CardContent>
          )}
        </Card>
      )}

      {/* Validation Preview Table & Import Confirmation */}
      {validatedRows.length > 0 && (
        <Card>
          <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <CardTitle>Validation & Import Preview</CardTitle>
              <CardDescription>
                Review valid rows and resolve or export invalid rows before confirming
                import.
              </CardDescription>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{validatedRows.length} Total</Badge>
              <Badge variant="success">{validRows.length} Valid</Badge>
              <Badge variant={invalidRows.length > 0 ? "danger" : "secondary"}>
                {invalidRows.length} Invalid
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <Tabs
                value={rowTab}
                onValueChange={(v) => setRowTab(v as typeof rowTab)}
              >
                <TabsList>
                  <TabsTrigger value="all">
                    All Rows ({validatedRows.length})
                  </TabsTrigger>
                  <TabsTrigger value="valid">
                    Valid Only ({validRows.length})
                  </TabsTrigger>
                  <TabsTrigger value="invalid">
                    Invalid Only ({invalidRows.length})
                  </TabsTrigger>
                </TabsList>
              </Tabs>

              <div className="flex flex-wrap items-center gap-2">
                {invalidRows.length > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => downloadErrorReport(invalidRows)}
                  >
                    <Download className="h-3.5 w-3.5 text-rose-600" />
                    Download Error Report ({invalidRows.length})
                  </Button>
                )}
                <Button
                  size="sm"
                  disabled={validRows.length === 0}
                  onClick={handleConfirmImport}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Confirm Import ({validRows.length} Valid Rows)
                </Button>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-2.5 px-3">Row</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Campaign</th>
                    <th className="py-2.5 px-3">Influencer</th>
                    <th className="py-2.5 px-3">Category</th>
                    <th className="py-2.5 px-3">Platform</th>
                    <th className="py-2.5 px-3">Format</th>
                    <th className="py-2.5 px-3">Live Content URL</th>
                    <th className="py-2.5 px-3">Validation Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {displayedRows.map((row) => (
                    <tr
                      key={row.rowIndex}
                      className={cn(
                        row.isValid ? "bg-white" : "bg-rose-50/40"
                      )}
                    >
                      <td className="py-2.5 px-3 font-mono text-slate-500">
                        #{row.rowIndex}
                      </td>
                      <td className="py-2.5 px-3">
                        {row.isValid ? (
                          <Badge variant="success" className="text-[10px]">
                            <CheckCircle2 className="h-3 w-3" /> Valid
                          </Badge>
                        ) : (
                          <Badge variant="danger" className="text-[10px]">
                            <XCircle className="h-3 w-3" /> Invalid
                          </Badge>
                        )}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-slate-900">
                        {row.campaignName || <span className="text-rose-500">Missing</span>}
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-medium text-slate-800">
                          {row.influencerName || "—"}
                        </div>
                        <div className="text-[11px] font-mono text-slate-400">
                          {row.influencerHandle || "—"}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-slate-700">
                        {row.influencerCategory || "—"}
                      </td>
                      <td className="py-2.5 px-3 text-slate-700">
                        {row.platform || "—"}
                      </td>
                      <td className="py-2.5 px-3 text-slate-700">
                        {row.contentFormat || "—"}
                      </td>
                      <td className="py-2.5 px-3 max-w-[200px] truncate font-mono text-[11px] text-slate-600">
                        {row.liveContentUrl || "—"}
                      </td>
                      <td className="py-2.5 px-3">
                        {row.isValid ? (
                          <span className="text-emerald-700 font-medium">
                            Ready to import
                          </span>
                        ) : (
                          <div className="flex items-start gap-1 text-rose-700">
                            <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                            <span>{row.errors.join("; ")}</span>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
