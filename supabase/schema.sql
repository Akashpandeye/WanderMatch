-- 1. Enable pgcrypto for UUIDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Create Profiles (Users) table matching auth.users
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  bio TEXT,
  home_city TEXT,
  languages TEXT[],
  verified BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create Trips table
CREATE TABLE trips (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organizer_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  destination TEXT NOT NULL,
  starting_location TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  travel_styles TEXT[] DEFAULT '{}',
  difficulty TEXT,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  num_days INTEGER NOT NULL,
  people_needed INTEGER NOT NULL,
  budget_per_person NUMERIC,
  currency TEXT DEFAULT 'USD',
  budget_split_style TEXT,
  gender_preference TEXT DEFAULT 'Any',
  age_range_min INTEGER DEFAULT 18,
  age_range_max INTEGER DEFAULT 65,
  contact_preference TEXT DEFAULT 'Platform DM',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Create Trip Photos table
CREATE TABLE trip_photos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trip_id UUID REFERENCES trips(id) ON DELETE CASCADE NOT NULL,
  url TEXT NOT NULL,
  is_hero BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Create Tags table
CREATE TABLE tags (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT UNIQUE NOT NULL
);

-- 6. Create Trip_Tags join table
CREATE TABLE trip_tags (
  trip_id UUID REFERENCES trips(id) ON DELETE CASCADE,
  tag_id UUID REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (trip_id, tag_id)
);

-- 7. Create Join Requests table
CREATE TABLE join_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trip_id UUID REFERENCES trips(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'cancelled')),
  message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(trip_id, user_id)
);

-- Enable Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE join_requests ENABLE ROW LEVEL SECURITY;

-- Setup RLS Policies
-- Profiles: Users can view all, but only update their own
CREATE POLICY "Public profiles are viewable by everyone." ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile." ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile." ON profiles FOR UPDATE USING (auth.uid() = id);

-- Trips: Anyone can view, creators can insert/update/delete
CREATE POLICY "Trips are viewable by everyone." ON trips FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create trips." ON trips FOR INSERT TO authenticated WITH CHECK (auth.uid() = organizer_id);
CREATE POLICY "Organizers can update own trips." ON trips FOR UPDATE USING (auth.uid() = organizer_id);
CREATE POLICY "Organizers can delete own trips." ON trips FOR DELETE USING (auth.uid() = organizer_id);

-- Trip Photos: Anyone can view, creators of trip can manage
CREATE POLICY "Photos viewable by everyone" ON trip_photos FOR SELECT USING (true);
CREATE POLICY "Organizers can insert photos" ON trip_photos FOR INSERT TO authenticated WITH CHECK (
  EXISTS (SELECT 1 FROM trips WHERE id = trip_id AND organizer_id = auth.uid())
);
CREATE POLICY "Organizers can delete photos" ON trip_photos FOR DELETE USING (
  EXISTS (SELECT 1 FROM trips WHERE id = trip_id AND organizer_id = auth.uid())
);

-- Tags: Viewable by all, insertable by authenticated users
CREATE POLICY "Tags viewable by everyone" ON tags FOR SELECT USING (true);
CREATE POLICY "Authenticated users can insert tags" ON tags FOR INSERT TO authenticated WITH CHECK (true);

-- Trip Tags
CREATE POLICY "Trip tags viewable by everyone" ON trip_tags FOR SELECT USING (true);
CREATE POLICY "Organizers can insert trip tags" ON trip_tags FOR INSERT TO authenticated WITH CHECK (
  EXISTS (SELECT 1 FROM trips WHERE id = trip_id AND organizer_id = auth.uid())
);

-- Join Requests: User can view their own, organizer can view requests for their trips
CREATE POLICY "Users can view their own requests and organizers can view requests for their trips" ON join_requests 
FOR SELECT USING (
  auth.uid() = user_id OR EXISTS (SELECT 1 FROM trips WHERE id = trip_id AND organizer_id = auth.uid())
);

CREATE POLICY "Authenticated users can create join requests" ON join_requests 
FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own join requests (cancel) or organizers can update (accept/reject)" ON join_requests 
FOR UPDATE USING (
  auth.uid() = user_id OR EXISTS (SELECT 1 FROM trips WHERE id = trip_id AND organizer_id = auth.uid())
);
