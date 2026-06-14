import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

interface RoadmapPhase {
  phase: number;
  title: string;
  duration: string;
  skills: string[];
  courses: Array<{ name: string; platform: string; cost: string }>;
  milestone: string;
  outcome: string;
}

interface RoadmapResult {
  summary: string;
  targetRole: string;
  totalDuration: string;
  currentLevel: string;
  phases: RoadmapPhase[];
  missingSkills: string[];
  strongSkills: string[];
  salaryProjection: string;
}

const EDUCATION_LEVELS = ["SSC", "HSC", "Diploma", "BSc/BA", "MSc/MA", "PhD", "No formal education"];
const TIMELINES = ["3 months", "6 months", "12 months", "18 months", "24 months"];
const DISTRICTS_BD = [
  "Dhaka", "Gazipur", "Chattogram", "Rajshahi", "Khulna", "Sylhet", "Barishal",
  "Mymensingh", "Rangpur", "Bogura", "Comilla", "Cox's Bazar", "Any district"
];

const PHASE_COLORS = [
  "border-l-blue-500 bg-blue-50/50",
  "border-l-violet-500 bg-violet-50/50",
  "border-l-green-500 bg-green-50/50",
  "border-l-amber-500 bg-amber-50/50",
  "border-l-rose-500 bg-rose-50/50",
];
const PHASE_BADGE_COLORS = [
  "bg-blue-100 text-blue-700",
  "bg-violet-100 text-violet-700",
  "bg-green-100 text-green-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
];

export default function SkillRoadmap() {
  const [form, setForm] = useState({
    skills: "",
    education: "",
    goal: "",
    district: "",
    months: "6 months",
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RoadmapResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

  const handleSubmit = async () => {
    if (!form.skills.trim() || !form.goal.trim()) {
      setError("Please fill in your current skills and career goal.");
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(`${BASE}/api/ai/skill-roadmap`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(localStorage.getItem("workbridge_token")
            ? { Authorization: `Bearer ${localStorage.getItem("workbridge_token")}` }
            : {}),
        },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Request failed" }));
        throw new Error(err.error || "Request failed");
      }
      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">AI Skill Development Roadmap</h1>
        <p className="text-muted-foreground mt-1.5">
          Tell us where you are and where you want to go — Gemini AI builds your personalized, phased learning plan.
        </p>
      </div>

      {!result ? (
        <Card className="shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold">Build My Roadmap</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Your current skills</label>
              <Textarea
                data-testid="input-skills"
                placeholder="e.g. Microsoft Word, basic Excel, 2 years data entry experience, SSC in Commerce..."
                value={form.skills}
                onChange={(e) => setForm({ ...form, skills: e.target.value })}
                rows={4}
                className="resize-none text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Education level</label>
                <Select value={form.education} onValueChange={(v) => setForm({ ...form, education: v })}>
                  <SelectTrigger data-testid="select-education">
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    {EDUCATION_LEVELS.map((l) => (
                      <SelectItem key={l} value={l}>{l}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">District</label>
                <Select value={form.district} onValueChange={(v) => setForm({ ...form, district: v })}>
                  <SelectTrigger data-testid="select-district">
                    <SelectValue placeholder="Select district" />
                  </SelectTrigger>
                  <SelectContent>
                    {DISTRICTS_BD.map((d) => (
                      <SelectItem key={d} value={d}>{d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Career goal</label>
              <Textarea
                data-testid="input-goal"
                placeholder="e.g. I want to become a freelance graphic designer earning BDT 40,000/month. I am interested in Canva, logo design, and social media graphics."
                value={form.goal}
                onChange={(e) => setForm({ ...form, goal: e.target.value })}
                rows={3}
                className="resize-none text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Timeline</label>
              <div className="flex gap-2 flex-wrap">
                {TIMELINES.map((t) => (
                  <button
                    key={t}
                    onClick={() => setForm({ ...form, months: t })}
                    data-testid={`timeline-${t}`}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-all ${
                      form.months === t
                        ? "bg-primary text-primary-foreground border-primary"
                        : "border-border text-muted-foreground hover:border-primary/50"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="rounded-lg bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <Button
              onClick={handleSubmit}
              disabled={loading}
              data-testid="btn-generate-roadmap"
              className="w-full h-11 font-semibold"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Generating your roadmap...
                </span>
              ) : "Generate My Roadmap"}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Summary card */}
          <Card className="border-primary/20 bg-primary/5 shadow-sm">
            <CardContent className="pt-5 pb-5">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-primary/15 flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <p className="text-sm font-bold text-primary">{result.targetRole}</p>
                    <Badge variant="outline" className="text-xs">{result.totalDuration}</Badge>
                    <Badge variant="outline" className="text-xs text-green-700 border-green-300">{result.salaryProjection}</Badge>
                  </div>
                  <p className="text-sm text-foreground/80 leading-relaxed">{result.summary}</p>
                  <div className="flex gap-4 mt-3">
                    {result.strongSkills.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-green-700 mb-1">You already have</p>
                        <div className="flex flex-wrap gap-1">
                          {result.strongSkills.map((s) => (
                            <span key={s} className="text-xs px-2 py-0.5 rounded-full bg-green-50 text-green-700 border border-green-200">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {result.missingSkills.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-amber-700 mb-1">Gaps to fill</p>
                        <div className="flex flex-wrap gap-1">
                          {result.missingSkills.map((s) => (
                            <span key={s} className="text-xs px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Phase timeline */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Your Learning Roadmap</h2>
              <Button variant="outline" size="sm" onClick={() => setResult(null)} data-testid="btn-reset-roadmap">
                Start Over
              </Button>
            </div>

            <div className="space-y-4">
              {result.phases.map((phase, idx) => (
                <div
                  key={phase.phase}
                  className={`rounded-xl border-l-4 border border-border/50 p-5 ${PHASE_COLORS[idx % PHASE_COLORS.length]}`}
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${PHASE_BADGE_COLORS[idx % PHASE_BADGE_COLORS.length]}`}>
                        {phase.phase}
                      </span>
                      <div>
                        <h3 className="font-bold text-sm">{phase.title}</h3>
                        <p className="text-xs text-muted-foreground">{phase.duration}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-xs shrink-0">{phase.milestone}</Badge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-xs font-semibold text-foreground/60 mb-2">Skills to Learn</p>
                      <div className="flex flex-wrap gap-1.5">
                        {phase.skills.map((s) => (
                          <span key={s} className="text-xs px-2 py-0.5 rounded-md bg-white/70 border border-border/50 text-foreground/80">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-foreground/60 mb-2">Recommended Courses</p>
                      <div className="space-y-1.5">
                        {phase.courses.map((c) => (
                          <div key={c.name} className="flex items-center justify-between bg-white/60 rounded-lg px-2.5 py-1.5">
                            <div>
                              <p className="text-xs font-medium">{c.name}</p>
                              <p className="text-[10px] text-muted-foreground">{c.platform}</p>
                            </div>
                            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                              c.cost === "Free" ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"
                            }`}>
                              {c.cost}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <Separator className="mb-3" />
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-green-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="text-xs text-foreground/70"><strong className="text-foreground">Outcome:</strong> {phase.outcome}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="space-y-4">
          <div className="text-center py-2">
            <p className="text-sm text-muted-foreground">Gemini AI is building your personalized roadmap...</p>
          </div>
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="pt-5 pb-5 space-y-3">
                <div className="flex items-center gap-3">
                  <Skeleton className="w-8 h-8 rounded-full" />
                  <div>
                    <Skeleton className="h-4 w-32 mb-1" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                </div>
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-4/5" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
