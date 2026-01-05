var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// drizzle/schema.ts
var schema_exports = {};
__export(schema_exports, {
  auditLog: () => auditLog,
  dailyEarnings: () => dailyEarnings,
  depositRequests: () => depositRequests,
  earningPlans: () => earningPlans,
  platformSettings: () => platformSettings,
  referralEarnings: () => referralEarnings,
  userPlans: () => userPlans,
  users: () => users,
  withdrawalRequests: () => withdrawalRequests
});
import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  decimal,
  boolean,
  json
} from "drizzle-orm/mysql-core";
var users, earningPlans, userPlans, dailyEarnings, depositRequests, withdrawalRequests, referralEarnings, auditLog, platformSettings;
var init_schema = __esm({
  "drizzle/schema.ts"() {
    "use strict";
    users = mysqlTable("users", {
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
      referredBy: int("referredBy"),
      // ID of the user who referred this user
      totalReferralEarnings: decimal("totalReferralEarnings", { precision: 15, scale: 2 }).default("0").notNull(),
      // EasyPaisa fields
      easyPaisaNumber: varchar("easyPaisaNumber", { length: 20 }),
      createdAt: timestamp("createdAt").defaultNow().notNull(),
      updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
      lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull()
    });
    earningPlans = mysqlTable("earning_plans", {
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
      updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
    });
    userPlans = mysqlTable("user_plans", {
      id: int("id").autoincrement().primaryKey(),
      userId: int("userId").notNull(),
      planId: int("planId").notNull(),
      // Investment amount
      investmentAmount: decimal("investmentAmount", { precision: 15, scale: 2 }).notNull(),
      // Status
      status: mysqlEnum("status", ["active", "completed", "cancelled"]).default("active").notNull(),
      // Dates
      startDate: timestamp("startDate").defaultNow().notNull(),
      endDate: timestamp("endDate"),
      // NULL for unlimited plans
      // Earnings tracking
      totalEarned: decimal("totalEarned", { precision: 15, scale: 2 }).default("0").notNull(),
      lastEarningDate: timestamp("lastEarningDate"),
      createdAt: timestamp("createdAt").defaultNow().notNull(),
      updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
    });
    dailyEarnings = mysqlTable("daily_earnings", {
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
      updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
    });
    depositRequests = mysqlTable("deposit_requests", {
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
      approvedBy: int("approvedBy"),
      // Admin user ID
      createdAt: timestamp("createdAt").defaultNow().notNull(),
      updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
    });
    withdrawalRequests = mysqlTable("withdrawal_requests", {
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
      approvedBy: int("approvedBy"),
      // Admin user ID
      // Transaction tracking
      transactionId: varchar("transactionId", { length: 100 }),
      createdAt: timestamp("createdAt").defaultNow().notNull(),
      updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
    });
    referralEarnings = mysqlTable("referral_earnings", {
      id: int("id").autoincrement().primaryKey(),
      referrerId: int("referrerId").notNull(),
      // User who made the referral
      referredUserId: int("referredUserId").notNull(),
      // User who was referred
      // Commission details
      commissionPercentage: decimal("commissionPercentage", { precision: 5, scale: 2 }).notNull(),
      commissionAmount: decimal("commissionAmount", { precision: 15, scale: 2 }).notNull(),
      // Related transaction
      depositId: int("depositId"),
      // Which deposit triggered this commission
      // Status
      status: mysqlEnum("status", ["pending", "credited"]).default("pending").notNull(),
      createdAt: timestamp("createdAt").defaultNow().notNull(),
      updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
    });
    auditLog = mysqlTable("audit_log", {
      id: int("id").autoincrement().primaryKey(),
      // User who performed the action
      userId: int("userId"),
      // Action details
      action: varchar("action", { length: 100 }).notNull(),
      entityType: varchar("entityType", { length: 50 }).notNull(),
      // e.g., "user", "deposit", "withdrawal"
      entityId: int("entityId"),
      // Details as JSON
      details: json("details"),
      // IP address and user agent
      ipAddress: varchar("ipAddress", { length: 50 }),
      userAgent: text("userAgent"),
      createdAt: timestamp("createdAt").defaultNow().notNull()
    });
    platformSettings = mysqlTable("platform_settings", {
      id: int("id").autoincrement().primaryKey(),
      // Setting key and value
      key: varchar("key", { length: 100 }).notNull().unique(),
      value: text("value").notNull(),
      // Description
      description: text("description"),
      // Type for validation
      type: mysqlEnum("type", ["string", "number", "boolean", "json"]).default("string").notNull(),
      createdAt: timestamp("createdAt").defaultNow().notNull(),
      updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull()
    });
  }
});

// server/_core/env.ts
var ENV;
var init_env = __esm({
  "server/_core/env.ts"() {
    "use strict";
    ENV = {
      appId: process.env.VITE_APP_ID ?? "",
      cookieSecret: process.env.JWT_SECRET ?? "",
      databaseUrl: process.env.DATABASE_URL ?? "",
      oAuthServerUrl: process.env.OAUTH_SERVER_URL ?? "",
      ownerOpenId: process.env.OWNER_OPEN_ID ?? "",
      isProduction: process.env.NODE_ENV === "production",
      forgeApiUrl: process.env.BUILT_IN_FORGE_API_URL ?? "",
      forgeApiKey: process.env.BUILT_IN_FORGE_API_KEY ?? ""
    };
  }
});

// server/db.ts
var db_exports = {};
__export(db_exports, {
  createAuditLog: () => createAuditLog,
  createDailyEarning: () => createDailyEarning,
  createDepositRequest: () => createDepositRequest,
  createEarningPlan: () => createEarningPlan,
  createReferralEarning: () => createReferralEarning,
  createUserPlan: () => createUserPlan,
  createWithdrawalRequest: () => createWithdrawalRequest,
  getActivePlans: () => getActivePlans,
  getAllUsers: () => getAllUsers,
  getAuditLogs: () => getAuditLogs,
  getDb: () => getDb,
  getDepositRequest: () => getDepositRequest,
  getPendingDailyEarnings: () => getPendingDailyEarnings,
  getPendingDepositRequests: () => getPendingDepositRequests,
  getPendingReferralEarnings: () => getPendingReferralEarnings,
  getPendingWithdrawalRequests: () => getPendingWithdrawalRequests,
  getPlanById: () => getPlanById,
  getPlatformSetting: () => getPlatformSetting,
  getUserActivePlan: () => getUserActivePlan,
  getUserById: () => getUserById,
  getUserByOpenId: () => getUserByOpenId,
  getUserByReferralCode: () => getUserByReferralCode,
  getUserDailyEarnings: () => getUserDailyEarnings,
  getUserDepositRequests: () => getUserDepositRequests,
  getUserPlans: () => getUserPlans,
  getUserReferrals: () => getUserReferrals,
  getUserWithdrawalRequests: () => getUserWithdrawalRequests,
  getWithdrawalRequest: () => getWithdrawalRequest,
  setPlatformSetting: () => setPlatformSetting,
  updateDepositRequest: () => updateDepositRequest,
  updateEarningPlan: () => updateEarningPlan,
  updateUserBalance: () => updateUserBalance,
  updateUserEarnings: () => updateUserEarnings,
  updateUserPlan: () => updateUserPlan,
  updateWithdrawalRequest: () => updateWithdrawalRequest,
  upsertUser: () => upsertUser
});
import { eq, and, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
async function getDb() {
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
async function upsertUser(user) {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }
  try {
    const values = {
      openId: user.openId
    };
    const updateSet = {};
    const textFields = ["name", "email", "loginMethod"];
    const assignNullable = (field) => {
      const value = user[field];
      if (value === void 0) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== void 0) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== void 0) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }
    if (!values.lastSignedIn) {
      values.lastSignedIn = /* @__PURE__ */ new Date();
    }
    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = /* @__PURE__ */ new Date();
    }
    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}
async function getUserByOpenId(openId) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return void 0;
  }
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : void 0;
}
async function getUserById(id) {
  const db = await getDb();
  if (!db) return void 0;
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : void 0;
}
async function getUserByReferralCode(code) {
  const db = await getDb();
  if (!db) return void 0;
  const result = await db.select().from(users).where(eq(users.referralCode, code)).limit(1);
  return result.length > 0 ? result[0] : void 0;
}
async function getAllUsers(limit = 100, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(users).limit(limit).offset(offset);
}
async function updateUserBalance(userId, newBalance) {
  const db = await getDb();
  if (!db) return;
  await db.update(users).set({ accountBalance: newBalance }).where(eq(users.id, userId));
}
async function updateUserEarnings(userId, amount) {
  const db = await getDb();
  if (!db) return;
  const user = await getUserById(userId);
  if (!user) return;
  const newTotal = (parseFloat(user.totalEarnings) + parseFloat(amount)).toString();
  await db.update(users).set({ totalEarnings: newTotal }).where(eq(users.id, userId));
}
async function getActivePlans() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(earningPlans).where(eq(earningPlans.isActive, true));
}
async function getPlanById(id) {
  const db = await getDb();
  if (!db) return void 0;
  const result = await db.select().from(earningPlans).where(eq(earningPlans.id, id)).limit(1);
  return result.length > 0 ? result[0] : void 0;
}
async function createEarningPlan(plan) {
  const db = await getDb();
  if (!db) return;
  const result = await db.insert(earningPlans).values(plan);
  return result;
}
async function updateEarningPlan(id, updates) {
  const db = await getDb();
  if (!db) return;
  await db.update(earningPlans).set(updates).where(eq(earningPlans.id, id));
}
async function getUserActivePlan(userId) {
  const db = await getDb();
  if (!db) return void 0;
  const result = await db.select().from(userPlans).where(and(eq(userPlans.userId, userId), eq(userPlans.status, "active"))).limit(1);
  return result.length > 0 ? result[0] : void 0;
}
async function getUserPlans(userId) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(userPlans).where(eq(userPlans.userId, userId));
}
async function createUserPlan(plan) {
  const db = await getDb();
  if (!db) return;
  const result = await db.insert(userPlans).values(plan);
  return result;
}
async function updateUserPlan(id, updates) {
  const db = await getDb();
  if (!db) return;
  await db.update(userPlans).set(updates).where(eq(userPlans.id, id));
}
async function createDailyEarning(earning) {
  const db = await getDb();
  if (!db) return;
  return await db.insert(dailyEarnings).values(earning);
}
async function getUserDailyEarnings(userId, limit = 30) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(dailyEarnings).where(eq(dailyEarnings.userId, userId)).orderBy(desc(dailyEarnings.earningDate)).limit(limit);
}
async function getPendingDailyEarnings(userId) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(dailyEarnings).where(and(eq(dailyEarnings.userId, userId), eq(dailyEarnings.status, "pending")));
}
async function createDepositRequest(request) {
  const db = await getDb();
  if (!db) return;
  return await db.insert(depositRequests).values(request);
}
async function getDepositRequest(id) {
  const db = await getDb();
  if (!db) return void 0;
  const result = await db.select().from(depositRequests).where(eq(depositRequests.id, id)).limit(1);
  return result.length > 0 ? result[0] : void 0;
}
async function getUserDepositRequests(userId) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(depositRequests).where(eq(depositRequests.userId, userId)).orderBy(desc(depositRequests.createdAt));
}
async function getPendingDepositRequests(limit = 50) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(depositRequests).where(eq(depositRequests.status, "pending")).orderBy(desc(depositRequests.createdAt)).limit(limit);
}
async function updateDepositRequest(id, updates) {
  const db = await getDb();
  if (!db) return;
  await db.update(depositRequests).set(updates).where(eq(depositRequests.id, id));
}
async function createWithdrawalRequest(request) {
  const db = await getDb();
  if (!db) return;
  return await db.insert(withdrawalRequests).values(request);
}
async function getWithdrawalRequest(id) {
  const db = await getDb();
  if (!db) return void 0;
  const result = await db.select().from(withdrawalRequests).where(eq(withdrawalRequests.id, id)).limit(1);
  return result.length > 0 ? result[0] : void 0;
}
async function getUserWithdrawalRequests(userId) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(withdrawalRequests).where(eq(withdrawalRequests.userId, userId)).orderBy(desc(withdrawalRequests.createdAt));
}
async function getPendingWithdrawalRequests(limit = 50) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(withdrawalRequests).where(eq(withdrawalRequests.status, "pending")).orderBy(desc(withdrawalRequests.createdAt)).limit(limit);
}
async function updateWithdrawalRequest(id, updates) {
  const db = await getDb();
  if (!db) return;
  await db.update(withdrawalRequests).set(updates).where(eq(withdrawalRequests.id, id));
}
async function createReferralEarning(earning) {
  const db = await getDb();
  if (!db) return;
  return await db.insert(referralEarnings).values(earning);
}
async function getUserReferrals(userId) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(referralEarnings).where(eq(referralEarnings.referrerId, userId)).orderBy(desc(referralEarnings.createdAt));
}
async function getPendingReferralEarnings(userId) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(referralEarnings).where(and(eq(referralEarnings.referrerId, userId), eq(referralEarnings.status, "pending")));
}
async function createAuditLog(log) {
  const db = await getDb();
  if (!db) return;
  return await db.insert(auditLog).values(log);
}
async function getAuditLogs(limit = 100, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(auditLog).orderBy(desc(auditLog.createdAt)).limit(limit).offset(offset);
}
async function getPlatformSetting(key) {
  const db = await getDb();
  if (!db) return void 0;
  const result = await db.select().from(platformSettings).where(eq(platformSettings.key, key)).limit(1);
  return result.length > 0 ? result[0] : void 0;
}
async function setPlatformSetting(key, value, type = "string") {
  const db = await getDb();
  if (!db) return;
  const existing = await getPlatformSetting(key);
  if (existing) {
    await db.update(platformSettings).set({ value }).where(eq(platformSettings.key, key));
  } else {
    await db.insert(platformSettings).values({ key, value, type });
  }
}
var _db;
var init_db = __esm({
  "server/db.ts"() {
    "use strict";
    init_schema();
    init_env();
    _db = null;
  }
});

// server/_core/index.ts
import "dotenv/config";
import express2 from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";

// shared/const.ts
var COOKIE_NAME = "app_session_id";
var ONE_YEAR_MS = 1e3 * 60 * 60 * 24 * 365;
var AXIOS_TIMEOUT_MS = 3e4;
var UNAUTHED_ERR_MSG = "Please login (10001)";
var NOT_ADMIN_ERR_MSG = "You do not have required permission (10002)";

// server/_core/oauth.ts
init_db();

// server/_core/cookies.ts
function isSecureRequest(req) {
  if (req.protocol === "https") return true;
  const forwardedProto = req.headers["x-forwarded-proto"];
  if (!forwardedProto) return false;
  const protoList = Array.isArray(forwardedProto) ? forwardedProto : forwardedProto.split(",");
  return protoList.some((proto) => proto.trim().toLowerCase() === "https");
}
function getSessionCookieOptions(req) {
  return {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: isSecureRequest(req)
  };
}

// shared/_core/errors.ts
var HttpError = class extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.name = "HttpError";
  }
};
var ForbiddenError = (msg) => new HttpError(403, msg);

// server/_core/sdk.ts
init_db();
init_env();
import axios from "axios";
import { parse as parseCookieHeader } from "cookie";
import { SignJWT, jwtVerify } from "jose";
var isNonEmptyString = (value) => typeof value === "string" && value.length > 0;
var EXCHANGE_TOKEN_PATH = `/webdev.v1.WebDevAuthPublicService/ExchangeToken`;
var GET_USER_INFO_PATH = `/webdev.v1.WebDevAuthPublicService/GetUserInfo`;
var GET_USER_INFO_WITH_JWT_PATH = `/webdev.v1.WebDevAuthPublicService/GetUserInfoWithJwt`;
var OAuthService = class {
  constructor(client) {
    this.client = client;
    console.log("[OAuth] Initialized with baseURL:", ENV.oAuthServerUrl);
    if (!ENV.oAuthServerUrl) {
      console.error(
        "[OAuth] ERROR: OAUTH_SERVER_URL is not configured! Set OAUTH_SERVER_URL environment variable."
      );
    }
  }
  decodeState(state) {
    const redirectUri = atob(state);
    return redirectUri;
  }
  async getTokenByCode(code, state) {
    const payload = {
      clientId: ENV.appId,
      grantType: "authorization_code",
      code,
      redirectUri: this.decodeState(state)
    };
    const { data } = await this.client.post(
      EXCHANGE_TOKEN_PATH,
      payload
    );
    return data;
  }
  async getUserInfoByToken(token) {
    const { data } = await this.client.post(
      GET_USER_INFO_PATH,
      {
        accessToken: token.accessToken
      }
    );
    return data;
  }
};
var createOAuthHttpClient = () => axios.create({
  baseURL: ENV.oAuthServerUrl,
  timeout: AXIOS_TIMEOUT_MS
});
var SDKServer = class {
  client;
  oauthService;
  constructor(client = createOAuthHttpClient()) {
    this.client = client;
    this.oauthService = new OAuthService(this.client);
  }
  deriveLoginMethod(platforms, fallback) {
    if (fallback && fallback.length > 0) return fallback;
    if (!Array.isArray(platforms) || platforms.length === 0) return null;
    const set = new Set(
      platforms.filter((p) => typeof p === "string")
    );
    if (set.has("REGISTERED_PLATFORM_EMAIL")) return "email";
    if (set.has("REGISTERED_PLATFORM_GOOGLE")) return "google";
    if (set.has("REGISTERED_PLATFORM_APPLE")) return "apple";
    if (set.has("REGISTERED_PLATFORM_MICROSOFT") || set.has("REGISTERED_PLATFORM_AZURE"))
      return "microsoft";
    if (set.has("REGISTERED_PLATFORM_GITHUB")) return "github";
    const first = Array.from(set)[0];
    return first ? first.toLowerCase() : null;
  }
  /**
   * Exchange OAuth authorization code for access token
   * @example
   * const tokenResponse = await sdk.exchangeCodeForToken(code, state);
   */
  async exchangeCodeForToken(code, state) {
    return this.oauthService.getTokenByCode(code, state);
  }
  /**
   * Get user information using access token
   * @example
   * const userInfo = await sdk.getUserInfo(tokenResponse.accessToken);
   */
  async getUserInfo(accessToken) {
    const data = await this.oauthService.getUserInfoByToken({
      accessToken
    });
    const loginMethod = this.deriveLoginMethod(
      data?.platforms,
      data?.platform ?? data.platform ?? null
    );
    return {
      ...data,
      platform: loginMethod,
      loginMethod
    };
  }
  parseCookies(cookieHeader) {
    if (!cookieHeader) {
      return /* @__PURE__ */ new Map();
    }
    const parsed = parseCookieHeader(cookieHeader);
    return new Map(Object.entries(parsed));
  }
  getSessionSecret() {
    const secret = ENV.cookieSecret;
    return new TextEncoder().encode(secret);
  }
  /**
   * Create a session token for a Manus user openId
   * @example
   * const sessionToken = await sdk.createSessionToken(userInfo.openId);
   */
  async createSessionToken(openId, options = {}) {
    return this.signSession(
      {
        openId,
        appId: ENV.appId,
        name: options.name || ""
      },
      options
    );
  }
  async signSession(payload, options = {}) {
    const issuedAt = Date.now();
    const expiresInMs = options.expiresInMs ?? ONE_YEAR_MS;
    const expirationSeconds = Math.floor((issuedAt + expiresInMs) / 1e3);
    const secretKey = this.getSessionSecret();
    return new SignJWT({
      openId: payload.openId,
      appId: payload.appId,
      name: payload.name
    }).setProtectedHeader({ alg: "HS256", typ: "JWT" }).setExpirationTime(expirationSeconds).sign(secretKey);
  }
  async verifySession(cookieValue) {
    if (!cookieValue) {
      console.warn("[Auth] Missing session cookie");
      return null;
    }
    try {
      const secretKey = this.getSessionSecret();
      const { payload } = await jwtVerify(cookieValue, secretKey, {
        algorithms: ["HS256"]
      });
      const { openId, appId, name } = payload;
      if (!isNonEmptyString(openId) || !isNonEmptyString(appId) || !isNonEmptyString(name)) {
        console.warn("[Auth] Session payload missing required fields");
        return null;
      }
      return {
        openId,
        appId,
        name
      };
    } catch (error) {
      console.warn("[Auth] Session verification failed", String(error));
      return null;
    }
  }
  async getUserInfoWithJwt(jwtToken) {
    const payload = {
      jwtToken,
      projectId: ENV.appId
    };
    const { data } = await this.client.post(
      GET_USER_INFO_WITH_JWT_PATH,
      payload
    );
    const loginMethod = this.deriveLoginMethod(
      data?.platforms,
      data?.platform ?? data.platform ?? null
    );
    return {
      ...data,
      platform: loginMethod,
      loginMethod
    };
  }
  async authenticateRequest(req) {
    const cookies = this.parseCookies(req.headers.cookie);
    const sessionCookie = cookies.get(COOKIE_NAME);
    const session = await this.verifySession(sessionCookie);
    if (!session) {
      throw ForbiddenError("Invalid session cookie");
    }
    const sessionUserId = session.openId;
    const signedInAt = /* @__PURE__ */ new Date();
    let user = await getUserByOpenId(sessionUserId);
    if (!user) {
      try {
        const userInfo = await this.getUserInfoWithJwt(sessionCookie ?? "");
        await upsertUser({
          openId: userInfo.openId,
          name: userInfo.name || null,
          email: userInfo.email ?? null,
          loginMethod: userInfo.loginMethod ?? userInfo.platform ?? null,
          lastSignedIn: signedInAt
        });
        user = await getUserByOpenId(userInfo.openId);
      } catch (error) {
        console.error("[Auth] Failed to sync user from OAuth:", error);
        throw ForbiddenError("Failed to sync user info");
      }
    }
    if (!user) {
      throw ForbiddenError("User not found");
    }
    await upsertUser({
      openId: user.openId,
      lastSignedIn: signedInAt
    });
    return user;
  }
};
var sdk = new SDKServer();

// server/_core/oauth.ts
function getQueryParam(req, key) {
  const value = req.query[key];
  return typeof value === "string" ? value : void 0;
}
function registerOAuthRoutes(app) {
  app.get("/api/oauth/callback", async (req, res) => {
    const code = getQueryParam(req, "code");
    const state = getQueryParam(req, "state");
    if (!code || !state) {
      res.status(400).json({ error: "code and state are required" });
      return;
    }
    try {
      const tokenResponse = await sdk.exchangeCodeForToken(code, state);
      const userInfo = await sdk.getUserInfo(tokenResponse.accessToken);
      if (!userInfo.openId) {
        res.status(400).json({ error: "openId missing from user info" });
        return;
      }
      await upsertUser({
        openId: userInfo.openId,
        name: userInfo.name || null,
        email: userInfo.email ?? null,
        loginMethod: userInfo.loginMethod ?? userInfo.platform ?? null,
        lastSignedIn: /* @__PURE__ */ new Date()
      });
      const sessionToken = await sdk.createSessionToken(userInfo.openId, {
        name: userInfo.name || "",
        expiresInMs: ONE_YEAR_MS
      });
      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS });
      res.redirect(302, "/");
    } catch (error) {
      console.error("[OAuth] Callback failed", error);
      res.status(500).json({ error: "OAuth callback failed" });
    }
  });
}

// server/_core/systemRouter.ts
import { z } from "zod";

// server/_core/notification.ts
init_env();
import { TRPCError } from "@trpc/server";
var TITLE_MAX_LENGTH = 1200;
var CONTENT_MAX_LENGTH = 2e4;
var trimValue = (value) => value.trim();
var isNonEmptyString2 = (value) => typeof value === "string" && value.trim().length > 0;
var buildEndpointUrl = (baseUrl) => {
  const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  return new URL(
    "webdevtoken.v1.WebDevService/SendNotification",
    normalizedBase
  ).toString();
};
var validatePayload = (input) => {
  if (!isNonEmptyString2(input.title)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Notification title is required."
    });
  }
  if (!isNonEmptyString2(input.content)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Notification content is required."
    });
  }
  const title = trimValue(input.title);
  const content = trimValue(input.content);
  if (title.length > TITLE_MAX_LENGTH) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Notification title must be at most ${TITLE_MAX_LENGTH} characters.`
    });
  }
  if (content.length > CONTENT_MAX_LENGTH) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Notification content must be at most ${CONTENT_MAX_LENGTH} characters.`
    });
  }
  return { title, content };
};
async function notifyOwner(payload) {
  const { title, content } = validatePayload(payload);
  if (!ENV.forgeApiUrl) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Notification service URL is not configured."
    });
  }
  if (!ENV.forgeApiKey) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Notification service API key is not configured."
    });
  }
  const endpoint = buildEndpointUrl(ENV.forgeApiUrl);
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        accept: "application/json",
        authorization: `Bearer ${ENV.forgeApiKey}`,
        "content-type": "application/json",
        "connect-protocol-version": "1"
      },
      body: JSON.stringify({ title, content })
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.warn(
        `[Notification] Failed to notify owner (${response.status} ${response.statusText})${detail ? `: ${detail}` : ""}`
      );
      return false;
    }
    return true;
  } catch (error) {
    console.warn("[Notification] Error calling notification service:", error);
    return false;
  }
}

// server/_core/trpc.ts
import { initTRPC, TRPCError as TRPCError2 } from "@trpc/server";
import superjson from "superjson";
var t = initTRPC.context().create({
  transformer: superjson
});
var router = t.router;
var publicProcedure = t.procedure;
var requireUser = t.middleware(async (opts) => {
  const { ctx, next } = opts;
  if (!ctx.user) {
    throw new TRPCError2({ code: "UNAUTHORIZED", message: UNAUTHED_ERR_MSG });
  }
  return next({
    ctx: {
      ...ctx,
      user: ctx.user
    }
  });
});
var protectedProcedure = t.procedure.use(requireUser);
var adminProcedure = t.procedure.use(
  t.middleware(async (opts) => {
    const { ctx, next } = opts;
    if (!ctx.user || ctx.user.role !== "admin") {
      throw new TRPCError2({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
    }
    return next({
      ctx: {
        ...ctx,
        user: ctx.user
      }
    });
  })
);

// server/_core/systemRouter.ts
var systemRouter = router({
  health: publicProcedure.input(
    z.object({
      timestamp: z.number().min(0, "timestamp cannot be negative")
    })
  ).query(() => ({
    ok: true
  })),
  notifyOwner: adminProcedure.input(
    z.object({
      title: z.string().min(1, "title is required"),
      content: z.string().min(1, "content is required")
    })
  ).mutation(async ({ input }) => {
    const delivered = await notifyOwner(input);
    return {
      success: delivered
    };
  })
});

// server/routers.ts
init_db();
import { z as z2 } from "zod";
import { TRPCError as TRPCError3 } from "@trpc/server";
import { nanoid } from "nanoid";
var adminProcedure2 = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user?.role !== "admin") {
    throw new TRPCError3({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});
var appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true
      };
    })
  }),
  // ============ User Routes ============
  user: router({
    getProfile: protectedProcedure.query(async ({ ctx }) => {
      const user = await getUserById(ctx.user.id);
      return user;
    }),
    updateProfile: protectedProcedure.input(
      z2.object({
        name: z2.string().optional(),
        phone: z2.string().optional(),
        easyPaisaNumber: z2.string().optional()
      })
    ).mutation(async ({ ctx, input }) => {
      const db = await (await Promise.resolve().then(() => (init_db(), db_exports))).getDb();
      if (!db) throw new TRPCError3({ code: "INTERNAL_SERVER_ERROR" });
      const { users: users2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
      const { eq: eq2 } = await import("drizzle-orm");
      await db.update(users2).set({
        name: input.name,
        phone: input.phone,
        easyPaisaNumber: input.easyPaisaNumber
      }).where(eq2(users2.id, ctx.user.id));
      return { success: true };
    }),
    getAllUsers: adminProcedure2.input(
      z2.object({
        limit: z2.number().default(50),
        offset: z2.number().default(0)
      })
    ).query(async ({ input }) => {
      return await getAllUsers(input.limit, input.offset);
    }),
    banUser: adminProcedure2.input(z2.object({ userId: z2.number(), isBanned: z2.boolean() })).mutation(async ({ input }) => {
      const db = await (await Promise.resolve().then(() => (init_db(), db_exports))).getDb();
      if (!db) throw new TRPCError3({ code: "INTERNAL_SERVER_ERROR" });
      const { users: users2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
      const { eq: eq2 } = await import("drizzle-orm");
      await db.update(users2).set({ isBanned: input.isBanned }).where(eq2(users2.id, input.userId));
      await createAuditLog({
        userId: input.userId,
        action: "USER_BANNED",
        entityType: "user",
        entityId: input.userId,
        details: { isBanned: input.isBanned }
      });
      return { success: true };
    }),
    deleteUser: adminProcedure2.input(z2.object({ userId: z2.number() })).mutation(async ({ input }) => {
      const db = await (await Promise.resolve().then(() => (init_db(), db_exports))).getDb();
      if (!db) throw new TRPCError3({ code: "INTERNAL_SERVER_ERROR" });
      const { users: users2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
      const { eq: eq2 } = await import("drizzle-orm");
      await db.delete(users2).where(eq2(users2.id, input.userId));
      await createAuditLog({
        userId: input.userId,
        action: "USER_DELETED",
        entityType: "user",
        entityId: input.userId
      });
      return { success: true };
    })
  }),
  // ============ Plans Routes ============
  plans: router({
    getActive: publicProcedure.query(async () => {
      return await getActivePlans();
    }),
    getAll: adminProcedure2.query(async () => {
      const db = await (await Promise.resolve().then(() => (init_db(), db_exports))).getDb();
      if (!db) return [];
      const { earningPlans: earningPlans2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
      return await db.select().from(earningPlans2);
    }),
    create: adminProcedure2.input(
      z2.object({
        name: z2.string(),
        description: z2.string().optional(),
        dailyEarning: z2.string(),
        minInvestment: z2.string(),
        maxInvestment: z2.string(),
        durationDays: z2.number().default(0),
        displayOrder: z2.number().default(0)
      })
    ).mutation(async ({ input }) => {
      await createEarningPlan(input);
      return { success: true };
    }),
    update: adminProcedure2.input(
      z2.object({
        id: z2.number(),
        name: z2.string().optional(),
        dailyEarning: z2.string().optional(),
        minInvestment: z2.string().optional(),
        maxInvestment: z2.string().optional(),
        isActive: z2.boolean().optional()
      })
    ).mutation(async ({ input }) => {
      const { id, ...updates } = input;
      await updateEarningPlan(id, updates);
      return { success: true };
    }),
    selectPlan: protectedProcedure.input(
      z2.object({
        planId: z2.number(),
        investmentAmount: z2.string()
      })
    ).mutation(async ({ ctx, input }) => {
      const plan = await getPlanById(input.planId);
      if (!plan) throw new TRPCError3({ code: "NOT_FOUND", message: "Plan not found" });
      const amount = parseFloat(input.investmentAmount);
      if (amount < parseFloat(plan.minInvestment) || amount > parseFloat(plan.maxInvestment)) {
        throw new TRPCError3({ code: "BAD_REQUEST", message: "Investment amount out of range" });
      }
      const existingPlan = await getUserActivePlan(ctx.user.id);
      if (existingPlan) {
        await updateUserPlan(existingPlan.id, {
          planId: input.planId,
          investmentAmount: input.investmentAmount,
          startDate: /* @__PURE__ */ new Date()
        });
      } else {
        await createUserPlan({
          userId: ctx.user.id,
          planId: input.planId,
          investmentAmount: input.investmentAmount,
          status: "active"
        });
      }
      await createAuditLog({
        userId: ctx.user.id,
        action: "PLAN_SELECTED",
        entityType: "user_plan",
        details: { planId: input.planId, amount: input.investmentAmount }
      });
      return { success: true };
    }),
    getUserPlan: protectedProcedure.query(async ({ ctx }) => {
      return await getUserActivePlan(ctx.user.id);
    }),
    getUserPlans: protectedProcedure.query(async ({ ctx }) => {
      return await getUserPlans(ctx.user.id);
    })
  }),
  // ============ Earnings Routes ============
  earnings: router({
    getDailyEarnings: protectedProcedure.input(z2.object({ limit: z2.number().default(30) })).query(async ({ ctx, input }) => {
      return await getUserDailyEarnings(ctx.user.id, input.limit);
    }),
    getTotalEarnings: protectedProcedure.query(async ({ ctx }) => {
      const user = await getUserById(ctx.user.id);
      return { totalEarnings: user?.totalEarnings || "0" };
    })
  }),
  // ============ Deposit Routes ============
  deposits: router({
    create: protectedProcedure.input(
      z2.object({
        amount: z2.string(),
        easyPaisaNumber: z2.string(),
        transactionId: z2.string().optional()
      })
    ).mutation(async ({ ctx, input }) => {
      const depositId = await createDepositRequest({
        userId: ctx.user.id,
        amount: input.amount,
        paymentMethod: "easypaisa",
        easyPaisaNumber: input.easyPaisaNumber,
        transactionId: input.transactionId,
        status: "pending"
      });
      await createAuditLog({
        userId: ctx.user.id,
        action: "DEPOSIT_REQUESTED",
        entityType: "deposit",
        details: { amount: input.amount }
      });
      return { success: true, depositId };
    }),
    getMyRequests: protectedProcedure.query(async ({ ctx }) => {
      return await getUserDepositRequests(ctx.user.id);
    }),
    getPending: adminProcedure2.input(z2.object({ limit: z2.number().default(50) })).query(async ({ input }) => {
      return await getPendingDepositRequests(input.limit);
    }),
    approve: adminProcedure2.input(
      z2.object({
        depositId: z2.number(),
        adminNotes: z2.string().optional()
      })
    ).mutation(async ({ ctx, input }) => {
      const deposit = await getDepositRequest(input.depositId);
      if (!deposit) throw new TRPCError3({ code: "NOT_FOUND" });
      await updateDepositRequest(input.depositId, {
        status: "approved",
        approvedBy: ctx.user.id,
        adminNotes: input.adminNotes
      });
      const user = await getUserById(deposit.userId);
      if (user) {
        const newBalance = (parseFloat(user.accountBalance) + parseFloat(deposit.amount)).toString();
        const newDeposited = (parseFloat(user.totalDeposited) + parseFloat(deposit.amount)).toString();
        const db = await (await Promise.resolve().then(() => (init_db(), db_exports))).getDb();
        if (db) {
          const { users: users2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
          const { eq: eq2 } = await import("drizzle-orm");
          await db.update(users2).set({ accountBalance: newBalance, totalDeposited: newDeposited }).where(eq2(users2.id, deposit.userId));
        }
      }
      if (user?.referredBy) {
        const referralPercentage = 10;
        const commission = parseFloat(deposit.amount) * referralPercentage / 100;
        await createReferralEarning({
          referrerId: user.referredBy,
          referredUserId: deposit.userId,
          commissionPercentage: referralPercentage.toString(),
          commissionAmount: commission.toString(),
          depositId: input.depositId,
          status: "pending"
        });
      }
      await createAuditLog({
        userId: ctx.user.id,
        action: "DEPOSIT_APPROVED",
        entityType: "deposit",
        entityId: input.depositId,
        details: { userId: deposit.userId, amount: deposit.amount }
      });
      return { success: true };
    }),
    reject: adminProcedure2.input(
      z2.object({
        depositId: z2.number(),
        adminNotes: z2.string().optional()
      })
    ).mutation(async ({ ctx, input }) => {
      const deposit = await getDepositRequest(input.depositId);
      if (!deposit) throw new TRPCError3({ code: "NOT_FOUND" });
      await updateDepositRequest(input.depositId, {
        status: "rejected",
        approvedBy: ctx.user.id,
        adminNotes: input.adminNotes
      });
      await createAuditLog({
        userId: ctx.user.id,
        action: "DEPOSIT_REJECTED",
        entityType: "deposit",
        entityId: input.depositId
      });
      return { success: true };
    })
  }),
  // ============ Withdrawal Routes ============
  withdrawals: router({
    create: protectedProcedure.input(
      z2.object({
        amount: z2.string(),
        easyPaisaNumber: z2.string()
      })
    ).mutation(async ({ ctx, input }) => {
      const user = await getUserById(ctx.user.id);
      if (!user) throw new TRPCError3({ code: "NOT_FOUND" });
      const amount = parseFloat(input.amount);
      const balance = parseFloat(user.accountBalance);
      if (amount > balance) {
        throw new TRPCError3({ code: "BAD_REQUEST", message: "Insufficient balance" });
      }
      const withdrawalId = await createWithdrawalRequest({
        userId: ctx.user.id,
        amount: input.amount,
        withdrawalMethod: "easypaisa",
        easyPaisaNumber: input.easyPaisaNumber,
        status: "pending"
      });
      await createAuditLog({
        userId: ctx.user.id,
        action: "WITHDRAWAL_REQUESTED",
        entityType: "withdrawal",
        details: { amount: input.amount }
      });
      return { success: true, withdrawalId };
    }),
    getMyRequests: protectedProcedure.query(async ({ ctx }) => {
      return await getUserWithdrawalRequests(ctx.user.id);
    }),
    getPending: adminProcedure2.input(z2.object({ limit: z2.number().default(50) })).query(async ({ input }) => {
      return await getPendingWithdrawalRequests(input.limit);
    }),
    approve: adminProcedure2.input(
      z2.object({
        withdrawalId: z2.number(),
        adminNotes: z2.string().optional()
      })
    ).mutation(async ({ ctx, input }) => {
      const withdrawal = await getWithdrawalRequest(input.withdrawalId);
      if (!withdrawal) throw new TRPCError3({ code: "NOT_FOUND" });
      await updateWithdrawalRequest(input.withdrawalId, {
        status: "approved",
        approvedBy: ctx.user.id,
        adminNotes: input.adminNotes
      });
      const user = await getUserById(withdrawal.userId);
      if (user) {
        const newBalance = (parseFloat(user.accountBalance) - parseFloat(withdrawal.amount)).toString();
        const newWithdrawn = (parseFloat(user.totalWithdrawn) + parseFloat(withdrawal.amount)).toString();
        const db = await (await Promise.resolve().then(() => (init_db(), db_exports))).getDb();
        if (db) {
          const { users: users2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
          const { eq: eq2 } = await import("drizzle-orm");
          await db.update(users2).set({ accountBalance: newBalance, totalWithdrawn: newWithdrawn }).where(eq2(users2.id, withdrawal.userId));
        }
      }
      await createAuditLog({
        userId: ctx.user.id,
        action: "WITHDRAWAL_APPROVED",
        entityType: "withdrawal",
        entityId: input.withdrawalId
      });
      return { success: true };
    }),
    reject: adminProcedure2.input(
      z2.object({
        withdrawalId: z2.number(),
        adminNotes: z2.string().optional()
      })
    ).mutation(async ({ ctx, input }) => {
      const withdrawal = await getWithdrawalRequest(input.withdrawalId);
      if (!withdrawal) throw new TRPCError3({ code: "NOT_FOUND" });
      await updateWithdrawalRequest(input.withdrawalId, {
        status: "rejected",
        approvedBy: ctx.user.id,
        adminNotes: input.adminNotes
      });
      await createAuditLog({
        userId: ctx.user.id,
        action: "WITHDRAWAL_REJECTED",
        entityType: "withdrawal",
        entityId: input.withdrawalId
      });
      return { success: true };
    })
  }),
  // ============ Referral Routes ============
  referrals: router({
    getMyCode: protectedProcedure.query(async ({ ctx }) => {
      const user = await getUserById(ctx.user.id);
      if (!user?.referralCode) {
        const code = `REF${ctx.user.id}${nanoid(6).toUpperCase()}`;
        const db = await (await Promise.resolve().then(() => (init_db(), db_exports))).getDb();
        if (db) {
          const { users: users2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
          const { eq: eq2 } = await import("drizzle-orm");
          await db.update(users2).set({ referralCode: code }).where(eq2(users2.id, ctx.user.id));
        }
        return { referralCode: code };
      }
      return { referralCode: user.referralCode };
    }),
    getMyReferrals: protectedProcedure.query(async ({ ctx }) => {
      return await getUserReferrals(ctx.user.id);
    }),
    getReferralStats: protectedProcedure.query(async ({ ctx }) => {
      const user = await getUserById(ctx.user.id);
      const referrals = await getUserReferrals(ctx.user.id);
      return {
        totalReferralEarnings: user?.totalReferralEarnings || "0",
        totalReferrals: referrals.length
      };
    }),
    joinWithReferral: publicProcedure.input(z2.object({ referralCode: z2.string() })).mutation(async ({ input }) => {
      const referrer = await getUserByReferralCode(input.referralCode);
      if (!referrer) throw new TRPCError3({ code: "NOT_FOUND", message: "Invalid referral code" });
      return { referrerId: referrer.id };
    })
  }),
  // ============ Admin Routes ============
  admin: router({
    getDashboard: adminProcedure2.query(async () => {
      const db = await (await Promise.resolve().then(() => (init_db(), db_exports))).getDb();
      if (!db) return null;
      const { users: users2, depositRequests: depositRequests2, withdrawalRequests: withdrawalRequests2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
      const { count, eq: eq2 } = await import("drizzle-orm");
      const totalUsers = await db.select({ value: count() }).from(users2);
      const pendingDeposits = await db.select({ value: count() }).from(depositRequests2).where(eq2(depositRequests2.status, "pending"));
      const pendingWithdrawals = await db.select({ value: count() }).from(withdrawalRequests2).where(eq2(withdrawalRequests2.status, "pending"));
      return {
        totalUsers: totalUsers[0]?.value || 0,
        pendingDeposits: pendingDeposits[0]?.value || 0,
        pendingWithdrawals: pendingWithdrawals[0]?.value || 0
      };
    }),
    getAuditLog: adminProcedure2.input(
      z2.object({
        limit: z2.number().default(100),
        offset: z2.number().default(0)
      })
    ).query(async ({ input }) => {
      return await getAuditLogs(input.limit, input.offset);
    }),
    getSettings: adminProcedure2.query(async () => {
      const referralCommission = await getPlatformSetting("referral_commission");
      const dailyEarningRate = await getPlatformSetting("daily_earning_rate");
      return {
        referralCommission: referralCommission?.value || "10",
        dailyEarningRate: dailyEarningRate?.value || "1"
      };
    }),
    updateSettings: adminProcedure2.input(
      z2.object({
        referralCommission: z2.string().optional(),
        dailyEarningRate: z2.string().optional()
      })
    ).mutation(async ({ input }) => {
      if (input.referralCommission) {
        await setPlatformSetting("referral_commission", input.referralCommission, "number");
      }
      if (input.dailyEarningRate) {
        await setPlatformSetting("daily_earning_rate", input.dailyEarningRate, "number");
      }
      return { success: true };
    })
  })
});

// server/_core/context.ts
async function createContext(opts) {
  let user = null;
  try {
    user = await sdk.authenticateRequest(opts.req);
  } catch (error) {
    user = null;
  }
  return {
    req: opts.req,
    res: opts.res,
    user
  };
}

// server/_core/vite.ts
import express from "express";
import fs from "fs";
import { nanoid as nanoid2 } from "nanoid";
import path2 from "path";
import { createServer as createViteServer } from "vite";

// vite.config.ts
import { jsxLocPlugin } from "@builder.io/vite-plugin-jsx-loc";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { defineConfig } from "vite";
import { vitePluginManusRuntime } from "vite-plugin-manus-runtime";
var plugins = [react(), tailwindcss(), jsxLocPlugin(), vitePluginManusRuntime()];
var vite_config_default = defineConfig({
  plugins,
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets")
    }
  },
  envDir: path.resolve(import.meta.dirname),
  root: path.resolve(import.meta.dirname, "client"),
  publicDir: path.resolve(import.meta.dirname, "client", "public"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    host: true,
    allowedHosts: [
      ".manuspre.computer",
      ".manus.computer",
      ".manus-asia.computer",
      ".manuscomputer.ai",
      ".manusvm.computer",
      "localhost",
      "127.0.0.1"
    ],
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/_core/vite.ts
async function setupVite(app, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    server: serverOptions,
    appType: "custom"
  });
  app.use(vite.middlewares);
  app.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path2.resolve(
        import.meta.dirname,
        "../..",
        "client",
        "index.html"
      );
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid2()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app) {
  const distPath = process.env.NODE_ENV === "development" ? path2.resolve(import.meta.dirname, "../..", "dist", "public") : path2.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    console.error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app.use(express.static(distPath));
  app.use("*", (_req, res) => {
    res.sendFile(path2.resolve(distPath, "index.html"));
  });
}

// server/_core/index.ts
function isPortAvailable(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}
async function findAvailablePort(startPort = 3e3) {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}
async function startServer() {
  const app = express2();
  const server = createServer(app);
  app.use(express2.json({ limit: "50mb" }));
  app.use(express2.urlencoded({ limit: "50mb", extended: true }));
  registerOAuthRoutes(app);
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext
    })
  );
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);
  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }
  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}
startServer().catch(console.error);
