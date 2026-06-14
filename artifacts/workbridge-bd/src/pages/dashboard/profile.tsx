import { useState, useEffect } from "react";
import { useGetMe, useUpdateUser } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Loader2, CheckCircle, User, Briefcase, MapPin, Mail } from "lucide-react";

const DISTRICTS = [
  "Dhaka", "Gazipur", "Narayanganj", "Chattogram", "Sylhet", "Rajshahi",
  "Khulna", "Barishal", "Mymensingh", "Rangpur", "Cox's Bazar", "Bogura", "Comilla",
];

interface UserProfile {
  id: number;
  name: string;
  email: string;
  role: string;
  district?: string | null;
  skills?: string | null;
  bio?: string | null;
  company?: string | null;
  createdAt?: string;
}

export default function DashboardProfile() {
  const { user: authUser } = useAuth();
  const { data: me, isLoading } = useGetMe();
  const { mutate: updateUser, isPending: saving } = useUpdateUser();

  const profile = me as UserProfile | undefined;

  const [form, setForm] = useState({
    name: "",
    district: "",
    skills: "",
    bio: "",
    company: "",
  });
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setForm({
        name: profile.name ?? "",
        district: profile.district ?? "",
        skills: profile.skills ?? "",
        bio: profile.bio ?? "",
        company: profile.company ?? "",
      });
    }
  }, [profile]);

  const handleSave = () => {
    if (!profile?.id) return;
    setSaved(false);
    setSaveError(null);
    const body: Record<string, string> = { name: form.name };
    if (form.district) body.district = form.district;
    if (form.skills) body.skills = form.skills;
    if (form.bio) body.bio = form.bio;
    if (form.company) body.company = form.company;

    updateUser(
      { id: profile.id, data: body },
      {
        onSuccess: () => setSaved(true),
        onError: (err: unknown) => {
          const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error ?? "Failed to save. Try again.";
          setSaveError(msg);
        },
      }
    );
  };

  if (isLoading) {
    return <div className="flex justify-center py-20"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>;
  }

  if (!profile) {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground">Could not load profile. Please try again.</p>
      </div>
    );
  }

  const isJobseeker = profile.role === "jobseeker";
  const isEmployer = profile.role === "employer";

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">My Profile</h1>
        <p className="text-muted-foreground mt-1">Manage your account information and preferences.</p>
      </div>

      {/* Avatar + role */}
      <Card>
        <CardContent className="pt-5 pb-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-2xl font-bold text-primary">
              {(profile.name ?? "?")[0]?.toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-bold">{profile.name}</h2>
              <p className="text-sm text-muted-foreground">{profile.email}</p>
              <div className="flex items-center gap-2 mt-1.5">
                <Badge variant="secondary" className="capitalize">{profile.role}</Badge>
                {profile.district && (
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <MapPin className="h-3 w-3" />{profile.district}
                  </span>
                )}
              </div>
            </div>
          </div>
          {profile.createdAt && (
            <p className="text-xs text-muted-foreground mt-3">
              Member since {new Date(profile.createdAt).toLocaleDateString("en-BD", { month: "long", year: "numeric" })}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Edit form */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-base">Edit Profile</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Name */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium flex items-center gap-1.5">
              <User className="h-3.5 w-3.5" /> Full Name
            </label>
            <Input
              data-testid="input-name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your full name"
            />
          </div>

          {/* Email (read-only) */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5" /> Email Address
            </label>
            <Input value={profile.email} disabled className="opacity-60" />
            <p className="text-xs text-muted-foreground">Email cannot be changed.</p>
          </div>

          {/* District */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" /> District
            </label>
            <Select value={form.district} onValueChange={(v) => setForm({ ...form, district: v })}>
              <SelectTrigger data-testid="select-district">
                <SelectValue placeholder="Select your district" />
              </SelectTrigger>
              <SelectContent>
                {DISTRICTS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {/* Employer: company name */}
          {isEmployer && (
            <div className="space-y-1.5">
              <label className="text-sm font-medium flex items-center gap-1.5">
                <Briefcase className="h-3.5 w-3.5" /> Company Name
              </label>
              <Input
                data-testid="input-company"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                placeholder="Your company or organisation name"
              />
            </div>
          )}

          {/* Jobseeker: skills */}
          {isJobseeker && (
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Skills</label>
              <Input
                data-testid="input-skills"
                value={form.skills}
                onChange={(e) => setForm({ ...form, skills: e.target.value })}
                placeholder="e.g. React, Node.js, Data Entry, Tailoring..."
              />
              <p className="text-xs text-muted-foreground">Separate skills with commas.</p>
              {form.skills && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {form.skills.split(",").filter(Boolean).map((s) => (
                    <Badge key={s.trim()} variant="secondary" className="text-xs">{s.trim()}</Badge>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Bio */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Bio / About</label>
            <Textarea
              data-testid="textarea-bio"
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder={isJobseeker
                ? "Tell employers about yourself — your experience, goals, and what makes you a great hire."
                : "Tell job seekers about your company, culture, and what it's like to work there."
              }
              rows={4}
              className="resize-none text-sm"
            />
          </div>

          <Separator />

          {saved && (
            <div className="flex items-center gap-2 text-green-700 bg-green-50 border border-green-200 rounded-lg px-4 py-3 text-sm">
              <CheckCircle className="h-4 w-4 shrink-0" />
              Profile saved successfully!
            </div>
          )}
          {saveError && (
            <div className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-4 py-3">
              {saveError}
            </div>
          )}

          <Button
            onClick={handleSave}
            disabled={saving}
            data-testid="btn-save-profile"
            className="w-full"
          >
            {saving ? <><Loader2 className="h-4 w-4 animate-spin mr-2" />Saving...</> : "Save Profile"}
          </Button>
        </CardContent>
      </Card>

      {/* Account info */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Account Information</CardTitle>
        </CardHeader>
        <CardContent className="text-sm space-y-2.5">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Account Type</span>
            <span className="font-medium capitalize">{profile.role}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">User ID</span>
            <span className="font-mono text-xs text-muted-foreground">#{profile.id}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Status</span>
            <span className="text-green-600 font-medium flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" /> Active
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
