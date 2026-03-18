/**
 * PUBLICADOR AUTOMÁTICO CON WALLETS
 * Crea wallets, genera comentarios con IA y los publica automáticamente
 */

const { Keypair } = require('@solana/web3.js');
const bs58 = require('bs58');
const Groq = require('groq-sdk');
const { publishCommentsWithWallets } = require('./src/modules/commentPublisher');
const fs = require('fs');

require('dotenv').config();

const colors = {
  r: '\x1b[0m',
  b: '\x1b[1m',
  g: '\x1b[32m',
  red: '\x1b[31m',
  y: '\x1b[33m',
  cy: '\x1b[36m',
  m: '\x1b[35m',
  gr: '\x1b[90m'
};

/**
 * Crear wallets
 */
function createWallets(count) {
  console.log(`${colors.cy}[1] Creando ${count} wallets...${colors.r}\n`);
  
  const wallets = [];
  for (let i = 0; i < count; i++) {
    const keypair = Keypair.generate();
    wallets.push({
      id: i,
      publicKey: keypair.publicKey.toBase58(),
      privateKey: bs58.encode(keypair.secretKey),
      secretKey: Array.from(keypair.secretKey)
    });
  }
  
  console.log(`${colors.g}✓ ${count} wallets creadas${colors.r}\n`);
  return wallets;
}

/**
 * Generar comentarios con IA
 */
async function generateComments(count, tokenAddress) {
  console.log(`${colors.cy}[2] Generando ${count} comentarios con IA...${colors.r}\n`);
  
  const apiKey = process.env.GROQ_API_KEY;
  const groq = new Groq({ apiKey });

  try {
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: `Genera ${count} comentarios MUY CORTOS para pump.fun.

REQUISITOS:
- 3-8 palabras máximo
- Mix inglés/español
- Jerga: "lfg", "moon", "send", "bag", "dip"
- Emojis opcionales
- Variados (preguntas, exclamaciones, statements)

BUENOS:
- "LFG moon 🚀"
- "Just aped in"
- "Compré el dip"
- "Clean chart fr"
- "Who dev?"

Solo los comentarios, sin numeración.`
        },
        {
          role: 'user',
          content: `Token ${tokenAddress}. Generate ${count} ultra short comments.`
        }
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 1.5,
      max_tokens: 200
    });

    const response = completion.choices[0]?.message?.content?.trim() || '';
    const comments = response.split('\n')
      .map(c => c.trim())
      .filter(c => c.length > 0)
      .map(c => c.replace(/^\d+[\.\)]\s*/, ''))
      .filter(c => c.split(' ').length <= 10)
      .slice(0, count);
    
    console.log(`${colors.g}✓ ${comments.length} comentarios generados:${colors.r}\n`);
    comments.forEach((c, i) => console.log(`  ${i + 1}. ${c}`));
    console.log('');
    
    return comments;
  } catch (error) {
    console.log(`${colors.red}Error IA:${colors.r} ${error.message}\n`);
    return [
      'LFG 🚀',
      'Moon soon',
      'Just aped',
      'Compré el dip',
      'Clean chart'
    ].slice(0, count);
  }
}

/**
 * Script principal
 */
async function main() {
  console.clear();
  console.log(`${colors.cy}${'═'.repeat(70)}${colors.r}`);
  console.log(`${colors.b}${colors.m}  PUBLICADOR AUTOMÁTICO DE COMENTARIOS${colors.r}`);
  console.log(`${colors.cy}${'═'.repeat(70)}${colors.r}\n`);

  // Configuración
  const tokenAddress = process.argv[2] || '4m7jETDDfRXJrXbVBUPqxqHzKKYNqiXsVRGA33R7pump';
  const commentCount = parseInt(process.argv[3]) || 5;
  const walletCount = parseInt(process.argv[4]) || 3;
  
  console.log(`${colors.gr}Token:${colors.r}       ${tokenAddress.slice(0,8)}...${tokenAddress.slice(-8)}`);
  console.log(`${colors.gr}Comentarios:${colors.r} ${commentCount}`);
  console.log(`${colors.gr}Wallets:${colors.r}     ${walletCount}\n`);

  // Paso 1: Crear wallets
  const wallets = createWallets(walletCount);
  
  // Guardar wallets
  const walletsFile = `wallets-comments-${Date.now()}.json`;
  fs.writeFileSync(walletsFile, JSON.stringify(wallets, null, 2));
  console.log(`${colors.gr}Wallets guardadas en: ${walletsFile}${colors.r}\n`);

  // Paso 2: Generar comentarios
  const comments = await generateComments(commentCount, tokenAddress);

  // Paso 3: Publicar
  console.log(`${colors.cy}[3] Publicando comentarios en pump.fun...${colors.r}\n`);
  console.log(`${colors.y}⚠ Cada wallet firmará y publicará un comentario${colors.r}`);
  console.log(`${colors.y}⚠ Delay: 5-10 segundos entre cada comentario${colors.r}\n`);
  
  console.log(`${colors.cy}Iniciando en 3 segundos...${colors.r}\n`);
  await new Promise(resolve => setTimeout(resolve, 3000));

  const results = await publishCommentsWithWallets(
    comments,
    tokenAddress,
    wallets,
    5000 // 5 segundos base
  );

  // Resumen final
  console.log(`${colors.cy}${'═'.repeat(70)}${colors.r}`);
  console.log(`${colors.b}RESUMEN FINAL${colors.r}`);
  console.log(`${colors.cy}${'═'.repeat(70)}${colors.r}\n`);

  const successful = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;

  console.log(`${colors.gr}Total comentarios:${colors.r} ${results.length}`);
  console.log(`${colors.g}✓ Publicados:${colors.r}      ${successful}`);
  console.log(`${colors.red}✗ Fallidos:${colors.r}        ${failed}\n`);

  if (successful > 0) {
    console.log(`${colors.g}✓ Comentarios publicados en pump.fun${colors.r}`);
    console.log(`${colors.gr}Verifica: https://pump.fun/coin/${tokenAddress}${colors.r}\n`);
  } else {
    console.log(`${colors.y}⚠ NOTA:${colors.r}`);
    console.log(`${colors.gr}Pump.fun puede requerir configuración adicional de API${colors.r}`);
    console.log(`${colors.gr}Si falló, los comentarios están en consola para copiar manual${colors.r}\n`);
  }

  console.log(`${colors.cy}${'═'.repeat(70)}${colors.r}\n`);
}

// Ejecutar
main().catch(error => {
  console.error(`${colors.red}Error fatal:${colors.r}`, error);
  process.exit(1);
});
