import { pgTable, serial, integer, text, timestamp, jsonb, real, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const translatorsTable = pgTable("translators", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  city: text("city"),
  phone: text("phone"),
  email: text("email"),
  whatsapp: text("whatsapp"),
  languages: jsonb("languages").$type<string[]>().notNull().default([]),
  ratePerPage: real("rate_per_page"),
  certified: boolean("certified").notNull().default(false),
  bio: text("bio"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const translatorReviewsTable = pgTable("translator_reviews", {
  id: serial("id").primaryKey(),
  translatorId: integer("translator_id").notNull().references(() => translatorsTable.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertTranslatorSchema = createInsertSchema(translatorsTable).omit({ id: true, createdAt: true });
export const insertTranslatorReviewSchema = createInsertSchema(translatorReviewsTable).omit({ id: true, createdAt: true });
export type InsertTranslator = z.infer<typeof insertTranslatorSchema>;
export type Translator = typeof translatorsTable.$inferSelect;
export type TranslatorReview = typeof translatorReviewsTable.$inferSelect;
