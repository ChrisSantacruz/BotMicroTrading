import config from '../config';
import { SlippageConfig } from '../types';

/**
 * Calculadora de Slippage Dinámico
 * Ajusta el slippage basado en el tamaño de la operación
 */
export class DynamicSlippageCalculator {
  private config: SlippageConfig;

  constructor() {
    this.config = {
      baseSlippageBps: config.baseSlippageBps,
      maxSlippageBps: config.maxSlippageBps,
      multiplier: config.slippageMultiplier,
    };
  }

  /**
   * Calcula el slippage óptimo basado en el tamaño de la compra
   * @param amountSOL - Cantidad de SOL a comprar
   * @param tokenLiquidity - Liquidez del token (opcional)
   * @returns Slippage en bps
   */
  calculateSlippage(amountSOL: number, tokenLiquidity?: number): number {
    // Slippage base
    let slippageBps = this.config.baseSlippageBps;

    // Ajuste por tamaño de operación
    if (amountSOL > 10) {
      // Operaciones grandes (>10 SOL)
      slippageBps = Math.floor(slippageBps * 2);
    } else if (amountSOL > 5) {
      // Operaciones medianas (5-10 SOL)
      slippageBps = Math.floor(slippageBps * 1.5);
    } else if (amountSOL > 1) {
      // Operaciones pequeñas (1-5 SOL)
      slippageBps = Math.floor(slippageBps * 1.2);
    }

    // Ajuste por liquidez del token
    if (tokenLiquidity) {
      const liquidityRatio = amountSOL / tokenLiquidity;

      if (liquidityRatio > 0.1) {
        // Comprando más del 10% de la liquidez
        slippageBps = Math.floor(slippageBps * 3);
      } else if (liquidityRatio > 0.05) {
        // Comprando 5-10% de la liquidez
        slippageBps = Math.floor(slippageBps * 2);
      } else if (liquidityRatio > 0.02) {
        // Comprando 2-5% de la liquidez
        slippageBps = Math.floor(slippageBps * 1.5);
      }
    }

    // Aplicar multiplicador de configuración
    slippageBps = Math.floor(slippageBps * this.config.multiplier);

    // No exceder el máximo
    slippageBps = Math.min(slippageBps, this.config.maxSlippageBps);

    console.log(
      `💹 Slippage calculado: ${slippageBps} bps (${(slippageBps / 100).toFixed(2)}%) para ${amountSOL} SOL`
    );

    return slippageBps;
  }

  /**
   * Calcula el precio máximo aceptable considerando slippage
   * @param basePrice - Precio base
   * @param slippageBps - Slippage en bps
   * @returns Precio máximo
   */
  calculateMaxPrice(basePrice: number, slippageBps: number): number {
    return basePrice * (1 + slippageBps / 10000);
  }

  /**
   * Calcula el slippage para un bundle completo
   * @param totalAmountSOL - Capital total del bundle
   * @param walletCount - Número de wallets
   * @param tokenLiquidity - Liquidez del token
   * @returns Slippage recomendado
   */
  calculateBundleSlippage(
    totalAmountSOL: number,
    walletCount: number,
    tokenLiquidity?: number
  ): number {
    // Slippage por wallet individual
    const amountPerWallet = totalAmountSOL / walletCount;
    const individualSlippage = this.calculateSlippage(amountPerWallet, tokenLiquidity);

    // Factor de bundle: múltiples compras simultáneas aumentan el impacto
    const bundleFactor = 1 + Math.log10(walletCount) / 10; // Escala logarítmica

    const bundleSlippage = Math.floor(individualSlippage * bundleFactor);

    console.log(
      `📦 Slippage para bundle: ${bundleSlippage} bps (${walletCount} wallets, ${totalAmountSOL} SOL total)`
    );

    return Math.min(bundleSlippage, this.config.maxSlippageBps);
  }

  /**
   * Calcula el impacto estimado en el precio
   * @param amountSOL - Cantidad de SOL
   * @param tokenLiquidity - Liquidez del token
   * @returns Impacto en porcentaje
   */
  estimatePriceImpact(amountSOL: number, tokenLiquidity: number): number {
    if (!tokenLiquidity || tokenLiquidity === 0) {
      return 0;
    }

    // Fórmula simplificada de impacto de precio
    // Para un AMM con curva constante: priceImpact ≈ amountIn / (liquidity + amountIn)
    const impact = (amountSOL / (tokenLiquidity + amountSOL)) * 100;

    console.log(
      `💥 Impacto estimado en precio: ${impact.toFixed(2)}% (${amountSOL} SOL en ${tokenLiquidity} SOL liquidez)`
    );

    return impact;
  }

  /**
   * Sugiere distribución óptima de capital entre wallets
   * para minimizar slippage
   * @param totalAmountSOL - Capital total
   * @param walletCount - Número de wallets
   * @param tokenLiquidity - Liquidez del token
   * @returns Array con cantidad sugerida por wallet
   */
  optimizeDistribution(
    totalAmountSOL: number,
    walletCount: number,
    _tokenLiquidity?: number
  ): number[] {
    const distribution: number[] = [];
    let remaining = totalAmountSOL;

    // Estrategia: Primeras wallets con cantidades mayores,
    // últimas con cantidades menores para reducir impacto acumulativo
    for (let i = 0; i < walletCount; i++) {
      const weight = 1 - (i / walletCount) * 0.3; // Reducción progresiva del 30%
      const amount = (totalAmountSOL / walletCount) * weight;

      if (i === walletCount - 1) {
        // Última wallet recibe el remanente
        distribution.push(remaining);
      } else {
        distribution.push(amount);
        remaining -= amount;
      }
    }

    console.log('📊 Distribución optimizada:');
    distribution.forEach((amount, i) => {
      console.log(`  Wallet ${i + 1}: ${amount.toFixed(4)} SOL`);
    });

    return distribution;
  }

  /**
   * Valida que el slippage sea seguro para la operación
   * @param slippageBps - Slippage a validar
   * @param amountSOL - Cantidad de SOL
   * @returns true si es seguro
   */
  validateSlippage(slippageBps: number, amountSOL: number): boolean {
    // Advertencia para slippage muy alto
    if (slippageBps > 1000) {
      console.warn(
        `⚠️ ADVERTENCIA: Slippage muy alto (${slippageBps} bps = ${slippageBps / 100}%)`
      );

      if (amountSOL > 10 && slippageBps > 1500) {
        console.error(
          '❌ ERROR: Combinación peligrosa de alto monto y alto slippage'
        );
        return false;
      }
    }

    // Slippage mínimo para operaciones grandes
    if (amountSOL > 5 && slippageBps < 200) {
      console.warn(
        '⚠️ ADVERTENCIA: Slippage muy bajo para operación grande, puede fallar'
      );
    }

    return true;
  }

  /**
   * Actualiza la configuración de slippage
   * @param newConfig - Nueva configuración parcial
   */
  updateConfig(newConfig: Partial<SlippageConfig>): void {
    this.config = { ...this.config, ...newConfig };
    console.log('✅ Configuración de slippage actualizada:', this.config);
  }

  /**
   * Obtiene la configuración actual
   */
  getConfig(): SlippageConfig {
    return { ...this.config };
  }
}
