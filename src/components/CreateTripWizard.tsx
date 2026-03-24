"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useUser } from "@/lib/hooks/useUser";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { useDropzone } from "react-dropzone";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

// Schema definitions
const tripSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters").max(80),
  place_name: z.string().min(2, "Destination is required"),
  starting_location: z.string().min(2, "Starting location is required"),
  description: z.string().min(10, "Narrative must be at least 10 characters").max(1000),
  travel_style: z.array(z.string()).default([]),
  difficulty_level: z.enum(["easy", "moderate", "challenging", "extreme"]),
  start_date: z.string().min(1, "Start date is required"),
  end_date: z.string().min(1, "End date is required"),
  spots_total: z.number().min(2).max(50),
  gender_preference: z.enum(["any", "male", "female", "non-binary"]),
  age_min: z.number().min(18).max(99),
  age_max: z.number().min(18).max(100),
  languages_required: z.array(z.string()).min(1),
  contact_preference: z.enum(["Platform DM", "WhatsApp", "Email"]),
});

type TripFormValues = z.infer<typeof tripSchema>;

export function CreateTripWizard() {
  const router = useRouter();
  const { user } = useUser();
  const supabase = createClient();
  const [step, setStep] = useState(1);
  const [photos, setPhotos] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<TripFormValues>({
    // @ts-ignore
    resolver: zodResolver(tripSchema),
    defaultValues: {
      travel_style: [], difficulty_level: "moderate",
      spots_total: 2, gender_preference: "any",
      age_min: 18, age_max: 65, languages_required: ["English"], contact_preference: "Platform DM"
    }
  });

  const { getRootProps, getInputProps } = useDropzone({
    accept: { "image/jpeg": [], "image/png": [], "image/webp": [] },
    maxFiles: 6,
    onDrop: (acceptedFiles) => setPhotos((prev) => [...prev, ...acceptedFiles].slice(0, 6))
  });

  const uploadPhotos = async (tripId: string) => {
    let orderList = [];
    for (let i = 0; i < photos.length; i++) {
        const file = photos[i];
        const ext = file.name.split('.').pop();
        const fname = `${tripId}-${Date.now()}-${i}.${ext}`;
        const { error } = await supabase.storage.from('trip-photos').upload(fname, file);
        if (!error) {
           orderList.push({
              trip_id: tripId,
              url: supabase.storage.from('trip-photos').getPublicUrl(fname).data.publicUrl,
              is_cover: i === 0,
              order_index: i
           });
        }
    }
    if (orderList.length > 0) await supabase.from('trip_photos').insert(orderList);
  };

  const onSubmit = async (data: TripFormValues) => {
    if (!user) return toast.error("Must be logged in.");
    if (photos.length === 0) return toast.error("Please add at least 1 photo.");
    setIsSubmitting(true);
    
    try {
      const { data: trip, error } = await supabase.from('trips').insert({
        ...data, organizer_id: user.id, num_days: Math.max(1, Math.round((new Date(data.end_date).getTime() - new Date(data.start_date).getTime()) / (1000 * 60 * 60 * 24))), status: 'open'
      }).select().single();
      if (error) throw new Error(error.message);
      await uploadPhotos(trip.id);
      toast.success("Expedition Published!");
      router.push(`/trip/${trip.id}`);
    } catch(e:any) { toast.error(e.message); }
    setIsSubmitting(false);
  };

  const onError = (errors: any) => {
    const firstError = Object.values(errors)[0] as any;
    if (firstError?.message) {
      toast.error(`Validation Error: ${firstError.message}`);
    } else {
      toast.error('Please fill out all required fields.');
    }
  };

  const progressMap = {1: 'w-1/4', 2: 'w-1/2', 3: 'w-3/4', 4: 'w-full'};
  const getProgress = () => progressMap[step as keyof typeof progressMap];

  return (
    <div className="bg-surface min-h-screen">
       <div className="fixed top-20 inset-x-0 z-40 bg-surface h-1.5 overflow-hidden">
          <div className={`h-full bg-primary transition-all duration-700 ${getProgress()}`} />
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[calc(100vh-80px)] mt-20">
          
          {/* Left Hero Sidebar */}
          <div className="lg:col-span-5 hidden lg:flex flex-col relative bg-surface-container-low p-12 border-r border-outline-variant/20">
             <div className="absolute inset-0 z-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1510798831971-661eb04b3739?q=80&w=1000')] bg-cover mix-blend-multiply brightness-125 saturate-50 pointer-events-none" />
             <div className="absolute inset-0 z-0 bg-gradient-to-t from-surface via-transparent to-surface pointer-events-none" />

             <div className="relative z-10 space-y-4">
                <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-primary border border-primary/20 px-3 py-1 rounded-sm bg-primary/5 inline-block mb-4">
                   Step 0{step} of 04
                </span>
                
                {step === 1 && (
                  <h1 className="text-5xl font-headline font-extrabold tracking-tighter leading-[0.9] text-on-surface">
                     Plant the <span className="text-primary italic font-light">seed</span><br/>of journey.
                  </h1>
                )}
                {step === 2 && (
                  <h1 className="text-5xl font-headline font-extrabold tracking-tighter leading-[0.9] text-on-surface">
                     Weave the <span className="text-primary italic font-light">story</span><br/>of adventure.
                  </h1>
                )}
                {step === 3 && (
                  <h1 className="text-5xl font-headline font-extrabold tracking-tighter leading-[0.9] text-on-surface">
                     Nail down the <span className="text-primary italic font-light">details.</span>
                  </h1>
                )}
                {step === 4 && (
                  <h1 className="text-5xl font-headline font-extrabold tracking-tighter leading-[0.9] text-on-surface">
                     Set your <span className="text-primary italic font-light">vibe.</span>
                  </h1>
                )}
             </div>

             <div className="relative z-10 mt-auto bg-surface-container-lowest/90 backdrop-blur-xl p-8 rounded-3xl border border-surface-variant shadow-[0_20px_40px_rgba(46,52,51,0.04)]">
                <span className="material-symbols-outlined text-primary text-4xl mb-4 block opacity-50">auto_awesome</span>
                <p className="font-headline font-semibold text-lg italic tracking-wide text-on-surface leading-snug">&quot;It is not down in any map; true places never are.&quot;</p>
                <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-on-surface-variant mt-4">&mdash; Herman Melville</p>
             </div>
          </div>

          {/* Form Content */}
          <div className="lg:col-span-7 p-6 md:p-12 lg:p-16 flex flex-col pt-16 h-full relative z-10">
             
             {step === 1 && (
                <div className="space-y-12 animate-in fade-in slide-in-from-right-4 duration-500 max-w-2xl mx-auto w-full">
                   <div className="bg-surface-container-lowest p-8 rounded-[2rem] border border-outline-variant/15 shadow-sm space-y-8">
                     <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-on-surface-variant">DESTINATION & DATES</span>
                     
                     <div className="relative">
                        <span className="material-symbols-outlined absolute left-6 top-6 text-primary text-[28px] z-10">location_on</span>
                        <Input {...form.register("place_name")} placeholder="Where to?" className="pl-20 h-20 text-2xl font-headline font-extrabold rounded-[1.5rem] bg-surface-container-low border-transparent focus:bg-surface-container focus:ring-4 focus:ring-primary/10 transition-all placeholder:text-on-surface-variant/40" />
                     </div>

                     <div className="relative">
                        <span className="material-symbols-outlined absolute left-6 top-5 text-on-surface-variant z-10">flight_takeoff</span>
                        <Input {...form.register("starting_location")} placeholder="Starting location" className="pl-16 h-16 text-lg font-headline font-semibold rounded-[1rem] bg-surface-container-low border-transparent focus:ring-4 focus:ring-primary/10 transition-all" />
                     </div>

                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-outline-variant/10">
                        <div className="space-y-2">
                           <Label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest pl-2">Start Date</Label>
                           <Input 
                              type="date" 
                              {...form.register("start_date")} 
                              className="h-14 font-headline font-bold text-lg bg-primary-container text-on-primary-container hover:bg-primary-fixed border-none rounded-xl px-4 w-full cursor-pointer transition-colors shadow-inner" 
                              onClick={(e) => { try { (e.target as HTMLInputElement).showPicker(); } catch(err){} }}
                           />
                        </div>
                        <div className="space-y-2">
                           <Label className="text-xs font-bold text-on-surface-variant uppercase tracking-widest pl-2">End Date</Label>
                           <Input 
                              type="date" 
                              {...form.register("end_date")} 
                              className="h-14 font-headline font-bold text-lg bg-primary-container text-on-primary-container hover:bg-primary-fixed border-none rounded-xl px-4 w-full cursor-pointer transition-colors shadow-inner" 
                              onClick={(e) => { try { (e.target as HTMLInputElement).showPicker(); } catch(err){} }}
                           />
                        </div>
                     </div>
                   </div>

                   <div className="bg-surface-container-lowest p-8 rounded-[2rem] border border-outline-variant/15 shadow-sm space-y-6">
                     <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-on-surface-variant">VISUALS</span>
                     <div {...getRootProps()} className="border-2 border-dashed border-outline-variant hover:border-primary bg-surface-container-low rounded-[1.5rem] p-12 text-center cursor-pointer transition-colors group">
                        <input {...getInputProps()} />
                        <span className="material-symbols-outlined text-5xl text-outline-variant group-hover:text-primary mb-4 transition-colors">add_a_photo</span>
                        <p className="font-headline font-bold text-lg text-on-surface mb-2">Drag photos here to upload</p>
                        <p className="text-xs text-on-surface-variant font-body">Supports JPG, PNG, WEBP (Max 6)</p>
                     </div>
                     {photos.length > 0 && (
                        <div className="flex flex-wrap gap-4 py-2">
                           {photos.map((f, i) => (
                              <div key={i} className="relative group shrink-0">
                                 <img src={URL.createObjectURL(f)} className="w-24 h-24 object-cover rounded-xl shadow-sm border border-outline-variant/20" alt="Preview" />
                                 <button 
                                    type="button" 
                                    onClick={() => setPhotos(prev => prev.filter((_, idx) => idx !== i))}
                                    className="absolute -top-3 -right-3 bg-white text-red-500 hover:bg-red-500 hover:text-white border border-red-100 shadow-md rounded-full w-8 h-8 flex items-center justify-center transition-colors !opacity-100"
                                 >
                                    <span className="material-symbols-outlined text-[18px]">close</span>
                                 </button>
                              </div>
                           ))}
                        </div>
                     )}
                   </div>
                </div>
             )}

             {step === 2 && (
                <div className="space-y-12 animate-in fade-in slide-in-from-right-4 duration-500 max-w-2xl mx-auto w-full">
                   <div className="bg-surface-container-lowest p-8 md:p-12 rounded-[2rem] border border-outline-variant/15 shadow-sm space-y-8">
                      <div>
                        <Label className="text-[10px] font-bold tracking-[0.2em] uppercase text-on-surface-variant block mb-3">EXPEDITION TITLE</Label>
                        <Input {...form.register("title")} className="h-16 text-xl font-headline font-extrabold rounded-2xl bg-surface-container-low border-none focus:ring-4 focus:ring-primary/10" placeholder="e.g. Budget motorcycle trip across Vietnam 🏍️" />
                      </div>

                      <div>
                        <Label className="text-[10px] font-bold tracking-[0.2em] uppercase text-on-surface-variant block mb-3">THE NARRATIVE</Label>
                        <Textarea {...form.register("description")} className="h-48 text-base font-body leading-relaxed rounded-2xl bg-surface-container-low border-none focus:ring-4 focus:ring-primary/10 resize-none p-6" placeholder="Describe the vibe, plan, and expectations..." />
                        <p className="text-xs text-on-surface-variant text-right mt-2">{form.watch('description')?.length || 0}/1000</p>
                      </div>
                   </div>

                   <div className="grid grid-cols-4 gap-4">
                     {[
                        {v:'easy', l:'Easy', i:'park'}, {v:'moderate', l:'Moderate', i:'hiking'}, {v:'challenging', l:'Hard', i:'terrain'}, {v:'extreme', l:'Extreme', i:'mountain_flag'}
                     ].map(lvl => (
                        <div key={lvl.v} onClick={() => form.setValue('difficulty_level', lvl.v as any)} className={`rounded-2xl p-4 text-center cursor-pointer transition-all border-2 flex flex-col items-center gap-2 ${form.watch('difficulty_level') === lvl.v ? 'bg-primary-container border-primary text-on-primary-container' : 'bg-surface-container border-transparent text-on-surface-variant hover:border-outline-variant'}`}>
                           <span className="material-symbols-outlined text-[32px]">{lvl.i}</span>
                           <span className="text-[10px] font-bold uppercase tracking-wider">{lvl.l}</span>
                        </div>
                     ))}
                   </div>
                </div>
             )}

             {step === 3 && (
                <div className="grid grid-cols-1 gap-8 animate-in fade-in slide-in-from-right-4 duration-500 max-w-2xl mx-auto w-full">
                   
                   <div className="bg-surface-container-lowest p-8 md:p-12 rounded-[2rem] border border-outline-variant/15 shadow-sm flex flex-col items-center justify-center text-center">
                      <Label className="text-[10px] font-bold tracking-[0.2em] uppercase text-on-surface-variant block mb-8">CAPACITY</Label>
                      
                      <div className="flex items-center justify-center gap-8 mb-8">
                         <button type="button" onClick={()=>form.setValue('spots_total', Math.max(2, (form.watch('spots_total') || 2)-1))} className="w-16 h-16 rounded-full bg-surface-container hover:bg-surface-container-high flex items-center justify-center text-4xl font-light transition-colors text-primary">-</button>
                         <span className="text-[100px] font-headline font-black text-primary leading-none w-32">{form.watch('spots_total')}</span>
                         <button type="button" onClick={()=>form.setValue('spots_total', Math.min(50, (form.watch('spots_total') || 2)+1))} className="w-16 h-16 rounded-full bg-surface-container hover:bg-surface-container-high flex items-center justify-center text-4xl font-light transition-colors text-primary">+</button>
                      </div>
                      <p className="text-sm font-bold uppercase tracking-widest text-on-surface-variant">TRAVELLERS TOTAL</p>
                      <p className="text-xs text-on-surface-variant mt-4 font-medium opacity-80">(Including yourself)</p>
                   </div>

                </div>
             )}

             {step === 4 && (
                <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-12 animate-in fade-in slide-in-from-right-4 duration-500 max-w-6xl mx-auto w-full">
                   <div className="space-y-10">
                      <div className="bg-surface-container-lowest p-8 md:p-10 rounded-[2rem] border border-outline-variant/15 shadow-sm space-y-6">
                         <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-on-surface-variant">TEAM REQUIREMENTS</span>
                         
                         <div>
                            <Label className="block text-sm font-bold mb-3">Gender Preferences</Label>
                            <div className="flex flex-wrap gap-2">
                               {['any', 'male', 'female', 'non-binary'].map(g => (
                                  <button type="button" key={g} onClick={()=>form.setValue('gender_preference', g as any)} className={`px-5 py-2.5 rounded-xl font-headline font-bold text-sm transition-all border-2 ${form.watch('gender_preference') === g ? 'bg-primary-container/30 border-primary text-on-primary-container' : 'bg-surface-container-low border-transparent text-on-surface-variant hover:bg-surface-container'}`}>
                                     {g.charAt(0).toUpperCase() + g.slice(1)}
                                  </button>
                               ))}
                            </div>
                         </div>
                         
                         <div>
                            <Label className="block text-sm font-bold mb-3">Target Age</Label>
                            <div className="flex items-center gap-4">
                               <Input type="number" {...form.register('age_min', {valueAsNumber:true})} className="w-24 h-12 bg-surface-container-low text-center font-headline font-bold border-none rounded-xl" />
                               <span className="text-outline-variant">—</span>
                               <Input type="number" {...form.register('age_max', {valueAsNumber:true})} className="w-24 h-12 bg-surface-container-low text-center font-headline font-bold border-none rounded-xl" />
                               <span className="text-on-surface-variant font-medium ml-2">years</span>
                            </div>
                         </div>
                      </div>

                      <div className="bg-surface-container-lowest p-8 md:p-10 rounded-[2rem] border border-outline-variant/15 shadow-sm space-y-6">
                         <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-on-surface-variant">COORDINATION</span>
                         
                         <div>
                            <Label className="block text-sm font-bold mb-3">Contact Preference</Label>
                            <select {...form.register('contact_preference')} className="w-full bg-surface-container-low h-14 px-6 rounded-xl font-headline font-semibold outline-none border-none cursor-pointer">
                               <option value="Platform DM">WanderMatch Direct Message</option>
                               <option value="WhatsApp">WhatsApp</option>
                               <option value="Email">Email</option>
                            </select>
                         </div>
                      </div>
                   </div>

                   <div className="sticky top-28 self-start space-y-6">
                      <div className="bg-surface-container-low p-6 rounded-[2rem] flex items-center justify-between border border-outline-variant/20 shadow-[0_20px_40px_rgba(46,52,51,0.04)]">
                        <div className="flex items-center gap-3">
                           <span className="material-symbols-outlined text-[32px] text-primary">security</span>
                           <div>
                              <span className="block font-headline font-extrabold text-sm uppercase tracking-wide">TRUST & SAFETY</span>
                              <span className="text-[10px] uppercase font-bold text-on-surface-variant tracking-widest mt-0.5 block">Review required</span>
                           </div>
                        </div>
                      </div>
                      <p className="text-xs text-on-surface-variant px-4 leading-relaxed font-body">Hosts always manually review profiles before granting access to specific contact information.</p>
                   </div>
                </div>
             )}

             {/* Footer Nav */}
             <div className="mt-auto pt-10 flex items-center justify-between">
                <button type="button"
                  disabled={step === 1} onClick={() => setStep(step - 1)} 
                  className={`flex items-center gap-2 font-headline font-bold tracking-wide transition-colors ${step === 1 ? 'opacity-0 pointer-events-none' : 'text-on-surface-variant hover:text-on-surface'}`}
                >
                  <span className="material-symbols-outlined text-[20px]">arrow_back</span> Back
                </button>
                
                {step < 4 ? (
                   <button type="button" onClick={() => setStep(step + 1)} className="bg-primary hover:bg-primary-dim text-on-primary rounded-xl px-10 py-4 flex items-center font-headline font-extrabold shadow-lg shadow-primary/20 transition-all hover:scale-105 active:scale-95">
                      Continue <span className="material-symbols-outlined ml-2 text-[20px]">arrow_forward</span>
                   </button>
                ) : (
                   <button type="button" onClick={form.handleSubmit(onSubmit as any, onError)} disabled={isSubmitting} className="bg-primary hover:bg-primary-dim text-on-primary rounded-xl px-12 py-5 flex items-center font-headline font-extrabold shadow-xl shadow-primary/30 transition-all hover:scale-105 active:scale-95 text-lg">
                      {isSubmitting ? <span className="material-symbols-outlined animate-spin mr-2">eco</span> : null} Finish & Post Trip
                   </button>
                )}
             </div>
          </div>
       </div>
    </div>
  )
}
