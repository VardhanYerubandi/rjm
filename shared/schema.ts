import { pgTable, text, varchar, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const journalStatusEnum = ["draft", "submitted", "published", "archived"] as const;
export type JournalStatus = typeof journalStatusEnum[number];

export const journals = pgTable("journals", {
  id: varchar("id", { length: 36 }).primaryKey(),
  title: text("title").notNull(),
  authors: text("authors").array().notNull(),
  abstract: text("abstract"),
  tags: text("tags").array().notNull(),
  status: text("status").notNull().$type<JournalStatus>(),
  notes: text("notes"),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

export const insertJournalSchema = createInsertSchema(journals).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updateJournalSchema = insertJournalSchema.partial();

export type InsertJournal = z.infer<typeof insertJournalSchema>;
export type UpdateJournal = z.infer<typeof updateJournalSchema>;
export type Journal = typeof journals.$inferSelect;

export const users = pgTable("users", {
  id: varchar("id", { length: 36 }).primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
