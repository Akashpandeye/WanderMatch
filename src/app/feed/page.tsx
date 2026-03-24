import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { FeedList } from "@/components/feed/FeedList";

export const metadata = {
  title: "Explore | WanderMatch"
};

export const dynamic = 'force-dynamic';

export default async function FeedPage({ searchParams }: { searchParams: { [key: string]: string | string[] | undefined } }) {
  const cookieStore = cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9',
    { cookies: { get(name) { return cookieStore.get(name)?.value; } } }
  );

  const q = searchParams.q as string;
  const style = searchParams.style as string;
  const difficulty = searchParams.difficulty as string;
  const date = searchParams.date as string;

  let query = supabase
    .from('trips')
    .select('*, profiles:organizer_id(*), trip_photos(*)', { count: 'exact' })
    .eq('status', 'open')
    .range(0, 11);

  if (q) query = query.or(`title.ilike.%${q}%,place_name.ilike.%${q}%,starting_location.ilike.%${q}%`);
  if (style) query = query.contains('travel_style', [style]);
  if (difficulty) query = query.eq('difficulty_level', difficulty);
  
  if (date) {
    query = query.gte('start_date', date).order('start_date', { ascending: true });
  } else {
    query = query.order('created_at', { ascending: false });
  }

  const { data: initialTrips, count: totalCount } = await query;

  return (
    <div className="flex flex-col min-h-screen bg-surface pt-28">
      {/* Feed Filter Bar & Masonry Scroll Component */}
      <FeedList initialTrips={initialTrips || []} totalCount={totalCount || 0} />
    </div>
  );
}
