/**
 * EJEMPLO DE USO REAL - Elite Bot Orchestrator
 * Script listo para usar en producción (después de probar en devnet)
 */

import { Connection, PublicKey, Keypair, LAMPORTS_PER_SOL } from '@solana/web3.js';
import EliteBotOrchestrator from '../modules/eliteBotOrchestrator';
import config from '../config/index';
import fs from 'fs';
import path from 'path';

// Configuración
const GROQ_API_KEY = process.env.GROQ_API_KEY || '';
const TOTAL_BUDGET_USD = 1700; // $1,700 USD
const SOL_PRICE_USD = 179; // Actualizar según precio actual
const TARGET_MINUTES = 45;

async function main() {
  console.log('\n╔══════════════════════════════════════════════════════════╗');
  console.log('║        PUMP.FUN ELITE BOT - EJECUCIÓN REAL              ║');
  console.log('╚══════════════════════════════════════════════════════════╝\n');

  // 1. Conectar a Solana
  console.log('🔌 Conectando a Solana...');
  const connection = new Connection((config as any).solanaRpcUrl || 'https://api.mainnet-beta.solana.com', 'confirmed');
  const version = await connection.getVersion();
  console.log(`✅ Conectado a Solana v${version['solana-core']}\n`);

  // 2. Cargar wallets
  console.log('💼 Cargando wallets...');
  const walletsPath = path.join(__dirname, '../data/wallets.json');
  const walletsData = JSON.parse(fs.readFileSync(walletsPath, 'utf-8'));
  
  if (walletsData.length < 20) {
    console.error('❌ Se requieren al menos 20 wallets. Ejecuta primero la generación de wallets.');
    process.exit(1);
  }

  console.log(`✅ ${walletsData.length} wallets cargadas\n`);

  // 3. Cargar wallet principal (primera wallet)
  const bs58 = require('bs58');
  const mainWallet = Keypair.fromSecretKey(bs58.decode(walletsData[0].privateKey));
  console.log(`👛 Wallet principal: ${mainWallet.publicKey.toString()}`);

  // Verificar balance
  const balance = await connection.getBalance(mainWallet.publicKey);
  const balanceSOL = balance / LAMPORTS_PER_SOL;
  console.log(`💰 Balance: ${balanceSOL.toFixed(4)} SOL\n`);

  // 4. Calcular presupuesto en SOL
  const totalBudgetSOL = TOTAL_BUDGET_USD / SOL_PRICE_USD;
  console.log('📊 Configuración del Presupuesto:');
  console.log(`   Total: $${TOTAL_BUDGET_USD} USD = ${totalBudgetSOL.toFixed(4)} SOL`);
  console.log(`   Trading (85%): ${(totalBudgetSOL * 0.85).toFixed(4)} SOL`);
  console.log(`   Reserva (15%): ${(totalBudgetSOL * 0.15).toFixed(4)} SOL\n`);

  if (balanceSOL < totalBudgetSOL) {
    console.error(`❌ Balance insuficiente. Se requieren ${totalBudgetSOL.toFixed(4)} SOL`);
    console.error(`   Faltantes: ${(totalBudgetSOL - balanceSOL).toFixed(4)} SOL`);
    process.exit(1);
  }

  // 5. Configurar Jito
  const jitoConfig = {
    blockEngineUrl: config.jitoBlockEngineUrl,
    tipAccount: new PublicKey(config.jitoTipAccount),
    minTip: 0.001,
    maxTip: 0.01,
  };

  console.log('⚡ Configuración de Jito:');
  console.log(`   Block Engine: ${jitoConfig.blockEngineUrl}`);
  console.log(`   Tip Account: ${jitoConfig.tipAccount.toString()}`);
  console.log(`   Rango de tips: ${jitoConfig.minTip} - ${jitoConfig.maxTip} SOL\n`);

  // 6. Obtener dirección del token (reemplazar con tu token)
  const TOKEN_ADDRESS = 'YOUR_TOKEN_ADDRESS_HERE'; // ⚠️ CAMBIAR ESTO
  
  if (TOKEN_ADDRESS === 'YOUR_TOKEN_ADDRESS_HERE') {
    console.error('❌ Debes especificar la dirección del token en TOKEN_ADDRESS');
    console.error('   Edita src/examples/elite-bot-example.ts y actualiza TOKEN_ADDRESS\n');
    process.exit(1);
  }

  const tokenAddress = new PublicKey(TOKEN_ADDRESS);
  console.log(`🎯 Token Target: ${tokenAddress.toString()}\n`);

  // 7. Inicializar Orquestador Elite
  console.log('🚀 Inicializando Elite Bot Orchestrator...\n');
  const orchestrator = new EliteBotOrchestrator(
    connection,
    GROQ_API_KEY,
    jitoConfig
  );

  // 8. Confirmar antes de ejecutar
  console.log('⚠️  ATENCIÓN: Estás a punto de ejecutar la estrategia completa');
  console.log('   Esto iniciará transacciones reales en la blockchain\n');
  console.log('   Presupuesto: $' + TOTAL_BUDGET_USD);
  console.log('   Tiempo objetivo: ' + TARGET_MINUTES + ' minutos');
  console.log('   Wallets: ' + walletsData.length);
  console.log('');

  // En producción, puedes agregar un prompt de confirmación
  // const readline = require('readline').createInterface({ input: process.stdin, output: process.stdout });
  // const answer = await new Promise(resolve => readline.question('¿Continuar? (yes/no): ', resolve));
  // if (answer !== 'yes') { console.log('Operación cancelada'); process.exit(0); }

  // 9. Ejecutar estrategia completa
  console.log('\n' + '='.repeat(60));
  console.log('🎬 INICIANDO EJECUCIÓN...');
  console.log('='.repeat(60) + '\n');

  const startTime = Date.now();

  try {
    const result = await orchestrator.executeFullStrategy(
      mainWallet,
      walletsData,
      totalBudgetSOL,
      tokenAddress
    );

    const executionTime = (Date.now() - startTime) / 60000;

    // 10. Mostrar reporte final
    console.log('\n' + orchestrator.generateReport(result));

    // 11. Guardar resultados
    const resultsPath = path.join(__dirname, '../results');
    if (!fs.existsSync(resultsPath)) {
      fs.mkdirSync(resultsPath);
    }

    const resultFile = path.join(
      resultsPath,
      `elite-bot-result-${Date.now()}.json`
    );

    fs.writeFileSync(
      resultFile,
      JSON.stringify(
        {
          timestamp: new Date().toISOString(),
          executionTime,
          budget: TOTAL_BUDGET_USD,
          result,
        },
        null,
        2
      )
    );

    console.log(`💾 Resultados guardados en: ${resultFile}\n`);

    if (result.success) {
      console.log('🎉 ¡ÉXITO! Token graduado exitosamente');
      console.log(`⏱️  Tiempo: ${executionTime.toFixed(2)} minutos`);
      console.log(`💰 ROI: ${result.finalROI.toFixed(2)}%`);
      console.log(`🚀 Ganancia: ${result.details.graduation.profitSOL.toFixed(4)} SOL\n`);
    } else {
      console.log('❌ La estrategia no se completó exitosamente');
      console.log('   Revisa los detalles en el archivo de resultados\n');
    }
  } catch (error) {
    console.error('\n❌ ERROR DURANTE LA EJECUCIÓN:', error);
    if (error instanceof Error) {
      console.error('\nStack trace:', error.stack);
    }
    process.exit(1);
  }
}

// Ejecutar
main().catch((error) => {
  console.error('Error fatal:', error);
  process.exit(1);
});
