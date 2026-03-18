const { Keypair } = require('@solana/web3.js');
const bs58 = require('bs58');
const fs = require('fs');
const path = require('path');

class WalletManager {
  constructor() {
    this.walletsFile = path.join(__dirname, '../data/wallets.json');
    this.wallets = this.loadWallets();
  }

  /**
   * Genera nuevas wallets de Solana
   * @param {number} count - Número de wallets a generar (13-20 recomendado)
   * @returns {Array} Array de objetos con publicKey y privateKey
   */
  generateWallets(count = 15) {
    const newWallets = [];
    
    for (let i = 0; i < count; i++) {
      const keypair = Keypair.generate();
      newWallets.push({
        id: `wallet_${Date.now()}_${i}`,
        publicKey: keypair.publicKey.toString(),
        privateKey: bs58.encode(keypair.secretKey),
        balance: 0,
        status: 'created',
        createdAt: new Date().toISOString()
      });
    }

    this.wallets = newWallets;
    this.saveWallets();
    
    console.log(`✅ ${count} wallets generadas exitosamente`);
    return newWallets;
  }

  /**
   * Obtiene un Keypair desde una clave privada en base58
   * @param {string} privateKeyBase58 
   * @returns {Keypair}
   */
  getKeypairFromPrivateKey(privateKeyBase58) {
    const secretKey = bs58.decode(privateKeyBase58);
    return Keypair.fromSecretKey(secretKey);
  }

  /**
   * Obtiene todas las wallets secundarias
   * @returns {Array}
   */
  getSecondaryWallets() {
    return this.wallets;
  }

  /**
   * Obtiene una wallet por su ID
   * @param {string} walletId 
   * @returns {Object}
   */
  getWalletById(walletId) {
    return this.wallets.find(w => w.id === walletId);
  }

  /**
   * Actualiza el balance de una wallet
   * @param {string} walletId 
   * @param {number} balance 
   */
  updateWalletBalance(walletId, balance) {
    const wallet = this.getWalletById(walletId);
    if (wallet) {
      wallet.balance = balance;
      wallet.lastUpdated = new Date().toISOString();
      this.saveWallets();
    }
  }

  /**
   * Actualiza el estado de una wallet
   * @param {string} walletId 
   * @param {string} status - 'created', 'funded', 'active', 'recovered'
   */
  updateWalletStatus(walletId, status) {
    const wallet = this.getWalletById(walletId);
    if (wallet) {
      wallet.status = status;
      wallet.lastUpdated = new Date().toISOString();
      this.saveWallets();
    }
  }

  /**
   * Limpia todas las wallets (útil para empezar de nuevo)
   */
  clearWallets() {
    this.wallets = [];
    this.saveWallets();
    console.log('🗑️ Todas las wallets han sido eliminadas');
  }

  /**
   * Guarda las wallets en el archivo JSON
   */
  saveWallets() {
    const dir = path.dirname(this.walletsFile);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(this.walletsFile, JSON.stringify(this.wallets, null, 2));
  }

  /**
   * Carga las wallets desde el archivo JSON
   * @returns {Array}
   */
  loadWallets() {
    try {
      if (fs.existsSync(this.walletsFile)) {
        const data = fs.readFileSync(this.walletsFile, 'utf8');
        return JSON.parse(data);
      }
    } catch (error) {
      console.error('Error cargando wallets:', error.message);
    }
    return [];
  }

  /**
   * Obtiene estadísticas de las wallets
   * @returns {Object}
   */
  getStats() {
    const totalWallets = this.wallets.length;
    const totalBalance = this.wallets.reduce((sum, w) => sum + w.balance, 0);
    const statusCount = this.wallets.reduce((acc, w) => {
      acc[w.status] = (acc[w.status] || 0) + 1;
      return acc;
    }, {});

    return {
      totalWallets,
      totalBalance,
      statusCount,
      averageBalance: totalWallets > 0 ? totalBalance / totalWallets : 0
    };
  }

  /**
   * Exporta las direcciones públicas (sin claves privadas)
   * @returns {Array}
   */
  exportPublicAddresses() {
    return this.wallets.map(w => ({
      id: w.id,
      publicKey: w.publicKey,
      balance: w.balance,
      status: w.status
    }));
  }
}

module.exports = WalletManager;
