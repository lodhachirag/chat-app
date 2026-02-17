import { db } from "./db";
import {
  messages, contacts, users,
  type Message, type InsertMessage,
  type Contact, type InsertContact,
  type User, type InsertUser
} from "@shared/schema";
import { eq, or, and, desc, like } from "drizzle-orm";

export interface IStorage {
  // Messages
  getMessages(userId: string, contactId: string): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  markMessagesAsRead(senderId: string, receiverId: string): Promise<void>;

  // Contacts
  getContacts(userId: string): Promise<User[]>; // Return user objects for contacts
  addContact(userId: string, contactId: string): Promise<Contact>;
  getContact(userId: string, contactId: string): Promise<Contact | undefined>;

  // Users (search)
  searchUsers(query: string): Promise<User[]>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByPhone(phone: string): Promise<User | undefined>;
  updateUser(id: string, updates: Partial<User>): Promise<User>;
  getUser(id: string): Promise<User | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getMessages(userId: string, contactId: string): Promise<Message[]> {
    return await db.select().from(messages).where(
      or(
        and(eq(messages.senderId, userId), eq(messages.receiverId, contactId)),
        and(eq(messages.senderId, contactId), eq(messages.receiverId, userId))
      )
    ).orderBy(messages.createdAt);
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const [newMessage] = await db.insert(messages).values(message).returning();
    return newMessage;
  }

  async markMessagesAsRead(senderId: string, receiverId: string): Promise<void> {
    await db.update(messages)
      .set({ read: true })
      .where(and(eq(messages.senderId, senderId), eq(messages.receiverId, receiverId)));
  }

  async getContacts(userId: string): Promise<User[]> {
    // Join contacts with users to get contact details
    // We want the USER details of the contacts
    const userContacts = await db.select({
      user: users,
    })
    .from(contacts)
    .innerJoin(users, eq(contacts.contactId, users.id))
    .where(eq(contacts.userId, userId));
    
    return userContacts.map(r => r.user);
  }

  async addContact(userId: string, contactId: string): Promise<Contact> {
    const [newContact] = await db.insert(contacts).values({ userId, contactId }).returning();
    return newContact;
  }

  async getContact(userId: string, contactId: string): Promise<Contact | undefined> {
    const [contact] = await db.select().from(contacts).where(and(eq(contacts.userId, userId), eq(contacts.contactId, contactId)));
    return contact;
  }

  async searchUsers(query: string): Promise<User[]> {
    // Simple search by username, email or phone
    return await db.select().from(users).where(
      or(
        like(users.username, `%${query}%`),
        like(users.email, `%${query}%`),
        like(users.phoneNumber, `%${query}%`)
      )
    ).limit(10);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async getUserByPhone(phone: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.phoneNumber, phone));
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    const [updatedUser] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return updatedUser;
  }

  async getUser(id: string): Promise<User | undefined> {
      const [user] = await db.select().from(users).where(eq(users.id, id));
      return user;
  }
}

export const storage = new DatabaseStorage();
