"use client";

import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Button } from "./ui/button";
import { useUser } from "@/lib/hooks/useUser";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

const COMMON_LANGUAGES = ["English", "Spanish", "French", "German", "Mandarin", "Hindi", "Arabic", "Portuguese"];

export function OnboardingModal() {
  const { user, profile, loading, supabase } = useUser();
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form states
  const [homeCity, setHomeCity] = useState("");
  const [bio, setBio] = useState("");
  const [languages, setLanguages] = useState<string[]>([]);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  useEffect(() => {
    if (!loading && user && profile) {
      if (!profile.home_city) {
        setOpen(true);
      } else {
        setOpen(false);
      }
    }
  }, [loading, user, profile]);

  if (loading || !user || !profile) return null;

  const toggleLanguage = (lang: string) => {
    setLanguages((prev) =>
      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang]
    );
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setAvatarFile(e.target.files[0]);
    }
  };

  const handleSubmit = async () => {
    if (!homeCity.trim()) {
      toast.error("Home city is required.");
      return;
    }

    setIsSubmitting(true);

    let avatar_url = profile.avatar_url;

    if (avatarFile) {
      const fileExt = avatarFile.name.split(".").pop();
      const fileName = `${user.id}-${Math.random()}.${fileExt}`;
      const { data, error } = await supabase.storage
        .from("avatars")
        .upload(fileName, avatarFile);

      if (error) {
        toast.error(`Avatar upload failed: ${error.message}`);
        setIsSubmitting(false);
        return;
      }

      if (data) {
        const { data: publicUrlData } = supabase.storage
          .from("avatars")
          .getPublicUrl(fileName);
        avatar_url = publicUrlData.publicUrl;
      }
    }

    const { error } = await supabase
      .from("profiles")
      .update({
        home_city: homeCity,
        bio: bio,
        languages: languages,
        avatar_url: avatar_url,
      })
      .eq("id", user.id);

    setIsSubmitting(false);

    if (error) {
      toast.error(`Update failed: ${error.message}`);
    } else {
      toast.success("Profile updated successfully!");
      setOpen(false);
      window.location.reload(); // Refresh to update hook states easily
    }
  };

  return (
    <Dialog open={open} onOpenChange={(val) => {
        // Force them to complete it!
        if (!val && profile.home_city) setOpen(false);
    }}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Complete Your Profile</DialogTitle>
          <DialogDescription>
            Just a few more details to help other travelers connect with you.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="homeCity">Home City <span className="text-destructive">*</span></Label>
            <Input
              id="homeCity"
              value={homeCity}
              onChange={(e) => setHomeCity(e.target.value)}
              placeholder="e.g. New York, USA"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="bio">Short Bio</Label>
            <Textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell others a bit about your travel style..."
              maxLength={300}
            />
          </div>

          <div className="space-y-2">
            <Label>Languages Spoken</Label>
            <div className="flex flex-wrap gap-2">
              {COMMON_LANGUAGES.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => toggleLanguage(lang)}
                  className={`px-3 py-1 text-xs rounded-full border transition-all ${
                    languages.includes(lang)
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-surface-container-high border-transparent text-secondary hover:border-primary/50"
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="avatar">Profile Avatar</Label>
            <Input id="avatar" type="file" accept="image/*" onChange={handleAvatarChange} />
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleSubmit} disabled={isSubmitting} className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold">
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save & Continue
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
