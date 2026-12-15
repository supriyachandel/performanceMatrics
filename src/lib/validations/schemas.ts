import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const signupSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    agencyName: z.string().min(2, "Agency or brand name is required"),
    email: z.string().email("Please enter a valid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

export const campaignSchema = z
  .object({
    name: z.string().min(3, "Campaign name must be at least 3 characters"),
    brandName: z.string().min(2, "Brand name is required"),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().min(1, "End date is required"),
    status: z.enum(["Draft", "Active", "Completed", "Paused"]),
    budget: z.coerce.number().min(0, "Budget must be positive").optional(),
    objective: z.string().optional(),
    description: z.string().optional(),
  })
  .refine((data) => data.endDate >= data.startDate, {
    message: "End date must be on or after start date",
    path: ["endDate"],
  });

export const profileSchema = z.object({
  name: z.string().min(2, "Full name is required"),
  email: z.string().email("Valid email is required"),
  role: z.string().min(2, "Role is required"),
  agencyName: z.string().min(2, "Organization name is required"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type SignupFormValues = z.infer<typeof signupSchema>;
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;
export type CampaignFormValues = z.infer<typeof campaignSchema>;
export type ProfileFormValues = z.infer<typeof profileSchema>;
