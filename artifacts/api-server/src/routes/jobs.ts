import { Router, type IRouter } from "express";
import { db, jobsTable, activityTable } from "@workspace/db";
import { eq, desc, ilike, and, sql } from "drizzle-orm";
import {
  CreateJobBody,
  UpdateJobBody,
  UpdateJobParams,
  DeleteJobParams,
  GetJobParams,
  ListJobsQueryParams,
} from "@workspace/api-zod";
import { requireAuth, optionalAuth } from "../lib/auth";

const router: IRouter = Router();

router.get("/jobs/featured", async (_req, res): Promise<void> => {
  const jobs = await db.select().from(jobsTable).where(eq(jobsTable.isFeatured, true)).orderBy(desc(jobsTable.createdAt)).limit(6);
  res.json(jobs);
});

router.get("/jobs/by-district", async (_req, res): Promise<void> => {
  const rows = await db
    .select({ district: jobsTable.district, count: sql<number>`count(*)::int` })
    .from(jobsTable)
    .groupBy(jobsTable.district)
    .orderBy(desc(sql`count(*)`));
  res.json(rows);
});

router.get("/jobs/by-category", async (_req, res): Promise<void> => {
  const rows = await db
    .select({ category: jobsTable.category, count: sql<number>`count(*)::int` })
    .from(jobsTable)
    .groupBy(jobsTable.category)
    .orderBy(desc(sql`count(*)`));
  res.json(rows);
});

router.get("/jobs", optionalAuth, async (req, res): Promise<void> => {
  const qp = ListJobsQueryParams.safeParse(req.query);
  const params = qp.success ? qp.data : {};
  const page = params.page ?? 1;
  const limit = params.limit ?? 20;
  const offset = (page - 1) * limit;

  const conditions = [];
  if (params.district) conditions.push(eq(jobsTable.district, params.district));
  if (params.category) conditions.push(eq(jobsTable.category, params.category));
  if (params.type) conditions.push(eq(jobsTable.type, params.type));
  if (params.search) conditions.push(ilike(jobsTable.title, `%${params.search}%`));

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [jobs, countResult] = await Promise.all([
    db.select().from(jobsTable).where(where).orderBy(desc(jobsTable.isFeatured), desc(jobsTable.createdAt)).limit(limit).offset(offset),
    db.select({ count: sql<number>`count(*)::int` }).from(jobsTable).where(where),
  ]);

  res.json({ jobs, total: countResult[0].count, page, limit });
});

router.post("/jobs", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateJobBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const user = (req as typeof req & { user: { id: number } }).user;
  const [job] = await db.insert(jobsTable).values({ ...parsed.data, postedById: user.id }).returning();

  await db.insert(activityTable).values({
    type: "job_posted",
    message: `New job posted: ${job.title} at ${job.company}`,
    district: job.district,
  });

  res.status(201).json(job);
});

router.get("/jobs/:id", async (req, res): Promise<void> => {
  const params = GetJobParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [job] = await db.select().from(jobsTable).where(eq(jobsTable.id, params.data.id));
  if (!job) {
    res.status(404).json({ error: "Job not found" });
    return;
  }
  res.json(job);
});

router.patch("/jobs/:id", requireAuth, async (req, res): Promise<void> => {
  const params = UpdateJobParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateJobBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [job] = await db.update(jobsTable).set(parsed.data).where(eq(jobsTable.id, params.data.id)).returning();
  if (!job) {
    res.status(404).json({ error: "Job not found" });
    return;
  }
  res.json(job);
});

router.delete("/jobs/:id", requireAuth, async (req, res): Promise<void> => {
  const params = DeleteJobParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [job] = await db.delete(jobsTable).where(eq(jobsTable.id, params.data.id)).returning();
  if (!job) {
    res.status(404).json({ error: "Job not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
