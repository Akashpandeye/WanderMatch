import { notFound } from "next/navigation";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { TripDetailClient } from "@/components/trip/TripDetailClient";

export async function generateMetadata({ params }: { params: { id: string } }) {
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9',
    { cookies: { get() { return ''; } } }
  );

  const { data: trip } = await supabase
    .from("trips")
    .select("title, place_name, start_date, trip_photos(url, is_cover)")
    .eq("id", params.id)
    .single();

  if (!trip) return { title: "Trip Not Found | WanderMatch" };

  const coverPhoto = trip.trip_photos?.find((p:any) => p.is_cover)?.url || trip.trip_photos?.[0]?.url;

  return {
    title: `${trip.title} - ${trip.place_name} | WanderMatch`,
    description: `Join this trip to ${trip.place_name} starting ${new Date(trip.start_date).toDateString()} on WanderMatch!`,
    openGraph: {
       images: coverPhoto ? [coverPhoto] : []
    }
  };
}

export default async function TripPage({ params }: { params: { id: string } }) {
  const cookieStore = cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9',
    { cookies: { get(name) { return cookieStore.get(name)?.value; } } }
  );

  // Fire and forget view count increment
  supabase.rpc('increment_trip_view_count', { trip_id: params.id }).then();

  // Fetch Session
  const { data: { user } } = await supabase.auth.getUser();

  // Fetch Trip details
  const { data: trip, error } = await supabase
    .from("trips")
    .select(`
      *,
      profiles:organizer_id (*),
      trip_photos (*)
    `)
    .eq("id", params.id)
    .single();

  if (error || !trip) {
    notFound();
  }

  // Fetch user's join request status if logged in
  let joinStatus = null;
  if (user) {
     const { data: request } = await supabase
        .from('join_requests')
        .select('status')
        .eq('trip_id', trip.id)
        .eq('requester_id', user.id)
        .single();
        
     if (request) {
        joinStatus = request.status;
     }
  }

  return (
    <div className="bg-surface min-h-screen">
       <TripDetailClient trip={trip} currentUser={user} initialStatus={joinStatus} />
    </div>
  );
}
