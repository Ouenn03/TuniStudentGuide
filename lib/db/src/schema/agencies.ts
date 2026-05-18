import { pgTable, serial, integer, text, timestamp, jsonb, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const agenciesTable = pgTable("agencies", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  city: text("city").notNull(),
  address: text("address"),
  phone: text("phone"),
  email: text("email"),
  website: text("website"),
  whatsapp: text("whatsapp"),
  services: jsonb("services").$type<string[]>().notNull().default([]),
  countries: jsonb("countries").$type<string[]>().notNull().default([]),
  successRate: integer("success_rate"),
  priceRange: text("price_range"),
  consultationUrl: text("consultation_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const agencyReviewsTable = pgTable("agency_reviews", {
  id: serial("id").primaryKey(),
  agencyId: integer("agency_id").notNull().references(() => agenciesTable.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertAgencySchema = createInsertSchema(agenciesTable).omit({ id: true, createdAt: true });
export const insertAgencyReviewSchema = createInsertSchema(agencyReviewsTable).omit({ id: true, createdAt: true });
export type InsertAgency = z.infer<typeof insertAgencySchema>;
export type Agency = typeof agenciesTable.$inferSelect;
export type AgencyReview = typeof agencyReviewsTable.$inferSelect;
