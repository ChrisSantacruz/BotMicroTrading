/**
 * 🚨 SCRIPT DE EMERGENCIA - VENDER TODO Y CONSOLIDAR
 * Vende todos los tokens y envía SOL a wallet principal
 */

require('dotenv').config();
const { Connection, PublicKey, SystemProgram, Transaction, sendAndConfirmTransaction, Keypair } = require('@solana/web3.js');
const fs = require('fs');
const bs58 = require('bs58');
const { sellToken } = require('./pumpportal-api');

const TOKEN_CA = '5yQ8sYpD4FEQeaeHZnhnxFPSdn7Npk8vJ3G1ZDihpump';
const WALLETS_FILE = 'wallets-strategy-1768526434417.json';

// La wallet #1 será la principal (puedes cambiarla en .env si quieres)
const MAIN_WALLET = process.env.MAIN_WALLET_ADDRESS || null;

const log = (m, c) => console.log(`\x1b[${c==='g'?32:c==='c'?36:c==='y'?33:c==='r'?31:0}m${m}\x1b[0m`);
const delay = ms => new Promise(r => setTimeout(r, ms));

async function emergencySellAll(wallets, tokenCA, connection) {
  log('\n🚨 MODO EMERGENCIA - VENDIENDO TODOS LOS TOKENS\n', 'r');
  
  let totalSold = 0;
  let successCount = 0;
  
  for (let i = 0; i < wallets.length; i++) {
    const wallet = wallets[i];
    
    try {
      log(`[${i+1}/${wallets.length}] 🔴 VENTA ${wallet.publicKey.substring(0,12)}`, 'r');
      
      // Vender 100% de tokens
      const result = await sellToken(wallet, tokenCA, "100%", connection, {
        slippage: 20,
        priorityFee: 0.001,
        maxRetries: 3
      });
      
      log(`              ✅ ${result.signature}`, 'g');
      log(`              🔗 solscan.io/tx/${result.signature}\n`, 'c');
      
      successCount++;
      totalSold++;
      
      await delay(2000);
      
    } catch (error) {
      const msg = error.message.includes('insufficient') ? 'Sin tokens' :
                  error.message.substring(0, 60);
      log(`              ❌ ${msg}\n`, 'y');
      await delay(1000);
    }
  }
  
  return { totalSold, successCount };
}

async function transferAllToMain(wallets, mainWallet, connection) {
  log('\n💸 CONSOLIDANDO SOL A WALLET PRINCIPAL\n', 'c');
  
  const mainPubkey = new PublicKey(mainWallet);
  let totalTransferred = 0;
  let successCount = 0;
  
  for (let i = 0; i < wallets.length; i++) {
    const wallet = wallets[i];
    
    try {
      const keypair = Keypair.fromSecretKey(bs58.decode(wallet.privateKey));
      const balance = await connection.getBalance(keypair.publicKey);
      
      // Calcular balance disponible (dejar 0.001 SOL para fees)
      const rentExempt = 890880; // ~0.00089 SOL rent exempt
      const availableBalance = balance - rentExempt - 5000; // -5000 lamports para fee
      
      if (availableBalance <= 0) {
        log(`[${i+1}/${wallets.length}] ⏭️  ${wallet.publicKey.substring(0,12)} - Balance muy bajo`, 'y');
        continue;
      }
      
      const amountSOL = availableBalance / 1e9;
      log(`[${i+1}/${wallets.length}] 💸 ${wallet.publicKey.substring(0,12)} → ${amountSOL.toFixed(4)} SOL`, 'c');
      
      // Crear transacción de transferencia
      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: keypair.publicKey,
          toPubkey: mainPubkey,
          lamports: availableBalance
        })
      );
      
      // Enviar transacción
      const signature = await sendAndConfirmTransaction(
        connection,
        transaction,
        [keypair],
        { commitment: 'confirmed' }
      );
      
      log(`              ✅ ${signature}`, 'g');
      log(`              🔗 solscan.io/tx/${signature}\n`, 'c');
      
      totalTransferred += amountSOL;
      successCount++;
      
      await delay(1000);
      
    } catch (error) {
      log(`[${i+1}/${wallets.length}] ❌ ${error.message.substring(0, 60)}\n`, 'r');
      await delay(1000);
    }
  }
  
  return { totalTransferred, successCount };
}

async function main() {
  console.clear();
  log('\n🚨🚨🚨 EXIT DE EMERGENCIA - TOMAR GANANCIAS 🚨🚨🚨\n', 'r');
  log('═══════════════════════════════════════════════════', 'r');
  
  const wallets = JSON.parse(fs.readFileSync(WALLETS_FILE));
  const connection = new Connection(process.env.SOLANA_RPC_URL, 'confirmed');
  
  // Si no hay MAIN_WALLET en .env, usar la primera wallet
  let mainWallet = MAIN_WALLET;
  if (!mainWallet || mainWallet === 'TU_WALLET_PRINCIPAL_AQUI') {
    mainWallet = wallets[0].publicKey;
    log('📌 Usando Wallet #1 como principal:', 'y');
    log(`   ${mainWallet}\n`, 'c');
  } else {
    log(`💼 Wallet principal configurada:`, 'y');
    log(`   ${mainWallet}\n`, 'c');
  }
  
  // Las otras wallets (todas menos la main si es wallet[0])
  const tradingWallets = mainWallet === wallets[0].publicKey ? wallets.slice(1) : wallets;
  
  log('⚠️  Este script ejecutará:', 'y');
  log(`   1. Vender 100% tokens de ${tradingWallets.length} wallets`, 'y');
  log(`   2. Transferir todo el SOL → ${mainWallet.substring(0,20)}...`, 'y');
  log('═══════════════════════════════════════════════════\n', 'r');
  
  log(`📊 Wallets a procesar: ${tradingWallets.length}`, 'c');
  log(`🪙 Token: ${TOKEN_CA}\n`, 'c');
  
  log('⏳ Iniciando en 3 segundos... (Ctrl+C para cancelar)\n', 'y');
  await delay(3000);
  
  // ═══════════════════════════════════════════════════
  // FASE 1: VENDER TODOS LOS TOKENS
  // ═══════════════════════════════════════════════════
  const sellResult = await emergencySellAll(tradingWallets, TOKEN_CA, connection);
  
  log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'y');
  log(`✅ FASE 1 COMPLETADA - TOKENS VENDIDOS`, 'g');
  log(`   Ventas exitosas: ${sellResult.successCount}/${tradingWallets.length}`, 'g');
  log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n', 'y');
  
  log('⏳ Esperando 3 segundos antes de consolidar SOL...\n', 'y');
  await delay(3000);
  
  // ═══════════════════════════════════════════════════
  // FASE 2: TRANSFERIR TODO EL SOL
  // ═══════════════════════════════════════════════════
  const transferResult = await transferAllToMain(tradingWallets, mainWallet, connection);
  
  // ═══════════════════════════════════════════════════
  // RESUMEN FINAL
  // ═══════════════════════════════════════════════════
  log('\n═══════════════════════════════════════════════════', 'c');
  log('🏁 EXIT COMPLETADO - GANANCIAS ASEGURADAS', 'g');
  log('═══════════════════════════════════════════════════', 'c');
  log(`🔴 Tokens vendidos: ${sellResult.successCount} wallets`, 'g');
  log(`💸 SOL consolidado: ${transferResult.totalTransferred.toFixed(4)} SOL`, 'g');
  log(`✅ Transferencias: ${transferResult.successCount}/${tradingWallets.length}`, 'g');
  log(`💼 Wallet principal: ${mainWallet}`, 'c');
  log('═══════════════════════════════════════════════════\n', 'c');
  
  // Verificar balance final de wallet principal
  log('🔍 Verificando balance final...\n', 'y');
  const finalBalance = await connection.getBalance(new PublicKey(mainWallet)) / 1e9;
  log(`💰 Balance en wallet principal: ${finalBalance.toFixed(4)} SOL`, 'g');
  log(`🎉 ¡Ganancias aseguradas!\n`, 'g');
}

main().catch(error => {
  console.error('\n❌ ERROR CRÍTICO:', error.message);
  process.exit(1);
});
