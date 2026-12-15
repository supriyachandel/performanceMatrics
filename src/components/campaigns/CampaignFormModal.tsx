"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Campaign } from "@/types";
import { campaignSchema, CampaignFormValues } from "@/lib/validations/schemas";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

export function CampaignFormModal({
  open,
  onOpenChange,
  initialCampaign,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialCampaign?: Campaign | null;
  onSave: (values: CampaignFormValues) => void;
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CampaignFormValues>({
    resolver: zodResolver(campaignSchema),
    defaultValues: {
      name: "",
      brandName: "",
      startDate: new Date().toISOString().split("T")[0],
      endDate: new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
      status: "Draft",
      budget: 25000,
      objective: "",
      description: "",
    },
  });

  useEffect(() => {
    if (open) {
      if (initialCampaign) {
        reset({
          name: initialCampaign.name,
          brandName: initialCampaign.brandName,
          startDate: initialCampaign.startDate,
          endDate: initialCampaign.endDate,
          status: initialCampaign.status,
          budget: initialCampaign.budget ?? 0,
          objective: initialCampaign.objective ?? "",
          description: initialCampaign.description ?? "",
        });
      } else {
        reset({
          name: "",
          brandName: "",
          startDate: new Date().toISOString().split("T")[0],
          endDate: new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
          status: "Draft",
          budget: 25000,
          objective: "",
          description: "",
        });
      }
    }
  }, [open, initialCampaign, reset]);

  const submitHandler = (values: CampaignFormValues) => {
    onSave(values);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {initialCampaign ? "Edit Campaign" : "Create New Campaign"}
          </DialogTitle>
          <DialogDescription>
            {initialCampaign
              ? "Update campaign timeline, status, and objectives."
              : "Launch a new influencer campaign workspace to track creator content."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(submitHandler)} className="space-y-4 mt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                Campaign Name *
              </label>
              <Input placeholder="Summer Hydration Drop" {...register("name")} />
              {errors.name && (
                <p className="text-xs text-rose-600">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                Brand Name *
              </label>
              <Input placeholder="Peak Beverages" {...register("brandName")} />
              {errors.brandName && (
                <p className="text-xs text-rose-600">{errors.brandName.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                Start Date *
              </label>
              <Input type="date" {...register("startDate")} />
              {errors.startDate && (
                <p className="text-xs text-rose-600">{errors.startDate.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                End Date *
              </label>
              <Input type="date" {...register("endDate")} />
              {errors.endDate && (
                <p className="text-xs text-rose-600">{errors.endDate.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                Status *
              </label>
              <Select {...register("status")}>
                <option value="Draft">Draft</option>
                <option value="Active">Active</option>
                <option value="Paused">Paused</option>
                <option value="Completed">Completed</option>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                Allocated Budget (USD)
              </label>
              <Input type="number" placeholder="50000" {...register("budget")} />
              {errors.budget && (
                <p className="text-xs text-rose-600">{errors.budget.message}</p>
              )}
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                Primary Objective
              </label>
              <Input
                placeholder="Drive awareness & promo code redemptions"
                {...register("objective")}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700">
              Campaign Brief / Notes
            </label>
            <textarea
              rows={3}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-soft focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              placeholder="Creator deliverables, target formats, key messaging..."
              {...register("description")}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {initialCampaign ? "Save Changes" : "Create Campaign"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
