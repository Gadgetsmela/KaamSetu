import { z } from "zod";

export const createJobSchema = z.object({
  title: z.string().trim().min(3, "Job title kam se kam 3 akshar ka ho"),
  category: z.string().trim().min(2, "Category chunein"),
  description: z.string().trim().min(10, "Description kam se kam 10 akshar ka ho"),
  budgetMin: z.number().int().nonnegative("Budget sahi number mein likhein"),
  budgetMax: z.number().int().nonnegative("Budget sahi number mein likhein"),
  location: z.string().trim().min(2, "Location likhein"),
  requiredDateTime: z
    .string({ required_error: "Kaam ki date/time chunein" })
    .refine((v) => !Number.isNaN(Date.parse(v)), "Kaam ki date/time sahi chunein"),
  workersRequired: z.number().int().positive("Kam se kam 1 worker chahiye"),
  skillRequirement: z.array(z.string().trim().min(1)).default([]),
  contactPreference: z.string().min(2),
  urgency: z.enum(["LOW", "MEDIUM", "HIGH"], {
    errorMap: () => ({ message: "Urgency LOW, MEDIUM ya HIGH honi chahiye" }),
  }),
  imageUrls: z.array(z.string().url()).max(10, "Zyada se zyada 10 photos").default([])
}).refine((v) => v.budgetMax === 0 || v.budgetMax >= v.budgetMin, {
  message: "Budget Max, Budget Min se kam nahi ho sakta",
  path: ["budgetMax"]
});

export const applyJobSchema = z.object({
  coverMessage: z.string().min(5).optional(),
  proposedWage: z.number().int().positive().optional()
});
