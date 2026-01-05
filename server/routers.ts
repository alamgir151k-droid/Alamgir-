import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import {
  getUserById,
  getUserByReferralCode,
  getAllUsers,
  updateUserBalance,
  updateUserEarnings,
  getActivePlans,
  getPlanById,
  createEarningPlan,
  updateEarningPlan,
  getUserActivePlan,
  getUserPlans,
  createUserPlan,
  updateUserPlan,
  createDailyEarning,
  getUserDailyEarnings,
  getPendingDailyEarnings,
  createDepositRequest,
  getDepositRequest,
  getUserDepositRequests,
  getPendingDepositRequests,
  updateDepositRequest,
  createWithdrawalRequest,
  getWithdrawalRequest,
  getUserWithdrawalRequests,
  getPendingWithdrawalRequests,
  updateWithdrawalRequest,
  createReferralEarning,
  getUserReferrals,
  getPendingReferralEarnings,
  createAuditLog,
  getAuditLogs,
  getPlatformSetting,
  setPlatformSetting,
  upsertUser,
} from "./db";
import { nanoid } from "nanoid";

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user?.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // ============ User Routes ============
  user: router({
    getProfile: protectedProcedure.query(async ({ ctx }) => {
      const user = await getUserById(ctx.user!.id);
      return user;
    }),

    updateProfile: protectedProcedure
      .input(
        z.object({
          name: z.string().optional(),
          phone: z.string().optional(),
          easyPaisaNumber: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const db = await (await import("./db")).getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

        const { users } = await import("../drizzle/schema");
        const { eq } = await import("drizzle-orm");

        await db
          .update(users)
          .set({
            name: input.name,
            phone: input.phone,
            easyPaisaNumber: input.easyPaisaNumber,
          })
          .where(eq(users.id, ctx.user!.id));

        return { success: true };
      }),

    getAllUsers: adminProcedure
      .input(
        z.object({
          limit: z.number().default(50),
          offset: z.number().default(0),
        })
      )
      .query(async ({ input }) => {
        return await getAllUsers(input.limit, input.offset);
      }),

    banUser: adminProcedure
      .input(z.object({ userId: z.number(), isBanned: z.boolean() }))
      .mutation(async ({ input }) => {
        const db = await (await import("./db")).getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

        const { users } = await import("../drizzle/schema");
        const { eq } = await import("drizzle-orm");

        await db.update(users).set({ isBanned: input.isBanned }).where(eq(users.id, input.userId));

        await createAuditLog({
          userId: input.userId,
          action: "USER_BANNED",
          entityType: "user",
          entityId: input.userId,
          details: { isBanned: input.isBanned },
        });

        return { success: true };
      }),

    deleteUser: adminProcedure
      .input(z.object({ userId: z.number() }))
      .mutation(async ({ input }) => {
        const db = await (await import("./db")).getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

        const { users } = await import("../drizzle/schema");
        const { eq } = await import("drizzle-orm");

        await db.delete(users).where(eq(users.id, input.userId));

        await createAuditLog({
          userId: input.userId,
          action: "USER_DELETED",
          entityType: "user",
          entityId: input.userId,
        });

        return { success: true };
      }),
  }),

  // ============ Plans Routes ============
  plans: router({
    getActive: publicProcedure.query(async () => {
      return await getActivePlans();
    }),

    getAll: adminProcedure.query(async () => {
      const db = await (await import("./db")).getDb();
      if (!db) return [];
      const { earningPlans } = await import("../drizzle/schema");
      return await db.select().from(earningPlans);
    }),

    create: adminProcedure
      .input(
        z.object({
          name: z.string(),
          description: z.string().optional(),
          dailyEarning: z.string(),
          minInvestment: z.string(),
          maxInvestment: z.string(),
          durationDays: z.number().default(0),
          displayOrder: z.number().default(0),
        })
      )
      .mutation(async ({ input }) => {
        await createEarningPlan(input);
        return { success: true };
      }),

    update: adminProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().optional(),
          dailyEarning: z.string().optional(),
          minInvestment: z.string().optional(),
          maxInvestment: z.string().optional(),
          isActive: z.boolean().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...updates } = input;
        await updateEarningPlan(id, updates);
        return { success: true };
      }),

    selectPlan: protectedProcedure
      .input(
        z.object({
          planId: z.number(),
          investmentAmount: z.string(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const plan = await getPlanById(input.planId);
        if (!plan) throw new TRPCError({ code: "NOT_FOUND", message: "Plan not found" });

        const amount = parseFloat(input.investmentAmount);
        if (amount < parseFloat(plan.minInvestment) || amount > parseFloat(plan.maxInvestment)) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Investment amount out of range" });
        }

        // Check if user already has an active plan
        const existingPlan = await getUserActivePlan(ctx.user!.id);
        if (existingPlan) {
          // Update existing plan
          await updateUserPlan(existingPlan.id, {
            planId: input.planId,
            investmentAmount: input.investmentAmount,
            startDate: new Date(),
          });
        } else {
          // Create new plan
          await createUserPlan({
            userId: ctx.user!.id,
            planId: input.planId,
            investmentAmount: input.investmentAmount,
            status: "active",
          });
        }

        await createAuditLog({
          userId: ctx.user!.id,
          action: "PLAN_SELECTED",
          entityType: "user_plan",
          details: { planId: input.planId, amount: input.investmentAmount },
        });

        return { success: true };
      }),

    getUserPlan: protectedProcedure.query(async ({ ctx }) => {
      return await getUserActivePlan(ctx.user!.id);
    }),

    getUserPlans: protectedProcedure.query(async ({ ctx }) => {
      return await getUserPlans(ctx.user!.id);
    }),
  }),

  // ============ Earnings Routes ============
  earnings: router({
    getDailyEarnings: protectedProcedure
      .input(z.object({ limit: z.number().default(30) }))
      .query(async ({ ctx, input }) => {
        return await getUserDailyEarnings(ctx.user!.id, input.limit);
      }),

    getTotalEarnings: protectedProcedure.query(async ({ ctx }) => {
      const user = await getUserById(ctx.user!.id);
      return { totalEarnings: user?.totalEarnings || "0" };
    }),
  }),

  // ============ Deposit Routes ============
  deposits: router({
    create: protectedProcedure
      .input(
        z.object({
          amount: z.string(),
          easyPaisaNumber: z.string(),
          transactionId: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const depositId = await createDepositRequest({
          userId: ctx.user!.id,
          amount: input.amount,
          paymentMethod: "easypaisa",
          easyPaisaNumber: input.easyPaisaNumber,
          transactionId: input.transactionId,
          status: "pending",
        });

        await createAuditLog({
          userId: ctx.user!.id,
          action: "DEPOSIT_REQUESTED",
          entityType: "deposit",
          details: { amount: input.amount },
        });

        return { success: true, depositId };
      }),

    getMyRequests: protectedProcedure.query(async ({ ctx }) => {
      return await getUserDepositRequests(ctx.user!.id);
    }),

    getPending: adminProcedure
      .input(z.object({ limit: z.number().default(50) }))
      .query(async ({ input }) => {
        return await getPendingDepositRequests(input.limit);
      }),

    approve: adminProcedure
      .input(
        z.object({
          depositId: z.number(),
          adminNotes: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const deposit = await getDepositRequest(input.depositId);
        if (!deposit) throw new TRPCError({ code: "NOT_FOUND" });

        // Update deposit status
        await updateDepositRequest(input.depositId, {
          status: "approved",
          approvedBy: ctx.user!.id,
          adminNotes: input.adminNotes,
        });

        // Update user balance
        const user = await getUserById(deposit.userId);
        if (user) {
          const newBalance = (parseFloat(user.accountBalance) + parseFloat(deposit.amount)).toString();
          const newDeposited = (parseFloat(user.totalDeposited) + parseFloat(deposit.amount)).toString();
          const db = await (await import("./db")).getDb();
          if (db) {
            const { users } = await import("../drizzle/schema");
            const { eq } = await import("drizzle-orm");
            await db
              .update(users)
              .set({ accountBalance: newBalance, totalDeposited: newDeposited })
              .where(eq(users.id, deposit.userId));
          }
        }

        // Check for referral commission
        if (user?.referredBy) {
          const referralPercentage = 10; // 10% commission
          const commission = (parseFloat(deposit.amount) * referralPercentage) / 100;
          await createReferralEarning({
            referrerId: user.referredBy,
            referredUserId: deposit.userId,
            commissionPercentage: referralPercentage.toString(),
            commissionAmount: commission.toString(),
            depositId: input.depositId,
            status: "pending",
          });
        }

        await createAuditLog({
          userId: ctx.user!.id,
          action: "DEPOSIT_APPROVED",
          entityType: "deposit",
          entityId: input.depositId,
          details: { userId: deposit.userId, amount: deposit.amount },
        });

        return { success: true };
      }),

    reject: adminProcedure
      .input(
        z.object({
          depositId: z.number(),
          adminNotes: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const deposit = await getDepositRequest(input.depositId);
        if (!deposit) throw new TRPCError({ code: "NOT_FOUND" });

        await updateDepositRequest(input.depositId, {
          status: "rejected",
          approvedBy: ctx.user!.id,
          adminNotes: input.adminNotes,
        });

        await createAuditLog({
          userId: ctx.user!.id,
          action: "DEPOSIT_REJECTED",
          entityType: "deposit",
          entityId: input.depositId,
        });

        return { success: true };
      }),
  }),

  // ============ Withdrawal Routes ============
  withdrawals: router({
    create: protectedProcedure
      .input(
        z.object({
          amount: z.string(),
          easyPaisaNumber: z.string(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const user = await getUserById(ctx.user!.id);
        if (!user) throw new TRPCError({ code: "NOT_FOUND" });

        const amount = parseFloat(input.amount);
        const balance = parseFloat(user.accountBalance);

        if (amount > balance) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Insufficient balance" });
        }

        const withdrawalId = await createWithdrawalRequest({
          userId: ctx.user!.id,
          amount: input.amount,
          withdrawalMethod: "easypaisa",
          easyPaisaNumber: input.easyPaisaNumber,
          status: "pending",
        });

        await createAuditLog({
          userId: ctx.user!.id,
          action: "WITHDRAWAL_REQUESTED",
          entityType: "withdrawal",
          details: { amount: input.amount },
        });

        return { success: true, withdrawalId };
      }),

    getMyRequests: protectedProcedure.query(async ({ ctx }) => {
      return await getUserWithdrawalRequests(ctx.user!.id);
    }),

    getPending: adminProcedure
      .input(z.object({ limit: z.number().default(50) }))
      .query(async ({ input }) => {
        return await getPendingWithdrawalRequests(input.limit);
      }),

    approve: adminProcedure
      .input(
        z.object({
          withdrawalId: z.number(),
          adminNotes: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const withdrawal = await getWithdrawalRequest(input.withdrawalId);
        if (!withdrawal) throw new TRPCError({ code: "NOT_FOUND" });

        // Update withdrawal status
        await updateWithdrawalRequest(input.withdrawalId, {
          status: "approved",
          approvedBy: ctx.user!.id,
          adminNotes: input.adminNotes,
        });

        // Deduct from user balance
        const user = await getUserById(withdrawal.userId);
        if (user) {
          const newBalance = (parseFloat(user.accountBalance) - parseFloat(withdrawal.amount)).toString();
          const newWithdrawn = (parseFloat(user.totalWithdrawn) + parseFloat(withdrawal.amount)).toString();
          const db = await (await import("./db")).getDb();
          if (db) {
            const { users } = await import("../drizzle/schema");
            const { eq } = await import("drizzle-orm");
            await db
              .update(users)
              .set({ accountBalance: newBalance, totalWithdrawn: newWithdrawn })
              .where(eq(users.id, withdrawal.userId));
          }
        }

        await createAuditLog({
          userId: ctx.user!.id,
          action: "WITHDRAWAL_APPROVED",
          entityType: "withdrawal",
          entityId: input.withdrawalId,
        });

        return { success: true };
      }),

    reject: adminProcedure
      .input(
        z.object({
          withdrawalId: z.number(),
          adminNotes: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const withdrawal = await getWithdrawalRequest(input.withdrawalId);
        if (!withdrawal) throw new TRPCError({ code: "NOT_FOUND" });

        await updateWithdrawalRequest(input.withdrawalId, {
          status: "rejected",
          approvedBy: ctx.user!.id,
          adminNotes: input.adminNotes,
        });

        await createAuditLog({
          userId: ctx.user!.id,
          action: "WITHDRAWAL_REJECTED",
          entityType: "withdrawal",
          entityId: input.withdrawalId,
        });

        return { success: true };
      }),
  }),

  // ============ Referral Routes ============
  referrals: router({
    getMyCode: protectedProcedure.query(async ({ ctx }) => {
      const user = await getUserById(ctx.user!.id);
      if (!user?.referralCode) {
        // Generate referral code if not exists
        const code = `REF${ctx.user!.id}${nanoid(6).toUpperCase()}`;
        const db = await (await import("./db")).getDb();
        if (db) {
          const { users } = await import("../drizzle/schema");
          const { eq } = await import("drizzle-orm");
          await db.update(users).set({ referralCode: code }).where(eq(users.id, ctx.user!.id));
        }
        return { referralCode: code };
      }
      return { referralCode: user.referralCode };
    }),

    getMyReferrals: protectedProcedure.query(async ({ ctx }) => {
      return await getUserReferrals(ctx.user!.id);
    }),

    getReferralStats: protectedProcedure.query(async ({ ctx }) => {
      const user = await getUserById(ctx.user!.id);
      const referrals = await getUserReferrals(ctx.user!.id);
      return {
        totalReferralEarnings: user?.totalReferralEarnings || "0",
        totalReferrals: referrals.length,
      };
    }),

    joinWithReferral: publicProcedure
      .input(z.object({ referralCode: z.string() }))
      .mutation(async ({ input }) => {
        const referrer = await getUserByReferralCode(input.referralCode);
        if (!referrer) throw new TRPCError({ code: "NOT_FOUND", message: "Invalid referral code" });
        return { referrerId: referrer.id };
      }),
  }),

  // ============ Admin Routes ============
  admin: router({
    getDashboard: adminProcedure.query(async () => {
      const db = await (await import("./db")).getDb();
      if (!db) return null;

      const { users, depositRequests, withdrawalRequests } = await import("../drizzle/schema");
      const { count, eq } = await import("drizzle-orm");

      const totalUsers = await db.select({ value: count() }).from(users);
      const pendingDeposits = await db
        .select({ value: count() })
        .from(depositRequests)
        .where(eq(depositRequests.status, "pending"));
      const pendingWithdrawals = await db
        .select({ value: count() })
        .from(withdrawalRequests)
        .where(eq(withdrawalRequests.status, "pending"));

      return {
        totalUsers: totalUsers[0]?.value || 0,
        pendingDeposits: pendingDeposits[0]?.value || 0,
        pendingWithdrawals: pendingWithdrawals[0]?.value || 0,
      };
    }),

    getAuditLog: adminProcedure
      .input(
        z.object({
          limit: z.number().default(100),
          offset: z.number().default(0),
        })
      )
      .query(async ({ input }) => {
        return await getAuditLogs(input.limit, input.offset);
      }),

    getSettings: adminProcedure.query(async () => {
      const referralCommission = await getPlatformSetting("referral_commission");
      const dailyEarningRate = await getPlatformSetting("daily_earning_rate");
      return {
        referralCommission: referralCommission?.value || "10",
        dailyEarningRate: dailyEarningRate?.value || "1",
      };
    }),

    updateSettings: adminProcedure
      .input(
        z.object({
          referralCommission: z.string().optional(),
          dailyEarningRate: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        if (input.referralCommission) {
          await setPlatformSetting("referral_commission", input.referralCommission, "number");
        }
        if (input.dailyEarningRate) {
          await setPlatformSetting("daily_earning_rate", input.dailyEarningRate, "number");
        }
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
