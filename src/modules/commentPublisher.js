/**
 * MÓDULO: Publicación de Comentarios con Wallet
 * Publica comentarios en pump.fun firmados con wallets de Solana
 */

const { Keypair, PublicKey } = require('@solana/web3.js');
const bs58 = require('bs58');
const axios = require('axios');
const nacl = require('tweetnacl');

/**
 * Firmar mensaje con wallet de Solana
 */
function signMessage(message, keypair) {
  const messageBytes = new TextEncoder().encode(message);
  const signature = nacl.sign.detached(messageBytes, keypair.secretKey);
  return bs58.encode(signature);
}

/**
 * Publicar comentario en pump.fun con autenticación de wallet
 */
async function postComment(comment, tokenMint, walletKeypair) {
  try {
    const timestamp = Date.now();
    const publicKey = walletKeypair.publicKey.toBase58();
    
    // Crear mensaje a firmar
    const messageToSign = `pump.fun comment|${publicKey}|${timestamp}`;
    
    // Firmar con la wallet
    const signature = signMessage(messageToSign, walletKeypair);
    
    // API endpoint de pump.fun
    const url = 'https://frontend-api.pump.fun/replies/create';
    
    // Payload
    const payload = {
      text: comment,
      mint: tokenMint,
      signature: signature,
      publicKey: publicKey,
      timestamp: timestamp
    };
    
    // Headers
    const headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Origin': 'https://pump.fun',
      'Referer': `https://pump.fun/coin/${tokenMint}`
    };
    
    const response = await axios.post(url, payload, { 
      headers,
      timeout: 10000 
    });
    
    return {
      success: true,
      wallet: publicKey.slice(0, 8),
      commentId: response.data?.id
    };
    
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.message || error.message,
      wallet: walletKeypair.publicKey.toBase58().slice(0, 8)
    };
  }
}

/**
 * Publicar múltiples comentarios con diferentes wallets
 */
async function publishCommentsWithWallets(comments, tokenMint, wallets, delayMs = 5000) {
  console.log(`\n💬 Publicando ${comments.length} comentarios con ${wallets.length} wallets...\n`);
  
  const results = [];
  
  for (let i = 0; i < comments.length; i++) {
    // Seleccionar wallet aleatoria
    const walletIndex = Math.floor(Math.random() * wallets.length);
    const wallet = wallets[walletIndex];
    
    // Reconstruir Keypair desde privateKey
    let keypair;
    if (wallet.privateKey) {
      const secretKey = bs58.decode(wallet.privateKey);
      keypair = Keypair.fromSecretKey(secretKey);
    } else if (wallet.secretKey) {
      keypair = Keypair.fromSecretKey(new Uint8Array(wallet.secretKey));
    } else {
      console.log(`  ⚠ Wallet ${i} sin clave privada, saltando...`);
      continue;
    }
    
    const comment = comments[i];
    console.log(`  [${i + 1}/${comments.length}] Wallet ${keypair.publicKey.toBase58().slice(0, 8)}...`);
    console.log(`  "${comment}"`);
    
    const result = await postComment(comment, tokenMint, keypair);
    results.push(result);
    
    if (result.success) {
      console.log(`  ✓ Publicado\n`);
    } else {
      console.log(`  ✗ Error: ${result.error}\n`);
    }
    
    // Delay entre comentarios (natural)
    if (i < comments.length - 1) {
      const delay = delayMs + Math.random() * delayMs;
      console.log(`  ⏳ Esperando ${Math.round(delay/1000)}s...\n`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  
  // Resumen
  const successful = results.filter(r => r.success).length;
  console.log(`\n✅ Resumen: ${successful}/${results.length} comentarios publicados\n`);
  
  return results;
}

module.exports = {
  signMessage,
  postComment,
  publishCommentsWithWallets
};
