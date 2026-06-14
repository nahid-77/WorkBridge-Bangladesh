import { useState, useRef } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

interface JobRecommendation {
  jobId: number;
  title: string;
  company: string;
  district: string;
  category: string;
  type: string;
  salary: string;
  matchScore: number;
  matchLabel: string;
  reasoning: string;
  keyStrengths: string[];
  gaps: string[];
}

interface RecommendationResult {
  summary: string;
  recommendations: JobRecommendation[];
  topSkills: string[];
  suggestedCategories: string[];
}

const SCORE_COLOR: Record<string, string> = {
  Excellent: "bg-green-100 text-green-800 border-green-200",
  Strong: "bg-emerald-100 text-emerald-800 border-emerald-200",
  Good: "bg-blue-100 text-blue-800 border-blue-200",
  Fair: "bg-amber-100 text-amber-800 border-amber-200",
  Low: "bg-gray-100 text-gray-600 border-gray-200",
};

const SCORE_BAR_COLOR: Record<string, string> = {
  Excellent: "bg-green-500",
  Strong: "bg-emerald-500",
  Good: "bg-blue-500",
  Fair: "bg-amber-500",
  Low: "bg-gray-400",
};

export default function FindJobs() {
  const [mode, setMode] = useState<"text" | "file">("text");
  const [profileText, setProfileText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RecommendationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      if (f.type !== "application/pdf" && !f.name.endsWith(".pdf")) {
        setError("Please upload a PDF file.");
        return;
      }
      setFile(f);
      setError(null);
    }
  };

  const handleSubmit = async () => {
    if (mode === "text" && profileText.trim().length < 30) {
      setError("Please describe your profile in at least 30 characters.");
      return;
    }
    if (mode === "file" && !file) {
      setError("Please upload a PDF resume.");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      let response: Response;

      if (mode === "file" && file) {
        const form = new FormData();
        form.append("resume", file);
        response = await fetch(`${BASE}/api/ai/recommendations`, {
          method: "POST",
          headers: {
            ...(localStorage.getItem("workbridge_token")
              ? { Authorization: `Bearer ${localStorage.getItem("workbridge_token")}` }
              : {}),
          },
          body: form,
        });
      } else {
        response = await fetch(`${BASE}/api/ai/recommendations`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(localStorage.getItem("workbridge_token")
              ? { Authorization: `Bearer ${localStorage.getItem("workbridge_token")}` }
              : {}),
          },
          body: JSON.stringify({ profileText: profileText.trim() }),
        });
      }

      if (!response.ok) {
        const err = await response.json().catch(() => ({ error: "Unknown error" }));
        throw new Error(err.error || `Request failed: ${response.status}`);
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setError(null);
    setFile(null);
    setProfileText("");
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero banner */}
      <div className="bg-primary text-primary-foreground py-14 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-1.5 text-sm font-medium mb-5">
            <span className="w-2 h-2 rounded-full bg-green-300 animate-pulse" />
            Powered by Gemini AI
          </div>
          <h1 className="text-4xl font-bold mb-4 tracking-tight">AI Job Finder</h1>
          <p className="text-lg text-primary-foreground/80 max-w-xl mx-auto">
            Describe your skills and experience, or upload your resume. Our AI matches you to live job listings across Bangladesh and explains exactly why each role fits.
          </p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-10">

        {!result ? (
          <Card className="shadow-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-semibold">Your Profile</CardTitle>
              {/* Mode toggle */}
              <div className="flex gap-2 mt-2">
                <button
                  onClick={() => { setMode("text"); setError(null); }}
                  data-testid="btn-mode-text"
                  className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium border transition-all ${
                    mode === "text"
                      ? "bg-primary text-primary-foreground border-primary shadow-sm"
                      : "bg-background text-muted-foreground border-border hover:border-primary/40"
                  }`}
                >
                  Describe yourself
                </button>
                <button
                  onClick={() => { setMode("file"); setError(null); }}
                  data-testid="btn-mode-file"
                  className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium border transition-all ${
                    mode === "file"
                      ? "bg-primary text-primary-foreground border-primary shadow-sm"
                      : "bg-background text-muted-foreground border-border hover:border-primary/40"
                  }`}
                >
                  Upload Resume (PDF)
                </button>
              </div>
            </CardHeader>

            <CardContent className="space-y-5">
              {mode === "text" ? (
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">
                    Skills, experience, and career goals
                  </label>
                  <Textarea
                    data-testid="textarea-profile"
                    placeholder={`Example:\n\nI am a BSc Computer Science graduate from BUET with 2 years of experience in React and Node.js. I have built 3 web projects and one mobile app using Flutter. I am looking for a junior to mid-level software developer role in Dhaka. I am also open to remote work.`}
                    value={profileText}
                    onChange={(e) => setProfileText(e.target.value)}
                    rows={9}
                    className="resize-none text-sm leading-relaxed"
                  />
                  <p className="text-xs text-muted-foreground">
                    Include your education, skills, district preference, years of experience, and job type preference for the best results.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <label className="text-sm font-medium text-foreground">Upload your CV or Resume (PDF only)</label>
                  <div
                    onClick={() => fileRef.current?.click()}
                    data-testid="dropzone-resume"
                    className={`relative flex flex-col items-center justify-center gap-3 border-2 border-dashed rounded-xl p-10 cursor-pointer transition-colors ${
                      file ? "border-primary/60 bg-primary/5" : "border-border hover:border-primary/40 hover:bg-muted/30"
                    }`}
                  >
                    <input
                      ref={fileRef}
                      type="file"
                      accept="application/pdf,.pdf"
                      className="hidden"
                      onChange={handleFileChange}
                      data-testid="input-resume-file"
                    />
                    {file ? (
                      <>
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                          <svg className="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                        <div className="text-center">
                          <p className="font-medium text-sm text-foreground">{file.name}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{(file.size / 1024).toFixed(0)} KB — click to change</p>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                          <svg className="w-6 h-6 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                          </svg>
                        </div>
                        <div className="text-center">
                          <p className="font-medium text-sm">Click to upload your PDF resume</p>
                          <p className="text-xs text-muted-foreground mt-0.5">PDF files up to 5 MB</p>
                        </div>
                      </>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Your resume is sent securely to our AI — never stored on our servers.
                  </p>
                </div>
              )}

              {error && (
                <div className="rounded-lg bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">
                  {error}
                </div>
              )}

              <Button
                onClick={handleSubmit}
                disabled={loading}
                data-testid="btn-find-jobs"
                className="w-full h-12 text-base font-semibold"
                size="lg"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Analyzing your profile...
                  </span>
                ) : (
                  "Find My Best Jobs"
                )}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {/* AI summary */}
            <Card className="border-primary/20 bg-primary/5 shadow-sm">
              <CardContent className="pt-5 pb-5">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-primary/15 flex items-center justify-center shrink-0 mt-0.5">
                    <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-primary mb-1">AI Analysis</p>
                    <p className="text-sm text-foreground/80 leading-relaxed">{result.summary}</p>
                    {result.topSkills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {result.topSkills.map((skill) => (
                          <span key={skill} className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium border border-primary/20">
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recommendations header */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">
                  {result.recommendations.length} Matched Jobs
                </h2>
                <p className="text-sm text-muted-foreground mt-0.5">Ranked by AI compatibility score</p>
              </div>
              <Button variant="outline" size="sm" onClick={handleReset} data-testid="btn-reset">
                Search Again
              </Button>
            </div>

            {/* Job cards */}
            <div className="space-y-4">
              {result.recommendations.map((job, idx) => (
                <Card key={job.jobId} className="shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="pt-5 pb-5">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center shrink-0 text-sm font-bold text-muted-foreground">
                          #{idx + 1}
                        </div>
                        <div>
                          <h3 className="font-bold text-base leading-tight">{job.title}</h3>
                          <p className="text-sm text-muted-foreground">{job.company}</p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full border ${SCORE_COLOR[job.matchLabel] ?? SCORE_COLOR.Fair}`}>
                          {job.matchLabel} Match
                        </span>
                        <p className="text-xs text-muted-foreground mt-1">{job.matchScore}% fit</p>
                      </div>
                    </div>

                    {/* Match bar */}
                    <div className="w-full bg-muted rounded-full h-1.5 mb-4">
                      <div
                        className={`h-1.5 rounded-full transition-all ${SCORE_BAR_COLOR[job.matchLabel] ?? "bg-gray-400"}`}
                        style={{ width: `${job.matchScore}%` }}
                      />
                    </div>

                    <div className="flex flex-wrap gap-2 text-xs text-muted-foreground mb-4">
                      <span className="flex items-center gap-1">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                        {job.district}
                      </span>
                      <span className="flex items-center gap-1">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0H8m8 0a2 2 0 012 2v6a2 2 0 01-2 2H8a2 2 0 01-2-2V8a2 2 0 012-2" /></svg>
                        {job.type}
                      </span>
                      <span className="flex items-center gap-1">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        {job.salary}
                      </span>
                    </div>

                    {/* AI reasoning */}
                    <p className="text-sm text-foreground/80 leading-relaxed mb-4">{job.reasoning}</p>

                    {(job.keyStrengths.length > 0 || job.gaps.length > 0) && (
                      <div className="grid grid-cols-2 gap-3 mb-4">
                        {job.keyStrengths.length > 0 && (
                          <div>
                            <p className="text-xs font-semibold text-green-700 mb-1.5">Why you match</p>
                            <ul className="space-y-1">
                              {job.keyStrengths.map((s) => (
                                <li key={s} className="text-xs text-foreground/70 flex items-start gap-1.5">
                                  <span className="text-green-500 mt-0.5">+</span>{s}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {job.gaps.length > 0 && (
                          <div>
                            <p className="text-xs font-semibold text-amber-700 mb-1.5">Gaps to address</p>
                            <ul className="space-y-1">
                              {job.gaps.map((g) => (
                                <li key={g} className="text-xs text-foreground/70 flex items-start gap-1.5">
                                  <span className="text-amber-500 mt-0.5">-</span>{g}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}

                    <Separator className="mb-4" />

                    <div className="flex gap-2">
                      <Link href={`/jobs/${job.jobId}`} className="flex-1">
                        <Button className="w-full" size="sm" data-testid={`btn-view-job-${job.jobId}`}>
                          View Job
                        </Button>
                      </Link>
                      <Link href={`/jobs/${job.jobId}`}>
                        <Button variant="outline" size="sm" data-testid={`btn-apply-job-${job.jobId}`}>
                          Apply Now
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {result.suggestedCategories.length > 0 && (
              <Card className="bg-muted/30">
                <CardContent className="pt-4 pb-4">
                  <p className="text-sm font-semibold mb-2">Also explore these categories</p>
                  <div className="flex flex-wrap gap-2">
                    {result.suggestedCategories.map((cat) => (
                      <Link key={cat} href={`/jobs?category=${encodeURIComponent(cat)}`}>
                        <Badge variant="secondary" className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors">
                          {cat}
                        </Badge>
                      </Link>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Loading skeleton */}
        {loading && (
          <div className="space-y-4 mt-4">
            <div className="text-center py-4">
              <p className="text-sm text-muted-foreground">Gemini is analyzing your profile against {12} live jobs...</p>
            </div>
            {[1, 2, 3].map((i) => (
              <Card key={i} className="shadow-sm">
                <CardContent className="pt-5 pb-5 space-y-3">
                  <div className="flex items-center gap-3">
                    <Skeleton className="w-9 h-9 rounded-full" />
                    <div className="flex-1">
                      <Skeleton className="h-4 w-40 mb-1.5" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                    <Skeleton className="h-6 w-24 rounded-full" />
                  </div>
                  <Skeleton className="h-1.5 w-full rounded-full" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-3/4" />
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
