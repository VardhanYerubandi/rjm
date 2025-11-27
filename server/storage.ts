import { type User, type InsertUser, type Journal, type InsertJournal, type UpdateJournal } from "@shared/schema";
import { randomUUID } from "crypto";

export interface SearchFilters {
  status?: string;
  tag?: string;
  search?: string;
  sort?: string;
}

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getAllJournals(): Promise<Journal[]>;
  searchJournals(filters: SearchFilters): Promise<Journal[]>;
  getJournal(id: string): Promise<Journal | undefined>;
  createJournal(journal: InsertJournal): Promise<Journal>;
  updateJournal(id: string, data: UpdateJournal): Promise<Journal | undefined>;
  deleteJournal(id: string): Promise<boolean>;
  bulkDeleteJournals(ids: string[]): Promise<number>;
  bulkAddTag(ids: string[], tag: string): Promise<number>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private journals: Map<string, Journal>;

  constructor() {
    this.users = new Map();
    this.journals = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getAllJournals(): Promise<Journal[]> {
    return Array.from(this.journals.values()).sort((a, b) => b.createdAt - a.createdAt);
  }

  async getJournal(id: string): Promise<Journal | undefined> {
    return this.journals.get(id);
  }

  async createJournal(insertJournal: InsertJournal): Promise<Journal> {
    const id = randomUUID();
    const now = Date.now();
    const journal: Journal = {
      id,
      title: insertJournal.title,
      authors: insertJournal.authors,
      abstract: insertJournal.abstract ?? null,
      tags: insertJournal.tags,
      status: insertJournal.status,
      notes: insertJournal.notes ?? null,
      createdAt: now,
      updatedAt: now,
    };
    this.journals.set(id, journal);
    return journal;
  }

  async updateJournal(id: string, data: UpdateJournal): Promise<Journal | undefined> {
    const existing = this.journals.get(id);
    if (!existing) return undefined;

    const updated: Journal = {
      ...existing,
      ...data,
      updatedAt: Date.now(),
    };
    this.journals.set(id, updated);
    return updated;
  }

  async deleteJournal(id: string): Promise<boolean> {
    return this.journals.delete(id);
  }

  async searchJournals(filters: SearchFilters): Promise<Journal[]> {
    let result = Array.from(this.journals.values());

    if (filters.status && filters.status !== "all") {
      result = result.filter((j) => j.status === filters.status);
    }

    if (filters.tag) {
      result = result.filter((j) => j.tags.includes(filters.tag));
    }

    if (filters.search) {
      const query = filters.search.toLowerCase();
      result = result.filter(
        (j) =>
          j.title.toLowerCase().includes(query) ||
          j.authors.some((a) => a.toLowerCase().includes(query)) ||
          (j.abstract && j.abstract.toLowerCase().includes(query))
      );
    }

    switch (filters.sort) {
      case "oldest":
        result.sort((a, b) => a.createdAt - b.createdAt);
        break;
      case "title-asc":
        result.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "title-desc":
        result.sort((a, b) => b.title.localeCompare(a.title));
        break;
      default:
        result.sort((a, b) => b.createdAt - a.createdAt);
    }

    return result;
  }

  async bulkDeleteJournals(ids: string[]): Promise<number> {
    let deleted = 0;
    for (const id of ids) {
      if (this.journals.delete(id)) {
        deleted++;
      }
    }
    return deleted;
  }

  async bulkAddTag(ids: string[], tag: string): Promise<number> {
    let updated = 0;
    for (const id of ids) {
      const journal = this.journals.get(id);
      if (journal && !journal.tags.includes(tag)) {
        journal.tags = [...journal.tags, tag];
        journal.updatedAt = Date.now();
        this.journals.set(id, journal);
        updated++;
      }
    }
    return updated;
  }
}

export const storage = new MemStorage();
