-- Create extension for UUIDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 0. Cleanup existing tables (if re-running the script)
DROP TABLE IF EXISTS saved_trips CASCADE;
DROP TABLE IF EXISTS join_requests CASCADE;
DROP TABLE IF EXISTS trip_tags CASCADE;
DROP TABLE IF EXISTS tags CASCADE;
DROP TABLE IF EXISTS trip_photos CASCADE;
DROP TABLE IF EXISTS trips CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;

-- 1. Tables

-- profiles
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
    username TEXT UNIQUE,
    full_name TEXT,
    avatar_url TEXT,
    bio TEXT CHECK (char_length(bio) <= 300),
    home_city TEXT,
    languages TEXT[],
    is_verified BOOLEAN DEFAULT false,
    trips_posted_count INT DEFAULT 0,
    trips_joined_count INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- trips
CREATE TABLE trips (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organizer_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    title TEXT,
    place_name TEXT,
    place_lat FLOAT8,
    place_lng FLOAT8,
    starting_location TEXT,
    description TEXT CHECK (char_length(description) <= 500),
    travel_style TEXT[],
    difficulty_level TEXT CHECK (difficulty_level IN ('easy', 'moderate', 'challenging', 'extreme')),
    start_date DATE,
    end_date DATE,
    num_days INT,
    spots_total INT,
    spots_filled INT DEFAULT 0,
    budget_per_person NUMERIC,
    currency TEXT DEFAULT 'USD',
    budget_split_style TEXT,
    gender_preference TEXT,
    age_min INT DEFAULT 18,
    age_max INT DEFAULT 65,
    languages_required TEXT[],
    contact_preference TEXT,
    status TEXT DEFAULT 'open' CHECK (status IN ('open', 'closed', 'completed')),
    is_featured BOOLEAN DEFAULT false,
    view_count INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- trip_photos
CREATE TABLE trip_photos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id UUID REFERENCES trips(id) ON DELETE CASCADE NOT NULL,
    url TEXT NOT NULL,
    is_cover BOOLEAN DEFAULT false,
    order_index INT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- tags
CREATE TABLE tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT UNIQUE NOT NULL,
    usage_count INT DEFAULT 0
);

-- trip_tags
CREATE TABLE trip_tags (
    trip_id UUID REFERENCES trips(id) ON DELETE CASCADE NOT NULL,
    tag_id UUID REFERENCES tags(id) ON DELETE CASCADE NOT NULL,
    PRIMARY KEY (trip_id, tag_id)
);

-- join_requests
CREATE TABLE join_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id UUID REFERENCES trips(id) ON DELETE CASCADE NOT NULL,
    requester_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'cancelled')),
    message TEXT CHECK (char_length(message) <= 300),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(trip_id, requester_id)
);

-- saved_trips
CREATE TABLE saved_trips (
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    trip_id UUID REFERENCES trips(id) ON DELETE CASCADE NOT NULL,
    saved_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (user_id, trip_id)
);


-- 2. Indexes
CREATE INDEX idx_trips_organizer_id ON trips(organizer_id);
CREATE INDEX idx_trips_start_date ON trips(start_date);
CREATE INDEX idx_trips_status ON trips(status);
CREATE INDEX idx_trips_place_name ON trips(place_name);
CREATE INDEX idx_join_requests_trip_id ON join_requests(trip_id);
CREATE INDEX idx_join_requests_requester_id ON join_requests(requester_id);


-- 3. RLS Policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE join_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_trips ENABLE ROW LEVEL SECURITY;

-- profiles
CREATE POLICY "Public profiles are viewable by everyone." ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile." ON profiles FOR UPDATE USING (auth.uid() = id);

-- trips
CREATE POLICY "Trips are viewable by everyone." ON trips FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create trips." ON trips FOR INSERT WITH CHECK (auth.uid() = organizer_id);
CREATE POLICY "Organizers can update own trips." ON trips FOR UPDATE USING (auth.uid() = organizer_id);
CREATE POLICY "Organizers can delete own trips." ON trips FOR DELETE USING (auth.uid() = organizer_id);

-- trip_photos
CREATE POLICY "Trip photos are viewable by everyone." ON trip_photos FOR SELECT USING (true);
CREATE POLICY "Organizers can insert trip photos." ON trip_photos FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM trips WHERE id = trip_id AND organizer_id = auth.uid())
);
CREATE POLICY "Organizers can update trip photos." ON trip_photos FOR UPDATE USING (
    EXISTS (SELECT 1 FROM trips WHERE id = trip_id AND organizer_id = auth.uid())
);
CREATE POLICY "Organizers can delete trip photos." ON trip_photos FOR DELETE USING (
    EXISTS (SELECT 1 FROM trips WHERE id = trip_id AND organizer_id = auth.uid())
);

-- tags
CREATE POLICY "Tags are viewable by everyone." ON tags FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create tags." ON tags FOR INSERT TO authenticated WITH CHECK (true);

-- trip_tags
CREATE POLICY "Trip tags are viewable by everyone." ON trip_tags FOR SELECT USING (true);
CREATE POLICY "Organizers can insert trip tags." ON trip_tags FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM trips WHERE id = trip_id AND organizer_id = auth.uid())
);
CREATE POLICY "Organizers can delete trip tags." ON trip_tags FOR DELETE USING (
    EXISTS (SELECT 1 FROM trips WHERE id = trip_id AND organizer_id = auth.uid())
);

-- join_requests
CREATE POLICY "Users can view their own requests and organizers can view requests for their trips." ON join_requests FOR SELECT USING (
    auth.uid() = requester_id OR EXISTS (SELECT 1 FROM trips WHERE id = trip_id AND organizer_id = auth.uid())
);
CREATE POLICY "Authenticated users can insert requests." ON join_requests FOR INSERT WITH CHECK (auth.uid() = requester_id);
CREATE POLICY "Users can update own request, organizers can update requests to their trips." ON join_requests FOR UPDATE USING (
    auth.uid() = requester_id OR EXISTS (SELECT 1 FROM trips WHERE id = trip_id AND organizer_id = auth.uid())
);

-- saved_trips
CREATE POLICY "Users can view own saved trips." ON saved_trips FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own saved trips." ON saved_trips FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own saved trips." ON saved_trips FOR DELETE USING (auth.uid() = user_id);


-- 4. Triggers & Functions

-- Auto-create profile on auth.users insert
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, avatar_url)
    VALUES (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE PROCEDURE handle_new_user();

-- Auto-calculate num_days from start_date and end_date
CREATE OR REPLACE FUNCTION calculate_num_days()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.start_date IS NOT NULL AND NEW.end_date IS NOT NULL THEN
        NEW.num_days := (NEW.end_date - NEW.start_date) + 1;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER calculate_trip_days
    BEFORE INSERT OR UPDATE OF start_date, end_date ON trips
    FOR EACH ROW EXECUTE PROCEDURE calculate_num_days();

-- Increment/decrement spots_filled when join_request is accepted/rejected
CREATE OR REPLACE FUNCTION update_spots_filled()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'UPDATE' THEN
        -- If status changed to 'accepted'
        IF NEW.status = 'accepted' AND OLD.status != 'accepted' THEN
            UPDATE trips SET spots_filled = spots_filled + 1 WHERE id = NEW.trip_id;
        -- If status changed from 'accepted' to something else (e.g., rejected, cancelled)
        ELSIF NEW.status != 'accepted' AND OLD.status = 'accepted' THEN
            UPDATE trips SET spots_filled = spots_filled - 1 WHERE id = NEW.trip_id;
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER on_join_request_status_change
    AFTER UPDATE ON join_requests
    FOR EACH ROW EXECUTE PROCEDURE update_spots_filled();

-- Maintain trips_posted_count
CREATE OR REPLACE FUNCTION update_trips_posted_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE profiles SET trips_posted_count = trips_posted_count + 1 WHERE id = NEW.organizer_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE profiles SET trips_posted_count = trips_posted_count - 1 WHERE id = OLD.organizer_id;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER on_trip_created_deleted
    AFTER INSERT OR DELETE ON trips
    FOR EACH ROW EXECUTE PROCEDURE update_trips_posted_count();

-- Maintain trips_joined_count
CREATE OR REPLACE FUNCTION update_trips_joined_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'UPDATE' THEN
        IF NEW.status = 'accepted' AND OLD.status != 'accepted' THEN
            UPDATE profiles SET trips_joined_count = trips_joined_count + 1 WHERE id = NEW.requester_id;
        ELSIF NEW.status != 'accepted' AND OLD.status = 'accepted' THEN
            UPDATE profiles SET trips_joined_count = trips_joined_count - 1 WHERE id = NEW.requester_id;
        END IF;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER on_join_request_accepted
    AFTER UPDATE ON join_requests
    FOR EACH ROW EXECUTE PROCEDURE update_trips_joined_count();

-- Increment/decrement usage_count on tag when trip_tags changes
CREATE OR REPLACE FUNCTION update_tag_usage_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE tags SET usage_count = usage_count + 1 WHERE id = NEW.tag_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE tags SET usage_count = usage_count - 1 WHERE id = OLD.tag_id;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER on_trip_tags_change
    AFTER INSERT OR DELETE ON trip_tags
    FOR EACH ROW EXECUTE PROCEDURE update_tag_usage_count();

-- Increment view_count on trip read (RPC)
CREATE OR REPLACE FUNCTION increment_trip_view_count(trip_id_arg UUID)
RETURNS void AS $$
BEGIN
    UPDATE trips SET view_count = view_count + 1 WHERE id = trip_id_arg;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 5. Supabase Storage buckets config
INSERT INTO storage.buckets (id, name, public) 
VALUES ('trip-photos', 'trip-photos', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public) 
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

-- Storage RLS

-- Drop policies if they exist to allow re-running the migration easily
DROP POLICY IF EXISTS "Public Access for trip-photos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload trip-photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own trip-photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own trip-photos" ON storage.objects;
DROP POLICY IF EXISTS "Public Access for avatars" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload avatars" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own avatars" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own avatars" ON storage.objects;

CREATE POLICY "Public Access for trip-photos" ON storage.objects FOR SELECT USING (bucket_id = 'trip-photos');
CREATE POLICY "Authenticated users can upload trip-photos" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'trip-photos');
CREATE POLICY "Users can update their own trip-photos" ON storage.objects FOR UPDATE USING (auth.uid() = owner) WITH CHECK (bucket_id = 'trip-photos');
CREATE POLICY "Users can delete their own trip-photos" ON storage.objects FOR DELETE USING (auth.uid() = owner);

CREATE POLICY "Public Access for avatars" ON storage.objects FOR SELECT USING (bucket_id = 'avatars');
CREATE POLICY "Authenticated users can upload avatars" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'avatars');
CREATE POLICY "Users can update their own avatars" ON storage.objects FOR UPDATE USING (auth.uid() = owner) WITH CHECK (bucket_id = 'avatars');
CREATE POLICY "Users can delete their own avatars" ON storage.objects FOR DELETE USING (auth.uid() = owner);
