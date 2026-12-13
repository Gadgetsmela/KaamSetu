import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2),
  phone: z.string().min(8),
  email: z.string().email().optional().or(z.literal("")),
  password: z.string().min(8),
  // ADMIN yahan kabhi nahi: signup form se koi bhi admin na ban sake.
  // Admin banana ho to database me seedha role badlein.
  role: z.enum(["OWNER", "WORKER"])
});

export const loginSchema = z.object({
  phone: z.string().min(8),
  password: z.string().min(8)
});
