import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "./ui/button";
import { useAuth } from "@/lib/auth";
import { Briefcase, ChevronDown } from "lucide-react";

const EXPLORE_ITEMS = [
  {
    href: "/opportunities",
    label: "Opportunity Hub",
    desc: "All special pathways in one place",
  },
  {
    href: "/women-employment",
    label: "Women's Employment",
    desc: "Remote, home-based & empowerment",
  },
  {
    href: "/freelancing",
    label: "Freelancing Hub",
    desc: "Platform guides & remote work",
  },
  {
    href: "/overseas",
    label: "Overseas Employment",
    desc: "Verified international jobs",
  },
  {
    href: "/find-jobs",
    label: "AI Job Finder",
    desc: "Gemini AI matches you to live jobs",
    badge: "AI",
  },
  {
    href: "/dashboard/skill-roadmap",
    label: "AI Skill Roadmap",
    desc: "Personalized learning plan",
    badge: "AI",
  },
];

export function NavBar() {
  const { user, logout } = useAuth();
  const [_, setLocation] = useLocation();
  const [exploreOpen, setExploreOpen] = useState(false);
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

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center mx-auto px-4">
        <Link href="/" className="flex items-center space-x-2 mr-6">
          <div className="bg-primary text-primary-foreground p-1.5 rounded-md">
            <Briefcase className="h-5 w-5" />
          </div>
          <span className="hidden font-bold sm:inline-block text-xl tracking-tight text-primary">
            WorkBridge BD
          </span>
        </Link>

        <nav className="flex items-center space-x-1 text-sm font-medium">
          <Link
            href="/jobs"
            className="px-3 py-2 rounded-md transition-colors hover:text-foreground hover:bg-muted text-foreground/60"
            data-testid="link-nav-jobs"
          >
            Browse Jobs
          </Link>

          {/* Explore dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setExploreOpen((o) => !o)}
              data-testid="btn-nav-explore"
              className="flex items-center gap-1 px-3 py-2 rounded-md transition-colors hover:text-foreground hover:bg-muted text-foreground/60"
            >
              Explore
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${exploreOpen ? "rotate-180" : ""}`} />
            </button>
            {exploreOpen && (
              <div className="absolute left-0 top-full mt-1.5 w-72 bg-background border rounded-xl shadow-lg overflow-hidden z-50">
                <div className="p-1.5">
                  {EXPLORE_ITEMS.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setExploreOpen(false)}
                      className="flex items-start gap-3 px-3 py-2.5 rounded-lg hover:bg-muted transition-colors group"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                            {item.label}
                          </span>
                          {item.badge && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                              {item.badge}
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

        <div className="flex flex-1 items-center justify-end space-x-4">
          <nav className="flex items-center space-x-2">
            {user ? (
              <>
                <Link href="/dashboard" data-testid="link-nav-dashboard">
                  <Button variant="ghost">Dashboard</Button>
                </Link>
                <Button
                  variant="outline"
                  onClick={() => {
                    logout();
                    setLocation("/");
                  }}
                  data-testid="button-nav-logout"
                >
                  Log out
                </Button>
              </>
            ) : (
              <>
                <Link href="/login" data-testid="link-nav-login">
                  <Button variant="ghost">Log in</Button>
                </Link>
                <Link href="/register" data-testid="link-nav-register">
                  <Button>Sign up</Button>
                </Link>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
