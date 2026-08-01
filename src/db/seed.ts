import { db } from "@/db";
import { users, invitationCodes, orders, positions, transactions, referrals, kycSubmissions, supportMessages } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function seedDatabase() {
  try {
    // Check if admin already exists
    const existingAdmin = await db.select().from(users).where(eq(users.email, "admin@nexosforex.com")).limit(1);
    
    if (existingAdmin.length === 0) {
      // 1. Seed Invitation Codes
      await db.insert(invitationCodes).values([
        {
          id: "inv_code_1",
          code: "NEXOS2026",
          description: "Official NexosForex 2026 VIP Welcome Bonus Code ($50 Welcome Bonus)",
          bonusUsdt: "50.00",
          maxUses: 1000,
          usedCount: 14,
          isActive: true,
          createdBy: "admin",
        },
        {
          id: "inv_code_2",
          code: "VIPFOREX",
          description: "VIP Elite Trader Access Code ($100 Starting Credit)",
          bonusUsdt: "100.00",
          maxUses: 500,
          usedCount: 28,
          isActive: true,
          createdBy: "admin",
        },
        {
          id: "inv_code_3",
          code: "PROTRADER",
          description: "Pro Trading Pass with reduced maker/taker fees",
          bonusUsdt: "75.00",
          maxUses: 200,
          usedCount: 8,
          isActive: true,
          createdBy: "admin",
        }
      ]).onConflictDoNothing();

      // 2. Seed Admin User
      await db.insert(users).values({
        id: "usr_admin_001",
        username: "nexos_admin",
        email: "admin@nexosforex.com",
        passwordHash: "admin123", // Simple hash/pass for sandbox demo
        fullName: "Nexos Master Admin",
        avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
        role: "admin",
        invitationCodeUsed: "FOUNDER",
        myReferralCode: "ADMIN777",
        usdtBalance: "500000.0000",
        lockedMargin: "12500.0000",
        kycStatus: "verified",
        twoFactorEnabled: true,
        status: "active",
      }).onConflictDoNothing();

      // 3. Seed Demo Trader User
      await db.insert(users).values({
        id: "usr_demo_001",
        username: "alex_trader",
        email: "trader@nexosforex.com",
        passwordHash: "trader123",
        fullName: "Alex Rivera",
        avatarUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
        role: "user",
        invitationCodeUsed: "NEXOS2026",
        myReferralCode: "NEXOS_ALEX88",
        usdtBalance: "24850.5000",
        lockedMargin: "3400.0000",
        kycStatus: "verified",
        twoFactorEnabled: false,
        status: "active",
      }).onConflictDoNothing();

      // 4. Seed KYC Submission
      await db.insert(kycSubmissions).values([
        {
          id: "kyc_sub_001",
          userId: "usr_demo_001",
          userEmail: "trader@nexosforex.com",
          fullName: "Alex Rivera",
          dateOfBirth: "1994-06-15",
          country: "United States",
          idType: "passport",
          idNumber: "P984210459",
          documentFrontUrl: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=600&auto=format&fit=crop&q=80",
          documentBackUrl: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&auto=format&fit=crop&q=80",
          selfieUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&auto=format&fit=crop&q=80",
          residentialAddress: "742 Evergreen Terrace, Suite 4B, New York, NY",
          status: "verified",
          adminNotes: "Passport biometric chip verified. Address matches bank statement.",
          reviewedBy: "usr_admin_001",
          reviewedAt: new Date(),
        },
        {
          id: "kyc_sub_002",
          userId: "usr_pending_002",
          userEmail: "crypto_sam@gmail.com",
          fullName: "Samir Khan",
          dateOfBirth: "1998-11-20",
          country: "United Kingdom",
          idType: "national_id",
          idNumber: "UK-ID-9938210",
          documentFrontUrl: "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=600&auto=format&fit=crop&q=80",
          documentBackUrl: "",
          selfieUrl: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=400&auto=format&fit=crop&q=80",
          residentialAddress: "12 Baker Street, London, NW1 6XE",
          status: "pending",
          adminNotes: "Awaiting admin review of front ID card.",
          submittedAt: new Date(Date.now() - 1000 * 60 * 60 * 3),
        }
      ]).onConflictDoNothing();

      // 5. Seed Sample Positions
      await db.insert(positions).values([
        {
          id: "pos_001",
          userId: "usr_demo_001",
          orderId: "ord_001",
          symbol: "BTC/USDT",
          side: "LONG",
          entryPrice: "68450.000000",
          currentPrice: "69850.000000",
          amount: "0.250000",
          leverage: 20,
          margin: "855.6250",
          liquidationPrice: "65027.500000",
          unrealizedPnl: "350.0000",
          pnlPercentage: "40.90",
          takeProfit: "73000.000000",
          stopLoss: "66000.000000",
          status: "OPEN",
        },
        {
          id: "pos_002",
          userId: "usr_demo_001",
          orderId: "ord_002",
          symbol: "ETH/USDT",
          side: "LONG",
          entryPrice: "3480.000000",
          currentPrice: "3595.200000",
          amount: "3.500000",
          leverage: 15,
          margin: "812.0000",
          liquidationPrice: "3248.000000",
          unrealizedPnl: "403.2000",
          pnlPercentage: "49.65",
          takeProfit: "3850.000000",
          stopLoss: "3300.000000",
          status: "OPEN",
        },
        {
          id: "pos_003",
          userId: "usr_demo_001",
          orderId: "ord_003",
          symbol: "XAU/USD", // Gold Forex
          side: "LONG",
          entryPrice: "2645.500000",
          currentPrice: "2678.800000",
          amount: "5.000000",
          leverage: 50,
          margin: "264.5500",
          liquidationPrice: "2592.590000",
          unrealizedPnl: "166.5000",
          pnlPercentage: "62.94",
          takeProfit: "2750.000000",
          stopLoss: "2600.000000",
          status: "OPEN",
        }
      ]).onConflictDoNothing();

      // 6. Seed Sample Orders History
      await db.insert(orders).values([
        {
          id: "ord_001",
          userId: "usr_demo_001",
          symbol: "BTC/USDT",
          marketType: "crypto",
          side: "BUY",
          orderType: "MARKET",
          status: "FILLED",
          price: "68450.000000",
          amount: "0.250000",
          totalUsdt: "17112.5000",
          leverage: 20,
          margin: "855.6250",
          feeUsdt: "8.5562",
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
        },
        {
          id: "ord_002",
          userId: "usr_demo_001",
          symbol: "ETH/USDT",
          marketType: "crypto",
          side: "BUY",
          orderType: "MARKET",
          status: "FILLED",
          price: "3480.000000",
          amount: "3.500000",
          totalUsdt: "12180.0000",
          leverage: 15,
          margin: "812.0000",
          feeUsdt: "6.0900",
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 18),
        },
        {
          id: "ord_003",
          userId: "usr_demo_001",
          symbol: "XAU/USD",
          marketType: "commodity",
          side: "BUY",
          orderType: "MARKET",
          status: "FILLED",
          price: "2645.500000",
          amount: "5.000000",
          totalUsdt: "13227.5000",
          leverage: 50,
          margin: "264.5500",
          feeUsdt: "6.6137",
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 8),
        },
        {
          id: "ord_004",
          userId: "usr_demo_001",
          symbol: "SOL/USDT",
          marketType: "crypto",
          side: "BUY",
          orderType: "MARKET",
          status: "CLOSED",
          price: "182.400000",
          amount: "40.000000",
          totalUsdt: "7296.0000",
          leverage: 10,
          margin: "729.6000",
          exitPrice: "198.800000",
          realizedPnl: "656.0000",
          feeUsdt: "7.2960",
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48),
          closedAt: new Date(Date.now() - 1000 * 60 * 60 * 20),
        },
        {
          id: "ord_005",
          userId: "usr_demo_001",
          symbol: "EUR/USD",
          marketType: "forex",
          side: "BUY",
          orderType: "LIMIT",
          status: "OPEN",
          price: "1.082000",
          amount: "50000.000000",
          totalUsdt: "54100.0000",
          leverage: 50,
          margin: "1082.0000",
          feeUsdt: "0.0000",
          createdAt: new Date(Date.now() - 1000 * 60 * 30),
        }
      ]).onConflictDoNothing();

      // 7. Seed Transactions
      await db.insert(transactions).values([
        {
          id: "tx_001",
          userId: "usr_demo_001",
          type: "DEPOSIT",
          asset: "USDT",
          amount: "20000.0000",
          fee: "0.0000",
          status: "COMPLETED",
          network: "TRC20",
          address: "TX7NqQ9xL44Rk...9vK2P8",
          txHash: "a4f8919b22c0d89e7123984...b912a7",
          description: "OTC Deposit confirmed via Live VIP Support Desk",
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72),
        },
        {
          id: "tx_002",
          userId: "usr_demo_001",
          type: "REFERRAL_BONUS",
          asset: "USDT",
          amount: "50.0000",
          fee: "0.0000",
          status: "COMPLETED",
          network: "INTERNAL",
          description: "Welcome Referral Bonus with code NEXOS2026",
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72),
        },
        {
          id: "tx_003",
          userId: "usr_demo_001",
          type: "TRADE_PROFIT",
          asset: "USDT",
          amount: "656.0000",
          fee: "7.2960",
          status: "COMPLETED",
          network: "INTERNAL",
          description: "Realized P&L from SOL/USDT Long Position",
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 20),
        }
      ]).onConflictDoNothing();

      // 8. Seed Referrals
      await db.insert(referrals).values([
        {
          id: "ref_001",
          referrerId: "usr_demo_001",
          referredUserId: "usr_ref_101",
          referredUsername: "crypto_master99",
          bonusEarned: "75.00",
          tradingVolume: "142500.00",
          status: "active",
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 40),
        },
        {
          id: "ref_002",
          referrerId: "usr_demo_001",
          referredUserId: "usr_ref_102",
          referredUsername: "forex_pro_sarah",
          bonusEarned: "50.00",
          tradingVolume: "89000.00",
          status: "active",
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 15),
        }
      ]).onConflictDoNothing();

      // 9. Seed Support Messages
      await db.insert(supportMessages).values([
        {
          id: "msg_001",
          userId: "usr_demo_001",
          sender: "support",
          senderName: "Nexos VIP Concierge",
          message: "Welcome to NexosForex VIP Support Desk! How can we assist with your deposit or trading operations today?",
          category: "deposit",
          isRead: true,
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5),
        }
      ]).onConflictDoNothing();
    }
  } catch (error) {
    console.error("Database seed error (non-fatal):", error);
  }
}
