"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { TripCard } from "@/components/cards/TripCard";
import { createClient } from "@/lib/supabase/client";

function FeedContent({ initialTrips, totalCount }: any) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const supabase = createClient();

  const [trips, setTrips] = useState<any[]>(initialTrips || []);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(initialTrips?.length === 12);
  const [page, setPage] = useState(1);
  const [showStyleDrop, setShowStyleDrop] = useState(false);
  const [showDifficultyDrop, setShowDifficultyDrop] = useState(false);
  const dateInputRef = useRef<HTMLInputElement>(null);
  const [activeFilters, setActiveFilters] = useState({
     q: searchParams.get('q') || "",
     style: searchParams.get('style') || "Any Style",
     difficulty: searchParams.get('difficulty') || "Any Level",
     date: searchParams.get('date') || "",
     sort: searchParams.get('sort') || "Latest",
  });

  useEffect(() => {
    setTrips(initialTrips);
    setHasMore(initialTrips?.length >= 12);
    setPage(1);
  }, [initialTrips, searchParams]);

  const loadMore = async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);

    const from = page * 12;
    const to = from + 11;
    let query = supabase.from('trips').select('*, profiles:organizer_id(*), trip_photos(*)').eq('status', 'open').order('created_at', { ascending: false }).range(from, to);

    // Filters...
    const style = searchParams.get('style');
    if (style) query = query.contains('travel_style', [style]);
    const difficulty = searchParams.get('difficulty');
    if (difficulty) query = query.eq('difficulty_level', difficulty);

    const { data } = await query;
    if (data && data.length > 0) {
      setTrips(prev => [...prev, ...data]);
      setPage(p => p + 1);
      setHasMore(data.length === 12);
    } else setHasMore(false);
    
    setLoadingMore(false);
  };

  const applyFilters = () => {
    const params = new URLSearchParams(searchParams.toString());
    
    if (activeFilters.q.trim() !== "") params.set('q', activeFilters.q.trim());
    else params.delete('q');

    if (activeFilters.style !== "Any Style") params.set('style', activeFilters.style);
    else params.delete('style');
    
    if (activeFilters.difficulty !== "Any Level") params.set('difficulty', activeFilters.difficulty);
    else params.delete('difficulty');

    if (activeFilters.date) params.set('date', activeFilters.date);
    else params.delete('date');
    
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <>
      <div className="sticky top-24 z-40 px-6 mx-auto w-full max-w-[1400px]">
         <div className="bg-surface-container-lowest border border-outline-variant/15 rounded-2xl shadow-sm p-4 flex flex-col md:flex-row gap-4 items-center overflow-visible">
            
            <div className="flex-1 flex w-full space-x-3 overflow-visible">
               {/* Location Search Input */}
               <div className="flex items-center gap-3 bg-surface-container rounded-xl px-4 py-3 shrink-0 min-w-[180px] flex-1">
                  <span className="material-symbols-outlined text-primary text-[24px]">search</span>
                  <input 
                     type="text" 
                     placeholder="Search places, countries..."
                     value={activeFilters.q}
                     onChange={(e) => setActiveFilters({ ...activeFilters, q: e.target.value })}
                     onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                     className="bg-transparent border-none outline-none p-0 m-0 text-sm font-headline font-semibold text-on-surface leading-none w-full placeholder:text-outline/40"
                  />
               </div>

               {/* Date Filter — entire box is clickable */}
               <div 
                  className="flex items-center gap-3 bg-surface-container rounded-xl px-4 py-3 shrink-0 cursor-pointer hover:bg-surface-container-high transition-colors"
                  onClick={() => dateInputRef.current?.showPicker?.()}
               >
                  <span className="material-symbols-outlined text-primary text-[24px]">calendar_month</span>
                  <input 
                     ref={dateInputRef}
                     type="date" 
                     value={activeFilters.date || ""}
                     onChange={(e) => setActiveFilters({ ...activeFilters, date: e.target.value })}
                     className="bg-transparent border-none outline-none p-0 m-0 text-sm font-headline font-semibold text-on-surface leading-none cursor-pointer [color-scheme:light] w-[130px]"
                  />
               </div>

               {/* Difficulty Filter */}
               <div className="relative shrink-0 min-w-[180px]">
                  <div 
                     className="flex items-center gap-3 bg-surface-container rounded-xl px-4 py-3 cursor-pointer hover:bg-surface-container-high transition-colors"
                     onClick={() => { setShowDifficultyDrop(!showDifficultyDrop); setShowStyleDrop(false); }}
                  >
                     <span className="material-symbols-outlined text-primary text-[24px]">terrain</span>
                     <div className="flex flex-col flex-1">
                        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant leading-none mb-1.5">Difficulty</span>
                        <span className="text-sm font-headline font-semibold text-on-surface leading-none truncate max-w-[120px]">
                           {activeFilters.difficulty}
                        </span>
                     </div>
                     <span className={`material-symbols-outlined text-outline-variant text-[20px] pointer-events-none transition-transform ${showDifficultyDrop ? 'rotate-180' : ''}`}>expand_more</span>
                  </div>
                  
                  {showDifficultyDrop && (
                     <div className="absolute top-[calc(100%+8px)] left-0 w-full min-w-[200px] bg-white border border-outline-variant/20 rounded-xl shadow-2xl py-2 z-[100]">
                        {["Any Level", "🟢 Easy (Chill)", "🟡 Medium (Active)", "🔴 Hard (Strenuous)", "💀 Extreme (Expert)"].map((diffOpt) => (
                           <div 
                              key={diffOpt} 
                              className={`px-4 py-3 text-sm font-headline font-semibold cursor-pointer transition-colors ${activeFilters.difficulty === diffOpt ? 'bg-primary-container/40 text-on-primary-container' : 'text-on-surface hover:bg-surface-container-low'}`}
                              onClick={(e) => {
                                 e.stopPropagation();
                                 setActiveFilters({...activeFilters, difficulty: diffOpt});
                                 setShowDifficultyDrop(false);
                              }}
                           >
                              {diffOpt}
                           </div>
                        ))}
                     </div>
                  )}
               </div>
               
               {/* Style Filter */}
               <div className="relative shrink-0 min-w-[180px]">
                  <div 
                     className="flex items-center gap-3 bg-surface-container rounded-xl px-4 py-3 cursor-pointer hover:bg-surface-container-high transition-colors"
                     onClick={() => { setShowStyleDrop(!showStyleDrop); setShowDifficultyDrop(false); }}
                  >
                     <span className="material-symbols-outlined text-primary text-[24px]">auto_awesome</span>
                     <div className="flex flex-col flex-1">
                        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant leading-none mb-1.5">Style</span>
                        <span className="text-sm font-headline font-semibold text-on-surface leading-none truncate max-w-[120px]">
                           {activeFilters.style}
                        </span>
                     </div>
                     <span className={`material-symbols-outlined text-outline-variant text-[20px] pointer-events-none transition-transform ${showStyleDrop ? 'rotate-180' : ''}`}>expand_more</span>
                  </div>
                  
                  {showStyleDrop && (
                     <div className="absolute top-[calc(100%+8px)] left-0 w-full min-w-[200px] bg-white border border-outline-variant/20 rounded-xl shadow-2xl py-2 z-[100]">
                        {["Any Style", "🏕️ Backpacking", "💎 Luxury", "🧗 Adventure", "🚗 Road Trip", "🧘 Retreat", "🌊 Deep Sea", "❄️ Winter Sports"].map((styleOpt) => (
                           <div 
                              key={styleOpt} 
                              className={`px-4 py-3 text-sm font-headline font-semibold cursor-pointer transition-colors ${activeFilters.style === styleOpt ? 'bg-primary-container/40 text-on-primary-container' : 'text-on-surface hover:bg-surface-container-low'}`}
                              onClick={(e) => {
                                 e.stopPropagation();
                                 setActiveFilters({...activeFilters, style: styleOpt});
                                 setShowStyleDrop(false);
                              }}
                           >
                              {styleOpt}
                           </div>
                        ))}
                     </div>
                  )}
               </div>
            </div>

            {/* Apply Filters Button – compact icon pill */}
            <button onClick={applyFilters} className="bg-primary hover:bg-primary-dim text-on-primary rounded-xl px-5 py-3.5 flex items-center shrink-0 font-headline font-bold shadow-md shadow-primary/20 transition-all hover:scale-[1.02]">
               <span className="material-symbols-outlined text-[20px] mr-1.5">tune</span> Apply
            </button>
         </div>
      </div>

      {/* Floating Post Idea Button – separate from filters */}
      <div className="fixed bottom-8 right-8 z-50 md:bottom-10 md:right-10">
         <button onClick={() => router.push('/create')} className="bg-primary hover:bg-primary-dim text-on-primary rounded-full px-6 py-4 flex items-center font-headline font-extrabold shadow-2xl shadow-primary/30 transition-all hover:scale-105 gap-2">
            <span className="material-symbols-outlined text-[22px]">add</span>
            <span className="hidden sm:inline">Post Idea</span>
         </button>
      </div>

      <div className="w-full max-w-[1400px] mx-auto px-6 py-12">
        {trips.length > 0 ? (
          <div className="columns-1 md:columns-2 xl:columns-3 gap-[2rem]">
             {trips.map(trip => (
               <TripCard key={trip.id} trip={trip} />
             ))}
          </div>
        ) : (
          <div className="py-24 text-center max-w-md mx-auto">
             <span className="material-symbols-outlined text-8xl text-outline-variant opacity-30 mb-6 font-light overflow-hidden">hiking</span>
             <h3 className="text-3xl font-headline font-extrabold tracking-tighter mb-4">No trips found</h3>
             <p className="text-on-surface-variant mb-10 font-body">Adjust your filters to discover more hidden gems.</p>
             <button onClick={() => router.push('/create')} className="bg-primary text-on-primary font-headline font-bold px-8 py-4 rounded-xl shadow-lg shadow-primary/20 hover:-translate-y-1 transition-transform">
                Post an Idea
             </button>
          </div>
        )}

        {hasMore && (
           <div className="mt-16 mb-24 text-center flex justify-center">
             <button 
               onClick={loadMore} 
               disabled={loadingMore}
               className="border-2 border-primary text-primary hover:bg-primary hover:text-on-primary font-headline font-bold px-10 py-4 rounded-xl transition-colors flex items-center justify-center min-w-[200px]"
             >
               {loadingMore ? 'Loading...' : 'Load More'}
               {!loadingMore && <span className="material-symbols-outlined ml-2 text-[20px]">arrow_forward</span>}
             </button>
           </div>
        )}
      </div>
    </>
  )
}

export function FeedList({ initialTrips, totalCount }: { initialTrips: any[], totalCount: number }) {
  return (
    <Suspense fallback={<div className="h-64 flex items-center justify-center"><span className="material-symbols-outlined text-primary text-4xl animate-spin">eco</span></div>}>
       <FeedContent initialTrips={initialTrips} totalCount={totalCount} />
    </Suspense>
  )
}
