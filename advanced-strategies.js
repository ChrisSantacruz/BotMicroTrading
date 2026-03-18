/**
 * EJEMPLO AVANZADO - PUMPPORTAL API
 * Demuestra diferentes estrategias de compra con la API
 */

require('dotenv').config();
const { Connection, PublicKey } = require('@solana/web3.js');
const fs = require('fs');
const { buyToken, sellToken, executeMultiWalletBuy } = require('./pumpportal-api');

const log = (m, c) => console.log(`\x1b[${c==='g'?32:c==='c'?36:c==='y'?33:c==='r'?31:0}m${m}\x1b[0m`);

/**
 * ESTRATEGIA 1: Compra agresiva de whales
 */
async function aggressiveWhaleStrategy(wallets, tokenCA, connection) {
  log('\n🐋 ESTRATEGIA WHALE AGRESIVA\n', 'c');
  
  const whales = wallets.slice(0, 5);
  
  const result = await executeMultiWalletBuy(
    whales,
    tokenCA,
    async (wallet, conn) => {
      const bal = await conn.getBalance(new PublicKey(wallet.publicKey)) / 1e9;
      return bal * 0.98; // 98% del balance
    },
    connection,
    {
      slippage: 15, // Slippage alto para asegurar ejecución
      priorityFee: 0.001, // Priority fee alta
      delayBetweenTx: 1000, // 1 segundo entre transacciones
      onProgress: (i, total, wallet) => {
        log(`[${i+1}/${total}] ${wallet.publicKey.substring(0,10)}...`, 'y');
      }
    }
  );
  
  log(`\n✅ ${result.successCount}/${whales.length} whales exitosas\n`, 'g');
  return result;
}

/**
 * ESTRATEGIA 2: Compra orgánica gradual
 */
async function organicGradualStrategy(wallets, tokenCA, connection) {
  log('\n📊 ESTRATEGIA ORGÁNICA GRADUAL\n', 'c');
  
  const retail = wallets.slice(5, 20);
  
  const result = await executeMultiWalletBuy(
    retail,
    tokenCA,
    async (wallet, conn) => {
      const bal = await conn.getBalance(new PublicKey(wallet.publicKey)) / 1e9;
      const baseAmount = 0.05 + Math.random() * 0.15; // 0.05-0.20 SOL
      return Math.min(baseAmount, bal * 0.5);
    },
    connection,
    {
      slippage: 10,
      priorityFee: 0.0005,
      delayBetweenTx: 30000 + Math.random() * 30000, // 30-60 segundos
      onProgress: (i, total, wallet) => {
        log(`[${i+1}/${total}] ${wallet.publicKey.substring(0,10)}...`, 'c');
      }
    }
  );
  
  log(`\n✅ ${result.successCount}/${retail.length} retail exitosas\n`, 'g');
  return result;
}

/**
 * ESTRATEGIA 3: Compra escalonada (pyramiding)
 */
async function pyramidStrategy(wallets, tokenCA, connection) {
  log('\n📈 ESTRATEGIA PIRAMIDAL\n', 'c');
  
  const amounts = [0.5, 0.3, 0.2, 0.1, 0.05]; // Cantidades decrecientes
  
  for (let i = 0; i < Math.min(5, wallets.length); i++) {
    const wallet = wallets[i];
    const amount = amounts[i];
    
    try {
      log(`[${i+1}/5] Comprando ${amount} SOL...`, 'y');
      
      const result = await buyToken(wallet, tokenCA, amount, connection, {
        slippage: 12,
        priorityFee: 0.0007
      });
      
      log(`✅ ${result.signature.substring(0,16)}...`, 'g');
      
      // Delay progresivo
      const delayMs = 5000 * (i + 1); // 5s, 10s, 15s, 20s, 25s
      log(`💤 ${delayMs/1000}s\n`, 'c');
      await new Promise(r => setTimeout(r, delayMs));
      
    } catch (e) {
      log(`❌ ${e.message}\n`, 'r');
    }
  }
}

/**
 * ESTRATEGIA 4: Venta escalonada (take profit)
 */
async function takeProfitStrategy(wallets, tokenCA, connection) {
  log('\n💰 ESTRATEGIA TAKE PROFIT\n', 'c');
  
  const percentages = ["25%", "25%", "30%", "20%"]; // Vender en partes
  
  for (let i = 0; i < Math.min(4, wallets.length); i++) {
    const wallet = wallets[i];
    const percentage = percentages[i];
    
    try {
      log(`[${i+1}/4] Vendiendo ${percentage}...`, 'y');
      
      const result = await sellToken(wallet, tokenCA, percentage, connection, {
        slippage: 10,
        priorityFee: 0.0005
      });
      
      log(`✅ ${result.signature.substring(0,16)}...`, 'g');
      
      await new Promise(r => setTimeout(r, 3000));
      
    } catch (e) {
      log(`❌ ${e.message}\n`, 'r');
    }
  }
}

/**
 * ESTRATEGIA 5: DCA (Dollar Cost Averaging)
 */
async function dcaStrategy(wallet, tokenCA, connection, totalAmount, intervals) {
  log('\n📊 ESTRATEGIA DCA\n', 'c');
  
  const amountPerInterval = totalAmount / intervals;
  
  log(`Total: ${totalAmount} SOL`, 'y');
  log(`Intervalos: ${intervals}`, 'y');
  log(`Por intervalo: ${amountPerInterval.toFixed(4)} SOL\n`, 'y');
  
  for (let i = 0; i < intervals; i++) {
    try {
      log(`[${i+1}/${intervals}] Comprando ${amountPerInterval.toFixed(4)} SOL...`, 'c');
      
      const result = await buyToken(wallet, tokenCA, amountPerInterval, connection, {
        slippage: 10,
        priorityFee: 0.0005
      });
      
      log(`✅ ${result.signature.substring(0,16)}...\n`, 'g');
      
      if (i < intervals - 1) {
        const delayMinutes = 5;
        log(`⏳ Esperando ${delayMinutes} minutos...\n`, 'y');
        await new Promise(r => setTimeout(r, delayMinutes * 60 * 1000));
      }
      
    } catch (e) {
      log(`❌ ${e.message}\n`, 'r');
    }
  }
}

/**
 * Menú principal
 */
async function main() {
  console.clear();
  log('\n🚀 ESTRATEGIAS AVANZADAS - PUMPPORTAL API\n', 'c');
  
  const wallets = JSON.parse(fs.readFileSync('wallets-strategy-1768526434417.json'));
  const connection = new Connection(process.env.SOLANA_RPC_URL, 'confirmed');
  const tokenCA = '5yQ8sYpD4FEQeaeHZnhnxFPSdn7Npk8vJ3G1ZDihpump';
  
  log('ESTRATEGIAS DISPONIBLES:\n', 'y');
  log('1. Whale Agresiva (5 wallets, 98% balance)', 'c');
  log('2. Orgánica Gradual (15 wallets, 0.05-0.20 SOL)', 'c');
  log('3. Piramidal (5 compras decrecientes)', 'c');
  log('4. Take Profit (venta escalonada)', 'c');
  log('5. DCA (compras periódicas)', 'c');
  log('\n6. EJECUTAR TODO (secuencial)\n', 'c');
  
  // Para este ejemplo, ejecutamos la estrategia 1
  // Puedes cambiar esto o agregar un prompt para selección
  
  const estrategia = process.argv[2] || '1';
  
  switch(estrategia) {
    case '1':
      await aggressiveWhaleStrategy(wallets, tokenCA, connection);
      break;
    case '2':
      await organicGradualStrategy(wallets, tokenCA, connection);
      break;
    case '3':
      await pyramidStrategy(wallets, tokenCA, connection);
      break;
    case '4':
      await takeProfitStrategy(wallets, tokenCA, connection);
      break;
    case '5':
      await dcaStrategy(wallets[0], tokenCA, connection, 0.5, 5);
      break;
    case '6':
      log('\n🔥 EJECUTANDO TODAS LAS ESTRATEGIAS\n', 'g');
      await aggressiveWhaleStrategy(wallets, tokenCA, connection);
      await new Promise(r => setTimeout(r, 10000));
      await organicGradualStrategy(wallets, tokenCA, connection);
      await new Promise(r => setTimeout(r, 10000));
      await pyramidStrategy(wallets, tokenCA, connection);
      break;
    default:
      log('Estrategia no válida. Usa: node advanced-strategies.js [1-6]', 'r');
  }
  
  log('\n✅ COMPLETADO\n', 'g');
}

main().catch(e => {
  console.error('ERROR:', e.message);
  process.exit(1);
});
