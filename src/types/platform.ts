export type ProjectCategory = "commercial" | "residential" | "mixed" | "office";

export type ProjectStatus = "fundraising" | "constructing" | "completed";

export interface ProjectMilestone {
  id: string;
  title: string;
  dateJalali: string;
  progressPercent: number;
  completed: boolean;
  estimatedTokenPriceUsd: number;
  description: string;
}

export interface RealEstateProject {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  location: string;
  city: string;
  category: ProjectCategory;
  categoryLabel: string;
  status: ProjectStatus;
  statusLabel: string;
  developer: string;
  areaSqm: number;
  floors: number;
  unitsCount: number;
  estimatedCompletionJalali: string;
  constructionProgress: number;
  // Financial & Tokenization fields
  tokenSymbol: string;
  tokenStandard: string;
  blockchainNetwork: string;
  contractAddress: string;
  targetCapitalUsd: number;
  raisedCapitalUsd: number;
  totalTokens: number;
  soldTokens: number;
  /** Variable share pricing model, currently fixed at $1.00 during active phase */
  currentSharePriceUsd: number;
  isPriceCurrentlyFixed: boolean;
  pricingNote: string;
  expectedAnnualYieldPercent: number;
  expectedTotalRoiPercent: number;
  minInvestmentUsd: number;
  investorsCount: number;
  highlights: string[];
  milestones: ProjectMilestone[];
  artworkVariant: "commercial-mall" | "residential-tower" | "mixed-plaza" | "office-hub" | "boutique-center" | "eco-complex";
}

export interface UserHolding {
  projectId: string;
  tokensOwned: number;
  avgPurchasePriceUsd: number;
  realizedYieldUsd: number;
  lastPurchaseJalali: string;
  txHash: string;
}

export type TransactionType =
  | "deposit"
  | "buy_token"
  | "sell_token"
  | "yield_payout"
  | "withdraw";

export type TransactionStatus = "completed" | "pending" | "failed";

export interface WalletTransaction {
  id: string;
  type: TransactionType;
  title: string;
  amountUsd: number;
  tokensCount?: number;
  tokenSymbol?: string;
  method?: string;
  dateJalali: string;
  status: TransactionStatus;
  txRef: string;
}

export type TicketStatus = "open" | "in_progress" | "answered" | "closed";
export type TicketPriority = "normal" | "high" | "urgent";
export type TicketCategory = "wallet" | "tokens" | "project" | "kyc" | "technical";

export interface TicketMessage {
  id: string;
  sender: "user" | "support";
  senderName: string;
  body: string;
  dateJalali: string;
  time: string;
}

export interface SupportTicket {
  id: string;
  subject: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  relatedProjectId?: string;
  createdAtJalali: string;
  updatedAtJalali: string;
  messages: TicketMessage[];
}

export interface UserProfile {
  fullName: string;
  email: string;
  phone: string;
  nationalIdMasked: string;
  kycLevel: string;
  walletAddress: string;
  joinedJalali: string;
}

export interface PlatformState {
  walletBalanceUsd: number;
  holdings: UserHolding[];
  transactions: WalletTransaction[];
  tickets: SupportTicket[];
  profile: UserProfile;
  /** Used to preview variable NAV share price vs current fixed $1.00 */
  variablePriceSimulationActive: boolean;
  simulatedPriceMultiplierByProject: Record<string, number>;
}
