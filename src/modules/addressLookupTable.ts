import {
  Connection,
  PublicKey,
  AddressLookupTableProgram,
  Keypair,
  TransactionMessage,
  VersionedTransaction,
} from '@solana/web3.js';
import config from '../config';

/**
 * Gestor de Address Lookup Tables (ALT)
 * Reduce el tamaño de las transacciones permitiendo más instrucciones
 */
export class AddressLookupTableManager {
  private connection: Connection;
  private lookupTables: Map<string, PublicKey>;

  constructor(connection: Connection) {
    this.connection = connection;
    this.lookupTables = new Map();
  }

  /**
   * Crea una nueva Address Lookup Table
   * @param authority - Keypair con autoridad para crear la tabla
   * @param addresses - Direcciones a incluir en la tabla
   * @returns Dirección de la lookup table
   */
  async createLookupTable(
    authority: Keypair,
    addresses: PublicKey[]
  ): Promise<PublicKey> {
    console.log('🔧 Creando Address Lookup Table...');

    // Obtener slot reciente
    const slot = await this.connection.getSlot();

    // Crear la instrucción para la lookup table
    const [lookupTableInst, lookupTableAddress] =
      AddressLookupTableProgram.createLookupTable({
        authority: authority.publicKey,
        payer: authority.publicKey,
        recentSlot: slot,
      });

    console.log(`📍 ALT Address: ${lookupTableAddress.toBase58()}`);

    // Enviar transacción de creación
    const { blockhash, lastValidBlockHeight } =
      await this.connection.getLatestBlockhash();

    const message = new TransactionMessage({
      payerKey: authority.publicKey,
      recentBlockhash: blockhash,
      instructions: [lookupTableInst],
    }).compileToV0Message();

    const transaction = new VersionedTransaction(message);
    transaction.sign([authority]);

    const signature = await this.connection.sendTransaction(transaction, {
      skipPreflight: false,
      maxRetries: 3,
    });

    await this.connection.confirmTransaction({
      signature,
      blockhash,
      lastValidBlockHeight,
    });

    console.log('✅ Lookup Table creada:', signature);

    // Esperar un poco para que la tabla esté disponible
    await this.sleep(1000);

    // Extender la tabla con las direcciones
    if (addresses.length > 0) {
      await this.extendLookupTable(lookupTableAddress, authority, addresses);
    }

    this.lookupTables.set(lookupTableAddress.toBase58(), lookupTableAddress);

    return lookupTableAddress;
  }

  /**
   * Extiende una lookup table existente con nuevas direcciones
   * @param lookupTableAddress - Dirección de la lookup table
   * @param authority - Keypair con autoridad
   * @param addresses - Nuevas direcciones a añadir
   */
  async extendLookupTable(
    lookupTableAddress: PublicKey,
    authority: Keypair,
    addresses: PublicKey[]
  ): Promise<void> {
    console.log(`🔧 Extendiendo ALT con ${addresses.length} direcciones...`);

    // Dividir en lotes de 20 (límite por transacción)
    const batchSize = 20;
    for (let i = 0; i < addresses.length; i += batchSize) {
      const batch = addresses.slice(i, i + batchSize);

      const extendInstruction = AddressLookupTableProgram.extendLookupTable({
        payer: authority.publicKey,
        authority: authority.publicKey,
        lookupTable: lookupTableAddress,
        addresses: batch,
      });

      const { blockhash, lastValidBlockHeight } =
        await this.connection.getLatestBlockhash();

      const message = new TransactionMessage({
        payerKey: authority.publicKey,
        recentBlockhash: blockhash,
        instructions: [extendInstruction],
      }).compileToV0Message();

      const transaction = new VersionedTransaction(message);
      transaction.sign([authority]);

      const signature = await this.connection.sendTransaction(transaction);

      await this.connection.confirmTransaction({
        signature,
        blockhash,
        lastValidBlockHeight,
      });

      console.log(`✅ Lote ${i / batchSize + 1} añadido`);

      // Pequeña pausa entre lotes
      await this.sleep(500);
    }

    // Esperar a que las extensiones se activen
    await this.sleep(1000);
  }

  /**
   * Obtiene una lookup table existente
   * @param address - Dirección de la lookup table
   * @returns Datos de la lookup table
   */
  async getLookupTable(address: PublicKey) {
    const lookupTableAccount = await this.connection.getAddressLookupTable(address);
    return lookupTableAccount.value;
  }

  /**
   * Crea una lookup table optimizada para un bundle
   * Incluye las direcciones de las wallets y programas más comunes
   * @param authority - Keypair con autoridad
   * @param walletAddresses - Direcciones de las wallets del bundle
   * @returns Dirección de la lookup table
   */
  async createBundleLookupTable(
    authority: Keypair,
    walletAddresses: PublicKey[]
  ): Promise<PublicKey> {
    const addresses: PublicKey[] = [
      ...walletAddresses,
      // Pump.fun Program ID
      new PublicKey(config.pumpfunProgramId),
      // System Program
      new PublicKey('11111111111111111111111111111111'),
      // Token Program
      new PublicKey('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA'),
      // Associated Token Program
      new PublicKey('ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL'),
    ];

    // Remover duplicados
    const uniqueAddresses = Array.from(
      new Set(addresses.map((a) => a.toBase58()))
    ).map((a) => new PublicKey(a));

    return this.createLookupTable(authority, uniqueAddresses);
  }

  /**
   * Cierra una lookup table y recupera el rent
   * @param lookupTableAddress - Dirección de la lookup table
   * @param authority - Keypair con autoridad
   * @param recipient - Dirección que recibirá el rent
   */
  async closeLookupTable(
    lookupTableAddress: PublicKey,
    authority: Keypair,
    recipient: PublicKey
  ): Promise<void> {
    console.log('🗑️ Cerrando Address Lookup Table...');

    const closeInstruction = AddressLookupTableProgram.closeLookupTable({
      lookupTable: lookupTableAddress,
      authority: authority.publicKey,
      recipient: recipient,
    });

    const { blockhash, lastValidBlockHeight } =
      await this.connection.getLatestBlockhash();

    const message = new TransactionMessage({
      payerKey: authority.publicKey,
      recentBlockhash: blockhash,
      instructions: [closeInstruction],
    }).compileToV0Message();

    const transaction = new VersionedTransaction(message);
    transaction.sign([authority]);

    const signature = await this.connection.sendTransaction(transaction);

    await this.connection.confirmTransaction({
      signature,
      blockhash,
      lastValidBlockHeight,
    });

    console.log('✅ Lookup Table cerrada:', signature);

    this.lookupTables.delete(lookupTableAddress.toBase58());
  }

  /**
   * Obtiene todas las lookup tables creadas
   */
  getLookupTables(): PublicKey[] {
    return Array.from(this.lookupTables.values());
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
