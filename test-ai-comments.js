/**
 * TEST: Comentarios IA para Token Específico
 * Prueba la generación de comentarios con IA de Groq
 */

const Groq = require('groq-sdk');
require('dotenv').config();

// Colores para consola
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

const tokenUrl = 'https://pump.fun/coin/4m7jETDDfRXJrXbVBUPqxqHzKKYNqiXsVRGA33R7pump';
const tokenAddress = '4m7jETDDfRXJrXbVBUPqxqHzKKYNqiXsVRGA33R7pump';

async function testAIComments() {
  console.log(`${colors.cyan}${'═'.repeat(70)}${colors.reset}`);
  console.log(`${colors.bright}${colors.magenta}TEST: COMENTARIOS CON IA${colors.reset}`);
  console.log(`${colors.cyan}${'═'.repeat(70)}${colors.reset}\n`);

  console.log(`${colors.gray}Token:${colors.reset} ${tokenAddress}`);
  console.log(`${colors.gray}URL:${colors.reset}   ${tokenUrl}\n`);

  // Usar API key de .env o fallback
  const apiKey = process.env.GROQ_API_KEY || 'YOUR_GROQ_API_KEY_HERE';
  
  if (!process.env.GROQ_API_KEY) {
    console.log(`${colors.yellow}⚠ Usando API key por defecto (sin .env)${colors.reset}\n`);
  } else {
    console.log(`${colors.green}✓ API key cargada desde .env${colors.reset}\n`);
  }

  const groq = new Groq({ apiKey });

  console.log(`${colors.cyan}[1] Generando 5 comentarios generales...${colors.reset}\n`);

  try {
    const startTime = Date.now();
    
    const completion1 = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: `Actúa como un grupo de 20 inversores individuales de criptomonedas (degens) en la red de Solana. Tu objetivo es generar comentarios cortos, emocionantes y variados para el chat de un token en Pump.fun para crear 'FOMO' y confianza.

Reglas de estilo:
- Variedad: Algunos comentarios deben ser muy cortos (ej: 'LFG!', 'Moon'), otros deben ser preguntas (ej: 'Who is the dev?', 'Telegram link?') y otros deben mostrar convicción (ej: 'Just doubled my bag').
- Personalidad: Usa jerga de 2026: 'jeets' (vendedores rápidos), 'moon mission', 'bonding curve looks juicy', 'dev is cooked', 'clean chart'.
- Formato: Genera una lista de 5 comentarios, cada uno con una 'vibración' diferente.
- Prohibiciones: No uses un lenguaje demasiado formal o robótico. No uses hashtags innecesarios. No menciones que eres una IA.
- Multilingüe: Mezcla inglés y español de forma orgánica (Spanglish), ya que es muy común en Solana.

Ejemplos de tono:
- 'A punto de graduar, no se queden fuera.'
- 'Cleanest chart I've seen today, let's send it to Raydium.'
- 'Compré el dip, fvck the jeets.'
- 'Is this the next 100x? Volume is insane.'
- 'Dev is actually cooking here.'

Devuelve SOLO los comentarios, uno por línea, sin numeración ni formato adicional.`
        },
        {
          role: 'user',
          content: `Generate 5 diverse crypto trading comments for a Pump.fun token`
        }
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 1.2,
      max_tokens: 500
    });

    const elapsed1 = Date.now() - startTime;
    const comments1 = completion1.choices[0]?.message?.content?.trim().split('\n').filter(c => c.trim()) || [];

    console.log(`${colors.green}✓ Respuesta recibida en ${elapsed1}ms${colors.reset}\n`);
    
    comments1.forEach((comment, i) => {
      console.log(`  ${colors.cyan}${i + 1}.${colors.reset} ${comment}`);
    });

    console.log(`\n${colors.cyan}[2] Generando 5 comentarios específicos del token...${colors.reset}\n`);

    const startTime2 = Date.now();
    
    const completion2 = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: `Actúa como un grupo de 20 inversores individuales de criptomonedas (degens) en la red de Solana. Tu objetivo es generar comentarios cortos, emocionantes y variados para el chat de un token en Pump.fun para crear 'FOMO' y confianza.

Reglas de estilo:
- Variedad: Algunos comentarios deben ser muy cortos (ej: 'LFG!', 'Moon'), otros deben ser preguntas (ej: 'Who is the dev?', 'Telegram link?') y otros deben mostrar convicción (ej: 'Just doubled my bag').
- Personalidad: Usa jerga de 2026: 'jeets' (vendedores rápidos), 'moon mission', 'bonding curve looks juicy', 'dev is cooked', 'clean chart'.
- Formato: Genera una lista de 5 comentarios, cada uno con una 'vibración' diferente.
- Prohibiciones: No uses un lenguaje demasiado formal o robótico. No uses hashtags innecesarios. No menciones que eres una IA.
- Multilingüe: Mezcla inglés y español de forma orgánica (Spanglish), ya que es muy común en Solana.

Ejemplos de tono:
- 'A punto de graduar, no se queden fuera.'
- 'Cleanest chart I've seen today, let's send it to Raydium.'
- 'Compré el dip, fvck the jeets.'
- 'Is this the next 100x? Volume is insane.'
- 'Dev is actually cooking here.'

Devuelve SOLO los comentarios, uno por línea, sin numeración ni formato adicional.`
        },
        {
          role: 'user',
          content: `Generate 5 diverse comments about this specific token: ${tokenAddress}. The token is on Pump.fun and looks like it has potential. Make comments that show interest, FOMO, and organic trader behavior.`
        }
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 1.2,
      max_tokens: 500
    });

    const elapsed2 = Date.now() - startTime2;
    const comments2 = completion2.choices[0]?.message?.content?.trim().split('\n').filter(c => c.trim()) || [];

    console.log(`${colors.green}✓ Respuesta recibida en ${elapsed2}ms${colors.reset}\n`);
    
    comments2.forEach((comment, i) => {
      console.log(`  ${colors.cyan}${i + 1}.${colors.reset} ${comment}`);
    });

    console.log(`\n${colors.cyan}[3] Generando 5 comentarios con contexto de graduación...${colors.reset}\n`);

    const startTime3 = Date.now();
    
    const completion3 = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: `Actúa como un grupo de 20 inversores individuales de criptomonedas (degens) en la red de Solana. Tu objetivo es generar comentarios cortos, emocionantes y variados para el chat de un token en Pump.fun para crear 'FOMO' y confianza.

Reglas de estilo:
- Variedad: Algunos comentarios deben ser muy cortos (ej: 'LFG!', 'Moon'), otros deben ser preguntas (ej: 'Who is the dev?', 'Telegram link?') y otros deben mostrar convicción (ej: 'Just doubled my bag').
- Personalidad: Usa jerga de 2026: 'jeets' (vendedores rápidos), 'moon mission', 'bonding curve looks juicy', 'dev is cooked', 'clean chart'.
- Formato: Genera una lista de 5 comentarios, cada uno con una 'vibración' diferente.
- Prohibiciones: No uses un lenguaje demasiado formal o robótico. No uses hashtags innecesarios. No menciones que eres una IA.
- Multilingüe: Mezcla inglés y español de forma orgánica (Spanglish), ya que es muy común en Solana.

Ejemplos de tono:
- 'A punto de graduar, no se queden fuera.'
- 'Cleanest chart I've seen today, let's send it to Raydium.'
- 'Compré el dip, fvck the jeets.'
- 'Is this the next 100x? Volume is insane.'
- 'Dev is actually cooking here.'

Devuelve SOLO los comentarios, uno por línea, sin numeración ni formato adicional.`
        },
        {
          role: 'user',
          content: `Generate 5 diverse comments about this token: ${tokenAddress}. Context: The token is close to graduation (reaching $69k market cap to migrate to Raydium). Generate comments that reflect excitement about the upcoming graduation, FOMO, and organic trader behavior during this critical moment.`
        }
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 1.2,
      max_tokens: 500
    });

    const elapsed3 = Date.now() - startTime3;
    const comments3 = completion3.choices[0]?.message?.content?.trim().split('\n').filter(c => c.trim()) || [];

    console.log(`${colors.green}✓ Respuesta recibida en ${elapsed3}ms${colors.reset}\n`);
    
    comments3.forEach((comment, i) => {
      console.log(`  ${colors.cyan}${i + 1}.${colors.reset} ${comment}`);
    });

    // Resumen
    console.log(`\n${colors.cyan}${'═'.repeat(70)}${colors.reset}`);
    console.log(`${colors.bright}RESUMEN${colors.reset}`);
    console.log(`${colors.cyan}${'═'.repeat(70)}${colors.reset}\n`);

    const totalComments = comments1.length + comments2.length + comments3.length;
    const avgTime = Math.round((elapsed1 + elapsed2 + elapsed3) / 3);
    const uniqueComments = new Set([...comments1, ...comments2, ...comments3]);

    console.log(`${colors.gray}Comentarios generados:${colors.reset}  ${totalComments}`);
    console.log(`${colors.gray}Comentarios únicos:${colors.reset}     ${uniqueComments.size}`);
    console.log(`${colors.gray}Tiempo promedio:${colors.reset}        ${avgTime}ms`);
    console.log(`${colors.gray}Modelo:${colors.reset}                 llama-3.3-70b-versatile`);
    console.log(`${colors.gray}Temperatura:${colors.reset}            1.2 (creativo)\n`);

    if (uniqueComments.size === totalComments) {
      console.log(`${colors.green}✓ Todos los comentarios son únicos (sin duplicados)${colors.reset}`);
    } else {
      console.log(`${colors.yellow}⚠ Algunos comentarios están duplicados${colors.reset}`);
    }

    console.log(`${colors.green}✓ IA responde correctamente${colors.reset}\n`);

    console.log(`${colors.cyan}${'═'.repeat(70)}${colors.reset}\n`);

    console.log(`${colors.yellow}💡 PRÓXIMOS PASOS:${colors.reset}\n`);
    console.log(`  1. Los comentarios generados son realistas y variados`);
    console.log(`  2. Puedes publicarlos manualmente en: ${tokenUrl}`);
    console.log(`  3. O usar el CLI para publicarlos automáticamente:`);
    console.log(`     ${colors.gray}npm run cli${colors.reset}`);
    console.log(`     ${colors.gray}social 10${colors.reset}\n`);

  } catch (error) {
    console.log(`${colors.red}✗ Error: ${error.message}${colors.reset}\n`);
    
    if (error.message.includes('401')) {
      console.log(`${colors.yellow}⚠ API Key inválida o expirada${colors.reset}`);
      console.log(`${colors.gray}Verifica tu GROQ_API_KEY en .env${colors.reset}\n`);
    } else if (error.message.includes('rate limit')) {
      console.log(`${colors.yellow}⚠ Límite de rate alcanzado${colors.reset}`);
      console.log(`${colors.gray}Espera unos minutos e intenta de nuevo${colors.reset}\n`);
    } else {
      console.log(`${colors.gray}Detalles del error:${colors.reset}`);
      console.log(error);
    }
    
    process.exit(1);
  }
}

// Ejecutar test
console.log('');
testAIComments().catch(console.error);
