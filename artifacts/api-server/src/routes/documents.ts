import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db, usersTable, documentsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import {
  ListDocumentsResponse,
  GetDocumentParams,
  GetDocumentResponse,
  DeleteDocumentParams,
  CreateDocumentBody,
  GetDocumentUploadUrlBody,
  GetDocumentUploadUrlResponse,
} from "@workspace/api-zod";
import { ObjectStorageService } from "../lib/objectStorage";

const router = Router();
const storage = new ObjectStorageService();

async function getUserId(clerkId: string): Promise<number | null> {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId)).limit(1);
  return user?.id ?? null;
}

router.get("/documents", async (req, res) => {
  const auth = getAuth(req);
  if (!auth.userId) { res.status(401).json({ error: "Unauthorized" }); return; }
  const userId = await getUserId(auth.userId);
  if (!userId) { res.json([]); return; }

  const docs = await db.select().from(documentsTable).where(eq(documentsTable.userId, userId));
  res.json(ListDocumentsResponse.parse(docs.map(d => ({
    ...d,
    fileUrl: d.fileUrl ?? null,
    sizeBytes: d.sizeBytes ?? null,
    createdAt: d.createdAt.toISOString(),
  }))));
});

router.post("/documents", async (req, res) => {
  const auth = getAuth(req);
  if (!auth.userId) { res.status(401).json({ error: "Unauthorized" }); return; }
  const userId = await getUserId(auth.userId);
  if (!userId) { res.status(404).json({ error: "User not found" }); return; }

  const body = CreateDocumentBody.parse(req.body);

  const [doc] = await db.insert(documentsTable).values({
    userId,
    name: body.name,
    type: body.type,
    storageKey: body.storageKey,
    sizeBytes: body.sizeBytes ?? null,
  }).returning();

  res.status(201).json({ ...doc, fileUrl: null, sizeBytes: doc.sizeBytes ?? null, createdAt: doc.createdAt.toISOString() });
});

router.post("/documents/upload-url", async (req, res) => {
  const auth = getAuth(req);
  if (!auth.userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const body = GetDocumentUploadUrlBody.parse(req.body);
  const uploadURL = await storage.getObjectEntityUploadURL();
  const storageKey = storage.normalizeObjectEntityPath(uploadURL);

  res.json(GetDocumentUploadUrlResponse.parse({ uploadUrl: uploadURL, storageKey }));
});

router.get("/documents/upload-url", async (req, res) => {
  const auth = getAuth(req);
  if (!auth.userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const body = GetDocumentUploadUrlBody.parse(req.query);
  const uploadURL = await storage.getObjectEntityUploadURL();
  const storageKey = storage.normalizeObjectEntityPath(uploadURL);

  res.json(GetDocumentUploadUrlResponse.parse({ uploadUrl: uploadURL, storageKey }));
});

router.get("/documents/:id", async (req, res) => {
  const auth = getAuth(req);
  if (!auth.userId) { res.status(401).json({ error: "Unauthorized" }); return; }
  const { id } = GetDocumentParams.parse({ id: parseInt(req.params.id) });
  const userId = await getUserId(auth.userId);
  if (!userId) { res.status(404).json({ error: "Not found" }); return; }

  const [doc] = await db.select().from(documentsTable).where(and(eq(documentsTable.id, id), eq(documentsTable.userId, userId))).limit(1);
  if (!doc) { res.status(404).json({ error: "Not found" }); return; }
  res.json(GetDocumentResponse.parse({ ...doc, fileUrl: doc.fileUrl ?? null, sizeBytes: doc.sizeBytes ?? null, createdAt: doc.createdAt.toISOString() }));
});

router.delete("/documents/:id", async (req, res) => {
  const auth = getAuth(req);
  if (!auth.userId) { res.status(401).json({ error: "Unauthorized" }); return; }
  const { id } = DeleteDocumentParams.parse({ id: parseInt(req.params.id) });
  const userId = await getUserId(auth.userId);
  if (!userId) { res.status(404).json({ error: "Not found" }); return; }

  await db.delete(documentsTable).where(and(eq(documentsTable.id, id), eq(documentsTable.userId, userId)));
  res.status(204).send();
});

export default router;
