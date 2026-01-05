import { eq, and, desc, sql, gte, lte } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  earningPlans,
  userPlans,
  dailyEarnings,
  depositRequests,
  withdrawalRequests,
  referralEarnings,
  auditLog,
  platformSettings,
  type User,
  type EarningPlan,
  type UserPlan,
  type DailyEarning,
  type DepositRequest,
  type WithdrawalRequest,
  type ReferralEarning,
  type AuditLog,
  type PlatformSetting,
  type InsertAuditLog,
  type InsertDailyEarning,
  type InsertReferralEarning,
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

// ============ User Queries ============
export async function getUserById(id: number): Promise<User | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserByReferralCode(code: string): Promise<User | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.referralCode, code)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllUsers(limit = 100, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(users).limit(limit).offset(offset);
}

export async function updateUserBalance(userId: number, newBalance: string) {
  const db = await getDb();
  if (!db) return;
  await db.update(users).set({ accountBalance: newBalance }).where(eq(users.id, userId));
}

export async function updateUserEarnings(userId: number, amount: string) {
  const db = await getDb();
  if (!db) return;
  const user = await getUserById(userId);
  if (!user) return;
  const newTotal = (parseFloat(user.totalEarnings) + parseFloat(amount)).toString();
  await db.update(users).set({ totalEarnings: newTotal }).where(eq(users.id, userId));
}

// ============ Earning Plans Queries ============
export async function getActivePlans(): Promise<EarningPlan[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(earningPlans).where(eq(earningPlans.isActive, true));
}

export async function getPlanById(id: number): Promise<EarningPlan | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(earningPlans).where(eq(earningPlans.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createEarningPlan(plan: any) {
  const db = await getDb();
  if (!db) return;
  const result = await db.insert(earningPlans).values(plan);
  return result;
}

export async function updateEarningPlan(id: number, updates: any) {
  const db = await getDb();
  if (!db) return;
  await db.update(earningPlans).set(updates).where(eq(earningPlans.id, id));
}

// ============ User Plans Queries ============
export async function getUserActivePlan(userId: number): Promise<UserPlan | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(userPlans)
    .where(and(eq(userPlans.userId, userId), eq(userPlans.status, "active")))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserPlans(userId: number): Promise<UserPlan[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(userPlans).where(eq(userPlans.userId, userId));
}

export async function createUserPlan(plan: any) {
  const db = await getDb();
  if (!db) return;
  const result = await db.insert(userPlans).values(plan);
  return result;
}

export async function updateUserPlan(id: number, updates: any) {
  const db = await getDb();
  if (!db) return;
  await db.update(userPlans).set(updates).where(eq(userPlans.id, id));
}

// ============ Daily Earnings Queries ============
export async function createDailyEarning(earning: InsertDailyEarning) {
  const db = await getDb();
  if (!db) return;
  return await db.insert(dailyEarnings).values(earning);
}

export async function getUserDailyEarnings(userId: number, limit = 30) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(dailyEarnings)
    .where(eq(dailyEarnings.userId, userId))
    .orderBy(desc(dailyEarnings.earningDate))
    .limit(limit);
}

export async function getPendingDailyEarnings(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(dailyEarnings)
    .where(and(eq(dailyEarnings.userId, userId), eq(dailyEarnings.status, "pending")));
}

// ============ Deposit Requests Queries ============
export async function createDepositRequest(request: any) {
  const db = await getDb();
  if (!db) return;
  return await db.insert(depositRequests).values(request);
}

export async function getDepositRequest(id: number): Promise<DepositRequest | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(depositRequests).where(eq(depositRequests.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserDepositRequests(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(depositRequests)
    .where(eq(depositRequests.userId, userId))
    .orderBy(desc(depositRequests.createdAt));
}

export async function getPendingDepositRequests(limit = 50) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(depositRequests)
    .where(eq(depositRequests.status, "pending"))
    .orderBy(desc(depositRequests.createdAt))
    .limit(limit);
}

export async function updateDepositRequest(id: number, updates: any) {
  const db = await getDb();
  if (!db) return;
  await db.update(depositRequests).set(updates).where(eq(depositRequests.id, id));
}

// ============ Withdrawal Requests Queries ============
export async function createWithdrawalRequest(request: any) {
  const db = await getDb();
  if (!db) return;
  return await db.insert(withdrawalRequests).values(request);
}

export async function getWithdrawalRequest(id: number): Promise<WithdrawalRequest | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(withdrawalRequests).where(eq(withdrawalRequests.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserWithdrawalRequests(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(withdrawalRequests)
    .where(eq(withdrawalRequests.userId, userId))
    .orderBy(desc(withdrawalRequests.createdAt));
}

export async function getPendingWithdrawalRequests(limit = 50) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(withdrawalRequests)
    .where(eq(withdrawalRequests.status, "pending"))
    .orderBy(desc(withdrawalRequests.createdAt))
    .limit(limit);
}

export async function updateWithdrawalRequest(id: number, updates: any) {
  const db = await getDb();
  if (!db) return;
  await db.update(withdrawalRequests).set(updates).where(eq(withdrawalRequests.id, id));
}

// ============ Referral Earnings Queries ============
export async function createReferralEarning(earning: InsertReferralEarning) {
  const db = await getDb();
  if (!db) return;
  return await db.insert(referralEarnings).values(earning);
}

export async function getUserReferrals(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(referralEarnings)
    .where(eq(referralEarnings.referrerId, userId))
    .orderBy(desc(referralEarnings.createdAt));
}

export async function getPendingReferralEarnings(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(referralEarnings)
    .where(and(eq(referralEarnings.referrerId, userId), eq(referralEarnings.status, "pending")));
}

// ============ Audit Log Queries ============
export async function createAuditLog(log: InsertAuditLog) {
  const db = await getDb();
  if (!db) return;
  return await db.insert(auditLog).values(log);
}

export async function getAuditLogs(limit = 100, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(auditLog)
    .orderBy(desc(auditLog.createdAt))
    .limit(limit)
    .offset(offset);
}

// ============ Platform Settings Queries ============
export async function getPlatformSetting(key: string): Promise<PlatformSetting | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(platformSettings).where(eq(platformSettings.key, key)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function setPlatformSetting(key: string, value: string, type: "string" | "number" | "boolean" | "json" = "string") {
  const db = await getDb();
  if (!db) return;
  const existing = await getPlatformSetting(key);
  if (existing) {
    await db.update(platformSettings).set({ value }).where(eq(platformSettings.key, key));
  } else {
    await db.insert(platformSettings).values({ key, value, type });
  }
}
