import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "./ui/button";
import { useAuth } from "@/lib/auth";
import { Briefcase, ChevronDown, Menu, X, Sparkles, Globe, Users, LayoutDashboard } from "lucide-react";

const EXPLORE_ITEMS = [
  {
    href: "/opportunities",
    label: "Opportunity Hub",
    desc: "All special pathways in one place",
    icon: "🌟",
  },
  {
    href: "/women-employment",
    label: "Women's Employment",
    desc: "Remote, home-based & empowerment",
    icon: "👩",
  },
  {
    href: "/freelancing",
    label: "Freelancing Hub",
    desc: "Platform guides & remote work",
    icon: "💻",
  },
  {
    href: "/overseas",
    label: "Overseas Employment",
    desc: "Verified international jobs",
    icon: "✈️",
  },
  {
    href: "/find-jobs",
    label: "AI Job Finder",
    desc: "Gemini AI matches you to live jobs",
    badge: "AI",
    icon: "🤖",
  },
  {
    href: "/dashboard/skill-roadmap",
    label: "AI Skill Roadmap",
    desc: "Personalized learning plan",
    badge: "AI",
    icon: "🗺️",
  },
];

export function NavBar() {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const [exploreOpen, setExploreOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setExploreOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close mobile menu on route change
  useEffect(() => { setMobileOpen(false); setExploreOpen(false); }, [location]);

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center mx-auto px-4">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2 mr-6 shrink-0">
            <div className="bg-primary text-primary-foreground p-1.5 rounded-md">
              <Briefcase className="h-5 w-5" />
            </div>
            <span className="font-bold text-lg tracking-tight text-primary hidden sm:inline-block">
              WorkBridge <span className="text-foreground/80">BD</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center space-x-1 text-sm font-medium flex-1">
            <Link
              href="/jobs"
              className="px-3 py-2 rounded-md transition-colors hover:text-foreground hover:bg-muted text-foreground/60"
              data-testid="link-nav-jobs"
            >
              Browse Jobs
            </Link>

            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setExploreOpen((o) => !o)}
                data-testid="btn-nav-explore"
                className="flex items-center gap-1 px-3 py-2 rounded-md transition-colors hover:text-foreground hover:bg-muted text-foreground/60"
              >
                Explore
                <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${exploreOpen ? "rotate-180" : ""}`} />
              </button>
              {exploreOpen && (
                <div className="absolute left-0 top-full mt-2 w-80 bg-background border border-border rounded-xl shadow-xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="p-1.5">
                    {EXPLORE_ITEMS.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setExploreOpen(false)}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted transition-colors group"
                      >
                        <span className="text-lg w-7 text-center shrink-0">{item.icon}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                              {item.label}
                            </span>
                            {item.badge && (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 flex items-center gap-0.5">
                                <Sparkles className="h-2.5 w-2.5" />{item.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Desktop auth */}
          <div className="hidden md:flex items-center gap-2 ml-auto">
            {user ? (
              <>
                <Link href="/dashboard" data-testid="link-nav-dashboard">
                  <Button variant="ghost" size="sm">
                    <LayoutDashboard className="h-4 w-4 mr-1.5" />
                    Dashboard
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => { logout(); setLocation("/"); }}
                  data-testid="button-nav-logout"
                >
                  Log out
                </Button>
              </>
            ) : (
              <>
                <Link href="/login" data-testid="link-nav-login">
                  <Button variant="ghost" size="sm">Log in</Button>
                </Link>
                <Link href="/register" data-testid="link-nav-register">
                  <Button size="sm">Sign up</Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile: auth + hamburger */}
          <div className="flex items-center gap-2 ml-auto md:hidden">
            {user ? (
              <Link href="/dashboard">
                <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                  <LayoutDashboard className="h-4 w-4" />
                </Button>
              </Link>
            ) : (
              <Link href="/login">
                <Button size="sm" variant="ghost" className="text-xs h-8 px-3">Log in</Button>
              </Link>
            )}
            <button
              onClick={() => setMobileOpen((o) => !o)}
              className="p-2 rounded-md hover:bg-muted transition-colors"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <div className="absolute top-16 left-0 right-0 bg-background border-b shadow-xl z-50 max-h-[85vh] overflow-y-auto">
            <div className="p-4 space-y-1">
              <Link href="/jobs" className="flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-muted font-medium">
                <Briefcase className="h-4 w-4 text-muted-foreground" /> Browse Jobs
              </Link>

              <div className="border-t border-border/50 pt-2 mt-2">
                <p className="px-3 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Explore</p>
                {EXPLORE_ITEMS.map((item) => (
                  <Link key={item.href} href={item.href} className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted">
                    <span className="text-base w-6 text-center">{item.icon}</span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{item.label}</span>
                        {item.badge && (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                  </Link>
                ))}
              </div>

              <div className="border-t border-border/50 pt-2 mt-2">
                {user ? (
                  <>
                    <div className="px-3 py-2 mb-1">
                      <p className="font-semibold text-sm">{user.name}</p>
                      <p className="text-xs text-muted-foreground capitalize">{user.role}</p>
                    </div>
                    <Link href="/dashboard" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted">
                      <LayoutDashboard className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">Dashboard</span>
                    </Link>
                    <button
                      onClick={() => { logout(); setLocation("/"); setMobileOpen(false); }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted text-left text-destructive"
                    >
                      <X className="h-4 w-4" /> Log out
                    </button>
                  </>
                ) : (
                  <div className="flex flex-col gap-2 p-2">
                    <Link href="/register">
                      <Button className="w-full">Sign up — it's free</Button>
                    </Link>
                    <Link href="/login">
                      <Button variant="outline" className="w-full">Log in</Button>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
