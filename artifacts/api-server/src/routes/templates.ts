import { Router } from "express";
import { db, templatesTable } from "@workspace/db";
import { ListTemplatesResponse } from "@workspace/api-zod";

const router = Router();

router.get("/templates", async (req, res) => {
  const templates = await db.select().from(templatesTable);
  res.json(ListTemplatesResponse.parse(templates.map(t => ({
    ...t,
    description: t.description ?? null,
    createdAt: undefined,
  }))));
});

export default router;
