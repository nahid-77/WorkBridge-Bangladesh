import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { 
  LayoutDashboard, 
  Briefcase, 
  FileText, 
  BarChart, 
  Calculator, 
  MessageSquare, 
  User as UserIcon,
  LogOut,
  Map
} from "lucide-react";

export function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();

  if (!user) {
    setLocation("/login");
    return null;
  }

  const isEmployer = user.role === "employer";

  const navItems = [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/jobs", label: isEmployer ? "Manage Jobs" : "Saved Jobs", icon: Briefcase },
    { href: "/dashboard/applications", label: "Applications", icon: FileText },
    { href: "/dashboard/analytics", label: "Analytics & SDG", icon: BarChart },
    { href: "/dashboard/impact", label: "Impact Calculator", icon: Calculator },
    { href: "/dashboard/skill-roadmap", label: "AI Skill Roadmap", icon: Map, badge: "AI" },
    { href: "/dashboard/ai-counselor", label: "AI Counselor", icon: MessageSquare, badge: "AI" },
    { href: "/dashboard/profile", label: "Profile", icon: UserIcon },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-muted/30">
      <aside className="w-full md:w-64 bg-card border-r flex flex-col">
        <div className="p-4 border-b h-16 flex items-center">
          <Link href="/" className="flex items-center space-x-2 font-bold text-xl text-primary cursor-pointer">
            <Briefcase className="h-5 w-5" />
            <span>WorkBridge BD</span>
          </Link>
        </div>
        <div className="p-4 border-b">
          <p className="font-semibold">{user.name}</p>
          <p className="text-sm text-muted-foreground capitalize">{user.role}</p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between p-2 rounded-md transition-colors ${
                  isActive ? "bg-primary/10 text-primary font-medium" : "hover:bg-muted text-muted-foreground"
                }`}
              >
                <div className="flex items-center space-x-2">
                  <item.icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </div>
                {"badge" in item && item.badge && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t">
          <Button variant="ghost" className="w-full justify-start" onClick={() => { logout(); setLocation("/"); }}>
            <LogOut className="h-5 w-5 mr-2" />
            Log out
          </Button>
        </div>
      </aside>
      <main className="flex-1 p-4 md:p-8 overflow-auto">
        {children}
      </main>
    </div>
  );
}
