/**
 * SOLUCIÓN PRÁCTICA - Compra MANUAL con las wallets
 * Este script te dará las claves privadas de todas las wallets
 * para que hagas las compras manualmente en pump.fun
 */

require('dotenv').config();
const fs = require('fs');
const { Connection, PublicKey, LAMPORTS_PER_SOL } = require('@solana/web3.js');

const WALLETS_FILE = 'wallets-strategy-1768526434417.json';
const TOKEN_CA = '5yQ8sYpD4FEQeaeHZnhnxFPSdn7Npk8vJ3G1ZDihpump';

async function main() {
  console.clear();
  console.log('\n═══════════════════════════════════════════════════════════════');
  console.log('  🎯 ESTRATEGIA PRÁCTICA - COMPRA MANUAL');
  console.log('═══════════════════════════════════════════════════════════════\n');
  
  const wallets = JSON.parse(fs.readFileSync(WALLETS_FILE));
  const connection = new Connection(process.env.SOLANA_RPC_URL, 'confirmed');
  
  const whales = wallets.slice(0, 5);
  const retail = wallets.slice(5, 15);
  
  console.log('📊 Token: ' + TOKEN_CA + '\n');
  console.log('═══════════════════════════════════════════════════════════════\n');
  
  // WHALES
  console.log('🐋 PASO 1: WHALES (Compra ~0.5 SOL cada una)\n');
  console.log('Importa estas 5 private keys en Phantom y compra desde cada una:\n');
  
  for (let i = 0; i < whales.length; i++) {
    const w = whales[i];
    const bal = await connection.getBalance(new PublicKey(w.publicKey)) / LAMPORTS_PER_SOL;
    
    console.log(`Whale ${i+1}:`);
    console.log(`  Address: ${w.publicKey}`);
    console.log(`  Balance: ${bal.toFixed(4)} SOL`);
    console.log(`  Private Key: ${w.privateKey}`);
    console.log(`  ➜ Compra: ~${(bal * 0.95).toFixed(4)} SOL\n`);
  }
  
  console.log('═══════════════════════════════════════════════════════════════\n');
  
  // RETAIL
  console.log('📊 PASO 2: RETAIL (Compra ~0.05-0.10 SOL cada una con delays)\n');
  console.log('Usa estas 10 wallets con delays de 30-60 segundos entre cada una:\n');
  
  for (let i = 0; i < retail.length; i++) {
    const w = retail[i];
    const bal = await connection.getBalance(new PublicKey(w.publicKey)) / LAMPORTS_PER_SOL;
    
    console.log(`Retail ${i+1}:`);
    console.log(`  Address: ${w.publicKey}`);
    console.log(`  Balance: ${bal.toFixed(4)} SOL`);
    console.log(`  Private Key: ${w.privateKey}`);
    console.log(`  ➜ Compra: ~${Math.min(0.10, bal * 0.50).toFixed(4)} SOL`);
    console.log(`  ⏱️  Espera 30-60s antes de la siguiente\n`);
  }
  
  console.log('═══════════════════════════════════════════════════════════════\n');
  
  console.log('💡 INSTRUCCIONES:\n');
  console.log('1. Abre pump.fun/' + TOKEN_CA);
  console.log('2. Importa cada private key en Phantom:');
  console.log('   Settings → Add Account → Import Private Key');
  console.log('3. Compra la cantidad indicada desde cada wallet');
  console.log('4. Las WHALES hazlas rápido (< 2 minutos)');
  console.log('5. Las RETAIL hazlas con delays naturales (30-60s)\n');
  
  console.log('⚠️  IMPORTANTE:');
  console.log('   - Guarda este output en un archivo');
  console.log('   - Importa las wallets de una en una');
  console.log('   - NO uses la misma wallet principal\n');
  
  console.log('═══════════════════════════════════════════════════════════════\n');
  
  // Guardar en archivo
  const output = {
    token: TOKEN_CA,
    whales: whales.map((w, i) => ({
      number: i + 1,
      address: w.publicKey,
      privateKey: w.privateKey,
      type: 'whale',
      buyAmount: '~0.5 SOL'
    })),
    retail: retail.map((w, i) => ({
      number: i + 1,
      address: w.publicKey,
      privateKey: w.privateKey,
      type: 'retail',
      buyAmount: '~0.05-0.10 SOL',
      delay: '30-60 seconds'
    }))
  };
  
  const filename = `manual-strategy-${Date.now()}.json`;
  fs.writeFileSync(filename, JSON.stringify(output, null, 2));
  
  console.log(`✅ Información guardada en: ${filename}\n`);
}

main().catch(console.error);
