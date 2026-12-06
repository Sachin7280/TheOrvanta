import { z } from "zod";

export const inquirySchema = z.object({
  name: z.string().min(2, "Please enter your name").max(100),
  email: z.string().email("Please enter a valid email"),
  phone: z.string().max(25).optional().or(z.literal("")),
  service_id: z.string().uuid().nullable().optional(),
  budget: z.string().max(60).optional().or(z.literal("")),
  message: z.string().min(10, "Please share at least 10 characters about your project").max(3000),
  website: z.string().max(200).optional().or(z.literal("")), // Honeypot
});

export type InquiryInput = z.infer<typeof inquirySchema>;
