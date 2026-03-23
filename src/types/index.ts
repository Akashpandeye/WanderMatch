export type TravelStyle =
  | 'Backpacking'
  | 'Road Trip'
  | 'Luxury'
  | 'Adventure'
  | 'Cultural'
  | 'Beach'
  | 'Hiking'
  | 'Festival';

export type DifficultyLevel = 'Easy' | 'Moderate' | 'Challenging' | 'Extreme';
export type GenderPreference = 'Any' | 'Male only' | 'Female only' | 'Non-binary friendly';
export type BudgetSplitStyle = 'Equal split' | 'Each pays own' | 'Organizer manages';

export interface User {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string;
  bio?: string;
  home_city?: string;
  languages?: string[];
  verified: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Trip {
  id: string;
  organizer_id: string;
  destination: string;
  starting_location: string;
  title: string;
  description: string;
  travel_styles: TravelStyle[];
  difficulty: DifficultyLevel;
  start_date: string;
  end_date: string;
  num_days: number;
  people_needed: number;
  budget_per_person: number;
  currency: string;
  budget_split_style: BudgetSplitStyle;
  gender_preference: GenderPreference;
  age_range_min: number;
  age_range_max: number;
  contact_preference: string;
  created_at: string;
  updated_at: string;
}

export interface TripPhoto {
  id: string;
  trip_id: string;
  url: string;
  is_hero: boolean;
  created_at: string;
}

export interface Tag {
  id: string;
  name: string;
}

export interface JoinRequest {
  id: string;
  trip_id: string;
  user_id: string;
  status: 'pending' | 'accepted' | 'rejected' | 'cancelled';
  message?: string;
  created_at: string;
  updated_at: string;
}
