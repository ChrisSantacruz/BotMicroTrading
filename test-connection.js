/**
 * TEST DE CONEXIÓN COMPLETO - Elite Bot v3.0
 * Verifica todas las conexiones y configuraciones
 */

require('dotenv').config();
const { Connection, PublicKey, Keypair } = require('@solana/web3.js');
const bs58 = require('bs58');
const axios = require('axios');

console.log('\n' + '═'.repeat(60));
console.log('🔍 TEST DE CONEXIÓN COMPLETO - ELITE BOT V3.0');
console.log('═'.repeat(60) + '\n');

let testsPassed = 0;
let testsFailed = 0;

// Helper para mostrar resultados
function showResult(testName, passed, message = '') {
  if (passed) {
    console.log(`✅ ${testName}`);
    if (message) console.log(`   ${message}`);
    testsPassed++;
  } else {
    console.log(`❌ ${testName}`);
    if (message) console.log(`   ${message}`);
    testsFailed++;
  }
}

// Test 1: Verificar archivo .env
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('📋 CATEGORÍA 1: CONFIGURACIÓN .ENV');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

const hasPrivateKey = process.env.MAIN_WALLET_PRIVATE_KEY && 
                      process.env.MAIN_WALLET_PRIVATE_KEY !== 'PONDRA_TU_CLAVE_PRIVADA_AQUI_EN_BASE58' &&
                      process.env.MAIN_WALLET_PRIVATE_KEY.length > 20;
showResult('[1.1] Private Key configurada', hasPrivateKey, 
  hasPrivateKey ? '✓ Clave detectada' : '⚠️  Falta configurar MAIN_WALLET_PRIVATE_KEY en .env');

const hasRPC = process.env.SOLANA_RPC_URL && process.env.SOLANA_RPC_URL.includes('helius');
showResult('[1.2] Helius RPC configurado', hasRPC,
  hasRPC ? `✓ ${process.env.SOLANA_RPC_URL.substring(0, 50)}...` : '⚠️  Usando RPC público (no recomendado)');

const hasGroq = process.env.GROQ_API_KEY && process.env.GROQ_API_KEY.startsWith('gsk_');
showResult('[1.3] Groq API Key configurada', hasGroq,
  hasGroq ? '✓ API Key detectada' : '⚠️  Falta GROQ_API_KEY');

const jitoTip = parseFloat(process.env.JITO_TIP_AMOUNT || 0);
showResult('[1.4] Jito Tip configurado', jitoTip > 0,
  jitoTip > 0 ? `✓ ${jitoTip} SOL ($${(jitoTip * 189).toFixed(2)})` : '⚠️  Tip no configurado');

const priorityFee = parseInt(process.env.PRIORITY_FEE_LAMPORTS || 0);
showResult('[1.5] Priority Fee configurado', priorityFee > 0,
  priorityFee > 0 ? `✓ ${priorityFee} lamports ($${(priorityFee / 1e9 * 189).toFixed(3)})` : '⚠️  Fee no configurado');

console.log('');

// Test 2: Conexión a Solana RPC
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('🌐 CATEGORÍA 2: CONEXIÓN SOLANA RPC');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

(async () => {
  try {
    const rpcUrl = process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com';
    const connection = new Connection(rpcUrl, 'confirmed');
    
    // Test de versión
    const startTime = Date.now();
    const version = await connection.getVersion();
    const latency = Date.now() - startTime;
    
    showResult('[2.1] Conexión RPC exitosa', true,
      `✓ Solana ${version['solana-core']} | Latencia: ${latency}ms`);
    
    // Test de slot actual
    const slot = await connection.getSlot();
    showResult('[2.2] Blockchain sincronizada', slot > 0,
      `✓ Slot actual: ${slot.toLocaleString()}`);
    
    // Test de velocidad TPS
    const perfSamples = await connection.getRecentPerformanceSamples(1);
    const tps = perfSamples[0]?.numTransactions / perfSamples[0]?.samplePeriodSecs;
    showResult('[2.3] Network performance', tps > 0,
      `✓ TPS actual: ${tps.toFixed(0)} tx/s`);
    
    console.log('');
    
    // Test 3: Verificar Wallet
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('👛 CATEGORÍA 3: VERIFICACIÓN DE WALLET');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    if (hasPrivateKey) {
      try {
        const keypair = Keypair.fromSecretKey(bs58.decode(process.env.MAIN_WALLET_PRIVATE_KEY));
        const publicKey = keypair.publicKey.toBase58();
        showResult('[3.1] Private Key válida', true,
          `✓ Wallet: ${publicKey.substring(0, 8)}...${publicKey.slice(-8)}`);
        
        // Obtener balance
        const balance = await connection.getBalance(keypair.publicKey);
        const balanceSOL = balance / 1e9;
        const balanceUSD = balanceSOL * 189;
        
        showResult('[3.2] Balance obtenido', true,
          `✓ ${balanceSOL.toFixed(4)} SOL ($${balanceUSD.toFixed(2)} USD)`);
        
        const hasEnoughBalance = balanceSOL >= 9;
        showResult('[3.3] Balance suficiente (≥9 SOL)', hasEnoughBalance,
          hasEnoughBalance ? '✓ Capital suficiente para operar' : `⚠️  Se necesitan ${(9 - balanceSOL).toFixed(2)} SOL más`);
        
        // Verificar historial de transacciones
        const signatures = await connection.getSignaturesForAddress(keypair.publicKey, { limit: 5 });
        showResult('[3.4] Historial de transacciones', signatures.length >= 0,
          `✓ ${signatures.length} transacciones recientes encontradas`);
        
      } catch (error) {
        showResult('[3.1] Private Key válida', false,
          `❌ Error: ${error.message}`);
      }
    } else {
      showResult('[3.1] Private Key válida', false,
        '⚠️  Configura MAIN_WALLET_PRIVATE_KEY en .env primero');
      showResult('[3.2] Balance obtenido', false, '⚠️  Requiere private key');
      showResult('[3.3] Balance suficiente', false, '⚠️  Requiere private key');
      showResult('[3.4] Historial de transacciones', false, '⚠️  Requiere private key');
    }
    
    console.log('');
    
    // Test 4: Jito Block Engine
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('⚡ CATEGORÍA 4: JITO BLOCK ENGINE');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    try {
      const jitoUrl = process.env.JITO_BLOCK_ENGINE_URL || 'https://mainnet.block-engine.jito.wtf';
      const jitoResponse = await axios.get(`${jitoUrl}/api/v1/bundles`, { timeout: 5000 });
      showResult('[4.1] Jito endpoint accesible', jitoResponse.status === 200 || jitoResponse.status === 404,
        '✓ Block engine respondiendo');
    } catch (error) {
      // 404 es esperado para /bundles, solo queremos verificar que responde
      if (error.response && (error.response.status === 404 || error.response.status === 200)) {
        showResult('[4.1] Jito endpoint accesible', true, '✓ Block engine respondiendo');
      } else {
        showResult('[4.1] Jito endpoint accesible', false,
          `⚠️  ${error.message}`);
      }
    }
    
    const jitoTipAccount = process.env.JITO_TIP_ACCOUNT;
    try {
      const tipPubkey = new PublicKey(jitoTipAccount);
      showResult('[4.2] Jito Tip Account válida', true,
        `✓ ${jitoTipAccount.substring(0, 8)}...${jitoTipAccount.slice(-8)}`);
    } catch (error) {
      showResult('[4.2] Jito Tip Account válida', false,
        '❌ Address inválida');
    }
    
    const tipAmount = parseFloat(process.env.JITO_TIP_AMOUNT || 0);
    showResult('[4.3] Tip amount económico', tipAmount >= 0.001 && tipAmount <= 0.003,
      tipAmount >= 0.001 && tipAmount <= 0.003 
        ? `✓ ${tipAmount} SOL (económico)` 
        : tipAmount > 0.003 ? `⚠️  ${tipAmount} SOL (muy alto)` : '⚠️  Tip demasiado bajo');
    
    console.log('');
    
    // Test 5: Groq API (IA)
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🤖 CATEGORÍA 5: GROQ API (IA COMENTARIOS)');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    if (hasGroq) {
      try {
        const groqResponse = await axios.post(
          'https://api.groq.com/openai/v1/chat/completions',
          {
            model: 'llama-3.3-70b-versatile',
            messages: [{ role: 'user', content: 'Test connection. Reply with just: OK' }],
            max_tokens: 10
          },
          {
            headers: {
              'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
              'Content-Type': 'application/json'
            },
            timeout: 10000
          }
        );
        
        showResult('[5.1] Groq API accesible', groqResponse.status === 200,
          '✓ Conexión exitosa');
        showResult('[5.2] Modelo IA funcionando', groqResponse.data?.choices?.[0]?.message,
          `✓ Respuesta: "${groqResponse.data.choices[0].message.content.trim()}"`);
        showResult('[5.3] Rate limits', groqResponse.headers['x-ratelimit-remaining-requests'],
          `✓ ${groqResponse.headers['x-ratelimit-remaining-requests'] || '∞'} requests restantes`);
        
      } catch (error) {
        showResult('[5.1] Groq API accesible', false,
          `❌ Error: ${error.response?.data?.error?.message || error.message}`);
        showResult('[5.2] Modelo IA funcionando', false, '❌ No se pudo probar');
        showResult('[5.3] Rate limits', false, '❌ No disponible');
      }
    } else {
      showResult('[5.1] Groq API accesible', false, '⚠️  GROQ_API_KEY no configurada');
      showResult('[5.2] Modelo IA funcionando', false, '⚠️  Requiere API key');
      showResult('[5.3] Rate limits', false, '⚠️  Requiere API key');
    }
    
    console.log('');
    
    // Test 6: Pump.fun API
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🚀 CATEGORÍA 6: PUMP.FUN API');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    try {
      const pumpfunUrl = process.env.PUMPFUN_API_URL || 'https://pumpportal.fun/api';
      const pumpResponse = await axios.get(`${pumpfunUrl}/data`, { timeout: 5000 });
      showResult('[6.1] Pump.fun API accesible', pumpResponse.status === 200,
        '✓ API respondiendo');
    } catch (error) {
      // API puede retornar diferentes códigos, verificamos que responda
      if (error.response) {
        showResult('[6.1] Pump.fun API accesible', true,
          `✓ API respondiendo (status ${error.response.status})`);
      } else {
        showResult('[6.1] Pump.fun API accesible', false,
          `⚠️  ${error.message}`);
      }
    }
    
    const programId = process.env.PUMPFUN_PROGRAM_ID;
    try {
      const programPubkey = new PublicKey(programId);
      const accountInfo = await connection.getAccountInfo(programPubkey);
      showResult('[6.2] Program ID válido', accountInfo !== null,
        accountInfo ? `✓ ${programId.substring(0, 8)}...${programId.slice(-8)}` : '⚠️  Programa no encontrado');
    } catch (error) {
      showResult('[6.2] Program ID válido', false, '❌ Address inválida');
    }
    
    console.log('');
    
    // Test 7: Módulos compilados
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📦 CATEGORÍA 7: MÓDULOS COMPILADOS');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    const fs = require('fs');
    const path = require('path');
    
    const modules = [
      'dist/modules/eliteBotOrchestrator.js',
      'dist/modules/dynamicTakeProfitManager.js',
      'dist/modules/jitoDynamicTips.js',
      'dist/modules/organicVolumeEngine.js',
      'dist/modules/socialProofEngine.js',
      'dist/modules/graduationAutomation.js',
      'dist/server-elite.js'
    ];
    
    modules.forEach((modulePath, index) => {
      const exists = fs.existsSync(modulePath);
      showResult(`[7.${index + 1}] ${path.basename(modulePath)}`, exists,
        exists ? '✓ Compilado' : '❌ Falta compilar (ejecuta: npm run build)');
    });
    
    console.log('');
    
    // Resumen final
    console.log('═'.repeat(60));
    console.log('📊 RESUMEN FINAL');
    console.log('═'.repeat(60) + '\n');
    
    const totalTests = testsPassed + testsFailed;
    const successRate = ((testsPassed / totalTests) * 100).toFixed(1);
    
    console.log(`Tests ejecutados:  ${totalTests}`);
    console.log(`Tests pasados:     ${testsPassed} ✅`);
    console.log(`Tests fallidos:    ${testsFailed} ❌`);
    console.log(`Tasa de éxito:     ${successRate}%\n`);
    
    if (testsFailed === 0) {
      console.log('🎉 ¡PERFECTO! Todos los tests pasaron');
      console.log('✅ El bot está listo para operar\n');
      console.log('Próximo paso: npm start\n');
    } else if (testsPassed >= totalTests * 0.8) {
      console.log('⚠️  CASI LISTO - Algunos tests fallaron');
      console.log('💡 Revisa los items marcados con ❌ arriba\n');
      console.log('Las funcionalidades principales están OK\n');
    } else {
      console.log('❌ CONFIGURACIÓN INCOMPLETA');
      console.log('⚠️  Revisa y corrige los errores marcados arriba\n');
      console.log('Especialmente verifica:');
      console.log('  1. MAIN_WALLET_PRIVATE_KEY en .env');
      console.log('  2. Balance mínimo 9 SOL');
      console.log('  3. Ejecutar: npm run build\n');
    }
    
    console.log('═'.repeat(60) + '\n');
    
  } catch (error) {
    console.error('\n❌ Error crítico en el test:', error.message);
    console.error('\nStack trace:', error.stack);
  }
})();
