import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db, usersTable, translatorsTable, translatorReviewsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  GetTranslatorParams,
  GetTranslatorResponse,
  CreateTranslatorReviewParams,
  CreateTranslatorReviewBody,
} from "@workspace/api-zod";

const router = Router();

async function getUserId(clerkId: string): Promise<number | null> {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId)).limit(1);
  return user?.id ?? null;
}

async function enrichTranslator(t: typeof translatorsTable.$inferSelect) {
  const reviews = await db.select().from(translatorReviewsTable).where(eq(translatorReviewsTable.translatorId, t.id));
  const avgRating = reviews.length > 0 ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : null;
  return {
    ...t,
    city: t.city ?? null,
    phone: t.phone ?? null,
    email: t.email ?? null,
    whatsapp: t.whatsapp ?? null,
    ratePerPage: t.ratePerPage ?? null,
    bio: t.bio ?? null,
    averageRating: avgRating,
    reviewCount: reviews.length,
    createdAt: t.createdAt.toISOString(),
  };
}

router.get("/translators", async (req, res) => {
  const translators = await db.select().from(translatorsTable);
  const enriched = await Promise.all(translators.map(enrichTranslator));
  res.json(enriched);
});

router.get("/translators/:id", async (req, res) => {
  const { id } = GetTranslatorParams.parse({ id: parseInt(req.params.id) });
  const [t] = await db.select().from(translatorsTable).where(eq(translatorsTable.id, id)).limit(1);
  if (!t) return res.status(404).json({ error: "Not found" });
  res.json(GetTranslatorResponse.parse(await enrichTranslator(t)));
});

router.post("/translators/:id/reviews", async (req, res) => {
  const auth = getAuth(req);
  if (!auth.userId) return res.status(401).json({ error: "Unauthorized" });
  const userId = await getUserId(auth.userId);
  if (!userId) return res.status(404).json({ error: "User not found" });

  const { id } = CreateTranslatorReviewParams.parse({ id: parseInt(req.params.id) });
  const body = CreateTranslatorReviewBody.parse(req.body);

  const [review] = await db.insert(translatorReviewsTable).values({ translatorId: id, userId, rating: body.rating, comment: body.comment ?? null }).returning();
  res.status(201).json({ ...review, comment: review.comment ?? null, createdAt: review.createdAt.toISOString() });
});

export default router;
