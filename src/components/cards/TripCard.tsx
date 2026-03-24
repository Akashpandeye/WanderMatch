import Link from "next/link";
import { format } from "date-fns";

export function TripCard({ trip, isSaved, onToggleSave }: any) {
  const organizer = trip.organizer || trip.profiles || {};
  const photos = trip.photos || trip.trip_photos || [];
  const coverPhoto = photos.find((p: any) => p.is_cover)?.url || photos[0]?.url || "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800";

  return (
    <div className="group bg-surface-container-lowest border border-outline-variant/10 rounded-[2rem] overflow-hidden shadow-sm mb-8 break-inside-avoid flex flex-col hover:bg-[oklch(0.97_0_0)] transition-colors">
      <div className="relative aspect-[4/5] rounded-xl overflow-hidden m-2 bg-surface-container">
        <img 
          src={coverPhoto} 
          alt={trip.title} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        
        {/* Top Left Optional Badge */}
        {trip.difficulty_level && (
          <div className="absolute top-4 left-4">
             <span className="bg-tertiary-container text-on-tertiary-container text-[10px] font-bold uppercase tracking-[0.2em] px-3 py-1.5 rounded-full shadow-sm">
               {trip.difficulty_level}
             </span>
          </div>
        )}

        {/* Top Right Save */}
        <button 
          onClick={(e) => {
            e.preventDefault();
            if (onToggleSave) onToggleSave(trip.id);
          }}
          className="absolute top-4 right-4 p-2.5 bg-white/20 hover:bg-white/40 backdrop-blur-md rounded-full text-white transition-colors"
        >
           <span className="material-symbols-outlined" style={isSaved ? { fontVariationSettings: "'FILL' 1" } : {}}>favorite</span>
        </button>
      </div>

      <Link href={`/trip/${trip.id}`} className="flex flex-col flex-1 p-6 pt-4">
        <div className="flex justify-between items-start gap-4 mb-2">
          <h3 className="font-headline font-extrabold tracking-tight text-xl leading-tight line-clamp-2 text-on-surface">
            {trip.title}
          </h3>
          <span className="text-primary font-bold whitespace-nowrap pt-1">
            ${trip.budget_per_person}
          </span>
        </div>

        <p className="text-on-surface-variant text-sm line-clamp-2 leading-relaxed mb-6 font-body">
          {trip.description}
        </p>

        <div className="mt-auto flex items-center gap-4 text-[11px] font-bold uppercase tracking-widest text-on-surface-variant">
           <div className="flex items-center gap-1.5 bg-surface-container px-3 py-1.5 rounded-full">
              <span className="material-symbols-outlined text-[16px]">location_on</span>
              <span className="truncate max-w-[100px]">{trip.place_name}</span>
           </div>
           <div className="flex items-center gap-1.5 bg-surface-container px-3 py-1.5 rounded-full">
              <span className="material-symbols-outlined text-[16px]">calendar_today</span>
              <span>{trip.start_date ? format(new Date(trip.start_date), "MMM d") : ""}</span>
           </div>
        </div>
      </Link>
    </div>
  );
}
