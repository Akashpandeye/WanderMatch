import * as z from "zod";

export const tripSchema = z.object({
  title: z.string().min(5, "Title should be at least 5 characters").max(80, "Title too long"),
  place_name: z.string().min(2, "Destination is required"),
  place_lat: z.number().optional(),
  place_lng: z.number().optional(),
  starting_location: z.string().min(2, "Starting location is required"),
  photos: z.array(z.any()).min(1, "At least one photo is required").max(6, "Maximum 6 photos allowed"),
  description: z.string().min(10, "Description is too short").max(500, "Description cannot exceed 500 characters"),
  travel_style: z.array(z.string()).min(1, "Select at least one travel style").max(4, "Select up to 4 styles"),
  difficulty_level: z.enum(["easy", "moderate", "challenging", "extreme"]),
  tags: z.array(z.string()).max(5, "Maximum 5 tags allowed").optional(),
  start_date: z.date(),
  end_date: z.date(),
  num_days: z.number().min(1, "Trip must be at least 1 day"),
  spots_total: z.number().min(1, "Need at least 1 spot").max(30, "Maximum 30 spots"),
  budget_per_person: z.number().min(0, "Budget cannot be negative"),
  currency: z.string().default("USD"),
  budget_split_style: z.enum(["Equal Split", "Each Pays Own", "Organizer Manages Funds"]),
  gender_preference: z.enum(["Any Gender", "Men Only", "Women Only", "Non-binary Friendly"]),
  age_min: z.number().min(18).max(100).default(18),
  age_max: z.number().min(18).max(100).default(65),
  languages_required: z.array(z.string()).min(1, "Select at least one language"),
  contact_preference: z.enum(["Platform DM", "WhatsApp", "Email"]),
  contact_details: z.string().optional() // phone or email if not DM
});

export type TripFormValues = z.infer<typeof tripSchema>;
