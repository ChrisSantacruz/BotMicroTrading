/**
 * BOT DE COMPRA PUMP.FUN - PUMPPORTAL API
 * Usa la API oficial de PumpPortal para compras directas
 */

require('dotenv').config();
const { Connection, PublicKey } = require('@solana/web3.js');
const fs = require('fs');
const { buyToken } = require('./pumpportal-api');

const TOKEN_CA = '5yQ8sYpD4FEQeaeHZnhnxFPSdn7Npk8vJ3G1ZDihpump';
const WALLETS_FILE = 'wallets-strategy-1768526434417.json';

const log = (m, c) => console.log(`\x1b[${c==='g'?32:c==='c'?36:c==='y'?33:c==='r'?31:0}m${m}\x1b[0m`);
const delay = ms => new Promise(r => setTimeout(r, ms));

async function main() {
  console.clear();
  log('\n🔥 COMPRA AUTOMÁTICA - PUMPPORTAL API\n', 'c');
  
  const wallets = JSON.parse(fs.readFileSync(WALLETS_FILE));
  const conn = new Connection(process.env.SOLANA_RPC_URL, 'confirmed');
  
  const whales = wallets.slice(0, 5);
  const retail = wallets.slice(5, 15);
  
  log('🐋 FASE 1: WHALES\n', 'y');
  
  let wOk = 0;
  
  for (let i = 0; i < whales.length; i++) {
    const w = whales[i];
    
    try {
      log(`[W${i+1}] ${w.publicKey.substring(0,8)}...`, 'c');
      
      const bal = await conn.getBalance(new PublicKey(w.publicKey)) / 1e9;
      
      // Verificar balance mínimo (0.05 SOL mínimo para cubrir compra + fees)
      if (bal < 0.05) {
        log(`  ⏭️  Balance insuficiente (${bal.toFixed(4)} SOL)\n`, 'y');
        continue;
      }
      
      const amt = bal * 0.98; // 98% más agresivo
      
      log(`  💰 ${amt.toFixed(4)} SOL`, 'y');
      
      const result = await buyToken(w, TOKEN_CA, amt, conn, {
        slippage: 15, // Mayor slippage para montos grandes
        priorityFee: 0.001, // Priority fee más alta
        maxRetries: 3
      });
      
      log(`  ✅ ${result.signature.substring(0,16)}...`, 'g');
      log(`     solscan.io/tx/${result.signature}\n`, 'c');
      
      wOk++;
      
      await delay(2000);
      
    } catch (e) {
      log(`  ✗ ${e.message}\n`, 'r');
    }
  }
  
  log(`\n✅ ${wOk}/5 whales\n`, 'g');
  
  await delay(5000);
  
  log('📊 FASE 2: RETAIL\n', 'y');
  
  let rOk = 0;
  
  for (let i = 0; i < retail.length; i++) {
    const w = retail[i];
    
    try {
      log(`[R${i+1}] ${w.publicKey.substring(0,8)}...`, 'c');
      
      const bal = await conn.getBalance(new PublicKey(w.publicKey)) / 1e9;
      // Cantidades variables orgánicas: 0.30-0.50 SOL
      const baseAmount = 0.30 + (Math.random() * 0.20); // 0.30-0.50 SOL
      const amt = Math.min(baseAmount, bal * 0.80); // usar hasta 80% del balance
      
      log(`  💰 ${amt.toFixed(4)} SOL`, 'y');
      
      const result = await buyToken(w, TOKEN_CA, amt, conn, {
        slippage: 12, // Mayor slippage para montos más grandes
        priorityFee: 0.0007,
        maxRetries: 3
      });
      
      log(`  ✅ ${result.signature.substring(0,16)}...`, 'g');
      log(`     solscan.io/tx/${result.signature}\n`, 'c');
      
      rOk++;
      
      const d = 30 + Math.random() * 30;
      log(`  💤 ${d.toFixed(1)}s\n`, 'y');
      await delay(d * 1000);
      
    } catch (e) {
      log(`  ✗ ${e.message}\n`, 'r');
      await delay(5000);
    }
  }
  
  log('\n═══════════════════════════════', 'c');
  log(`✅ ${wOk}/5 whales | ${rOk}/10 retail`, 'g');
  log('═══════════════════════════════\n', 'c');
}

main().catch(e => {
  console.error('ERROR:', e.message);
  process.exit(1);
});
