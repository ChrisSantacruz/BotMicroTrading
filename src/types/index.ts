export interface WalletData {
  id: string;
  publicKey: string;
  privateKey: string;
  balance: number;
  status: WalletStatus;
  createdAt: string;
  lastUpdated?: string;
}

export enum WalletStatus {
  CREATED = 'created',
  FUNDED = 'funded',
  ACTIVE = 'active',
  RECOVERED = 'recovered',
}

export interface BundleConfig {
  tokenMint: string;
  buyPercentage: number;
  sellPercentage: number;
  totalAmountSOL: number;
  slippageBps?: number;
  priorityFee?: number;
  useJito?: boolean;
  jitoTipLamports?: number;
}

export interface BundleResult {
  success: boolean;
  buyResults: TransactionResult[];
  sellResults: TransactionResult[];
  stats: BundleStats;
  simulationPassed?: boolean;
  bundleSignature?: string;
}

export interface TransactionResult {
  wallet: string;
  signature?: string;
  amount: number;
  success: boolean;
  error?: string;
  timestamp?: string;
}

export interface BundleStats {
  totalBuys: number;
  totalSells: number;
  buysFailed: number;
  sellsFailed: number;
  totalSpent?: number;
  totalReceived?: number;
}

export interface TokenInfo {
  mint: string;
  price?: number;
  marketCap?: number;
  liquidity?: number;
  volume24h?: number;
  priceChange24h?: number;
  holders?: number;
  supply?: number;
  decimals?: number;
  timestamp: number;
}

export interface MonitorConfig {
  targetPrice?: number;
  targetMcap?: number;
  stopLoss?: number;
  checkInterval?: number;
}

export interface AlertData {
  type: AlertType;
  message: string;
  timestamp: number;
}

export enum AlertType {
  TARGET_PRICE_REACHED = 'TARGET_PRICE_REACHED',
  TARGET_MCAP_REACHED = 'TARGET_MCAP_REACHED',
  STOP_LOSS_TRIGGERED = 'STOP_LOSS_TRIGGERED',
}

export interface JitoBundleParams {
  instructions: any[];
  signers: any[];
  tipAccount: string;
  tipLamports: number;
  lookupTables?: any[];
}

export interface SimulationResult {
  success: boolean;
  error?: string;
  logs?: string[];
  unitsConsumed?: number;
}

export interface SlippageConfig {
  baseSlippageBps: number;
  maxSlippageBps: number;
  multiplier: number;
}

export interface RPCConfig {
  url: string;
  wsUrl?: string;
  commitment?: string;
}
