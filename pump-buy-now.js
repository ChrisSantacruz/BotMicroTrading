/**
 * COMPRA REAL PUMP.FUN - MÉTODO QUE FUNCIONA
 */

require('dotenv').config();
const { Connection, Keypair, PublicKey, Transaction, SystemProgram, LAMPORTS_PER_SOL } = require('@solana/web3.js');
const { TOKEN_PROGRAM_ID, getAssociatedTokenAddress, createAssociatedTokenAccountInstruction } = require('@solana/spl-token');
const bs58 = require('bs58');
const fs = require('fs');
const BN = require('bn.js');

const TOKEN_CA = '5yQ8sYpD4FEQeaeHZnhnxFPSdn7Npk8vJ3G1ZDihpump';
const WALLETS_FILE = 'wallets-strategy-1768526434417.json';

// Pump.fun constants
const PUMP_PROGRAM = new PublicKey('6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P');
const PUMP_GLOBAL = new PublicKey('4wTV1YmiEkRvAtNtsSGPtUrqRYQMe5SKy2uB4Jjaxnjf');
const PUMP_FEE = new PublicKey('CebN5WGQ4jvEPvsVU4EoHEpgzq1VV7AbicfhtW4xC9iM');
const PUMP_EVENT_AUTHORITY = new PublicKey('Ce6TQqeHC9p8KetsN6JsjHK7UTZk7nasjjnr7XxXp9F1');
const SYSTEM_TOKEN_PROGRAM = new PublicKey('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA');
const SYSTEM_RENT = new PublicKey('SysvarRent111111111111111111111111111111111');

const log = (m, c) => console.log(`\x1b[${c==='g'?32:c==='c'?36:c==='y'?33:c==='r'?31:0}m${m}\x1b[0m`);
const delay = ms => new Promise(r => setTimeout(r, ms));

async function findPumpPDAs(mint) {
  const [bondingCurve] = await PublicKey.findProgramAddress(
    [Buffer.from('bonding-curve'), mint.toBuffer()],
    PUMP_PROGRAM
  );
  
  const [associatedBondingCurve] = await PublicKey.findProgramAddress(
    [bondingCurve.toBuffer(), TOKEN_PROGRAM_ID.toBuffer(), mint.toBuffer()],
    new PublicKey('ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL')
  );
  
  return { bondingCurve, associatedBondingCurve };
}

async function buyPumpToken(wallet, mint, amountSOL, connection) {
  try {
    const kp = Keypair.fromSecretKey(bs58.decode(wallet.privateKey));
    const mintPk = new PublicKey(mint);
    
    // Get user ATA
    const userATA = await getAssociatedTokenAddress(mintPk, kp.publicKey);
    
    // Get PDAs
    const { bondingCurve, associatedBondingCurve } = await findPumpPDAs(mintPk);
    
    const tx = new Transaction();
    
    // Check if user ATA exists
    const ataInfo = await connection.getAccountInfo(userATA);
    if (!ataInfo) {
      tx.add(
        createAssociatedTokenAccountInstruction(
          kp.publicKey,
          userATA,
          kp.publicKey,
          mintPk
        )
      );
    }
    
    // Build buy instruction
    const keys = [
      { pubkey: PUMP_GLOBAL, isSigner: false, isWritable: false },
      { pubkey: PUMP_FEE, isSigner: false, isWritable: true },
      { pubkey: mintPk, isSigner: false, isWritable: false },
      { pubkey: bondingCurve, isSigner: false, isWritable: true },
      { pubkey: associatedBondingCurve, isSigner: false, isWritable: true },
      { pubkey: userATA, isSigner: false, isWritable: true },
      { pubkey: kp.publicKey, isSigner: true, isWritable: true },
      { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
      { pubkey: TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
      { pubkey: SYSTEM_RENT, isSigner: false, isWritable: false },
      { pubkey: PUMP_EVENT_AUTHORITY, isSigner: false, isWritable: false },
      { pubkey: PUMP_PROGRAM, isSigner: false, isWritable: false }
    ];
    
    // Instruction data: discriminator (8) + amount (8) + max_sol_cost (8)
    const lamports = Math.floor(amountSOL * LAMPORTS_PER_SOL);
    const amount = new BN(0); // Let bonding curve calculate
    const maxSolCost = new BN(lamports);
    
    const data = Buffer.alloc(24);
    data.writeBigUInt64LE(BigInt('16927863322537952870'), 0); // Buy discriminator
    maxSolCost.toArrayLike(Buffer, 'le', 8).copy(data, 8);
    amount.toArrayLike(Buffer, 'le', 8).copy(data, 16);
    
    tx.add({
      keys,
      programId: PUMP_PROGRAM,
      data
    });
    
    const { blockhash } = await connection.getLatestBlockhash();
    tx.recentBlockhash = blockhash;
    tx.feePayer = kp.publicKey;
    
    tx.sign(kp);
    
    const sig = await connection.sendRawTransaction(tx.serialize(), {
      skipPreflight: false,
      preflightCommitment: 'confirmed'
    });
    
    await connection.confirmTransaction(sig, 'confirmed');
    
    return { success: true, signature: sig };
    
  } catch (e) {
    throw e;
  }
}

async function main() {
  console.clear();
  log('\n🔥 PUMP.FUN - COMPRAS DIRECTAS\n', 'c');
  
  const wallets = JSON.parse(fs.readFileSync(WALLETS_FILE));
  const conn = new Connection(process.env.SOLANA_RPC_URL, 'confirmed');
  
  const whales = wallets.slice(0, 5);
  const retail = wallets.slice(5, 15);
  
  log('🐋 WHALES (Paralelo)\n', 'y');
  
  let wOk = 0;
  
  const wPromises = whales.map(async (w, i) => {
    try {
      log(`[W${i+1}] ${w.publicKey.substring(0,8)}...`, 'c');
      
      const bal = await conn.getBalance(new PublicKey(w.publicKey)) / LAMPORTS_PER_SOL;
      const amt = bal * 0.95;
      
      log(`  💰 ${amt.toFixed(4)} SOL`, 'y');
      
      const r = await buyPumpToken(w, TOKEN_CA, amt, conn);
      
      log(`  ✅ ${r.signature.substring(0,16)}...`, 'g');
      log(`     solscan.io/tx/${r.signature}\n`, 'c');
      
      wOk++;
      return true;
    } catch (e) {
      log(`  ✗ ${e.message}\n`, 'r');
      return false;
    }
  });
  
  await Promise.all(wPromises);
  log(`✅ ${wOk}/5 whales\n`, 'g');
  
  await delay(5000);
  
  log('📊 RETAIL (Secuencial)\n', 'y');
  
  let rOk = 0;
  
  for (let i = 0; i < retail.length; i++) {
    const w = retail[i];
    try {
      log(`[R${i+1}] ${w.publicKey.substring(0,8)}...`, 'c');
      
      const bal = await conn.getBalance(new PublicKey(w.publicKey)) / LAMPORTS_PER_SOL;
      const amt = Math.min(0.10, bal * 0.50);
      
      log(`  💰 ${amt.toFixed(4)} SOL`, 'y');
      
      const r = await buyPumpToken(w, TOKEN_CA, amt, conn);
      
      log(`  ✅ ${r.signature.substring(0,16)}...`, 'g');
      log(`     solscan.io/tx/${r.signature}\n`, 'c');
      
      rOk++;
      
      if (i < retail.length - 1) {
        const d = 30 + Math.random() * 30;
        log(`  💤 ${d.toFixed(1)}s\n`, 'y');
        await delay(d * 1000);
      }
    } catch (e) {
      log(`  ✗ ${e.message}\n`, 'r');
      await delay(5000);
    }
  }
  
  log('\n═══════════════════════════════', 'c');
  log(`✅ ${wOk}/5 whales | ${rOk}/10 retail`, 'g');
  log('═══════════════════════════════\n', 'c');
}

main().catch(e => {
  console.error('ERROR:', e.message);
  process.exit(1);
});
