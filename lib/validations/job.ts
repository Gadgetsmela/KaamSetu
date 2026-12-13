import { z } from "zod";

export const createJobSchema = z.object({
  title: z.string().trim().min(3, "Job title must be at least 3 characters"),
  category: z.string().trim().min(2, "Choose a category"),
  description: z.string().trim().min(10, "Description must be at least 10 characters"),
  budgetMin: z.number().int().nonnegative("Budget must be a valid number"),
  budgetMax: z.number().int().nonnegative("Budget must be a valid number"),
  location: z.string().trim().min(2, "Enter a location"),
  requiredDateTime: z
    .string({ required_error: "Choose the work date and time" })
    .refine((v) => !Number.isNaN(Date.parse(v)), "Choose a valid work date and time"),
  workersRequired: z.number().int().positive("At least 1 worker is required"),
  skillRequirement: z.array(z.string().trim().min(1)).default([]),
  contactPreference: z.string().min(2),
  urgency: z.enum(["LOW", "MEDIUM", "HIGH"], {
    errorMap: () => ({ message: "Urgency must be LOW, MEDIUM or HIGH" }),
  }),
  imageUrls: z.array(z.string().url()).max(10, "Up to 10 photos").default([])
}).refine((v) => v.budgetMax === 0 || v.budgetMax >= v.budgetMin, {
  message: "Maximum budget cannot be less than minimum budget",
  path: ["budgetMax"]
});

export const applyJobSchema = z.object({
  coverMessage: z.string().min(5).optional(),
  proposedWage: z.number().int().positive().optional()
});
