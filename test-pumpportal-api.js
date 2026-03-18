/**
 * TEST PUMPPORTAL API - Prueba simple
 * Verifica que la API funciona con una compra pequeña
 */

require('dotenv').config();
const { Connection, Keypair, PublicKey, VersionedTransaction } = require('@solana/web3.js');
const bs58 = require('bs58');
const fs = require('fs');
const fetch = require('node-fetch');

const log = (m, c) => console.log(`\x1b[${c==='g'?32:c==='c'?36:c==='y'?33:c==='r'?31:0}m${m}\x1b[0m`);

/**
 * Prueba la API de PumpPortal con una compra pequeña
 */
async function testPumpPortalAPI() {
  try {
    console.clear();
    log('\n🧪 TEST PUMPPORTAL API\n', 'c');
    
    // Leer la primera wallet
    const wallets = JSON.parse(fs.readFileSync('wallets-strategy-1768526434417.json'));
    const testWallet = wallets[0];
    
    log(`Wallet: ${testWallet.publicKey.substring(0,16)}...`, 'y');
    
    // Conectar
    const connection = new Connection(process.env.SOLANA_RPC_URL, 'confirmed');
    
    // Verificar balance
    const balance = await connection.getBalance(new PublicKey(testWallet.publicKey));
    const balanceSOL = balance / 1e9;
    
    log(`Balance: ${balanceSOL.toFixed(4)} SOL`, 'c');
    
    if (balanceSOL < 0.01) {
      log('\n❌ Balance insuficiente para test (min 0.01 SOL)\n', 'r');
      return;
    }
    
    // Token para test
    const testToken = '5yQ8sYpD4FEQeaeHZnhnxFPSdn7Npk8vJ3G1ZDihpump';
    const amountToSpend = 0.005; // 0.005 SOL para test
    
    log(`\n📤 Solicitando transacción a PumpPortal...`, 'y');
    log(`   Token: ${testToken}`, 'c');
    log(`   Amount: ${amountToSpend} SOL`, 'c');
    log(`   Slippage: 15%`, 'c');
    log(`   Priority Fee: 0.001 SOL\n`, 'c');
    
    // Llamar a PumpPortal API
    const response = await fetch('https://pumpportal.fun/api/trade-local', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        publicKey: testWallet.publicKey,
        action: 'buy',
        mint: testToken,
        denominatedInSol: 'true',
        amount: amountToSpend,
        slippage: 15,
        priorityFee: 0.001,
        pool: 'pump'
      })
    });
    
    log(`Status: ${response.status}`, response.status === 200 ? 'g' : 'r');
    
    if (response.status !== 200) {
      const errorText = await response.text();
      log(`\n❌ Error de API: ${errorText}\n`, 'r');
      return;
    }
    
    log('✅ Transacción recibida\n', 'g');
    
    // Deserializar
    log('🔓 Deserializando transacción...', 'y');
    const data = await response.arrayBuffer();
    const tx = VersionedTransaction.deserialize(new Uint8Array(data));
    log('✅ Deserializada\n', 'g');
    
    // Firmar
    log('✍️  Firmando transacción...', 'y');
    const keypair = Keypair.fromSecretKey(bs58.decode(testWallet.privateKey));
    tx.sign([keypair]);
    log('✅ Firmada\n', 'g');
    
    // Enviar
    log('📡 Enviando a la red Solana...', 'y');
    const signature = await connection.sendTransaction(tx, {
      skipPreflight: false,
      maxRetries: 3
    });
    
    log(`✅ Enviada: ${signature}\n`, 'g');
    
    // Confirmar
    log('⏳ Esperando confirmación...', 'y');
    await connection.confirmTransaction(signature, 'confirmed');
    
    log('✅ CONFIRMADA!\n', 'g');
    
    log('═══════════════════════════════════════', 'c');
    log(`🎉 TEST EXITOSO!`, 'g');
    log(`📊 Solscan: https://solscan.io/tx/${signature}`, 'c');
    log('═══════════════════════════════════════\n', 'c');
    
    // Verificar nuevo balance
    const newBalance = await connection.getBalance(new PublicKey(testWallet.publicKey));
    const newBalanceSOL = newBalance / 1e9;
    const spent = balanceSOL - newBalanceSOL;
    
    log(`Balance anterior: ${balanceSOL.toFixed(4)} SOL`, 'y');
    log(`Balance nuevo:    ${newBalanceSOL.toFixed(4)} SOL`, 'y');
    log(`Gastado:          ${spent.toFixed(4)} SOL\n`, 'y');
    
  } catch (error) {
    log(`\n❌ ERROR: ${error.message}\n`, 'r');
    console.error(error);
  }
}

// Ejecutar test
testPumpPortalAPI();
