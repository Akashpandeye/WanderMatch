"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/feed";
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = "Please enter a valid email address";
    if (password.length < 6) errs.password = "Password must be at least 6 characters";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setIsLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setIsLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Welcome back!");
    router.push(nextPath);
  }

  async function loginWithGoogle() {
    setIsGoogleLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) {
      toast.error(error.message);
      setIsGoogleLoading(false);
    }
  }

  return (
    <div className="bg-surface font-body text-on-surface min-h-screen flex items-center justify-center p-4 md:p-8">
      <main className="w-full max-w-[1100px] grid grid-cols-1 md:grid-cols-2 bg-surface-container-lowest rounded-xl overflow-hidden shadow-[0_20px_40px_rgba(46,52,51,0.04)] min-h-[700px]">
        {/* Left Side: Visual */}
        <div className="hidden md:block relative bg-surface-container-low overflow-hidden">
          <div className="absolute inset-0 sage-glow opacity-10"></div>
          <div className="absolute inset-0 flex flex-col justify-end p-12 z-10">
            <div className="mb-8">
              <span className="inline-block px-3 py-1 bg-tertiary-container text-on-tertiary-container text-[10px] font-semibold uppercase tracking-widest rounded-full mb-4">
                Peace-of-Mind badge
              </span>
              <h2 className="font-headline text-4xl font-extrabold tracking-tight text-on-surface leading-tight">
                Find your next <br />
                <span className="text-primary italic">serene</span> escape.
              </h2>
            </div>
            <p className="text-on-surface-variant max-w-xs leading-relaxed font-light">
              Join a community of travelers looking for authentic experiences and curated stays.
            </p>
          </div>
          <img
            alt="Serene Landscape"
            className="absolute inset-0 w-full h-full object-cover opacity-80 mix-blend-multiply"
            src="https://images.unsplash.com/photo-1439066615861-d1af74d74000?w=800&q=80"
          />
        </div>

        {/* Right Side: Login Form */}
        <div className="flex flex-col justify-center px-8 py-12 md:px-16 lg:px-20 bg-surface-container-lowest">
          {/* Brand Logo */}
          <div className="mb-12">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg sage-glow flex items-center justify-center">
                <span className="material-symbols-outlined text-surface text-lg">travel_explore</span>
              </div>
              <span className="font-headline text-2xl font-bold text-primary tracking-tight">WanderMatch</span>
            </div>
          </div>

          {/* Welcome */}
          <div className="mb-8">
            <h1 className="font-headline text-3xl font-extrabold text-on-surface tracking-tight mb-2">Welcome back</h1>
            <p className="text-on-surface-variant text-sm">Please enter your details to access your sanctuary.</p>
          </div>

          {/* Google OAuth */}
          <button
            type="button"
            disabled={isLoading || isGoogleLoading}
            onClick={loginWithGoogle}
            className="w-full flex items-center justify-center gap-3 py-3 px-4 bg-surface-container-lowest border border-outline-variant/20 rounded-xl hover:bg-surface-container-low transition-colors duration-300 disabled:opacity-50"
          >
            {isGoogleLoading ? (
              <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"></path>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"></path>
              </svg>
            )}
            <span className="text-on-surface-variant font-medium text-sm">Continue with Google</span>
          </button>

          {/* Divider */}
          <div className="flex items-center my-8">
            <div className="flex-grow h-px bg-outline-variant/15"></div>
            <span className="px-4 text-[10px] text-outline font-semibold uppercase tracking-[0.2em]">or use email</span>
            <div className="flex-grow h-px bg-outline-variant/15"></div>
          </div>

          {/* Login Form */}
          <form onSubmit={onSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider ml-1" htmlFor="login-email">
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                placeholder="hello@wander.com"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setErrors(prev => ({ ...prev, email: "" })); }}
                className="w-full px-5 py-3.5 bg-surface-container-high border-none rounded-xl text-on-surface placeholder:text-outline/60 focus:ring-2 focus:ring-primary/20 transition-all outline-none text-sm"
              />
              {errors.email && <p className="text-xs text-red-600 ml-1">{errors.email}</p>}
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center ml-1">
                <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider" htmlFor="login-password">
                  Password
                </label>
                <a className="text-[11px] font-semibold text-primary hover:text-primary-dim transition-colors" href="#">
                  Forgot password?
                </a>
              </div>
              <input
                id="login-password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setErrors(prev => ({ ...prev, password: "" })); }}
                className="w-full px-5 py-3.5 bg-surface-container-high border-none rounded-xl text-on-surface placeholder:text-outline/60 focus:ring-2 focus:ring-primary/20 transition-all outline-none text-sm"
              />
              {errors.password && <p className="text-xs text-red-600 ml-1">{errors.password}</p>}
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={isLoading || isGoogleLoading}
                className="w-full py-4 bg-primary text-on-primary font-bold text-sm rounded-xl shadow-[0_10px_20px_rgba(76,101,87,0.1)] hover:bg-primary-dim active:scale-[0.98] transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isLoading && (
                  <svg className="animate-spin h-4 w-4 text-on-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                )}
                Sign In to Your Sanctuary
              </button>
            </div>
          </form>

          {/* Sign Up Link */}
          <div className="mt-10 text-center">
            <p className="text-sm text-on-surface-variant">
              Don&apos;t have an account?
              <Link className="text-primary font-bold hover:underline underline-offset-4 ml-1" href="/auth/signup">
                Start your journey
              </Link>
            </p>
          </div>
        </div>
      </main>

      {/* Background blurs */}
      <div className="fixed top-0 right-0 -z-10 w-[40vw] h-[40vw] rounded-full blur-[120px] bg-primary/5 -mr-[20vw] -mt-[10vw]"></div>
      <div className="fixed bottom-0 left-0 -z-10 w-[30vw] h-[30vw] rounded-full blur-[100px] bg-tertiary/5 -ml-[15vw] -mb-[10vw]"></div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
