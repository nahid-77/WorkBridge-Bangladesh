import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Loader2, TrendingUp, Users, DollarSign, Award, RotateCcw } from "lucide-react";

interface ImpactResult {
  incomeGrowthPercent: number;
  monthlyIncrease: number;
  annualIncrease: number;
  familiesImpacted: number;
  sdgContributionScore: number;
  employmentCategory: string;
}

const DISTRICTS = [
  "Dhaka", "Gazipur", "Chattogram", "Sylhet", "Rajshahi", "Khulna",
  "Barishal", "Mymensingh", "Rangpur", "Cox's Bazar", "Bogura", "Comilla",
];

const CATEGORY_COLORS: Record<string, string> = {
  "Professional": "bg-green-100 text-green-800 border-green-200",
  "Mid Level": "bg-blue-100 text-blue-800 border-blue-200",
  "Junior": "bg-amber-100 text-amber-800 border-amber-200",
  "Entry Level": "bg-gray-100 text-gray-700 border-gray-200",
};

const SDG_TARGETS = [
  { icon: "8.1", label: "Economic growth per capita", color: "#16a34a" },
  { icon: "8.5", label: "Full & productive employment", color: "#2563eb" },
  { icon: "8.6", label: "Reduce youth unemployment", color: "#9333ea" },
  { icon: "1.1", label: "Eradicate extreme poverty", color: "#f59e0b" },
];

export default function DashboardImpact() {
  const [form, setForm] = useState({
    previousIncome: "",
    currentIncome: "",
    district: "",
    familySize: "4",
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ImpactResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

  const handleCalculate = async () => {
    const prev = parseInt(form.previousIncome);
    const curr = parseInt(form.currentIncome);
    if (!prev || !curr || prev <= 0 || curr <= 0) {
      setError("Please enter valid income amounts.");
      return;
    }
    if (curr <= prev) {
      setError("Current income should be higher than previous income to calculate growth.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`${BASE}/api/analytics/impact-calculator`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          previousIncome: prev,
          currentIncome: curr,
          district: form.district || "Dhaka",
          familySize: parseInt(form.familySize),
        }),
      });
      if (!res.ok) throw new Error("Calculation failed");
      setResult(await res.json());
    } catch {
      setError("Could not calculate impact. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setForm({ previousIncome: "", currentIncome: "", district: "", familySize: "4" });
    setError(null);
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">SDG Impact Calculator</h1>
        <p className="text-muted-foreground mt-1">
          Calculate your personal contribution to Bangladesh's SDG Goal 8 — Decent Work & Economic Growth.
        </p>
      </div>

      {!result ? (
        <Card className="shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold">Enter Your Income Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Previous Monthly Income (BDT)</label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-sm text-muted-foreground">৳</span>
                  <Input
                    data-testid="input-prev-income"
                    type="number"
                    min="0"
                    placeholder="e.g. 18000"
                    className="pl-7"
                    value={form.previousIncome}
                    onChange={(e) => setForm({ ...form, previousIncome: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Current Monthly Income (BDT)</label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-sm text-muted-foreground">৳</span>
                  <Input
                    data-testid="input-curr-income"
                    type="number"
                    min="0"
                    placeholder="e.g. 35000"
                    className="pl-7"
                    value={form.currentIncome}
                    onChange={(e) => setForm({ ...form, currentIncome: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Your District</label>
                <Select value={form.district} onValueChange={(v) => setForm({ ...form, district: v })}>
                  <SelectTrigger data-testid="select-district">
                    <SelectValue placeholder="Select district" />
                  </SelectTrigger>
                  <SelectContent>
                    {DISTRICTS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Family Size</label>
                <Select value={form.familySize} onValueChange={(v) => setForm({ ...form, familySize: v })}>
                  <SelectTrigger data-testid="select-family-size">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["1", "2", "3", "4", "5", "6", "7", "8+"].map((n) => (
                      <SelectItem key={n} value={n === "8+" ? "8" : n}>{n} {n === "1" ? "person" : "people"}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {error && (
              <div className="rounded-lg bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <Button
              onClick={handleCalculate}
              disabled={loading}
              data-testid="btn-calculate"
              className="w-full h-11 font-semibold"
            >
              {loading ? (
                <span className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" />Calculating...</span>
              ) : "Calculate My SDG Impact"}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-5">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">Your Impact Report</h2>
              <p className="text-sm text-muted-foreground mt-0.5">Based on your income data</p>
            </div>
            <Button variant="outline" size="sm" onClick={handleReset} data-testid="btn-reset">
              <RotateCcw className="h-3.5 w-3.5 mr-1.5" />Recalculate
            </Button>
          </div>

          {/* Category badge */}
          <div className="flex items-center gap-3">
            <span className={`text-sm font-semibold px-3 py-1.5 rounded-full border ${CATEGORY_COLORS[result.employmentCategory] ?? CATEGORY_COLORS["Entry Level"]}`}>
              {result.employmentCategory} Employment
            </span>
            <span className="text-sm text-muted-foreground">
              SDG Score: <span className="font-bold text-primary">{result.sdgContributionScore}/100</span>
            </span>
          </div>

          {/* KPI grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              {
                icon: TrendingUp,
                label: "Income Growth",
                value: `+${result.incomeGrowthPercent.toFixed(1)}%`,
                sub: "vs. previous income",
                color: "text-green-600 bg-green-50",
              },
              {
                icon: DollarSign,
                label: "Extra Monthly",
                value: `৳${result.monthlyIncrease.toLocaleString()}`,
                sub: "more per month",
                color: "text-blue-600 bg-blue-50",
              },
              {
                icon: DollarSign,
                label: "Extra Annually",
                value: `৳${result.annualIncrease.toLocaleString()}`,
                sub: "more per year",
                color: "text-violet-600 bg-violet-50",
              },
              {
                icon: Users,
                label: "Lives Impacted",
                value: result.familiesImpacted,
                sub: "family members",
                color: "text-amber-600 bg-amber-50",
              },
            ].map((kpi) => (
              <Card key={kpi.label}>
                <CardContent className="pt-4 pb-4 text-center">
                  <div className={`w-9 h-9 rounded-xl ${kpi.color} flex items-center justify-center mx-auto mb-2`}>
                    <kpi.icon className="h-4 w-4" />
                  </div>
                  <p className="text-xl font-bold">{kpi.value}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{kpi.label}</p>
                  <p className="text-[10px] text-muted-foreground/70">{kpi.sub}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* SDG score bar */}
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="pt-5 pb-5">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-primary" />
                  <p className="font-semibold">Your SDG Goal 8 Contribution Score</p>
                </div>
                <p className="text-2xl font-bold text-primary">{result.sdgContributionScore}</p>
              </div>
              <div className="w-full bg-white/60 rounded-full h-3">
                <div
                  className="h-3 rounded-full bg-primary transition-all"
                  style={{ width: `${result.sdgContributionScore}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                {result.sdgContributionScore >= 70 ? "Excellent contribution! You are a strong driver of Bangladesh's economic growth." :
                 result.sdgContributionScore >= 40 ? "Good progress! Your employment is making a meaningful difference." :
                 "Every step counts. Keep growing your income and skills to increase your impact."}
              </p>
            </CardContent>
          </Card>

          {/* SDG targets */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">SDG Targets You Are Contributing To</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {SDG_TARGETS.map((t) => (
                <div key={t.icon} className="flex items-center gap-3">
                  <span className="w-10 h-6 rounded text-xs font-bold text-white flex items-center justify-center shrink-0" style={{ backgroundColor: t.color }}>
                    {t.icon}
                  </span>
                  <p className="text-sm text-foreground/80">{t.label}</p>
                  <span className="ml-auto">
                    <svg className="h-4 w-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
