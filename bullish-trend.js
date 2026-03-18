/**
 * 🚀 BOT TENDENCIA ALCISTA - PUMP.FUN
 * Genera volumen con 70% compras / 30% ventas
 */

require('dotenv').config();
const { Connection, PublicKey } = require('@solana/web3.js');
const fs = require('fs');
const { buyToken, sellToken } = require('./pumpportal-api');

const TOKEN_CA = '5yQ8sYpD4FEQeaeHZnhnxFPSdn7Npk8vJ3G1ZDihpump';
const WALLETS_FILE = 'wallets-strategy-1768526434417.json';

const log = (m, c) => console.log(`\x1b[${c==='g'?32:c==='c'?36:c==='y'?33:c==='r'?31:0}m${m}\x1b[0m`);
const delay = ms => new Promise(r => setTimeout(r, ms));

async function main() {
  console.clear();
  log('\n💹 TENDENCIA ALCISTA ACTIVADA 💹\n', 'g');
  log('═══════════════════════════════════════════════════', 'c');
  
  const wallets = JSON.parse(fs.readFileSync(WALLETS_FILE));
  const connection = new Connection(process.env.SOLANA_RPC_URL, 'confirmed');
  
  // Filtrar wallets con balance > 0.10 SOL
  const allRetail = wallets.slice(5, 15);
  const activeWallets = [];
  
  log('🔍 Verificando balances...\n', 'y');
  
  for (const wallet of allRetail) {
    const balance = await connection.getBalance(new PublicKey(wallet.publicKey)) / 1e9;
    if (balance > 0.10) {
      activeWallets.push(wallet);
      log(`✅ ${wallet.publicKey.substring(0,12)} - ${balance.toFixed(4)} SOL`, 'g');
    } else {
      log(`⏭️  ${wallet.publicKey.substring(0,12)} - ${balance.toFixed(4)} SOL (skip)`, 'y');
    }
  }
  
  log('', 'c');
  
  log(`📊 Configuración:`, 'y');
  log(`   Wallets: ${activeWallets.length}`, 'c');
  log(`   Token: ${TOKEN_CA}`, 'c');
  log(`   Estrategia: 70% COMPRAS / 30% VENTAS`, 'g');
  log(`   Operaciones: CONTINUAS`, 'y');
  log('═══════════════════════════════════════════════════\n', 'c');
  
  let cycle = 0;
  let buys = 0;
  let sells = 0;
  let volume = 0;
  
  // LOOP INFINITO
  while (true) {
    cycle++;
    
    try {
      // Seleccionar wallet aleatoria
      const wallet = activeWallets[Math.floor(Math.random() * activeWallets.length)];
      const balance = await connection.getBalance(new PublicKey(wallet.publicKey)) / 1e9;
      
      // 70% COMPRA / 30% VENTA - TENDENCIA ALCISTA
      const isBuy = Math.random() < 0.70;
      
      if (isBuy) {
        // ═══════ COMPRA ═══════
        if (balance < 0.015) {
          log(`[${cycle}] ⏭️  ${wallet.publicKey.substring(0,8)} sin SOL\n`, 'y');
          await delay(5000);
          continue;
        }
        
        // Compras GRANDES: 0.05-0.20 SOL
        const amount = 0.05 + (Math.random() * 0.15);
        const final = Math.min(amount, balance * 0.50);
        
        log(`[${cycle}] 🟢 BUY ${wallet.publicKey.substring(0,10)} | ${final.toFixed(4)} SOL`, 'g');
        
        const result = await buyToken(wallet, TOKEN_CA, final, connection, {
          slippage: 15,
          priorityFee: 0.0007,
          maxRetries: 2
        });
        
        log(`        ✅ ${result.signature}`, 'g');
        log(`        🔗 solscan.io/tx/${result.signature}\n`, 'c');
        
        buys++;
        volume += final;
        
      } else {
        // ═══════ VENTA ═══════
        const sellPct = `${10 + Math.floor(Math.random() * 20)}%`; // 10-30%
        
        log(`[${cycle}] 🔴 SELL ${wallet.publicKey.substring(0,10)} | ${sellPct}`, 'r');
        
        const result = await sellToken(wallet, TOKEN_CA, sellPct, connection, {
          slippage: 15,
          priorityFee: 0.0005,
          maxRetries: 2
        });
        
        log(`         ✅ ${result.signature}`, 'r');
        log(`         🔗 solscan.io/tx/${result.signature}\n`, 'c');
        
        sells++;
      }
      
      // Stats cada 10 operaciones
      if (cycle % 10 === 0) {
        log(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`, 'y');
        log(`📊 STATS [${cycle} operaciones]`, 'c');
        log(`   🟢 Compras: ${buys} (${((buys/cycle)*100).toFixed(1)}%)`, 'g');
        log(`   🔴 Ventas: ${sells} (${((sells/cycle)*100).toFixed(1)}%)`, 'r');
        log(`   💰 Volumen: ${volume.toFixed(4)} SOL`, 'y');
        log(`   📈 Ratio: ${(buys/(sells||1)).toFixed(2)}:1`, 'g');
        log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`, 'y');
      }
      
      // Delay: 8-20 segundos (más largo por compras grandes)
      const delayS = 8 + Math.random() * 12;
      log(`   ⏱️  ${delayS.toFixed(1)}s\n`, 'y');
      await delay(delayS * 1000);
      
    } catch (error) {
      const msg = error.message.includes('insufficient') ? 'Sin fondos' :
                  error.message.includes('slippage') ? 'Slippage' :
                  error.message.substring(0, 50);
      log(`[${cycle}] ❌ ${msg}\n`, 'r');
      await delay(5000);
    }
  }
}

main().catch(error => {
  console.error('ERROR:', error.message);
  process.exit(1);
});
