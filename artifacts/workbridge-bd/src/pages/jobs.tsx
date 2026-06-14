import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useListJobs } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, Briefcase, Search, Loader2, BookmarkIcon, BookmarkCheck, DollarSign, Star } from "lucide-react";

function getSavedIds(): number[] {
  try { return JSON.parse(localStorage.getItem("saved_jobs") ?? "[]"); } catch { return []; }
}
function toggleSaved(id: number): number[] {
  const ids = getSavedIds();
  const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
  localStorage.setItem("saved_jobs", JSON.stringify(next));
  return next;
}

const TYPE_COLORS: Record<string, string> = {
  "full-time": "bg-green-100 text-green-700",
  "part-time": "bg-blue-100 text-blue-700",
  "remote": "bg-violet-100 text-violet-700",
  "contract": "bg-amber-100 text-amber-700",
  "overseas": "bg-sky-100 text-sky-700",
};

const CATEGORIES = [
  "Technology", "Manufacturing & RMG", "Agriculture", "Education", "NGO & Development",
  "Media & Creative", "Administration", "Human Resources", "Overseas", "Healthcare",
];
const DISTRICTS = [
  "Dhaka", "Gazipur", "Chattogram", "Sylhet", "Rajshahi", "Khulna",
  "Barishal", "Mymensingh", "Rangpur", "Cox's Bazar", "Bogura", "Comilla",
];
const TYPES = ["full-time", "part-time", "remote", "contract"];

export default function Jobs() {
  const [search, setSearch] = useState("");
  const [district, setDistrict] = useState<string>("all");
  const [category, setCategory] = useState<string>("all");
  const [type, setType] = useState<string>("all");
  const [savedIds, setSavedIds] = useState<number[]>(() => getSavedIds());

  const { data, isLoading } = useListJobs({
    search: search || undefined,
    district: district !== "all" ? district : undefined,
    category: category !== "all" ? category : undefined,
    type: type !== "all" ? type : undefined,
    limit: 50,
  });

  const jobs = data?.jobs ?? [];

  const handleSave = (e: React.MouseEvent, id: number) => {
    e.preventDefault();
    e.stopPropagation();
    setSavedIds(toggleSaved(id));
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-1">Find Your Next Opportunity</h1>
        <p className="text-muted-foreground text-sm">{data?.total ?? 0} jobs available across Bangladesh</p>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-8 p-4 bg-muted/30 rounded-xl border border-border/50">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Job title or company..."
            className="pl-9 bg-background"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="input-search"
          />
        </div>
        <Select value={district} onValueChange={setDistrict}>
          <SelectTrigger className="bg-background" data-testid="select-district">
            <SelectValue placeholder="All Districts" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Districts</SelectItem>
            {DISTRICTS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="bg-background" data-testid="select-category">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={type} onValueChange={setType}>
          <SelectTrigger className="bg-background" data-testid="select-type">
            <SelectValue placeholder="All Types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {TYPES.map((t) => <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : jobs.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <Briefcase className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No jobs found matching your criteria.</p>
          <Button variant="link" onClick={() => { setSearch(""); setDistrict("all"); setCategory("all"); setType("all"); }} className="mt-2">
            Clear filters
          </Button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {jobs.map((job) => {
            const isSaved = savedIds.includes(job.id);
            return (
              <Card key={job.id} className="flex flex-col hover:shadow-md transition-shadow group">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      {job.isFeatured && (
                        <div className="flex items-center gap-1 text-amber-600 text-xs font-semibold mb-1">
                          <Star className="h-3 w-3 fill-amber-500" /> Featured
                        </div>
                      )}
                      <CardTitle className="line-clamp-2 text-base leading-snug">{job.title}</CardTitle>
                      <p className="text-sm text-muted-foreground mt-0.5">{job.company}</p>
                    </div>
                    <button
                      onClick={(e) => handleSave(e, job.id)}
                      data-testid={`btn-save-${job.id}`}
                      className="shrink-0 p-1.5 rounded-md hover:bg-muted transition-colors"
                      title={isSaved ? "Unsave job" : "Save job"}
                    >
                      {isSaved
                        ? <BookmarkCheck className="h-4 w-4 text-primary" />
                        : <BookmarkIcon className="h-4 w-4 text-muted-foreground" />}
                    </button>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 pb-3">
                  <div className="flex flex-col gap-1.5 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      <span>{job.district}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Briefcase className="h-3.5 w-3.5 shrink-0" />
                      <Badge variant="secondary" className={`text-xs capitalize px-2 py-0 ${TYPE_COLORS[job.type] ?? ""}`}>
                        {job.type}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <DollarSign className="h-3.5 w-3.5 shrink-0 text-green-600" />
                      <span className="font-semibold text-green-700 text-xs">{job.salary}</span>
                    </div>
                  </div>
                  {job.category && (
                    <Badge variant="outline" className="text-xs mt-3">{job.category}</Badge>
                  )}
                </CardContent>
                <CardFooter className="pt-0">
                  <Link href={`/jobs/${job.id}`} className="w-full" data-testid={`btn-view-${job.id}`}>
                    <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
                      View Details
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
