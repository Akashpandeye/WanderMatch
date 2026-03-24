"use client";

import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useUser } from "@/lib/hooks/useUser";

// Portal dropdown that renders at the body level to escape any stacking context
function PortalDropdown({ anchorRef, show, children }: { anchorRef: React.RefObject<HTMLElement | null>; show: boolean; children: React.ReactNode }) {
  const [pos, setPos] = useState({ top: 0, right: 0 });

  useEffect(() => {
    if (show && anchorRef.current) {
      const rect = anchorRef.current.getBoundingClientRect();
      setPos({
        top: rect.bottom + 8,
        right: window.innerWidth - rect.right,
      });
    }
  }, [show, anchorRef]);

  if (!show) return null;

  return createPortal(
    <div style={{ position: "fixed", top: pos.top, right: pos.right, zIndex: 9999 }}>
      {children}
    </div>,
    document.body
  );
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, loading, signOut } = useUser();
  const [mounted, setMounted] = useState(false);
  const [openMenu, setOpenMenu] = useState<"none" | "notifs" | "favs" | "user">("none");

  const notifsRef = useRef<HTMLButtonElement>(null);
  const favsRef = useRef<HTMLButtonElement>(null);
  const userRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Close on outside click
  useEffect(() => {
    const handle = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        dropdownRef.current?.contains(target) ||
        notifsRef.current?.contains(target) ||
        favsRef.current?.contains(target) ||
        userRef.current?.contains(target)
      ) return;
      setOpenMenu("none");
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  const toggle = (menu: "notifs" | "favs" | "user") => {
    setOpenMenu(prev => prev === menu ? "none" : menu);
  };

  const navLinks = [
    { name: "Explore", href: "/feed", icon: "travel_explore" },
  ];

  const mobileNav = [
    { name: "Home", href: "/", icon: "home" },
    { name: "Explore", href: "/feed", icon: "search" },
    { name: "Create", href: "/create", icon: "add_circle" },
    { name: "Trips", href: "/my-trips", icon: "luggage" },
    { name: "Profile", href: `/profile/${user?.id || 'new'}`, icon: "person" },
  ];

  if (!mounted) return null;

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-50 bg-surface/40 backdrop-blur-3xl shadow-sm border-b border-outline-variant/20 transition-all">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-20 flex items-center justify-between">

          {/* Left: Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <span className="material-symbols-outlined text-primary text-3xl transition-transform group-hover:rotate-12" style={{ fontVariationSettings: "'FILL' 1" }}>eco</span>
            <span className="font-headline font-bold text-xl tracking-tight text-on-surface">WanderMatch</span>
          </Link>

          {/* Center: Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => {
              const isActive = pathname === link.href || (pathname.startsWith('/feed') && link.name === 'Explore');
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`h-20 flex items-center gap-2 font-headline transition-colors ${isActive
                      ? "font-semibold border-b-2 border-emerald-700 text-on-surface"
                      : "text-emerald-700/70 hover:text-emerald-900"
                    }`}
                >
                  <span className="material-symbols-outlined text-[1.2rem]" style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}>{link.icon}</span>
                  {link.name}
                </Link>
              )
            })}
          </nav>

          {/* Right: Actions */}
          <div className="flex items-center gap-3">

            {/* Notifications */}
            <button
              ref={notifsRef}
              type="button"
              onClick={() => toggle("notifs")}
              className={`hidden sm:flex items-center justify-center w-10 h-10 rounded-full transition-colors ${openMenu === "notifs" ? 'bg-emerald-200/50 text-emerald-900' : 'hover:bg-emerald-100/50 text-emerald-800'}`}
            >
              <span className="material-symbols-outlined text-[1.4rem]">notifications</span>
            </button>

            {/* Favorites */}
            <button
              ref={favsRef}
              type="button"
              onClick={() => toggle("favs")}
              className={`hidden sm:flex items-center justify-center w-10 h-10 rounded-full transition-colors ${openMenu === "favs" ? 'bg-emerald-200/50 text-emerald-900' : 'hover:bg-emerald-100/50 text-emerald-800'}`}
            >
              <span className="material-symbols-outlined text-[1.4rem]">favorite</span>
            </button>

            {/* User Avatar / Sign In */}
            {loading ? (
               /* Show nothing or a subtle placeholder while checking auth */
               <div className="w-10 h-10 rounded-full bg-emerald-100/50 animate-pulse"></div>
            ) : user ? (
               <button
                 ref={userRef}
                 type="button"
                 onClick={() => toggle("user")}
                 className={`flex items-center justify-center rounded-full border-2 transition-all overflow-hidden shadow-sm ${openMenu === "user" ? "border-primary scale-110" : "border-primary-container hover:scale-105"}`}
               >
                 <img
                   src={profile?.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${profile?.full_name || user.email || 'U'}`}
                   alt="Avatar"
                   className="w-10 h-10 object-cover pointer-events-none"
                 />
               </button>
            ) : (
              <Link href="/auth/login" className="font-headline font-semibold text-sm bg-primary text-on-primary px-5 py-2.5 rounded-xl hover:bg-primary-dim shadow-lg shadow-primary/20 transition-all">
                Sign In
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* ── Portal Dropdowns (rendered at body level, escaping header stacking context) ── */}

      {/* Notifications Dropdown */}
      <PortalDropdown anchorRef={notifsRef} show={openMenu === "notifs"}>
        <div ref={openMenu === "notifs" ? dropdownRef : undefined} className="w-64 bg-white border border-outline-variant/20 rounded-2xl shadow-2xl p-4">
          <h4 className="font-headline font-semibold text-on-surface mb-2 px-1">Notifications</h4>
          <div className="flex flex-col items-center justify-center py-8 text-on-surface-variant/60 bg-surface-container/50 rounded-xl mt-2 border border-outline-variant/10">
            <span className="material-symbols-outlined text-3xl mb-2 opacity-60">notifications_off</span>
            <p className="text-sm font-medium">No new notifications</p>
          </div>
        </div>
      </PortalDropdown>

      {/* Favorites Dropdown */}
      <PortalDropdown anchorRef={favsRef} show={openMenu === "favs"}>
        <div ref={openMenu === "favs" ? dropdownRef : undefined} className="w-64 bg-white border border-outline-variant/20 rounded-2xl shadow-2xl p-4">
          <h4 className="font-headline font-semibold text-on-surface mb-2 px-1">Saved Trips</h4>
          <div className="flex flex-col items-center justify-center py-8 text-on-surface-variant/60 bg-surface-container/50 rounded-xl mt-2 border border-outline-variant/10">
            <span className="material-symbols-outlined text-3xl mb-2 opacity-60">favorite_border</span>
            <p className="text-sm font-medium">No saved trips yet</p>
          </div>
        </div>
      </PortalDropdown>

      {/* User Profile Dropdown */}
      {user && (
        <PortalDropdown anchorRef={userRef} show={openMenu === "user"}>
          <div ref={openMenu === "user" ? dropdownRef : undefined} className="w-56 bg-white border border-outline-variant/20 rounded-xl shadow-2xl py-2 flex flex-col">
            {/* User info header */}
            <div className="px-4 py-3 border-b border-outline-variant/10">
              <p className="text-sm font-headline font-bold text-on-surface truncate">{profile?.full_name || "User"}</p>
              <p className="text-xs text-on-surface-variant truncate">{user.email}</p>
            </div>
            <Link
              href={`/profile/${user.id}`}
              onClick={() => setOpenMenu("none")}
              className="px-4 py-3 text-sm font-headline font-semibold text-on-surface hover:bg-emerald-50 transition-colors flex items-center"
            >
              <span className="material-symbols-outlined text-[1.2rem] mr-3 text-primary">person</span>
              Profile
            </Link>
            <Link
              href="/my-trips"
              onClick={() => setOpenMenu("none")}
              className="px-4 py-3 text-sm font-headline font-semibold text-on-surface hover:bg-emerald-50 transition-colors flex items-center"
            >
              <span className="material-symbols-outlined text-[1.2rem] mr-3 text-primary">luggage</span>
              My Trips
            </Link>
            <Link
              href="/create"
              onClick={() => setOpenMenu("none")}
              className="px-4 py-3 text-sm font-headline font-semibold text-on-surface hover:bg-emerald-50 transition-colors flex items-center"
            >
              <span className="material-symbols-outlined text-[1.2rem] mr-3 text-primary">add_circle</span>
              Create Trip
            </Link>
            <div className="h-px bg-outline-variant/10 my-1 w-full" />
            <button
               type="button"
               onClick={async () => {
                 await signOut();
                 setOpenMenu("none");
                 router.push('/');
               }}
               className="px-4 py-3 text-sm font-headline font-semibold text-red-600 hover:bg-red-50 transition-colors flex items-center text-left w-full"
            >
              <span className="material-symbols-outlined text-[1.2rem] mr-3">logout</span>
              Log Out
            </button>
          </div>
        </PortalDropdown>
      )}

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-white/90 backdrop-blur-2xl rounded-t-[2rem] shadow-[0_-10px_40px_rgba(46,52,51,0.06)] px-6 py-4 flex justify-between items-center pb-safe">
        {mobileNav.map((item) => {
          const isActive = pathname === item.href || (item.name === "Explore" && pathname.startsWith('/feed'));
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex flex-col items-center justify-center w-16 h-14 transition-colors ${isActive ? "text-emerald-900 bg-emerald-100/50 rounded-2xl" : "text-slate-400"
                }`}
            >
              <span className="material-symbols-outlined text-[1.5rem] mb-1" style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}>{item.icon}</span>
              <span className="text-[10px] font-medium uppercase tracking-wider">{item.name}</span>
            </Link>
          )
        })}
      </nav>
    </>
  );
}
