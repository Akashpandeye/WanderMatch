"use client";

import { useState } from "react";
import { format } from "date-fns";
import { TripCard } from "@/components/cards/TripCard";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { useRouter, useSearchParams } from "next/navigation";


export function ProfileClient({ profile, isOwnProfile, postedTrips, joinedTrips, savedTrips }: any) {
   const router = useRouter();
   const searchParams = useSearchParams();
   const initTab = searchParams.get('tab') || 'posted';

   const [activeTab, setActiveTab] = useState(initTab);
   const [isEditModalOpen, setEditModalOpen] = useState(false);

   const [editData, setEditData] = useState({
      full_name: profile.full_name || "",
      username: profile.username || "",
      bio: profile.bio || "",
      home_city: profile.home_city || "",
      languages: profile.languages || []
   });
   const [avatarFile, setAvatarFile] = useState<File | null>(null);
   const [isSaving, setIsSaving] = useState(false);
   const supabase = createClient();

   const handleSaveProfile = async () => {
      // ... logic exactly same as previous ...
      setIsSaving(true);
      let newAvatarUrl = profile.avatar_url;
      try {
         if (avatarFile) {
            const ext = avatarFile.name.split('.').pop();
            const fileName = `${profile.id}-${Date.now()}.${ext}`;
            const { error } = await supabase.storage.from("avatars").upload(fileName, avatarFile);
            if (error) throw new Error(error.message);
            newAvatarUrl = supabase.storage.from("avatars").getPublicUrl(fileName).data.publicUrl;
         }
         const { error } = await supabase.from('profiles').update({
            full_name: editData.full_name, username: editData.username, bio: editData.bio,
            home_city: editData.home_city, avatar_url: newAvatarUrl
         }).eq('id', profile.id);
         if (error) throw new Error(error.message);
         toast.success("Profile updated!"); setEditModalOpen(false); router.refresh();
      } catch (err: any) { toast.error(err.message); }
      setIsSaving(false);
   };

   const getTripsList = () => activeTab === 'posted' ? postedTrips : activeTab === 'joined' ? joinedTrips : savedTrips;
   const tripsList = getTripsList();

   return (
      <div className="max-w-[1400px] mx-auto px-6 py-24 min-h-screen">
         <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 mb-24">

            {/* Left Column (col-span-4) - Asymmetric Identity Layout */}
            <div className="lg:col-span-4 flex flex-col items-center lg:items-start text-center lg:text-left">
               <div className="relative mb-10 group">
                  <img
                     src={profile.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${profile.full_name}`}
                     alt={profile.username}
                     className="w-48 h-64 rounded-xl object-cover shadow-2xl transform -rotate-3 group-hover:rotate-0 transition-transform duration-500 bg-surface border-4 border-surface"
                  />
                  {profile.is_verified && (
                     <div className="absolute -bottom-4 -right-4 bg-tertiary-container text-on-tertiary-container w-12 h-12 rounded-lg flex items-center justify-center shadow-lg border-2 border-surface">
                        <span className="material-symbols-outlined text-[24px]">verified</span>
                     </div>
                  )}
                  {isOwnProfile && (
                     <button onClick={() => setEditModalOpen(true)} className="absolute -top-4 -right-4 bg-primary text-on-primary w-12 h-12 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform pointer-events-auto z-10">
                        <span className="material-symbols-outlined text-[20px]">edit</span>
                     </button>
                  )}
               </div>

               <span className="text-primary font-bold uppercase text-[10px] tracking-[0.2em] mb-3 inline-block">MEMBER SINCE {format(new Date(profile.created_at), "yyyy")}</span>
               <h1 className="text-5xl font-headline font-extrabold tracking-tighter text-on-surface mb-2 leading-[0.9]">{profile.full_name.split(' ')[0]}<br /><span className="text-primary italic font-light">{profile.full_name.split(' ').slice(1).join(' ')}</span></h1>
               <p className="text-on-surface-variant font-medium text-lg mb-8">@{profile.username}</p>

               <div className="flex flex-wrap gap-3 justify-center lg:justify-start">
                  {profile.languages?.map((lang: string) => (
                     <span key={lang} className="bg-surface-container-high rounded-full px-4 py-2 text-xs font-bold uppercase tracking-widest text-on-surface-variant flex items-center gap-2 border border-outline-variant/10">
                        <span className="material-symbols-outlined text-[16px]">translate</span> {lang}
                     </span>
                  ))}
                  {!isOwnProfile && (
                     <button className="bg-primary hover:bg-primary-dim text-on-primary rounded-full px-8 py-3 text-sm font-headline font-bold shadow-lg shadow-primary/20 transition-all hover:-translate-y-1 w-full lg:w-auto mt-4">
                        Follow
                     </button>
                  )}
               </div>
            </div>

            {/* Right Column (col-span-8) */}
            <div className="lg:col-span-8">
               <div className="bg-surface-container-low rounded-[2rem] p-8 md:p-12 shadow-[0_10px_30px_rgba(46,52,51,0.03)] border border-outline-variant/10 flex flex-col h-full">
                  <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-primary mb-6">THE NARRATIVE</span>

                  <p className="text-2xl md:text-3xl font-headline font-light italic text-on-surface leading-snug mb-8 relative">
                   &quot;{profile.bio ? profile.bio.slice(0, 100) : "Wandering the earth looking for the next great story to tell."}&quot;
                </p>

                  <p className="text-on-surface-variant leading-loose font-body text-[15px] mb-12 flex-1">
                     {profile.bio || "This traveler hasn't written a full bio yet. However, their journeys speak for themselves."}
                  </p>

                  {/* Stats Bento */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-auto">
                     <div className="bg-surface-container-lowest p-8 rounded-[1.5rem] border border-outline-variant/15 flex flex-col items-center justify-center text-center shadow-sm">
                        <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-on-surface-variant mb-2">Hosted</span>
                        <span className="text-5xl font-headline font-black text-primary">{profile.trips_posted_count}</span>
                     </div>
                     <div className="bg-surface-container-lowest p-8 rounded-[1.5rem] border border-outline-variant/15 flex flex-col items-center justify-center text-center shadow-sm">
                        <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-on-surface-variant mb-2">Joined</span>
                        <span className="text-5xl font-headline font-black text-primary">{profile.trips_joined_count}</span>
                     </div>
                     <div className="bg-surface-container-lowest p-8 rounded-[1.5rem] border border-outline-variant/15 flex flex-col items-center justify-center text-center shadow-sm relative overflow-hidden">
                        <div className="absolute inset-0 bg-primary/5"></div>
                        <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-on-surface-variant mb-2 relative z-10">Followers</span>
                        <span className="text-5xl font-headline font-black text-primary relative z-10">0</span>
                     </div>
                  </div>
               </div>
            </div>
         </div>

         {/* Expedition Bento Grid (using postedTrips first 4 elements as mock layout, fallback to full list) */}
         <div className="mb-12">
            <h2 className="text-4xl font-headline font-extrabold tracking-tighter mb-8">Expeditions</h2>

            <div className="flex gap-4 border-b border-outline-variant/20 mb-10">
               {[
                  { id: 'posted', label: `Hosted` },
                  { id: 'joined', label: `Joined` },
                  ...(isOwnProfile ? [{ id: 'saved', label: `Saved` }] : [])
               ].map(tab => (
                  <button
                     key={tab.id} onClick={() => setActiveTab(tab.id)}
                     className={`uppercase text-[11px] font-bold tracking-[0.2em] pb-4 transition-colors ${activeTab === tab.id ? 'border-b-2 border-primary text-on-surface' : 'text-on-surface-variant hover:text-on-surface'}`}
                  >
                     {tab.label}
                  </button>
               ))}
            </div>

            {tripsList?.length > 0 ? (
               <div className="grid grid-cols-1 md:grid-cols-4 auto-rows-[minmax(250px,auto)] gap-6">
                  {tripsList.map((trip: any, i: number) => {
                     const photo = trip.trip_photos?.[0]?.url || "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800";
                     // Bento logic
                     let classes = "col-span-1 rounded-[2rem] relative overflow-hidden group border border-outline-variant/10 bg-surface-container";
                     if (i === 0) classes += " md:col-span-2 md:row-span-2 h-[524px]"; // Large Feature
                     else if (i === 3 || i === 4) classes += " md:col-span-2 h-[250px]"; // Wide Card
                     else classes += " h-[250px]"; // Small card

                     return (
                        <div key={trip.id} className={classes} onClick={() => router.push(`/trip/${trip.id}`)}>
                           <img src={photo} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="Trip" />
                           <div className={`absolute inset-0 bg-gradient-to-t from-[rgba(12,15,15,0.8)] via-[rgba(12,15,15,0.2)] to-transparent pointer-events-none ${i === 0 ? 'via-[rgba(12,15,15,0.1)]' : ''}`} />

                           <div className="absolute inset-x-0 bottom-0 p-6 flex justify-between items-end">
                              <div className="flex flex-col text-white">
                                 <span className="text-[10px] uppercase font-bold tracking-widest text-primary-container mb-2">{trip.place_name}</span>
                                 <span className={`font-headline font-extrabold tracking-tight ${i === 0 ? 'text-3xl line-clamp-2' : 'text-xl truncate'}`}>{trip.title}</span>
                              </div>
                              <button className="bg-white/20 hover:bg-white/40 backdrop-blur-md rounded-full w-12 h-12 flex items-center justify-center shrink-0 transition-all text-white hover:scale-105 pointer-events-none group-hover:bg-primary group-hover:text-on-primary">
                                 <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                              </button>
                           </div>
                        </div>
                     );
                  })}
               </div>
            ) : (
               <p className="text-on-surface-variant font-medium py-12 text-center text-lg">No expeditions founded.</p>
            )}
         </div>


         <Dialog open={isEditModalOpen} onOpenChange={setEditModalOpen}>
            <DialogContent className="sm:max-w-[425px]">
               <DialogHeader>
                  <DialogTitle>Edit Profile</DialogTitle>
               </DialogHeader>
               <div className="grid gap-4 py-4">
                  <div>
                     <Label>Avatar Photo</Label>
                     <Input type="file" onChange={(e) => { if (e.target.files) setAvatarFile(e.target.files[0]) }} accept="image/*" />
                  </div>
                  <div><Label>Full Name</Label><Input value={editData.full_name} onChange={e => setEditData({ ...editData, full_name: e.target.value })} /></div>
                  <div><Label>Username</Label><Input value={editData.username} onChange={e => setEditData({ ...editData, username: e.target.value })} /></div>
                  <div><Label>Home City</Label><Input value={editData.home_city} onChange={e => setEditData({ ...editData, home_city: e.target.value })} /></div>
                  <div><Label>Bio</Label><Textarea value={editData.bio} onChange={e => setEditData({ ...editData, bio: e.target.value })} maxLength={300} /></div>
               </div>
               <DialogFooter>
                  <Button onClick={handleSaveProfile} disabled={isSaving}>{isSaving ? 'Saving...' : 'Save Profile'}</Button>
               </DialogFooter>
            </DialogContent>
         </Dialog>
      </div>
   )
}
