import { Keypair, PublicKey } from '@solana/web3.js';
import bs58 from 'bs58';
import fs from 'fs';
import path from 'path';
import { WalletData, WalletStatus } from '../types';

/**
 * Gestor de Wallets - TypeScript Edition
 * Maneja la creación, almacenamiento y gestión de wallets
 */
class WalletManager {
  private walletsFile: string;
  private wallets: WalletData[];

  constructor() {
    this.walletsFile = path.join(__dirname, '../../data/wallets.json');
    this.wallets = this.loadWallets();
  }

  /**
   * Genera nuevas wallets de Solana
   * @param count - Número de wallets (13-20 recomendado)
   * @returns Array de wallets
   */
  generateWallets(count: number = 15): WalletData[] {
    const newWallets: WalletData[] = [];

    for (let i = 0; i < count; i++) {
      const keypair = Keypair.generate();
      newWallets.push({
        id: `wallet_${Date.now()}_${i}`,
        publicKey: keypair.publicKey.toString(),
        privateKey: bs58.encode(keypair.secretKey),
        balance: 0,
        status: WalletStatus.CREATED,
        createdAt: new Date().toISOString(),
      });
    }

    this.wallets = newWallets;
    this.saveWallets();

    console.log(`✅ ${count} wallets generadas exitosamente`);
    return newWallets;
  }

  /**
   * Obtiene un Keypair desde una clave privada en base58
   * @param privateKeyBase58 - Clave privada en formato base58
   * @returns Keypair
   */
  getKeypairFromPrivateKey(privateKeyBase58: string): Keypair {
    const secretKey = bs58.decode(privateKeyBase58);
    return Keypair.fromSecretKey(secretKey);
  }

  /**
   * Obtiene todas las wallets secundarias
   * @returns Array de wallets
   */
  getSecondaryWallets(): WalletData[] {
    return this.wallets;
  }

  /**
   * Obtiene wallets filtradas por estado
   * @param status - Estado a filtrar
   * @returns Array de wallets
   */
  getWalletsByStatus(status: WalletStatus): WalletData[] {
    return this.wallets.filter((w) => w.status === status);
  }

  /**
   * Obtiene una wallet por su ID
   * @param walletId - ID de la wallet
   * @returns Wallet o undefined
   */
  getWalletById(walletId: string): WalletData | undefined {
    return this.wallets.find((w) => w.id === walletId);
  }

  /**
   * Obtiene una wallet por su clave pública
   * @param publicKey - Clave pública
   * @returns Wallet o undefined
   */
  getWalletByPublicKey(publicKey: string): WalletData | undefined {
    return this.wallets.find((w) => w.publicKey === publicKey);
  }

  /**
   * Actualiza el balance de una wallet
   * @param walletId - ID de la wallet
   * @param balance - Nuevo balance
   */
  updateWalletBalance(walletId: string, balance: number): void {
    const wallet = this.getWalletById(walletId);
    if (wallet) {
      wallet.balance = balance;
      wallet.lastUpdated = new Date().toISOString();
      this.saveWallets();
    }
  }

  /**
   * Actualiza el estado de una wallet
   * @param walletId - ID de la wallet
   * @param status - Nuevo estado
   */
  updateWalletStatus(walletId: string, status: WalletStatus): void {
    const wallet = this.getWalletById(walletId);
    if (wallet) {
      wallet.status = status;
      wallet.lastUpdated = new Date().toISOString();
      this.saveWallets();
    }
  }

  /**
   * Actualiza múltiples wallets en lote
   * @param updates - Array de actualizaciones {id, balance?, status?}
   */
  batchUpdate(
    updates: Array<{
      id: string;
      balance?: number;
      status?: WalletStatus;
    }>
  ): void {
    updates.forEach(({ id, balance, status }) => {
      const wallet = this.getWalletById(id);
      if (wallet) {
        if (balance !== undefined) wallet.balance = balance;
        if (status !== undefined) wallet.status = status;
        wallet.lastUpdated = new Date().toISOString();
      }
    });
    this.saveWallets();
  }

  /**
   * Limpia todas las wallets
   */
  clearWallets(): void {
    this.wallets = [];
    this.saveWallets();
    console.log('🗑️ Todas las wallets han sido eliminadas');
  }

  /**
   * Guarda las wallets en el archivo JSON
   */
  private saveWallets(): void {
    const dir = path.dirname(this.walletsFile);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(this.walletsFile, JSON.stringify(this.wallets, null, 2));
  }

  /**
   * Carga las wallets desde el archivo JSON
   * @returns Array de wallets
   */
  private loadWallets(): WalletData[] {
    try {
      if (fs.existsSync(this.walletsFile)) {
        const data = fs.readFileSync(this.walletsFile, 'utf8');
        return JSON.parse(data);
      }
    } catch (error: any) {
      console.error('Error cargando wallets:', error.message);
    }
    return [];
  }

  /**
   * Obtiene estadísticas de las wallets
   * @returns Objeto con estadísticas
   */
  getStats(): {
    totalWallets: number;
    totalBalance: number;
    statusCount: Record<string, number>;
    averageBalance: number;
  } {
    const totalWallets = this.wallets.length;
    const totalBalance = this.wallets.reduce((sum, w) => sum + w.balance, 0);
    const statusCount = this.wallets.reduce((acc, w) => {
      acc[w.status] = (acc[w.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      totalWallets,
      totalBalance,
      statusCount,
      averageBalance: totalWallets > 0 ? totalBalance / totalWallets : 0,
    };
  }

  /**
   * Exporta las direcciones públicas (sin claves privadas)
   * @returns Array de datos públicos
   */
  exportPublicAddresses(): Omit<WalletData, 'privateKey'>[] {
    return this.wallets.map((w) => ({
      id: w.id,
      publicKey: w.publicKey,
      balance: w.balance,
      status: w.status,
      createdAt: w.createdAt,
      lastUpdated: w.lastUpdated,
    }));
  }

  /**
   * Obtiene todos los Keypairs de las wallets activas
   * @returns Array de Keypairs
   */
  getActiveKeypairs(): Keypair[] {
    return this.wallets
      .filter((w) => w.status === WalletStatus.FUNDED || w.status === WalletStatus.ACTIVE)
      .map((w) => this.getKeypairFromPrivateKey(w.privateKey));
  }

  /**
   * Obtiene las claves públicas de las wallets
   * @param status - Filtrar por estado (opcional)
   * @returns Array de PublicKeys
   */
  getPublicKeys(status?: WalletStatus): PublicKey[] {
    const wallets = status
      ? this.wallets.filter((w) => w.status === status)
      : this.wallets;

    return wallets.map((w) => new PublicKey(w.publicKey));
  }

  /**
   * Valida que todas las wallets tengan fondos suficientes
   * @param minBalance - Balance mínimo requerido
   * @returns true si todas tienen fondos suficientes
   */
  validateBalances(minBalance: number): boolean {
    const insufficientFunds = this.wallets.filter((w) => w.balance < minBalance);

    if (insufficientFunds.length > 0) {
      console.warn(`⚠️ ${insufficientFunds.length} wallets sin fondos suficientes`);
      return false;
    }

    return true;
  }

  /**
   * Obtiene el número de wallets
   */
  getCount(): number {
    return this.wallets.length;
  }
}

export default WalletManager;
