import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useGetDashboardStats } from "@workspace/api-client-react";
import {
  ArrowRight, Briefcase, Users, TrendingUp, ShieldCheck,
  MapPin, Globe, Sparkles, BookOpen, Heart, Star
} from "lucide-react";

const SDG_TARGETS = [
  { code: "8.1", text: "Sustain economic growth", color: "bg-green-500" },
  { code: "8.3", text: "Decent jobs for all", color: "bg-emerald-500" },
  { code: "8.5", text: "Full & productive employment", color: "bg-teal-500" },
  { code: "8.6", text: "Reduce youth unemployment", color: "bg-cyan-500" },
  { code: "8.8", text: "Protect labour rights", color: "bg-blue-500" },
];

const DIVISIONS = [
  { name: "Dhaka", jobs: "120+", icon: "🏙️" },
  { name: "Chattogram", jobs: "68+", icon: "⚓" },
  { name: "Sylhet", jobs: "34+", icon: "🍃" },
  { name: "Rajshahi", jobs: "28+", icon: "🌾" },
  { name: "Khulna", jobs: "22+", icon: "🐯" },
  { name: "Barishal", jobs: "18+", icon: "🚤" },
  { name: "Mymensingh", jobs: "15+", icon: "🌿" },
  { name: "Rangpur", jobs: "12+", icon: "🥭" },
];

const FEATURES = [
  {
    icon: Sparkles,
    title: "AI Job Matching",
    desc: "Upload your CV or paste your profile — Gemini AI matches you to the best live jobs in seconds.",
    badge: "AI Powered",
    href: "/find-jobs",
    color: "bg-violet-50 text-violet-600",
  },
  {
    icon: MapPin,
    title: "All 8 Divisions",
    desc: "Jobs across Dhaka, Chattogram, Sylhet, Rajshahi, Khulna, Barishal, Mymensingh & Rangpur.",
    badge: "Local Jobs",
    href: "/jobs",
    color: "bg-green-50 text-green-600",
  },
  {
    icon: Globe,
    title: "Overseas Opportunities",
    desc: "Verified positions in Saudi Arabia, UAE, Malaysia, Qatar and 168+ countries with full migration support.",
    badge: "Global",
    href: "/overseas",
    color: "bg-sky-50 text-sky-600",
  },
  {
    icon: Heart,
    title: "Women's Empowerment",
    desc: "Flexible remote & home-based roles designed for the 2.8M women in Bangladesh's formal workforce.",
    badge: "SDG 8.5",
    href: "/women-employment",
    color: "bg-pink-50 text-pink-600",
  },
  {
    icon: BookOpen,
    title: "AI Skill Roadmap",
    desc: "Get a personalised learning plan with Bangladesh-specific courses, costs, and career milestones.",
    badge: "Free",
    href: "/dashboard/skill-roadmap",
    color: "bg-amber-50 text-amber-600",
  },
  {
    icon: TrendingUp,
    title: "SDG Impact Tracker",
    desc: "Calculate your personal contribution to SDG Goal 8 and see Bangladesh's employment progress in real time.",
    badge: "Impact",
    href: "/dashboard/impact",
    color: "bg-orange-50 text-orange-600",
  },
];

const TESTIMONIALS = [
  {
    name: "Fatima Begum",
    role: "Garments Quality Supervisor · Gazipur",
    text: "WorkBridge BD helped me move from a factory floor to a supervisory role. The AI counselor gave me exactly the right advice for my HSC background.",
    avatar: "F",
  },
  {
    name: "Rahim Uddin",
    role: "Junior Developer · Dhaka",
    text: "I uploaded my CV and within 30 seconds, AI matched me to 8 relevant tech jobs. Got an interview the next week!",
    avatar: "R",
  },
  {
    name: "Nasrin Sultana",
    role: "Freelance Designer · Rajshahi",
    text: "The AI Skill Roadmap showed me exactly which Fiverr skills to learn. Now I'm earning BDT 45,000/month from home.",
    avatar: "N",
  },
];

export default function Home() {
  const { data: stats } = useGetDashboardStats();

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/8 via-background to-primary/4 py-16 sm:py-24 md:py-32">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent pointer-events-none" />
        <div className="container mx-auto px-4 text-center relative">
          <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-1.5 mb-6 text-sm font-medium text-primary">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            Bangladesh's Digital Employment Bridge · SDG Goal 8
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold text-foreground mb-6 max-w-4xl mx-auto tracking-tight leading-tight">
            Your Career,{" "}
            <span className="text-primary">Your Bangladesh.</span>
            <br className="hidden sm:block" />
            <span className="text-foreground/70">Powered by AI.</span>
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
            Connect with meaningful opportunities across all 8 divisions.
            Upload your CV, get AI job matches, track SDG Goal 8 impact — all in one place.
          </p>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-3 mb-12">
            <Link href="/jobs">
              <Button size="lg" className="w-full sm:w-auto text-base px-8 h-12 shadow-md shadow-primary/20">
                Browse Jobs <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/find-jobs">
              <Button size="lg" variant="outline" className="w-full sm:w-auto text-base px-8 h-12 bg-background">
                <Sparkles className="mr-2 h-4 w-4" /> AI Job Finder
              </Button>
            </Link>
          </div>

          {/* Social proof */}
          <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            ))}
            <span className="ml-1">Trusted by thousands of job seekers across Bangladesh</span>
          </div>
        </div>
      </section>

      {/* Live Stats */}
      <section className="border-y bg-card py-8 sm:py-10">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { value: stats?.totalJobs ?? "27+", label: "Active Jobs", suffix: "" },
              { value: stats?.totalUsers ?? "4+", label: "Registered Users", suffix: "" },
              { value: stats?.totalApplications ?? "0", label: "Applications Sent", suffix: "" },
              { value: "8", label: "Divisions Covered", suffix: "" },
            ].map((s, i) => (
              <div key={i} className="space-y-1.5">
                <p className="text-3xl sm:text-4xl font-bold text-primary tabular-nums">
                  {s.value}{s.suffix}
                </p>
                <p className="text-xs sm:text-sm text-muted-foreground uppercase tracking-wider font-medium">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 sm:py-20 bg-muted/20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <Badge variant="outline" className="mb-4 text-xs font-semibold uppercase tracking-wider px-3 py-1">
              Everything you need
            </Badge>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4">Built for Bangladesh's Workforce</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base">
              From rural garment workers to Dhaka tech graduates — WorkBridge BD serves every corner of Bangladesh's economy.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((feat) => (
              <Link key={feat.href} href={feat.href} className="group">
                <div className="bg-card border border-border rounded-xl p-6 h-full hover:shadow-md hover:border-primary/20 transition-all duration-200 group-hover:bg-primary/[0.02]">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-11 h-11 rounded-xl ${feat.color} flex items-center justify-center`}>
                      <feat.icon className="h-5 w-5" />
                    </div>
                    <Badge variant="secondary" className="text-xs">{feat.badge}</Badge>
                  </div>
                  <h3 className="font-bold text-base mb-2 group-hover:text-primary transition-colors">{feat.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{feat.desc}</p>
                  <div className="mt-4 flex items-center text-xs font-semibold text-primary gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    Explore <ArrowRight className="h-3 w-3" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SDG Section */}
      <section className="py-16 sm:py-20 bg-card">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-amber-100 text-amber-800 border border-amber-200 rounded-full px-3 py-1 text-xs font-bold mb-6">
                🇧🇩 SDG GOAL 8 CHAMPION
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold mb-4 leading-tight">
                Every Job is a Step Towards{" "}
                <span className="text-primary">Decent Work & Economic Growth</span>
              </h2>
              <p className="text-muted-foreground mb-6 leading-relaxed text-sm sm:text-base">
                Bangladesh is on track to graduate from LDC status by 2026. WorkBridge BD directly contributes to SDG Goal 8
                by connecting talent to opportunity, reducing unemployment, and empowering marginalised communities.
              </p>
              <div className="space-y-3">
                {SDG_TARGETS.map((t) => (
                  <div key={t.code} className="flex items-center gap-3">
                    <span className={`${t.color} text-white text-xs font-bold px-2 py-0.5 rounded-md shrink-0 w-10 text-center`}>
                      {t.code}
                    </span>
                    <span className="text-sm text-foreground/80">{t.text}</span>
                  </div>
                ))}
              </div>
              <Link href="/dashboard/analytics" className="mt-8 inline-block">
                <Button variant="outline" className="gap-2">
                  <TrendingUp className="h-4 w-4" /> View Live SDG Impact
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {DIVISIONS.map((d) => (
                <Link key={d.name} href={`/jobs?district=${d.name}`}>
                  <div className="bg-muted/50 border border-border rounded-xl p-4 text-center hover:bg-primary/5 hover:border-primary/20 transition-all cursor-pointer">
                    <span className="text-2xl block mb-2">{d.icon}</span>
                    <p className="font-semibold text-sm">{d.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{d.jobs} jobs</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 sm:py-20 bg-muted/20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold mb-3">Real Stories from Bangladesh</h2>
            <p className="text-muted-foreground text-sm">Join the growing community of professionals who found their path.</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-5">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="bg-card border border-border rounded-xl p-6">
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-foreground/80 leading-relaxed mb-5 italic">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-20 bg-gradient-to-br from-primary to-primary/80 text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-white/5 via-transparent to-transparent pointer-events-none" />
        <div className="container mx-auto px-4 text-center relative">
          <span className="text-3xl mb-4 block">🇧🇩</span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4">
            Ready to Build Your Future?
          </h2>
          <p className="text-primary-foreground/80 mb-8 max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
            Join thousands of professionals across all 8 divisions of Bangladesh who are building better careers — and a better Bangladesh — with WorkBridge BD.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/register">
              <Button size="lg" variant="secondary" className="w-full sm:w-auto text-base px-8 h-12">
                Create Free Account
              </Button>
            </Link>
            <Link href="/find-jobs">
              <Button size="lg" variant="outline" className="w-full sm:w-auto text-base px-8 h-12 border-white/30 text-primary-foreground hover:bg-white/10 bg-transparent">
                <Sparkles className="mr-2 h-4 w-4" /> Try AI Job Finder
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
