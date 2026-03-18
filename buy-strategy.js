/**
 * EJECUTAR COMPRAS REALES - 5 Whales + 10 Retail
 * Usando API de Pump.fun directa
 */

require('dotenv').config();
const { Connection, Keypair, PublicKey, Transaction, VersionedTransaction } = require('@solana/web3.js');
const bs58 = require('bs58');
const fs = require('fs');
const axios = require('axios');

const TOKEN_CA = '5yQ8sYpD4FEQeaeHZnhnxFPSdn7Npk8vJ3G1ZDihpump';
const WALLETS_FILE = 'wallets-strategy-1768526434417.json';

// Probar con la API del GitHub que mencionaste
const PUMPFUN_API = 'https://pumpportal.fun/api';

const log = (msg, c) => console.log(`\x1b[${c==='green'?32:c==='cyan'?36:c==='yellow'?33:c==='red'?31:0}m${msg}\x1b[0m`);
const delay = ms => new Promise(r => setTimeout(r, ms));

async function buyWithPumpAPI(wallet, tokenMint, amountSOL, connection) {
  try {
    const kp = Keypair.fromSecretKey(bs58.decode(wallet.privateKey));
    
    // Llamar a PumpPortal API
    const response = await axios.post(`${PUMPFUN_API}/trade`, {
      publicKey: wallet.publicKey,
      action: 'buy',
      mint: tokenMint,
      amount: amountSOL,
      denominatedInSol: 'true',
      slippage: 10, // 10%
      priorityFee: 0.0005,
      pool: 'pump'
    }, {
      headers: { 'Content-Type': 'application/json' }
    });
    
    if (response.data) {
      // La respuesta puede ser base64 de transacción
      let tx;
      
      if (typeof response.data === 'string') {
        // Es base64
        const txBuf = Buffer.from(response.data, 'base64');
        tx = VersionedTransaction.deserialize(txBuf);
      } else if (response.data.transaction) {
        // Es objeto con transaction
        const txBuf = Buffer.from(response.data.transaction, 'base64');
        tx = VersionedTransaction.deserialize(txBuf);
      } else {
        // Son bytes directos
        tx = VersionedTransaction.deserialize(Buffer.from(response.data));
      }
      
      // Firmar
      tx.sign([kp]);
      
      // Enviar
      const sig = await connection.sendTransaction(tx);
      await connection.confirmTransaction(sig, 'confirmed');
      
      return { success: true, signature: sig };
    }
    
    throw new Error('No response data');
    
  } catch (error) {
    throw error;
  }
}

async function main() {
  console.clear();
  log('\n🚀 ESTRATEGIA: 5 WHALES + 10 RETAIL\n', 'cyan');
  
  if (!fs.existsSync(WALLETS_FILE)) {
    log('✗ Archivo de wallets no encontrado', 'red');
    return;
  }
  
  const walletsData = JSON.parse(fs.readFileSync(WALLETS_FILE));
  const connection = new Connection(process.env.SOLANA_RPC_URL, 'confirmed');
  
  const whaleWallets = walletsData.slice(0, 5);
  const retailWallets = walletsData.slice(5, 15);
  
  log('🐋 FASE 1: 5 WHALES EN RÁFAGA\n', 'yellow');
  
  let whalesOk = 0;
  let retailOk = 0;
  
  // Ejecutar whales en paralelo
  const whalePromises = whaleWallets.map(async (w, i) => {
    try {
      log(`[WHALE ${i+1}] ${w.publicKey.substring(0,8)}...`, 'cyan');
      
      const bal = await connection.getBalance(new PublicKey(w.publicKey)) / 1e9;
      const amt = bal * 0.95;
      
      log(`  💰 ${amt.toFixed(4)} SOL`, 'yellow');
      
      const result = await buyWithPumpAPI(w, TOKEN_CA, amt, connection);
      
      log(`  ✅ ${result.signature.substring(0,16)}...`, 'green');
      log(`     https://solscan.io/tx/${result.signature}\n`, 'cyan');
      
      whalesOk++;
      return { success: true };
      
    } catch (e) {
      log(`  ✗ ${e.message}\n`, 'red');
      return { success: false };
    }
  });
  
  await Promise.all(whalePromises);
  
  log(`\n✅ ${whalesOk}/5 whales exitosas\n`, 'green');
  
  await delay(5000);
  
  // Ejecutar retail secuencialmente
  log('📊 FASE 2: 10 RETAIL CON DELAYS\n', 'yellow');
  
  for (let i = 0; i < retailWallets.length; i++) {
    const w = retailWallets[i];
    
    try {
      log(`[RETAIL ${i+1}] ${w.publicKey.substring(0,8)}...`, 'cyan');
      
      const bal = await connection.getBalance(new PublicKey(w.publicKey)) / 1e9;
      const amt = Math.min(0.10, bal * 0.50);
      
      log(`  💰 ${amt.toFixed(4)} SOL`, 'yellow');
      
      const result = await buyWithPumpAPI(w, TOKEN_CA, amt, connection);
      
      log(`  ✅ ${result.signature.substring(0,16)}...`, 'green');
      log(`     https://solscan.io/tx/${result.signature}\n`, 'cyan');
      
      retailOk++;
      
      // Delay orgánico
      if (i < retailWallets.length - 1) {
        const d = 30 + Math.random() * 30;
        log(`  💤 ${d.toFixed(1)}s...\n`, 'yellow');
        await delay(d * 1000);
      }
      
    } catch (e) {
      log(`  ✗ ${e.message}\n`, 'red');
      await delay(5000);
    }
  }
  
  log('\n═══════════════════════════════════════', 'cyan');
  log('✅ ESTRATEGIA COMPLETADA', 'green');
  log('═══════════════════════════════════════\n', 'cyan');
  log(`Whales: ${whalesOk}/5`, 'green');
  log(`Retail: ${retailOk}/10`, 'green');
  log(`Total: ${whalesOk + retailOk}/15\n`, 'green');
  
  log('💡 Verifica en: https://pump.fun/' + TOKEN_CA + '\n', 'yellow');
}

main().catch(e => {
  console.error('\n✗ Error:', e.message);
  process.exit(1);
});
