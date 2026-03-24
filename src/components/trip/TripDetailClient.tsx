"use client";

import { useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";

export function TripDetailClient({ trip, currentUser, initialStatus }: any) {
  const router = useRouter();
  const supabase = createClient();
  const [joinStatus, setJoinStatus] = useState<string | null>(initialStatus);
  const [isRequesting, setIsRequesting] = useState(false);
  const [message, setMessage] = useState("");

  const isOrganizer = currentUser?.id === trip.organizer_id;
  const photos = trip.trip_photos?.sort((a:any, b:any) => a.order_index - b.order_index) || [];
  const organizer = trip.profiles || {};

  const handleJoin = async () => {
    if (!currentUser) return router.push(`/auth/login?next=/trip/${trip.id}`);
    setIsRequesting(true);
    const { error } = await supabase.from('join_requests').insert({
       trip_id: trip.id, requester_id: currentUser.id, message: message.trim() || null, status: 'pending'
    });
    setIsRequesting(false);
    if (error) toast.error(error.message);
    else { toast.success("Request sent successfully!"); setJoinStatus('pending'); }
  };

  const titleWords = trip.title.split(" ");
  const firstHalf = titleWords.slice(0, Math.ceil(titleWords.length / 2)).join(" ");
  const secondHalf = titleWords.slice(Math.ceil(titleWords.length / 2)).join(" ");

  return (
    <div className="max-w-[1400px] mx-auto px-6 py-12 flex flex-col gap-12 font-body">
      
      {/* Hero Header */}
      <div className="flex flex-col gap-6">
         <div className="flex items-center gap-4">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">{trip.difficulty_level || 'Open Adventure'}</span>
            <div className="flex bg-tertiary-container text-on-tertiary-container text-[11px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-xl items-center gap-1.5">
               <span className="material-symbols-outlined text-[16px] text-tertiary">verified_user</span> Verified Organization
            </div>
         </div>
         <h1 className="text-5xl md:text-7xl font-headline font-extrabold tracking-tighter leading-[0.9] text-on-surface">
            {firstHalf} <br/> <span className="text-primary italic font-light">{secondHalf}</span>
         </h1>
      </div>

      {/* Bento Photo Gallery */}
      <div className="grid grid-cols-12 gap-4 h-[600px]">
         {/* Main Photo */}
         <div className="col-span-12 md:col-span-8 rounded-2xl overflow-hidden relative group cursor-pointer bg-surface-container">
            {photos[0] && <img src={photos[0].url} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="cover"/>}
            <div className="absolute inset-0 bg-gradient-to-t from-[rgba(12,15,15,0.6)] to-transparent pointer-events-none" />
         </div>
         {/* Right Column Photos */}
         <div className="hidden md:flex col-span-4 flex-col gap-4 h-[600px]">
            <div className="h-[calc(50%-8px)] rounded-2xl overflow-hidden relative group cursor-pointer bg-surface-container">
               {photos[1] && <img src={photos[1].url} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="second view"/>}
            </div>
            <div className="h-[calc(50%-8px)] rounded-2xl overflow-hidden relative border-4 border-surface group cursor-pointer bg-surface-container">
               {photos[2] && <img src={photos[2].url} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="third view"/>}
               <div className="absolute inset-0 bg-[rgba(12,15,15,0.4)] transition-colors group-hover:bg-[rgba(12,15,15,0.6)] flex items-center justify-center pointer-events-none">
                  <span className="text-white font-headline font-semibold text-lg tracking-wide rounded-xl px-6 py-3 backdrop-blur-md bg-white/10 uppercase border border-white/20 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">View All Photos</span>
               </div>
            </div>
         </div>
      </div>

      {/* Grid Content Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-12 relative">
         {/* Left Main */}
         <div className="md:col-span-8 space-y-16 pb-32">
            
            {/* Quick Info Chips */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
               {[
                  { icon: 'location_on', label: 'DESTINATION', val: trip.place_name?.split(',')[0] },
                  { icon: 'date_range', label: 'DURATION', val: `${trip.num_days} Days` },
                  { icon: 'group', label: 'CAPACITY', val: `${trip.spots_total} Spots` },
                  { icon: 'payments', label: 'EST BUGET', val: `$${trip.budget_per_person}` }
               ].map((c, i) => (
                  <div key={i} className="bg-surface-container-low p-6 rounded-2xl flex flex-col gap-3">
                     <span className="material-symbols-outlined text-primary text-3xl">{c.icon}</span>
                     <div>
                        <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant mb-1">{c.label}</span>
                        <span className="block font-headline font-semibold text-on-surface text-base truncate">{c.val}</span>
                     </div>
                  </div>
               ))}
            </div>

            {/* Story */}
            <div className="space-y-6">
               <h2 className="font-headline font-extrabold text-3xl">The Narrative</h2>
               <div className="prose prose-lg text-on-surface-variant leading-relaxed whitespace-pre-wrap max-w-none font-body">
                  {trip.description}
               </div>
            </div>

            {/* Travel Style Badges */}
            <div className="flex flex-wrap gap-4">
               {trip.travel_style?.map((s:string) => (
                  <span key={s} className="px-5 py-2.5 bg-tertiary-container text-on-tertiary-container font-headline font-semibold text-sm rounded-full">
                     {s}
                  </span>
               ))}
            </div>

            {/* Organizer Card */}
            <div className="bg-surface-container-lowest p-8 md:p-12 rounded-[2rem] border border-outline-variant/15 flex flex-col md:flex-row gap-8 items-center md:items-start text-center md:text-left">
               <img src={organizer.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${organizer.full_name}`} className="w-24 h-24 rounded-2xl object-cover shadow-sm -rotate-3 hover:rotate-0 transition-transform bg-surface" alt="Host"/>
               <div className="flex-1 space-y-3">
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">EXPEDITION LEADER</span>
                  <h3 className="font-headline font-extrabold text-2xl">{organizer.full_name}</h3>
                  <p className="text-on-surface-variant italic font-light leading-relaxed">&quot;{organizer.bio || 'Wandering the earth looking for the next great story to tell.'}&quot;</p>
                  <Link href={`/profile/${organizer.id}`} className="mt-4 inline-block font-headline font-semibold text-primary hover:text-primary-dim transition-colors uppercase text-xs tracking-wider border-b-2 border-primary/20 hover:border-primary pb-1 w-fit">Meet your Host →</Link>
               </div>
            </div>
         </div>

         {/* Right Sidebar */}
         <div className="md:col-span-4 space-y-8 sticky top-32 self-start">
            {/* Booking Card */}
            <div className="bg-surface-container-lowest p-8 rounded-[2rem] shadow-[0_20px_40px_rgba(46,52,51,0.04)] border border-outline-variant/10">
               <div className="flex justify-between items-start mb-8">
                  <div>
                     <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant block mb-2">SHARED COST</span>
                     <div className="flex items-end gap-1 font-headline">
                        <span className="text-4xl font-extrabold">${trip.budget_per_person}</span>
                        <span className="text-on-surface-variant font-medium mb-1">/pp</span>
                     </div>
                  </div>
                  <span className="bg-error-container text-on-error-container text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-full">Limited</span>
               </div>

               <div className="border border-outline-variant/20 rounded-2xl overflow-hidden mb-8 bg-surface-container-low divide-y divide-outline-variant/20">
                  <div className="p-4 flex flex-col gap-1">
                     <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">TIMEFRAME</span>
                     <span className="font-headline font-semibold">{format(new Date(trip.start_date || Date.now()), "MMM d")} - {format(new Date(trip.end_date || Date.now()), "MMM d")}</span>
                  </div>
                  <div className="p-4 flex flex-col gap-1">
                     <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">TRAVELLER</span>
                     <span className="font-headline font-semibold">1 Adult</span>
                  </div>
               </div>

               {isOrganizer ? (
                  <Link href={`/my-trips/${trip.id}/requests`}>
                     <button className="w-full bg-primary hover:bg-primary-dim text-on-primary font-headline font-bold rounded-2xl py-5 shadow-lg shadow-primary/20 transition-all hover:-translate-y-1 mb-4 text-lg">
                        Manage Applications
                     </button>
                  </Link>
               ) : joinStatus === 'accepted' ? (
                  <div className="w-full bg-primary-container text-on-primary-container font-headline font-bold rounded-2xl py-5 text-center flex items-center justify-center gap-2 mb-4">
                     <span className="material-symbols-outlined">check_circle</span> You&apos;re In!
                  </div>
               ) : joinStatus === 'pending' ? (
                  <div className="w-full bg-surface-container-high text-on-surface-variant font-headline font-bold rounded-2xl py-5 text-center flex items-center justify-center gap-2 mb-4">
                     <span className="material-symbols-outlined">schedule</span> Request Pending
                  </div>
               ) : (
                  <>
                     {(trip.spots_total - trip.spots_filled) <= 0 ? (
                        <div className="w-full bg-surface-variant text-on-surface-variant font-headline font-bold rounded-2xl py-5 text-center mb-4">
                           Trip Full
                        </div>
                     ) : (
                        <div className="space-y-4 mb-4">
                           <textarea className="w-full bg-surface-container-low border-none rounded-2xl p-4 text-sm font-body outline-none focus:ring-2 focus:ring-primary/20 resize-none h-20 placeholder:text-on-surface-variant/50" placeholder="Add a greeting message for the host..." value={message} onChange={e=>setMessage(e.target.value)} />
                           <button onClick={handleJoin} disabled={isRequesting} className="w-full bg-primary hover:bg-primary-dim text-on-primary font-headline font-extrabold rounded-2xl py-5 shadow-lg shadow-primary/20 transition-all hover:-translate-y-1 text-lg flex items-center justify-center">
                              {isRequesting ? <span className="material-symbols-outlined animate-spin mr-2">eco</span> : null} Request to Join
                           </button>
                        </div>
                     )}
                  </>
               )}
               
               <p className="text-center text-xs text-on-surface-variant font-medium flex items-center justify-center gap-1.5 font-body">
                  No immediate charge <span className="opacity-50">•</span> Host review required
               </p>
            </div>

            {/* Map Card */}
            <div className="rounded-[2rem] overflow-hidden h-48 bg-surface-container-high relative border border-outline-variant/10 shadow-[0_10px_30px_rgba(46,52,51,0.03)] group cursor-pointer">
               <img src="https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=600&auto=format&fit=crop" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 blur-[2px]" alt="Map"/>
               <div className="absolute inset-0 bg-white/20 backdrop-blur-[2px] flex items-center justify-center text-center px-4">
                  <div className="bg-white/80 backdrop-blur-xl px-5 py-3 rounded-full flex items-center gap-2 shadow-sm">
                     <span className="material-symbols-outlined text-primary text-[20px]">location_on</span>
                     <span className="font-headline font-bold text-sm tracking-wide text-on-surface truncate max-w-[200px]">{trip.place_name}</span>
                  </div>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
}
