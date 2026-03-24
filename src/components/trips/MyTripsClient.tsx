"use client";

import { useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { 
   MapPin, Calendar, Users, Briefcase, Bell, CheckCircle, Clock, Trash2, Edit3, XCircle, Phone, Mail 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { TripCard } from "@/components/cards/TripCard";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export function MyTripsClient({ posted, joined, pending }: any) {
  const [activeTab, setActiveTab] = useState("posted");
  const router = useRouter();
  const supabase = createClient();

  // Cancel Request Action
  const cancelRequest = async (requestId: string) => {
     if (!confirm("Are you sure you want to cancel this request?")) return;
     const { error } = await supabase.from('join_requests').delete().eq('id', requestId);
     if (error) toast.error(error.message);
     else { toast.success("Request cancelled."); router.refresh(); }
  };

  // Delete Trip Action
  const deleteTrip = async (tripId: string) => {
     if (!confirm("Delete this trip permanently? All photos and requests will be deleted.")) return;
     const { error } = await supabase.from('trips').delete().eq('id', tripId);
     if (error) toast.error(error.message);
     else { toast.success("Trip deleted."); router.refresh(); }
  };

  return (
    <div className="bg-surface min-h-screen">
      {/* Header */}
      <div className="bg-surface-container-lowest border-b border-outline-variant pt-24 pb-12 px-4 md:px-8">
         <div className="max-w-7xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-headline font-bold mb-4 flex items-center gap-3">
              <Briefcase className="w-10 h-10 text-amber-600" /> My Trips
            </h1>
            <p className="text-on-surface-variant text-lg">Manage your hosted adventures and organized travels.</p>
         </div>
      </div>

      {/* Tabs */}
      <div className="sticky top-16 z-20 bg-surface/90 backdrop-blur-md border-b border-outline-variant shadow-sm hide-scrollbar overflow-x-auto">
         <div className="max-w-7xl mx-auto px-4 md:px-8 flex items-center gap-8 w-max min-w-full">
            {[
               { id: 'posted', label: `I Hosted (${posted.length})` },
               { id: 'joined', label: `I Joined (${joined.length})` },
               { id: 'pending', label: `Pending (${pending.length})` }
            ].map(tab => (
               <button
                 key={tab.id} onClick={() => setActiveTab(tab.id)}
                 className={`py-4 border-b-[3px] font-bold transition-all text-sm md:text-base ${
                   activeTab === tab.id ? 'border-primary text-primary' : 'border-transparent text-on-surface-variant hover:text-on-surface'
                 }`}
               >
                  {tab.label}
               </button>
            ))}
         </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 pb-32">
         {activeTab === 'posted' && (
            <div className="space-y-6">
               {posted.length === 0 ? (
                  <EmptyState title="You haven't hosted any trips yet." />
               ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                     {posted.map((trip:any) => (
                        <div key={trip.id} className="flex flex-col sm:flex-row gap-4 bg-surface-container-lowest border border-outline-variant rounded-3xl p-4 md:p-6 shadow-sm">
                           <img 
                              src={(trip.trip_photos || []).find((p:any)=>p.is_cover)?.url || (trip.trip_photos || [])[0]?.url || "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800"} 
                              className="w-full sm:w-40 h-40 object-cover rounded-2xl"
                              alt="Trip Cover"
                           />
                           <div className="flex-1 flex flex-col justify-between">
                              <div>
                                 <h3 className="font-headline font-bold text-xl mb-1 line-clamp-1">{trip.title}</h3>
                                 <p className="text-sm text-on-surface-variant flex items-center mb-1"><MapPin className="w-4 h-4 mr-1 shrink-0"/> {trip.place_name}</p>
                                 <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider mt-4">
                                     <span className="bg-surface-container px-2 py-1 rounded-sm">{trip.status}</span>
                                     <span className="text-primary">{trip.spots_total - trip.spots_filled} spots left</span>
                                 </div>
                              </div>
                              <div className="flex flex-wrap items-center gap-2 mt-4">
                                 <Link href={`/my-trips/${trip.id}/requests`} className="flex-1">
                                    <Button className="w-full bg-amber-600 hover:bg-amber-700 font-bold whitespace-nowrap shadow-md">
                                       Manage Requests <span className="ml-2 bg-white text-amber-600 px-2 py-0.5 rounded-full text-xs">{trip.pending_requests} Pending</span>
                                    </Button>
                                 </Link>
                                 <Button variant="outline" size="icon" className="shrink-0 border-outline-variant hover:border-destructive hover:text-destructive" onClick={() => deleteTrip(trip.id)}>
                                    <Trash2 className="w-4 h-4" />
                                 </Button>
                              </div>
                           </div>
                        </div>
                     ))}
                  </div>
               )}
            </div>
         )}

         {activeTab === 'joined' && (
            <div className="space-y-6">
               {joined.length === 0 ? (
                  <EmptyState title="You haven't joined any trips yet." />
               ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                     {joined.map((trip:any) => (
                        <div key={trip.id} className="relative group flex flex-col bg-emerald-50/20 dark:bg-emerald-900/10 border border-emerald-500/30 rounded-3xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow">
                           <TripCard trip={trip} />
                           
                           {/* Contact info overlay */}
                           <div className="p-4 bg-emerald-50 dark:bg-emerald-950 border-t border-emerald-200 dark:border-emerald-800 flex justify-between items-center rounded-b-3xl absolute bottom-0 left-0 w-full translate-y-full opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all">
                              <div>
                                 <p className="text-xs font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider mb-1">Contact Host ({trip.contact_preference})</p>
                                 <p className="text-sm font-bold truncate flex items-center">
                                    {trip.contact_preference === 'WhatsApp' ? <Phone className="w-4 h-4 mr-1" /> : <Mail className="w-4 h-4 mr-1" />}
                                    {trip.contact_preference === 'Platform DM' ? '@' + trip.profiles.username : trip.contact_details || trip.profiles.email}
                                 </p>
                              </div>
                              <CheckCircle className="w-8 h-8 text-emerald-500/50" />
                           </div>
                        </div>
                     ))}
                  </div>
               )}
            </div>
         )}

         {activeTab === 'pending' && (
            <div className="space-y-6">
               {pending.length === 0 ? (
                  <EmptyState title="No requests pending." />
               ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                     {pending.map((trip:any) => (
                        <div key={trip.id} className="relative group bg-amber-50/20 dark:bg-amber-900/10 border border-amber-500/30 rounded-3xl overflow-hidden shadow-sm">
                           <TripCard trip={trip} />
                           <div className="p-4 bg-amber-50 dark:bg-amber-950 border-t border-amber-200 dark:border-amber-800 flex justify-between items-center rounded-b-3xl">
                              <span className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center">
                                 <Clock className="w-4 h-4 mr-1" /> Request Pending
                              </span>
                              <Button variant="outline" size="sm" onClick={() => cancelRequest(trip.requestId)} className="h-8 text-[11px] font-bold border-amber-200 text-amber-700 hover:bg-amber-100">
                                 Cancel Request
                              </Button>
                           </div>
                        </div>
                     ))}
                  </div>
               )}
            </div>
         )}
      </div>
    </div>
  )
}

function EmptyState({ title }: { title: string }) {
   return (
      <div className="text-center py-20 bg-surface-container border border-outline-variant/30 rounded-3xl">
         <div className="w-20 h-20 bg-surface-container-high rounded-full flex items-center justify-center mx-auto mb-4 scale-110">
            <MapPin className="w-8 h-8 text-on-surface-variant/50" />
         </div>
         <h3 className="font-headline font-bold text-xl mb-4">{title}</h3>
         <Link href="/feed">
            <Button className="rounded-full shadow-md font-bold px-8 bg-primary">Browse Upcoming Trips</Button>
         </Link>
      </div>
   )
}
