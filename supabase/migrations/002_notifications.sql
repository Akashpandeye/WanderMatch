-- Migration: Notifications System
DROP TABLE IF EXISTS notifications CASCADE;

CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  link TEXT,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- RLS
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notifications" 
ON notifications FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications" 
ON notifications FOR UPDATE 
USING (auth.uid() = user_id);

-- Triggers to auto-create notifications when join_request changes
CREATE OR REPLACE FUNCTION notify_join_request()
RETURNS TRIGGER AS $$
DECLARE
  trip_rec RECORD;
  requester_rec RECORD;
BEGIN
  -- Fetch trip details
  SELECT title, organizer_id INTO trip_rec FROM trips WHERE id = NEW.trip_id;
  
  IF TG_OP = 'INSERT' THEN
    -- Notify organizer
    SELECT full_name INTO requester_rec FROM profiles WHERE id = NEW.requester_id;
    INSERT INTO notifications (user_id, type, title, body, link)
    VALUES (trip_rec.organizer_id, 'join_request_received', 'New Join Request', requester_rec.full_name || ' requested to join ' || trip_rec.title, '/my-trips/' || NEW.trip_id || '/requests');
    
  ELSIF TG_OP = 'UPDATE' AND OLD.status = 'pending' AND NEW.status != 'pending' THEN
    -- Notify requester
    IF NEW.status = 'accepted' THEN
       INSERT INTO notifications (user_id, type, title, body, link)
       VALUES (NEW.requester_id, 'join_request_accepted', 'Request Accepted! 🎉', 'You are going to ' || trip_rec.title, '/trip/' || NEW.trip_id);
    ELSIF NEW.status = 'rejected' THEN
       INSERT INTO notifications (user_id, type, title, body, link)
       VALUES (NEW.requester_id, 'join_request_declined', 'Request Declined', 'Your request for ' || trip_rec.title || ' was not accepted.', '/trip/' || NEW.trip_id);
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_join_request_change
AFTER INSERT OR UPDATE ON join_requests
FOR EACH ROW
EXECUTE FUNCTION notify_join_request();
