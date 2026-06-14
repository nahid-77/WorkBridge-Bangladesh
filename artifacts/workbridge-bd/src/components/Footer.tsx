import { Link } from "wouter";
import { Briefcase, Heart, Sparkles } from "lucide-react";

const LINKS = {
  Platform: [
    { label: "Browse Jobs", href: "/jobs" },
    { label: "AI Job Finder", href: "/find-jobs" },
    { label: "AI Skill Roadmap", href: "/dashboard/skill-roadmap" },
    { label: "Create Account", href: "/register" },
    { label: "Employer Login", href: "/login" },
  ],
  Explore: [
    { label: "Opportunity Hub", href: "/opportunities" },
    { label: "Women's Employment", href: "/women-employment" },
    { label: "Freelancing Hub", href: "/freelancing" },
    { label: "Overseas Jobs", href: "/overseas" },
  ],
  "SDG Impact": [
    { label: "Analytics Dashboard", href: "/dashboard/analytics" },
    { label: "Impact Calculator", href: "/dashboard/impact" },
    { label: "SDG Goal 8 Tracker", href: "/dashboard/analytics" },
    { label: "District Heatmap", href: "/dashboard/analytics" },
  ],
};

const SDG_BADGES = [
  { code: "8.1", label: "Economic Growth" },
  { code: "8.3", label: "Decent Jobs" },
  { code: "8.5", label: "Full Employment" },
  { code: "8.6", label: "Youth Work" },
  { code: "8.8", label: "Labour Rights" },
];

export function Footer() {
  return (
    <footer className="border-t bg-card">
      <div className="container mx-auto px-4 py-12 sm:py-16">
        {/* Top section */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
          {/* Brand col */}
          <div className="sm:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="bg-primary text-primary-foreground p-1.5 rounded-md">
                <Briefcase className="h-4 w-4" />
              </div>
              <span className="font-bold text-lg tracking-tight text-primary">WorkBridge BD</span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed mb-5 max-w-xs">
              Bangladesh's digital employment bridge — connecting job seekers across all 8 divisions
              with meaningful opportunities while driving SDG Goal 8: Decent Work & Economic Growth.
            </p>

            {/* SDG badges */}
            <div className="flex flex-wrap gap-1.5">
              {SDG_BADGES.map((b) => (
                <span key={b.code} className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-md bg-primary/10 text-primary border border-primary/20">
                  {b.code} <span className="font-normal text-muted-foreground">{b.label}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(LINKS).map(([group, items]) => (
            <div key={group}>
              <h3 className="font-semibold text-sm mb-4">{group}</h3>
              <ul className="space-y-2.5">
                {items.map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* AI promo strip */}
        <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 mb-8 flex flex-col sm:flex-row items-center gap-3 justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
              <Sparkles className="h-4 w-4 text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold">AI-Powered Career Tools</p>
              <p className="text-xs text-muted-foreground">Job Finder · Skill Roadmap · Career Counselor — all free, powered by Google Gemini</p>
            </div>
          </div>
          <Link href="/find-jobs" className="shrink-0">
            <span className="text-xs font-semibold text-primary hover:underline">Try AI Job Finder →</span>
          </Link>
        </div>

        {/* Bottom bar */}
        <div className="pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <p className="flex items-center gap-1.5">
            © {new Date().getFullYear()} WorkBridge BD. Made with{" "}
            <Heart className="h-3 w-3 text-red-500 fill-red-500" />{" "}
            for Bangladesh.
          </p>
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 border border-green-200 px-2 py-0.5 rounded-full text-[10px] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> Live
            </span>
            <span>Contributing to UN SDG Goal 8</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
