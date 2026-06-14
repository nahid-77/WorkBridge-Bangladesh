import { Link } from "wouter";
import { useListJobs } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const DESTINATIONS = [
  {
    country: "Saudi Arabia",
    flag: "SA",
    jobs: "Construction, Healthcare, Domestic Work, Security",
    avgSalary: "BDT 35,000–80,000/month",
    requirements: "Valid passport, medical clearance, BMET registration",
    migrants: "2.8M Bangladeshis",
    color: "bg-green-50 border-green-200",
  },
  {
    country: "UAE (Dubai)",
    flag: "AE",
    jobs: "Technology, Hospitality, Construction, Finance",
    avgSalary: "BDT 50,000–150,000/month",
    requirements: "Work permit, skills certificate, employer sponsorship",
    migrants: "800K+ Bangladeshis",
    color: "bg-red-50 border-red-200",
  },
  {
    country: "Malaysia",
    flag: "MY",
    jobs: "Manufacturing, Plantation, Construction, Services",
    avgSalary: "BDT 30,000–60,000/month",
    requirements: "G2G program or BMET-approved recruiter, FOMEMA health check",
    migrants: "1.6M Bangladeshis",
    color: "bg-blue-50 border-blue-200",
  },
  {
    country: "Qatar",
    flag: "QA",
    jobs: "Construction, Healthcare, Hospitality, Security",
    avgSalary: "BDT 40,000–90,000/month",
    requirements: "Kafala sponsor, Qatar ID, skills training certificate",
    migrants: "400K+ Bangladeshis",
    color: "bg-purple-50 border-purple-200",
  },
  {
    country: "Kuwait",
    flag: "KW",
    jobs: "Domestic Work, Healthcare, Construction, Retail",
    avgSalary: "BDT 35,000–70,000/month",
    requirements: "Kuwait work visa, medical fitness, BMET clearance",
    migrants: "250K+ Bangladeshis",
    color: "bg-sky-50 border-sky-200",
  },
  {
    country: "Italy / Europe",
    flag: "EU",
    jobs: "Agriculture, Food Processing, Care Work, Construction",
    avgSalary: "BDT 120,000–250,000/month",
    requirements: "Seasonal work permit (decreto flussi), language skills, employer invitation",
    migrants: "Growing community",
    color: "bg-amber-50 border-amber-200",
  },
];

const RESOURCES = [
  {
    icon: "01",
    title: "BMET Registration",
    desc: "Register with Bureau of Manpower, Employment & Training (BMET) — mandatory for all legal overseas workers.",
    link: "http://www.bmet.gov.bd",
  },
  {
    icon: "02",
    title: "BOESL (Government Recruitment)",
    desc: "Bangladesh Overseas Employment & Services Ltd — government-to-government direct recruitment with lower costs.",
    link: "http://www.boesl.gov.bd",
  },
  {
    icon: "03",
    title: "Pre-departure Training",
    desc: "Complete mandatory 3-day orientation at BMET. Learn your rights, destination country laws, and emergency contacts.",
    link: "#",
  },
  {
    icon: "04",
    title: "Wage Earner Welfare Board",
    desc: "Financial assistance, distress fund, and reintegration support for returning workers.",
    link: "http://www.wewb.gov.bd",
  },
  {
    icon: "05",
    title: "Embassy Contacts",
    desc: "Bangladesh embassies in 30+ countries provide legal help, emergency evacuation, and labor dispute resolution.",
    link: "#",
  },
  {
    icon: "06",
    title: "Remittance Safely",
    desc: "Send money through legal channels (bKash, Nagad, bank). Avoid hundi to protect your family's security.",
    link: "#",
  },
];

export default function Overseas() {
  const { data: jobsData, isLoading } = useListJobs({ category: "Overseas", limit: 6 });
  const jobs = (jobsData as { jobs?: unknown[] } | undefined)?.jobs ?? (Array.isArray(jobsData) ? jobsData : []);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-br from-sky-600 to-blue-800 text-white py-16 px-4">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-white" />
          <div className="absolute -bottom-20 left-20 w-64 h-64 rounded-full bg-white" />
        </div>
        <div className="relative max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-white/15 rounded-full px-4 py-1.5 text-sm font-medium mb-5">
            SDG 8.8 — Protect Labour Rights of Migrant Workers
          </div>
          <h1 className="text-4xl font-bold mb-4 tracking-tight">Overseas Employment Support</h1>
          <p className="text-lg text-white/85 max-w-2xl mb-8">
            Safe, verified overseas opportunities with full migration guidance. Remittances are Bangladesh's lifeline — we help you do it right.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/register">
              <Button className="bg-white text-sky-700 hover:bg-white/90 font-semibold" data-testid="btn-overseas-register">
                Create Account
              </Button>
            </Link>
            <Link href="/jobs?category=Overseas">
              <Button variant="outline" className="border-white/40 text-white hover:bg-white/10" data-testid="btn-overseas-jobs">
                Browse Overseas Jobs
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="bg-sky-50 border-b border-sky-100 py-6 px-4">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { value: "13M+", label: "Bangladeshis working abroad" },
            { value: "$21B", label: "annual remittances (2023)" },
            { value: "168+", label: "destination countries" },
            { value: "9.5M", label: "registered overseas workers" },
          ].map((s) => (
            <div key={s.label}>
              <p className="text-2xl font-bold text-sky-700">{s.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-12 space-y-14">
        {/* Live overseas listings */}
        {jobs.length > 0 && (
          <section>
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold">Verified Overseas Listings</h2>
                <p className="text-muted-foreground text-sm mt-1">Current opportunities from verified international employers.</p>
              </div>
              <Link href="/jobs?category=Overseas">
                <Button variant="outline" size="sm">View all</Button>
              </Link>
            </div>
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[1,2].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(jobs as Array<{ id: number; title: string; company: string; district: string; salary: string; type: string }>).map((job) => (
                  <Link key={job.id} href={`/jobs/${job.id}`}>
                    <Card className="hover:shadow-md transition-shadow cursor-pointer border-sky-100 hover:border-sky-300">
                      <CardContent className="pt-4 pb-4">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold text-sm">{job.title}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">{job.company}</p>
                            <p className="text-xs text-sky-600 font-medium mt-1">{job.salary}</p>
                          </div>
                          <Badge className="text-xs bg-sky-50 text-sky-700 border-sky-200 border">Overseas</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Destinations */}
        <section>
          <h2 className="text-2xl font-bold mb-2">Top Destination Countries</h2>
          <p className="text-muted-foreground text-sm mb-6">Requirements and average wages for Bangladeshi workers by country.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {DESTINATIONS.map((d) => (
              <div key={d.country} className={`rounded-xl border p-5 ${d.color}`}>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-base">{d.country}</h3>
                  <span className="text-xs text-muted-foreground font-medium">{d.migrants}</span>
                </div>
                <div className="space-y-2 text-xs">
                  <div>
                    <span className="font-semibold text-foreground/60">Job types: </span>
                    <span className="text-foreground/80">{d.jobs}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-foreground/60">Avg salary: </span>
                    <span className="text-foreground font-medium">{d.avgSalary}</span>
                  </div>
                  <div className="bg-white/60 rounded-lg p-2 mt-2">
                    <span className="font-semibold text-foreground/60">Requirements: </span>
                    <span className="text-foreground/80">{d.requirements}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Resources */}
        <section>
          <h2 className="text-2xl font-bold mb-2">Government Resources & Safety</h2>
          <p className="text-muted-foreground text-sm mb-6">Protect yourself. Use only legal channels. Know your rights.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {RESOURCES.map((r) => (
              <div key={r.title} className="rounded-xl border p-5 bg-white hover:shadow-sm transition-shadow">
                <div className="w-8 h-8 rounded-full bg-sky-100 text-sky-700 font-bold text-sm flex items-center justify-center mb-3">
                  {r.icon}
                </div>
                <h3 className="font-semibold text-sm mb-1">{r.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{r.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Warning box */}
        <section className="bg-amber-50 border border-amber-200 rounded-2xl p-6">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div>
              <h3 className="font-bold text-amber-800 mb-1">Protect Yourself from Fraudulent Recruiters</h3>
              <p className="text-sm text-amber-700 leading-relaxed">
                Only use BMET-registered recruiting agencies. Never pay more than the government-set maximum migration cost. Report suspicious activity to the Anti-Human Trafficking Hotline: <strong>16100</strong>.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
