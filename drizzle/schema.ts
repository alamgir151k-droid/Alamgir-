import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  decimal,
  boolean,
  json,
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow and user profile.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }).unique(),
  phone: varchar("phone", { length: 20 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  
  // User account status
  isActive: boolean("isActive").default(true).notNull(),
  isBanned: boolean("isBanned").default(false).notNull(),
  
  // Financial fields
  accountBalance: decimal("accountBalance", { precision: 15, scale: 2 }).default("0").notNull(),
  totalEarnings: decimal("totalEarnings", { precision: 15, scale: 2 }).default("0").notNull(),
  totalDeposited: decimal("totalDeposited", { precision: 15, scale: 2 }).default("0").notNull(),
  totalWithdrawn: decimal("totalWithdrawn", { precision: 15, scale: 2 }).default("0").notNull(),
  
  // Referral fields
  referralCode: varchar("referralCode", { length: 20 }).unique(),
  referredBy: int("referredBy"), // ID of the user who referred this user
  totalReferralEarnings: decimal("totalReferralEarnings", { precision: 15, scale: 2 }).default("0").notNull(),
  
  // EasyPaisa fields
  easyPaisaNumber: varchar("easyPaisaNumber", { length: 20 }),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Earning plans table - defines different investment tiers
 */
export const earningPlans = mysqlTable("earning_plans", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  
  // Daily earning amount in PKR
  dailyEarning: decimal("dailyEarning", { precision: 10, scale: 2 }).notNull(),
  
  // Minimum and maximum investment
  minInvestment: decimal("minInvestment", { precision: 15, scale: 2 }).notNull(),
  maxInvestment: decimal("maxInvestment", { precision: 15, scale: 2 }).notNull(),
  
  // Plan duration in days (0 = unlimited)
  durationDays: int("durationDays").default(0).notNull(),
  
  // Display order
  displayOrder: int("displayOrder").default(0).notNull(),
  
  // Status
  isActive: boolean("isActive").default(true).notNull(),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type EarningPlan = typeof earningPlans.$inferSelect;
export type InsertEarningPlan = typeof earningPlans.$inferInsert;

/**
 * User plans - tracks which plan each user has subscribed to
 */
export const userPlans = mysqlTable("user_plans", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  planId: int("planId").notNull(),
  
  // Investment amount
  investmentAmount: decimal("investmentAmount", { precision: 15, scale: 2 }).notNull(),
  
  // Status
  status: mysqlEnum("status", ["active", "completed", "cancelled"]).default("active").notNull(),
  
  // Dates
  startDate: timestamp("startDate").defaultNow().notNull(),
  endDate: timestamp("endDate"), // NULL for unlimited plans
  
  // Earnings tracking
  totalEarned: decimal("totalEarned", { precision: 15, scale: 2 }).default("0").notNull(),
  lastEarningDate: timestamp("lastEarningDate"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserPlan = typeof userPlans.$inferSelect;
export type InsertUserPlan = typeof userPlans.$inferInsert;

/**
 * Daily earnings table - tracks daily earnings for each user
 */
export const dailyEarnings = mysqlTable("daily_earnings", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  userPlanId: int("userPlanId").notNull(),
  
  // Amount earned
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  
  // Date of earning
  earningDate: timestamp("earningDate").defaultNow().notNull(),
  
  // Status
  status: mysqlEnum("status", ["pending", "credited"]).default("pending").notNull(),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type DailyEarning = typeof dailyEarnings.$inferSelect;
export type InsertDailyEarning = typeof dailyEarnings.$inferInsert;

/**
 * Deposit requests - tracks user deposit requests
 */
export const depositRequests = mysqlTable("deposit_requests", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  
  // Amount
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  
  // Payment method
  paymentMethod: mysqlEnum("paymentMethod", ["easypaisa", "bank_transfer", "other"]).default("easypaisa").notNull(),
  
  // EasyPaisa transaction details
  easyPaisaNumber: varchar("easyPaisaNumber", { length: 20 }),
  transactionId: varchar("transactionId", { length: 100 }),
  
  // Status
  status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("pending").notNull(),
  
  // Admin notes
  adminNotes: text("adminNotes"),
  approvedBy: int("approvedBy"), // Admin user ID
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type DepositRequest = typeof depositRequests.$inferSelect;
export type InsertDepositRequest = typeof depositRequests.$inferInsert;

/**
 * Withdrawal requests - tracks user withdrawal requests
 */
export const withdrawalRequests = mysqlTable("withdrawal_requests", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  
  // Amount
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  
  // Withdrawal method
  withdrawalMethod: mysqlEnum("withdrawalMethod", ["easypaisa", "bank_transfer", "other"]).default("easypaisa").notNull(),
  
  // EasyPaisa details
  easyPaisaNumber: varchar("easyPaisaNumber", { length: 20 }).notNull(),
  
  // Status
  status: mysqlEnum("status", ["pending", "approved", "rejected", "completed"]).default("pending").notNull(),
  
  // Admin notes
  adminNotes: text("adminNotes"),
  approvedBy: int("approvedBy"), // Admin user ID
  
  // Transaction tracking
  transactionId: varchar("transactionId", { length: 100 }),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type WithdrawalRequest = typeof withdrawalRequests.$inferSelect;
export type InsertWithdrawalRequest = typeof withdrawalRequests.$inferInsert;

/**
 * Referral earnings - tracks referral commissions
 */
export const referralEarnings = mysqlTable("referral_earnings", {
  id: int("id").autoincrement().primaryKey(),
  referrerId: int("referrerId").notNull(), // User who made the referral
  referredUserId: int("referredUserId").notNull(), // User who was referred
  
  // Commission details
  commissionPercentage: decimal("commissionPercentage", { precision: 5, scale: 2 }).notNull(),
  commissionAmount: decimal("commissionAmount", { precision: 15, scale: 2 }).notNull(),
  
  // Related transaction
  depositId: int("depositId"), // Which deposit triggered this commission
  
  // Status
  status: mysqlEnum("status", ["pending", "credited"]).default("pending").notNull(),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ReferralEarning = typeof referralEarnings.$inferSelect;
export type InsertReferralEarning = typeof referralEarnings.$inferInsert;

/**
 * Audit log - tracks all important actions for compliance
 */
export const auditLog = mysqlTable("audit_log", {
  id: int("id").autoincrement().primaryKey(),
  
  // User who performed the action
  userId: int("userId"),
  
  // Action details
  action: varchar("action", { length: 100 }).notNull(),
  entityType: varchar("entityType", { length: 50 }).notNull(), // e.g., "user", "deposit", "withdrawal"
  entityId: int("entityId"),
  
  // Details as JSON
  details: json("details"),
  
  // IP address and user agent
  ipAddress: varchar("ipAddress", { length: 50 }),
  userAgent: text("userAgent"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AuditLog = typeof auditLog.$inferSelect;
export type InsertAuditLog = typeof auditLog.$inferInsert;

/**
 * Platform settings - for admin configuration
 */
export const platformSettings = mysqlTable("platform_settings", {
  id: int("id").autoincrement().primaryKey(),
  
  // Setting key and value
  key: varchar("key", { length: 100 }).notNull().unique(),
  value: text("value").notNull(),
  
  // Description
  description: text("description"),
  
  // Type for validation
  type: mysqlEnum("type", ["string", "number", "boolean", "json"]).default("string").notNull(),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PlatformSetting = typeof platformSettings.$inferSelect;
export type InsertPlatformSetting = typeof platformSettings.$inferInsert;
