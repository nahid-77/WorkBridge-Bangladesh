import { Link } from "wouter";
import { Briefcase } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t bg-muted/40">
      <div className="container py-12 md:py-16 lg:py-20 mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4 md:col-span-2">
            <Link href="/" className="flex items-center space-x-2">
              <div className="bg-primary text-primary-foreground p-1.5 rounded-md">
                <Briefcase className="h-5 w-5" />
              </div>
              <span className="font-bold text-xl tracking-tight text-primary">
                WorkBridge BD
              </span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-sm">
              Bangladesh's premier digital employment bridge, connecting job seekers
              across all 8 divisions with meaningful opportunities while driving SDG Goal 8.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-4">Platform</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/jobs" className="hover:text-primary transition-colors">
                  Browse Jobs
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-primary transition-colors">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-4">Impact</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/" className="hover:text-primary transition-colors">
                  SDG Goal 8 Tracker
                </Link>
              </li>
              <li>
                <span className="text-muted-foreground/50">Divisional Insights</span>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} WorkBridge BD. Empowering Bangladesh.</p>
        </div>
      </div>
    </footer>
  );
}
