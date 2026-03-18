/**
 * ESTRATEGIA OPTIMIZADA - PUMP.FUN
 * Implementa compras según balance disponible con estrategia orgánica
 */

require('dotenv').config();
const { Connection, PublicKey } = require('@solana/web3.js');
const fs = require('fs');
const { buyToken } = require('./pumpportal-api');

const TOKEN_CA = '5yQ8sYpD4FEQeaeHZnhnxFPSdn7Npk8vJ3G1ZDihpump';
const WALLETS_FILE = 'wallets-strategy-1768526434417.json';

const log = (m, c) => console.log(`\x1b[${c==='g'?32:c==='c'?36:c==='y'?33:c==='r'?31:0}m${m}\x1b[0m`);
const delay = ms => new Promise(r => setTimeout(r, ms));

/**
 * Ejecutar estrategia completa optimizada
 */
async function main() {
  console.clear();
  log('\n🚀 ESTRATEGIA OPTIMIZADA - PUMPPORTAL API\n', 'c');
  log('═══════════════════════════════════════════════════\n', 'c');
  
  const wallets = JSON.parse(fs.readFileSync(WALLETS_FILE));
  const connection = new Connection(process.env.SOLANA_RPC_URL, 'confirmed');
  
  // Dividir wallets
  const whales = wallets.slice(0, 5);
  const retail = wallets.slice(5, 15);
  
  log(`📊 Configuración:`, 'y');
  log(`   Whales: ${whales.length} wallets (98% balance)`, 'c');
  log(`   Retail: ${retail.length} wallets (0.30-0.50 SOL)`, 'c');
  log(`   Token: ${TOKEN_CA}\n`, 'c');
  
  let totalInvested = 0;
  let totalSuccess = 0;
  
  // ═══════════════════════════════════════════════════
  // FASE 1: WHALES
  // ═══════════════════════════════════════════════════
  log('🐋 FASE 1: WHALES\n', 'y');
  log('   Estrategia: 98% balance, Slippage 15%, Priority 0.001\n', 'c');
  
  let whaleSuccess = 0;
  let whaleInvested = 0;
  
  for (let i = 0; i < whales.length; i++) {
    const wallet = whales[i];
    
    try {
      log(`[W${i+1}/${whales.length}] ${wallet.publicKey.substring(0,12)}...`, 'c');
      
      const balance = await connection.getBalance(new PublicKey(wallet.publicKey)) / 1e9;
      
      if (balance < 0.05) {
        log(`  ⏭️  ${balance.toFixed(4)} SOL - Insuficiente\n`, 'y');
        continue;
      }
      
      const amount = balance * 0.98;
      log(`  💰 ${amount.toFixed(4)} SOL`, 'g');
      
      const result = await buyToken(wallet, TOKEN_CA, amount, connection, {
        slippage: 15,
        priorityFee: 0.001,
        maxRetries: 3
      });
      
      log(`  ✅ ${result.signature}`, 'g');
      log(`     solscan.io/tx/${result.signature}\n`, 'c');
      
      whaleSuccess++;
      whaleInvested += amount;
      
      await delay(2000);
      
    } catch (error) {
      const errMsg = error.message.includes('insufficient') ? 'Balance insuficiente' : 
                     error.message.includes('slippage') ? 'Slippage excedido' :
                     error.message.substring(0, 60);
      log(`  ❌ ${errMsg}\n`, 'r');
      await delay(3000);
    }
  }
  
  totalSuccess += whaleSuccess;
  totalInvested += whaleInvested;
  
  log(`✅ Whales: ${whaleSuccess}/${whales.length} | ${whaleInvested.toFixed(4)} SOL\n`, 'g');
  
  // Delay entre fases
  log('⏳ Esperando 5s...\n', 'y');
  await delay(5000);
  
  // ═══════════════════════════════════════════════════
  // FASE 2: RETAIL
  // ═══════════════════════════════════════════════════
  log('📊 FASE 2: RETAIL ORGÁNICO\n', 'y');
  log('   Estrategia: 0.30-0.50 SOL, Slippage 12%, Delays 30-60s\n', 'c');
  
  let retailSuccess = 0;
  let retailInvested = 0;
  
  for (let i = 0; i < retail.length; i++) {
    const wallet = retail[i];
    
    try {
      log(`[R${i+1}/${retail.length}] ${wallet.publicKey.substring(0,12)}...`, 'c');
      
      const balance = await connection.getBalance(new PublicKey(wallet.publicKey)) / 1e9;
      
      if (balance < 0.05) {
        log(`  ⏭️  ${balance.toFixed(4)} SOL - Insuficiente\n`, 'y');
        continue;
      }
      
      // Cantidades orgánicas: 0.30-0.50 SOL
      const baseAmount = 0.30 + (Math.random() * 0.20);
      const amount = Math.min(baseAmount, balance * 0.85);
      
      log(`  💰 ${amount.toFixed(4)} SOL (de ${balance.toFixed(4)} disponible)`, 'g');
      
      const result = await buyToken(wallet, TOKEN_CA, amount, connection, {
        slippage: 12,
        priorityFee: 0.0007,
        maxRetries: 3
      });
      
      log(`  ✅ ${result.signature}`, 'g');
      log(`     solscan.io/tx/${result.signature}`, 'c');
      
      retailSuccess++;
      retailInvested += amount;
      
      // Delay orgánico: 30-60s
      const delaySeconds = 30 + Math.random() * 30;
      log(`  💤 ${delaySeconds.toFixed(1)}s\n`, 'y');
      await delay(delaySeconds * 1000);
      
    } catch (error) {
      const errMsg = error.message.includes('insufficient') ? 'Balance insuficiente' : 
                     error.message.includes('slippage') ? 'Slippage excedido' :
                     error.message.substring(0, 60);
      log(`  ❌ ${errMsg}\n`, 'r');
      await delay(5000);
    }
  }
  
  totalSuccess += retailSuccess;
  totalInvested += retailInvested;
  
  log(`✅ Retail: ${retailSuccess}/${retail.length} | ${retailInvested.toFixed(4)} SOL\n`, 'g');
  
  // ═══════════════════════════════════════════════════
  // RESUMEN FINAL
  // ═══════════════════════════════════════════════════
  log('\n═══════════════════════════════════════════════════', 'c');
  log('📈 RESUMEN FINAL', 'g');
  log('═══════════════════════════════════════════════════', 'c');
  log(`💰 Total Invertido: ${totalInvested.toFixed(4)} SOL`, 'g');
  log(`✅ Transacciones: ${totalSuccess}/${whales.length + retail.length}`, 'g');
  log(`📊 Tasa de Éxito: ${((totalSuccess/(whales.length + retail.length))*100).toFixed(1)}%`, 'g');
  log(``, 'c');
  log(`🐋 Whales: ${whaleSuccess}/${whales.length} (${whaleInvested.toFixed(4)} SOL)`, 'c');
  log(`📊 Retail: ${retailSuccess}/${retail.length} (${retailInvested.toFixed(4)} SOL)`, 'c');
  log(``, 'c');
  log(`🔗 Token: https://pump.fun/${TOKEN_CA}`, 'y');
  log('═══════════════════════════════════════════════════\n', 'c');
}

main().catch(error => {
  console.error('\n❌ ERROR:', error.message);
  process.exit(1);
});
