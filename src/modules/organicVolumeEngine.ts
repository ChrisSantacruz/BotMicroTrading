import { Connection, PublicKey } from '@solana/web3.js';
import { WalletData } from '../types';

/**
 * Motor de Volumen Orgánico con Micro-Trading
 * Genera actividad que simula trading real y mantiene el token en trending
 */
export class OrganicVolumeEngine {
  private connection: Connection;
  private isRunning: boolean = false;

  constructor(connection: Connection) {
    this.connection = connection;
  }

  /**
   * Genera patrón de trading con Jitter (aleatorio)
   * @param walletCount - Número de wallets a usar
   * @param durationMinutes - Duración del micro-trading
   * @param baseAmount - Cantidad base en SOL
   */
  generateJitterPattern(
    walletCount: number,
    durationMinutes: number,
    baseAmount: number
  ): Array<{ wallet: number; action: 'buy' | 'sell'; amount: number; delay: number }> {
    const pattern: Array<{ wallet: number; action: 'buy' | 'sell'; amount: number; delay: number }> = [];
    const totalOperations = Math.floor(durationMinutes * 4); // 4 ops por minuto

    console.log(`📊 Generando patrón de ${totalOperations} operaciones en ${durationMinutes} minutos`);

    let currentTime = 0;
    for (let i = 0; i < totalOperations; i++) {
      const wallet = Math.floor(Math.random() * walletCount);
      const action = Math.random() > 0.55 ? 'buy' : 'sell'; // 55% buy, 45% sell
      
      // Cantidades variables: entre 0.5x y 2.5x el baseAmount
      const multiplier = 0.5 + Math.random() * 2;
      const amount = baseAmount * multiplier;
      
      // Delay entre 5 y 45 segundos
      const delay = 5000 + Math.floor(Math.random() * 40000);
      currentTime += delay;

      pattern.push({
        wallet,
        action,
        amount: parseFloat(amount.toFixed(4)),
        delay,
      });
    }

    return pattern;
  }

  /**
   * 🚀 MEJORA 2026: Genera "Micro-Bumps" para Trending Algorithm
   * Compras pequeñas y frecuentes (0.01-0.03 SOL) cada 15-45 segundos
   * Mantiene el token en sección "Trending" con actividad humana frenética
   */
  generateMicroBumpsPattern(
    walletCount: number,
    durationMinutes: number
  ): Array<{ wallet: number; action: 'buy' | 'sell'; amount: number; delay: number }> {
    const pattern: Array<{ wallet: number; action: 'buy' | 'sell'; amount: number; delay: number }> = [];
    
    // Alta frecuencia: 2-4 operaciones por minuto (120-240 en 60 min)
    const opsPerMinute = 2 + Math.random() * 2;
    const totalOperations = Math.floor(durationMinutes * opsPerMinute);

    console.log(`🎯 Generando ${totalOperations} Micro-Bumps en ${durationMinutes} minutos`);
    console.log(`   Frecuencia: ${opsPerMinute.toFixed(2)} ops/min (High-Frequency Trading)`);

    for (let i = 0; i < totalOperations; i++) {
      // Rotar wallets para simular múltiples compradores
      const wallet = i % walletCount;
      
      // 70% compras, 30% ventas pequeñas (más agresivo que v1)
      const action = Math.random() > 0.3 ? 'buy' : 'sell';
      
      // Cantidades MICRO: 0.01 - 0.03 SOL (simula retail investors)
      const amount = 0.01 + Math.random() * 0.02;
      
      // Delay CORTO: 15-45 segundos (crea sensación de FOMO)
      const delay = 15000 + Math.floor(Math.random() * 30000);

      pattern.push({
        wallet,
        action,
        amount: parseFloat(amount.toFixed(4)),
        delay,
      });
    }

    console.log(`   Rango de cantidades: 0.01-0.03 SOL (Micro-Retail Simulation)`);
    console.log(`   Rango de delays: 15-45 seg (High-Frequency)`);

    return pattern;
  }

  /**
   * Ejecuta micro-trading siguiendo un patrón
   */
  async executeMicroTrading(
    wallets: WalletData[],
    pattern: Array<{ wallet: number; action: 'buy' | 'sell'; amount: number; delay: number }>,
    tokenAddress: PublicKey
  ): Promise<void> {
    console.log('🎯 Iniciando micro-trading orgánico...');
    this.isRunning = true;

    for (let i = 0; i < pattern.length && this.isRunning; i++) {
      const operation = pattern[i];
      
      try {
        // Esperar el delay
        await new Promise(resolve => setTimeout(resolve, operation.delay));

        console.log(
          `${operation.action === 'buy' ? '🟢' : '🔴'} Wallet #${operation.wallet}: ${operation.action.toUpperCase()} ${operation.amount} SOL`
        );

        // Aquí iría la lógica real de compra/venta en Pump.fun
        // Por ahora simulamos
        await this.simulateTrade(operation, tokenAddress);

      } catch (error: any) {
        console.error(`❌ Error en operación #${i}:`, error.message);
      }
    }

    console.log('✅ Micro-trading completado');
    this.isRunning = false;
  }

  /**
   * 🚀 OPTIMIZACIÓN 2026: Detección de Resistencia
   * Si precio no sube en 5 min, aumenta compras a 85% temporalmente
   */
  private resistanceState = {
    lastPriceCheck: 0,
    lastPrice: 0,
    resistanceDetected: false,
    originalBuyRatio: 0.7,
  };

  detectResistance(currentPrice: number, currentTime: number): boolean {
    const timeSinceLastCheck = currentTime - this.resistanceState.lastPriceCheck;
    const fiveMinutes = 5 * 60 * 1000;

    if (timeSinceLastCheck >= fiveMinutes) {
      const priceChange = ((currentPrice - this.resistanceState.lastPrice) / this.resistanceState.lastPrice) * 100;
      
      if (priceChange < 2) { // Si subió menos de 2% en 5 min
        console.log('⚠️  RESISTENCIA DETECTADA');
        console.log(`   Precio subió solo ${priceChange.toFixed(2)}% en 5 min`);
        console.log(`   🔥 AUMENTANDO compras: 70% → 85% temporalmente`);
        this.resistanceState.resistanceDetected = true;
        return true;
      } else {
        if (this.resistanceState.resistanceDetected) {
          console.log('✅ Resistencia superada, volviendo a ratio normal 70/30');
        }
        this.resistanceState.resistanceDetected = false;
      }
      
      this.resistanceState.lastPriceCheck = currentTime;
      this.resistanceState.lastPrice = currentPrice;
    }

    return this.resistanceState.resistanceDetected;
  }

  getBuyRatioAdjusted(currentPrice: number): number {
    const isResistance = this.detectResistance(currentPrice, Date.now());
    return isResistance ? 0.85 : 0.70; // 85% si resistencia, 70% normal
  }

  /**
   * Monitoriza la curva de bonding y ajusta estrategia
   */
  async monitorBondingCurve(tokenAddress: PublicKey): Promise<{
    progress: number;
    volume24h: number;
    needsBoost: boolean;
  }> {
    try {
      // Aquí iría la lógica real de monitoreo de Pump.fun
      // Por ahora simulamos
      const progress = Math.random() * 100;
      const volume24h = Math.random() * 50000;
      const needsBoost = progress < 70 && volume24h < 10000;

      console.log(`📈 Progreso de curva: ${progress.toFixed(2)}%`);
      console.log(`💰 Volumen 24h: $${volume24h.toFixed(2)}`);
      
      if (needsBoost) {
        console.log('⚠️  Se requiere boost de volumen');
      }

      return { progress, volume24h, needsBoost };
    } catch (error: any) {
      console.error('❌ Error monitoreando curva:', error.message);
      return { progress: 0, volume24h: 0, needsBoost: true };
    }
  }

  /**
   * Ajusta agresividad según condiciones de mercado
   */
  calculateAggressiveness(
    currentProgress: number,
    targetTime: number,
    elapsedTime: number
  ): number {
    const expectedProgress = (elapsedTime / targetTime) * 100;
    const gap = expectedProgress - currentProgress;

    if (gap > 20) {
      console.log('🔥 Alta agresividad: Muy por debajo del objetivo');
      return 2.5; // Multiplicador
    } else if (gap > 10) {
      console.log('⚡ Agresividad media: Por debajo del objetivo');
      return 1.5;
    } else if (gap < -10) {
      console.log('❄️  Baja agresividad: Por encima del objetivo');
      return 0.7;
    }

    console.log('✅ Agresividad normal');
    return 1.0;
  }

  /**
   * Genera distribución de cantidades balanceada
   */
  balanceAmounts(totalAmount: number, operations: number): number[] {
    const amounts: number[] = [];
    let remaining = totalAmount;

    for (let i = 0; i < operations - 1; i++) {
      // Cada operación usa entre 5% y 15% del restante
      const percentage = 0.05 + Math.random() * 0.1;
      const amount = remaining * percentage;
      amounts.push(parseFloat(amount.toFixed(4)));
      remaining -= amount;
    }

    // Última operación usa lo que queda
    amounts.push(parseFloat(remaining.toFixed(4)));

    // Shuffle para aleatoriedad
    return amounts.sort(() => Math.random() - 0.5);
  }

  /**
   * Simula una operación de trading
   */
  private async simulateTrade(
    operation: { wallet: number; action: 'buy' | 'sell'; amount: number },
    tokenAddress: PublicKey
  ): Promise<void> {
    // En producción, aquí se ejecutaría la transacción real
    // usando el SDK de Pump.fun
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  /**
   * Detiene el micro-trading
   */
  stop(): void {
    console.log('🛑 Deteniendo micro-trading...');
    this.isRunning = false;
  }

  /**
   * Genera patrón inteligente basado en objetivo de graduación
   */
  generateSmartPattern(
    walletCount: number,
    targetMinutes: number,
    totalBudget: number,
    currentProgress: number
  ): Array<{ wallet: number; action: 'buy' | 'sell'; amount: number; delay: number }> {
    console.log('🧠 Generando patrón inteligente...');

    // Calcular operaciones necesarias según progreso restante
    const remainingProgress = 100 - currentProgress;
    const operationsNeeded = Math.ceil(remainingProgress / 2); // Aprox 2% por operación
    const avgDelay = (targetMinutes * 60 * 1000) / operationsNeeded;

    console.log(`   Progreso restante: ${remainingProgress.toFixed(2)}%`);
    console.log(`   Operaciones necesarias: ${operationsNeeded}`);
    console.log(`   Delay promedio: ${(avgDelay / 1000).toFixed(2)}s`);

    const pattern: Array<{ wallet: number; action: 'buy' | 'sell'; amount: number; delay: number }> = [];
    const amounts = this.balanceAmounts(totalBudget, operationsNeeded);

    for (let i = 0; i < operationsNeeded; i++) {
      // Usar diferentes wallets, priorizando las que menos han operado
      const wallet = i % walletCount;
      
      // Más compras que ventas (70/30)
      const action = Math.random() > 0.3 ? 'buy' : 'sell';
      
      // Delay con variación ±30%
      const variation = 0.7 + Math.random() * 0.6;
      const delay = Math.floor(avgDelay * variation);

      pattern.push({
        wallet,
        action,
        amount: amounts[i],
        delay,
      });
    }

    return pattern;
  }
}

export default OrganicVolumeEngine;
