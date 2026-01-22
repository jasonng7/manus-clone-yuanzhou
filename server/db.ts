import { eq, and, desc, asc, gte, lte } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, 
  users, 
  itineraries, 
  itineraryDays, 
  activities,
  collaborators,
  sharedLinks,
  activityComments,
  recommendations,
  curatedCollections,
  parsingHistory
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============ ITINERARY QUERIES ============

export async function getUserItineraries(userId: number, limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(itineraries)
    .where(eq(itineraries.userId, userId))
    .orderBy(desc(itineraries.updatedAt))
    .limit(limit)
    .offset(offset);
}

export async function getItineraryById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(itineraries)
    .where(eq(itineraries.id, id))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function createItinerary(data: {
  userId: number;
  title: string;
  description?: string;
  startDate: Date;
  endDate: Date;
  destination?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(itineraries).values({
    userId: data.userId,
    title: data.title,
    description: data.description,
    startDate: data.startDate,
    endDate: data.endDate,
    destination: data.destination,
  });

  return result[0];
}

export async function updateItinerary(id: number, data: Partial<{
  title: string;
  description: string;
  startDate: Date;
  endDate: Date;
  destination: string;
  isPublic: boolean;
  status: "draft" | "planning" | "confirmed" | "completed";
  thumbnail: string;
}>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(itineraries).set(data).where(eq(itineraries.id, id));
}

export async function deleteItinerary(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(itineraries).where(eq(itineraries.id, id));
}

// ============ ITINERARY DAYS QUERIES ============

export async function getItineraryDays(itineraryId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(itineraryDays)
    .where(eq(itineraryDays.itineraryId, itineraryId))
    .orderBy(asc(itineraryDays.dayNumber));
}

export async function createItineraryDay(data: {
  itineraryId: number;
  dayNumber: number;
  date: Date;
  title?: string;
  notes?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(itineraryDays).values(data);
  return result[0];
}

// ============ ACTIVITIES QUERIES ============

export async function getActivitiesByDay(dayId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(activities)
    .where(eq(activities.itineraryDayId, dayId))
    .orderBy(asc(activities.orderIndex));
}

export async function getActivitiesByItinerary(itineraryId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(activities)
    .where(eq(activities.itineraryId, itineraryId))
    .orderBy(asc(activities.orderIndex));
}

export async function createActivity(data: {
  itineraryDayId: number;
  itineraryId: number;
  title: string;
  type: "attraction" | "restaurant" | "hotel" | "transport" | "shopping" | "other";
  description?: string;
  latitude?: string;
  longitude?: string;
  address?: string;
  city?: string;
  startTime?: Date;
  endTime?: Date;
  duration?: number;
  cost?: string;
  currency?: string;
  url?: string;
  phone?: string;
  email?: string;
  flightNumber?: string;
  confirmationCode?: string;
  bookingDetails?: any;
  image?: string;
  notes?: string;
  orderIndex?: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(activities).values(data);
  return result[0];
}

export async function updateActivity(id: number, data: Partial<any>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(activities).set(data).where(eq(activities.id, id));
}

export async function deleteActivity(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(activities).where(eq(activities.id, id));
}

// ============ COLLABORATOR QUERIES ============

export async function getItineraryCollaborators(itineraryId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(collaborators)
    .where(eq(collaborators.itineraryId, itineraryId));
}

export async function addCollaborator(data: {
  itineraryId: number;
  userId: number;
  role: "viewer" | "editor" | "owner";
  invitedBy: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(collaborators).values(data);
  return result[0];
}

export async function updateCollaboratorRole(itineraryId: number, userId: number, role: "viewer" | "editor" | "owner") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(collaborators)
    .set({ role })
    .where(and(eq(collaborators.itineraryId, itineraryId), eq(collaborators.userId, userId)));
}

export async function removeCollaborator(itineraryId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .delete(collaborators)
    .where(and(eq(collaborators.itineraryId, itineraryId), eq(collaborators.userId, userId)));
}

// ============ SHARED LINK QUERIES ============

export async function createSharedLink(data: {
  itineraryId: number;
  createdBy: number;
  token: string;
  accessType: "view" | "comment" | "edit";
  expiresAt?: Date;
  maxViews?: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(sharedLinks).values(data);
  return result[0];
}

export async function getSharedLinkByToken(token: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(sharedLinks)
    .where(eq(sharedLinks.token, token))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function incrementSharedLinkViewCount(token: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const link = await getSharedLinkByToken(token);
  if (!link) throw new Error("Shared link not found");

  const currentCount = link.viewCount ?? 0;
  await db
    .update(sharedLinks)
    .set({ viewCount: currentCount + 1 })
    .where(eq(sharedLinks.token, token));
}

// ============ ACTIVITY COMMENTS QUERIES ============

export async function getActivityComments(activityId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(activityComments)
    .where(eq(activityComments.activityId, activityId))
    .orderBy(desc(activityComments.createdAt));
}

export async function addActivityComment(data: {
  activityId: number;
  userId: number;
  content: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(activityComments).values(data);
  return result[0];
}

// ============ RECOMMENDATIONS QUERIES ============

export async function getRecommendationsByLocation(
  latitude: number,
  longitude: number,
  radiusKm = 5,
  limit = 20
) {
  const db = await getDb();
  if (!db) return [];

  // Simplified: just get nearby recommendations (in production, use proper geospatial queries)
  // This is a placeholder for actual geospatial filtering
  return await db
    .select()
    .from(recommendations)
    .limit(limit);
}

// ============ CURATED COLLECTIONS QUERIES ============

export async function getFeaturedCollections(limit = 10) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(curatedCollections)
    .where(eq(curatedCollections.featured, true))
    .limit(limit);
}

export async function getCollectionsByCategory(category: string, limit = 20) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(curatedCollections)
    .where(eq(curatedCollections.category, category))
    .limit(limit);
}

// ============ PARSING HISTORY QUERIES ============

export async function recordParsingHistory(data: {
  userId: number;
  itineraryId?: number;
  sourceType: "url" | "text" | "image" | "email";
  sourceContent: string;
  extractedData: any;
  success: boolean;
  errorMessage?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(parsingHistory).values(data);
  return result[0];
}
