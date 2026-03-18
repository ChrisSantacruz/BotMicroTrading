/**
 * MICROTRADING BOT - PUMP.FUN
 * Genera volumen orgánico con compras y ventas repetidas
 */

require('dotenv').config();
const { Connection, PublicKey } = require('@solana/web3.js');
const fs = require('fs');
const { buyToken, sellToken } = require('./pumpportal-api');

const TOKEN_CA = '5yQ8sYpD4FEQeaeHZnhnxFPSdn7Npk8vJ3G1ZDihpump';
const WALLETS_FILE = 'wallets-strategy-1768526434417.json';

const log = (m, c) => console.log(`\x1b[${c==='g'?32:c==='c'?36:c==='y'?33:c==='r'?31:0}m${m}\x1b[0m`);
const delay = ms => new Promise(r => setTimeout(r, ms));

/**
 * Ejecutar una ronda de microtrading
 */
async function microtradingRound(wallet, walletIndex, tokenCA, connection, roundNumber) {
  try {
    const shortAddr = wallet.publicKey.substring(0, 10);
    
    // 1. COMPRA
    log(`\n[W${walletIndex}] ${shortAddr}... | Ronda ${roundNumber}`, 'c');
    
    const balance = await connection.getBalance(new PublicKey(wallet.publicKey)) / 1e9;
    
    if (balance < 0.02) {
      log(`  ⏭️  Balance bajo (${balance.toFixed(4)} SOL)`, 'r');
      return { success: false, reason: 'low_balance' };
    }
    
    // Comprar entre 0.01-0.05 SOL
    const buyAmount = 0.01 + (Math.random() * 0.04);
    const finalBuyAmount = Math.min(buyAmount, balance * 0.30);
    
    log(`  📈 COMPRA: ${finalBuyAmount.toFixed(4)} SOL`, 'g');
    
    const buyResult = await buyToken(wallet, tokenCA, finalBuyAmount, connection, {
      slippage: 15,
      priorityFee: 0.0005,
      maxRetries: 2
    });
    
    log(`     ✅ ${buyResult.signature.substring(0, 16)}...`, 'g');
    
    // Delay entre compra y venta: 10-30 segundos
    const delayBetween = 10 + Math.random() * 20;
    log(`  ⏳ Esperando ${delayBetween.toFixed(1)}s...`, 'y');
    await delay(delayBetween * 1000);
    
    // 2. VENTA PARCIAL (30-60% de lo comprado)
    const sellPercentage = 30 + Math.floor(Math.random() * 31); // 30-60%
    
    log(`  📉 VENTA: ${sellPercentage}%`, 'r');
    
    const sellResult = await sellToken(wallet, tokenCA, `${sellPercentage}%`, connection, {
      slippage: 15,
      priorityFee: 0.0005,
      maxRetries: 2
    });
    
    log(`     ✅ ${sellResult.signature.substring(0, 16)}...`, 'r');
    
    return { success: true, buyAmount: finalBuyAmount, sellPercentage };
    
  } catch (error) {
    log(`  ❌ ${error.message.substring(0, 60)}...`, 'r');
    return { success: false, reason: 'error' };
  }
}

/**
 * Ciclo continuo de microtrading
 */
async function continuousMicrotrading(wallets, tokenCA, connection, cycles = 5) {
  log('\n🔄 MICROTRADING CONTINUO\n', 'c');
  log('═══════════════════════════════════════════════════', 'c');
  log(`Wallets activas: ${wallets.length}`, 'y');
  log(`Ciclos por wallet: ${cycles}`, 'y');
  log(`Total operaciones: ${wallets.length * cycles * 2} (compra + venta)`, 'y');
  log('═══════════════════════════════════════════════════\n', 'c');
  
  let stats = {
    totalBuys: 0,
    totalSells: 0,
    totalVolume: 0,
    successfulRounds: 0
  };
  
  // Ejecutar ciclos
  for (let cycle = 1; cycle <= cycles; cycle++) {
    log(`\n🔥 CICLO ${cycle}/${cycles}`, 'y');
    log('─────────────────────────────────────────────────\n', 'y');
    
    // Cada wallet hace su ronda
    for (let i = 0; i < wallets.length; i++) {
      const wallet = wallets[i];
      
      const result = await microtradingRound(wallet, i + 1, tokenCA, connection, cycle);
      
      if (result.success) {
        stats.totalBuys++;
        stats.totalSells++;
        stats.totalVolume += result.buyAmount;
        stats.successfulRounds++;
      }
      
      // Delay entre wallets: 5-15 segundos
      if (i < wallets.length - 1) {
        const delayBetweenWallets = 5 + Math.random() * 10;
        log(`  💤 ${delayBetweenWallets.toFixed(1)}s\n`, 'y');
        await delay(delayBetweenWallets * 1000);
      }
    }
    
    // Delay entre ciclos
    if (cycle < cycles) {
      log(`\n⏸️  Pausa entre ciclos: 30s\n`, 'c');
      await delay(30000);
    }
  }
  
  return stats;
}

/**
 * Microtrading escalonado: wallets se turnan
 */
async function rotatingMicrotrading(wallets, tokenCA, connection, duration = 300) {
  log('\n♻️  MICROTRADING ROTATIVO\n', 'c');
  log('═══════════════════════════════════════════════════', 'c');
  log(`Duración: ${duration / 60} minutos`, 'y');
  log(`Wallets rotando: ${wallets.length}`, 'y');
  log('═══════════════════════════════════════════════════\n', 'c');
  
  const startTime = Date.now();
  const endTime = startTime + (duration * 1000);
  
  let stats = {
    totalOperations: 0,
    totalVolume: 0
  };
  
  let walletIndex = 0;
  let roundNumber = 0;
  
  while (Date.now() < endTime) {
    roundNumber++;
    const wallet = wallets[walletIndex];
    
    const result = await microtradingRound(wallet, walletIndex + 1, tokenCA, connection, roundNumber);
    
    if (result.success) {
      stats.totalOperations += 2;
      stats.totalVolume += result.buyAmount;
    }
    
    // Siguiente wallet
    walletIndex = (walletIndex + 1) % wallets.length;
    
    // Delay entre operaciones: 15-30s
    const timeRemaining = (endTime - Date.now()) / 1000;
    log(`\n⏱️  Tiempo restante: ${(timeRemaining / 60).toFixed(1)} min`, 'c');
    
    if (Date.now() < endTime) {
      const delaySeconds = 15 + Math.random() * 15;
      await delay(delaySeconds * 1000);
    }
  }
  
  return stats;
}

async function main() {
  console.clear();
  log('\n🎯 MICROTRADING BOT - GENERADOR DE VOLUMEN\n', 'c');
  
  const wallets = JSON.parse(fs.readFileSync(WALLETS_FILE));
  const connection = new Connection(process.env.SOLANA_RPC_URL, 'confirmed');
  
  // Usar wallets con balance suficiente (retail 6-15)
  const activeWallets = wallets.slice(5, 15);
  
  log('ESTRATEGIAS DISPONIBLES:\n', 'y');
  log('1. Ciclos Continuos (5 ciclos, todas las wallets)', 'c');
  log('2. Rotativo (5 minutos, wallets por turnos)', 'c');
  log('3. Intensivo (10 ciclos, máximo volumen)', 'c');
  log('4. Suave (3 ciclos, delays largos)\n', 'c');
  
  const mode = process.argv[2] || '1';
  
  let stats;
  
  switch(mode) {
    case '1':
      log('🔄 MODO: CICLOS CONTINUOS\n', 'g');
      stats = await continuousMicrotrading(activeWallets, TOKEN_CA, connection, 5);
      break;
      
    case '2':
      log('♻️  MODO: ROTATIVO\n', 'g');
      stats = await rotatingMicrotrading(activeWallets, TOKEN_CA, connection, 300);
      break;
      
    case '3':
      log('🔥 MODO: INTENSIVO\n', 'g');
      stats = await continuousMicrotrading(activeWallets, TOKEN_CA, connection, 10);
      break;
      
    case '4':
      log('🌊 MODO: SUAVE\n', 'g');
      stats = await continuousMicrotrading(activeWallets, TOKEN_CA, connection, 3);
      break;
      
    default:
      log('❌ Modo no válido\n', 'r');
      return;
  }
  
  // RESUMEN FINAL
  log('\n═══════════════════════════════════════════════════', 'c');
  log('📊 RESUMEN DE MICROTRADING', 'g');
  log('═══════════════════════════════════════════════════', 'c');
  
  if (stats.totalBuys !== undefined) {
    log(`📈 Total Compras: ${stats.totalBuys}`, 'g');
    log(`📉 Total Ventas: ${stats.totalSells}`, 'r');
    log(`💰 Volumen Generado: ${stats.totalVolume.toFixed(4)} SOL`, 'y');
    log(`✅ Rondas Exitosas: ${stats.successfulRounds}`, 'g');
  } else {
    log(`🔄 Total Operaciones: ${stats.totalOperations}`, 'g');
    log(`💰 Volumen Generado: ${stats.totalVolume.toFixed(4)} SOL`, 'y');
  }
  
  log(`🔗 Token: https://pump.fun/${TOKEN_CA}`, 'c');
  log('═══════════════════════════════════════════════════\n', 'c');
}

main().catch(error => {
  console.error('\n❌ ERROR:', error.message);
  process.exit(1);
});
