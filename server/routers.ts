import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { TRPCError } from "@trpc/server";

// ============ ITINERARY ROUTER ============

const itineraryRouter = router({
  list: protectedProcedure
    .input(z.object({ limit: z.number().default(50), offset: z.number().default(0) }).optional())
    .query(async ({ ctx, input }) => {
      const itineraries = await db.getUserItineraries(ctx.user.id, input?.limit, input?.offset);
      return itineraries;
    }),

  get: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const itinerary = await db.getItineraryById(input.id);
      if (!itinerary) throw new TRPCError({ code: "NOT_FOUND" });
      return itinerary;
    }),

  create: protectedProcedure
    .input(z.object({
      title: z.string().min(1),
      description: z.string().optional(),
      startDate: z.date(),
      endDate: z.date(),
      destination: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const itinerary = await db.createItinerary({
        userId: ctx.user.id,
        title: input.title,
        description: input.description,
        startDate: input.startDate,
        endDate: input.endDate,
        destination: input.destination,
      });
      return itinerary;
    }),

  update: protectedProcedure
    .input(z.object({
      id: z.number(),
      title: z.string().optional(),
      description: z.string().optional(),
      startDate: z.date().optional(),
      endDate: z.date().optional(),
      destination: z.string().optional(),
      isPublic: z.boolean().optional(),
      status: z.enum(["draft", "planning", "confirmed", "completed"]).optional(),
      thumbnail: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const itinerary = await db.getItineraryById(input.id);
      if (!itinerary) throw new TRPCError({ code: "NOT_FOUND" });
      if (itinerary.userId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      const { id, ...updateData } = input;
      await db.updateItinerary(id, updateData);
      return await db.getItineraryById(id);
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const itinerary = await db.getItineraryById(input.id);
      if (!itinerary) throw new TRPCError({ code: "NOT_FOUND" });
      if (itinerary.userId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      await db.deleteItinerary(input.id);
      return { success: true };
    }),
});

// ============ ITINERARY DAYS ROUTER ============

const itineraryDaysRouter = router({
  list: protectedProcedure
    .input(z.object({ itineraryId: z.number() }))
    .query(async ({ input }) => {
      const days = await db.getItineraryDays(input.itineraryId);
      return days;
    }),

  create: protectedProcedure
    .input(z.object({
      itineraryId: z.number(),
      dayNumber: z.number(),
      date: z.date(),
      title: z.string().optional(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const itinerary = await db.getItineraryById(input.itineraryId);
      if (!itinerary) throw new TRPCError({ code: "NOT_FOUND" });
      if (itinerary.userId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      const day = await db.createItineraryDay({
        itineraryId: input.itineraryId,
        dayNumber: input.dayNumber,
        date: input.date,
        title: input.title,
        notes: input.notes,
      });
      return day;
    }),
});

// ============ ACTIVITIES ROUTER ============

const activitiesRouter = router({
  listByDay: protectedProcedure
    .input(z.object({ dayId: z.number() }))
    .query(async ({ input }) => {
      const activities = await db.getActivitiesByDay(input.dayId);
      return activities;
    }),

  listByItinerary: protectedProcedure
    .input(z.object({ itineraryId: z.number() }))
    .query(async ({ input }) => {
      const activities = await db.getActivitiesByItinerary(input.itineraryId);
      return activities;
    }),

  create: protectedProcedure
    .input(z.object({
      itineraryDayId: z.number(),
      itineraryId: z.number(),
      title: z.string().min(1),
      type: z.enum(["attraction", "restaurant", "hotel", "transport", "shopping", "other"]),
      description: z.string().optional(),
      latitude: z.string().optional(),
      longitude: z.string().optional(),
      address: z.string().optional(),
      city: z.string().optional(),
      startTime: z.date().optional(),
      endTime: z.date().optional(),
      duration: z.number().optional(),
      cost: z.string().optional(),
      currency: z.string().optional(),
      url: z.string().optional(),
      phone: z.string().optional(),
      email: z.string().optional(),
      flightNumber: z.string().optional(),
      confirmationCode: z.string().optional(),
      bookingDetails: z.any().optional(),
      image: z.string().optional(),
      notes: z.string().optional(),
      orderIndex: z.number().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const itinerary = await db.getItineraryById(input.itineraryId);
      if (!itinerary) throw new TRPCError({ code: "NOT_FOUND" });
      if (itinerary.userId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      const activity = await db.createActivity(input);
      return activity;
    }),

  update: protectedProcedure
    .input(z.object({
      id: z.number(),
      title: z.string().optional(),
      description: z.string().optional(),
      startTime: z.date().optional(),
      endTime: z.date().optional(),
      duration: z.number().optional(),
      notes: z.string().optional(),
      orderIndex: z.number().optional(),
    }))
    .mutation(async ({ input }) => {
      const { id, ...updateData } = input;
      await db.updateActivity(id, updateData);
      return { success: true };
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await db.deleteActivity(input.id);
      return { success: true };
    }),
});

// ============ COLLABORATORS ROUTER ============

const collaboratorsRouter = router({
  list: protectedProcedure
    .input(z.object({ itineraryId: z.number() }))
    .query(async ({ input }) => {
      const collaborators = await db.getItineraryCollaborators(input.itineraryId);
      return collaborators;
    }),

  add: protectedProcedure
    .input(z.object({
      itineraryId: z.number(),
      userId: z.number(),
      role: z.enum(["viewer", "editor", "owner"]).default("viewer"),
    }))
    .mutation(async ({ ctx, input }) => {
      const itinerary = await db.getItineraryById(input.itineraryId);
      if (!itinerary) throw new TRPCError({ code: "NOT_FOUND" });
      if (itinerary.userId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      const collaborator = await db.addCollaborator({
        itineraryId: input.itineraryId,
        userId: input.userId,
        role: input.role,
        invitedBy: ctx.user.id,
      });
      return collaborator;
    }),

  updateRole: protectedProcedure
    .input(z.object({
      itineraryId: z.number(),
      userId: z.number(),
      role: z.enum(["viewer", "editor", "owner"]),
    }))
    .mutation(async ({ ctx, input }) => {
      const itinerary = await db.getItineraryById(input.itineraryId);
      if (!itinerary) throw new TRPCError({ code: "NOT_FOUND" });
      if (itinerary.userId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      await db.updateCollaboratorRole(input.itineraryId, input.userId, input.role);
      return { success: true };
    }),

  remove: protectedProcedure
    .input(z.object({
      itineraryId: z.number(),
      userId: z.number(),
    }))
    .mutation(async ({ ctx, input }) => {
      const itinerary = await db.getItineraryById(input.itineraryId);
      if (!itinerary) throw new TRPCError({ code: "NOT_FOUND" });
      if (itinerary.userId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      await db.removeCollaborator(input.itineraryId, input.userId);
      return { success: true };
    }),
});

// ============ SHARED LINKS ROUTER ============

const sharingRouter = router({
  createLink: protectedProcedure
    .input(z.object({
      itineraryId: z.number(),
      accessType: z.enum(["view", "comment", "edit"]).default("view"),
      expiresAt: z.date().optional(),
      maxViews: z.number().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const itinerary = await db.getItineraryById(input.itineraryId);
      if (!itinerary) throw new TRPCError({ code: "NOT_FOUND" });
      if (itinerary.userId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      const link = await db.createSharedLink({
        itineraryId: input.itineraryId,
        createdBy: ctx.user.id,
        token,
        accessType: input.accessType,
        expiresAt: input.expiresAt,
        maxViews: input.maxViews,
      });
      return { ...link, shareUrl: `/share/${token}` };
    }),

  getByToken: publicProcedure
    .input(z.object({ token: z.string() }))
    .query(async ({ input }) => {
      const link = await db.getSharedLinkByToken(input.token);
      if (!link) throw new TRPCError({ code: "NOT_FOUND" });

      // Check expiration
      if (link.expiresAt && link.expiresAt < new Date()) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Link expired" });
      }

      // Check view limit
      if (link.maxViews && link.viewCount && link.viewCount >= link.maxViews) {
        throw new TRPCError({ code: "FORBIDDEN", message: "View limit reached" });
      }

      // Increment view count
      await db.incrementSharedLinkViewCount(input.token);

      // Return itinerary data based on access type
      const itinerary = await db.getItineraryById(link.itineraryId);
      return { itinerary, accessType: link.accessType };
    }),
});

// ============ COMMENTS ROUTER ============

const commentsRouter = router({
  list: protectedProcedure
    .input(z.object({ activityId: z.number() }))
    .query(async ({ input }) => {
      const comments = await db.getActivityComments(input.activityId);
      return comments;
    }),

  add: protectedProcedure
    .input(z.object({
      activityId: z.number(),
      content: z.string().min(1),
    }))
    .mutation(async ({ ctx, input }) => {
      const comment = await db.addActivityComment({
        activityId: input.activityId,
        userId: ctx.user.id,
        content: input.content,
      });
      return comment;
    }),
});

// ============ RECOMMENDATIONS ROUTER ============

const recommendationsRouter = router({
  nearby: publicProcedure
    .input(z.object({
      latitude: z.number(),
      longitude: z.number(),
      radiusKm: z.number().default(5),
      limit: z.number().default(20),
    }))
    .query(async ({ input }) => {
      const recommendations = await db.getRecommendationsByLocation(
        input.latitude,
        input.longitude,
        input.radiusKm,
        input.limit
      );
      return recommendations;
    }),
});

// ============ COLLECTIONS ROUTER ============

const collectionsRouter = router({
  featured: publicProcedure
    .input(z.object({ limit: z.number().default(10) }).optional())
    .query(async ({ input }) => {
      const collections = await db.getFeaturedCollections(input?.limit);
      return collections;
    }),

  byCategory: publicProcedure
    .input(z.object({
      category: z.string(),
      limit: z.number().default(20),
    }))
    .query(async ({ input }) => {
      const collections = await db.getCollectionsByCategory(input.category, input.limit);
      return collections;
    }),
});

// ============ MAIN ROUTER ============

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  itineraries: itineraryRouter,
  itineraryDays: itineraryDaysRouter,
  activities: activitiesRouter,
  collaborators: collaboratorsRouter,
  sharing: sharingRouter,
  comments: commentsRouter,
  recommendations: recommendationsRouter,
  collections: collectionsRouter,
});

export type AppRouter = typeof appRouter;
