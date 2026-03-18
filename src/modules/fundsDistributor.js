const { 
  Connection, 
  PublicKey, 
  SystemProgram, 
  Transaction,
  LAMPORTS_PER_SOL,
  sendAndConfirmTransaction
} = require('@solana/web3.js');
require('dotenv').config();

class FundsDistributor {
  constructor(walletManager) {
    this.walletManager = walletManager;
    this.connection = new Connection(
      process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com',
      'confirmed'
    );
  }

  /**
   * Distribuye SOL desde la wallet principal a las wallets secundarias
   * @param {Keypair} mainWalletKeypair - Keypair de la wallet principal
   * @param {number} amountPerWallet - Cantidad de SOL por wallet
   * @param {Array} targetWallets - Array de wallets destino (opcional)
   * @returns {Object} Resultado de la distribución
   */
  async distributeFromMain(mainWalletKeypair, amountPerWallet, targetWallets = null) {
    try {
      const wallets = targetWallets || this.walletManager.getSecondaryWallets();
      
      if (wallets.length === 0) {
        throw new Error('No hay wallets secundarias para fondear');
      }

      console.log(`💰 Iniciando distribución de ${amountPerWallet} SOL a ${wallets.length} wallets...`);

      // Verificar balance de la wallet principal
      const mainBalance = await this.connection.getBalance(mainWalletKeypair.publicKey);
      const mainBalanceSOL = mainBalance / LAMPORTS_PER_SOL;
      const totalNeeded = amountPerWallet * wallets.length;

      console.log(`📊 Balance principal: ${mainBalanceSOL.toFixed(4)} SOL`);
      console.log(`📊 Total necesario: ${totalNeeded.toFixed(4)} SOL`);

      if (mainBalanceSOL < totalNeeded + 0.01) { // +0.01 para fees
        throw new Error(
          `Fondos insuficientes. Tienes ${mainBalanceSOL.toFixed(4)} SOL pero necesitas ${totalNeeded.toFixed(4)} SOL + fees`
        );
      }

      const results = [];
      const errors = [];

      // Distribuir en lotes para evitar sobrecarga
      const batchSize = 5;
      for (let i = 0; i < wallets.length; i += batchSize) {
        const batch = wallets.slice(i, i + batchSize);
        
        const batchPromises = batch.map(wallet => 
          this.sendSOL(mainWalletKeypair, wallet.publicKey, amountPerWallet)
            .then(signature => {
              console.log(`✅ Enviado a ${wallet.publicKey.substring(0, 8)}... - ${signature}`);
              this.walletManager.updateWalletBalance(wallet.id, amountPerWallet);
              this.walletManager.updateWalletStatus(wallet.id, 'funded');
              results.push({ wallet: wallet.id, signature, success: true });
            })
            .catch(error => {
              console.error(`❌ Error enviando a ${wallet.publicKey}:`, error.message);
              errors.push({ wallet: wallet.id, error: error.message });
            })
        );

        await Promise.all(batchPromises);
        
        // Pequeña pausa entre lotes
        if (i + batchSize < wallets.length) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      }

      console.log(`\n✅ Distribución completada: ${results.length} exitosas, ${errors.length} fallidas`);

      return {
        success: true,
        totalSent: results.length,
        totalFailed: errors.length,
        results,
        errors
      };

    } catch (error) {
      console.error('❌ Error en distribución:', error);
      throw error;
    }
  }

  /**
   * Envía SOL de una wallet a otra
   * @param {Keypair} fromKeypair 
   * @param {string} toPublicKey 
   * @param {number} amountSOL 
   * @returns {string} Signature de la transacción
   */
  async sendSOL(fromKeypair, toPublicKey, amountSOL) {
    const toPubkey = new PublicKey(toPublicKey);
    const lamports = Math.floor(amountSOL * LAMPORTS_PER_SOL);

    const transaction = new Transaction().add(
      SystemProgram.transfer({
        fromPubkey: fromKeypair.publicKey,
        toPubkey: toPubkey,
        lamports: lamports,
      })
    );

    const signature = await sendAndConfirmTransaction(
      this.connection,
      transaction,
      [fromKeypair],
      { commitment: 'confirmed' }
    );

    return signature;
  }

  /**
   * Recupera todos los fondos de las wallets secundarias a la principal
   * @param {string} mainWalletAddress - Dirección de la wallet principal
   * @param {Array} secondaryWallets - Array de wallets secundarias con privateKey
   * @returns {Object} Resultado de la recuperación
   */
  async recoverAllFunds(mainWalletAddress, secondaryWallets = null) {
    try {
      const wallets = secondaryWallets || this.walletManager.getSecondaryWallets();
      
      console.log(`🔄 Iniciando recuperación de fondos de ${wallets.length} wallets...`);

      const results = [];
      const errors = [];
      let totalRecovered = 0;

      for (const wallet of wallets) {
        try {
          const keypair = this.walletManager.getKeypairFromPrivateKey(wallet.privateKey);
          const balance = await this.connection.getBalance(keypair.publicKey);
          const balanceSOL = balance / LAMPORTS_PER_SOL;

          // Reservar para fee de transacción (0.000005 SOL típicamente)
          const feeReserve = 0.00001;
          const amountToSend = balanceSOL - feeReserve;

          if (amountToSend > 0) {
            const signature = await this.sendSOL(keypair, mainWalletAddress, amountToSend);
            console.log(`✅ Recuperado ${amountToSend.toFixed(6)} SOL de ${wallet.publicKey.substring(0, 8)}...`);
            
            totalRecovered += amountToSend;
            this.walletManager.updateWalletStatus(wallet.id, 'recovered');
            this.walletManager.updateWalletBalance(wallet.id, 0);
            
            results.push({
              wallet: wallet.id,
              amount: amountToSend,
              signature,
              success: true
            });
          } else {
            console.log(`⚠️ Wallet ${wallet.publicKey.substring(0, 8)}... sin fondos suficientes`);
          }

          // Pequeña pausa entre transacciones
          await new Promise(resolve => setTimeout(resolve, 500));

        } catch (error) {
          console.error(`❌ Error recuperando de ${wallet.publicKey}:`, error.message);
          errors.push({ wallet: wallet.id, error: error.message });
        }
      }

      console.log(`\n✅ Recuperación completada: ${totalRecovered.toFixed(6)} SOL recuperados`);

      return {
        success: true,
        totalRecovered,
        walletsProcessed: results.length,
        errors: errors.length,
        results,
        errorDetails: errors
      };

    } catch (error) {
      console.error('❌ Error en recuperación:', error);
      throw error;
    }
  }

  /**
   * Obtiene el balance de una wallet
   * @param {string} publicKey 
   * @returns {number} Balance en SOL
   */
  async getBalance(publicKey) {
    const pubkey = new PublicKey(publicKey);
    const balance = await this.connection.getBalance(pubkey);
    return balance / LAMPORTS_PER_SOL;
  }

  /**
   * Actualiza los balances de todas las wallets secundarias
   * @returns {Array}
   */
  async updateAllBalances() {
    const wallets = this.walletManager.getSecondaryWallets();
    const balances = [];

    for (const wallet of wallets) {
      try {
        const balance = await this.getBalance(wallet.publicKey);
        this.walletManager.updateWalletBalance(wallet.id, balance);
        balances.push({ id: wallet.id, balance });
      } catch (error) {
        console.error(`Error obteniendo balance de ${wallet.id}:`, error.message);
      }
    }

    return balances;
  }
}

module.exports = FundsDistributor;
