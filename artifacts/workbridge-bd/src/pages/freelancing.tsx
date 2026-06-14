import { Link } from "wouter";
import { useListJobs } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const PLATFORMS = [
  {
    name: "Upwork",
    desc: "Best for long-term contracts and hourly projects. Strong demand for developers, writers, and designers.",
    tip: "Build a niche profile. Bangladeshi freelancers earn $15–$50/hour in tech roles.",
    color: "border-green-200 bg-green-50",
    accentColor: "text-green-700",
  },
  {
    name: "Fiverr",
    desc: "Best for packaged services (gigs). Graphic design, video editing, and digital marketing sell well.",
    tip: "Start at $5, deliver quality, collect reviews fast. Bangladeshi sellers rank among top globally.",
    color: "border-emerald-200 bg-emerald-50",
    accentColor: "text-emerald-700",
  },
  {
    name: "Freelancer.com",
    desc: "Large marketplace for competitive bidding. Good for entry-level work and getting your first clients.",
    tip: "Bid on 10–15 projects daily. Write personalized proposals, not templates.",
    color: "border-blue-200 bg-blue-50",
    accentColor: "text-blue-700",
  },
  {
    name: "Toptal",
    desc: "Top 3% of talent only. Highest pay ($60–$200/hour) but requires rigorous screening.",
    tip: "Requires 3+ years of experience and strong English. Aim for this after establishing yourself.",
    color: "border-violet-200 bg-violet-50",
    accentColor: "text-violet-700",
  },
  {
    name: "PeoplePerHour",
    desc: "Popular in the UK market. Great for data entry, content writing, and virtual assistant roles.",
    tip: "Create detailed hourly offers (Hourlies). Excellent for getting consistent part-time income.",
    color: "border-amber-200 bg-amber-50",
    accentColor: "text-amber-700",
  },
  {
    name: "99designs / DesignCrowd",
    desc: "Design-focused platforms. Contest model lets you build a portfolio while earning.",
    tip: "Win contests to build social proof. Many Bangladeshi designers have won $500–$1500 contests.",
    color: "border-rose-200 bg-rose-50",
    accentColor: "text-rose-700",
  },
];

const SKILLS_IN_DEMAND = [
  { skill: "Web Development", demand: "Very High", avg: "$25–60/hr" },
  { skill: "Graphic Design", demand: "High", avg: "$10–35/hr" },
  { skill: "Content Writing", demand: "High", avg: "$8–25/hr" },
  { skill: "Data Entry", demand: "High", avg: "$5–12/hr" },
  { skill: "SEO / Digital Marketing", demand: "High", avg: "$12–40/hr" },
  { skill: "Video Editing", demand: "Medium-High", avg: "$15–45/hr" },
  { skill: "Mobile App Development", demand: "Very High", avg: "$30–80/hr" },
  { skill: "Virtual Assistant", demand: "High", avg: "$6–15/hr" },
];

export default function Freelancing() {
  const { data: jobsData, isLoading } = useListJobs({ type: "remote", limit: 8 });
  const jobs = (jobsData as { jobs?: unknown[] } | undefined)?.jobs ?? (Array.isArray(jobsData) ? jobsData : []);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-br from-violet-600 to-purple-800 text-white py-16 px-4">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-white" />
          <div className="absolute -bottom-20 left-20 w-64 h-64 rounded-full bg-white" />
        </div>
        <div className="relative max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-white/15 rounded-full px-4 py-1.5 text-sm font-medium mb-5">
            SDG 8.3 — Promote Productive Employment
          </div>
          <h1 className="text-4xl font-bold mb-4 tracking-tight">Freelancing & Digital Economy Hub</h1>
          <p className="text-lg text-white/85 max-w-2xl mb-8">
            Bangladesh has 650,000+ freelancers earning $500M+ annually. Join the digital workforce — from Dhaka or from your district.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/find-jobs">
              <Button className="bg-white text-violet-700 hover:bg-white/90 font-semibold" data-testid="btn-freelance-ai">
                Find Freelance Roles with AI
              </Button>
            </Link>
            <Link href="/dashboard/skill-roadmap">
              <Button variant="outline" className="border-white/40 text-white hover:bg-white/10" data-testid="btn-freelance-roadmap">
                Get Skill Roadmap
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="bg-violet-50 border-b border-violet-100 py-6 px-4">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { value: "650K+", label: "Bangladeshi freelancers" },
            { value: "$500M+", label: "annual freelance earnings" },
            { value: "2nd", label: "largest supplier on Fiverr" },
            { value: "4th", label: "most freelancers globally" },
          ].map((s) => (
            <div key={s.label}>
              <p className="text-2xl font-bold text-violet-700">{s.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-12 space-y-14">
        {/* Remote job listings */}
        <section>
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold">Remote & Freelance Listings</h2>
              <p className="text-muted-foreground text-sm mt-1">Work from anywhere in Bangladesh.</p>
            </div>
            <Link href="/jobs?type=remote">
              <Button variant="outline" size="sm" data-testid="btn-all-remote">View all</Button>
            </Link>
          </div>
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1,2,3,4].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}
            </div>
          ) : jobs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(jobs as Array<{ id: number; title: string; company: string; district: string; salary: string; category: string }>).map((job) => (
                <Link key={job.id} href={`/jobs/${job.id}`}>
                  <Card className="hover:shadow-md transition-shadow cursor-pointer border-violet-100 hover:border-violet-300">
                    <CardContent className="pt-4 pb-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-sm">{job.title}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{job.company} • {job.district}</p>
                          <p className="text-xs text-violet-600 font-medium mt-1">{job.salary}</p>
                        </div>
                        <Badge variant="secondary" className="text-xs shrink-0 bg-violet-50 text-violet-700 border-violet-200">
                          {job.category}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-muted/20 rounded-xl border border-dashed">
              <p className="text-sm text-muted-foreground">No remote listings right now. Check back soon.</p>
            </div>
          )}
        </section>

        {/* Skills in demand */}
        <section>
          <h2 className="text-2xl font-bold mb-2">Skills in Demand Right Now</h2>
          <p className="text-muted-foreground text-sm mb-6">Global rates for Bangladeshi freelancers, based on 2024 market data.</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {SKILLS_IN_DEMAND.map((s) => (
              <div key={s.skill} className="rounded-xl border border-violet-100 bg-violet-50/50 p-4">
                <p className="font-semibold text-sm text-foreground">{s.skill}</p>
                <p className="text-xs text-violet-600 font-medium mt-1">{s.avg}</p>
                <span className={`inline-block text-[10px] font-semibold mt-1.5 px-2 py-0.5 rounded-full ${
                  s.demand === "Very High" ? "bg-green-100 text-green-700" :
                  s.demand === "High" ? "bg-blue-100 text-blue-700" :
                  "bg-amber-100 text-amber-700"
                }`}>
                  {s.demand}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Platform guides */}
        <section>
          <h2 className="text-2xl font-bold mb-2">Platform Guides</h2>
          <p className="text-muted-foreground text-sm mb-6">Where to start, what works, and how much you can earn on each platform.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {PLATFORMS.map((p) => (
              <div key={p.name} className={`rounded-xl border p-5 ${p.color}`}>
                <h3 className={`font-bold text-base mb-1 ${p.accentColor}`}>{p.name}</h3>
                <p className="text-xs text-foreground/70 leading-relaxed mb-3">{p.desc}</p>
                <div className="bg-white/60 rounded-lg p-3">
                  <p className="text-xs font-semibold text-foreground/60 mb-1">Pro Tip</p>
                  <p className="text-xs text-foreground/80 leading-relaxed">{p.tip}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="bg-gradient-to-r from-violet-600 to-purple-700 rounded-2xl p-8 text-white text-center">
          <h2 className="text-2xl font-bold mb-2">Not sure where to start?</h2>
          <p className="text-white/80 mb-6 text-sm">Our AI Skill Roadmap analyzes your background and creates a step-by-step plan to freelancing income.</p>
          <Link href="/dashboard/skill-roadmap">
            <Button className="bg-white text-violet-700 hover:bg-white/90 font-semibold" data-testid="btn-get-roadmap">
              Get My AI Roadmap
            </Button>
          </Link>
        </section>
      </div>
    </div>
  );
}
