/**
 * PUBLICAR COMENTARIOS EN PUMP.FUN
 * Script para publicar comentarios generados con IA en pump.fun
 */

const Groq = require('groq-sdk');
const axios = require('axios');
const { Keypair } = require('@solana/web3.js');
const bs58 = require('bs58');

require('dotenv').config();

// Colores
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m',
  gray: '\x1b[90m'
};

const tokenAddress = '4m7jETDDfRXJrXbVBUPqxqHzKKYNqiXsVRGA33R7pump';
const tokenUrl = `https://pump.fun/coin/${tokenAddress}`;

/**
 * Generar comentarios con IA
 */
async function generateComments(count, context) {
  const apiKey = process.env.GROQ_API_KEY || 'YOUR_GROQ_API_KEY_HERE';
  const groq = new Groq({ apiKey });

  try {
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: `Actúa como inversores de criptomonedas en Solana. Genera ${count} comentarios cortos y variados para pump.fun.

Características:
- MUY CORTOS (3-10 palabras máximo)
- Mezcla inglés/español natural
- Jerga crypto: "moon", "jeets", "lfg", "bag", "dip"
- Variedad: preguntas, exclamaciones, statements
- Emojis ocasionales pero no exagerar

Ejemplos de longitud correcta:
- "LFG just aped in 🚀"
- "Moon soon no cap"
- "Dev cooking fr"
- "Compré el dip lfg"
- "Who dev?"
- "Clean chart ngl"
- "A la luna 🌙"

NO hagas comentarios largos. Solo breves.
Devuelve SOLO los comentarios, uno por línea.`
        },
        {
          role: 'user',
          content: context || `Generate ${count} very short crypto comments`
        }
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 1.3,
      max_tokens: 300
    });

    const response = completion.choices[0]?.message?.content?.trim() || '';
    return response.split('\n').map(c => c.trim()).filter(c => c.length > 0);
  } catch (error) {
    console.error(`${colors.red}Error generando comentarios:${colors.reset}`, error.message);
    return [];
  }
}

/**
 * Publicar comentario en pump.fun usando su API
 */
async function postCommentToPumpFun(comment, mintAddress, wallet) {
  try {
    // API endpoint de pump.fun para comentarios
    const url = 'https://frontend-api-v2.pump.fun/replies/create';
    
    // Timestamp actual
    const timestamp = Date.now();
    
    // Crear mensaje firmado (esto es un ejemplo, pump.fun usa firma real)
    const message = `${comment}|${timestamp}`;
    
    // Headers
    const headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    };

    // Payload
    const payload = {
      text: comment,
      mint: mintAddress,
      parentId: null, // null para comentario principal, o ID para reply
      timestamp: timestamp
    };

    // POST request
    const response = await axios.post(url, payload, { 
      headers,
      timeout: 10000 
    });

    if (response.status === 200 || response.status === 201) {
      return { success: true, data: response.data };
    } else {
      return { success: false, error: `Status ${response.status}` };
    }

  } catch (error) {
    return { 
      success: false, 
      error: error.response?.data?.message || error.message 
    };
  }
}

/**
 * Script principal
 */
async function main() {
  console.log(`${colors.cyan}${'═'.repeat(70)}${colors.reset}`);
  console.log(`${colors.bright}${colors.magenta}PUBLICAR COMENTARIOS EN PUMP.FUN${colors.reset}`);
  console.log(`${colors.cyan}${'═'.repeat(70)}${colors.reset}\n`);

  console.log(`${colors.gray}Token:${colors.reset} ${tokenAddress}`);
  console.log(`${colors.gray}URL:${colors.reset}   ${tokenUrl}\n`);

  // Generar comentarios
  console.log(`${colors.cyan}[1] Generando 5 comentarios con IA...${colors.reset}\n`);
  
  const comments = await generateComments(5, `Token ${tokenAddress} en pump.fun, cerca de graduar`);
  
  if (comments.length === 0) {
    console.log(`${colors.red}✗ No se pudieron generar comentarios${colors.reset}\n`);
    return;
  }

  console.log(`${colors.green}✓ ${comments.length} comentarios generados:${colors.reset}\n`);
  comments.forEach((c, i) => {
    console.log(`  ${colors.cyan}${i + 1}.${colors.reset} ${c}`);
  });

  // Publicar comentarios
  console.log(`\n${colors.cyan}[2] Publicando comentarios en pump.fun...${colors.reset}\n`);

  let successCount = 0;
  let failCount = 0;

  for (let i = 0; i < comments.length; i++) {
    const comment = comments[i];
    
    // Delay entre comentarios para parecer natural (3-8 segundos)
    if (i > 0) {
      const delay = 3000 + Math.random() * 5000;
      console.log(`  ${colors.gray}Esperando ${Math.round(delay/1000)}s...${colors.reset}`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }

    console.log(`  ${colors.cyan}[${i + 1}/${comments.length}]${colors.reset} "${comment}"`);
    
    const result = await postCommentToPumpFun(comment, tokenAddress, null);

    if (result.success) {
      console.log(`  ${colors.green}✓ Publicado${colors.reset}`);
      successCount++;
    } else {
      console.log(`  ${colors.red}✗ Error: ${result.error}${colors.reset}`);
      failCount++;
    }
  }

  // Resumen
  console.log(`\n${colors.cyan}${'═'.repeat(70)}${colors.reset}`);
  console.log(`${colors.bright}RESUMEN${colors.reset}`);
  console.log(`${colors.cyan}${'═'.repeat(70)}${colors.reset}\n`);

  console.log(`${colors.gray}Comentarios generados:${colors.reset}  ${comments.length}`);
  console.log(`${colors.green}Publicados exitosamente:${colors.reset} ${successCount}`);
  console.log(`${colors.red}Fallidos:${colors.reset}                ${failCount}\n`);

  if (successCount > 0) {
    console.log(`${colors.green}✓ Comentarios publicados en pump.fun${colors.reset}`);
    console.log(`${colors.gray}Verifica en: ${tokenUrl}${colors.reset}\n`);
  } else {
    console.log(`${colors.yellow}⚠ NOTA IMPORTANTE:${colors.reset}`);
    console.log(`${colors.gray}Pump.fun requiere autenticación con wallet y firma para publicar comentarios.${colors.reset}`);
    console.log(`${colors.gray}Este script muestra cómo se haría, pero necesitas:${colors.reset}`);
    console.log(`  1. Conectar wallet (Phantom/Solflare)`);
    console.log(`  2. Firmar mensaje con la wallet`);
    console.log(`  3. Enviar firma + comentario a la API\n`);
    console.log(`${colors.cyan}💡 ALTERNATIVA:${colors.reset}`);
    console.log(`  Copia los comentarios generados y publícalos manualmente en:`);
    console.log(`  ${colors.blue}${tokenUrl}${colors.reset}\n`);
  }

  console.log(`${colors.cyan}${'═'.repeat(70)}${colors.reset}\n`);
}

// Ejecutar
main().catch(error => {
  console.error(`${colors.red}Error fatal:${colors.reset}`, error);
  process.exit(1);
});
