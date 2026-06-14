import { useState } from "react";
import { Link } from "wouter";
import { useListJobs } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, Briefcase, Search, Loader2 } from "lucide-react";

export default function Jobs() {
  const [search, setSearch] = useState("");
  const [district, setDistrict] = useState<string>("all");
  const [category, setCategory] = useState<string>("all");

  const { data, isLoading } = useListJobs({
    search: search || undefined,
    district: district !== "all" ? district : undefined,
    category: category !== "all" ? category : undefined,
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Find Your Next Opportunity</h1>
      
      <div className="grid md:grid-cols-4 gap-4 mb-8">
        <div className="md:col-span-2 relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search by job title or company..." 
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={district} onValueChange={setDistrict}>
          <SelectTrigger>
            <SelectValue placeholder="All Districts" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Districts</SelectItem>
            <SelectItem value="Dhaka">Dhaka</SelectItem>
            <SelectItem value="Chattogram">Chattogram</SelectItem>
            <SelectItem value="Sylhet">Sylhet</SelectItem>
            <SelectItem value="Rajshahi">Rajshahi</SelectItem>
          </SelectContent>
        </Select>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger>
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="Technology">Technology</SelectItem>
            <SelectItem value="Garments">Garments</SelectItem>
            <SelectItem value="Agriculture">Agriculture</SelectItem>
            <SelectItem value="Education">Education</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data?.jobs.map((job) => (
            <Card key={job.id} className="flex flex-col">
              <CardHeader>
                <CardTitle className="line-clamp-1">{job.title}</CardTitle>
                <p className="text-sm font-medium text-muted-foreground">{job.company}</p>
              </CardHeader>
              <CardContent className="flex-1">
                <div className="flex flex-col space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-center">
                    <MapPin className="mr-2 h-4 w-4" />
                    {job.district}
                  </div>
                  <div className="flex items-center">
                    <Briefcase className="mr-2 h-4 w-4" />
                    {job.type}
                  </div>
                  <div className="font-medium text-foreground mt-2">
                    {job.salary}
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Link href={`/jobs/${job.id}`} className="w-full">
                  <Button className="w-full" variant={job.isFeatured ? "default" : "outline"}>
                    View Details
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
          {data?.jobs.length === 0 && (
            <div className="col-span-full text-center py-20 text-muted-foreground">
              No jobs found matching your criteria.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
