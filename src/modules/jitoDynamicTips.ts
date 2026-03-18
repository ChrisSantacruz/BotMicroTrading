import { Connection, PublicKey, Transaction } from '@solana/web3.js';
import axios from 'axios';

interface JitoDynamicConfig {
  blockEngineUrl: string;
  tipAccount: PublicKey;
  minTip: number;
  maxTip: number;
}

interface NetworkCongestion {
  tps: number;
  congestionLevel: 'low' | 'medium' | 'high' | 'critical';
  suggestedTip: number;
  multiplier: number;
}

/**
 * Extensión del Jito Bundle Manager con Tips Dinámicos
 * Ajusta automáticamente el tip según congestión de red
 */
export class JitoDynamicTips {
  private connection: Connection;
  private config: JitoDynamicConfig;

  constructor(connection: Connection, config: JitoDynamicConfig) {
    this.connection = connection;
    this.config = config;
  }

  /**
   * Analiza congestión de la red en tiempo real
   */
  async analyzeNetworkCongestion(): Promise<NetworkCongestion> {
    try {
      console.log('📊 Analizando congestión de la red...');

      const perfSamples = await this.connection.getRecentPerformanceSamples(5);
      const avgTPS = perfSamples.reduce(
        (sum, s) => sum + s.numTransactions / s.samplePeriodSecs,
        0
      ) / perfSamples.length;

      let congestionLevel: 'low' | 'medium' | 'high' | 'critical';
      let multiplier: number;

      if (avgTPS < 2000) {
        congestionLevel = 'low';
        multiplier = 1.0;
      } else if (avgTPS < 3000) {
        congestionLevel = 'medium';
        multiplier = 1.5;
      } else if (avgTPS < 4000) {
        congestionLevel = 'high';
        multiplier = 2.5;
      } else {
        congestionLevel = 'critical';
        multiplier = 3.5;
      }

      const suggestedTip = Math.min(
        this.config.minTip * multiplier,
        this.config.maxTip
      );

      console.log(`   TPS actual: ${Math.floor(avgTPS)}`);
      console.log(`   Nivel de congestión: ${congestionLevel.toUpperCase()}`);
      console.log(`   Multiplicador: ${multiplier}x`);
      console.log(`   Tip sugerido: ${suggestedTip} SOL`);

      return {
        tps: Math.floor(avgTPS),
        congestionLevel,
        suggestedTip,
        multiplier,
      };
    } catch (error: any) {
      console.error('❌ Error analizando congestión:', error.message);
      // Fallback a configuración media
      return {
        tps: 2500,
        congestionLevel: 'medium',
        suggestedTip: this.config.minTip * 1.5,
        multiplier: 1.5,
      };
    }
  }

  /**
   * Obtiene el tip óptimo según tiempo de ejecución crítico
   */
  async getOptimalTip(isCritical: boolean = false): Promise<number> {
    const congestion = await this.analyzeNetworkCongestion();

    if (isCritical) {
      // Para operaciones críticas (como graduación), usar tip máximo
      console.log('🔥 Operación CRÍTICA - Usando tip máximo');
      return this.config.maxTip;
    }

    return congestion.suggestedTip;
  }

  /**
   * 🚀 OPTIMIZACIÓN 2026: Tips Variables para Bundle
   * Genera tip diferente para cada TX del bundle, evitando patrones detectables
   */
  generateVariableTips(bundleSize: number, isCritical: boolean = false): number[] {
    const tips: number[] = [];
    const baseTip = isCritical ? this.config.maxTip : this.config.minTip;
    
    console.log(`💰 Generando ${bundleSize} tips variables (anti-patrón)`);
    
    for (let i = 0; i < bundleSize; i++) {
      // Variación: ±30% del base tip
      const variation = 0.7 + Math.random() * 0.6; // 0.7x - 1.3x
      const tip = parseFloat((baseTip * variation).toFixed(6));
      tips.push(tip);
    }
    
    console.log(`   Rango: ${Math.min(...tips).toFixed(6)} - ${Math.max(...tips).toFixed(6)} SOL`);
    console.log(`   Promedio: ${(tips.reduce((a,b) => a+b, 0) / tips.length).toFixed(6)} SOL`);
    
    return tips;
  }

  /**
   * Calcula tip basado en prioridad personalizada
   */
  calculateCustomTip(
    priorityLevel: 1 | 2 | 3 | 4 | 5,
    currentTPS: number
  ): number {
    // Prioridad 1 = mínima, 5 = máxima
    const baseTip = this.config.minTip;
    const maxTip = this.config.maxTip;

    // Factor de prioridad
    const priorityMultiplier = priorityLevel / 3;

    // Factor de TPS
    let tpsMultiplier = 1.0;
    if (currentTPS > 4000) tpsMultiplier = 2.0;
    else if (currentTPS > 3000) tpsMultiplier = 1.5;
    else if (currentTPS > 2000) tpsMultiplier = 1.2;

    const calculatedTip = baseTip * priorityMultiplier * tpsMultiplier;

    return Math.min(calculatedTip, maxTip);
  }

  /**
   * Monitorea la red y ajusta tips en tiempo real
   */
  async monitorAndAdjust(
    intervalSeconds: number = 30,
    callback: (congestion: NetworkCongestion) => void
  ): Promise<void> {
    console.log(`🔄 Monitoreando red cada ${intervalSeconds} segundos...`);

    setInterval(async () => {
      const congestion = await this.analyzeNetworkCongestion();
      callback(congestion);
    }, intervalSeconds * 1000);
  }

  /**
   * Verifica si vale la pena ejecutar transacción ahora
   */
  async shouldExecuteNow(
    urgency: 'low' | 'medium' | 'high'
  ): Promise<{ execute: boolean; reason: string; waitMinutes?: number }> {
    const congestion = await this.analyzeNetworkCongestion();

    if (urgency === 'high') {
      return {
        execute: true,
        reason: 'Alta urgencia - ejecutar inmediatamente',
      };
    }

    if (congestion.congestionLevel === 'critical' && urgency === 'low') {
      return {
        execute: false,
        reason: 'Red en congestión crítica - esperar',
        waitMinutes: 5,
      };
    }

    if (congestion.congestionLevel === 'high' && urgency === 'medium') {
      return {
        execute: true,
        reason: 'Congestión alta pero urgencia media - proceder con tip alto',
      };
    }

    return {
      execute: true,
      reason: 'Condiciones normales de red',
    };
  }

  /**
   * Estima costo total de bundle según congestión
   */
  async estimateBundleCost(
    transactionCount: number,
    isCritical: boolean = false
  ): Promise<{
    tipCost: number;
    feeCost: number;
    totalCost: number;
    congestionLevel: string;
  }> {
    console.log(`💰 Estimando costo de bundle (${transactionCount} txs)...`);

    const congestion = await this.analyzeNetworkCongestion();
    const tip = isCritical ? this.config.maxTip : congestion.suggestedTip;
    const feePerTx = 0.000005; // 5000 lamports por tx
    const feeCost = feePerTx * transactionCount;
    const totalCost = tip + feeCost;

    console.log(`   Tip: ${tip} SOL`);
    console.log(`   Fees: ${feeCost} SOL`);
    console.log(`   Total: ${totalCost} SOL`);

    return {
      tipCost: tip,
      feeCost,
      totalCost,
      congestionLevel: congestion.congestionLevel,
    };
  }

  /**
   * Compara costos entre ejecución normal y Jito
   */
  async compareExecutionCosts(transactionCount: number): Promise<{
    normal: number;
    jito: number;
    savings: number;
    recommendation: string;
  }> {
    const jitoEstimate = await this.estimateBundleCost(transactionCount, false);
    const normalCost = 0.000005 * transactionCount; // Sin tip, solo fees

    const savings = normalCost - jitoEstimate.totalCost;

    let recommendation: string;
    if (savings > 0) {
      recommendation = 'Ejecución normal es más barata';
    } else if (Math.abs(savings) < 0.001) {
      recommendation = 'Costos similares - Jito ofrece mejor velocidad';
    } else {
      recommendation = 'Jito vale la pena por garantía de ejecución';
    }

    console.log('\n📊 Comparación de Costos:');
    console.log(`   Normal: ${normalCost.toFixed(6)} SOL`);
    console.log(`   Jito: ${jitoEstimate.totalCost.toFixed(6)} SOL`);
    console.log(`   Diferencia: ${Math.abs(savings).toFixed(6)} SOL`);
    console.log(`   Recomendación: ${recommendation}`);

    return {
      normal: normalCost,
      jito: jitoEstimate.totalCost,
      savings,
      recommendation,
    };
  }

  /**
   * Obtiene historial de tips exitosos
   */
  getTipHistory(): Array<{ timestamp: number; tip: number; tps: number; success: boolean }> {
    // En producción, esto vendría de una base de datos
    // Por ahora retornamos datos simulados
    return [
      { timestamp: Date.now() - 60000, tip: 0.001, tps: 2800, success: true },
      { timestamp: Date.now() - 120000, tip: 0.0015, tps: 3200, success: true },
      { timestamp: Date.now() - 180000, tip: 0.002, tps: 3800, success: true },
    ];
  }

  /**
   * Recomienda tip basado en historial
   */
  recommendTipFromHistory(): number {
    const history = this.getTipHistory();
    const successfulTips = history.filter(h => h.success).map(h => h.tip);
    
    if (successfulTips.length === 0) {
      return this.config.minTip;
    }

    const avgSuccessfulTip = successfulTips.reduce((a, b) => a + b, 0) / successfulTips.length;
    return Math.min(avgSuccessfulTip * 1.1, this.config.maxTip); // 10% más que el promedio
  }
}

export default JitoDynamicTips;
