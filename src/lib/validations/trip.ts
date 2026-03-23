import * as z from "zod";

export const tripSchema = z.object({
  destination: z.string().min(2, "Destination is required"),
  starting_location: z.string().min(2, "Starting location is required"),
  title: z.string().min(5, "Title should be at least 5 characters").max(60, "Title too long"),
  description: z.string().max(500, "Description cannot exceed 500 characters"),
  travel_styles: z.array(z.string()).min(1, "Select at least one travel style"),
  difficulty: z.enum(["Easy", "Moderate", "Challenging", "Extreme"]),
  start_date: z.date({
    required_error: "A start date is required.",
  }),
  end_date: z.date({
    required_error: "An end date is required.",
  }),
  num_days: z.number().min(1, "Trip must be at least 1 day"),
  people_needed: z.number().min(1, "Need at least 1 person").max(20, "Maximum 20 people"),
  budget_per_person: z.number().min(0, "Budget cannot be negative").optional(),
  currency: z.string().default("USD"),
  budget_split_style: z.enum(["Equal split", "Each pays own", "Organizer manages"]),
  gender_preference: z.enum(["Any", "Male only", "Female only", "Non-binary friendly"]),
  age_range_min: z.number().min(18).max(100).default(18),
  age_range_max: z.number().min(18).max(100).default(65),
  contact_preference: z.enum(["Platform DM", "WhatsApp", "Email"]),
});

export type TripFormValues = z.infer<typeof tripSchema>;
