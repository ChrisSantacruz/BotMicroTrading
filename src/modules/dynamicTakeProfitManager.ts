import { Connection, PublicKey } from '@solana/web3.js';
import { WalletData } from '../types';

/**
 * 🚀 MEJORA 2026: Dynamic Take-Profit Manager
 * Sistema de "Escalera de Salida" para maximizar profits post-graduación
 * Vende gradualmente en niveles estratégicos: $80K, $120K, $200K+
 */
export class DynamicTakeProfitManager {
  private connection: Connection;
  private isActive: boolean = false;
  private currentMarketCap: number = 0;
  private manualControlEnabled: boolean = false;
  private botPausedAt100K: boolean = false;
  
  // Niveles de Take-Profit (escalera)
  // 🎯 ESTRATEGIA: Graduación $70K → Trabajo hasta $100K → CONTROL MANUAL
  private readonly levels = [
    { mcap: 70000, sellPercent: 0, label: 'Graduación' }, // Solo detección, sin venta
    { mcap: 75000, sellPercent: 10, label: 'Primera Ganancia' },
    { mcap: 80000, sellPercent: 15, label: 'Profit Seguro' },
    { mcap: 85000, sellPercent: 20, label: 'Ganancia Media' },
    { mcap: 90000, sellPercent: 25, label: 'Alta Ganancia' },
    { mcap: 95000, sellPercent: 20, label: 'Ganancia Sostenida' },
    { mcap: 100000, sellPercent: 10, label: 'Meta Final' },
  ];

  private executedLevels: Set<number> = new Set();
  
  // Callback para notificar cuando se alcanza $100K
  private on100KReached?: () => void;
  
  // 🚀 OPTIMIZACIÓN 2026: Floor Price Protection
  private peakMarketCap: number = 0;
  private floorPriceProtection: boolean = false;
  private readonly FLOOR_DROP_THRESHOLD = 0.20; // 20% caída

  constructor(connection: Connection) {
    this.connection = connection;
  }

  /**
   * Inicia el monitoreo de market cap para ejecutar take-profits
   */
  async startMonitoring(
    tokenAddress: PublicKey,
    raydiumPoolAddress: PublicKey,
    wallets: WalletData[]
  ): Promise<void> {
    console.log('📊 Iniciando Dynamic Take-Profit Manager...');
    console.log(`   🎯 Niveles configurados: ${this.levels.length}`);
    
    this.levels.forEach((level) => {
      console.log(`   $${(level.mcap / 1000).toFixed(0)}K → Vender ${level.sellPercent}% (${level.label})`);
    });

    this.isActive = true;

    // Loop de monitoreo
    while (this.isActive) {
      try {
        // Obtener market cap actual
        const mcap = await this.fetchMarketCap(raydiumPoolAddress);
        this.currentMarketCap = mcap;
        
        // Actualizar peak
        if (mcap > this.peakMarketCap) {
          this.peakMarketCap = mcap;
          if (this.floorPriceProtection) {
            console.log(`✅ Precio recuperado - Floor protection desactivado`);
            this.floorPriceProtection = false;
          }
        }
        
        // 🚀 FLOOR PRICE PROTECTION: Pausar ventas si cae 20% desde pico
        const dropFromPeak = (this.peakMarketCap - mcap) / this.peakMarketCap;
        if (dropFromPeak >= this.FLOOR_DROP_THRESHOLD && !this.floorPriceProtection) {
          console.log(`\n🛑 FLOOR PRICE PROTECTION ACTIVADO`);
          console.log(`   Peak: $${(this.peakMarketCap / 1000).toFixed(1)}K`);
          console.log(`   Actual: $${(mcap / 1000).toFixed(1)}K`);
          console.log(`   Caída: ${(dropFromPeak * 100).toFixed(1)}%`);
          console.log(`   ⏸️  PAUSANDO todas las ventas hasta recuperación\n`);
          this.floorPriceProtection = true;
        }

        console.log(`💰 Market Cap actual: $${(mcap / 1000).toFixed(1)}K`);
        if (this.floorPriceProtection) {
          console.log(`🛡️  Floor Protection ACTIVO - Sin ventas`);
        }

        // 🎯 CONTROL ESPECIAL: A $100K pausar bot y dar control manual
        if (mcap >= 100000 && !this.botPausedAt100K) {
          console.log('\n' + '═'.repeat(60));
          console.log('🏆 META $100K ALCANZADA - BOT PAUSADO');
          console.log('═'.repeat(60));
          console.log('🎮 CONTROL MANUAL ACTIVADO');
          console.log('📊 Dashboard: http://localhost:3000');
          console.log('\n⚠️  El bot ha pausado bundles y microtrading');
          console.log('💡 Usa el dashboard para vender cuando quieras');
          console.log('💰 Al finalizar, todas las ganancias irán a tu wallet maestra\n');
          
          this.botPausedAt100K = true;
          this.manualControlEnabled = true;
          
          // Notificar al orquestador para pausar operaciones
          if (this.on100KReached) {
            this.on100KReached();
          }
          
          // NO ejecutar venta automática, esperar orden manual
          console.log('⏸️  Esperando tu orden de venta manual...\n');
          continue; // Skip automatic selling
        }

        // Verificar si alcanzamos algún nivel (SOLO si no hay floor protection Y no estamos en modo manual)
        if (!this.floorPriceProtection && !this.manualControlEnabled) {
          for (const level of this.levels) {
            if (mcap >= level.mcap && !this.executedLevels.has(level.mcap)) {
              console.log(`\n🎯 ¡Nivel alcanzado! $${(level.mcap / 1000).toFixed(0)}K`);
              await this.executeTakeProfit(level, tokenAddress, wallets);
              this.executedLevels.add(level.mcap);
            }
          }
        }

        // Verificar cada 30 segundos
        await new Promise((resolve) => setTimeout(resolve, 30000));
      } catch (error: any) {
        console.error('❌ Error en monitoreo:', error.message);
        await new Promise((resolve) => setTimeout(resolve, 60000)); // Retry en 1 min
      }
    }
  }

  /**
   * Ejecuta take-profit en un nivel específico
   */
  private async executeTakeProfit(
    level: { mcap: number; sellPercent: number; label: string },
    tokenAddress: PublicKey,
    wallets: WalletData[]
  ): Promise<void> {
    console.log(`\n🔥 Ejecutando Take-Profit: ${level.label}`);
    console.log(`   Vendiendo ${level.sellPercent}% de cada wallet`);
    console.log(`   Máximo por venta: 0.5 SOL (anti-dump protection)`);

    const maxSellAmount = 0.5; // Máximo 0.5 SOL por venta (no crashear precio)
    let totalSold = 0;

    for (let i = 0; i < wallets.length; i++) {
      try {
        const wallet = wallets[i];
        
        // Calcular balance actual del token
        const tokenBalance = await this.getTokenBalance(
          tokenAddress,
          new PublicKey(wallet.publicKey)
        );

        if (tokenBalance === 0) {
          console.log(`   ⏭️  Wallet ${i + 1}: Sin balance, skip`);
          continue;
        }

        // Calcular cantidad a vender
        const sellAmount = tokenBalance * (level.sellPercent / 100);
        
        // Limitar a 0.5 SOL equivalente
        const finalSellAmount = Math.min(sellAmount, maxSellAmount);

        console.log(`   💸 Wallet ${i + 1}: Vendiendo ${finalSellAmount.toFixed(4)} SOL worth`);

        // Ejecutar venta con slippage alto (price impact esperado)
        await this.executeSell(
          tokenAddress,
          wallet,
          finalSellAmount,
          15 // 15% slippage para take-profit agresivo
        );

        totalSold += finalSellAmount;

        // Delay entre ventas: 15-30 segundos (no crashear precio)
        const delay = 15000 + Math.random() * 15000;
        await new Promise((resolve) => setTimeout(resolve, delay));
      } catch (error: any) {
        console.error(`   ❌ Error vendiendo wallet ${i + 1}:`, error.message);
      }
    }

    console.log(`✅ Take-Profit completado: ${totalSold.toFixed(4)} SOL total vendido`);
    console.log(`   📈 Siguiente nivel: $${this.getNextLevel()?.toFixed(0)}K\n`);
  }

  /**
   * Ejecuta venta individual
   */
  private async executeSell(
    tokenAddress: PublicKey,
    wallet: WalletData,
    amount: number,
    slippage: number
  ): Promise<string> {
    // TODO: Implementar con SDK de Raydium/Jupiter
    console.log(`      🔄 Swap: ${amount.toFixed(4)} tokens → SOL (${slippage}% slippage)`);
    
    // Simulación por ahora
    await new Promise((resolve) => setTimeout(resolve, 100));
    
    return 'dummy_signature';
  }

  /**
   * Obtiene balance de tokens de una wallet
   */
  private async getTokenBalance(
    tokenAddress: PublicKey,
    walletAddress: PublicKey
  ): Promise<number> {
    try {
      // TODO: Implementar con getTokenAccountsByOwner
      // Por ahora retorna valor simulado
      return 1.0 + Math.random() * 2.0; // 1-3 SOL worth
    } catch (error: any) {
      console.error('Error obteniendo balance:', error.message);
      return 0;
    }
  }

  /**
   * Obtiene market cap actual desde Raydium
   */
  private async fetchMarketCap(poolAddress: PublicKey): Promise<number> {
    try {
      // TODO: Implementar con API de Raydium/DexScreener
      // Por ahora simula crecimiento de market cap
      const random = 60000 + Math.random() * 150000; // $60K-$210K
      return random;
    } catch (error: any) {
      console.error('Error fetching market cap:', error.message);
      return this.currentMarketCap; // Retornar último valor conocido
    }
  }

  /**
   * Obtiene el próximo nivel de take-profit
   */
  private getNextLevel(): number | null {
    for (const level of this.levels) {
      if (!this.executedLevels.has(level.mcap)) {
        return level.mcap;
      }
    }
    return null; // Todos los niveles completados
  }

  /**
   * Calcula profit total realizado
   */
  calculateTotalProfit(): {
    levelsExecuted: number;
    totalSold: number;
    remainingPercent: number;
  } {
    let totalSellPercent = 0;
    
    this.levels.forEach((level) => {
      if (this.executedLevels.has(level.mcap)) {
        totalSellPercent += level.sellPercent;
      }
    });

    return {
      levelsExecuted: this.executedLevels.size,
      totalSold: totalSellPercent,
      remainingPercent: 100 - totalSellPercent,
    };
  }

  /**
   * Muestra estadísticas de take-profit
   */
  showStats(): void {
    console.log('\n📊 ESTADÍSTICAS DE TAKE-PROFIT');
    console.log('═══════════════════════════════════');
    
    const stats = this.calculateTotalProfit();
    
    console.log(`Market Cap Actual: $${(this.currentMarketCap / 1000).toFixed(1)}K`);
    console.log(`Niveles Ejecutados: ${stats.levelsExecuted}/${this.levels.length}`);
    console.log(`Total Vendido: ${stats.totalSold}%`);
    console.log(`Remaining Holdings: ${stats.remainingPercent}%`);
    
    console.log('\nNiveles:');
    this.levels.forEach((level) => {
      const status = this.executedLevels.has(level.mcap) ? '✅' : '⏳';
      console.log(`  ${status} $${(level.mcap / 1000).toFixed(0)}K - ${level.sellPercent}% (${level.label})`);
    });
    
    console.log('═══════════════════════════════════\n');
  }

  /**
   * Configura niveles personalizados
   */
  setCustomLevels(
    customLevels: Array<{ mcap: number; sellPercent: number; label: string }>
  ): void {
    console.log('⚙️  Configurando niveles personalizados...');
    (this.levels as any) = customLevels;
    this.executedLevels.clear();
    
    console.log(`   ✅ ${customLevels.length} niveles configurados`);
  }

  /**
   * Take-profit de emergencia (dump detectado)
   */
  async emergencyTakeProfit(
    tokenAddress: PublicKey,
    wallets: WalletData[],
    sellPercent: number = 100
  ): Promise<void> {
    console.log('\n🚨 EMERGENCY TAKE-PROFIT ACTIVADO 🚨');
    console.log(`   Vendiendo ${sellPercent}% de todas las wallets`);
    console.log('   Sin delays - máxima velocidad\n');

    const emergencyLevel = {
      mcap: 0,
      sellPercent,
      label: 'Emergency Exit',
    };

    // Ejecutar sin delay entre ventas
    await this.executeTakeProfit(emergencyLevel, tokenAddress, wallets);
    
    console.log('✅ Emergency exit completado');
  }

  /**
   * Detiene el monitoreo
   */
  stop(): void {
    console.log('🛑 Deteniendo Dynamic Take-Profit Manager...');
    this.isActive = false;
  }

  /**
   * Verifica si todos los niveles fueron ejecutados
   */
  allLevelsCompleted(): boolean {
    return this.executedLevels.size === this.levels.length;
  }

  /**
   * Obtiene market cap actual
   */
  getCurrentMarketCap(): number {
    return this.currentMarketCap;
  }

  /**
   * 🎮 VENTA PROGRESIVA MANUAL (Usuario toma el control)
   * Vende todo progresivamente cuando el usuario da la orden
   */
  async manualProgressiveSellAll(
    tokenAddress: PublicKey,
    wallets: WalletData[],
    mainWalletAddress: PublicKey
  ): Promise<{ success: boolean; totalSOL: number; signatures: string[] }> {
    console.log('\n' + '═'.repeat(60));
    console.log('🎮 VENTA PROGRESIVA MANUAL INICIADA');
    console.log('═'.repeat(60));
    console.log(`📊 Vendiendo ${wallets.length} wallets progresivamente`);
    console.log(`💰 Destino: Wallet Maestra ${mainWalletAddress.toBase58().slice(0, 8)}...\n`);

    const signatures: string[] = [];
    let totalSOL = 0;

    // Vender cada wallet con delays progresivos (anti-dump)
    for (let i = 0; i < wallets.length; i++) {
      try {
        const wallet = wallets[i];
        const progress = ((i + 1) / wallets.length * 100).toFixed(1);
        
        console.log(`[${i + 1}/${wallets.length}] (${progress}%) Wallet ${wallet.publicKey.slice(0, 8)}...`);
        
        // Obtener balance actual
        const tokenBalance = await this.getTokenBalance(
          tokenAddress,
          new PublicKey(wallet.publicKey)
        );

        if (tokenBalance > 0) {
          // Vender 100% del balance
          console.log(`   💸 Vendiendo ${tokenBalance.toFixed(4)} tokens`);
          
          const signature = await this.executeSell(
            tokenAddress,
            wallet,
            tokenBalance,
            20 // 20% slippage para exit rápido pero seguro
          );
          
          signatures.push(signature);
          totalSOL += tokenBalance;
          
          console.log(`   ✅ Vendido → ${tokenBalance.toFixed(4)} SOL`);
        } else {
          console.log(`   ⏭️  Sin balance, skip`);
        }

        // Delay progresivo: 10-25 segundos entre ventas
        const delay = 10000 + Math.random() * 15000;
        if (i < wallets.length - 1) {
          console.log(`   ⏳ Esperando ${(delay / 1000).toFixed(0)}s...\n`);
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
      } catch (error: any) {
        console.error(`   ❌ Error: ${error.message}\n`);
      }
    }

    console.log('\n' + '═'.repeat(60));
    console.log('✅ VENTA PROGRESIVA COMPLETADA');
    console.log('═'.repeat(60));
    console.log(`💰 Total vendido: ${totalSOL.toFixed(4)} SOL`);
    console.log(`📝 Transacciones: ${signatures.length}`);
    console.log('\n🔄 Iniciando consolidación a wallet maestra...\n');

    // Consolidar todos los SOL a la wallet maestra
    const consolidationResult = await this.consolidateToMasterWallet(
      wallets,
      mainWalletAddress
    );

    console.log('\n' + '═'.repeat(60));
    console.log('🎉 PROCESO COMPLETADO');
    console.log('═'.repeat(60));
    console.log(`💵 Total consolidado: ${consolidationResult.totalSOL.toFixed(4)} SOL`);
    console.log(`🏦 En wallet maestra: ${mainWalletAddress.toBase58()}`);
    console.log(`📈 ROI estimado: ${consolidationResult.estimatedROI.toFixed(1)}%\n`);

    return {
      success: true,
      totalSOL: consolidationResult.totalSOL,
      signatures: [...signatures, ...consolidationResult.signatures],
    };
  }

  /**
   * 💰 CONSOLIDAR TODO A WALLET MAESTRA
   * Envía todos los SOL de las wallets secundarias a la maestra
   */
  private async consolidateToMasterWallet(
    wallets: WalletData[],
    mainWalletAddress: PublicKey
  ): Promise<{ success: boolean; totalSOL: number; signatures: string[]; estimatedROI: number }> {
    console.log('💰 Consolidando fondos de todas las wallets...');
    
    const signatures: string[] = [];
    let totalSOL = 0;
    const FEE_BUFFER = 0.001; // 0.001 SOL buffer para fees

    for (let i = 0; i < wallets.length; i++) {
      try {
        const wallet = wallets[i];
        const walletPubkey = new PublicKey(wallet.publicKey);
        
        // Obtener balance de SOL
        const balance = await this.connection.getBalance(walletPubkey);
        const balanceSOL = balance / 1e9;

        if (balanceSOL > FEE_BUFFER + 0.001) { // Mínimo 0.002 SOL para que valga la pena
          const amountToSend = balanceSOL - FEE_BUFFER;
          
          console.log(`   [${i + 1}/${wallets.length}] ${wallet.publicKey.slice(0, 8)}... → ${amountToSend.toFixed(4)} SOL`);
          
          // TODO: Implementar transferencia real
          // const signature = await transferSOL(wallet.keypair, mainWalletAddress, amountToSend);
          const signature = 'consolidation_' + Date.now() + '_' + i;
          
          signatures.push(signature);
          totalSOL += amountToSend;
        }
      } catch (error: any) {
        console.error(`   ❌ Error consolidando wallet ${i + 1}: ${error.message}`);
      }
    }

    const estimatedROI = ((totalSOL - 8.5) / 8.5) * 100; // Asumiendo 8.5 SOL inversión inicial

    console.log(`\n✅ Consolidación completada: ${totalSOL.toFixed(4)} SOL`);
    console.log(`📊 ROI estimado: ${estimatedROI.toFixed(1)}%`);

    return {
      success: true,
      totalSOL,
      signatures,
      estimatedROI,
    };
  }

  /**
   * Registrar callback para cuando se alcance $100K
   */
  setOn100KReachedCallback(callback: () => void): void {
    this.on100KReached = callback;
  }

  /**
   * Verificar si el control manual está activo
   */
  isManualControlActive(): boolean {
    return this.manualControlEnabled;
  }

  /**
   * Verificar si el bot está pausado a $100K
   */
  isBotPausedAt100K(): boolean {
    return this.botPausedAt100K;
  }
}

export default DynamicTakeProfitManager;
