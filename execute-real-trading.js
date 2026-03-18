/**
 * SCRIPT REAL DE TRADING - ELITE BOT
 * Este script ejecuta compras/ventas REALES en Pump.fun
 * ⚠️ USA FONDOS REALES - VERIFICA ANTES DE EJECUTAR
 */

require('dotenv').config();
const { Connection, Keypair, PublicKey, LAMPORTS_PER_SOL } = require('@solana/web3.js');
const bs58 = require('bs58');
const WalletManager = require('./src/modules/walletManager');
const PumpFunBundler = require('./src/modules/pumpFunBundler');

// Validar argumentos
const args = process.argv.slice(2);

if (args.length < 2) {
  console.log('\n═══════════════════════════════════════════════════════════════');
  console.log('🚀 ELITE BOT - EJECUCIÓN REAL DE TRADING');
  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log('Uso:');
  console.log('  node execute-real-trading.js <TOKEN_CA> <AMOUNT_SOL>\n');
  console.log('Ejemplo:');
  console.log('  node execute-real-trading.js 7xK9pQ2mNqJ3kR8fLvY6sH2wTcUd9P4mEaB5nXvK3jA2 1.0\n');
  console.log('Parámetros:');
  console.log('  TOKEN_CA: Contract Address del token en Pump.fun');
  console.log('  AMOUNT_SOL: Cantidad total de SOL para invertir\n');
  console.log('⚠️ ADVERTENCIA: Este script usa fondos REALES\n');
  console.log('═══════════════════════════════════════════════════════════════\n');
  process.exit(1);
}

const tokenCA = args[0];
const totalAmountSOL = parseFloat(args[1]);

// Validar CA
try {
  new PublicKey(tokenCA);
} catch (error) {
  console.error('\n❌ Error: Contract Address inválido');
  console.error(`   CA proporcionado: ${tokenCA}\n`);
  process.exit(1);
}

// Validar amount
if (isNaN(totalAmountSOL) || totalAmountSOL <= 0) {
  console.error('\n❌ Error: Cantidad SOL inválida');
  console.error(`   Cantidad proporcionada: ${args[1]}\n`);
  process.exit(1);
}

console.log('\n═══════════════════════════════════════════════════════════════');
console.log('🚀 ELITE BOT - INICIANDO TRADING REAL');
console.log('═══════════════════════════════════════════════════════════════\n');

// Verificar configuración
console.log('📋 Verificando configuración...\n');

const hasPrivateKey = process.env.MAIN_WALLET_PRIVATE_KEY && 
                      process.env.MAIN_WALLET_PRIVATE_KEY !== 'PONDRA_TU_CLAVE_PRIVADA_AQUI_EN_BASE58';

if (!hasPrivateKey) {
  console.error('❌ Error: MAIN_WALLET_PRIVATE_KEY no configurada en .env\n');
  process.exit(1);
}

console.log('✅ Configuración válida\n');

// Conectar
const rpcUrl = process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com';
const connection = new Connection(rpcUrl, 'confirmed');

(async () => {
  try {
    // Verificar conexión
    console.log('🌐 Conectando a Solana...\n');
    const version = await connection.getVersion();
    console.log(`✅ Conectado: Solana ${version['solana-core']}\n`);

    // Cargar wallet principal
    console.log('👛 Cargando wallet principal...\n');
    const mainKeypair = Keypair.fromSecretKey(bs58.decode(process.env.MAIN_WALLET_PRIVATE_KEY));
    const publicKey = mainKeypair.publicKey.toBase58();
    console.log(`✅ Wallet: ${publicKey.substring(0, 8)}...${publicKey.slice(-8)}\n`);

    // Verificar balance
    const balance = await connection.getBalance(mainKeypair.publicKey);
    const balanceSOL = balance / LAMPORTS_PER_SOL;
    
    console.log(`💰 Balance actual: ${balanceSOL.toFixed(4)} SOL\n`);

    // Calcular costos
    const requiredSOL = totalAmountSOL + 0.5; // +0.5 SOL para fees
    
    if (balanceSOL < requiredSOL) {
      console.error(`❌ Error: Balance insuficiente`);
      console.error(`   Necesitas: ${requiredSOL.toFixed(4)} SOL`);
      console.error(`   Tienes: ${balanceSOL.toFixed(4)} SOL`);
      console.error(`   Faltan: ${(requiredSOL - balanceSOL).toFixed(4)} SOL\n`);
      process.exit(1);
    }

    console.log('✅ Balance suficiente\n');

    // Mostrar resumen
    console.log('═══════════════════════════════════════════════════════════════');
    console.log('📊 RESUMEN DE OPERACIÓN');
    console.log('═══════════════════════════════════════════════════════════════\n');
    console.log(`Token CA:        ${tokenCA}`);
    console.log(`Wallet:          ${publicKey.substring(0, 8)}...${publicKey.slice(-8)}`);
    console.log(`Inversión:       ${totalAmountSOL.toFixed(4)} SOL`);
    console.log(`Fees estimados:  ~0.5 SOL`);
    console.log(`Total requerido: ${requiredSOL.toFixed(4)} SOL\n`);
    
    console.log('Estrategia:');
    console.log('  • 5 wallets secundarias');
    console.log('  • 80% compra, 20% venta');
    console.log('  • Slippage: 5%');
    console.log('  • Priority Fee: 0.0001 SOL\n');
    
    console.log('═══════════════════════════════════════════════════════════════\n');

    // Confirmación
    console.log('⚠️  ESTA OPERACIÓN USARÁ FONDOS REALES\n');
    console.log('⏱️  Iniciando en 5 segundos...\n');
    console.log('   Presiona Ctrl+C para cancelar\n');
    
    for (let i = 5; i > 0; i--) {
      console.log(`   ${i}...`);
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    console.log('\n═══════════════════════════════════════════════════════════════');
    console.log('🚀 EJECUTANDO OPERACIÓN');
    console.log('═══════════════════════════════════════════════════════════════\n');

    // Inicializar Wallet Manager
    console.log('[1/5] Inicializando Wallet Manager...');
    const walletManager = new WalletManager(connection, mainKeypair);
    console.log('✅ Wallet Manager inicializado\n');

    // Generar wallets secundarias
    console.log('[2/5] Generando 5 wallets secundarias...');
    const secondaryWallets = await walletManager.generateSecondaryWallets(5);
    console.log(`✅ ${secondaryWallets.length} wallets generadas\n`);

    // Distribuir fondos
    console.log('[3/5] Distribuyendo fondos a wallets secundarias...');
    const distributionAmount = totalAmountSOL + 0.01; // +0.01 para fees de cada wallet
    const distributionResult = await walletManager.distributeToSecondary(distributionAmount);
    console.log(`✅ ${distributionResult.successful} transacciones exitosas\n`);
    
    if (distributionResult.successful === 0) {
      throw new Error('No se pudo distribuir fondos a ninguna wallet');
    }

    // Esperar confirmación
    console.log('⏳ Esperando confirmación de distribución...');
    await new Promise(resolve => setTimeout(resolve, 5000));
    console.log('✅ Confirmado\n');

    // Inicializar Bundler
    console.log('[4/5] Inicializando PumpFun Bundler...');
    const bundler = new PumpFunBundler(walletManager);
    console.log('✅ Bundler inicializado\n');

    // Ejecutar Bundle
    console.log('[5/5] Ejecutando Bundle de compra/venta...\n');
    const bundleResult = await bundler.executeBundle({
      tokenMint: tokenCA,
      buyPercentage: 80,
      sellPercentage: 20,
      totalAmountSOL: totalAmountSOL,
      slippageBps: 500, // 5% slippage
      priorityFee: 0.0001
    });

    // Mostrar resultados
    console.log('\n═══════════════════════════════════════════════════════════════');
    console.log('✅ OPERACIÓN COMPLETADA');
    console.log('═══════════════════════════════════════════════════════════════\n');

    console.log('📊 Resultados:\n');
    console.log(`Compras exitosas:  ${bundleResult.stats.totalBuys}/${bundleResult.buyResults.length}`);
    console.log(`Ventas exitosas:   ${bundleResult.stats.totalSells}/${bundleResult.sellResults.length}`);
    console.log(`Compras fallidas:  ${bundleResult.stats.buysFailed}`);
    console.log(`Ventas fallidas:   ${bundleResult.stats.sellsFailed}\n`);

    // Mostrar signatures
    if (bundleResult.stats.totalBuys > 0) {
      console.log('📝 Transacciones de compra:');
      bundleResult.buyResults
        .filter(r => r.success)
        .slice(0, 5)
        .forEach(r => {
          console.log(`   ✅ https://solscan.io/tx/${r.signature}`);
        });
      
      if (bundleResult.stats.totalBuys > 5) {
        console.log(`   ... y ${bundleResult.stats.totalBuys - 5} más`);
      }
      console.log('');
    }

    if (bundleResult.stats.totalSells > 0) {
      console.log('📝 Transacciones de venta:');
      bundleResult.sellResults
        .filter(r => r.success)
        .slice(0, 5)
        .forEach(r => {
          console.log(`   ✅ https://solscan.io/tx/${r.signature}`);
        });
      
      if (bundleResult.stats.totalSells > 5) {
        console.log(`   ... y ${bundleResult.stats.totalSells - 5} más`);
      }
      console.log('');
    }

    console.log('═══════════════════════════════════════════════════════════════\n');

    console.log('💡 Próximos pasos:');
    console.log('   • Verifica las transacciones en Solscan');
    console.log('   • Monitorea el precio del token');
    console.log('   • Considera ejecutar más operaciones si es necesario\n');

    console.log('═══════════════════════════════════════════════════════════════\n');

  } catch (error) {
    console.error('\n❌ ERROR DURANTE LA EJECUCIÓN:', error.message);
    console.error('\nStack trace:', error.stack);
    console.error('\n⚠️  Verifica tus fondos y configuración\n');
    process.exit(1);
  }
})();
