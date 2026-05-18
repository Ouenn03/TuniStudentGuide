import { Router, type IRouter, type Request, type Response } from "express";
import { Readable } from "stream";
import {
  GetDocumentUploadUrlBody,
  GetDocumentUploadUrlResponse,
} from "@workspace/api-zod";
import { ObjectStorageService, ObjectNotFoundError } from "../lib/objectStorage";

const router: IRouter = Router();
const objectStorageService = new ObjectStorageService();

/**
 * POST /storage/uploads/request-url
 *
 * Request a presigned URL for file upload.
 */
router.post("/storage/uploads/request-url", async (req: Request, res: Response) => {
  const parsed = GetDocumentUploadUrlBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Missing or invalid required fields" });
    return;
  }

  try {
    const uploadURL = await objectStorageService.getObjectEntityUploadURL();
    const objectPath = objectStorageService.normalizeObjectEntityPath(uploadURL);

    res.json(
      GetDocumentUploadUrlResponse.parse({
        uploadUrl: uploadURL,
        storageKey: objectPath,
      }),
    );
  } catch (error) {
    res.status(500).json({ error: "Failed to generate upload URL" });
  }
});

/**
 * GET /storage/objects
 *
 * Serve a private object by ?path= query param.
 */
router.get("/storage/objects", async (req: Request, res: Response) => {
  const objectPath = (req.query.path as string) ?? "";

  if (!objectPath) {
    res.status(400).json({ error: "Missing object path query param" });
    return;
  }

  try {
    const file = await objectStorageService.getObjectEntityFile(objectPath);
    const stream = file.createReadStream();
    res.setHeader("Content-Type", "application/octet-stream");
    res.setHeader("Cache-Control", "public, max-age=3600");
    Readable.from(stream).pipe(res);
  } catch (error) {
    if (error instanceof ObjectNotFoundError) {
      res.status(404).json({ error: "Object not found" });
      return;
    }
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
