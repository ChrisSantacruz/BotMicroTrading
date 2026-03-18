/**
 * GENERADOR SIMPLE DE COMENTARIOS
 * Genera comentarios con IA, los muestra y guarda en archivo
 * Tú los copias y pegas manualmente en pump.fun
 */

const Groq = require('groq-sdk');
const fs = require('fs');
require('dotenv').config();

// Colores
const c = {
  r: '\x1b[0m',
  b: '\x1b[1m',
  g: '\x1b[32m',
  red: '\x1b[31m',
  y: '\x1b[33m',
  bl: '\x1b[34m',
  cy: '\x1b[36m',
  m: '\x1b[35m',
  gr: '\x1b[90m'
};

async function generateComments(count, tokenAddress) {
  const apiKey = process.env.GROQ_API_KEY || 'YOUR_GROQ_API_KEY_HERE';
  const groq = new Groq({ apiKey });

  try {
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: `Genera ${count} comentarios ULTRA CORTOS para pump.fun crypto.

REGLAS:
- 3-6 palabras MÁXIMO
- Mix inglés/español natural
- Jerga: "lfg", "moon", "bag", "dip", "jeet", "send"
- Emojis 1-2 máximo

BUENOS:
- "LFG moon soon 🚀"
- "Just aped in"
- "Compré el dip"
- "Clean chart fr"
- "Dev cooking"

MALOS (muy largos):
- "This project has amazing potential for the future"

Solo los comentarios, sin numeración.`
        },
        {
          role: 'user',
          content: `Token: ${tokenAddress}. Generate ${count} ultra short comments.`
        }
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 1.5,
      max_tokens: 150
    });

    const response = completion.choices[0]?.message?.content?.trim() || '';
    return response.split('\n')
      .map(c => c.trim())
      .filter(c => c.length > 0)
      .map(c => c.replace(/^\d+[\.\)]\s*/, ''))
      .filter(c => c.split(' ').length <= 8)
      .slice(0, count);
  } catch (error) {
    return [
      'LFG 🚀',
      'Moon soon',
      'Just aped in',
      'Compré el dip',
      'Clean chart'
    ].slice(0, count);
  }
}

async function main() {
  console.clear();
  console.log(`${c.cy}${'═'.repeat(60)}${c.r}`);
  console.log(`${c.b}${c.m}  GENERADOR DE COMENTARIOS PUMP.FUN${c.r}`);
  console.log(`${c.cy}${'═'.repeat(60)}${c.r}\n`);

  const token = process.argv[2] || '4m7jETDDfRXJrXbVBUPqxqHzKKYNqiXsVRGA33R7pump';
  const count = parseInt(process.argv[3]) || 10;

  console.log(`${c.gr}Token:${c.r} ${token.slice(0,8)}...${token.slice(-8)}`);
  console.log(`${c.gr}Cantidad:${c.r} ${count}\n`);
  console.log(`${c.cy}Generando...${c.r}\n`);

  const comments = await generateComments(count, token);

  console.log(`${c.g}✓ ${comments.length} comentarios generados:${c.r}\n`);
  console.log(`${c.cy}${'─'.repeat(60)}${c.r}\n`);

  comments.forEach((comment, i) => {
    console.log(`${c.b}${i + 1}.${c.r} ${comment}`);
  });

  console.log(`\n${c.cy}${'─'.repeat(60)}${c.r}\n`);

  // Guardar en archivo
  const filename = `comments-${Date.now()}.txt`;
  fs.writeFileSync(filename, comments.join('\n\n'));

  console.log(`${c.g}✓ Guardados en:${c.r} ${filename}\n`);
  console.log(`${c.y}CÓMO USAR:${c.r}\n`);
  console.log(`  1. Abre: ${c.bl}https://pump.fun/coin/${token}${c.r}`);
  console.log(`  2. Conecta tu wallet`);
  console.log(`  3. Copia y pega cada comentario (uno a la vez)`);
  console.log(`  4. Espera 5-10s entre cada uno\n`);
  console.log(`${c.gr}Tip: Varía los tiempos para parecer natural${c.r}\n`);
  console.log(`${c.cy}${'═'.repeat(60)}${c.r}\n`);
}

main().catch(console.error);
