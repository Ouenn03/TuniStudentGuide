import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db, usersTable, agenciesTable, agencyReviewsTable } from "@workspace/db";
import { eq, avg, count } from "drizzle-orm";
import {
  ListAgenciesQueryParams,
  GetAgencyParams,
  GetAgencyResponse,
  CreateAgencyReviewParams,
  CreateAgencyReviewBody,
} from "@workspace/api-zod";

const router = Router();

async function getUserId(clerkId: string): Promise<number | null> {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId)).limit(1);
  return user?.id ?? null;
}

async function enrichAgency(agency: typeof agenciesTable.$inferSelect) {
  const reviews = await db.select().from(agencyReviewsTable).where(eq(agencyReviewsTable.agencyId, agency.id));
  const avgRating = reviews.length > 0 ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : null;
  return {
    ...agency,
    address: agency.address ?? null,
    phone: agency.phone ?? null,
    email: agency.email ?? null,
    website: agency.website ?? null,
    whatsapp: agency.whatsapp ?? null,
    successRate: agency.successRate ?? null,
    priceRange: agency.priceRange ?? null,
    consultationUrl: agency.consultationUrl ?? null,
    averageRating: avgRating,
    reviewCount: reviews.length,
    createdAt: agency.createdAt.toISOString(),
  };
}

router.get("/agencies", async (req, res) => {
  const agencies = await db.select().from(agenciesTable);
  const enriched = await Promise.all(agencies.map(enrichAgency));
  res.json(enriched);
});

router.get("/agencies/:id", async (req, res) => {
  const { id } = GetAgencyParams.parse({ id: parseInt(req.params.id) });
  const [agency] = await db.select().from(agenciesTable).where(eq(agenciesTable.id, id)).limit(1);
  if (!agency) return res.status(404).json({ error: "Not found" });
  res.json(GetAgencyResponse.parse(await enrichAgency(agency)));
});

router.post("/agencies/:id/reviews", async (req, res) => {
  const auth = getAuth(req);
  if (!auth.userId) return res.status(401).json({ error: "Unauthorized" });
  const userId = await getUserId(auth.userId);
  if (!userId) return res.status(404).json({ error: "User not found" });

  const { id } = CreateAgencyReviewParams.parse({ id: parseInt(req.params.id) });
  const body = CreateAgencyReviewBody.parse(req.body);

  const [review] = await db.insert(agencyReviewsTable).values({ agencyId: id, userId, rating: body.rating, comment: body.comment ?? null }).returning();
  res.status(201).json({ ...review, comment: review.comment ?? null, createdAt: review.createdAt.toISOString() });
});

export default router;
