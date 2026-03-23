import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";

export default function Navbar() {
  return (
    <>
      <header className="fixed top-0 w-full z-50 bg-emerald-50/80 dark:bg-slate-900/80 backdrop-blur-md shadow-sm dark:shadow-none">
        <nav className="flex justify-between items-center px-6 py-4 max-w-full">
          <Link href="/" className="text-2xl font-bold tracking-tighter text-emerald-900 dark:text-emerald-50 font-headline">
            AdventureBound
          </Link>
          <div className="hidden md:flex items-center gap-8">
            <Link className="text-emerald-600/70 dark:text-slate-400 font-headline tracking-tight font-semibold hover:text-emerald-900 dark:hover:text-emerald-100 transition-colors duration-300 ease-in-out" href="/">
              Discover
            </Link>
            <Link className="text-emerald-700 dark:text-emerald-300 border-b-2 border-emerald-600 font-headline tracking-tight font-semibold hover:text-emerald-900 dark:hover:text-emerald-100 transition-colors duration-300 ease-in-out" href="/trips">
              Trips
            </Link>
            <Link className="text-emerald-600/70 dark:text-slate-400 font-headline tracking-tight font-semibold hover:text-emerald-900 dark:hover:text-emerald-100 transition-colors duration-300 ease-in-out" href="/community">
              Community
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <button className="material-symbols-outlined text-emerald-800 dark:text-emerald-200">
              notifications
            </button>
            <div className="w-8 h-8 rounded-full overflow-hidden border border-primary-container">
              <Avatar className="w-full h-full">
                <AvatarImage src="https://lh3.googleusercontent.com/aida-public/AB6AXuDonmnqCj-DFCQW8U6WRGdpM14_N4saSKKRHGIlI02LscY07AX6aeCV0XED8CmQRTSRDuxhLTg-vw2ugpeXL486tcK-g7M0kqO9y8CftaKCTkDjl6WHKpKeCtZFq-GItQ0F_dfeWBL27tNjcZpjQchSHFFHAEkSlOxRLNYYzcSYeLEdH9L5QdyFxBUd6UKgYG4a9EAXbNqQ_NLx2Qsca7dpAxQ_6NkiQOcJYdyEE-0ScbBhNzdSJHW2-WX_1sxbHhKzhz_q1BSjiMY" />
                <AvatarFallback>U</AvatarFallback>
              </Avatar>
            </div>
          </div>
        </nav>
      </header>
      <nav className="md:hidden fixed bottom-0 left-0 w-full flex justify-around items-center px-4 pb-6 pt-3 bg-white/90 dark:bg-slate-950/90 backdrop-blur-xl border-t border-emerald-100/10 shadow-[0_-10px_40px_rgba(46,52,51,0.06)] z-50 rounded-t-3xl">
        <Link className="flex flex-col items-center justify-center text-emerald-600/60 dark:text-slate-500 px-5 py-2 scale-95 active:scale-90 transition-transform" href="/">
          <span className="material-symbols-outlined">home</span>
          <span className="text-[11px] font-medium font-inter uppercase tracking-wider mt-1">Home</span>
        </Link>
        <Link className="flex flex-col items-center justify-center text-emerald-600/60 dark:text-slate-500 px-5 py-2 scale-95 active:scale-90 transition-transform" href="/explore">
          <span className="material-symbols-outlined">explore</span>
          <span className="text-[11px] font-medium font-inter uppercase tracking-wider mt-1">Explore</span>
        </Link>
        <Link className="flex flex-col items-center justify-center bg-emerald-100 dark:bg-emerald-900/40 text-emerald-900 dark:text-emerald-100 rounded-2xl px-5 py-2 scale-95 active:scale-90 transition-transform" href="/create">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>add_circle</span>
          <span className="text-[11px] font-medium font-inter uppercase tracking-wider mt-1">Create</span>
        </Link>
        <Link className="flex flex-col items-center justify-center text-emerald-600/60 dark:text-slate-500 px-5 py-2 scale-95 active:scale-90 transition-transform" href="/profile">
          <span className="material-symbols-outlined">person</span>
          <span className="text-[11px] font-medium font-inter uppercase tracking-wider mt-1">Profile</span>
        </Link>
      </nav>
    </>
  );
}
