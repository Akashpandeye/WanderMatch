"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { format } from "date-fns";
import { Shield, ChevronLeft, Check, X, AlertTriangle, MessageSquare, Briefcase } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

export default function ManageRequestsPage() {
  const params = useParams();
  const tripId = params.tripId as string;
  const router = useRouter();
  const supabase = createClient();

  const [trip, setTrip] = useState<any>(null);
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);

  useEffect(() => {
     fetchData();
  }, [tripId]);

  const fetchData = async () => {
     const { data: t } = await supabase.from('trips').select('*').eq('id', tripId).single();
     if (t) setTrip(t);

     const { data: reqs } = await supabase
       .from('join_requests')
       .select('*, requester:requester_id(*)')
       .eq('trip_id', tripId)
       .order('created_at', { ascending: false });
       
     if (reqs) setRequests(reqs);
     setLoading(false);
  };

  const updateRequest = async (requestId: string, status: 'accepted' | 'rejected') => {
     if (status === 'accepted' && trip.spots_filled >= trip.spots_total) {
        toast.error("Trip is already full!");
        return;
     }

     setActionId(requestId);
     const { error } = await supabase.from('join_requests').update({ status }).eq('id', requestId);
     
     if (error) {
        toast.error(error.message);
     } else {
        toast.success(`Request ${status}`);
        // Refresh local data directly to emulate fast UI
        setRequests(prev => prev.map(r => r.id === requestId ? { ...r, status } : r));
        
        // Optimistically update trip spots if accepted
        if (status === 'accepted') {
           setTrip((prev:any) => ({ ...prev, spots_filled: prev.spots_filled + 1 }));
        }
     }
     setActionId(null);
  };

  if (loading) return <div className="min-h-screen bg-surface flex items-center justify-center">Loading...</div>;
  if (!trip) return <div className="min-h-screen bg-surface flex items-center justify-center">Trip not found.</div>;

  const isFull = trip.spots_filled >= trip.spots_total;
  const pendingRequests = requests.filter(r => r.status === 'pending');
  const otherRequests = requests.filter(r => r.status !== 'pending');

  return (
    <div className="bg-surface min-h-screen pb-24">
      <div className="bg-surface-container-lowest border-b border-outline-variant pt-24 pb-8 px-4 md:px-8">
         <div className="max-w-4xl mx-auto flex flex-col items-start">
            <Link href="/my-trips" className="inline-flex items-center text-sm font-bold text-on-surface-variant hover:text-primary mb-6 transition-colors">
               <ChevronLeft className="w-4 h-4 mr-1" /> Back to My Trips
            </Link>
            <h1 className="text-3xl md:text-4xl font-headline font-bold mb-2">Manage Requests</h1>
            <p className="text-on-surface-variant text-lg">"{trip.title}"</p>
         </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 md:px-8 py-8">
         {/* Stats Bar */}
         <div className="flex flex-col sm:flex-row gap-4 mb-8">
            <div className={`flex-1 rounded-2xl p-6 border ${isFull ? 'bg-red-50 border-red-200' : 'bg-surface-container-low border-outline-variant'} shadow-sm`}>
               <h3 className="font-bold text-sm tracking-wider uppercase mb-1 flex items-center gap-2">Spots Filled {isFull && <AlertTriangle className="w-4 h-4 text-red-500" />}</h3>
               <p className="text-3xl font-headline font-extrabold">{trip.spots_filled} <span className="text-xl text-on-surface-variant font-medium">/ {trip.spots_total}</span></p>
               {isFull && <p className="text-xs text-red-600 font-bold mt-2">TRIP IS FULL. No more requests can be accepted.</p>}
            </div>
            
            <div className="flex-1 rounded-2xl p-6 border bg-amber-50/50 border-amber-200 shadow-sm">
               <h3 className="font-bold text-sm tracking-wider uppercase mb-1 text-amber-800">Pending Approvals</h3>
               <p className="text-3xl font-headline font-extrabold text-amber-600">{pendingRequests.length}</p>
            </div>
         </div>

         <div className="space-y-8">
            <h2 className="text-xl font-headline font-bold py-2 border-b-2 border-primary mr-auto inline-block">Review Applicants</h2>
            
            {requests.length === 0 ? (
               <div className="text-center py-16 bg-surface-container-lowest rounded-3xl border border-dashed border-outline-variant">
                  <Briefcase className="w-12 h-12 text-on-surface-variant/30 flex items-center justify-center mx-auto mb-4" />
                  <p className="font-bold text-lg mb-1">No requests right now</p>
                  <p className="text-sm text-on-surface-variant">Check back later when someone requests to join your trip.</p>
               </div>
            ) : (
               <div className="space-y-4">
                 {/* Map Pending First */}
                 {[...pendingRequests, ...otherRequests].map((req:any) => (
                    <div key={req.id} className={`flex flex-col md:flex-row gap-6 p-6 rounded-3xl border transition-all ${req.status === 'pending' ? 'bg-surface-container-lowest border-primary/30 shadow-md' : req.status === 'accepted' ? 'bg-emerald-50/30 border-emerald-200/50 opacity-80' : 'bg-surface-container/50 border-outline-variant/30 opacity-60'}`}>
                       <div className="shrink-0 flex md:flex-col items-center gap-4 text-center md:w-24">
                          <img 
                            src={req.requester.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${req.requester.full_name}`}
                            className="w-16 h-16 rounded-full border border-outline-variant object-cover mb-2"
                            alt="Avatar"
                          />
                          <div className="flex flex-col items-start md:items-center">
                             <span className="font-bold text-sm truncate w-full">{req.requester.full_name.split(' ')[0]}</span>
                             <span className="text-[10px] text-on-surface-variant block mt-1">{format(new Date(req.created_at), "MMM d")}</span>
                          </div>
                          {req.requester.is_verified && <Shield className="w-4 h-4 text-emerald-500 absolute md:static -ml-2 -mt-2 bg-surface rounded-full" />}
                       </div>
                       
                       <div className="flex-1 flex flex-col justify-center">
                          {req.message && (
                             <div className="bg-surface-container p-4 rounded-xl rounded-tl-none mb-3 text-sm text-on-surface italic relative">
                                <MessageSquare className="absolute -top-3 -left-2 text-primary w-5 h-5 fill-surface" />
                                "{req.message}"
                             </div>
                          )}
                          <Link href={`/profile/${req.requester_id}`} className="text-xs font-bold text-primary hover:underline w-fit">View full profile & reviews →</Link>
                       </div>

                       <div className="flex flex-row md:flex-col items-center justify-center gap-2 md:w-32 shrink-0 border-t md:border-t-0 md:border-l border-outline-variant pt-4 md:pt-0 md:pl-6">
                          {req.status === 'pending' ? (
                             <>
                               <Button 
                                  onClick={() => updateRequest(req.id, 'accepted')} 
                                  disabled={actionId === req.id || isFull}
                                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl"
                               >
                                  <Check className="w-5 h-5 md:mr-1" /> <span className="hidden md:inline">Accept</span>
                               </Button>
                               <Button 
                                  onClick={() => updateRequest(req.id, 'rejected')} 
                                  disabled={actionId === req.id}
                                  variant="outline" 
                                  className="w-full text-destructive border-destructive/30 hover:bg-destructive/10 font-bold rounded-xl"
                               >
                                  <X className="w-5 h-5 md:mr-1" /> <span className="hidden md:inline">Decline</span>
                               </Button>
                             </>
                          ) : (
                             <div className="text-center space-y-1 w-full">
                                <span className={`text-xs font-bold uppercase tracking-wider ${req.status === 'accepted' ? 'text-emerald-600' : 'text-on-surface-variant'}`}>
                                   {req.status}
                                </span>
                             </div>
                          )}
                       </div>
                    </div>
                 ))}
               </div>
            )}
         </div>
      </div>
    </div>
  )
}
