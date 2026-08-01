import { pgTable, text, timestamp, numeric, boolean, integer, uuid } from "drizzle-orm/pg-core";

// Users Table
export const users = pgTable("users", {
  id: text("id").primaryKey(), // user_xxx or uuid
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  googleId: text("google_id"),
  authProvider: text("auth_provider").default("email"),
  fullName: text("full_name").default(""),
  avatarUrl: text("avatar_url").default(""),
  role: text("role").default("user").notNull(), // 'user' | 'admin'
  invitationCodeUsed: text("invitation_code_used"),
  myReferralCode: text("my_referral_code").notNull().unique(),
  
  // Balances
  usdtBalance: numeric("usdt_balance", { precision: 18, scale: 4 }).default("0.0000").notNull(),
  lockedMargin: numeric("locked_margin", { precision: 18, scale: 4 }).default("0.0000").notNull(),
  phone: text("phone").default(""),
  country: text("country").default(""),
  
  // KYC Status
  kycStatus: text("kyc_status").default("not_submitted").notNull(), // 'not_submitted' | 'pending' | 'verified' | 'rejected'
  
  // Security
  twoFactorEnabled: boolean("two_factor_enabled").default(false).notNull(),
  status: text("status").default("active").notNull(), // 'active' | 'suspended'
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Invitation Codes (Managed by Admin or System)
export const invitationCodes = pgTable("invitation_codes", {
  id: text("id").primaryKey(),
  code: text("code").notNull().unique(),
  description: text("description").default(""),
  bonusUsdt: numeric("bonus_usdt", { precision: 12, scale: 2 }).default("50.00").notNull(),
  maxUses: integer("max_uses").default(100).notNull(),
  usedCount: integer("used_count").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdBy: text("created_by").default("admin"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// KYC Submissions
export const kycSubmissions = pgTable("kyc_submissions", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  userEmail: text("user_email").notNull(),
  fullName: text("full_name").notNull(),
  dateOfBirth: text("date_of_birth").notNull(),
  country: text("country").notNull(),
  idType: text("id_type").notNull(), // 'passport' | 'national_id' | 'driving_license'
  idNumber: text("id_number").notNull(),
  documentFrontUrl: text("document_front_url").notNull(),
  documentBackUrl: text("document_back_url").default(""),
  selfieUrl: text("selfie_url").notNull(),
  residentialAddress: text("residential_address").notNull(),
  status: text("status").default("pending").notNull(), // 'pending' | 'verified' | 'rejected'
  adminNotes: text("admin_notes").default(""),
  submittedAt: timestamp("submitted_at").defaultNow().notNull(),
  reviewedAt: timestamp("reviewed_at"),
  reviewedBy: text("reviewed_by"),
});

// Trading Orders
export const orders = pgTable("orders", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  symbol: text("symbol").notNull(), // e.g. BTC/USDT, ETH/USDT, EUR/USD
  marketType: text("market_type").default("crypto").notNull(), // 'crypto' | 'forex' | 'commodity'
  side: text("side").notNull(), // 'BUY' (Long) | 'SELL' (Short)
  orderType: text("order_type").notNull(), // 'MARKET' | 'LIMIT' | 'STOP_LIMIT'
  status: text("status").default("FILLED").notNull(), // 'OPEN' | 'FILLED' | 'CANCELLED' | 'CLOSED'
  
  price: numeric("price", { precision: 18, scale: 6 }).notNull(),
  amount: numeric("amount", { precision: 18, scale: 6 }).notNull(), // quantity
  totalUsdt: numeric("total_usdt", { precision: 18, scale: 4 }).notNull(),
  leverage: integer("leverage").default(1).notNull(), // 1x to 100x
  margin: numeric("margin", { precision: 18, scale: 4 }).notNull(),
  
  takeProfit: numeric("take_profit", { precision: 18, scale: 6 }),
  stopLoss: numeric("stop_loss", { precision: 18, scale: 6 }),
  
  exitPrice: numeric("exit_price", { precision: 18, scale: 6 }),
  realizedPnl: numeric("realized_pnl", { precision: 18, scale: 4 }).default("0.0000"),
  feeUsdt: numeric("fee_usdt", { precision: 18, scale: 4 }).default("0.0000").notNull(),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  closedAt: timestamp("closed_at"),
});

// Active Trading Positions
export const positions = pgTable("positions", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  orderId: text("order_id").notNull(),
  symbol: text("symbol").notNull(),
  side: text("side").notNull(), // 'LONG' | 'SHORT'
  entryPrice: numeric("entry_price", { precision: 18, scale: 6 }).notNull(),
  currentPrice: numeric("current_price", { precision: 18, scale: 6 }).notNull(),
  amount: numeric("amount", { precision: 18, scale: 6 }).notNull(),
  leverage: integer("leverage").default(10).notNull(),
  margin: numeric("margin", { precision: 18, scale: 4 }).notNull(),
  liquidationPrice: numeric("liquidation_price", { precision: 18, scale: 6 }).notNull(),
  unrealizedPnl: numeric("unrealized_pnl", { precision: 18, scale: 4 }).default("0.0000"),
  pnlPercentage: numeric("pnl_percentage", { precision: 10, scale: 2 }).default("0.00"),
  takeProfit: numeric("take_profit", { precision: 18, scale: 6 }),
  stopLoss: numeric("stop_loss", { precision: 18, scale: 6 }),
  status: text("status").default("OPEN").notNull(), // 'OPEN' | 'CLOSED'
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Wallet Transactions (Deposits, Withdrawals, Transfers, Referral Rewards)
export const transactions = pgTable("transactions", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  type: text("type").notNull(), // 'DEPOSIT' | 'WITHDRAWAL' | 'TRADE_PROFIT' | 'TRADE_LOSS' | 'REFERRAL_BONUS' | 'ADMIN_ADJUSTMENT' | 'WITHDRAWAL_PENDING'
  asset: text("asset").default("USDT").notNull(),
  amount: numeric("amount", { precision: 18, scale: 4 }).notNull(),
  fee: numeric("fee", { precision: 18, scale: 4 }).default("0.0000").notNull(),
  balanceBefore: numeric("balance_before", { precision: 18, scale: 4 }).default("0.0000").notNull(),
  balanceAfter: numeric("balance_after", { precision: 18, scale: 4 }).default("0.0000").notNull(),
  reason: text("reason").default(""),
  adminId: text("admin_id").default(""),
  status: text("status").default("COMPLETED").notNull(), // 'PENDING' | 'COMPLETED' | 'REJECTED'
  network: text("network").default("TRC20"), // 'TRC20' | 'ERC20' | 'BEP20' | 'ADMIN_SUPPORT' | 'INTERNAL'
  address: text("address"),
  txHash: text("tx_hash"),
  description: text("description").default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Deposit Requests from live chat or support intake
export const depositRequests = pgTable("deposit_requests", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  amount: numeric("amount", { precision: 18, scale: 4 }).default("0.0000").notNull(),
  currency: text("currency").default("USDT").notNull(),
  network: text("network").default("TRC20").notNull(),
  status: text("status").default("PENDING").notNull(),
  txHash: text("tx_hash").default(""),
  notes: text("notes").default(""),
  adminNotes: text("admin_notes").default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  processedAt: timestamp("processed_at"),
  processedBy: text("processed_by").default(""),
});

// Withdrawal Requests initiated by users
export const withdrawalRequests = pgTable("withdrawal_requests", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  amount: numeric("amount", { precision: 18, scale: 4 }).notNull(),
  currency: text("currency").default("USDT").notNull(),
  walletAddress: text("wallet_address").notNull(),
  network: text("network").default("TRC20").notNull(),
  status: text("status").default("PENDING").notNull(),
  notes: text("notes").default(""),
  txHash: text("tx_hash").default(""),
  rejectionReason: text("rejection_reason").default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  processedAt: timestamp("processed_at"),
  processedBy: text("processed_by").default(""),
});

// Referral Earnings & History
export const referrals = pgTable("referrals", {
  id: text("id").primaryKey(),
  referrerId: text("referrer_id").notNull(),
  referredUserId: text("referred_user_id").notNull(),
  referredUsername: text("referred_username").notNull(),
  bonusEarned: numeric("bonus_earned", { precision: 12, scale: 2 }).default("25.00").notNull(),
  tradingVolume: numeric("trading_volume", { precision: 18, scale: 2 }).default("0.00").notNull(),
  status: text("status").default("active").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Login History
export const loginHistory = pgTable("login_history", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  loginType: text("login_type").default("email").notNull(),
  ipAddress: text("ip_address").default(""),
  userAgent: text("user_agent").default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Live Support Sessions
export const chatSessions = pgTable("chat_sessions", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  category: text("category").default("general").notNull(),
  status: text("status").default("open").notNull(), // 'open' | 'resolved'
  assignedAdminId: text("assigned_admin_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  closedAt: timestamp("closed_at"),
});

// Live Support Messages
export const chatMessages = pgTable("chat_messages", {
  id: text("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  senderId: text("sender_id").notNull(),
  senderType: text("sender_type").notNull(), // 'user' | 'admin' | 'system'
  message: text("message").notNull(),
  attachments: text("attachments"),
  messageType: text("message_type").default("text").notNull(), // 'text' | 'wallet_address' | 'image' | 'auto'
  isRead: boolean("is_read").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const supportMessages = pgTable("support_messages", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  sender: text("sender").notNull(), // 'user' | 'support' | 'system'
  senderName: text("sender_name").notNull(),
  message: text("message").notNull(),
  category: text("category").default("general"), // 'deposit' | 'withdrawal' | 'kyc' | 'trade' | 'general'
  isRead: boolean("is_read").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
