import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db, usersTable, deadlinesTable } from "@workspace/db";
import { eq, and, gte, lte } from "drizzle-orm";
import {
  ListDeadlinesResponse,
  CreateDeadlineBody,
  UpdateDeadlineParams,
  UpdateDeadlineBody,
  UpdateDeadlineResponse,
  DeleteDeadlineParams,
  GetUpcomingDeadlinesResponse,
} from "@workspace/api-zod";

const router = Router();

async function getUserId(clerkId: string): Promise<number | null> {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId)).limit(1);
  return user?.id ?? null;
}

function serializeDeadline(d: typeof deadlinesTable.$inferSelect) {
  return {
    ...d,
    description: d.description ?? null,
    country: d.country ?? null,
    createdAt: d.createdAt.toISOString(),
  };
}

router.get("/deadlines", async (req, res) => {
  const auth = getAuth(req);
  if (!auth.userId) return res.status(401).json({ error: "Unauthorized" });
  const userId = await getUserId(auth.userId);
  if (!userId) return res.json([]);

  const deadlines = await db.select().from(deadlinesTable).where(eq(deadlinesTable.userId, userId));
  res.json(ListDeadlinesResponse.parse(deadlines.map(serializeDeadline)));
});

router.post("/deadlines", async (req, res) => {
  const auth = getAuth(req);
  if (!auth.userId) return res.status(401).json({ error: "Unauthorized" });
  const userId = await getUserId(auth.userId);
  if (!userId) return res.status(404).json({ error: "User not found" });

  const body = CreateDeadlineBody.parse(req.body);
  const [deadline] = await db.insert(deadlinesTable).values({
    userId,
    title: body.title,
    type: body.type,
    dueDate: body.dueDate,
    description: body.description ?? null,
    country: body.country ?? null,
  }).returning();

  res.status(201).json(serializeDeadline(deadline));
});

router.patch("/deadlines/:id", async (req, res) => {
  const auth = getAuth(req);
  if (!auth.userId) return res.status(401).json({ error: "Unauthorized" });
  const userId = await getUserId(auth.userId);
  if (!userId) return res.status(404).json({ error: "User not found" });

  const { id } = UpdateDeadlineParams.parse({ id: parseInt(req.params.id) });
  const body = UpdateDeadlineBody.parse(req.body);

  const [updated] = await db.update(deadlinesTable).set({ ...body }).where(and(eq(deadlinesTable.id, id), eq(deadlinesTable.userId, userId))).returning();
  if (!updated) return res.status(404).json({ error: "Not found" });

  res.json(UpdateDeadlineResponse.parse(serializeDeadline(updated)));
});

router.delete("/deadlines/:id", async (req, res) => {
  const auth = getAuth(req);
  if (!auth.userId) return res.status(401).json({ error: "Unauthorized" });
  const userId = await getUserId(auth.userId);
  if (!userId) return res.status(404).json({ error: "Not found" });

  const { id } = DeleteDeadlineParams.parse({ id: parseInt(req.params.id) });
  await db.delete(deadlinesTable).where(and(eq(deadlinesTable.id, id), eq(deadlinesTable.userId, userId)));
  res.status(204).send();
});

router.get("/deadlines/upcoming", async (req, res) => {
  const auth = getAuth(req);
  if (!auth.userId) return res.status(401).json({ error: "Unauthorized" });
  const userId = await getUserId(auth.userId);
  if (!userId) return res.json([]);

  const now = new Date();
  const in30Days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const nowStr = now.toISOString().split("T")[0];
  const futureStr = in30Days.toISOString().split("T")[0];

  const deadlines = await db.select().from(deadlinesTable).where(
    and(
      eq(deadlinesTable.userId, userId),
      gte(deadlinesTable.dueDate, nowStr),
      lte(deadlinesTable.dueDate, futureStr),
    )
  );

  res.json(GetUpcomingDeadlinesResponse.parse(deadlines.map(serializeDeadline)));
});

export default router;
