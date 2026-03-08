import { z } from "zod";
import { insertTripSchema, insertStopSchema, insertPhotoSchema, insertCommentSchema, trips, stops, photos, comments, users } from "./schema";

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  unauthorized: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
};

export const api = {
  auth: {
    me: {
      method: "GET" as const,
      path: "/api/auth/me" as const,
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
    login: {
      method: "POST" as const,
      path: "/api/auth/login" as const,
      input: z.object({ username: z.string() }),
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
      },
    },
    logout: {
      method: "POST" as const,
      path: "/api/auth/logout" as const,
      responses: {
        200: z.object({ success: z.boolean() }),
      }
    }
  },
  trips: {
    listPublic: {
      method: "GET" as const,
      path: "/api/trips" as const,
      input: z.object({ search: z.string().optional() }).optional(),
      responses: {
        200: z.array(z.any()), // TripResponse[]
      },
    },
    listMine: {
      method: "GET" as const,
      path: "/api/my-trips" as const,
      responses: {
        200: z.array(z.any()), // TripResponse[]
      },
    },
    get: {
      method: "GET" as const,
      path: "/api/trips/:id" as const,
      responses: {
        200: z.any(), // TripResponse
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/trips" as const,
      input: insertTripSchema.extend({
        startDate: z.coerce.date().optional(),
        endDate: z.coerce.date().optional()
      }),
      responses: {
        201: z.any(), // TripResponse
        400: errorSchemas.validation,
      },
    },
    update: {
      method: "PUT" as const,
      path: "/api/trips/:id" as const,
      input: insertTripSchema.partial(),
      responses: {
        200: z.any(), // TripResponse
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: "DELETE" as const,
      path: "/api/trips/:id" as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
    like: {
      method: "POST" as const,
      path: "/api/trips/:id/like" as const,
      responses: {
        200: z.object({ liked: z.boolean(), likeCount: z.number() }),
        401: errorSchemas.unauthorized,
      }
    }
  },
  stops: {
    create: {
      method: "POST" as const,
      path: "/api/trips/:tripId/stops" as const,
      input: insertStopSchema.omit({ tripId: true }).extend({
        lat: z.coerce.number(),
        lng: z.coerce.number(),
        orderIndex: z.coerce.number(),
        dateVisited: z.coerce.date().optional()
      }),
      responses: {
        201: z.any(), // StopResponse
      },
    },
    update: {
      method: "PUT" as const,
      path: "/api/stops/:id" as const,
      input: insertStopSchema.partial(),
      responses: {
        200: z.any(), // StopResponse
      },
    },
    delete: {
      method: "DELETE" as const,
      path: "/api/stops/:id" as const,
      responses: {
        204: z.void(),
      },
    },
  },
  photos: {
    create: {
      method: "POST" as const,
      path: "/api/stops/:stopId/photos" as const,
      input: z.any(), // File upload
      responses: {
        201: z.custom<typeof photos.$inferSelect>(),
      }
    }
  },
  comments: {
    list: {
      method: "GET" as const,
      path: "/api/trips/:tripId/comments" as const,
      responses: {
        200: z.array(z.any()), // CommentResponse[]
      }
    },
    create: {
      method: "POST" as const,
      path: "/api/trips/:tripId/comments" as const,
      input: insertCommentSchema.omit({ tripId: true }),
      responses: {
        201: z.any(), // CommentResponse
      }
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
