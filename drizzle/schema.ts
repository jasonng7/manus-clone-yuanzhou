import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, boolean, json, index, uniqueIndex } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extended with travel-specific fields.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  avatar: text("avatar"), // Profile picture URL
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Itineraries: Main trip planning documents
 * Represents a complete trip with multiple destinations and days
 */
export const itineraries = mysqlTable("itineraries", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(), // Owner/creator
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"), // Trip overview
  startDate: timestamp("startDate").notNull(),
  endDate: timestamp("endDate").notNull(),
  destination: varchar("destination", { length: 255 }), // Primary destination
  isPublic: boolean("isPublic").default(false),
  status: mysqlEnum("status", ["draft", "planning", "confirmed", "completed"]).default("draft"),
  thumbnail: text("thumbnail"), // Cover image URL
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("itineraries_userId_idx").on(table.userId),
  statusIdx: index("itineraries_status_idx").on(table.status),
}));

export type Itinerary = typeof itineraries.$inferSelect;
export type InsertItinerary = typeof itineraries.$inferInsert;

/**
 * Itinerary Days: Daily breakdown of trips
 * Each itinerary has multiple days with activities
 */
export const itineraryDays = mysqlTable("itinerary_days", {
  id: int("id").autoincrement().primaryKey(),
  itineraryId: int("itineraryId").notNull(),
  dayNumber: int("dayNumber").notNull(), // 1-based day index
  date: timestamp("date").notNull(),
  title: varchar("title", { length: 255 }), // e.g., "Day 1: Arrival in Tokyo"
  notes: text("notes"), // Daily notes/overview
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  itineraryIdIdx: index("itinerary_days_itineraryId_idx").on(table.itineraryId),
}));

export type ItineraryDay = typeof itineraryDays.$inferSelect;
export type InsertItineraryDay = typeof itineraryDays.$inferInsert;

/**
 * Activities: Individual stops, attractions, meals, accommodations
 * Can be restaurants, hotels, attractions, transportation, etc.
 */
export const activities = mysqlTable("activities", {
  id: int("id").autoincrement().primaryKey(),
  itineraryDayId: int("itineraryDayId").notNull(),
  itineraryId: int("itineraryId").notNull(), // Denormalized for easier queries
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  type: mysqlEnum("type", ["attraction", "restaurant", "hotel", "transport", "shopping", "other"]).notNull(),
  
  // Location data
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  address: varchar("address", { length: 500 }),
  city: varchar("city", { length: 255 }),
  
  // Timing
  startTime: timestamp("startTime"), // Scheduled time
  endTime: timestamp("endTime"),
  duration: int("duration"), // Duration in minutes
  
  // Details
  cost: decimal("cost", { precision: 10, scale: 2 }), // Cost in local currency
  currency: varchar("currency", { length: 3 }), // ISO 4217 code (USD, CNY, etc)
  url: text("url"), // Link to booking/info
  phone: varchar("phone", { length: 20 }),
  email: varchar("email", { length: 255 }),
  
  // Extracted data (from OCR/LLM)
  flightNumber: varchar("flightNumber", { length: 20 }),
  confirmationCode: varchar("confirmationCode", { length: 50 }),
  bookingDetails: json("bookingDetails"), // Flexible JSON for booking info
  
  // Media
  image: text("image"), // Activity image URL
  notes: text("notes"),
  
  // Ordering
  orderIndex: int("orderIndex").default(0),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  itineraryDayIdIdx: index("activities_itineraryDayId_idx").on(table.itineraryDayId),
  itineraryIdIdx: index("activities_itineraryId_idx").on(table.itineraryId),
  typeIdx: index("activities_type_idx").on(table.type),
}));

export type Activity = typeof activities.$inferSelect;
export type InsertActivity = typeof activities.$inferInsert;

/**
 * Collaborators: Manage shared access to itineraries
 * Tracks who has access to which itineraries and their permissions
 */
export const collaborators = mysqlTable("collaborators", {
  id: int("id").autoincrement().primaryKey(),
  itineraryId: int("itineraryId").notNull(),
  userId: int("userId").notNull(),
  role: mysqlEnum("role", ["viewer", "editor", "owner"]).default("viewer"),
  invitedBy: int("invitedBy"), // User who sent the invitation
  invitedAt: timestamp("invitedAt").defaultNow(),
  acceptedAt: timestamp("acceptedAt"), // Null if pending
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  itineraryUserIdx: uniqueIndex("collaborators_itinerary_user_idx").on(table.itineraryId, table.userId),
  itineraryIdIdx: index("collaborators_itineraryId_idx").on(table.itineraryId),
  userIdIdx: index("collaborators_userId_idx").on(table.userId),
}));

export type Collaborator = typeof collaborators.$inferSelect;
export type InsertCollaborator = typeof collaborators.$inferInsert;

/**
 * Shared Links: Public sharing with access control
 * Generate shareable links with optional expiration and permissions
 */
export const sharedLinks = mysqlTable("shared_links", {
  id: int("id").autoincrement().primaryKey(),
  itineraryId: int("itineraryId").notNull(),
  createdBy: int("createdBy").notNull(),
  token: varchar("token", { length: 64 }).notNull().unique(), // URL-safe token
  accessType: mysqlEnum("accessType", ["view", "comment", "edit"]).default("view"),
  expiresAt: timestamp("expiresAt"), // Null = never expires
  maxViews: int("maxViews"), // Null = unlimited
  viewCount: int("viewCount").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  itineraryIdIdx: index("shared_links_itineraryId_idx").on(table.itineraryId),
  tokenIdx: uniqueIndex("shared_links_token_idx").on(table.token),
}));

export type SharedLink = typeof sharedLinks.$inferSelect;
export type InsertSharedLink = typeof sharedLinks.$inferInsert;

/**
 * Activity Comments: Collaborative discussion on activities
 * Allows team members to discuss specific activities
 */
export const activityComments = mysqlTable("activity_comments", {
  id: int("id").autoincrement().primaryKey(),
  activityId: int("activityId").notNull(),
  userId: int("userId").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  activityIdIdx: index("activity_comments_activityId_idx").on(table.activityId),
  userIdIdx: index("activity_comments_userId_idx").on(table.userId),
}));

export type ActivityComment = typeof activityComments.$inferSelect;
export type InsertActivityComment = typeof activityComments.$inferInsert;

/**
 * Recommendations: Cached location-based recommendations
 * Pre-computed suggestions for locations to improve performance
 */
export const recommendations = mysqlTable("recommendations", {
  id: int("id").autoincrement().primaryKey(),
  latitude: decimal("latitude", { precision: 10, scale: 8 }).notNull(),
  longitude: decimal("longitude", { precision: 11, scale: 8 }).notNull(),
  type: mysqlEnum("type", ["restaurant", "attraction", "shopping", "cafe", "nightlife", "other"]).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  rating: decimal("rating", { precision: 3, scale: 1 }), // 0-5
  reviewCount: int("reviewCount").default(0),
  image: text("image"),
  url: text("url"),
  tags: json("tags"), // Array of tags
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  locationIdx: index("recommendations_location_idx").on(table.latitude, table.longitude),
  typeIdx: index("recommendations_type_idx").on(table.type),
}));

export type Recommendation = typeof recommendations.$inferSelect;
export type InsertRecommendation = typeof recommendations.$inferInsert;

/**
 * Curated Collections: Pre-built itineraries and themes
 * Templates for popular destinations and seasonal themes
 */
export const curatedCollections = mysqlTable("curated_collections", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  category: varchar("category", { length: 100 }), // e.g., "asia", "europe", "weekend", "adventure"
  destination: varchar("destination", { length: 255 }),
  duration: int("duration"), // Suggested duration in days
  thumbnail: text("thumbnail"),
  templateData: json("templateData"), // Serialized itinerary template
  featured: boolean("featured").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  categoryIdx: index("curated_collections_category_idx").on(table.category),
  featuredIdx: index("curated_collections_featured_idx").on(table.featured),
}));

export type CuratedCollection = typeof curatedCollections.$inferSelect;
export type InsertCuratedCollection = typeof curatedCollections.$inferInsert;

/**
 * Parsing History: Track LLM parsing requests for analytics
 * Helps improve parsing accuracy over time
 */
export const parsingHistory = mysqlTable("parsing_history", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  itineraryId: int("itineraryId"), // Null if not yet assigned
  sourceType: mysqlEnum("sourceType", ["url", "text", "image", "email"]).notNull(),
  sourceContent: text("sourceContent"), // Original input (truncated if too long)
  extractedData: json("extractedData"), // Parsed output
  success: boolean("success").default(true),
  errorMessage: text("errorMessage"), // If parsing failed
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("parsing_history_userId_idx").on(table.userId),
  itineraryIdIdx: index("parsing_history_itineraryId_idx").on(table.itineraryId),
}));

export type ParsingHistory = typeof parsingHistory.$inferSelect;
export type InsertParsingHistory = typeof parsingHistory.$inferInsert;
