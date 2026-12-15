import { z } from "zod";
import { CATEGORIES } from "@/lib/categories";

const httpsUrl = z
  .string()
  .trim()
  .max(500, "Links must be under 500 characters")
  .url("Please enter a valid link")
  .refine((value) => value.toLowerCase().startsWith("https://"), "Links must start with https://");

export const appInputSchema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(60, "Name is too long"),
  tagline: z.string().trim().min(5, "Tagline is too short").max(100, "Tagline is too long"),
  description: z.string().trim().min(20, "Description should be at least 20 characters").max(2000),
  category: z.enum(CATEGORIES),
  logoUrl: httpsUrl,
  launchUrl: httpsUrl,
  screenshots: z.array(httpsUrl).max(5, "You can add up to 5 screenshots"),
});

export const ratingSchema = z.object({
  stars: z.number().int().min(1).max(5),
  review: z.string().trim().max(1000, "Review is too long").default(""),
});

export const commentSchema = z.object({
  body: z.string().trim().min(1, "Write something first").max(500, "Comment is too long"),
  parentId: z.number().int().positive().nullish(),
});

export const reportSchema = z.object({
  type: z.enum(["app", "comment", "review"]),
  id: z.number().int().positive(),
  reason: z.string().trim().min(3, "Please add a short reason").max(200),
});
