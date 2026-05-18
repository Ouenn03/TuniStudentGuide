import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  GetMeResponse,
  UpdateMeBody,
  GetMyProgressResponse,
  GetDashboardSummaryResponse,
} from "@workspace/api-zod";
import { documentsTable, deadlinesTable, forumPostsTable, checklistStepsTable, userStepCompletionsTable } from "@workspace/db";
import { count } from "drizzle-orm";

const router = Router();

async function getOrCreateUser(clerkId: string, email: string, name: string) {
  const existing = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId)).limit(1);
  if (existing.length > 0) return existing[0];
  const [created] = await db.insert(usersTable).values({ clerkId, email, name, targetCountries: [] }).returning();
  return created;
}

router.get("/users/me", async (req, res) => {
  const auth = getAuth(req);
  if (!auth.userId) return res.status(401).json({ error: "Unauthorized" });

  const user = await getOrCreateUser(
    auth.userId,
    (auth as any).sessionClaims?.email ?? "",
    (auth as any).sessionClaims?.name ?? "Student",
  );
  res.json(GetMeResponse.parse({
    ...user,
    targetCountries: user.targetCountries ?? [],
    createdAt: user.createdAt.toISOString(),
  }));
});

router.patch("/users/me", async (req, res) => {
  const auth = getAuth(req);
  if (!auth.userId) return res.status(401).json({ error: "Unauthorized" });
  const body = UpdateMeBody.parse(req.body);

  const [existing] = await db.select().from(usersTable).where(eq(usersTable.clerkId, auth.userId)).limit(1);
  if (!existing) return res.status(404).json({ error: "User not found" });

  const [updated] = await db.update(usersTable)
    .set({ ...body })
    .where(eq(usersTable.clerkId, auth.userId))
    .returning();

  res.json({ ...updated, targetCountries: updated.targetCountries ?? [], createdAt: updated.createdAt.toISOString() });
});

router.get("/users/me/progress", async (req, res) => {
  const auth = getAuth(req);
  if (!auth.userId) return res.status(401).json({ error: "Unauthorized" });

  const [user] = await db.select().from(usersTable).where(eq(usersTable.clerkId, auth.userId)).limit(1);
  if (!user) {
    return res.json(GetMyProgressResponse.parse({ totalPieces: 10, completedPieces: 0, percentage: 0, pieces: [] }));
  }

  const [docCount] = await db.select({ count: count() }).from(documentsTable).where(eq(documentsTable.userId, user.id));
  const [deadlineCount] = await db.select({ count: count() }).from(deadlinesTable).where(eq(deadlinesTable.userId, user.id));
  const [postCount] = await db.select({ count: count() }).from(forumPostsTable).where(eq(forumPostsTable.userId, user.id));
  const completions = await db.select().from(userStepCompletionsTable).where(eq(userStepCompletionsTable.userId, user.id));
  const completedSteps = completions.filter(c => c.completed).length;

  const pieces = [
    { id: "cv", label: "CV Uploaded", completed: docCount.count > 0, category: "documents" },
    { id: "letter", label: "Motivation Letter", completed: docCount.count > 1, category: "documents" },
    { id: "transcript", label: "Transcripts Uploaded", completed: docCount.count > 2, category: "documents" },
    { id: "passport", label: "Passport Copy", completed: docCount.count > 3, category: "documents" },
    { id: "checklist1", label: "Checklist Step Completed", completed: completedSteps > 0, category: "checklist" },
    { id: "checklist2", label: "5+ Checklist Steps Done", completed: completedSteps >= 5, category: "checklist" },
    { id: "deadline", label: "Deadline Tracked", completed: deadlineCount.count > 0, category: "planning" },
    { id: "profile", label: "Profile Complete", completed: !!user.phone, category: "profile" },
    { id: "target", label: "Target Countries Set", completed: (user.targetCountries ?? []).length > 0, category: "profile" },
    { id: "forum", label: "Forum Participant", completed: postCount.count > 0, category: "community" },
  ];

  const completed = pieces.filter(p => p.completed).length;
  const percentage = Math.round((completed / pieces.length) * 100);

  res.json(GetMyProgressResponse.parse({ totalPieces: pieces.length, completedPieces: completed, percentage, pieces }));
});

router.get("/dashboard/summary", async (req, res) => {
  const auth = getAuth(req);
  if (!auth.userId) return res.status(401).json({ error: "Unauthorized" });

  const [user] = await db.select().from(usersTable).where(eq(usersTable.clerkId, auth.userId)).limit(1);
  if (!user) {
    return res.json(GetDashboardSummaryResponse.parse({ documentsUploaded: 0, checklistsProgress: 0, upcomingDeadlines: 0, forumPosts: 0, progressPercentage: 0 }));
  }

  const [docCount] = await db.select({ count: count() }).from(documentsTable).where(eq(documentsTable.userId, user.id));
  const [deadlineCount] = await db.select({ count: count() }).from(deadlinesTable).where(eq(deadlinesTable.userId, user.id));
  const [postCount] = await db.select({ count: count() }).from(forumPostsTable).where(eq(forumPostsTable.userId, user.id));
  const completions = await db.select().from(userStepCompletionsTable).where(eq(userStepCompletionsTable.userId, user.id));
  const completedSteps = completions.filter(c => c.completed).length;

  res.json(GetDashboardSummaryResponse.parse({
    documentsUploaded: docCount.count,
    checklistsProgress: completedSteps,
    upcomingDeadlines: deadlineCount.count,
    forumPosts: postCount.count,
    progressPercentage: Math.min(100, completedSteps * 5 + docCount.count * 10),
  }));
});

export default router;
