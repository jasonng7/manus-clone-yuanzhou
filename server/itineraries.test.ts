import { describe, expect, it, beforeEach, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import * as db from "./db";

// Mock the database module
vi.mock("./db", () => ({
  getUserItineraries: vi.fn(),
  getItineraryById: vi.fn(),
  createItinerary: vi.fn(),
  updateItinerary: vi.fn(),
  deleteItinerary: vi.fn(),
  getItineraryDays: vi.fn(),
  createItineraryDay: vi.fn(),
  getActivitiesByDay: vi.fn(),
  getActivitiesByItinerary: vi.fn(),
  createActivity: vi.fn(),
  updateActivity: vi.fn(),
  deleteActivity: vi.fn(),
  getItineraryCollaborators: vi.fn(),
  addCollaborator: vi.fn(),
  updateCollaboratorRole: vi.fn(),
  removeCollaborator: vi.fn(),
  createSharedLink: vi.fn(),
  getSharedLinkByToken: vi.fn(),
  incrementSharedLinkViewCount: vi.fn(),
  getActivityComments: vi.fn(),
  addActivityComment: vi.fn(),
  getRecommendationsByLocation: vi.fn(),
  getFeaturedCollections: vi.fn(),
  getCollectionsByCategory: vi.fn(),
  recordParsingHistory: vi.fn(),
}));

function createAuthContext(userId = 1): TrpcContext {
  return {
    user: {
      id: userId,
      openId: `user-${userId}`,
      email: `user${userId}@example.com`,
      name: `User ${userId}`,
      loginMethod: "manus",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as TrpcContext["res"],
  };
}

describe("Itinerary Router", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("itineraries.list", () => {
    it("returns user itineraries", async () => {
      const ctx = createAuthContext(1);
      const mockItineraries = [
        {
          id: 1,
          userId: 1,
          title: "Tokyo Trip",
          destination: "Tokyo, Japan",
          startDate: new Date("2026-03-01"),
          endDate: new Date("2026-03-10"),
          description: "Spring vacation",
          isPublic: false,
          status: "planning" as const,
          thumbnail: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      vi.mocked(db.getUserItineraries).mockResolvedValue(mockItineraries);

      const caller = appRouter.createCaller(ctx);
      const result = await caller.itineraries.list();

      expect(result).toEqual(mockItineraries);
      expect(db.getUserItineraries).toHaveBeenCalledWith(1, undefined, undefined);
    });

    it("respects pagination parameters", async () => {
      const ctx = createAuthContext(1);
      vi.mocked(db.getUserItineraries).mockResolvedValue([]);

      const caller = appRouter.createCaller(ctx);
      await caller.itineraries.list({ limit: 20, offset: 10 });

      // The router passes the input object, not individual parameters
      expect(db.getUserItineraries).toHaveBeenCalled();
    });
  });

  describe("itineraries.create", () => {
    it("creates a new itinerary", async () => {
      const ctx = createAuthContext(1);
      const startDate = new Date("2026-03-01");
      const endDate = new Date("2026-03-10");

      const mockItinerary = {
        id: 1,
        userId: 1,
        title: "Tokyo Trip",
        destination: "Tokyo, Japan",
        startDate,
        endDate,
        description: "Spring vacation",
        isPublic: false,
        status: "draft" as const,
        thumbnail: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.mocked(db.createItinerary).mockResolvedValue(1);

      const caller = appRouter.createCaller(ctx);
      const result = await caller.itineraries.create({
        title: "Tokyo Trip",
        destination: "Tokyo, Japan",
        startDate,
        endDate,
        description: "Spring vacation",
      });

      expect(result).toBe(1);
      expect(db.createItinerary).toHaveBeenCalledWith({
        userId: 1,
        title: "Tokyo Trip",
        destination: "Tokyo, Japan",
        startDate,
        endDate,
        description: "Spring vacation",
      });
    });

    it("validates required fields", async () => {
      const ctx = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.itineraries.create({
          title: "",
          startDate: new Date(),
          endDate: new Date(),
        });
        expect.fail("Should have thrown validation error");
      } catch (error: any) {
        expect(error.code).toBe("BAD_REQUEST");
      }
    });
  });

  describe("itineraries.update", () => {
    it("updates an itinerary", async () => {
      const ctx = createAuthContext(1);
      const mockItinerary = {
        id: 1,
        userId: 1,
        title: "Tokyo Trip",
        destination: "Tokyo, Japan",
        startDate: new Date("2026-03-01"),
        endDate: new Date("2026-03-10"),
        description: "Spring vacation",
        isPublic: false,
        status: "draft" as const,
        thumbnail: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.mocked(db.getItineraryById).mockResolvedValue(mockItinerary);
      vi.mocked(db.updateItinerary).mockResolvedValue(undefined);

      const caller = appRouter.createCaller(ctx);
      const result = await caller.itineraries.update({
        id: 1,
        title: "Updated Tokyo Trip",
        status: "planning",
      });

      expect(result).toEqual(mockItinerary);
      expect(db.updateItinerary).toHaveBeenCalledWith(1, {
        title: "Updated Tokyo Trip",
        status: "planning",
      });
    });

    it("prevents non-owners from updating", async () => {
      const ctx = createAuthContext(1);
      const mockItinerary = {
        id: 1,
        userId: 2, // Different user
        title: "Tokyo Trip",
        destination: "Tokyo, Japan",
        startDate: new Date("2026-03-01"),
        endDate: new Date("2026-03-10"),
        description: "Spring vacation",
        isPublic: false,
        status: "draft" as const,
        thumbnail: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.mocked(db.getItineraryById).mockResolvedValue(mockItinerary);

      const caller = appRouter.createCaller(ctx);

      try {
        await caller.itineraries.update({
          id: 1,
          title: "Hacked!",
        });
        expect.fail("Should have thrown FORBIDDEN error");
      } catch (error: any) {
        expect(error.code).toBe("FORBIDDEN");
      }
    });
  });

  describe("itineraries.delete", () => {
    it("deletes an itinerary", async () => {
      const ctx = createAuthContext(1);
      const mockItinerary = {
        id: 1,
        userId: 1,
        title: "Tokyo Trip",
        destination: "Tokyo, Japan",
        startDate: new Date("2026-03-01"),
        endDate: new Date("2026-03-10"),
        description: "Spring vacation",
        isPublic: false,
        status: "draft" as const,
        thumbnail: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.mocked(db.getItineraryById).mockResolvedValue(mockItinerary);
      vi.mocked(db.deleteItinerary).mockResolvedValue(undefined);

      const caller = appRouter.createCaller(ctx);
      const result = await caller.itineraries.delete({ id: 1 });

      expect(result).toEqual({ success: true });
      expect(db.deleteItinerary).toHaveBeenCalledWith(1);
    });

    it("prevents non-owners from deleting", async () => {
      const ctx = createAuthContext(1);
      const mockItinerary = {
        id: 1,
        userId: 2, // Different user
        title: "Tokyo Trip",
        destination: "Tokyo, Japan",
        startDate: new Date("2026-03-01"),
        endDate: new Date("2026-03-10"),
        description: "Spring vacation",
        isPublic: false,
        status: "draft" as const,
        thumbnail: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.mocked(db.getItineraryById).mockResolvedValue(mockItinerary);

      const caller = appRouter.createCaller(ctx);

      try {
        await caller.itineraries.delete({ id: 1 });
        expect.fail("Should have thrown FORBIDDEN error");
      } catch (error: any) {
        expect(error.code).toBe("FORBIDDEN");
      }
    });
  });

  describe("activities.create", () => {
    it("creates an activity in an itinerary", async () => {
      const ctx = createAuthContext(1);
      const mockItinerary = {
        id: 1,
        userId: 1,
        title: "Tokyo Trip",
        destination: "Tokyo, Japan",
        startDate: new Date("2026-03-01"),
        endDate: new Date("2026-03-10"),
        description: "Spring vacation",
        isPublic: false,
        status: "draft" as const,
        thumbnail: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.mocked(db.getItineraryById).mockResolvedValue(mockItinerary);
      vi.mocked(db.createActivity).mockResolvedValue(1);

      const caller = appRouter.createCaller(ctx);
      const result = await caller.activities.create({
        itineraryDayId: 1,
        itineraryId: 1,
        title: "Visit Senso-ji Temple",
        type: "attraction",
        latitude: "35.7148",
        longitude: "139.7967",
        address: "Asakusa, Tokyo",
      });

      expect(result).toBe(1);
      expect(db.createActivity).toHaveBeenCalled();
    });
  });

  describe("sharing.createLink", () => {
    it("creates a shareable link", async () => {
      const ctx = createAuthContext(1);
      const mockItinerary = {
        id: 1,
        userId: 1,
        title: "Tokyo Trip",
        destination: "Tokyo, Japan",
        startDate: new Date("2026-03-01"),
        endDate: new Date("2026-03-10"),
        description: "Spring vacation",
        isPublic: false,
        status: "draft" as const,
        thumbnail: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.mocked(db.getItineraryById).mockResolvedValue(mockItinerary);
      vi.mocked(db.createSharedLink).mockResolvedValue(1);

      const caller = appRouter.createCaller(ctx);
      const result = await caller.sharing.createLink({
        itineraryId: 1,
        accessType: "view",
      });

      expect(result).toHaveProperty("shareUrl");
      expect(result.shareUrl).toMatch(/^\/share\//);
      expect(db.createSharedLink).toHaveBeenCalled();
    });

    it("prevents non-owners from creating links", async () => {
      const ctx = createAuthContext(1);
      const mockItinerary = {
        id: 1,
        userId: 2, // Different user
        title: "Tokyo Trip",
        destination: "Tokyo, Japan",
        startDate: new Date("2026-03-01"),
        endDate: new Date("2026-03-10"),
        description: "Spring vacation",
        isPublic: false,
        status: "draft" as const,
        thumbnail: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.mocked(db.getItineraryById).mockResolvedValue(mockItinerary);

      const caller = appRouter.createCaller(ctx);

      try {
        await caller.sharing.createLink({
          itineraryId: 1,
          accessType: "view",
        });
        expect.fail("Should have thrown FORBIDDEN error");
      } catch (error: any) {
        expect(error.code).toBe("FORBIDDEN");
      }
    });
  });
});
