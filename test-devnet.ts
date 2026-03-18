/**
 * SUITE DE TESTS COMPLETA PARA DEVNET
 * Tests exhaustivos antes de usar dinero real en mainnet
 */

import { Connection, PublicKey, Keypair, LAMPORTS_PER_SOL } from '@solana/web3.js';
import fs from 'fs';
import path from 'path';

// Colores para consola
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

interface TestResult {
  name: string;
  passed: boolean;
  duration: number;
  error?: string;
  details?: any;
}

class DevnetTestSuite {
  private connection: Connection;
  private results: TestResult[] = [];
  
  constructor() {
    this.connection = new Connection('https://api.devnet.solana.com', 'confirmed');
  }

  /**
   * TEST 1: Conectividad RPC
   */
  async testRPCConnectivity(): Promise<TestResult> {
    const startTime = Date.now();
    
    try {
      console.log(`\n${colors.cyan}[TEST 1]${colors.reset} Probando conectividad RPC...`);
      
      const version = await this.connection.getVersion();
      const slot = await this.connection.getSlot();
      const blockHeight = await this.connection.getBlockHeight();
      
      console.log(`  ✓ Versión Solana: ${version['solana-core']}`);
      console.log(`  ✓ Slot actual: ${slot}`);
      console.log(`  ✓ Block height: ${blockHeight}`);
      
      return {
        name: 'RPC Connectivity',
        passed: true,
        duration: Date.now() - startTime,
        details: { version, slot, blockHeight }
      };
    } catch (error: any) {
      return {
        name: 'RPC Connectivity',
        passed: false,
        duration: Date.now() - startTime,
        error: error.message
      };
    }
  }

  /**
   * TEST 2: Generación y verificación de wallets
   */
  async testWalletManagement(): Promise<TestResult> {
    const startTime = Date.now();
    
    try {
      console.log(`\n${colors.cyan}[TEST 2]${colors.reset} Probando gestión de wallets...`);
      
      // Generar wallets de prueba
      const testWallets = Array.from({ length: 5 }, () => Keypair.generate());
      
      console.log(`  ✓ Generadas ${testWallets.length} wallets de prueba`);
      
      // Verificar balances en paralelo
      const balances = await Promise.all(
        testWallets.map(wallet => this.connection.getBalance(wallet.publicKey))
      );
      
      console.log(`  ✓ Verificados ${balances.length} balances`);
      console.log(`  ℹ Balances: ${balances.map(b => `${b / LAMPORTS_PER_SOL} SOL`).join(', ')}`);
      
      // Guardar para tests posteriores
      const testWalletsData = testWallets.map((wallet, i) => ({
        id: i,
        publicKey: wallet.publicKey.toBase58(),
        privateKey: Buffer.from(wallet.secretKey).toString('base64'),
        balance: balances[i] / LAMPORTS_PER_SOL
      }));
      
      fs.writeFileSync(
        path.join(process.cwd(), 'test-wallets-devnet.json'),
        JSON.stringify(testWalletsData, null, 2)
      );
      
      console.log(`  ✓ Wallets guardadas en test-wallets-devnet.json`);
      
      return {
        name: 'Wallet Management',
        passed: true,
        duration: Date.now() - startTime,
        details: { wallets: testWalletsData.length, totalBalance: balances.reduce((a, b) => a + b, 0) / LAMPORTS_PER_SOL }
      };
    } catch (error: any) {
      return {
        name: 'Wallet Management',
        passed: false,
        duration: Date.now() - startTime,
        error: error.message
      };
    }
  }

  /**
   * TEST 3: Interacción con IA (Groq)
   */
  async testAIInteraction(): Promise<TestResult> {
    const startTime = Date.now();
    
    try {
      console.log(`\n${colors.cyan}[TEST 3]${colors.reset} Probando interacción con IA...`);
      
      const Groq = require('groq-sdk').default;
      const groq = new Groq({
        apiKey: process.env.GROQ_API_KEY || 'YOUR_GROQ_API_KEY_HERE'
      });
      
      const testPrompts = [
        'Generate a bullish comment about a new Solana token launch',
        'Create FOMO message for pump.fun token',
        'Write excitement about token graduation to Raydium'
      ];
      
      const responses = [];
      
      for (const prompt of testPrompts) {
        const startRequest = Date.now();
        
        const response = await groq.chat.completions.create({
          messages: [{ role: 'user', content: prompt }],
          model: 'llama-3.3-70b-versatile',
          temperature: 1.0,
          max_tokens: 100
        });
        
        const responseTime = Date.now() - startRequest;
        const content = response.choices[0]?.message?.content || '';
        
        responses.push({
          prompt,
          response: content.substring(0, 100),
          responseTime
        });
        
        console.log(`  ✓ Respuesta ${responses.length}: ${responseTime}ms`);
      }
      
      const avgResponseTime = responses.reduce((sum, r) => sum + r.responseTime, 0) / responses.length;
      
      console.log(`  ✓ Tiempo promedio de respuesta: ${avgResponseTime.toFixed(0)}ms`);
      console.log(`  ✓ Todas las respuestas son únicas: ${new Set(responses.map(r => r.response)).size === responses.length}`);
      
      return {
        name: 'AI Interaction',
        passed: true,
        duration: Date.now() - startTime,
        details: { avgResponseTime, totalRequests: responses.length }
      };
    } catch (error: any) {
      return {
        name: 'AI Interaction',
        passed: false,
        duration: Date.now() - startTime,
        error: error.message
      };
    }
  }

  /**
   * TEST 4: Solicitar SOL de faucet para tests
   */
  async testRequestDevnetSOL(): Promise<TestResult> {
    const startTime = Date.now();
    
    try {
      console.log(`\n${colors.cyan}[TEST 4]${colors.reset} Solicitando SOL de devnet faucet...`);
      
      // Cargar primera wallet de prueba
      const testWalletsData = JSON.parse(
        fs.readFileSync(path.join(process.cwd(), 'test-wallets-devnet.json'), 'utf-8')
      );
      
      const firstWallet = new PublicKey(testWalletsData[0].publicKey);
      
      console.log(`  ℹ Wallet: ${firstWallet.toBase58()}`);
      
      // Solicitar airdrop
      const airdropAmount = 2 * LAMPORTS_PER_SOL; // 2 SOL
      const signature = await this.connection.requestAirdrop(firstWallet, airdropAmount);
      
      console.log(`  ✓ Airdrop solicitado: ${signature}`);
      
      // Esperar confirmación
      await this.connection.confirmTransaction(signature);
      
      // Verificar balance
      const balance = await this.connection.getBalance(firstWallet);
      
      console.log(`  ✓ Balance después del airdrop: ${balance / LAMPORTS_PER_SOL} SOL`);
      
      return {
        name: 'Request Devnet SOL',
        passed: balance >= airdropAmount,
        duration: Date.now() - startTime,
        details: { wallet: firstWallet.toBase58(), balance: balance / LAMPORTS_PER_SOL }
      };
    } catch (error: any) {
      console.log(`  ${colors.yellow}⚠ Si falla, visita: https://faucet.solana.com/${colors.reset}`);
      return {
        name: 'Request Devnet SOL',
        passed: false,
        duration: Date.now() - startTime,
        error: error.message
      };
    }
  }

  /**
   * TEST 5: Performance de red
   */
  async testNetworkPerformance(): Promise<TestResult> {
    const startTime = Date.now();
    
    try {
      console.log(`\n${colors.cyan}[TEST 5]${colors.reset} Probando performance de red...`);
      
      const samples = await this.connection.getRecentPerformanceSamples(5);
      
      const avgTPS = samples.reduce((sum, sample) => {
        return sum + (sample.numTransactions / sample.samplePeriodSecs);
      }, 0) / samples.length;
      
      console.log(`  ✓ TPS promedio: ${avgTPS.toFixed(0)}`);
      console.log(`  ✓ Samples analizados: ${samples.length}`);
      
      // Determinar nivel de congestión
      let congestionLevel = 'low';
      if (avgTPS > 2000) congestionLevel = 'medium';
      if (avgTPS > 3000) congestionLevel = 'high';
      if (avgTPS > 4000) congestionLevel = 'critical';
      
      console.log(`  ℹ Nivel de congestión: ${congestionLevel}`);
      
      return {
        name: 'Network Performance',
        passed: true,
        duration: Date.now() - startTime,
        details: { avgTPS: avgTPS.toFixed(0), congestionLevel }
      };
    } catch (error: any) {
      return {
        name: 'Network Performance',
        passed: false,
        duration: Date.now() - startTime,
        error: error.message
      };
    }
  }

  /**
   * TEST 6: Simulación de transacción
   */
  async testTransactionSimulation(): Promise<TestResult> {
    const startTime = Date.now();
    
    try {
      console.log(`\n${colors.cyan}[TEST 6]${colors.reset} Probando simulación de transacción...`);
      
      // Cargar wallet de prueba
      const testWalletsData = JSON.parse(
        fs.readFileSync(path.join(process.cwd(), 'test-wallets-devnet.json'), 'utf-8')
      );
      
      const wallet = Keypair.fromSecretKey(
        Uint8Array.from(Buffer.from(testWalletsData[0].privateKey, 'base64'))
      );
      
      // Crear transacción simple (transferencia a sí mismo)
      const { Transaction, SystemProgram } = require('@solana/web3.js');
      
      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: wallet.publicKey,
          toPubkey: wallet.publicKey,
          lamports: 1000 // 0.000001 SOL
        })
      );
      
      const { blockhash } = await this.connection.getLatestBlockhash();
      transaction.recentBlockhash = blockhash;
      transaction.feePayer = wallet.publicKey;
      
      // Simular transacción
      const simulation = await this.connection.simulateTransaction(transaction);
      
      console.log(`  ✓ Simulación exitosa`);
      console.log(`  ✓ Error: ${simulation.value.err ? 'Sí' : 'No'}`);
      console.log(`  ✓ Logs: ${simulation.value.logs?.length || 0} entradas`);
      
      return {
        name: 'Transaction Simulation',
        passed: simulation.value.err === null,
        duration: Date.now() - startTime,
        details: { hasError: simulation.value.err !== null, logsCount: simulation.value.logs?.length }
      };
    } catch (error: any) {
      return {
        name: 'Transaction Simulation',
        passed: false,
        duration: Date.now() - startTime,
        error: error.message
      };
    }
  }

  /**
   * Ejecutar todos los tests
   */
  async runAllTests(): Promise<void> {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`${colors.blue}DEVNET TEST SUITE - ELITE BOT v3.0${colors.reset}`);
    console.log(`${'='.repeat(60)}`);
    
    const tests = [
      () => this.testRPCConnectivity(),
      () => this.testWalletManagement(),
      () => this.testAIInteraction(),
      () => this.testRequestDevnetSOL(),
      () => this.testNetworkPerformance(),
      () => this.testTransactionSimulation()
    ];
    
    for (const test of tests) {
      const result = await test();
      this.results.push(result);
      
      if (result.passed) {
        console.log(`${colors.green}✓ PASSED${colors.reset} - ${result.name} (${result.duration}ms)`);
      } else {
        console.log(`${colors.red}✗ FAILED${colors.reset} - ${result.name}: ${result.error}`);
      }
    }
    
    this.printSummary();
  }

  /**
   * Imprimir resumen
   */
  private printSummary(): void {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`${colors.blue}RESUMEN DE TESTS${colors.reset}`);
    console.log(`${'='.repeat(60)}`);
    
    const passed = this.results.filter(r => r.passed).length;
    const failed = this.results.filter(r => !r.passed).length;
    const total = this.results.length;
    const totalDuration = this.results.reduce((sum, r) => sum + r.duration, 0);
    
    console.log(`\nTests ejecutados: ${total}`);
    console.log(`${colors.green}Pasados: ${passed}${colors.reset}`);
    console.log(`${colors.red}Fallidos: ${failed}${colors.reset}`);
    console.log(`Tiempo total: ${(totalDuration / 1000).toFixed(2)}s`);
    
    if (failed === 0) {
      console.log(`\n${colors.green}✓ TODOS LOS TESTS PASARON${colors.reset}`);
      console.log(`${colors.cyan}✓ Sistema listo para pruebas en Devnet${colors.reset}`);
    } else {
      console.log(`\n${colors.red}✗ ALGUNOS TESTS FALLARON${colors.reset}`);
      console.log(`${colors.yellow}⚠ Corrige los errores antes de continuar${colors.reset}`);
    }
    
    console.log(`\n${colors.yellow}PRÓXIMOS PASOS:${colors.reset}`);
    console.log(`1. Si no tienes SOL de devnet, visita: ${colors.cyan}https://faucet.solana.com/${colors.reset}`);
    console.log(`2. Crea un token de prueba en: ${colors.cyan}https://pump.fun${colors.reset} (con Devnet)`);
    console.log(`3. Ejecuta: ${colors.cyan}npm run test:integration${colors.reset}`);
    console.log(`\n${'='.repeat(60)}\n`);
    
    // Guardar resultados
    fs.writeFileSync(
      path.join(process.cwd(), 'test-results-devnet.json'),
      JSON.stringify(this.results, null, 2)
    );
  }
}

// Ejecutar tests
async function main() {
  const suite = new DevnetTestSuite();
  await suite.runAllTests();
}

main().catch(console.error);
