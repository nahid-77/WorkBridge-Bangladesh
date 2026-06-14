import { useGetSdgProgress, useGetDistrictHeatmap, useGetDashboardStats } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, TrendingUp, Users, MapPin, Award } from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, RadialBarChart, RadialBar, Legend,
} from "recharts";

interface SdgProgressData {
  totalEmployed: number;
  incomeGrowthPercent: number;
  familiesImpacted: number;
  districtsActive: number;
  goal8Score: number;
  monthlyProgress: Array<{ month: string; employed: number; applications: number }>;
}

interface DistrictRow {
  district: string;
  division: string;
  employed: number;
  jobsAvailable: number;
  growthRate: number;
}

const SDG_GOALS = [
  { target: "8.1", label: "Sustain per-capita economic growth", color: "#16a34a" },
  { target: "8.3", label: "Promote decent job creation & entrepreneurship", color: "#2563eb" },
  { target: "8.5", label: "Full, productive employment & equal pay", color: "#9333ea" },
  { target: "8.6", label: "Reduce youth not in employment/education", color: "#f59e0b" },
  { target: "8.8", label: "Protect labour rights & safe workplaces", color: "#ef4444" },
];

export default function DashboardAnalytics() {
  const { data: sdg, isLoading: sdgLoading } = useGetSdgProgress();
  const { data: heatmap, isLoading: heatLoading } = useGetDistrictHeatmap();
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();

  const sdgData = sdg as SdgProgressData | undefined;
  const heatmapData = (heatmap as DistrictRow[] | undefined) ?? [];

  const isLoading = sdgLoading || heatLoading || statsLoading;

  if (isLoading) {
    return <div className="flex justify-center py-20"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>;
  }

  const topDistricts = [...heatmapData]
    .sort((a, b) => b.employed - a.employed)
    .slice(0, 8);

  const radialData = [
    { name: "SDG 8 Score", value: sdgData?.goal8Score ?? 0, fill: "#16a34a" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Analytics & SDG Impact</h1>
        <p className="text-muted-foreground mt-1">Real-time tracking of Bangladesh's SDG Goal 8 — Decent Work & Economic Growth</p>
      </div>

      {/* KPI cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Jobs Listed", value: stats?.totalJobs ?? 0, icon: TrendingUp, color: "text-green-600", bg: "bg-green-50" },
          { label: "People Employed", value: sdgData?.totalEmployed ?? 0, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
          { label: "Districts Active", value: sdgData?.districtsActive ?? 0, icon: MapPin, color: "text-violet-600", bg: "bg-violet-50" },
          { label: "SDG 8 Score", value: `${sdgData?.goal8Score ?? 0}`, icon: Award, color: "text-amber-600", bg: "bg-amber-50" },
        ].map((kpi) => (
          <Card key={kpi.label}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{kpi.label}</CardTitle>
              <div className={`p-2 rounded-lg ${kpi.bg}`}>
                <kpi.icon className={`h-4 w-4 ${kpi.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{typeof kpi.value === "number" ? kpi.value.toLocaleString() : kpi.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Monthly employment chart */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Monthly Employment & Applications (Last 6 Months)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={sdgData?.monthlyProgress ?? []} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorEmployed" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16a34a" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorApplications" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="applications" name="Applications" stroke="#2563eb" fill="url(#colorApplications)" strokeWidth={2} />
                <Area type="monotone" dataKey="employed" name="Employed" stroke="#16a34a" fill="url(#colorEmployed)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* SDG 8 Score gauge */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">SDG Goal 8 Progress Score</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center">
            <ResponsiveContainer width="100%" height={180}>
              <RadialBarChart
                cx="50%" cy="50%" innerRadius="55%" outerRadius="80%"
                barSize={14} data={radialData} startAngle={180} endAngle={0}
              >
                <RadialBar background dataKey="value" cornerRadius={6} fill="#16a34a" />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="text-center -mt-4">
              <p className="text-4xl font-bold text-primary">{sdgData?.goal8Score ?? 0}</p>
              <p className="text-xs text-muted-foreground">out of 100</p>
            </div>
            <div className="mt-4 w-full space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Families Impacted</span>
                <span className="font-semibold">{(sdgData?.familiesImpacted ?? 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Income Growth</span>
                <span className="font-semibold text-green-600">+{sdgData?.incomeGrowthPercent ?? 0}%</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* District heatmap bar chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Employment by District (Top 8)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={topDistricts} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="district" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip
                formatter={(val: number, name: string) => [val.toLocaleString(), name]}
              />
              <Legend />
              <Bar dataKey="employed" name="People Employed" fill="#16a34a" radius={[4, 4, 0, 0]} />
              <Bar dataKey="jobsAvailable" name="Jobs Available" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* SDG sub-goals */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">SDG Goal 8 Sub-Targets We Address</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {SDG_GOALS.map((g, i) => {
              const score = Math.max(15, Math.min(95, (sdgData?.goal8Score ?? 50) - i * 8 + i * 5));
              return (
                <div key={g.target} className="flex items-center gap-4">
                  <div className="w-12 text-xs font-bold text-center px-1.5 py-0.5 rounded-md text-white shrink-0" style={{ backgroundColor: g.color }}>
                    {g.target}
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-foreground/80 mb-1.5">{g.label}</p>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="h-2 rounded-full transition-all" style={{ width: `${score}%`, backgroundColor: g.color }} />
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-muted-foreground w-8 text-right">{score}%</span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
