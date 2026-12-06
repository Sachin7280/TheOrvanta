import { z } from "zod";

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const serviceSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().min(2, "Title is required").max(120),
  slug: z.string().min(2, "Slug is required").max(120),
  short_desc: z.string().max(300).default(""),
  long_desc: z.string().max(10000).default(""),
  icon: z.string().min(1).max(40).default("sparkles"),
  cover_url: z.string().url().optional().or(z.literal("")),
  starting_price: z.coerce.number().nonnegative().nullable().optional(),
  seo_title: z.string().max(160).optional().or(z.literal("")),
  seo_desc: z.string().max(320).optional().or(z.literal("")),
  sort_order: z.coerce.number().int().min(0).default(0),
  is_active: z.boolean().default(true),
});

export const sampleSchema = z.object({
  id: z.string().uuid().optional(),
  service_id: z.string().uuid().nullable().optional(),
  title: z.string().min(2, "Title is required").max(140),
  slug: z.string().min(2, "Slug is required").max(140),
  cover_url: z.string().url().optional().or(z.literal("")),
  description: z.string().max(10000).default(""),
  video_url: z.string().url().optional().or(z.literal("")),
  live_url: z.string().url().optional().or(z.literal("")),
  tags: z.string().default(""),
  client_name: z.string().max(120).optional().or(z.literal("")),
  is_featured: z.boolean().default(false),
  status: z.enum(["draft", "published"]).default("draft"),
  sort_order: z.coerce.number().int().min(0).default(0),
});

export const teamMemberSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(2, "Name is required").max(120),
  slug: z.string().min(2, "Slug is required").max(120),
  role_title: z.string().min(2, "Role title is required").max(120),
  photo_url: z.string().url().optional().or(z.literal("")),
  short_bio: z.string().max(300).default(""),
  bio: z.string().max(5000).default(""),
  skills: z.string().default(""),
  email: z.string().email().optional().or(z.literal("")),
  show_email: z.boolean().default(false),
  is_featured: z.boolean().default(false),
  sort_order: z.coerce.number().int().min(0).default(0),
  is_active: z.boolean().default(true),
});

export const productSchema = z.object({
  id: z.string().uuid().optional(),
  type: z.enum(["course", "ebook", "video", "source_code"]).default("course"),
  title: z.string().min(2, "Title is required").max(140),
  slug: z.string().min(2, "Slug is required").max(140),
  cover_url: z.string().url().optional().or(z.literal("")),
  short_desc: z.string().max(300).default(""),
  long_desc: z.string().max(10000).default(""),
  includes: z.string().default(""),
  price: z.coerce.number().nonnegative().default(0),
  sale_price: z.coerce.number().nonnegative().nullable().optional(),
  is_free: z.boolean().default(false),
  external_url: z.string().url("Valid external URL is required"),
  button_label: z.string().min(1).max(40).default("Get access"),
  preview_url: z.string().url().optional().or(z.literal("")),
  tags: z.string().default(""),
  is_featured: z.boolean().default(false),
  status: z.enum(["draft", "published"]).default("draft"),
});
