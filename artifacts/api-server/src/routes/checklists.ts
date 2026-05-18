import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db, usersTable, checklistsTable, checklistStepsTable, userStepCompletionsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import {
  ListChecklistsResponse,
  GetChecklistParams,
  GetChecklistResponse,
  ToggleChecklistStepParams,
  ToggleChecklistStepBody,
  ToggleChecklistStepResponse,
} from "@workspace/api-zod";

const router = Router();

async function getUserId(clerkId: string): Promise<number | null> {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId)).limit(1);
  return user?.id ?? null;
}

router.get("/checklists", async (req, res) => {
  const auth = getAuth(req);
  const clists = await db.select().from(checklistsTable);
  let userId: number | null = null;
  if (auth.userId) userId = await getUserId(auth.userId);

  const enriched = await Promise.all(clists.map(async (cl) => {
    const steps = await db.select().from(checklistStepsTable).where(eq(checklistStepsTable.checklistId, cl.id));
    let completedCount = 0;
    if (userId) {
      const completions = await db.select().from(userStepCompletionsTable).where(eq(userStepCompletionsTable.userId, userId));
      const completionMap = new Set(completions.filter(c => c.completed).map(c => c.stepId));
      completedCount = steps.filter(s => completionMap.has(s.id)).length;
    }
    return {
      ...cl,
      description: cl.description ?? null,
      stepCount: steps.length,
      completedCount,
      createdAt: undefined,
    };
  }));

  res.json(ListChecklistsResponse.parse(enriched));
});

router.get("/checklists/:id", async (req, res) => {
  const auth = getAuth(req);
  const { id } = GetChecklistParams.parse({ id: parseInt(req.params.id) });
  const [cl] = await db.select().from(checklistsTable).where(eq(checklistsTable.id, id)).limit(1);
  if (!cl) return res.status(404).json({ error: "Not found" });

  const steps = await db.select().from(checklistStepsTable).where(eq(checklistStepsTable.checklistId, id));
  let userId: number | null = null;
  if (auth.userId) userId = await getUserId(auth.userId);

  let completionMap = new Set<number>();
  if (userId) {
    const completions = await db.select().from(userStepCompletionsTable).where(eq(userStepCompletionsTable.userId, userId));
    completionMap = new Set(completions.filter(c => c.completed).map(c => c.stepId));
  }

  const stepsWithCompletion = steps.map(s => ({
    ...s,
    description: s.description ?? null,
    completed: completionMap.has(s.id),
    createdAt: undefined,
  }));

  res.json(GetChecklistResponse.parse({
    ...cl,
    description: cl.description ?? null,
    steps: stepsWithCompletion,
    createdAt: undefined,
  }));
});

router.patch("/checklists/:id/steps/:stepId/toggle", async (req, res) => {
  const auth = getAuth(req);
  if (!auth.userId) return res.status(401).json({ error: "Unauthorized" });
  const userId = await getUserId(auth.userId);
  if (!userId) return res.status(404).json({ error: "User not found" });

  const { id, stepId } = ToggleChecklistStepParams.parse({ id: parseInt(req.params.id), stepId: parseInt(req.params.stepId) });
  const body = ToggleChecklistStepBody.parse(req.body);

  const [step] = await db.select().from(checklistStepsTable).where(and(eq(checklistStepsTable.id, stepId), eq(checklistStepsTable.checklistId, id))).limit(1);
  if (!step) return res.status(404).json({ error: "Step not found" });

  const [existing] = await db.select().from(userStepCompletionsTable).where(and(eq(userStepCompletionsTable.userId, userId), eq(userStepCompletionsTable.stepId, stepId))).limit(1);

  if (existing) {
    await db.update(userStepCompletionsTable).set({ completed: body.completed }).where(eq(userStepCompletionsTable.id, existing.id));
  } else {
    await db.insert(userStepCompletionsTable).values({ userId, stepId, completed: body.completed });
  }

  res.json(ToggleChecklistStepResponse.parse({
    id: step.id,
    checklistId: step.checklistId,
    order: step.order,
    title: step.title,
    description: step.description ?? null,
    completed: body.completed,
  }));
});

export default router;
