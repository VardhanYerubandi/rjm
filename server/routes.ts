import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertJournalSchema, updateJournalSchema } from "@shared/schema";
import { z } from "zod";

const bulkDeleteSchema = z.object({
  ids: z.array(z.string()).min(1, "At least one ID required"),
});

const bulkAddTagSchema = z.object({
  ids: z.array(z.string()).min(1, "At least one ID required"),
  tag: z.string().min(1, "Tag is required"),
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get("/api/journals", async (req, res) => {
    try {
      const { status, tag, search, sort } = req.query;
      
      if (status || tag || search || sort) {
        const journals = await storage.searchJournals({
          status: status as string | undefined,
          tag: tag as string | undefined,
          search: search as string | undefined,
          sort: sort as string | undefined,
        });
        return res.json(journals);
      }
      
      const journals = await storage.getAllJournals();
      res.json(journals);
    } catch (error) {
      console.error("Error fetching journals:", error);
      res.status(500).json({ error: "Failed to fetch journals" });
    }
  });

  app.get("/api/journals/:id", async (req, res) => {
    try {
      const journal = await storage.getJournal(req.params.id);
      if (!journal) {
        return res.status(404).json({ error: "Journal not found" });
      }
      res.json(journal);
    } catch (error) {
      console.error("Error fetching journal:", error);
      res.status(500).json({ error: "Failed to fetch journal" });
    }
  });

  app.post("/api/journals", async (req, res) => {
    try {
      const parsed = insertJournalSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ 
          error: "Invalid request body",
          details: parsed.error.issues 
        });
      }
      
      const journal = await storage.createJournal(parsed.data);
      res.status(201).json(journal);
    } catch (error) {
      console.error("Error creating journal:", error);
      res.status(500).json({ error: "Failed to create journal" });
    }
  });

  app.patch("/api/journals/:id", async (req, res) => {
    try {
      const parsed = updateJournalSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ 
          error: "Invalid request body",
          details: parsed.error.issues 
        });
      }

      const journal = await storage.updateJournal(req.params.id, parsed.data);
      if (!journal) {
        return res.status(404).json({ error: "Journal not found" });
      }
      res.json(journal);
    } catch (error) {
      console.error("Error updating journal:", error);
      res.status(500).json({ error: "Failed to update journal" });
    }
  });

  app.delete("/api/journals/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteJournal(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Journal not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting journal:", error);
      res.status(500).json({ error: "Failed to delete journal" });
    }
  });

  app.post("/api/journals/bulk-delete", async (req, res) => {
    try {
      const parsed = bulkDeleteSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: "Invalid request body",
          details: parsed.error.issues,
        });
      }

      const deleted = await storage.bulkDeleteJournals(parsed.data.ids);
      res.json({ success: true, deleted });
    } catch (error) {
      console.error("Error bulk deleting journals:", error);
      res.status(500).json({ error: "Failed to delete journals" });
    }
  });

  app.post("/api/journals/bulk-add-tag", async (req, res) => {
    try {
      const parsed = bulkAddTagSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: "Invalid request body",
          details: parsed.error.issues,
        });
      }

      const updated = await storage.bulkAddTag(parsed.data.ids, parsed.data.tag);
      res.json({ success: true, updated });
    } catch (error) {
      console.error("Error adding tag to journals:", error);
      res.status(500).json({ error: "Failed to add tag" });
    }
  });

  return httpServer;
}
