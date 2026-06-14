import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useListJobs, useCreateJob, useDeleteJob } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Plus, Trash2, MapPin, DollarSign, Eye, BookmarkCheck, Briefcase, X } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

function getSavedIds(): number[] {
  try { return JSON.parse(localStorage.getItem("saved_jobs") ?? "[]"); } catch { return []; }
}

const CATEGORIES = [
  "Technology", "Manufacturing & RMG", "Agriculture", "Education", "NGO & Development",
  "Media & Creative", "Administration", "Human Resources", "Overseas", "Healthcare",
];
const TYPES = ["full-time", "part-time", "remote", "contract"];
const DISTRICTS = [
  "Dhaka", "Gazipur", "Chattogram", "Sylhet", "Rajshahi", "Khulna",
  "Barishal", "Mymensingh", "Rangpur", "Cox's Bazar", "Bogura", "Comilla",
];

interface JobRow {
  id: number;
  title: string;
  company: string;
  district: string;
  category: string;
  type: string;
  salary: string;
  isFeatured: boolean;
  applicationCount: number;
  deadline?: string | null;
}

export default function DashboardJobs() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const isEmployer = user?.role === "employer";

  // Employer: their posted jobs
  const { data: postedData, isLoading: postedLoading } = useListJobs(
    { limit: 50 },
    { query: { enabled: isEmployer } }
  );
  const { mutate: createJob, isPending: creating } = useCreateJob();
  const { mutate: deleteJob, isPending: deleting } = useDeleteJob();

  // Jobseeker: saved jobs from localStorage
  const [savedIds, setSavedIds] = useState<number[]>(() => getSavedIds());
  const { data: allJobsData, isLoading: savedLoading } = useListJobs(
    { limit: 100 },
    { query: { enabled: !isEmployer } }
  );

  const [showForm, setShowForm] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [form, setForm] = useState({
    title: "", company: "", district: "", category: "", type: "",
    description: "", requirements: "", salary: "", deadline: "",
  });
  const [formError, setFormError] = useState<string | null>(null);

  // Refresh saved IDs whenever localStorage changes
  useEffect(() => {
    const onStorage = () => setSavedIds(getSavedIds());
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const handleRemoveSaved = (id: number) => {
    const next = savedIds.filter((x) => x !== id);
    localStorage.setItem("saved_jobs", JSON.stringify(next));
    setSavedIds(next);
  };

  const handlePostJob = () => {
    if (!form.title || !form.company || !form.district || !form.category || !form.type || !form.salary || !form.description) {
      setFormError("Please fill in all required fields.");
      return;
    }
    setFormError(null);
    createJob(
      { data: form },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: ["/api/jobs"] });
          setShowForm(false);
          setForm({ title: "", company: "", district: "", category: "", type: "", description: "", requirements: "", salary: "", deadline: "" });
        },
        onError: (err: unknown) => {
          const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error ?? "Failed to post job.";
          setFormError(msg);
        },
      }
    );
  };

  const handleDelete = (id: number) => {
    if (!confirm("Remove this job listing?")) return;
    setDeletingId(id);
    deleteJob(
      { id },
      {
        onSuccess: () => { qc.invalidateQueries({ queryKey: ["/api/jobs"] }); setDeletingId(null); },
        onError: () => setDeletingId(null),
      }
    );
  };

  // ── EMPLOYER VIEW ──────────────────────────────────────────────────────────
  if (isEmployer) {
    const jobs = (postedData?.jobs ?? []) as JobRow[];
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Manage Jobs</h1>
            <p className="text-muted-foreground mt-1">Post, review, and manage your job listings.</p>
          </div>
          <Button onClick={() => setShowForm((s) => !s)} data-testid="btn-post-job">
            {showForm ? <><X className="h-4 w-4 mr-1.5" />Cancel</> : <><Plus className="h-4 w-4 mr-1.5" />Post Job</>}
          </Button>
        </div>

        {/* Post job form */}
        {showForm && (
          <Card className="border-primary/20">
            <CardHeader className="pb-4"><CardTitle className="text-base">New Job Listing</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5 col-span-2">
                  <label className="text-sm font-medium">Job Title *</label>
                  <Input data-testid="input-job-title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Junior Software Developer" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Company *</label>
                  <Input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Company name" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Salary *</label>
                  <Input value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} placeholder="e.g. BDT 35,000 - 50,000/month" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">District *</label>
                  <Select value={form.district} onValueChange={(v) => setForm({ ...form, district: v })}>
                    <SelectTrigger><SelectValue placeholder="Select district" /></SelectTrigger>
                    <SelectContent>{DISTRICTS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Category *</label>
                  <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                    <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                    <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Job Type *</label>
                  <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                    <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                    <SelectContent>{TYPES.map((t) => <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Application Deadline</label>
                  <Input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
                </div>
                <div className="space-y-1.5 col-span-2">
                  <label className="text-sm font-medium">Job Description *</label>
                  <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe the role, responsibilities, and company..." rows={4} className="resize-none text-sm" />
                </div>
                <div className="space-y-1.5 col-span-2">
                  <label className="text-sm font-medium">Requirements</label>
                  <Textarea value={form.requirements} onChange={(e) => setForm({ ...form, requirements: e.target.value })} placeholder="Education, experience, skills required..." rows={3} className="resize-none text-sm" />
                </div>
              </div>
              {formError && <p className="text-sm text-destructive">{formError}</p>}
              <Button onClick={handlePostJob} disabled={creating} className="w-full">
                {creating ? <><Loader2 className="h-4 w-4 animate-spin mr-2" />Posting...</> : "Post Job Listing"}
              </Button>
            </CardContent>
          </Card>
        )}

        {postedLoading ? (
          <div className="flex justify-center py-12"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-20 bg-muted/20 rounded-xl border border-dashed border-border">
            <Briefcase className="h-12 w-12 mx-auto mb-3 text-muted-foreground/40" />
            <h3 className="font-semibold mb-1">No job listings yet</h3>
            <p className="text-sm text-muted-foreground">Click "Post Job" to create your first listing.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {jobs.map((job) => (
              <Card key={job.id}>
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-sm">{job.title}</h3>
                        {job.isFeatured && <Badge className="text-xs bg-amber-100 text-amber-800 border border-amber-200">Featured</Badge>}
                      </div>
                      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{job.district}</span>
                        <span className="flex items-center gap-1"><DollarSign className="h-3 w-3" />{job.salary}</span>
                        <span className="capitalize">{job.type}</span>
                        <span>{job.applicationCount} applicant{job.applicationCount !== 1 ? "s" : ""}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Link href={`/jobs/${job.id}`}>
                        <Button size="sm" variant="ghost" className="h-7 text-xs flex items-center gap-1">
                          <Eye className="h-3 w-3" /> View
                        </Button>
                      </Link>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 text-xs text-destructive hover:text-destructive hover:bg-destructive/10"
                        disabled={deletingId === job.id || deleting}
                        onClick={() => handleDelete(job.id)}
                        data-testid={`btn-delete-${job.id}`}
                      >
                        {deletingId === job.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3" />}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  }

  // ── JOBSEEKER: SAVED JOBS VIEW ─────────────────────────────────────────────
  const allJobs = (allJobsData?.jobs ?? []) as JobRow[];
  const savedJobs = allJobs.filter((j) => savedIds.includes(j.id));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Saved Jobs</h1>
        <p className="text-muted-foreground mt-1">
          {savedIds.length > 0 ? `${savedIds.length} job${savedIds.length !== 1 ? "s" : ""} bookmarked` : "Jobs you bookmark will appear here."}
        </p>
      </div>

      {savedLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>
      ) : savedJobs.length === 0 ? (
        <div className="text-center py-20 bg-muted/20 rounded-xl border border-dashed border-border">
          <BookmarkCheck className="h-12 w-12 mx-auto mb-3 text-muted-foreground/40" />
          <h3 className="font-semibold mb-1">No saved jobs yet</h3>
          <p className="text-sm text-muted-foreground mb-4">Browse jobs and click the bookmark icon to save them here.</p>
          <Link href="/jobs"><Button>Browse Jobs</Button></Link>
        </div>
      ) : (
        <div className="space-y-3">
          {savedJobs.map((job) => (
            <Card key={job.id}>
              <CardContent className="pt-4 pb-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm mb-1">{job.title}</h3>
                    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                      <span>{job.company}</span>
                      <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{job.district}</span>
                      <span className="flex items-center gap-1"><DollarSign className="h-3 w-3 text-green-600" />{job.salary}</span>
                      <span className="capitalize">{job.type}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Link href={`/jobs/${job.id}`}>
                      <Button size="sm" className="h-7 text-xs">View & Apply</Button>
                    </Link>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 text-xs text-muted-foreground hover:text-destructive"
                      onClick={() => handleRemoveSaved(job.id)}
                      data-testid={`btn-unsave-${job.id}`}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
