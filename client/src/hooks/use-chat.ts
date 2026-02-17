import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes"; // Assuming this export exists based on context
import { insertMessageSchema } from "@shared/schema";
import { z } from "zod";

// Define strict types matching schema
export type Message = {
  id: number;
  senderId: string;
  receiverId: string;
  content: string;
  read: boolean | null;
  createdAt: string | Date | null; // API might return string ISO
};

export type Contact = {
  id: string;
  username: string | null;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  phoneNumber: string | null;
  profileImageUrl: string | null;
};

// --- Contacts Hooks ---

export function useContacts() {
  return useQuery({
    queryKey: ['/api/contacts'],
    queryFn: async () => {
      const res = await fetch('/api/contacts', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch contacts');
      return (await res.json()) as Contact[];
    },
  });
}

export function useAddContact() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (identifier: string) => {
      const res = await fetch('/api/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier }),
        credentials: 'include',
      });
      
      if (!res.ok) {
        if (res.status === 404) throw new Error("User not found");
        if (res.status === 400) throw new Error("Invalid request");
        throw new Error("Failed to add contact");
      }
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/contacts'] });
    },
  });
}

// --- Messages Hooks ---

export function useMessages(contactId: string | null) {
  return useQuery({
    queryKey: ['/api/messages', contactId],
    queryFn: async () => {
      if (!contactId) return [];
      const url = buildUrl('/api/messages/:contactId', { contactId });
      const res = await fetch(url, { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch messages');
      return (await res.json()) as Message[];
    },
    enabled: !!contactId,
    refetchInterval: 3000, // Simple polling for "real-time" feel
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { receiverId: string; content: string }) => {
      // Validate with schema first
      const validated = insertMessageSchema.parse({
        receiverId: data.receiverId,
        content: data.content,
        senderId: "temp", // Backend handles this, but schema might need it. passing dummy or letting backend override
      });

      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data), // Send raw data, backend attaches senderId
        credentials: 'include',
      });
      
      if (!res.ok) throw new Error('Failed to send message');
      return await res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/messages', variables.receiverId] });
    },
  });
}

// --- User Profile Hooks ---

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { phoneNumber?: string; username?: string }) => {
      const res = await fetch('/api/users/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        credentials: 'include',
      });
      
      if (!res.ok) throw new Error('Failed to update profile');
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] }); // Re-fetch current user
    },
  });
}
