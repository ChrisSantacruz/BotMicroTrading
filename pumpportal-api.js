/**
 * PUMPPORTAL API MODULE
 * Módulo reutilizable para interactuar con PumpPortal API
 */

const { Connection, Keypair, VersionedTransaction } = require('@solana/web3.js');
const bs58 = require('bs58');
const fetch = require('node-fetch');

/**
 * Comprar tokens en Pump.fun usando PumpPortal API
 * @param {Object} wallet - Wallet con publicKey y privateKey
 * @param {string} mint - Contract address del token
 * @param {number} amountSOL - Cantidad de SOL a gastar
 * @param {Connection} connection - Conexión a Solana
 * @param {Object} options - Opciones adicionales
 * @returns {Promise<Object>} - {success: boolean, signature: string}
 */
async function buyToken(wallet, mint, amountSOL, connection, options = {}) {
  const {
    slippage = 10,
    priorityFee = 0.0005,
    pool = 'pump',
    maxRetries = 3,
    skipPreflight = false
  } = options;

  try {
    const keypair = Keypair.fromSecretKey(bs58.decode(wallet.privateKey));
    
    // Llamar a PumpPortal API para obtener la transacción
    const response = await fetch('https://pumpportal.fun/api/trade-local', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        publicKey: wallet.publicKey,
        action: 'buy',
        mint: mint,
        denominatedInSol: 'true',
        amount: amountSOL,
        slippage: slippage,
        priorityFee: priorityFee,
        pool: pool
      })
    });
    
    if (response.status !== 200) {
      const errorText = await response.text();
      throw new Error(`PumpPortal API error: ${response.status} - ${errorText}`);
    }
    
    // Deserializar la transacción
    const data = await response.arrayBuffer();
    const tx = VersionedTransaction.deserialize(new Uint8Array(data));
    
    // Firmar la transacción
    tx.sign([keypair]);
    
    // Enviar la transacción
    const signature = await connection.sendTransaction(tx, {
      skipPreflight: skipPreflight,
      maxRetries: maxRetries
    });
    
    // Confirmar la transacción
    await connection.confirmTransaction(signature, 'confirmed');
    
    return { success: true, signature };
    
  } catch (error) {
    throw new Error(`Error en buyToken: ${error.message}`);
  }
}

/**
 * Vender tokens en Pump.fun usando PumpPortal API
 * @param {Object} wallet - Wallet con publicKey y privateKey
 * @param {string} mint - Contract address del token
 * @param {number|string} amount - Cantidad de tokens o porcentaje ("50%", "100%")
 * @param {Connection} connection - Conexión a Solana
 * @param {Object} options - Opciones adicionales
 * @returns {Promise<Object>} - {success: boolean, signature: string}
 */
async function sellToken(wallet, mint, amount, connection, options = {}) {
  const {
    slippage = 10,
    priorityFee = 0.0005,
    pool = 'pump',
    maxRetries = 3,
    skipPreflight = false
  } = options;

  try {
    const keypair = Keypair.fromSecretKey(bs58.decode(wallet.privateKey));
    
    // Llamar a PumpPortal API para obtener la transacción
    const response = await fetch('https://pumpportal.fun/api/trade-local', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        publicKey: wallet.publicKey,
        action: 'sell',
        mint: mint,
        denominatedInSol: 'false',
        amount: amount,
        slippage: slippage,
        priorityFee: priorityFee,
        pool: pool
      })
    });
    
    if (response.status !== 200) {
      const errorText = await response.text();
      throw new Error(`PumpPortal API error: ${response.status} - ${errorText}`);
    }
    
    // Deserializar la transacción
    const data = await response.arrayBuffer();
    const tx = VersionedTransaction.deserialize(new Uint8Array(data));
    
    // Firmar la transacción
    tx.sign([keypair]);
    
    // Enviar la transacción
    const signature = await connection.sendTransaction(tx, {
      skipPreflight: skipPreflight,
      maxRetries: maxRetries
    });
    
    // Confirmar la transacción
    await connection.confirmTransaction(signature, 'confirmed');
    
    return { success: true, signature };
    
  } catch (error) {
    throw new Error(`Error en sellToken: ${error.message}`);
  }
}

/**
 * Ejecutar estrategia de compra con múltiples wallets
 * @param {Array} wallets - Array de wallets
 * @param {string} mint - Contract address del token
 * @param {Function} amountCalculator - Función para calcular monto por wallet
 * @param {Connection} connection - Conexión a Solana
 * @param {Object} options - Opciones adicionales
 * @returns {Promise<Object>} - {successCount: number, results: Array}
 */
async function executeMultiWalletBuy(wallets, mint, amountCalculator, connection, options = {}) {
  const {
    delayBetweenTx = 2000,
    onProgress = null,
    stopOnError = false
  } = options;

  const results = [];
  let successCount = 0;

  for (let i = 0; i < wallets.length; i++) {
    const wallet = wallets[i];
    
    try {
      if (onProgress) {
        onProgress(i, wallets.length, wallet);
      }
      
      const amount = await amountCalculator(wallet, connection);
      
      const result = await buyToken(wallet, mint, amount, connection, options);
      
      results.push({
        wallet: wallet.publicKey,
        success: true,
        signature: result.signature,
        amount: amount
      });
      
      successCount++;
      
      if (i < wallets.length - 1) {
        await new Promise(resolve => setTimeout(resolve, delayBetweenTx));
      }
      
    } catch (error) {
      results.push({
        wallet: wallet.publicKey,
        success: false,
        error: error.message
      });
      
      if (stopOnError) {
        break;
      }
      
      // Delay más largo en caso de error
      await new Promise(resolve => setTimeout(resolve, delayBetweenTx * 2));
    }
  }

  return { successCount, results };
}

module.exports = {
  buyToken,
  sellToken,
  executeMultiWalletBuy
};
