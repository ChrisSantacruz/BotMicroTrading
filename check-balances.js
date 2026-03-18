/**
 * VERIFICAR BALANCES DE WALLETS
 */

require('dotenv').config();
const { Connection, PublicKey } = require('@solana/web3.js');
const fs = require('fs');

const log = (m, c) => console.log(`\x1b[${c==='g'?32:c==='c'?36:c==='y'?33:c==='r'?31:0}m${m}\x1b[0m`);

async function checkBalances() {
  console.clear();
  log('\n💰 BALANCES DE WALLETS\n', 'c');
  
  const wallets = JSON.parse(fs.readFileSync('wallets-strategy-1768526434417.json'));
  const connection = new Connection(process.env.SOLANA_RPC_URL, 'confirmed');
  
  let totalSOL = 0;
  
  log('🐋 WHALES (1-5):\n', 'y');
  
  for (let i = 0; i < 5 && i < wallets.length; i++) {
    const wallet = wallets[i];
    try {
      const balance = await connection.getBalance(new PublicKey(wallet.publicKey));
      const balanceSOL = balance / 1e9;
      totalSOL += balanceSOL;
      
      const color = balanceSOL > 0.5 ? 'g' : balanceSOL > 0.1 ? 'y' : 'r';
      log(`[W${i+1}] ${wallet.publicKey.substring(0,12)}... ${balanceSOL.toFixed(4)} SOL`, color);
    } catch (e) {
      log(`[W${i+1}] ${wallet.publicKey.substring(0,12)}... ERROR`, 'r');
    }
  }
  
  log('\n📊 RETAIL (6-15):\n', 'y');
  
  for (let i = 5; i < 15 && i < wallets.length; i++) {
    const wallet = wallets[i];
    try {
      const balance = await connection.getBalance(new PublicKey(wallet.publicKey));
      const balanceSOL = balance / 1e9;
      totalSOL += balanceSOL;
      
      const color = balanceSOL > 0.1 ? 'g' : balanceSOL > 0.05 ? 'y' : 'r';
      log(`[R${i-4}] ${wallet.publicKey.substring(0,12)}... ${balanceSOL.toFixed(4)} SOL`, color);
    } catch (e) {
      log(`[R${i-4}] ${wallet.publicKey.substring(0,12)}... ERROR`, 'r');
    }
  }
  
  if (wallets.length > 15) {
    log('\n🔹 EXTRAS (16+):\n', 'y');
    
    for (let i = 15; i < wallets.length; i++) {
      const wallet = wallets[i];
      try {
        const balance = await connection.getBalance(new PublicKey(wallet.publicKey));
        const balanceSOL = balance / 1e9;
        totalSOL += balanceSOL;
        
        const color = balanceSOL > 0.05 ? 'g' : balanceSOL > 0.01 ? 'y' : 'r';
        log(`[${i+1}] ${wallet.publicKey.substring(0,12)}... ${balanceSOL.toFixed(4)} SOL`, color);
      } catch (e) {
        log(`[${i+1}] ${wallet.publicKey.substring(0,12)}... ERROR`, 'r');
      }
    }
  }
  
  log('\n═══════════════════════════════════════', 'c');
  log(`💼 TOTAL: ${totalSOL.toFixed(4)} SOL`, 'g');
  log(`📊 Wallets: ${wallets.length}`, 'c');
  log(`💵 Promedio: ${(totalSOL / wallets.length).toFixed(4)} SOL`, 'y');
  log('═══════════════════════════════════════\n', 'c');
}

checkBalances().catch(e => {
  console.error('ERROR:', e.message);
  process.exit(1);
});
