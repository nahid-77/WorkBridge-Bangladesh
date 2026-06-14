import { Router, type IRouter } from "express";
import { db, aiConversationsTable, aiMessagesTable, jobsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import {
  CreateAiConversationBody,
  SendAiMessageBody,
  SendAiMessageParams,
  ListAiMessagesParams,
  DeleteAiConversationParams,
} from "@workspace/api-zod";
import { requireAuth, optionalAuth } from "../lib/auth";
import { GoogleGenAI } from "@google/genai";
import { logger } from "../lib/logger";
import multer from "multer";
import { PDFParse } from "pdf-parse";

const router: IRouter = Router();

const SYSTEM_PROMPT = `You are an expert AI Career Counselor specializing in the Bangladesh job market. You help job seekers and professionals in Bangladesh with:
- Career guidance and planning
- Job search strategies in Bangladesh
- Resume and CV writing tips
- Interview preparation
- Skill development recommendations for the Bangladeshi job market
- Understanding SDG Goal 8 (Decent Work and Economic Growth) and how it relates to their career
- Industry insights for sectors like RMG (garments), IT, banking, healthcare, education, and NGOs in Bangladesh
- Advice for fresh graduates in Bangladesh
- How to navigate the informal to formal employment transition

Always be encouraging, culturally sensitive, and provide practical, actionable advice relevant to the Bangladesh context. Reference local job platforms, skills (like IELTS, BCS exam, SSC/HSC background), and local employer expectations where relevant.`;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY not set");
  return new GoogleGenAI({ apiKey });
}

router.get("/ai/conversations", optionalAuth, async (req, res): Promise<void> => {
  const user = (req as typeof req & { user?: { id: number } }).user;
  const userId = user?.id;

  let conversations;
  if (userId) {
    conversations = await db
      .select()
      .from(aiConversationsTable)
      .where(eq(aiConversationsTable.userId, userId))
      .orderBy(desc(aiConversationsTable.createdAt));
  } else {
    conversations = await db
      .select()
      .from(aiConversationsTable)
      .orderBy(desc(aiConversationsTable.createdAt))
      .limit(20);
  }
  res.json(conversations);
});

router.post("/ai/conversations", optionalAuth, async (req, res): Promise<void> => {
  const parsed = CreateAiConversationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const user = (req as typeof req & { user?: { id: number } }).user;
  const [conv] = await db
    .insert(aiConversationsTable)
    .values({ title: parsed.data.title, userId: user?.id ?? null })
    .returning();
  res.status(201).json(conv);
});

router.get("/ai/conversations/:id/messages", async (req, res): Promise<void> => {
  const params = ListAiMessagesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const messages = await db
    .select()
    .from(aiMessagesTable)
    .where(eq(aiMessagesTable.conversationId, params.data.id))
    .orderBy(aiMessagesTable.createdAt);
  res.json(messages);
});

router.post("/ai/conversations/:id/messages", async (req, res): Promise<void> => {
  const params = SendAiMessageParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = SendAiMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const convId = params.data.id;

  const [conv] = await db.select().from(aiConversationsTable).where(eq(aiConversationsTable.id, convId));
  if (!conv) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }

  await db.insert(aiMessagesTable).values({ conversationId: convId, role: "user", content: parsed.data.content });

  const history = await db
    .select()
    .from(aiMessagesTable)
    .where(eq(aiMessagesTable.conversationId, convId))
    .orderBy(aiMessagesTable.createdAt);

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  let fullResponse = "";

  try {
    const ai = getAiClient();
    const contents = history.map((m) => ({
      role: m.role === "assistant" ? "model" as const : "user" as const,
      parts: [{ text: m.content }],
    }));

    const stream = await ai.models.generateContentStream({
      model: "gemini-2.5-flash",
      contents,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        maxOutputTokens: 8192,
      },
    });

    for await (const chunk of stream) {
      const text = chunk.text;
      if (text) {
        fullResponse += text;
        res.write(`data: ${JSON.stringify({ content: text })}\n\n`);
      }
    }

    await db.insert(aiMessagesTable).values({ conversationId: convId, role: "assistant", content: fullResponse });
    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    logger.error({ err }, "Gemini streaming error");
    res.write(`data: ${JSON.stringify({ error: "AI service error", done: true })}\n\n`);
    res.end();
  }
});

router.delete("/ai/conversations/:id", async (req, res): Promise<void> => {
  const params = DeleteAiConversationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(aiMessagesTable).where(eq(aiMessagesTable.conversationId, params.data.id));
  const [conv] = await db.delete(aiConversationsTable).where(eq(aiConversationsTable.id, params.data.id)).returning();
  if (!conv) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }
  res.sendStatus(204);
});

router.post("/ai/career-advice", async (req, res): Promise<void> => {
  const { question, context } = req.body as { question?: string; context?: string };
  if (!question) {
    res.status(400).json({ error: "question is required" });
    return;
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  try {
    const ai = getAiClient();
    const prompt = context ? `Context: ${context}\n\nQuestion: ${question}` : question;

    const stream = await ai.models.generateContentStream({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: { systemInstruction: SYSTEM_PROMPT, maxOutputTokens: 8192 },
    });

    for await (const chunk of stream) {
      const text = chunk.text;
      if (text) res.write(`data: ${JSON.stringify({ content: text })}\n\n`);
    }
    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    logger.error({ err }, "Career advice error");
    res.write(`data: ${JSON.stringify({ error: "AI service error", done: true })}\n\n`);
    res.end();
  }
});

// ---------------------------------------------------------------------------
// AI Job Recommendations
// ---------------------------------------------------------------------------

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === "application/pdf" || file.originalname.endsWith(".pdf")) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are supported"));
    }
  },
});

router.post("/ai/recommendations", upload.single("resume"), async (req, res): Promise<void> => {
  let profileText = "";

  if (req.file) {
    try {
      const parser = new PDFParse({ data: req.file.buffer, verbosity: 0 });
      await parser.load();
      const textResult = await parser.getText();
      profileText = textResult.text?.trim() ?? "";
      if (!profileText) {
        res.status(400).json({ error: "Could not extract text from the uploaded PDF. Please try a text-based PDF or use the text input mode." });
        return;
      }
    } catch (err) {
      logger.error({ err }, "PDF parse error");
      res.status(400).json({ error: "Failed to read the PDF. Please ensure it is a valid, text-based PDF." });
      return;
    }
  } else if (req.body?.profileText) {
    profileText = String(req.body.profileText).trim();
  }

  if (!profileText || profileText.length < 20) {
    res.status(400).json({ error: "Profile text is too short. Please provide more detail about your skills and experience." });
    return;
  }

  // Fetch all current jobs from DB
  const jobs = await db.select({
    id: jobsTable.id,
    title: jobsTable.title,
    company: jobsTable.company,
    district: jobsTable.district,
    category: jobsTable.category,
    type: jobsTable.type,
    description: jobsTable.description,
    requirements: jobsTable.requirements,
    salary: jobsTable.salary,
  }).from(jobsTable);

  if (jobs.length === 0) {
    res.status(200).json({ summary: "No jobs are currently available.", recommendations: [], topSkills: [], suggestedCategories: [] });
    return;
  }

  const jobList = jobs.map((j) =>
    `JOB ID: ${j.id}
Title: ${j.title}
Company: ${j.company}
District: ${j.district}
Category: ${j.category}
Type: ${j.type}
Salary: ${j.salary}
Requirements: ${j.requirements ?? "Not specified"}
Description: ${j.description.slice(0, 200)}`
  ).join("\n\n---\n\n");

  const prompt = `You are an expert job matching AI for the Bangladesh employment market. A candidate has provided their profile. You must analyze it against a list of available jobs and return a structured JSON recommendation.

## Candidate Profile
${profileText.slice(0, 3000)}

## Available Jobs
${jobList}

## Instructions
1. Analyze the candidate's skills, experience, education, location preference, and career goals.
2. Match them against EVERY job listed above.
3. Return the top 5 most relevant jobs, ranked by compatibility.
4. For each job, provide a match score (0-100), a label (Excellent 85-100, Strong 70-84, Good 55-69, Fair 40-54, Low 0-39), a 2-sentence reasoning in plain English, 2-3 key strengths (why this person fits), and 1-2 gaps (what they're missing, if anything).
5. Also extract the candidate's top skills and suggest 2-3 job categories worth exploring.

## Response Format
Return ONLY valid JSON, no markdown, no preamble:
{
  "summary": "2-3 sentence overall assessment of the candidate's profile and job market fit in Bangladesh",
  "topSkills": ["skill1", "skill2", "skill3"],
  "suggestedCategories": ["Category 1", "Category 2"],
  "recommendations": [
    {
      "jobId": 1,
      "title": "Job Title",
      "company": "Company Name",
      "district": "District",
      "category": "Category",
      "type": "full-time",
      "salary": "BDT ...",
      "matchScore": 88,
      "matchLabel": "Excellent",
      "reasoning": "Two sentences explaining why this job fits the candidate.",
      "keyStrengths": ["strength 1", "strength 2"],
      "gaps": ["gap 1"]
    }
  ]
}`;

  try {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        maxOutputTokens: 4096,
        temperature: 0.3,
        thinkingConfig: { thinkingBudget: 0 },
      },
    });

    // Extract text from all non-thought parts of the response
    let rawText = "";
    try {
      const cands = (response as unknown as { candidates?: Array<{ content?: { parts?: Array<{ text?: string; thought?: boolean }> } }> }).candidates;
      const parts = cands?.[0]?.content?.parts ?? [];
      rawText = parts.filter((p) => !p.thought).map((p) => p.text ?? "").join("");
    } catch { /* ignore */ }
    if (!rawText) rawText = (response as unknown as { text?: string }).text ?? "";

    // Strip markdown fences, then walk braces to find outermost JSON object
    let jsonText = rawText.replace(/```(?:json)?/gi, "").trim();
    const firstBrace = jsonText.indexOf("{");
    if (firstBrace === -1) {
      logger.error({ rawText: rawText.slice(0, 800) }, "No JSON object in Gemini recommendations response");
      res.status(500).json({ error: "AI returned an unexpected response. Please try again." });
      return;
    }
    let depth = 0;
    let closingBrace = -1;
    for (let i = firstBrace; i < jsonText.length; i++) {
      if (jsonText[i] === "{") depth++;
      else if (jsonText[i] === "}") { depth--; if (depth === 0) { closingBrace = i; break; } }
    }
    if (closingBrace === -1) closingBrace = jsonText.lastIndexOf("}");
    jsonText = jsonText.slice(firstBrace, closingBrace + 1);

    let parsed: {
      summary: string;
      topSkills: string[];
      suggestedCategories: string[];
      recommendations: Array<{
        jobId: number;
        title: string;
        company: string;
        district: string;
        category: string;
        type: string;
        salary: string;
        matchScore: number;
        matchLabel: string;
        reasoning: string;
        keyStrengths: string[];
        gaps: string[];
      }>;
    };

    try {
      parsed = JSON.parse(jsonText);
    } catch {
      logger.error({ rawText: rawText.slice(0, 500) }, "Gemini returned non-JSON for recommendations");
      res.status(500).json({ error: "AI returned an unexpected response. Please try again." });
      return;
    }

    // Enrich recommendations with DB job data to ensure salary/type are accurate
    const jobMap = new Map(jobs.map((j) => [j.id, j]));
    parsed.recommendations = parsed.recommendations.map((rec) => {
      const dbJob = jobMap.get(rec.jobId);
      return {
        ...rec,
        title: dbJob?.title ?? rec.title,
        company: dbJob?.company ?? rec.company,
        district: dbJob?.district ?? rec.district,
        category: dbJob?.category ?? rec.category,
        type: dbJob?.type ?? rec.type,
        salary: dbJob?.salary ?? rec.salary,
      };
    });

    res.json(parsed);
  } catch (err) {
    logger.error({ err }, "Recommendations error");
    res.status(500).json({ error: "AI service error. Please try again." });
  }
});

// ---------------------------------------------------------------------------
// AI Skill Development Roadmap
// ---------------------------------------------------------------------------

router.post("/ai/skill-roadmap", optionalAuth, async (req, res) => {
  const { skills, education, goal, district, months } = req.body as {
    skills?: string;
    education?: string;
    goal?: string;
    district?: string;
    months?: string;
  };

  if (!skills || !goal) {
    res.status(400).json({ error: "skills and goal are required" });
    return;
  }

  const prompt = `You are an expert career development advisor specializing in the Bangladesh job market and digital economy.

A Bangladeshi job seeker has provided the following profile:
- Current skills: ${skills}
- Education level: ${education || "Not specified"}
- Career goal: ${goal}
- Location/District: ${district || "Not specified"}
- Timeline: ${months || "6 months"}

Create a personalized, detailed, actionable skill development roadmap for this person to achieve their career goal within ${months || "6 months"}.

The roadmap MUST be in Bangladesh context:
- Include platforms available in Bangladesh (YouTube, Coursera, LinkedIn Learning, local platforms like 10 Minute School, Shikho, Bohubrihi)
- Note free vs paid courses (and approximate BDT cost if paid)
- Consider Bangladesh's job market realities (RMG sector, digital economy, overseas work, NGO sector)
- Be realistic about the timeline and what's achievable

Return ONLY valid JSON (no markdown, no explanation) in this exact format:
{
  "targetRole": "Specific job title the person is aiming for",
  "summary": "2-3 sentence assessment of their current position and what the roadmap will achieve",
  "totalDuration": "X months",
  "currentLevel": "Beginner/Intermediate/Advanced",
  "salaryProjection": "Expected earning range after roadmap completion",
  "strongSkills": ["skill1", "skill2"],
  "missingSkills": ["skill1", "skill2", "skill3"],
  "phases": [
    {
      "phase": 1,
      "title": "Foundation Phase",
      "duration": "Month 1-2",
      "skills": ["skill1", "skill2"],
      "courses": [
        { "name": "Course name", "platform": "Platform name", "cost": "Free" },
        { "name": "Course name", "platform": "Platform name", "cost": "BDT 500" }
      ],
      "milestone": "Short milestone label (e.g. 'Complete first project')",
      "outcome": "What the person will be able to do after this phase"
    }
  ]
}

Create 3-4 phases appropriate to the timeline. Keep it practical and Bangladesh-specific.`;

  try {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        maxOutputTokens: 4096,
        temperature: 0.4,
        thinkingConfig: { thinkingBudget: 0 },
      },
    });

    let rawText = "";
    try {
      const cands = (response as unknown as { candidates?: Array<{ content?: { parts?: Array<{ text?: string; thought?: boolean }> } }> }).candidates;
      const parts = cands?.[0]?.content?.parts ?? [];
      rawText = parts.filter((p) => !p.thought).map((p) => p.text ?? "").join("");
    } catch { /* ignore */ }
    if (!rawText) rawText = (response as unknown as { text?: string }).text ?? "";

    let jsonText = rawText.replace(/```(?:json)?/gi, "").trim();
    const firstBrace = jsonText.indexOf("{");
    if (firstBrace === -1) {
      logger.error({ rawText: rawText.slice(0, 500) }, "No JSON in skill-roadmap response");
      res.status(500).json({ error: "AI returned an unexpected response. Please try again." });
      return;
    }
    let depth = 0;
    let closingBrace = -1;
    for (let i = firstBrace; i < jsonText.length; i++) {
      if (jsonText[i] === "{") depth++;
      else if (jsonText[i] === "}") { depth--; if (depth === 0) { closingBrace = i; break; } }
    }
    if (closingBrace === -1) closingBrace = jsonText.lastIndexOf("}");
    jsonText = jsonText.slice(firstBrace, closingBrace + 1);

    const parsed = JSON.parse(jsonText);
    res.json(parsed);
  } catch (err) {
    logger.error({ err }, "Skill roadmap error");
    res.status(500).json({ error: "AI service error. Please try again." });
  }
});

export default router;
