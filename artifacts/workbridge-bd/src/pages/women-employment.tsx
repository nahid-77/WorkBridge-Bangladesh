import { useState } from "react";
import { Link } from "wouter";
import { useListJobs } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const RESOURCES = [
  {
    title: "Freelancing Starter Guide",
    desc: "How to start earning on Upwork and Fiverr from home in Bangladesh.",
    tag: "Digital Skills",
    color: "bg-violet-50 border-violet-200 text-violet-700",
  },
  {
    title: "Women Entrepreneur Network",
    desc: "Connect with successful women business owners across Bangladesh for mentorship.",
    tag: "Mentorship",
    color: "bg-rose-50 border-rose-200 text-rose-700",
  },
  {
    title: "Micro-Business Startup",
    desc: "Access microfinance from Grameen Bank, BRAC, and ASA for your small business.",
    tag: "Finance",
    color: "bg-amber-50 border-amber-200 text-amber-700",
  },
  {
    title: "Digital Skills Training",
    desc: "Free online courses in graphic design, data entry, and digital marketing in Bangla.",
    tag: "Free Learning",
    color: "bg-emerald-50 border-emerald-200 text-emerald-700",
  },
  {
    title: "Work-from-Home Rights",
    desc: "Understand your legal rights as a remote worker or home-based entrepreneur in Bangladesh.",
    tag: "Legal",
    color: "bg-sky-50 border-sky-200 text-sky-700",
  },
  {
    title: "Government Support Schemes",
    desc: "SME Foundation, Women Entrepreneurs Fund, and government grants for women.",
    tag: "Government",
    color: "bg-teal-50 border-teal-200 text-teal-700",
  },
];

const SUCCESS_STORIES = [
  {
    name: "Fatema Khanam",
    role: "Freelance Graphic Designer",
    district: "Sylhet",
    story: "Started as a housewife, now earns BDT 45,000/month designing logos for international clients through Fiverr. Completed a 3-month online course.",
  },
  {
    name: "Rashida Begum",
    role: "Online Tutor & Content Creator",
    district: "Rajshahi",
    story: "Left the RMG sector, now teaches English and Math to students across Bangladesh via Zoom. Doubled her previous factory income.",
  },
  {
    name: "Nusrat Jahan",
    role: "E-Commerce Entrepreneur",
    district: "Khulna",
    story: "Started a Facebook-based handicraft business during the pandemic. Now employs 8 women from her village and ships nationwide.",
  },
];

export default function WomenEmployment() {
  const [typeFilter, setTypeFilter] = useState<string>("remote");

  const { data: jobsData, isLoading } = useListJobs({ type: typeFilter, limit: 12 });
  const jobs = (jobsData as { jobs?: unknown[] } | undefined)?.jobs ?? (Array.isArray(jobsData) ? jobsData : []);

  const filters = [
    { value: "remote", label: "Remote" },
    { value: "part-time", label: "Part-Time" },
    { value: "contract", label: "Contract" },
    { value: "full-time", label: "Full-Time" },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-br from-rose-600 to-pink-700 text-white py-16 px-4">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 right-20 w-64 h-64 rounded-full bg-white" />
          <div className="absolute -bottom-20 -left-10 w-96 h-96 rounded-full bg-white" />
        </div>
        <div className="relative max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-white/15 rounded-full px-4 py-1.5 text-sm font-medium mb-5">
            SDG 8.5 — Equal Pay & Full Employment
          </div>
          <h1 className="text-4xl font-bold mb-4 tracking-tight">Women's Economic Empowerment Center</h1>
          <p className="text-lg text-white/85 max-w-2xl mb-8">
            Flexible work, home-based opportunities, freelancing pathways, and entrepreneurship support — built for the women of Bangladesh.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/register">
              <Button className="bg-white text-rose-700 hover:bg-white/90 font-semibold" data-testid="btn-women-register">
                Create Free Account
              </Button>
            </Link>
            <Link href="/find-jobs">
              <Button variant="outline" className="border-white/40 text-white hover:bg-white/10" data-testid="btn-women-ai-finder">
                AI Job Matching
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Impact stats */}
      <div className="bg-rose-50 border-b border-rose-100 py-6 px-4">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { value: "34%", label: "of RMG workforce are women" },
            { value: "2.8M", label: "women in formal employment" },
            { value: "40%", label: "of freelancers are women" },
            { value: "650K+", label: "women-led micro-businesses" },
          ].map((s) => (
            <div key={s.label}>
              <p className="text-2xl font-bold text-rose-600">{s.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-12 space-y-14">
        {/* Job listings */}
        <section>
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold">Flexible Opportunities</h2>
              <p className="text-muted-foreground text-sm mt-1">Jobs that work around your life — remote, part-time, and contract roles.</p>
            </div>
          </div>
          <div className="flex gap-2 mb-6 flex-wrap">
            {filters.map((f) => (
              <button
                key={f.value}
                onClick={() => setTypeFilter(f.value)}
                data-testid={`filter-type-${f.value}`}
                className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-all ${
                  typeFilter === f.value
                    ? "bg-rose-600 text-white border-rose-600"
                    : "border-border text-muted-foreground hover:border-rose-400"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
            </div>
          ) : jobs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(jobs as Array<{ id: number; title: string; company: string; district: string; salary: string; type: string }>).map((job) => (
                <Link key={job.id} href={`/jobs/${job.id}`}>
                  <Card className="hover:shadow-md transition-shadow cursor-pointer border-rose-100 hover:border-rose-300">
                    <CardContent className="pt-4 pb-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-sm">{job.title}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{job.company} • {job.district}</p>
                          <p className="text-xs text-primary font-medium mt-1">{job.salary}</p>
                        </div>
                        <Badge variant="secondary" className="text-xs shrink-0 bg-rose-50 text-rose-700 border-rose-200">
                          {job.type}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-muted/20 rounded-xl border border-dashed border-border">
              <p className="text-muted-foreground text-sm">No {typeFilter} listings right now.</p>
              <Link href="/jobs"><Button variant="link" className="mt-2 text-rose-600">Browse all jobs</Button></Link>
            </div>
          )}
          <div className="mt-6 text-center">
            <Link href="/jobs?type=remote">
              <Button variant="outline" className="border-rose-300 text-rose-700 hover:bg-rose-50" data-testid="btn-view-all-remote">
                View all flexible jobs
              </Button>
            </Link>
          </div>
        </section>

        {/* Resources */}
        <section>
          <h2 className="text-2xl font-bold mb-2">Empowerment Resources</h2>
          <p className="text-muted-foreground text-sm mb-6">Tools, guides, and programs to help you grow your career or business.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {RESOURCES.map((r) => (
              <div key={r.title} className="rounded-xl border p-5 hover:shadow-sm transition-shadow bg-white">
                <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full border mb-3 ${r.color}`}>
                  {r.tag}
                </span>
                <h3 className="font-semibold text-sm mb-1">{r.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{r.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Success stories */}
        <section>
          <h2 className="text-2xl font-bold mb-2">Success Stories</h2>
          <p className="text-muted-foreground text-sm mb-6">Women who found their path through WorkBridge BD.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {SUCCESS_STORIES.map((s) => (
              <div key={s.name} className="rounded-xl border p-5 bg-gradient-to-br from-rose-50 to-pink-50 border-rose-100">
                <div className="w-10 h-10 rounded-full bg-rose-200 flex items-center justify-center text-rose-700 font-bold text-lg mb-3">
                  {s.name[0]}
                </div>
                <p className="font-semibold text-sm">{s.name}</p>
                <p className="text-xs text-rose-600 font-medium">{s.role} • {s.district}</p>
                <p className="text-xs text-foreground/70 mt-2 leading-relaxed">{s.story}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
