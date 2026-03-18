const { 
  Connection, 
  PublicKey,
  Transaction,
  TransactionInstruction,
  SystemProgram,
  LAMPORTS_PER_SOL,
  ComputeBudgetProgram
} = require('@solana/web3.js');
const axios = require('axios');
require('dotenv').config();

class PumpFunBundler {
  constructor(walletManager) {
    this.walletManager = walletManager;
    this.connection = new Connection(
      process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com',
      'confirmed'
    );
    
    // Program ID de Pump.fun
    this.PUMPFUN_PROGRAM_ID = new PublicKey(
      process.env.PUMPFUN_PROGRAM_ID || '6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P'
    );
    
    this.PUMPFUN_API = process.env.PUMPFUN_API_URL || 'https://pumpportal.fun/api';
  }

  /**
   * Ejecuta un bundle de compra/venta en Pump.fun
   * @param {Object} config - Configuración del bundle
   * @returns {Object} Resultado del bundle
   */
  async executeBundle(config) {
    const {
      tokenMint,
      buyPercentage = 80,
      sellPercentage = 20,
      totalAmountSOL,
      slippageBps = 500, // 5% slippage
      priorityFee = 0.0001
    } = config;

    try {
      console.log(`🚀 Iniciando bundle para token: ${tokenMint}`);
      console.log(`📊 Configuración: ${buyPercentage}% compra, ${sellPercentage}% venta`);

      const wallets = this.walletManager.getSecondaryWallets()
        .filter(w => w.status === 'funded' && w.balance > 0);

      if (wallets.length === 0) {
        throw new Error('No hay wallets fondeadas disponibles');
      }

      const buyWalletCount = Math.ceil(wallets.length * (buyPercentage / 100));
      const sellWalletCount = wallets.length - buyWalletCount;

      const buyWallets = wallets.slice(0, buyWalletCount);
      const sellWallets = wallets.slice(buyWalletCount);

      console.log(`👛 ${buyWalletCount} wallets comprarán, ${sellWalletCount} venderán`);

      // Fase 1: Ejecutar compras de manera natural (con delays)
      const buyResults = await this.executeBuys(tokenMint, buyWallets, totalAmountSOL, slippageBps, priorityFee);

      // Pequeña pausa antes de las ventas
      console.log('⏳ Esperando antes de ejecutar ventas...');
      await this.randomDelay(2000, 5000);

      // Fase 2: Ejecutar ventas parciales
      const sellResults = await this.executeSells(tokenMint, sellWallets, sellPercentage, slippageBps, priorityFee);

      const totalBuys = buyResults.filter(r => r.success).length;
      const totalSells = sellResults.filter(r => r.success).length;

      console.log(`\n✅ Bundle completado: ${totalBuys} compras, ${totalSells} ventas`);

      return {
        success: true,
        buyResults,
        sellResults,
        stats: {
          totalBuys,
          totalSells,
          buysFailed: buyResults.filter(r => !r.success).length,
          sellsFailed: sellResults.filter(r => !r.success).length
        }
      };

    } catch (error) {
      console.error('❌ Error ejecutando bundle:', error);
      throw error;
    }
  }

  /**
   * Ejecuta compras desde múltiples wallets
   * @param {string} tokenMint 
   * @param {Array} wallets 
   * @param {number} totalAmountSOL 
   * @param {number} slippageBps 
   * @param {number} priorityFee 
   * @returns {Array}
   */
  async executeBuys(tokenMint, wallets, totalAmountSOL, slippageBps, priorityFee) {
    const results = [];
    const amountPerWallet = totalAmountSOL / wallets.length;

    console.log(`\n💰 Ejecutando ${wallets.length} compras...`);

    for (const wallet of wallets) {
      try {
        // Delay aleatorio para simular comportamiento natural
        await this.randomDelay(500, 2000);

        const keypair = this.walletManager.getKeypairFromPrivateKey(wallet.privateKey);
        
        const signature = await this.buyToken(
          keypair,
          tokenMint,
          amountPerWallet,
          slippageBps,
          priorityFee
        );

        console.log(`✅ Compra exitosa desde ${wallet.publicKey.substring(0, 8)}... - ${signature}`);
        
        this.walletManager.updateWalletStatus(wallet.id, 'active');
        
        results.push({
          wallet: wallet.id,
          signature,
          amount: amountPerWallet,
          success: true,
          timestamp: new Date().toISOString()
        });

      } catch (error) {
        console.error(`❌ Error comprando desde ${wallet.publicKey}:`, error.message);
        results.push({
          wallet: wallet.id,
          success: false,
          error: error.message
        });
      }
    }

    return results;
  }

  /**
   * Ejecuta ventas desde múltiples wallets
   * @param {string} tokenMint 
   * @param {Array} wallets 
   * @param {number} sellPercentage 
   * @param {number} slippageBps 
   * @param {number} priorityFee 
   * @returns {Array}
   */
  async executeSells(tokenMint, wallets, sellPercentage, slippageBps, priorityFee) {
    const results = [];

    console.log(`\n💸 Ejecutando ${wallets.length} ventas parciales (${sellPercentage}%)...`);

    for (const wallet of wallets) {
      try {
        // Delay aleatorio
        await this.randomDelay(500, 2000);

        const keypair = this.walletManager.getKeypairFromPrivateKey(wallet.privateKey);
        
        // Obtener balance de tokens
        const tokenBalance = await this.getTokenBalance(keypair.publicKey, tokenMint);
        
        if (tokenBalance > 0) {
          const amountToSell = tokenBalance * (sellPercentage / 100);
          
          const signature = await this.sellToken(
            keypair,
            tokenMint,
            amountToSell,
            slippageBps,
            priorityFee
          );

          console.log(`✅ Venta exitosa desde ${wallet.publicKey.substring(0, 8)}... - ${signature}`);
          
          results.push({
            wallet: wallet.id,
            signature,
            amount: amountToSell,
            success: true,
            timestamp: new Date().toISOString()
          });
        } else {
          console.log(`⚠️ No hay tokens para vender en ${wallet.publicKey.substring(0, 8)}...`);
        }

      } catch (error) {
        console.error(`❌ Error vendiendo desde ${wallet.publicKey}:`, error.message);
        results.push({
          wallet: wallet.id,
          success: false,
          error: error.message
        });
      }
    }

    return results;
  }

  /**
   * Compra tokens usando la API de Pump.fun
   * @param {Keypair} keypair 
   * @param {string} tokenMint 
   * @param {number} amountSOL 
   * @param {number} slippageBps 
   * @param {number} priorityFee 
   * @returns {string} Signature
   */
  async buyToken(keypair, tokenMint, amountSOL, slippageBps, priorityFee) {
    try {
      // Obtener la transacción de compra de la API de Pump.fun
      const response = await axios.post(`${this.PUMPFUN_API}/trade-local`, {
        publicKey: keypair.publicKey.toString(),
        action: 'buy',
        mint: tokenMint,
        amount: amountSOL,
        denominatedInSol: 'true',
        slippage: slippageBps,
        priorityFee: priorityFee,
        pool: 'pump'
      });

      if (response.data && response.data.success) {
        // La API devuelve una transacción serializada
        const txBuffer = Buffer.from(response.data.transaction, 'base64');
        const transaction = Transaction.from(txBuffer);
        
        // Firmar y enviar
        transaction.sign(keypair);
        const signature = await this.connection.sendRawTransaction(transaction.serialize());
        await this.connection.confirmTransaction(signature, 'confirmed');
        
        return signature;
      } else {
        throw new Error('Error en respuesta de API de Pump.fun');
      }

    } catch (error) {
      console.error('Error en buyToken:', error.message);
      throw error;
    }
  }

  /**
   * Vende tokens usando la API de Pump.fun
   * @param {Keypair} keypair 
   * @param {string} tokenMint 
   * @param {number} amount 
   * @param {number} slippageBps 
   * @param {number} priorityFee 
   * @returns {string} Signature
   */
  async sellToken(keypair, tokenMint, amount, slippageBps, priorityFee) {
    try {
      const response = await axios.post(`${this.PUMPFUN_API}/trade-local`, {
        publicKey: keypair.publicKey.toString(),
        action: 'sell',
        mint: tokenMint,
        amount: amount,
        denominatedInSol: 'false',
        slippage: slippageBps,
        priorityFee: priorityFee,
        pool: 'pump'
      });

      if (response.data && response.data.success) {
        const txBuffer = Buffer.from(response.data.transaction, 'base64');
        const transaction = Transaction.from(txBuffer);
        
        transaction.sign(keypair);
        const signature = await this.connection.sendRawTransaction(transaction.serialize());
        await this.connection.confirmTransaction(signature, 'confirmed');
        
        return signature;
      } else {
        throw new Error('Error en respuesta de API de Pump.fun');
      }

    } catch (error) {
      console.error('Error en sellToken:', error.message);
      throw error;
    }
  }

  /**
   * Obtiene el balance de tokens de una wallet
   * @param {PublicKey} walletPublicKey 
   * @param {string} tokenMint 
   * @returns {number}
   */
  async getTokenBalance(walletPublicKey, tokenMint) {
    try {
      const tokenAccounts = await this.connection.getParsedTokenAccountsByOwner(
        walletPublicKey,
        { mint: new PublicKey(tokenMint) }
      );

      if (tokenAccounts.value.length > 0) {
        const balance = tokenAccounts.value[0].account.data.parsed.info.tokenAmount.uiAmount;
        return balance;
      }
      
      return 0;
    } catch (error) {
      console.error('Error obteniendo balance de tokens:', error);
      return 0;
    }
  }

  /**
   * Genera un delay aleatorio para simular comportamiento natural
   * @param {number} min - Mínimo en ms
   * @param {number} max - Máximo en ms
   */
  async randomDelay(min, max) {
    const delay = Math.floor(Math.random() * (max - min + 1)) + min;
    return new Promise(resolve => setTimeout(resolve, delay));
  }

  /**
   * Vende todos los tokens de todas las wallets activas
   * @param {string} tokenMint 
   * @param {number} slippageBps 
   * @param {number} priorityFee 
   * @returns {Object}
   */
  async sellAllTokens(tokenMint, slippageBps = 500, priorityFee = 0.0001) {
    const wallets = this.walletManager.getSecondaryWallets()
      .filter(w => w.status === 'active');

    console.log(`\n💸 Vendiendo todos los tokens de ${wallets.length} wallets...`);

    const results = [];

    for (const wallet of wallets) {
      try {
        await this.randomDelay(500, 2000);

        const keypair = this.walletManager.getKeypairFromPrivateKey(wallet.privateKey);
        const tokenBalance = await this.getTokenBalance(keypair.publicKey, tokenMint);

        if (tokenBalance > 0) {
          const signature = await this.sellToken(
            keypair,
            tokenMint,
            tokenBalance,
            slippageBps,
            priorityFee
          );

          console.log(`✅ Vendido todo desde ${wallet.publicKey.substring(0, 8)}... - ${signature}`);
          
          results.push({
            wallet: wallet.id,
            signature,
            amount: tokenBalance,
            success: true
          });
        }

      } catch (error) {
        console.error(`❌ Error vendiendo desde ${wallet.publicKey}:`, error.message);
        results.push({
          wallet: wallet.id,
          success: false,
          error: error.message
        });
      }
    }

    const successful = results.filter(r => r.success).length;
    console.log(`\n✅ Ventas completadas: ${successful}/${wallets.length}`);

    return {
      success: true,
      results,
      totalSold: successful
    };
  }
}

module.exports = PumpFunBundler;
