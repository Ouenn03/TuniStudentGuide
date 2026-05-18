import { pgTable, serial, integer, text, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const checklistsTable = pgTable("checklists", {
  id: serial("id").primaryKey(),
  country: text("country").notNull(),
  countryCode: text("country_code").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const checklistStepsTable = pgTable("checklist_steps", {
  id: serial("id").primaryKey(),
  checklistId: integer("checklist_id").notNull().references(() => checklistsTable.id, { onDelete: "cascade" }),
  order: integer("order").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const userStepCompletionsTable = pgTable("user_step_completions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  stepId: integer("step_id").notNull().references(() => checklistStepsTable.id, { onDelete: "cascade" }),
  completed: boolean("completed").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertChecklistSchema = createInsertSchema(checklistsTable).omit({ id: true, createdAt: true });
export const insertChecklistStepSchema = createInsertSchema(checklistStepsTable).omit({ id: true, createdAt: true });
export type InsertChecklist = z.infer<typeof insertChecklistSchema>;
export type Checklist = typeof checklistsTable.$inferSelect;
export type ChecklistStep = typeof checklistStepsTable.$inferSelect;
export type UserStepCompletion = typeof userStepCompletionsTable.$inferSelect;
