import { useState } from "react";
import { Link } from "wouter";
import { useListApplications, useUpdateApplication } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, FileText, Building2, Calendar, ChevronDown, ChevronUp } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

const STATUS_STYLES: Record<string, { badge: string; label: string }> = {
  pending:  { badge: "bg-amber-100 text-amber-800 border-amber-200", label: "Pending Review" },
  reviewed: { badge: "bg-blue-100 text-blue-800 border-blue-200", label: "Under Review" },
  accepted: { badge: "bg-green-100 text-green-800 border-green-200", label: "Accepted" },
  rejected: { badge: "bg-red-100 text-red-800 border-red-200", label: "Not Selected" },
};

interface ApplicationRow {
  id: number;
  jobId: number;
  status: string;
  coverLetter?: string | null;
  jobTitle?: string | null;
  company?: string | null;
  applicantName?: string | null;
  createdAt: string;
}

export default function DashboardApplications() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const isEmployer = user?.role === "employer";

  const { data, isLoading } = useListApplications();
  const { mutate: updateApp, isPending: updating } = useUpdateApplication();

  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [statusUpdating, setStatusUpdating] = useState<number | null>(null);

  const applications = (data ?? []) as ApplicationRow[];

  const handleStatusChange = (appId: number, status: string) => {
    setStatusUpdating(appId);
    updateApp(
      { id: appId, data: { status } },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: ["/api/applications"] });
          setStatusUpdating(null);
        },
        onError: () => setStatusUpdating(null),
      }
    );
  };

  if (isLoading) {
    return <div className="flex justify-center py-20"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          {isEmployer ? "Received Applications" : "My Applications"}
        </h1>
        <p className="text-muted-foreground mt-1">
          {isEmployer
            ? "Review and manage job applications from candidates."
            : "Track the status of all your submitted applications."}
        </p>
      </div>

      {/* Summary row */}
      {applications.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {(["pending", "reviewed", "accepted", "rejected"] as const).map((s) => {
            const count = applications.filter((a) => a.status === s).length;
            return (
              <Card key={s} className="text-center">
                <CardContent className="pt-4 pb-4">
                  <p className="text-2xl font-bold">{count}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{STATUS_STYLES[s].label}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {applications.length === 0 ? (
        <div className="text-center py-20 bg-muted/20 rounded-xl border border-dashed border-border">
          <FileText className="h-12 w-12 mx-auto mb-3 text-muted-foreground/40" />
          <h3 className="font-semibold mb-1">No applications yet</h3>
          <p className="text-sm text-muted-foreground mb-4">
            {isEmployer ? "No applications received for your job posts." : "Browse jobs and apply to get started."}
          </p>
          {!isEmployer && <Link href="/jobs"><Button>Browse Jobs</Button></Link>}
        </div>
      ) : (
        <div className="space-y-3">
          {applications.map((app) => {
            const style = STATUS_STYLES[app.status] ?? STATUS_STYLES.pending;
            const isExpanded = expandedId === app.id;
            return (
              <Card key={app.id} className="overflow-hidden">
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-sm">{app.jobTitle ?? `Job #${app.jobId}`}</h3>
                        <span className={`inline-flex text-xs font-semibold px-2 py-0.5 rounded-full border ${style.badge}`}>
                          {style.label}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                        {app.company && (
                          <span className="flex items-center gap-1"><Building2 className="h-3 w-3" />{app.company}</span>
                        )}
                        {isEmployer && app.applicantName && (
                          <span className="flex items-center gap-1">👤 {app.applicantName}</span>
                        )}
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(app.createdAt).toLocaleDateString("en-BD", { day: "numeric", month: "short", year: "numeric" })}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {isEmployer && app.status !== "accepted" && app.status !== "rejected" && (
                        <>
                          <Button
                            size="sm"
                            className="h-7 text-xs bg-green-600 hover:bg-green-700"
                            disabled={statusUpdating === app.id || updating}
                            onClick={() => handleStatusChange(app.id, "accepted")}
                            data-testid={`btn-accept-${app.id}`}
                          >
                            {statusUpdating === app.id ? <Loader2 className="h-3 w-3 animate-spin" /> : "Accept"}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs text-red-600 border-red-200 hover:bg-red-50"
                            disabled={statusUpdating === app.id || updating}
                            onClick={() => handleStatusChange(app.id, "rejected")}
                            data-testid={`btn-reject-${app.id}`}
                          >
                            Reject
                          </Button>
                        </>
                      )}
                      {app.coverLetter && (
                        <button
                          onClick={() => setExpandedId(isExpanded ? null : app.id)}
                          className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 p-1"
                        >
                          Cover Letter {isExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                        </button>
                      )}
                      <Link href={`/jobs/${app.jobId}`}>
                        <Button size="sm" variant="ghost" className="h-7 text-xs">View Job</Button>
                      </Link>
                    </div>
                  </div>

                  {isExpanded && app.coverLetter && (
                    <div className="mt-3 pt-3 border-t border-border/50">
                      <p className="text-xs font-semibold text-muted-foreground mb-1.5">Cover Letter</p>
                      <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap bg-muted/30 rounded-lg p-3">
                        {app.coverLetter}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
