import { notFound, redirect } from "next/navigation";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { MyTripsClient } from "@/components/trips/MyTripsClient";

export const metadata = {
  title: "My Trips | WanderMatch"
};

export default async function MyTripsPage() {
  const cookieStore = cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9',
    { cookies: { get(name) { return cookieStore.get(name)?.value; } } }
  );

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login?next=/my-trips");

  // Fetch posted trips with their pending request count
  const { data: postedTrips } = await supabase
     .from('trips')
     .select('*, trip_photos(*), join_requests(id, status)')
     .eq('organizer_id', user.id)
     .order('created_at', { ascending: false });

  // Add pending counts manually in JS since Supabase RPC might be needed otherwise
  const postedWithStats = postedTrips?.map(trip => ({
     ...trip,
     pending_requests: trip.join_requests?.filter((r:any) => r.status === 'pending').length || 0
  })) || [];

  // Fetch joined & pending trips via join_requests
  const { data: myRequests } = await supabase
     .from('join_requests')
     .select('status, id, trips(*, profiles:organizer_id(*), trip_photos(*))')
     .eq('requester_id', user.id)
     .in('status', ['accepted', 'pending']);
     
  const joinedTrips = myRequests?.filter(r => r.status === 'accepted').map(r => ({ ...r.trips, requestId: r.id })) || [];
  const pendingTrips = myRequests?.filter(r => r.status === 'pending').map(r => ({ ...r.trips, requestId: r.id })) || [];

  return (
    <MyTripsClient 
      posted={postedWithStats}
      joined={joinedTrips}
      pending={pendingTrips}
    />
  );
}
