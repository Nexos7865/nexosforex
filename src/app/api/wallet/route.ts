import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users, transactions } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const userId = searchParams.get("userId");

  if (!userId) {
    return NextResponse.json({ error: "Missing userId" }, { status: 400 });
  }

  try {
    const userRecords = await db.select().from(users).where(eq(users.id, userId)).limit(1);

    if (userRecords.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const u = userRecords[0];
    const usdtBalance = Number(u.usdtBalance);
    const lockedMargin = Number(u.lockedMargin);
    const totalEquity = usdtBalance + lockedMargin;

    // Fetch user transactions
    const txRecords = await db.select()
      .from(transactions)
      .where(eq(transactions.userId, userId))
      .orderBy(desc(transactions.createdAt));

    // Dynamic asset breakdown based on equity
    const assets = [
      {
        asset: "USDT",
        name: "Tether USD",
        network: "TRC20 / ERC20",
        freeBalance: usdtBalance,
        inOrders: lockedMargin,
        total: totalEquity,
        usdValue: totalEquity,
        icon: "₮",
        color: "#26A17B",
      },
      {
        asset: "BTC",
        name: "Bitcoin",
        network: "Bitcoin",
        freeBalance: Number((usdtBalance * 0.35 / 68940).toFixed(6)),
        inOrders: 0,
        total: Number((usdtBalance * 0.35 / 68940).toFixed(6)),
        usdValue: usdtBalance * 0.35,
        icon: "₿",
        color: "#F7931A",
      },
      {
        asset: "ETH",
        name: "Ethereum",
        network: "ERC20",
        freeBalance: Number((usdtBalance * 0.20 / 3540).toFixed(6)),
        inOrders: 0,
        total: Number((usdtBalance * 0.20 / 3540).toFixed(6)),
        usdValue: usdtBalance * 0.20,
        icon: "Ξ",
        color: "#627EEA",
      },
      {
        asset: "SOL",
        name: "Solana",
        network: "Solana SPL",
        freeBalance: Number((usdtBalance * 0.15 / 194.85).toFixed(4)),
        inOrders: 0,
        total: Number((usdtBalance * 0.15 / 194.85).toFixed(4)),
        usdValue: usdtBalance * 0.15,
        icon: "◎",
        color: "#14F195",
      }
    ];

    return NextResponse.json({
      summary: {
        totalEquity,
        availableBalance: usdtBalance,
        lockedMargin,
        btcEquivalent: Number((totalEquity / 68940).toFixed(6)),
        kycStatus: u.kycStatus,
      },
      assets,
      transactions: txRecords.map(t => ({
        id: t.id,
        type: t.type,
        asset: t.asset,
        amount: Number(t.amount),
        fee: Number(t.fee),
        status: t.status,
        network: t.network,
        address: t.address,
        txHash: t.txHash,
        description: t.description,
        createdAt: t.createdAt,
      })),
    });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
