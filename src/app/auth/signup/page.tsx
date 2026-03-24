"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const update = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: "" }));
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (formData.fullName.trim().length < 2) errs.fullName = "Full name must be at least 2 characters";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) errs.email = "Please enter a valid email address";
    if (formData.password.length < 6) errs.password = "Password must be at least 6 characters";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setIsLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email: formData.email,
      password: formData.password,
      options: {
        data: {
          full_name: formData.fullName,
        }
      }
    });

    setIsLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Account created successfully!");
    if (data.session) {
      router.push("/feed");
    } else {
      toast.info("Please check your email to verify your account.");
    }
  }

  async function signupWithGoogle() {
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
    <div className="bg-surface font-body text-on-surface antialiased min-h-screen flex flex-col items-center justify-center p-4">
      {/* Background decorations */}
      <div className="fixed top-0 right-0 -z-10 w-full h-full overflow-hidden pointer-events-none opacity-40">
        <div className="absolute -top-24 -right-24 w-[600px] h-[600px] bg-primary-container rounded-full blur-3xl mix-blend-multiply"></div>
        <div className="absolute top-1/2 -left-32 w-96 h-96 bg-tertiary-container rounded-full blur-3xl mix-blend-multiply opacity-30"></div>
      </div>

      {/* Main Content */}
      <main className="w-full max-w-[1120px] grid grid-cols-1 md:grid-cols-2 bg-surface-container-lowest rounded-[2rem] shadow-[0_20px_40px_rgba(46,52,51,0.04)] overflow-hidden">
        {/* Left Side: Brand & Visual */}
        <div className="hidden md:flex flex-col justify-between p-12 bg-primary relative overflow-hidden">
          <div className="absolute inset-0 bg-primary-dim opacity-20 pointer-events-none"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-12">
              <span className="material-symbols-outlined text-primary-container text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>travel_explore</span>
              <span className="font-headline text-3xl font-extrabold tracking-tight text-on-primary">WanderMatch</span>
            </div>
            <h2 className="font-headline text-4xl font-bold text-on-primary leading-tight mb-6">
              Your journey to stillness starts here.
            </h2>
            <p className="text-primary-container text-lg max-w-sm">
              Connect with curated retreats and mindful travelers across the globe.
            </p>
          </div>
          <div className="relative z-10 mt-12 rounded-xl overflow-hidden aspect-[4/3]">
            <img
              className="w-full h-full object-cover"
              src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80"
              alt="Calm mountain landscape"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-primary/60 to-transparent"></div>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="p-8 md:p-16 flex flex-col justify-center">
          {/* Mobile Brand Logo */}
          <div className="md:hidden flex items-center gap-2 mb-8">
            <span className="material-symbols-outlined text-primary text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>travel_explore</span>
            <span className="font-headline text-2xl font-bold tracking-tight text-primary">WanderMatch</span>
          </div>

          <div className="mb-10">
            <h1 className="font-headline text-3xl font-bold text-on-surface tracking-tight mb-2">Create your account</h1>
            <p className="text-on-surface-variant">Enter your details to begin your curated experience.</p>
          </div>

          <form onSubmit={onSubmit} className="space-y-6">
            {/* Full Name */}
            <div className="space-y-2">
              <label className="block font-label text-sm font-medium text-on-surface-variant px-1" htmlFor="name">Full Name</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline-variant text-xl">person</span>
                <input
                  id="name"
                  type="text"
                  placeholder="John Doe"
                  value={formData.fullName}
                  onChange={(e) => update("fullName", e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 bg-surface-container-high border-none rounded-xl focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-highest transition-all text-on-surface placeholder:text-outline outline-none"
                />
              </div>
              {errors.fullName && <p className="text-xs text-red-600 px-1">{errors.fullName}</p>}
            </div>

            {/* Email */}
            <div className="space-y-2">
              <label className="block font-label text-sm font-medium text-on-surface-variant px-1" htmlFor="signup-email">Email Address</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline-variant text-xl">mail</span>
                <input
                  id="signup-email"
                  type="email"
                  placeholder="name@example.com"
                  value={formData.email}
                  onChange={(e) => update("email", e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 bg-surface-container-high border-none rounded-xl focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-highest transition-all text-on-surface placeholder:text-outline outline-none"
                />
              </div>
              {errors.email && <p className="text-xs text-red-600 px-1">{errors.email}</p>}
            </div>

            {/* Password */}
            <div className="space-y-2">
              <label className="block font-label text-sm font-medium text-on-surface-variant px-1" htmlFor="signup-password">Password</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline-variant text-xl">lock</span>
                <input
                  id="signup-password"
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => update("password", e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 bg-surface-container-high border-none rounded-xl focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-highest transition-all text-on-surface placeholder:text-outline outline-none"
                />
              </div>
              {errors.password && <p className="text-xs text-red-600 px-1">{errors.password}</p>}
            </div>

            <button
              type="submit"
              disabled={isLoading || isGoogleLoading}
              className="w-full bg-primary text-on-primary font-semibold py-4 rounded-xl hover:bg-primary-dim active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isLoading && (
                <svg className="animate-spin h-4 w-4 text-on-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              )}
              Create Account
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-surface-container-high"></span>
            </div>
            <div className="relative flex justify-center text-xs uppercase tracking-widest text-outline">
              <span className="bg-surface-container-lowest px-4">Or continue with</span>
            </div>
          </div>

          {/* Google */}
          <button
            type="button"
            disabled={isLoading || isGoogleLoading}
            onClick={signupWithGoogle}
            className="w-full bg-surface-container-low text-on-surface border border-outline-variant/15 font-medium py-3.5 rounded-xl hover:bg-surface-container-high transition-colors flex items-center justify-center gap-3 disabled:opacity-50"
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
            Continue with Google
          </button>

          {/* Login Link */}
          <p className="mt-8 text-center text-on-surface-variant font-label text-sm">
            Already have an account?
            <Link className="text-primary font-semibold hover:underline decoration-primary/30 underline-offset-4 ml-1" href="/auth/login">
              Log in
            </Link>
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-12 text-center text-outline text-xs max-w-sm px-6">
        By creating an account, you agree to our{" "}
        <a className="underline" href="#">Terms of Service</a> and{" "}
        <a className="underline" href="#">Privacy Policy</a>.
      </footer>
    </div>
  );
}
