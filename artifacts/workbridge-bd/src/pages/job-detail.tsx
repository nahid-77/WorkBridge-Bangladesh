import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useGetJob, useCreateApplication } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Loader2, MapPin, Briefcase, Calendar, DollarSign, Building2, BookmarkIcon, BookmarkCheck, ArrowLeft, CheckCircle } from "lucide-react";

function useSavedJobs() {
  const getIds = () => {
    try { return JSON.parse(localStorage.getItem("saved_jobs") ?? "[]") as number[]; } catch { return []; }
  };
  const toggle = (id: number) => {
    const ids = getIds();
    const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
    localStorage.setItem("saved_jobs", JSON.stringify(next));
  };
  return { getIds, toggle };
}

export default function JobDetail({ id }: { id: string }) {
  const jobId = parseInt(id, 10);
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { getIds, toggle } = useSavedJobs();
  const [saved, setSaved] = useState(() => getIds().includes(jobId));
  const [showApply, setShowApply] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [applied, setApplied] = useState(false);
  const [applyError, setApplyError] = useState<string | null>(null);

  const { data: job, isLoading, isError } = useGetJob(jobId);
  const { mutate: createApplication, isPending: applying } = useCreateApplication();

  const handleSave = () => {
    toggle(jobId);
    setSaved((s) => !s);
  };

  const handleApply = () => {
    if (!user) { setLocation("/login"); return; }
    if (user.role === "employer") return;
    setShowApply(true);
  };

  const submitApplication = () => {
    setApplyError(null);
    if (coverLetter.trim().length < 20) {
      setApplyError("Please write at least 20 characters in your cover letter.");
      return;
    }
    createApplication(
      { data: { jobId, coverLetter } },
      {
        onSuccess: () => { setApplied(true); setShowApply(false); },
        onError: (err: unknown) => {
          const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error ?? "Failed to submit. Please try again.";
          setApplyError(msg);
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isError || !job) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold mb-2">Job Not Found</h2>
        <p className="text-muted-foreground mb-6">This listing may have been removed or does not exist.</p>
        <Link href="/jobs"><Button>Browse All Jobs</Button></Link>
      </div>
    );
  }

  const typeColors: Record<string, string> = {
    "full-time": "bg-green-100 text-green-800",
    "part-time": "bg-blue-100 text-blue-800",
    "remote": "bg-violet-100 text-violet-800",
    "contract": "bg-amber-100 text-amber-800",
    "overseas": "bg-sky-100 text-sky-800",
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Back */}
      <Link href="/jobs" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <ArrowLeft className="h-4 w-4" /> Back to Jobs
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header card */}
          <Card>
            <CardContent className="pt-6 pb-6">
              {job.isFeatured && (
                <span className="inline-block text-xs font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200 mb-3">
                  ⭐ Featured
                </span>
              )}
              <h1 className="text-2xl font-bold mb-1">{job.title}</h1>
              <div className="flex items-center gap-2 text-muted-foreground mb-4">
                <Building2 className="h-4 w-4" />
                <span className="font-medium">{job.company}</span>
              </div>

              <div className="flex flex-wrap gap-3 text-sm mb-5">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  {job.district}
                </div>
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Briefcase className="h-4 w-4" />
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${typeColors[job.type] ?? "bg-gray-100 text-gray-700"}`}>
                    {job.type}
                  </span>
                </div>
                {job.deadline && (
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    Deadline: {job.deadline}
                  </div>
                )}
                <div className="flex items-center gap-1.5">
                  <DollarSign className="h-4 w-4 text-green-600" />
                  <span className="font-semibold text-green-700">{job.salary}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>{job.applicationCount ?? 0} applicant{(job.applicationCount ?? 0) !== 1 ? "s" : ""}</span>
                <span>•</span>
                <Badge variant="secondary" className="text-xs">{job.category}</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Description */}
          <Card>
            <CardContent className="pt-6 pb-6">
              <h2 className="text-lg font-semibold mb-3">Job Description</h2>
              <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap">{job.description}</p>

              {job.requirements && (
                <>
                  <Separator className="my-5" />
                  <h2 className="text-lg font-semibold mb-3">Requirements</h2>
                  <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap">{job.requirements}</p>
                </>
              )}
            </CardContent>
          </Card>

          {/* Success banner */}
          {applied && (
            <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-xl p-4">
              <CheckCircle className="h-5 w-5 text-green-600 shrink-0" />
              <div>
                <p className="font-semibold text-green-800 text-sm">Application submitted!</p>
                <p className="text-xs text-green-700">The employer will review your application and be in touch.</p>
              </div>
            </div>
          )}

          {/* Apply form */}
          {showApply && !applied && (
            <Card className="border-primary/30">
              <CardContent className="pt-5 pb-5">
                <h3 className="font-semibold mb-3">Write a Cover Letter</h3>
                <Textarea
                  data-testid="textarea-cover-letter"
                  placeholder="Tell the employer why you're a great fit for this role..."
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  rows={6}
                  className="resize-none text-sm mb-3"
                />
                {applyError && (
                  <p className="text-xs text-destructive mb-3">{applyError}</p>
                )}
                <div className="flex gap-2">
                  <Button onClick={submitApplication} disabled={applying} data-testid="btn-submit-application">
                    {applying ? <><Loader2 className="h-4 w-4 animate-spin mr-2" />Submitting...</> : "Submit Application"}
                  </Button>
                  <Button variant="ghost" onClick={() => setShowApply(false)}>Cancel</Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Action buttons */}
          <Card>
            <CardContent className="pt-5 pb-5 space-y-3">
              {!applied ? (
                <>
                  {(!user || user.role === "jobseeker") && (
                    <Button
                      className="w-full"
                      onClick={handleApply}
                      disabled={showApply}
                      data-testid="btn-apply"
                    >
                      Apply Now
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    className="w-full flex items-center gap-2"
                    onClick={handleSave}
                    data-testid="btn-save-job"
                  >
                    {saved ? (
                      <><BookmarkCheck className="h-4 w-4 text-primary" /> Saved</>
                    ) : (
                      <><BookmarkIcon className="h-4 w-4" /> Save Job</>
                    )}
                  </Button>
                  {!user && (
                    <p className="text-xs text-muted-foreground text-center">
                      <Link href="/login" className="text-primary hover:underline">Log in</Link> to apply
                    </p>
                  )}
                </>
              ) : (
                <div className="text-center py-2">
                  <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-green-700">Applied!</p>
                  <Link href="/dashboard/applications">
                    <Button variant="link" size="sm" className="mt-1">View my applications</Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Job snapshot */}
          <Card>
            <CardContent className="pt-5 pb-5 space-y-3 text-sm">
              <h3 className="font-semibold text-base">Job Snapshot</h3>
              <Separator />
              <div className="space-y-2.5">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Salary</span>
                  <span className="font-medium text-green-700 text-right text-xs">{job.salary}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Location</span>
                  <span className="font-medium">{job.district}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Type</span>
                  <span className="font-medium capitalize">{job.type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Category</span>
                  <span className="font-medium">{job.category}</span>
                </div>
                {job.deadline && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Deadline</span>
                    <span className="font-medium">{job.deadline}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Applicants</span>
                  <span className="font-medium">{job.applicationCount ?? 0}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* AI finder promo */}
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="pt-4 pb-4 text-center">
              <p className="text-xs font-semibold text-primary mb-1">Not sure this is the right fit?</p>
              <p className="text-xs text-muted-foreground mb-3">Let AI match you to the best jobs for your profile.</p>
              <Link href="/find-jobs">
                <Button size="sm" variant="outline" className="w-full text-xs">Try AI Job Finder</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
