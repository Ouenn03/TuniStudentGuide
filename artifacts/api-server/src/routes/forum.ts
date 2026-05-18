import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db, usersTable, forumPostsTable, forumRepliesTable } from "@workspace/db";
import { eq, count, desc } from "drizzle-orm";
import {
  ListForumPostsResponse,
  ListForumPostsQueryParams,
  CreateForumPostBody,
  GetForumPostParams,
  GetForumPostResponse,
  CreateForumReplyParams,
  CreateForumReplyBody,
} from "@workspace/api-zod";

const router = Router();
const PAGE_SIZE = 10;

async function getUserId(clerkId: string): Promise<number | null> {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId)).limit(1);
  return user?.id ?? null;
}

async function getUserName(userId: number): Promise<string> {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  return user?.name ?? "Student";
}

router.get("/forum/posts", async (req, res) => {
  const query = ListForumPostsQueryParams.parse({ page: req.query.page ? parseInt(req.query.page as string) : 1 });
  const page = query.page ?? 1;
  const offset = (page - 1) * PAGE_SIZE;

  const posts = await db.select().from(forumPostsTable).orderBy(desc(forumPostsTable.createdAt)).limit(PAGE_SIZE).offset(offset);
  const [{ count: total }] = await db.select({ count: count() }).from(forumPostsTable);

  const enriched = await Promise.all(posts.map(async (p) => {
    const replies = await db.select().from(forumRepliesTable).where(eq(forumRepliesTable.postId, p.id));
    const authorName = await getUserName(p.userId);
    return { ...p, authorName, category: p.category ?? null, replyCount: replies.length, createdAt: p.createdAt.toISOString() };
  }));

  res.json(ListForumPostsResponse.parse({ posts: enriched, total, page, pageSize: PAGE_SIZE }));
});

router.post("/forum/posts", async (req, res) => {
  const auth = getAuth(req);
  if (!auth.userId) return res.status(401).json({ error: "Unauthorized" });
  const userId = await getUserId(auth.userId);
  if (!userId) return res.status(404).json({ error: "User not found" });

  const body = CreateForumPostBody.parse(req.body);
  const [post] = await db.insert(forumPostsTable).values({ userId, title: body.title, content: body.content, category: body.category ?? null }).returning();
  const authorName = await getUserName(userId);
  res.status(201).json({ ...post, authorName, category: post.category ?? null, replyCount: 0, createdAt: post.createdAt.toISOString() });
});

router.get("/forum/posts/:id", async (req, res) => {
  const { id } = GetForumPostParams.parse({ id: parseInt(req.params.id) });
  const [post] = await db.select().from(forumPostsTable).where(eq(forumPostsTable.id, id)).limit(1);
  if (!post) return res.status(404).json({ error: "Not found" });

  const replies = await db.select().from(forumRepliesTable).where(eq(forumRepliesTable.postId, id));
  const authorName = await getUserName(post.userId);
  const enrichedReplies = await Promise.all(replies.map(async r => ({
    ...r,
    authorName: await getUserName(r.userId),
    createdAt: r.createdAt.toISOString(),
  })));

  res.json(GetForumPostResponse.parse({
    ...post,
    authorName,
    category: post.category ?? null,
    createdAt: post.createdAt.toISOString(),
    replies: enrichedReplies,
  }));
});

router.post("/forum/posts/:id/replies", async (req, res) => {
  const auth = getAuth(req);
  if (!auth.userId) return res.status(401).json({ error: "Unauthorized" });
  const userId = await getUserId(auth.userId);
  if (!userId) return res.status(404).json({ error: "User not found" });

  const { id } = CreateForumReplyParams.parse({ id: parseInt(req.params.id) });
  const body = CreateForumReplyBody.parse(req.body);
  const [reply] = await db.insert(forumRepliesTable).values({ postId: id, userId, content: body.content }).returning();
  const authorName = await getUserName(userId);
  res.status(201).json({ ...reply, authorName, createdAt: reply.createdAt.toISOString() });
});

export default router;
