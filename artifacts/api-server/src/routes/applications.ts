import { Router, type IRouter } from "express";
import { db, applicationsTable, jobsTable, usersTable, activityTable } from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";
import {
  CreateApplicationBody,
  UpdateApplicationBody,
  UpdateApplicationParams,
  GetApplicationParams,
} from "@workspace/api-zod";
import { requireAuth } from "../lib/auth";

const router: IRouter = Router();

router.get("/applications", requireAuth, async (req, res): Promise<void> => {
  const user = (req as typeof req & { user: { id: number; role: string } }).user;

  let rows;
  if (user.role === "employer" || user.role === "admin") {
    rows = await db
      .select({
        id: applicationsTable.id,
        jobId: applicationsTable.jobId,
        applicantId: applicationsTable.applicantId,
        status: applicationsTable.status,
        coverLetter: applicationsTable.coverLetter,
        jobTitle: jobsTable.title,
        company: jobsTable.company,
        applicantName: usersTable.name,
        createdAt: applicationsTable.createdAt,
      })
      .from(applicationsTable)
      .leftJoin(jobsTable, eq(applicationsTable.jobId, jobsTable.id))
      .leftJoin(usersTable, eq(applicationsTable.applicantId, usersTable.id))
      .where(eq(jobsTable.postedById!, user.id))
      .orderBy(desc(applicationsTable.createdAt));
  } else {
    rows = await db
      .select({
        id: applicationsTable.id,
        jobId: applicationsTable.jobId,
        applicantId: applicationsTable.applicantId,
        status: applicationsTable.status,
        coverLetter: applicationsTable.coverLetter,
        jobTitle: jobsTable.title,
        company: jobsTable.company,
        applicantName: usersTable.name,
        createdAt: applicationsTable.createdAt,
      })
      .from(applicationsTable)
      .leftJoin(jobsTable, eq(applicationsTable.jobId, jobsTable.id))
      .leftJoin(usersTable, eq(applicationsTable.applicantId, usersTable.id))
      .where(eq(applicationsTable.applicantId, user.id))
      .orderBy(desc(applicationsTable.createdAt));
  }

  res.json(rows);
});

router.post("/applications", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateApplicationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const user = (req as typeof req & { user: { id: number } }).user;

  const [application] = await db
    .insert(applicationsTable)
    .values({ ...parsed.data, applicantId: user.id })
    .returning();

  await db
    .update(jobsTable)
    .set({ applicationCount: sql`${jobsTable.applicationCount} + 1` })
    .where(eq(jobsTable.id, parsed.data.jobId));

  const [job] = await db.select().from(jobsTable).where(eq(jobsTable.id, parsed.data.jobId));
  if (job) {
    await db.insert(activityTable).values({
      type: "application_submitted",
      message: `New application submitted for ${job.title} at ${job.company}`,
      district: job.district,
    });
  }

  res.status(201).json({ ...application, jobTitle: job?.title ?? null, company: job?.company ?? null, applicantName: null });
});

router.get("/applications/:id", requireAuth, async (req, res): Promise<void> => {
  const params = GetApplicationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [row] = await db
    .select({
      id: applicationsTable.id,
      jobId: applicationsTable.jobId,
      applicantId: applicationsTable.applicantId,
      status: applicationsTable.status,
      coverLetter: applicationsTable.coverLetter,
      jobTitle: jobsTable.title,
      company: jobsTable.company,
      applicantName: usersTable.name,
      createdAt: applicationsTable.createdAt,
    })
    .from(applicationsTable)
    .leftJoin(jobsTable, eq(applicationsTable.jobId, jobsTable.id))
    .leftJoin(usersTable, eq(applicationsTable.applicantId, usersTable.id))
    .where(eq(applicationsTable.id, params.data.id));

  if (!row) {
    res.status(404).json({ error: "Application not found" });
    return;
  }
  res.json(row);
});

router.patch("/applications/:id", requireAuth, async (req, res): Promise<void> => {
  const params = UpdateApplicationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateApplicationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [app] = await db
    .update(applicationsTable)
    .set(parsed.data)
    .where(eq(applicationsTable.id, params.data.id))
    .returning();

  if (!app) {
    res.status(404).json({ error: "Application not found" });
    return;
  }

  if (parsed.data.status === "accepted") {
    const [job] = await db.select().from(jobsTable).where(eq(jobsTable.id, app.jobId));
    const [applicant] = await db.select().from(usersTable).where(eq(usersTable.id, app.applicantId));
    await db.insert(activityTable).values({
      type: "hired",
      message: `${applicant?.name ?? "A candidate"} was hired for ${job?.title ?? "a position"} at ${job?.company ?? "a company"}`,
      district: job?.district ?? null,
    });
  }

  res.json({ ...app, jobTitle: null, company: null, applicantName: null });
});

export default router;
