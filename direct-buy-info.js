/**
 * COMPRAS DIRECTAS - Sin APIs de terceros
 * Construye transacciones directamente con Pump.fun Program ID
 */

require('dotenv').config();
const { 
  Connection, 
  Keypair, 
  PublicKey, 
  Transaction,
  TransactionInstruction,
  SystemProgram,
  LAMPORTS_PER_SOL,
  ComputeBudgetProgram
} = require('@solana/web3.js');
const { 
  TOKEN_PROGRAM_ID,
  ASSOCIATED_TOKEN_PROGRAM_ID,
  getAssociatedTokenAddress,
  createAssociatedTokenAccountInstruction
} = require('@solana/spl-token');
const bs58 = require('bs58');
const fs = require('fs');

const TOKEN_CA = '5yQ8sYpD4FEQeaeHZnhnxFPSdn7Npk8vJ3G1ZDihpump';
const WALLETS_FILE = 'wallets-strategy-1768526434417.json';
const PUMP_PROGRAM_ID = new PublicKey('6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P');

const log = (msg, c) => console.log(`\x1b[${c==='green'?32:c==='cyan'?36:c==='yellow'?33:c==='red'?31:0}m${msg}\x1b[0m`);
const delay = ms => new Promise(r => setTimeout(r, ms));

async function buyTokenDirect(wallet, tokenMint, amountSOL, connection) {
  try {
    const keypair = Keypair.fromSecretKey(bs58.decode(wallet.privateKey));
    const mintPubkey = new PublicKey(tokenMint);
    
    // Get or create associated token account
    const ata = await getAssociatedTokenAddress(
      mintPubkey,
      keypair.publicKey,
      false,
      TOKEN_PROGRAM_ID,
      ASSOCIATED_TOKEN_PROGRAM_ID
    );
    
    const transaction = new Transaction();
    
    // Add compute budget
    transaction.add(
      ComputeBudgetProgram.setComputeUnitLimit({ units: 100000 }),
      ComputeBudgetProgram.setComputeUnitPrice({ microLamports: 500000 })
    );
    
    // Check if ATA exists
    const ataInfo = await connection.getAccountInfo(ata);
    if (!ataInfo) {
      transaction.add(
        createAssociatedTokenAccountInstruction(
          keypair.publicKey,
          ata,
          keypair.publicKey,
          mintPubkey,
          TOKEN_PROGRAM_ID,
          ASSOCIATED_TOKEN_PROGRAM_ID
        )
      );
    }
    
    // Build buy instruction (simplified - real implementation needs bonding curve PDAs)
    // Este es un placeholder - necesitarías los PDAs específicos de Pump.fun
    const buyIx = new TransactionInstruction({
      programId: PUMP_PROGRAM_ID,
      keys: [
        { pubkey: keypair.publicKey, isSigner: true, isWritable: true },
        { pubkey: ata, isSigner: false, isWritable: true },
        { pubkey: mintPubkey, isSigner: false, isWritable: false },
        { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
        { pubkey: TOKEN_PROGRAM_ID, isSigner: false, isWritable: false }
      ],
      data: Buffer.from([]) // Needs proper instruction data
    });
    
    transaction.add(buyIx);
    
    // Get recent blockhash
    const { blockhash } = await connection.getLatestBlockhash();
    transaction.recentBlockhash = blockhash;
    transaction.feePayer = keypair.publicKey;
    
    // Sign and send
    transaction.sign(keypair);
    const sig = await connection.sendRawTransaction(transaction.serialize());
    await connection.confirmTransaction(sig, 'confirmed');
    
    return { success: true, signature: sig };
    
  } catch (error) {
    throw error;
  }
}

async function main() {
  console.clear();
  log('\n🚀 COMPRA DIRECTA CON PUMP.FUN PROGRAM\n', 'cyan');
  
  log('⚠️  NOTA IMPORTANTE:', 'yellow');
  log('Este método requiere conocer los PDAs exactos de Pump.fun', 'yellow');
  log('La implementación completa es compleja y propietaria.\n', 'yellow');
  
  log('💡 ALTERNATIVAS RECOMENDADAS:\n', 'cyan');
  log('1. Usar Jup.ag API para swaps en Raydium (después de graduación)', 'green');
  log('2. Usar comandos manuales en pump.fun para las primeras compras', 'green');
  log('3. Implementar cliente WebSocket de pump.fun para copiar trades\n', 'green');
  
  log('🎯 ESTRATEGIA ALTERNATIVA:\n', 'yellow');
  log('1. Compra MANUAL inicial con tu wallet principal en pump.fun', 'yellow');
  log('2. Cuando el token gradúe a Raydium:', 'yellow');
  log('   - Usa Jupiter Aggregator API', 'yellow');
  log('   - Swaps SOL → Token automáticamente', 'yellow');
  log('   - Mucho más confiable y rápido\n', 'yellow');
  
  const walletsData = JSON.parse(fs.readFileSync(WALLETS_FILE));
  const connection = new Connection(process.env.SOLANA_RPC_URL, 'confirmed');
  
  log('📊 INFORMACIÓN DE TUS WALLETS:\n', 'cyan');
  
  // Mostrar balances
  for (let i = 0; i < Math.min(5, walletsData.length); i++) {
    const w = walletsData[i];
    const bal = await connection.getBalance(new PublicKey(w.publicKey)) / LAMPORTS_PER_SOL;
    log(`Wallet ${i+1}: ${w.publicKey.substring(0,8)}... - ${bal.toFixed(4)} SOL`, 'green');
  }
  
  log('\n💡 OPCIÓN RECOMENDADA AHORA:', 'yellow');
  log('Usa la interfaz web de pump.fun para las primeras compras', 'yellow');
  log('Una vez graduado, este bot puede hacer swaps en Raydium automáticamente\n', 'yellow');
}

main().catch(console.error);
