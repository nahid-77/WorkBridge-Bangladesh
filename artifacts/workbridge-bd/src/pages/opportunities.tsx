import { Link } from "wouter";
import { Button } from "@/components/ui/button";

interface HubCard {
  href: string;
  title: string;
  subtitle: string;
  description: string;
  color: string;
  badge?: string;
  icon: React.ReactNode;
}

const HUB_CARDS: HubCard[] = [
  {
    href: "/women-employment",
    title: "Women's Employment Center",
    subtitle: "Empowering 50% of the workforce",
    description: "Remote work, home-based opportunities, freelancing guides, and women entrepreneur mentorship tailored for Bangladeshi women.",
    color: "from-rose-50 to-pink-50 border-rose-200",
    badge: "Inclusive Growth",
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
      </svg>
    ),
  },
  {
    href: "/freelancing",
    title: "Freelancing & Digital Economy",
    subtitle: "Bangladesh's 650,000+ freelancers",
    description: "Browse freelance projects, get platform guides for Upwork & Fiverr, build your portfolio, and grow in the digital economy.",
    color: "from-violet-50 to-purple-50 border-violet-200",
    badge: "Digital Economy",
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    href: "/overseas",
    title: "Overseas Employment Support",
    subtitle: "Remittances powering Bangladesh",
    description: "Verified overseas job listings, country-specific requirements, migration safety guidelines, and government resource links.",
    color: "from-sky-50 to-blue-50 border-sky-200",
    badge: "Global Mobility",
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    href: "/find-jobs",
    title: "AI Job Finder",
    subtitle: "Powered by Gemini AI",
    description: "Describe your profile or upload your resume — our AI matches you to live listings and explains exactly why each role fits.",
    color: "from-emerald-50 to-green-50 border-emerald-200",
    badge: "AI-Powered",
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
      </svg>
    ),
  },
  {
    href: "/dashboard/skill-roadmap",
    title: "AI Skill Development Roadmap",
    subtitle: "Your personalized learning path",
    description: "Tell the AI your current skills and career goal — it generates a phased, actionable roadmap with courses and milestones.",
    color: "from-amber-50 to-yellow-50 border-amber-200",
    badge: "Career Growth",
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  },
  {
    href: "/jobs",
    title: "District Opportunity Hub",
    subtitle: "All 8 divisions covered",
    description: "Find jobs filtered by your district — from Dhaka to Rangpur, Chittagong to Khulna. Local, NGO, and government opportunities.",
    color: "from-teal-50 to-cyan-50 border-teal-200",
    badge: "Local First",
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
];

const SDG_IMPACTS = [
  { label: "Decent Work", icon: "01" },
  { label: "Equal Pay", icon: "02" },
  { label: "Safe Workplaces", icon: "03" },
  { label: "Youth Employment", icon: "04" },
  { label: "Reduce Informal Work", icon: "05" },
  { label: "Women Empowerment", icon: "06" },
  { label: "Digital Economy", icon: "07" },
  { label: "Rural Inclusion", icon: "08" },
];

export default function Opportunities() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <div className="bg-primary text-primary-foreground py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-1.5 text-sm font-medium mb-5">
            SDG Goal 8 — Decent Work & Economic Growth
          </div>
          <h1 className="text-4xl font-bold mb-4 tracking-tight">Opportunity Hub</h1>
          <p className="text-lg text-primary-foreground/80 max-w-2xl mx-auto">
            WorkBridge BD is more than a job board. Explore specialized pathways designed for Bangladesh's unique workforce — from RMG workers to digital nomads, from rural youth to women entrepreneurs.
          </p>
        </div>
      </div>

      {/* SDG indicators banner */}
      <div className="bg-primary/5 border-b border-primary/10 py-4 px-4 overflow-x-auto">
        <div className="flex gap-6 max-w-5xl mx-auto justify-center flex-wrap">
          {SDG_IMPACTS.map((s) => (
            <div key={s.label} className="flex items-center gap-2 text-xs font-medium text-primary whitespace-nowrap">
              <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-[10px] font-bold shrink-0">
                {s.icon}
              </span>
              {s.label}
            </div>
          ))}
        </div>
      </div>

      {/* Hub cards */}
      <div className="max-w-5xl mx-auto px-4 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {HUB_CARDS.map((card) => (
            <Link key={card.href} href={card.href} className="group">
              <div className={`h-full rounded-xl border bg-gradient-to-br p-6 transition-all hover:shadow-lg hover:-translate-y-0.5 ${card.color}`}>
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-white/70 shadow-sm flex items-center justify-center text-primary">
                    {card.icon}
                  </div>
                  {card.badge && (
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white/60 text-foreground/70 border border-black/5">
                      {card.badge}
                    </span>
                  )}
                </div>
                <h3 className="font-bold text-base text-foreground mb-1 group-hover:text-primary transition-colors">
                  {card.title}
                </h3>
                <p className="text-xs font-medium text-muted-foreground mb-3">{card.subtitle}</p>
                <p className="text-sm text-foreground/70 leading-relaxed">{card.description}</p>
                <div className="mt-4 flex items-center gap-1.5 text-sm font-medium text-primary">
                  Explore
                  <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Stats row */}
        <div className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { value: "8", label: "Divisions Covered" },
            { value: "64", label: "Districts Served" },
            { value: "6+", label: "Job Categories" },
            { value: "SDG 8", label: "Goal Alignment" },
          ].map((s) => (
            <div key={s.label} className="bg-muted/30 rounded-xl p-5 border border-border/50">
              <p className="text-3xl font-bold text-primary">{s.value}</p>
              <p className="text-sm text-muted-foreground mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
