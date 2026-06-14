import { Router, type IRouter } from "express";
import { db, aiConversationsTable, aiMessagesTable } from "@workspace/db";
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

export default router;
