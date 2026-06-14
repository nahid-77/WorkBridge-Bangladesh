import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/lib/auth";
import NotFound from "@/pages/not-found";

// Layouts
import { AppLayout } from "@/components/layout/AppLayout";
import { DashboardLayout } from "@/components/layout/DashboardLayout";

// Public Pages
import Home from "@/pages/home";
import Jobs from "@/pages/jobs";
import JobDetail from "@/pages/job-detail";
import Login from "@/pages/login";
import Register from "@/pages/register";
import FindJobs from "@/pages/find-jobs";
import Opportunities from "@/pages/opportunities";
import WomenEmployment from "@/pages/women-employment";
import Freelancing from "@/pages/freelancing";
import Overseas from "@/pages/overseas";

// Dashboard Pages
import DashboardOverview from "@/pages/dashboard/index";
import DashboardJobs from "@/pages/dashboard/jobs";
import DashboardApplications from "@/pages/dashboard/applications";
import DashboardAnalytics from "@/pages/dashboard/analytics";
import DashboardImpact from "@/pages/dashboard/impact";
import DashboardAiCounselor from "@/pages/dashboard/ai-counselor";
import DashboardProfile from "@/pages/dashboard/profile";
import SkillRoadmap from "@/pages/dashboard/skill-roadmap";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/">
        <AppLayout><Home /></AppLayout>
      </Route>
      <Route path="/jobs">
        <AppLayout><Jobs /></AppLayout>
      </Route>
      <Route path="/jobs/:id">
        {(params) => <AppLayout><JobDetail id={params.id} /></AppLayout>}
      </Route>
      <Route path="/login">
        <AppLayout><Login /></AppLayout>
      </Route>
      <Route path="/register">
        <AppLayout><Register /></AppLayout>
      </Route>
      <Route path="/find-jobs">
        <AppLayout><FindJobs /></AppLayout>
      </Route>
      <Route path="/opportunities">
        <AppLayout><Opportunities /></AppLayout>
      </Route>
      <Route path="/women-employment">
        <AppLayout><WomenEmployment /></AppLayout>
      </Route>
      <Route path="/freelancing">
        <AppLayout><Freelancing /></AppLayout>
      </Route>
      <Route path="/overseas">
        <AppLayout><Overseas /></AppLayout>
      </Route>

      {/* Dashboard Routes */}
      <Route path="/dashboard">
        <DashboardLayout><DashboardOverview /></DashboardLayout>
      </Route>
      <Route path="/dashboard/jobs">
        <DashboardLayout><DashboardJobs /></DashboardLayout>
      </Route>
      <Route path="/dashboard/applications">
        <DashboardLayout><DashboardApplications /></DashboardLayout>
      </Route>
      <Route path="/dashboard/analytics">
        <DashboardLayout><DashboardAnalytics /></DashboardLayout>
      </Route>
      <Route path="/dashboard/impact">
        <DashboardLayout><DashboardImpact /></DashboardLayout>
      </Route>
      <Route path="/dashboard/ai-counselor">
        <DashboardLayout><DashboardAiCounselor /></DashboardLayout>
      </Route>
      <Route path="/dashboard/profile">
        <DashboardLayout><DashboardProfile /></DashboardLayout>
      </Route>
      <Route path="/dashboard/skill-roadmap">
        <DashboardLayout><SkillRoadmap /></DashboardLayout>
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
