import dotenv from 'dotenv';

dotenv.config();

interface Config {
  // Wallet Configuration
  mainWalletPrivateKey: string;

  // Solana RPC Configuration
  solanaRpcUrl: string;
  solanaWsUrl: string;

  // Jito Configuration
  jitoBlockEngineUrl: string;
  jitoTipAccount: string;
  jitoTipAmount: number;

  // Server Configuration
  port: number;

  // Pump.fun Configuration
  pumpfunProgramId: string;
  pumpfunApiUrl: string;

  // Bundle Configuration
  defaultBuyPercentage: number;
  defaultSellPercentage: number;
  minSolPerWallet: number;

  // Slippage Configuration
  baseSlippageBps: number;
  maxSlippageBps: number;
  slippageMultiplier: number;

  // Priority Fee Configuration
  priorityFeeLamports: number;

  // Simulation Configuration
  enableSimulation: boolean;
  maxSimulationRetries: number;
}

const config: Config = {
  mainWalletPrivateKey: process.env.MAIN_WALLET_PRIVATE_KEY || '',

  solanaRpcUrl:
    process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com',
  solanaWsUrl: process.env.SOLANA_WS_URL || 'wss://api.mainnet-beta.solana.com',

  jitoBlockEngineUrl:
    process.env.JITO_BLOCK_ENGINE_URL || 'https://mainnet.block-engine.jito.wtf',
  jitoTipAccount:
    process.env.JITO_TIP_ACCOUNT || '96gYZGLnJYVFmbjzopPSU6QiEV5fGqZNyN9nmNhvrZU5',
  jitoTipAmount: parseFloat(process.env.JITO_TIP_AMOUNT || '0.001'),

  port: parseInt(process.env.PORT || '3000', 10),

  pumpfunProgramId:
    process.env.PUMPFUN_PROGRAM_ID || '6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P',
  pumpfunApiUrl: process.env.PUMPFUN_API_URL || 'https://pumpportal.fun/api',

  defaultBuyPercentage: parseInt(process.env.DEFAULT_BUY_PERCENTAGE || '80', 10),
  defaultSellPercentage: parseInt(process.env.DEFAULT_SELL_PERCENTAGE || '20', 10),
  minSolPerWallet: parseFloat(process.env.MIN_SOL_PER_WALLET || '0.01'),

  baseSlippageBps: parseInt(process.env.BASE_SLIPPAGE_BPS || '300', 10),
  maxSlippageBps: parseInt(process.env.MAX_SLIPPAGE_BPS || '1000', 10),
  slippageMultiplier: parseFloat(process.env.SLIPPAGE_MULTIPLIER || '1.5'),

  priorityFeeLamports: parseInt(process.env.PRIORITY_FEE_LAMPORTS || '100000', 10),

  enableSimulation: process.env.ENABLE_SIMULATION === 'true',
  maxSimulationRetries: parseInt(process.env.MAX_SIMULATION_RETRIES || '3', 10),
};

export default config;
