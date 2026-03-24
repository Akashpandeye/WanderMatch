import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 pt-20 pb-12 relative bg-surface">
      {/* Background blurs */}
      <div className="absolute top-1/4 -right-24 w-96 h-96 bg-primary-container/20 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 -left-24 w-96 h-96 bg-tertiary-container/10 rounded-full blur-[100px] pointer-events-none"></div>

      {/* 404 Content */}
      <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
        {/* Imagery */}
        <div className="lg:col-span-7 order-2 lg:order-1 relative group">
          <div className="absolute -inset-4 bg-surface-container-low rounded-xl transform rotate-1 transition-transform group-hover:rotate-0"></div>
          <div className="relative overflow-hidden rounded-xl bg-surface-variant aspect-[4/5] shadow-2xl shadow-on-surface/5">
            <img
              alt="Misty forest path"
              className="w-full h-full object-cover"
              src="https://images.unsplash.com/photo-1448375240586-882707db888b?w=800&q=80"
            />
            {/* Mist gradient overlay */}
            <div className="absolute inset-0 opacity-60" style={{ background: "radial-gradient(circle at center, transparent 0%, #f8faf9 70%)" }}></div>
            <div className="absolute bottom-8 left-8">
              <span className="inline-flex items-center px-3 py-1 bg-surface-bright/80 backdrop-blur-sm rounded-full text-[10px] font-bold tracking-[0.2em] text-primary uppercase border border-outline-variant/10">
                Lost in Tranquility
              </span>
            </div>
          </div>
        </div>

        {/* Typography & Actions */}
        <div className="lg:col-span-5 order-1 lg:order-2 space-y-8 flex flex-col justify-center">
          <div className="space-y-4">
            <span className="font-label text-xs uppercase tracking-[0.3em] text-primary font-bold">Error 404</span>
            <h1 className="font-headline text-5xl md:text-6xl font-extrabold text-on-surface leading-[1.1] tracking-tighter">
              The path has faded into mist.
            </h1>
            <p className="text-on-surface-variant text-lg md:text-xl font-light leading-relaxed max-w-md">
              Even the best explorers take a wrong turn sometimes. Let&apos;s get you back to the sanctuary.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <Link
              href="/"
              className="px-8 py-4 bg-primary text-on-primary rounded-xl font-semibold hover:bg-primary-dim transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-[20px]">home</span>
              Return to Basecamp
            </Link>
            <Link
              href="/feed"
              className="px-8 py-4 bg-primary-container text-on-primary-container rounded-xl font-semibold hover:opacity-90 transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              Explore Trips
            </Link>
          </div>

          {/* Badge */}
          <div className="pt-8 inline-flex items-center gap-3">
            <div className="h-px w-8 bg-outline-variant/30"></div>
            <div className="flex items-center gap-2 px-4 py-2 bg-tertiary-container text-on-tertiary-container rounded-full text-xs font-medium">
              <span className="material-symbols-outlined text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
              <span>Your journey is protected</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
