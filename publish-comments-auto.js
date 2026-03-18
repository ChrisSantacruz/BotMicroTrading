/**
 * PUBLICAR COMENTARIOS REALES EN PUMP.FUN
 * Usa automatización de navegador (Puppeteer) para publicar como usuario real
 */

const Groq = require('groq-sdk');
const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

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

/**
 * Generar comentarios con IA
 */
async function generateComments(count, context) {
  const apiKey = process.env.GROQ_API_KEY;
  const groq = new Groq({ apiKey });

  try {
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: `Actúa como inversores de criptomonedas en Solana. Genera ${count} comentarios MUY CORTOS para pump.fun.

REQUISITOS CRÍTICOS:
- MÁXIMO 5-8 palabras por comentario
- Mezcla inglés/español
- Jerga: "moon", "lfg", "bag", "dip", "jeet"
- Emojis ocasionales

Ejemplos BUENOS:
- "LFG 🚀"
- "Moon soon"
- "Just aped in"
- "Compré el dip"
- "Dev cooking"
- "Clean chart ngl"

Ejemplos MALOS (muy largos):
- "This is the best opportunity I've ever seen in crypto"
- "I'm really excited about this project and its potential"

SOLO comentarios ultra cortos. Una línea por comentario.`
        },
        {
          role: 'user',
          content: context || `Generate ${count} ultra short crypto comments`
        }
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 1.4,
      max_tokens: 200
    });

    const response = completion.choices[0]?.message?.content?.trim() || '';
    const comments = response.split('\n')
      .map(c => c.trim())
      .filter(c => c.length > 0)
      .map(c => c.replace(/^\d+[\.\)]\s*/, '')) // Remover numeración
      .filter(c => c.split(' ').length <= 10); // Máximo 10 palabras
    
    return comments.slice(0, count);
  } catch (error) {
    console.error(`${colors.red}Error:${colors.reset}`, error.message);
    return [
      'LFG 🚀',
      'Moon soon',
      'Just aped in',
      'Compré el dip',
      'Clean chart'
    ].slice(0, count);
  }
}

/**
 * Publicar comentarios usando Puppeteer
 */
async function publishCommentsWithBrowser(tokenAddress, comments) {
  console.log(`${colors.cyan}[INFO]${colors.reset} Iniciando navegador automatizado...\n`);
  
  let browser;
  try {
    // Lanzar navegador
    browser = await puppeteer.launch({
      headless: false, // Visible para que puedas ver
      defaultViewport: null,
      args: [
        '--start-maximized',
        '--disable-blink-features=AutomationControlled',
        '--no-sandbox'
      ]
    });

    const page = await browser.newPage();
    
    // User agent real
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
    
    const url = `https://pump.fun/coin/${tokenAddress}`;
    console.log(`${colors.cyan}[INFO]${colors.reset} Abriendo ${url}\n`);
    
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
    
    console.log(`${colors.yellow}⚠ ACCIÓN REQUERIDA:${colors.reset}`);
    console.log(`  1. El navegador se abrió automáticamente`);
    console.log(`  2. Conecta tu wallet (Phantom/Solflare)`);
    console.log(`  3. Espera 10 segundos...\n`);
    
    // Esperar 10 segundos para que conecte wallet
    await new Promise(resolve => setTimeout(resolve, 10000));
    
    console.log(`${colors.cyan}[INFO]${colors.reset} Publicando comentarios...\n`);
    
    let successCount = 0;
    
    for (let i = 0; i < comments.length; i++) {
      try {
        const comment = comments[i];
        console.log(`  ${colors.cyan}[${i + 1}/${comments.length}]${colors.reset} "${comment}"`);
        
        // Buscar textarea o input de comentario
        const commentInputSelector = 'textarea, input[placeholder*="comment"], input[placeholder*="Comment"], [contenteditable="true"]';
        
        await page.waitForSelector(commentInputSelector, { timeout: 5000 });
        await page.click(commentInputSelector);
        await page.type(commentInputSelector, comment);
        
        // Buscar botón de enviar
        const submitButtonSelector = 'button:has-text("Post"), button:has-text("Send"), button:has-text("Reply"), button[type="submit"]';
        await page.click(submitButtonSelector);
        
        console.log(`  ${colors.green}✓ Publicado${colors.reset}`);
        successCount++;
        
        // Delay entre comentarios (natural)
        if (i < comments.length - 1) {
          const delay = 5000 + Math.random() * 5000;
          console.log(`  ${colors.gray}Esperando ${Math.round(delay/1000)}s...${colors.reset}\n`);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
        
      } catch (error) {
        console.log(`  ${colors.red}✗ Error: ${error.message}${colors.reset}\n`);
      }
    }
    
    console.log(`\n${colors.green}✓ Proceso completado${colors.reset}`);
    console.log(`${colors.gray}Publicados: ${successCount}/${comments.length}${colors.reset}\n`);
    
    console.log(`${colors.yellow}⚠ Cerrando navegador en 10 segundos...${colors.reset}`);
    console.log(`${colors.gray}Verifica los comentarios en pump.fun${colors.reset}\n`);
    
    await new Promise(resolve => setTimeout(resolve, 10000));
    
  } catch (error) {
    console.error(`${colors.red}Error:${colors.reset}`, error.message);
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

/**
 * Script principal
 */
async function main() {
  console.log(`${colors.cyan}${'═'.repeat(70)}${colors.reset}`);
  console.log(`${colors.bright}${colors.magenta}PUBLICADOR AUTOMÁTICO DE COMENTARIOS${colors.reset}`);
  console.log(`${colors.cyan}${'═'.repeat(70)}${colors.reset}\n`);

  const tokenAddress = process.argv[2] || '4m7jETDDfRXJrXbVBUPqxqHzKKYNqiXsVRGA33R7pump';
  const commentCount = parseInt(process.argv[3]) || 5;

  console.log(`${colors.gray}Token:${colors.reset}      ${tokenAddress}`);
  console.log(`${colors.gray}Comentarios:${colors.reset} ${commentCount}\n`);

  // Verificar si Puppeteer está instalado
  try {
    require.resolve('puppeteer');
  } catch (e) {
    console.log(`${colors.red}✗ Puppeteer no está instalado${colors.reset}\n`);
    console.log(`${colors.yellow}Instala con:${colors.reset}`);
    console.log(`${colors.gray}npm install puppeteer${colors.reset}\n`);
    process.exit(1);
  }

  // Generar comentarios
  console.log(`${colors.cyan}[1] Generando ${commentCount} comentarios con IA...${colors.reset}\n`);
  
  const comments = await generateComments(commentCount, `Token ${tokenAddress} en pump.fun`);
  
  if (comments.length === 0) {
    console.log(`${colors.red}✗ No se pudieron generar comentarios${colors.reset}\n`);
    return;
  }

  console.log(`${colors.green}✓ Comentarios generados:${colors.reset}\n`);
  comments.forEach((c, i) => {
    console.log(`  ${colors.cyan}${i + 1}.${colors.reset} ${c}`);
  });

  console.log(`\n${colors.cyan}[2] Publicando en pump.fun...${colors.reset}\n`);
  
  // Confirmar
  console.log(`${colors.yellow}⚠ Esto abrirá un navegador automatizado${colors.reset}`);
  console.log(`${colors.yellow}⚠ Necesitarás conectar tu wallet manualmente${colors.reset}\n`);
  
  console.log(`${colors.cyan}Presiona Ctrl+C para cancelar o espera 5s para continuar...${colors.reset}\n`);
  await new Promise(resolve => setTimeout(resolve, 5000));
  
  await publishCommentsWithBrowser(tokenAddress, comments);

  console.log(`${colors.cyan}${'═'.repeat(70)}${colors.reset}\n`);
}

// Ejecutar
main().catch(error => {
  console.error(`${colors.red}Error fatal:${colors.reset}`, error);
  process.exit(1);
});
