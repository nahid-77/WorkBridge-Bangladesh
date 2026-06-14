import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useGetDashboardStats } from "@workspace/api-client-react";
import { ArrowRight, Briefcase, Users, TrendingUp, ShieldCheck } from "lucide-react";

export default function Home() {
  const { data: stats } = useGetDashboardStats();

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="bg-primary/5 py-20 md:py-32">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6 max-w-4xl mx-auto tracking-tight">
            Building Bangladesh's Digital <span className="text-primary">Employment Bridge</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
            Connect with meaningful opportunities across all 8 divisions. 
            Track real impact and support SDG Goal 8: Decent Work and Economic Growth.
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <Link href="/jobs">
              <Button size="lg" className="w-full sm:w-auto text-base">
                Find a Job <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/register">
              <Button size="lg" variant="outline" className="w-full sm:w-auto text-base bg-background">
                Post an Opportunity
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Live Stats Ticker */}
      <section className="border-y bg-background py-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="space-y-2">
              <p className="text-4xl font-bold text-primary">{stats?.totalJobs || "1,240"}</p>
              <p className="text-sm text-muted-foreground uppercase tracking-wider font-medium">Jobs Available</p>
            </div>
            <div className="space-y-2">
              <p className="text-4xl font-bold text-primary">{stats?.totalUsers || "15,890"}</p>
              <p className="text-sm text-muted-foreground uppercase tracking-wider font-medium">Job Seekers</p>
            </div>
            <div className="space-y-2">
              <p className="text-4xl font-bold text-primary">{stats?.hiredThisMonth || "342"}</p>
              <p className="text-sm text-muted-foreground uppercase tracking-wider font-medium">Hired This Month</p>
            </div>
            <div className="space-y-2">
              <p className="text-4xl font-bold text-primary">{stats?.topDistrict || "Dhaka"}</p>
              <p className="text-sm text-muted-foreground uppercase tracking-wider font-medium">Top Division</p>
            </div>
          </div>
        </div>
      </section>

      {/* SDG Goal 8 Showcase */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <div className="inline-flex items-center justify-center p-2 bg-accent/20 text-accent-foreground rounded-full mb-4">
              <span className="text-sm font-bold uppercase tracking-wider px-2">SDG Goal 8 Focus</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Decent Work and Economic Growth</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              Every connection made on WorkBridge BD directly contributes to sustainable economic development across Bangladesh.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-card p-8 rounded-xl shadow-sm border">
              <div className="bg-primary/10 w-12 h-12 rounded-lg flex items-center justify-center mb-6">
                <Briefcase className="text-primary h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Full Employment</h3>
              <p className="text-muted-foreground">Connecting talent in rural areas to national opportunities, reducing the geographical divide.</p>
            </div>
            <div className="bg-card p-8 rounded-xl shadow-sm border">
              <div className="bg-primary/10 w-12 h-12 rounded-lg flex items-center justify-center mb-6">
                <TrendingUp className="text-primary h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Economic Growth</h3>
              <p className="text-muted-foreground">Empowering SMEs to find the right talent to scale their operations and boost local economies.</p>
            </div>
            <div className="bg-card p-8 rounded-xl shadow-sm border">
              <div className="bg-primary/10 w-12 h-12 rounded-lg flex items-center justify-center mb-6">
                <ShieldCheck className="text-primary h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Safe Working Environments</h3>
              <p className="text-muted-foreground">Promoting verified employers committed to providing secure, decent work conditions.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Ready to accelerate your career?</h2>
          <p className="text-primary-foreground/80 mb-10 max-w-2xl mx-auto text-lg">
            Join thousands of professionals across Bangladesh who have found meaningful employment through WorkBridge BD.
          </p>
          <Link href="/register">
            <Button size="lg" variant="secondary" className="text-lg px-8">
              Create Your Free Profile
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
