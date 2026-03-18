import { Connection, Keypair, PublicKey, Transaction, SystemProgram, LAMPORTS_PER_SOL } from '@solana/web3.js';
import { WalletData } from '../types';

/**
 * Motor de Dispersión en Árbol (Tree Distribution)
 * Rompe el vínculo visual entre billeteras usando estructura de ramas
 */
export class TreeDistributor {
  private connection: Connection;

  constructor(connection: Connection) {
    this.connection = connection;
  }

  /**
   * Genera estructura de árbol para distribución
   * @param wallets - Array de wallets
   * @returns Estructura de árbol {parent: [children]}
   */
  generateTreeStructure(wallets: WalletData[]): Map<number, number[]> {
    const tree = new Map<number, number[]>();
    
    // Configuración del árbol: cada nodo tiene 2-3 hijos
    const childrenPerNode = [2, 3];
    let currentLevel = [0]; // Empezar con la wallet principal
    let nextLevel: number[] = [];
    let walletIndex = 1;

    while (walletIndex < wallets.length) {
      for (const parentIndex of currentLevel) {
        const numChildren = childrenPerNode[Math.floor(Math.random() * childrenPerNode.length)];
        const children: number[] = [];

        for (let i = 0; i < numChildren && walletIndex < wallets.length; i++) {
          children.push(walletIndex);
          nextLevel.push(walletIndex);
          walletIndex++;
        }

        if (children.length > 0) {
          tree.set(parentIndex, children);
        }
      }

      currentLevel = [...nextLevel];
      nextLevel = [];
    }

    console.log('🌳 Estructura de árbol generada:');
    tree.forEach((children, parent) => {
      console.log(`   Wallet #${parent} → [${children.join(', ')}]`);
    });

    return tree;
  }

  /**
   * Distribuye fondos usando estructura de árbol
   * @param mainWallet - Keypair de la wallet principal
   * @param wallets - Array de wallets secundarias
   * @param totalAmount - Cantidad total a distribuir (SOL)
   */
  async distributeInTree(
    mainWallet: Keypair,
    wallets: WalletData[],
    totalAmount: number
  ): Promise<{ success: boolean; tree: Map<number, number[]>; signatures: string[] }> {
    console.log('🌳 Iniciando distribución en árbol...');

    const tree = this.generateTreeStructure(wallets);
    const signatures: string[] = [];
    const amountPerWallet = totalAmount / wallets.length;

    // Fase 1: Distribuir a las ramas principales
    const level1Children = tree.get(0) || [];
    
    for (const childIndex of level1Children) {
      const childWallet = wallets[childIndex];
      // Calcular cuántos descendientes tiene esta rama
      const descendants = this.countDescendants(tree, childIndex);
      const amountForBranch = amountPerWallet * (descendants + 1);

      try {
        const signature = await this.sendSOL(
          mainWallet,
          new PublicKey(childWallet.publicKey),
          amountForBranch
        );
        signatures.push(signature);
        console.log(`✅ Nivel 1: ${amountForBranch.toFixed(4)} SOL → Wallet #${childIndex}`);
        
        // Delay aleatorio entre 100-500ms para simular comportamiento humano
        await this.randomDelay(100, 500);
      } catch (error: any) {
        console.error(`❌ Error distribuyendo a wallet #${childIndex}:`, error.message);
      }
    }

    // Fase 2: Distribuir en cascada por niveles
    for (const [parentIndex, children] of tree.entries()) {
      if (parentIndex === 0) continue; // Ya procesamos nivel 1

      for (const childIndex of children) {
        const parentWallet = wallets[parentIndex];
        const childWallet = wallets[childIndex];
        const descendants = this.countDescendants(tree, childIndex);
        const amountForBranch = amountPerWallet * (descendants + 1);

        try {
          // Usar la wallet padre para enviar a los hijos
          const parentKeypair = this.reconstructKeypair(parentWallet.privateKey);
          
          const signature = await this.sendSOL(
            parentKeypair,
            new PublicKey(childWallet.publicKey),
            amountForBranch
          );
          signatures.push(signature);
          console.log(`✅ Cascada: ${amountForBranch.toFixed(4)} SOL → Wallet #${childIndex} (desde #${parentIndex})`);
          
          await this.randomDelay(100, 500);
        } catch (error: any) {
          console.error(`❌ Error en cascada ${parentIndex}→${childIndex}:`, error.message);
        }
      }
    }

    console.log(`\n✅ Distribución en árbol completada: ${signatures.length} transacciones`);
    return { success: true, tree, signatures };
  }

  /**
   * Cuenta descendientes de un nodo
   */
  private countDescendants(tree: Map<number, number[]>, nodeIndex: number): number {
    const children = tree.get(nodeIndex);
    if (!children || children.length === 0) return 0;

    let count = children.length;
    for (const child of children) {
      count += this.countDescendants(tree, child);
    }
    return count;
  }

  /**
   * Envía SOL de una wallet a otra
   */
  private async sendSOL(
    from: Keypair,
    to: PublicKey,
    amount: number
  ): Promise<string> {
    const transaction = new Transaction().add(
      SystemProgram.transfer({
        fromPubkey: from.publicKey,
        toPubkey: to,
        lamports: Math.floor(amount * LAMPORTS_PER_SOL),
      })
    );

    const { blockhash, lastValidBlockHeight } = await this.connection.getLatestBlockhash();
    transaction.recentBlockhash = blockhash;
    transaction.feePayer = from.publicKey;

    transaction.sign(from);

    const signature = await this.connection.sendRawTransaction(transaction.serialize());
    await this.connection.confirmTransaction({
      signature,
      blockhash,
      lastValidBlockHeight,
    });

    return signature;
  }

  /**
   * Reconstruye Keypair desde private key
   */
  private reconstructKeypair(privateKey: string): Keypair {
    const bs58 = require('bs58');
    return Keypair.fromSecretKey(bs58.decode(privateKey));
  }

  /**
   * Delay aleatorio para simular comportamiento humano
   */
  private randomDelay(min: number, max: number): Promise<void> {
    const delay = Math.floor(Math.random() * (max - min + 1)) + min;
    return new Promise(resolve => setTimeout(resolve, delay));
  }

  /**
   * Genera delays aleatorios para toda la distribución
   */
  generateRandomDelays(count: number): number[] {
    const delays: number[] = [];
    for (let i = 0; i < count; i++) {
      // Delays entre 50ms y 2 segundos
      delays.push(Math.floor(Math.random() * 1950) + 50);
    }
    return delays.sort(() => Math.random() - 0.5); // Shuffle
  }
}

export default TreeDistributor;
