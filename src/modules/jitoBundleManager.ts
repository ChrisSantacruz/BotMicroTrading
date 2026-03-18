import {
  Connection,
  Keypair,
  PublicKey,
  SystemProgram,
  TransactionMessage,
  VersionedTransaction,
  TransactionInstruction,
  AddressLookupTableAccount,
  LAMPORTS_PER_SOL,
  ComputeBudgetProgram,
} from '@solana/web3.js';
import axios from 'axios';
import config from '../config';
import { SimulationResult } from '../types';

/**
 * Gestor de Jito Bundles - Sistema profesional de ejecución
 * Envía múltiples transacciones en un solo bundle atómico
 */
export class JitoBundleManager {
  private connection: Connection;
  private jitoUrl: string;
  private jitoTipAccount: PublicKey;

  constructor(connection: Connection) {
    this.connection = connection;
    this.jitoUrl = config.jitoBlockEngineUrl;
    this.jitoTipAccount = new PublicKey(config.jitoTipAccount);
  }

  /**
   * Crea y envía un bundle completo a Jito
   * @param instructions - Array de instrucciones del bundle
   * @param signers - Array de signers para cada transacción
   * @param payer - Keypair que paga las fees
   * @param lookupTables - Address Lookup Tables (opcional)
   * @param tipLamports - Cantidad de tip para el validador
   * @returns Signature del bundle
   */
  async sendBundle(
    instructions: TransactionInstruction[][],
    signers: Keypair[][],
    payer: Keypair,
    lookupTables?: AddressLookupTableAccount[],
    tipLamports?: number
  ): Promise<string> {
    console.log('🚀 Preparando Jito Bundle...');

    const tip = tipLamports || config.jitoTipAmount * LAMPORTS_PER_SOL;

    // Obtener blockhash reciente
    const { blockhash } =
      await this.connection.getLatestBlockhash('finalized');

    // Crear transacciones versionadas
    const transactions: VersionedTransaction[] = [];

    for (let i = 0; i < instructions.length; i++) {
      const txInstructions = instructions[i];
      const txSigners = signers[i];

      // Añadir compute budget para prioridad
      const computeBudgetIx = ComputeBudgetProgram.setComputeUnitPrice({
        microLamports: config.priorityFeeLamports,
      });

      const allInstructions = [computeBudgetIx, ...txInstructions];

      // Si es la última transacción, añadir el tip de Jito
      if (i === instructions.length - 1) {
        const tipInstruction = SystemProgram.transfer({
          fromPubkey: payer.publicKey,
          toPubkey: this.jitoTipAccount,
          lamports: tip,
        });
        allInstructions.push(tipInstruction);
      }

      // Crear mensaje de transacción
      const messageV0 = new TransactionMessage({
        payerKey: txSigners[0].publicKey,
        recentBlockhash: blockhash,
        instructions: allInstructions,
      }).compileToV0Message(lookupTables);

      const transaction = new VersionedTransaction(messageV0);

      // Firmar con todos los signers necesarios
      transaction.sign(txSigners);

      transactions.push(transaction);
    }

    console.log(`📦 Bundle con ${transactions.length} transacciones preparado`);
    console.log(`💰 Tip: ${tip / LAMPORTS_PER_SOL} SOL`);

    // Simular todas las transacciones antes de enviar
    if (config.enableSimulation) {
      console.log('🧪 Simulando bundle...');
      const simulationResults = await this.simulateBundle(transactions);

      const failed = simulationResults.filter((r) => !r.success);
      if (failed.length > 0) {
        console.error('❌ Simulación falló:');
        failed.forEach((r, i) => {
          console.error(`  Tx ${i}: ${r.error}`);
        });
        throw new Error('Bundle simulation failed');
      }

      console.log('✅ Simulación exitosa');
    }

    // Enviar bundle a Jito
    const bundleId = await this.submitBundle(transactions);

    console.log(`✅ Bundle enviado: ${bundleId}`);

    return bundleId;
  }

  /**
   * 🚀 MEJORA 2026: Bundle "Invisible" Anti-Sniper
   * Distribuye compras en:
   * - 5 wallets grandes (0.3-0.5 SOL cada una)
   * - 10 wallets pequeñas (0.05-0.1 SOL cada una)
   * Todas distribuidas en los primeros 3 segundos para confundir snipers
   */
  async sendInvisibleBundle(
    tokenAddress: PublicKey,
    wallets: Keypair[],
    totalAmount: number,
    payer: Keypair,
    lookupTables?: AddressLookupTableAccount[]
  ): Promise<string> {
    console.log('👻 Preparando Bundle INVISIBLE Anti-Sniper...');

    if (wallets.length < 15) {
      throw new Error('Se requieren mínimo 15 wallets para Bundle Invisible');
    }

    // Distribución estratégica
    const whaleWallets = wallets.slice(0, 5); // 5 "whales"
    const retailWallets = wallets.slice(5, 15); // 10 "retail"

    // Calcular cantidades
    const whaleAmount = totalAmount * 0.65; // 65% en whales (5 wallets)
    const retailAmount = totalAmount * 0.35; // 35% en retail (10 wallets)

    const whaleAmounts = this.distributeAmount(whaleAmount, 5, 0.3, 0.5); // 0.3-0.5 SOL
    const retailAmounts = this.distributeAmount(retailAmount, 10, 0.05, 0.1); // 0.05-0.1 SOL

    console.log(`   🐋 Whales: 5 wallets, ${whaleAmount.toFixed(2)} SOL total`);
    console.log(`   🏪 Retail: 10 wallets, ${retailAmount.toFixed(2)} SOL total`);

    const instructions: TransactionInstruction[][] = [];
    const signers: Keypair[][] = [];

    // Construir instrucciones para cada wallet
    for (let i = 0; i < 5; i++) {
      const buyInstructions = await this.buildBuyInstructions(
        tokenAddress,
        whaleWallets[i],
        whaleAmounts[i]
      );
      instructions.push(buyInstructions);
      signers.push([whaleWallets[i]]);
    }

    for (let i = 0; i < 10; i++) {
      const buyInstructions = await this.buildBuyInstructions(
        tokenAddress,
        retailWallets[i],
        retailAmounts[i]
      );
      instructions.push(buyInstructions);
      signers.push([retailWallets[i]]);
    }

    console.log(`📦 Bundle Invisible: 15 transacciones (5 whales + 10 retail)`);
    console.log(`⏱️  Todas se ejecutarán en el mismo bloque (~400ms)`);

    // Enviar bundle normal (Jito garantiza atomicidad)
    return this.sendBundle(instructions, signers, payer, lookupTables);
  }

  /**
   * Distribuye una cantidad total en N partes con rango min-max
   */
  private distributeAmount(
    total: number,
    count: number,
    min: number,
    max: number
  ): number[] {
    const amounts: number[] = [];
    let remaining = total;

    for (let i = 0; i < count - 1; i++) {
      // Calcular cantidad dentro del rango
      const amount = min + Math.random() * (max - min);
      const clamped = Math.min(amount, remaining - (min * (count - i - 1)));
      amounts.push(parseFloat(clamped.toFixed(4)));
      remaining -= clamped;
    }

    // Última cantidad usa lo que queda
    amounts.push(parseFloat(remaining.toFixed(4)));

    return amounts;
  }

  /**
   * Construye instrucciones de compra para Pump.fun
   * (Placeholder - debe implementarse con SDK real de Pump.fun)
   */
  private async buildBuyInstructions(
    tokenAddress: PublicKey,
    buyer: Keypair,
    amount: number
  ): Promise<TransactionInstruction[]> {
    // TODO: Implementar con SDK de Pump.fun real
    // Por ahora retorna instrucción dummy
    console.log(`   🛒 Preparando compra: ${amount.toFixed(4)} SOL por wallet ${buyer.publicKey.toBase58().slice(0, 8)}...`);
    
    return [
      SystemProgram.transfer({
        fromPubkey: buyer.publicKey,
        toPubkey: tokenAddress,
        lamports: amount * LAMPORTS_PER_SOL,
      }),
    ];
  }

  /**
   * Simula un bundle completo
   * @param transactions - Transacciones a simular
   * @returns Resultados de simulación
   */
  async simulateBundle(
    transactions: VersionedTransaction[]
  ): Promise<SimulationResult[]> {
    const results: SimulationResult[] = [];

    for (const tx of transactions) {
      try {
        const simulation = await this.connection.simulateTransaction(tx, {
          commitment: 'processed',
        });

        if (simulation.value.err) {
          results.push({
            success: false,
            error: JSON.stringify(simulation.value.err),
            logs: simulation.value.logs || [],
          });
        } else {
          results.push({
            success: true,
            logs: simulation.value.logs || [],
            unitsConsumed: simulation.value.unitsConsumed,
          });
        }
      } catch (error: any) {
        results.push({
          success: false,
          error: error.message,
        });
      }
    }

    return results;
  }

  /**
   * Envía el bundle a Jito Block Engine
   * @param transactions - Transacciones del bundle
   * @returns Bundle ID
   */
  private async submitBundle(transactions: VersionedTransaction[]): Promise<string> {
    try {
      // Serializar transacciones
      const serializedTransactions = transactions.map((tx) =>
        Buffer.from(tx.serialize()).toString('base64')
      );

      // Enviar a Jito
      const response = await axios.post(
        `${this.jitoUrl}/api/v1/bundles`,
        {
          jsonrpc: '2.0',
          id: 1,
          method: 'sendBundle',
          params: [serializedTransactions],
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.data.error) {
        throw new Error(`Jito error: ${JSON.stringify(response.data.error)}`);
      }

      return response.data.result;
    } catch (error: any) {
      console.error('Error enviando bundle a Jito:', error.message);
      throw error;
    }
  }

  /**
   * Verifica el estado de un bundle
   * @param bundleId - ID del bundle
   * @returns Estado del bundle
   */
  async getBundleStatus(bundleId: string): Promise<any> {
    try {
      const response = await axios.post(
        `${this.jitoUrl}/api/v1/bundles`,
        {
          jsonrpc: '2.0',
          id: 1,
          method: 'getBundleStatuses',
          params: [[bundleId]],
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.data.error) {
        throw new Error(`Jito error: ${JSON.stringify(response.data.error)}`);
      }

      return response.data.result;
    } catch (error: any) {
      console.error('Error obteniendo estado del bundle:', error.message);
      throw error;
    }
  }

  /**
   * Crea un bundle optimizado para Pump.fun
   * Incluye: create_token + compras + tip
   * @param createTokenIx - Instrucción de creación de token
   * @param buyInstructions - Instrucciones de compra
   * @param buySigners - Signers para cada compra
   * @param payer - Keypair que paga
   * @param lookupTables - ALT opcionales
   * @returns Bundle ID
   */
  async createPumpfunBundle(
    createTokenIx: TransactionInstruction[],
    buyInstructions: TransactionInstruction[][],
    buySigners: Keypair[][],
    payer: Keypair,
    lookupTables?: AddressLookupTableAccount[]
  ): Promise<string> {
    console.log('🎯 Creando bundle Pump.fun optimizado...');

    // Estructura del bundle:
    // Tx 0: Crear token
    // Tx 1-N: Compras desde wallets
    // Última Tx incluye el tip de Jito

    const allInstructions: TransactionInstruction[][] = [
      createTokenIx,
      ...buyInstructions,
    ];

    const allSigners: Keypair[][] = [[payer], ...buySigners];

    return this.sendBundle(allInstructions, allSigners, payer, lookupTables);
  }

  /**
   * Calcula el tip óptimo basado en la congestión de la red
   * @returns Tip en lamports
   */
  async calculateOptimalTip(): Promise<number> {
    try {
      // Obtener recent performance samples
      const perfSamples = await this.connection.getRecentPerformanceSamples(10);

      if (perfSamples.length === 0) {
        return config.jitoTipAmount * LAMPORTS_PER_SOL;
      }

      // Calcular TPS promedio
      const avgTps =
        perfSamples.reduce((sum, sample) => sum + sample.numTransactions, 0) /
        perfSamples.length /
        perfSamples[0].samplePeriodSecs;

      // Tip base
      let tipMultiplier = 1;

      // Ajustar según congestión (TPS típico de Solana: 2000-4000)
      if (avgTps > 3500) {
        tipMultiplier = 2.5; // Alta congestión
      } else if (avgTps > 3000) {
        tipMultiplier = 2.0; // Congestión media
      } else if (avgTps > 2500) {
        tipMultiplier = 1.5; // Congestión baja
      }

      const tip = Math.floor(config.jitoTipAmount * LAMPORTS_PER_SOL * tipMultiplier);

      console.log(`📊 Tip calculado: ${tip / LAMPORTS_PER_SOL} SOL (TPS: ${avgTps.toFixed(0)})`);

      return tip;
    } catch (error) {
      console.error('Error calculando tip óptimo:', error);
      return config.jitoTipAmount * LAMPORTS_PER_SOL;
    }
  }

  /**
   * Espera a que un bundle sea confirmado
   * @param bundleId - ID del bundle
   * @param timeout - Timeout en ms
   * @returns true si fue confirmado
   */
  async waitForBundleConfirmation(bundleId: string, timeout: number = 60000): Promise<boolean> {
    const startTime = Date.now();
    const checkInterval = 2000; // Verificar cada 2 segundos

    while (Date.now() - startTime < timeout) {
      try {
        const status = await this.getBundleStatus(bundleId);

        if (status && status.value && status.value.length > 0) {
          const bundleStatus = status.value[0];

          if (bundleStatus.confirmation_status === 'confirmed' ||
              bundleStatus.confirmation_status === 'finalized') {
            console.log('✅ Bundle confirmado');
            return true;
          }

          if (bundleStatus.err) {
            console.error('❌ Bundle falló:', bundleStatus.err);
            return false;
          }
        }

        await this.sleep(checkInterval);
      } catch (error) {
        console.error('Error verificando bundle:', error);
        await this.sleep(checkInterval);
      }
    }

    console.error('⏰ Timeout esperando confirmación del bundle');
    return false;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
