import { notFound } from "next/navigation";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { ProfileClient } from "@/components/profile/ProfileClient";

export async function generateMetadata({ params }: { params: { id: string } }) {
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
    { cookies: { get() { return ""; } } }
  );

  const { data: profile } = await supabase.from('profiles').select('full_name, username').eq('id', params.id).single();
  if (!profile) return { title: "Profile Not Found | WanderMatch" };
  return { title: `${profile.full_name} (@${profile.username}) | WanderMatch` };
}

export default async function ProfilePage({ params }: { params: { id: string } }) {
  const cookieStore = cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9',
    { cookies: { get(name) { return cookieStore.get(name)?.value; } } }
  );

  const { data: { user } } = await supabase.auth.getUser();
  const isOwnProfile = user?.id === params.id;

  // Fetch Profile
  const { data: profile, error } = await supabase.from('profiles').select('*').eq('id', params.id).single();
  if (error || !profile) notFound();

  // Fetch Posted Trips
  const { data: postedTrips } = await supabase
     .from('trips')
     .select('*, profiles:organizer_id(*), trip_photos(*)')
     .eq('organizer_id', profile.id)
     .order('created_at', { ascending: false });

  // Fetch Joined Trips (trips where there's an accepted join request)
  const { data: joinedRequests } = await supabase
     .from('join_requests')
     .select('trip_id, trips(*, profiles:organizer_id(*), trip_photos(*))')
     .eq('requester_id', profile.id)
     .eq('status', 'accepted');
     
  const joinedTrips = joinedRequests?.map((r:any) => r.trips).filter(Boolean) || [];

  // Fetch Saved Trips (Only if own profile)
  let savedTrips: any[] = [];
  if (isOwnProfile) {
     const { data: savedDb } = await supabase
        .from('saved_trips')
        .select('trip_id, trips(*, profiles:organizer_id(*), trip_photos(*))')
        .eq('user_id', profile.id);
     if (savedDb) savedTrips = savedDb.map((s:any) => s.trips).filter(Boolean);
  }

  return (
    <ProfileClient 
      profile={profile} 
      isOwnProfile={isOwnProfile} 
      postedTrips={postedTrips || []} 
      joinedTrips={joinedTrips} 
      savedTrips={savedTrips} 
    />
  );
}
