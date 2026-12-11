import { z } from "zod";

export const ownerProfileSchema = z.object({
  businessName: z.string().min(2, "Business name minimum 2 characters").optional(),
  ownerName: z.string().min(2, "Owner name minimum 2 characters").optional(),
  businessType: z.string().min(2, "Business type minimum 2 characters").optional(),
  gstNumber: z.string().optional(),

  address: z.string().min(2, "Address minimum 2 characters").optional(),
  city: z.string().min(2, "City minimum 2 characters").optional(),
  state: z.string().min(2, "State minimum 2 characters").optional(),
  pincode: z.string().min(4, "Pincode is required").optional(),

  website: z.string().optional(),
  about: z.string().optional(),

  profilePhotoUrl: z.string().optional(),
  coverImageUrl: z.string().optional(),
});

export const workerProfileSchema = z.object({
  location: z.string().min(2),
  skills: z.array(z.string().min(2)).min(1),
  experienceYears: z.number().int().min(0),
  expectedWage: z.number().int().positive(),
  availability: z.string().min(2),
  profilePhotoUrl: z.string().optional(),
  bio: z.string().optional(),
});