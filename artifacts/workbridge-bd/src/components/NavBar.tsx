import { Link, useLocation } from "wouter";
import { Button } from "./ui/button";
import { useAuth } from "@/lib/auth";
import { Briefcase } from "lucide-react";

export function NavBar() {
  const { user, logout } = useAuth();
  const [_, setLocation] = useLocation();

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
        <nav className="flex items-center space-x-6 text-sm font-medium">
          <Link
            href="/jobs"
            className="transition-colors hover:text-foreground/80 text-foreground/60"
            data-testid="link-nav-jobs"
          >
            Browse Jobs
          </Link>
          <Link
            href="/find-jobs"
            className="transition-colors hover:text-foreground/80 text-foreground/60 flex items-center gap-1.5"
            data-testid="link-nav-find-jobs"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            AI Job Finder
          </Link>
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
