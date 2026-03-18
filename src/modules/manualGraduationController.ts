/**
 * CONTROLADOR DE GRADUACIÓN MANUAL
 * Permite al usuario decidir manualmente qué wallets venden y cuándo
 * Muestra P&L (profit/loss) de cada wallet para decisiones informadas
 */

import { Connection, PublicKey, Keypair, LAMPORTS_PER_SOL } from '@solana/web3.js';
import { eliteConfig } from '../config/eliteConfig';
import { ErrorHandler } from './errorHandler';

export interface WalletPnL {
  walletId: number;
  address: string;
  tokenBalance: number;
  tokenValue: number; // En SOL
  initialInvestment: number; // En SOL
  profitLoss: number; // En SOL
  profitLossPercent: number;
  sellAmount?: number; // % a vender (0-100)
  status: 'holding' | 'selling' | 'sold';
}

export interface GraduationState {
  tokenAddress: string;
  graduationDetected: boolean;
  graduationTime?: Date;
  autoSnipeExecuted: boolean;
  currentMcap?: number;
  raydiumPoolAddress?: string;
  wallets: WalletPnL[];
  totalProfitLoss: number;
  totalROI: number;
}

export class ManualGraduationController {
  private connection: Connection;
  private config: any;
  private errorHandler: ErrorHandler;
  private graduationState: Map<string, GraduationState> = new Map();

  constructor() {
    this.config = eliteConfig;
    this.connection = new Connection(this.config.rpcEndpoint);
    this.errorHandler = new ErrorHandler();
  }

  /**
   * Detectar graduación de token
   */
  async detectGraduation(tokenAddress: string): Promise<boolean> {
    try {
      console.log(`[ManualGraduation] Verificando graduación: ${tokenAddress}`);

      // Buscar pool de Raydium
      const raydiumPoolProgram = new PublicKey('675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8');
      
      const accounts = await this.connection.getProgramAccounts(raydiumPoolProgram, {
        filters: [
          {
            memcmp: {
              offset: 400, // Offset del token mint en el pool
              bytes: tokenAddress
            }
          }
        ]
      });

      if (accounts.length > 0) {
        const poolAddress = accounts[0].pubkey.toBase58();
        
        // Actualizar estado
        let state = this.graduationState.get(tokenAddress) || {
          tokenAddress,
          graduationDetected: false,
          autoSnipeExecuted: false,
          wallets: [],
          totalProfitLoss: 0,
          totalROI: 0
        };

        state.graduationDetected = true;
        state.graduationTime = new Date();
        state.raydiumPoolAddress = poolAddress;

        this.graduationState.set(tokenAddress, state);

        console.log(`[ManualGraduation] ✓ Graduación detectada!`);
        console.log(`[ManualGraduation] Pool Raydium: ${poolAddress}`);

        return true;
      }

      return false;
    } catch (error) {
      console.error('[ManualGraduation] Error detectando graduación:', error);
      return false;
    }
  }

  /**
   * Auto-snipe: compra 0.1 SOL apenas detecta graduación
   */
  async executeAutoSnipe(tokenAddress: string, mainWallet: Keypair): Promise<boolean> {
    try {
      const state = this.graduationState.get(tokenAddress);
      
      if (!state || !state.graduationDetected) {
        throw new Error('Graduación no detectada aún');
      }

      if (state.autoSnipeExecuted) {
        console.log('[ManualGraduation] Auto-snipe ya ejecutado');
        return true;
      }

      console.log(`[ManualGraduation] Ejecutando auto-snipe de 0.1 SOL...`);

      // Importar módulo de swap
      const { RaydiumSwap } = await import('./raydiumSwap');
      const swapper = new RaydiumSwap(this.connection);

      // Comprar con 0.1 SOL
      const result = await swapper.swapSOLForExactTokens(
        mainWallet,
        new PublicKey(tokenAddress),
        0.1, // 0.1 SOL
        0.5 // 50% slippage para velocidad
      );

      if (result.success) {
        state.autoSnipeExecuted = true;
        this.graduationState.set(tokenAddress, state);
        
        console.log(`[ManualGraduation] ✓ Auto-snipe exitoso: ${result.signature}`);
        return true;
      }

      return false;
    } catch (error) {
      console.error('[ManualGraduation] Error en auto-snipe:', error);
      return false;
    }
  }

  /**
   * Calcular P&L (profit/loss) de todas las wallets
   */
  async calculateWalletsPnL(
    tokenAddress: string,
    wallets: any[],
    initialInvestmentPerWallet: number
  ): Promise<WalletPnL[]> {
    try {
      console.log(`[ManualGraduation] Calculando P&L para ${wallets.length} wallets...`);

      const pnlData: WalletPnL[] = [];
      const tokenMint = new PublicKey(tokenAddress);

      // Obtener precio actual del token en Raydium
      const tokenPriceInSOL = await this.getTokenPrice(tokenAddress);

      for (const wallet of wallets) {
        try {
          const walletPubkey = new PublicKey(wallet.publicKey);
          
          // Obtener balance de tokens
          const tokenAccounts = await this.connection.getParsedTokenAccountsByOwner(
            walletPubkey,
            { mint: tokenMint }
          );

          let tokenBalance = 0;
          if (tokenAccounts.value.length > 0) {
            const balance = tokenAccounts.value[0].account.data.parsed.info.tokenAmount;
            tokenBalance = balance.uiAmount || 0;
          }

          // Calcular valor actual en SOL
          const tokenValue = tokenBalance * tokenPriceInSOL;

          // Calcular profit/loss
          const profitLoss = tokenValue - initialInvestmentPerWallet;
          const profitLossPercent = ((tokenValue - initialInvestmentPerWallet) / initialInvestmentPerWallet) * 100;

          pnlData.push({
            walletId: wallet.id,
            address: wallet.publicKey,
            tokenBalance,
            tokenValue,
            initialInvestment: initialInvestmentPerWallet,
            profitLoss,
            profitLossPercent,
            sellAmount: 0, // Usuario decidirá
            status: 'holding'
          });

          console.log(`  Wallet ${wallet.id}: ${profitLoss >= 0 ? '+' : ''}${profitLoss.toFixed(4)} SOL (${profitLossPercent.toFixed(1)}%)`);
        } catch (error) {
          console.error(`[ManualGraduation] Error con wallet ${wallet.id}:`, error);
          
          // Agregar con valores por defecto en caso de error
          pnlData.push({
            walletId: wallet.id,
            address: wallet.publicKey,
            tokenBalance: 0,
            tokenValue: 0,
            initialInvestment: initialInvestmentPerWallet,
            profitLoss: -initialInvestmentPerWallet,
            profitLossPercent: -100,
            sellAmount: 0,
            status: 'holding'
          });
        }
      }

      // Actualizar estado
      const state = this.graduationState.get(tokenAddress);
      if (state) {
        state.wallets = pnlData;
        state.totalProfitLoss = pnlData.reduce((sum, w) => sum + w.profitLoss, 0);
        state.totalROI = (state.totalProfitLoss / (initialInvestmentPerWallet * wallets.length)) * 100;
        this.graduationState.set(tokenAddress, state);
      }

      console.log(`[ManualGraduation] ✓ P&L total: ${state?.totalProfitLoss.toFixed(4)} SOL (${state?.totalROI.toFixed(1)}%)`);

      return pnlData;
    } catch (error) {
      console.error('[ManualGraduation] Error calculando P&L:', error);
      return [];
    }
  }

  /**
   * Obtener precio actual del token en Raydium
   */
  private async getTokenPrice(tokenAddress: string): Promise<number> {
    try {
      // Por ahora, retornar precio simulado
      // En producción, obtener de Raydium pool
      return 0.00001; // Precio de ejemplo
    } catch (error) {
      console.error('[ManualGraduation] Error obteniendo precio:', error);
      return 0;
    }
  }

  /**
   * Vender tokens de una wallet específica
   */
  async sellFromWallet(
    tokenAddress: string,
    wallet: Keypair,
    sellPercentage: number
  ): Promise<{ success: boolean; txSignature?: string; soldAmount?: number }> {
    try {
      console.log(`[ManualGraduation] Vendiendo ${sellPercentage}% de wallet ${wallet.publicKey.toBase58().slice(0, 8)}...`);

      const tokenMint = new PublicKey(tokenAddress);

      // Obtener balance actual
      const tokenAccounts = await this.connection.getParsedTokenAccountsByOwner(
        wallet.publicKey,
        { mint: tokenMint }
      );

      if (tokenAccounts.value.length === 0) {
        return { success: false };
      }

      const balance = tokenAccounts.value[0].account.data.parsed.info.tokenAmount;
      const tokenBalance = balance.uiAmount || 0;

      // Calcular cantidad a vender
      const sellAmount = tokenBalance * (sellPercentage / 100);

      if (sellAmount <= 0) {
        return { success: false };
      }

      // Importar módulo de swap
      const { RaydiumSwap } = await import('./raydiumSwap');
      const swapper = new RaydiumSwap(this.connection);

      // Ejecutar venta
      const result = await swapper.swapExactTokensForSOL(
        wallet,
        new PublicKey(tokenAddress),
        sellAmount,
        1.0 // 100% slippage para asegurar ejecución
      );

      if (result.success) {
        console.log(`[ManualGraduation] ✓ Vendidos ${sellAmount.toFixed(2)} tokens: ${result.signature}`);
      }

      return {
        success: result.success,
        txSignature: result.signature,
        soldAmount: sellAmount
      };
    } catch (error) {
      console.error('[ManualGraduation] Error vendiendo desde wallet:', error);
      return { success: false };
    }
  }

  /**
   * Ejecutar ventas inteligentes de todas las wallets seleccionadas
   */
  async executeSmartSellAll(
    tokenAddress: string,
    wallets: any[],
    sellDurationMinutes: number = 30
  ): Promise<{ success: boolean; results: any[] }> {
    try {
      const state = this.graduationState.get(tokenAddress);
      
      if (!state || !state.graduationDetected) {
        throw new Error('Graduación no detectada');
      }

      console.log(`[ManualGraduation] Ejecutando ventas inteligentes de ${wallets.length} wallets...`);
      console.log(`[ManualGraduation] Duración: ${sellDurationMinutes} minutos`);

      const results = [];
      const totalWallets = wallets.length;
      const intervalMs = (sellDurationMinutes * 60 * 1000) / totalWallets;

      for (let i = 0; i < wallets.length; i++) {
        const wallet = wallets[i];
        const pnlData = state.wallets.find(w => w.walletId === wallet.id);

        if (!pnlData || pnlData.sellAmount === 0) {
          console.log(`[ManualGraduation] Saltando wallet ${wallet.id} (sin venta configurada)`);
          continue;
        }

        // Cambiar estado a 'selling'
        pnlData.status = 'selling';

        // Crear keypair desde datos
        const keypair = Keypair.fromSecretKey(
          Uint8Array.from(Buffer.from(wallet.privateKey, 'base64'))
        );

        // Ejecutar venta
        const result = await this.sellFromWallet(
          tokenAddress,
          keypair,
          pnlData.sellAmount || 100
        );

        results.push({
          walletId: wallet.id,
          ...result
        });

        // Actualizar estado
        if (result.success) {
          pnlData.status = 'sold';
        } else {
          pnlData.status = 'holding';
        }

        // Esperar antes de siguiente venta (distribución temporal)
        if (i < wallets.length - 1) {
          const jitter = Math.random() * 5000; // +/- 5 segundos
          await new Promise(resolve => setTimeout(resolve, intervalMs + jitter));
        }
      }

      const successCount = results.filter(r => r.success).length;
      
      console.log(`[ManualGraduation] ✓ Ventas completadas: ${successCount}/${results.length}`);

      return {
        success: successCount > 0,
        results
      };
    } catch (error) {
      console.error('[ManualGraduation] Error en ventas inteligentes:', error);
      return { success: false, results: [] };
    }
  }

  /**
   * Obtener estado actual de graduación
   */
  getGraduationState(tokenAddress: string): GraduationState | undefined {
    return this.graduationState.get(tokenAddress);
  }

  /**
   * Actualizar configuración de venta de una wallet
   */
  updateWalletSellConfig(
    tokenAddress: string,
    walletId: number,
    sellPercentage: number
  ): boolean {
    const state = this.graduationState.get(tokenAddress);
    
    if (!state) {
      return false;
    }

    const wallet = state.wallets.find(w => w.walletId === walletId);
    
    if (!wallet) {
      return false;
    }

    wallet.sellAmount = Math.max(0, Math.min(100, sellPercentage));
    this.graduationState.set(tokenAddress, state);

    return true;
  }

  /**
   * Limpiar estado de graduación
   */
  clearGraduationState(tokenAddress: string): void {
    this.graduationState.delete(tokenAddress);
  }
}
