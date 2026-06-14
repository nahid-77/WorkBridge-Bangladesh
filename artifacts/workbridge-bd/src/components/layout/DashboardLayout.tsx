import { useState } from "react";
import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  Briefcase,
  FileText,
  BarChart3,
  Calculator,
  MessageSquare,
  User as UserIcon,
  LogOut,
  Map,
  Sparkles,
  Menu,
  X,
  ChevronRight,
} from "lucide-react";

export function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!user) {
    setLocation("/login");
    return null;
  }

  const isEmployer = user.role === "employer";

  const navItems = [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/jobs", label: isEmployer ? "Manage Jobs" : "Saved Jobs", icon: Briefcase },
    { href: "/dashboard/applications", label: "Applications", icon: FileText },
    { href: "/dashboard/analytics", label: "Analytics & SDG", icon: BarChart3 },
    { href: "/dashboard/impact", label: "Impact Calculator", icon: Calculator },
    { href: "/dashboard/skill-roadmap", label: "AI Skill Roadmap", icon: Map, badge: "AI" },
    { href: "/dashboard/ai-counselor", label: "AI Counselor", icon: MessageSquare, badge: "AI" },
    { href: "/dashboard/profile", label: "Profile", icon: UserIcon },
  ];

  const initials = user.name
    ? user.name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase()
    : "U";

  const SidebarContent = () => (
    <>
      {/* Brand */}
      <div className="p-4 border-b h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg text-primary">
          <div className="bg-primary text-primary-foreground p-1 rounded-md">
            <Briefcase className="h-4 w-4" />
          </div>
          <span className="tracking-tight">WorkBridge BD</span>
        </Link>
        <button
          onClick={() => setSidebarOpen(false)}
          className="md:hidden p-1 rounded-md hover:bg-muted"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* User card */}
      <div className="p-4 border-b">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-sm truncate">{user.name}</p>
            <p className="text-xs text-muted-foreground capitalize">{user.role}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors text-sm ${
                isActive
                  ? "bg-primary/10 text-primary font-semibold"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <item.icon className={`h-4 w-4 shrink-0 ${isActive ? "text-primary" : ""}`} />
                <span>{item.label}</span>
              </div>
              {"badge" in item && item.badge && (
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 flex items-center gap-0.5">
                  <Sparkles className="h-2.5 w-2.5" />{item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t">
        <button
          onClick={() => { logout(); setLocation("/"); }}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          <LogOut className="h-4 w-4" />
          <span>Log out</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex bg-muted/20">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-card border-r shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-72 bg-card border-r flex flex-col z-10 shadow-2xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile top bar */}
        <header className="md:hidden sticky top-0 z-40 h-14 border-b bg-card/95 backdrop-blur flex items-center justify-between px-4">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
            aria-label="Open sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Link href="/" className="flex items-center gap-1.5 font-bold text-primary">
            <Briefcase className="h-4 w-4" />
            <span className="text-sm">WorkBridge BD</span>
          </Link>
          <Link href="/dashboard/profile" className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
            {initials}
          </Link>
        </header>

        <main className="flex-1 p-4 md:p-8 overflow-auto">
          {/* Breadcrumb on mobile */}
          <div className="md:hidden flex items-center gap-1.5 text-xs text-muted-foreground mb-4">
            <Link href="/dashboard" className="hover:text-foreground">Dashboard</Link>
            {location !== "/dashboard" && (
              <>
                <ChevronRight className="h-3 w-3" />
                <span className="text-foreground">
                  {navItems.find((n) => n.href === location)?.label ?? "Page"}
                </span>
              </>
            )}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
