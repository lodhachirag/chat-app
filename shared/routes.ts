import { z } from 'zod';
import { insertMessageSchema, insertContactSchema, messages, contacts, users } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  messages: {
    list: {
      method: 'GET' as const,
      path: '/api/messages/:contactId' as const,
      responses: {
        200: z.array(z.custom<typeof messages.$inferSelect>()),
      },
    },
    send: {
      method: 'POST' as const,
      path: '/api/messages' as const,
      input: insertMessageSchema,
      responses: {
        201: z.custom<typeof messages.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  contacts: {
    list: {
      method: 'GET' as const,
      path: '/api/contacts' as const,
      responses: {
        200: z.array(z.custom<typeof users.$inferSelect>()), 
      },
    },
    add: {
      method: 'POST' as const,
      path: '/api/contacts' as const,
      input: z.object({ identifier: z.string() }), // email or phone
      responses: {
        201: z.custom<typeof contacts.$inferSelect>(),
        404: errorSchemas.notFound,
        400: errorSchemas.validation,
      },
    },
  },
  users: {
    search: {
      method: 'GET' as const,
      path: '/api/users/search' as const,
      input: z.object({ query: z.string() }).optional(),
      responses: {
        200: z.array(z.custom<typeof users.$inferSelect>()),
      },
    },
    updateProfile: { // For updating phone number
      method: 'PATCH' as const,
      path: '/api/users/profile' as const,
      input: z.object({ phoneNumber: z.string().optional(), username: z.string().optional() }),
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
      },
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export type Message = typeof messages.$inferSelect;
export type Contact = typeof contacts.$inferSelect;
export type User = typeof users.$inferSelect;
