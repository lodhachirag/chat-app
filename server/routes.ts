import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./replit_integrations/auth";
import { registerAuthRoutes } from "./replit_integrations/auth";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // setup Replit Auth
  await setupAuth(app);
  registerAuthRoutes(app);

  // Messages
  app.get(api.messages.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const userId = (req.user as any).claims.sub; // Replit Auth user ID
    const contactId = req.params.contactId;
    const messages = await storage.getMessages(userId, contactId);
    res.json(messages);
  });

  app.post(api.messages.send.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const userId = (req.user as any).claims.sub;
    try {
      const input = api.messages.send.input.parse(req.body);
      if (input.senderId !== userId) {
         return res.status(400).json({ message: "Sender ID mismatch" });
      }
      const message = await storage.createMessage(input);
      res.status(201).json(message);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  // Contacts
  app.get(api.contacts.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const userId = (req.user as any).claims.sub;
    const contacts = await storage.getContacts(userId);
    res.json(contacts);
  });

  app.post(api.contacts.add.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const userId = (req.user as any).claims.sub;
    try {
      const { identifier } = req.body;
      let contactUser = await storage.getUserByEmail(identifier);
      if (!contactUser) {
        contactUser = await storage.getUserByPhone(identifier);
      }

      if (!contactUser) {
        return res.status(404).json({ message: "User not found" });
      }

      if (contactUser.id === userId) {
        return res.status(400).json({ message: "Cannot add yourself as contact" });
      }

      // Check if already contact
      const existing = await storage.getContact(userId, contactUser.id);
      if (existing) {
        return res.status(400).json({ message: "Contact already exists" });
      }

      const newContact = await storage.addContact(userId, contactUser.id);
      res.status(201).json(newContact);
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Users
  app.get(api.users.search.path, async (req, res) => {
     if (!req.isAuthenticated()) return res.sendStatus(401);
     const query = req.query.query as string;
     if (!query) return res.json([]);
     const users = await storage.searchUsers(query);
     res.json(users);
  });

  app.patch(api.users.updateProfile.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const userId = (req.user as any).claims.sub;
    try {
        const { phoneNumber, username } = req.body;
        const updatedUser = await storage.updateUser(userId, { phoneNumber, username });
        res.json(updatedUser);
    } catch (err) {
        res.status(500).json({ message: "Failed to update profile" });
    }
  });

  return httpServer;
}
