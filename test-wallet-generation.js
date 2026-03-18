/**
 * TEST: GENERACIÓN Y CONEXIÓN DE WALLETS A PHANTOM
 * Crea wallets de prueba y muestra cómo importarlas
 */

const { Keypair } = require('@solana/web3.js');
const bs58 = require('bs58');
const fs = require('fs');

console.log('\n' + '═'.repeat(70));
console.log('🔑 TEST DE GENERACIÓN DE WALLETS - IMPORTACIÓN A PHANTOM');
console.log('═'.repeat(70) + '\n');

// Generar 5 wallets de prueba
const numWallets = 5;
const wallets = [];

console.log('📝 Generando wallets de prueba...\n');

for (let i = 1; i <= numWallets; i++) {
  const keypair = Keypair.generate();
  const publicKey = keypair.publicKey.toBase58();
  const privateKey = bs58.encode(keypair.secretKey);
  
  wallets.push({
    id: i,
    publicKey,
    privateKey,
    secretKey: Array.from(keypair.secretKey) // Array de bytes
  });
  
  console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  console.log(`WALLET #${i}`);
  console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  console.log(`\n📍 Dirección Pública (Public Key):`);
  console.log(`${publicKey}\n`);
  console.log(`🔐 Clave Privada (Private Key - Base58):`);
  console.log(`${privateKey}\n`);
  console.log(`📋 Clave Secreta (Secret Key - Array):`);
  console.log(`[${keypair.secretKey.slice(0, 10).join(', ')}...] (${keypair.secretKey.length} bytes)\n`);
}

console.log('═'.repeat(70));
console.log('💾 GUARDANDO WALLETS EN ARCHIVO JSON');
console.log('═'.repeat(70) + '\n');

// Guardar en archivo JSON
const walletsData = {
  generated: new Date().toISOString(),
  count: numWallets,
  wallets: wallets.map(w => ({
    id: w.id,
    publicKey: w.publicKey,
    privateKeyBase58: w.privateKey
  }))
};

const filename = `test-wallets-${Date.now()}.json`;
fs.writeFileSync(filename, JSON.stringify(walletsData, null, 2));

console.log(`✅ Archivo guardado: ${filename}\n`);

console.log('═'.repeat(70));
console.log('📖 CÓMO IMPORTAR A PHANTOM');
console.log('═'.repeat(70) + '\n');

console.log('🔹 MÉTODO 1: IMPORTAR CON PRIVATE KEY (Base58)');
console.log('─'.repeat(70));
console.log('1. Abre Phantom Wallet');
console.log('2. Click en el menú (☰) → "Add / Connect Wallet"');
console.log('3. Selecciona "Import Private Key"');
console.log('4. Pega la Private Key (Base58) de arriba');
console.log('5. Dale un nombre: "Bot Wallet #1", etc.');
console.log('6. Click "Import"\n');

console.log('🔹 MÉTODO 2: IMPORTAR CON SECRET KEY (Array)');
console.log('─'.repeat(70));
console.log('1. Abre Phantom Wallet');
console.log('2. Click en el menú (☰) → "Add / Connect Wallet"');
console.log('3. Selecciona "Import Private Key"');
console.log('4. Si no acepta Base58, usa el array completo');
console.log('5. Formato: [byte1,byte2,...byte64]');
console.log('6. Click "Import"\n');

console.log('═'.repeat(70));
console.log('🧪 PRUEBA CON WALLET #1');
console.log('═'.repeat(70) + '\n');

const testWallet = wallets[0];

console.log('📋 COPIA Y PEGA ESTA CLAVE EN PHANTOM:\n');
console.log('┌────────────────────────────────────────────────────────────────────┐');
console.log(`│ ${testWallet.privateKey} │`);
console.log('└────────────────────────────────────────────────────────────────────┘\n');

console.log('✅ Si importaste correctamente, verás:\n');
console.log(`   Dirección: ${testWallet.publicKey}`);
console.log(`   Balance: 0 SOL (wallet nueva)\n`);

console.log('═'.repeat(70));
console.log('⚠️  IMPORTANTE - SEGURIDAD');
console.log('═'.repeat(70) + '\n');

console.log('🔴 ESTAS SON WALLETS DE PRUEBA - NO ENVIAR SOL REAL');
console.log('🔴 En producción, genera wallets y guárdalas de forma segura');
console.log('🔴 Nunca compartas tus private keys');
console.log('🔴 El bot generará wallets automáticamente cuando se ejecute\n');

console.log('═'.repeat(70));
console.log('🔄 FLUJO DEL BOT EN PRODUCCIÓN');
console.log('═'.repeat(70) + '\n');

console.log('Cuando ejecutes el bot:');
console.log('1. ✅ Bot genera 15 wallets automáticamente');
console.log('2. ✅ Main wallet distribuye SOL a las 15 wallets');
console.log('3. ✅ Wallets compran token en bundle');
console.log('4. ✅ Microtrading orgánico 50 min');
console.log('5. ✅ Graduación + Take-profit automático');
console.log('6. ✅ Consolidación final a main wallet\n');

console.log('💡 NO necesitas importar las 15 wallets a Phantom');
console.log('💡 El bot las maneja automáticamente en código');
console.log('💡 Solo importa si quieres monitorear manualmente\n');

console.log('═'.repeat(70));
console.log('✅ TEST COMPLETADO');
console.log('═'.repeat(70) + '\n');

console.log('📝 Resumen:');
console.log(`   • ${numWallets} wallets generadas`);
console.log(`   • Archivo guardado: ${filename}`);
console.log(`   • Private keys en formato Base58: ✅`);
console.log(`   • Listas para importar a Phantom: ✅\n`);

console.log('🚀 Próximo paso: Importa Wallet #1 a Phantom para verificar\n');

// Mostrar stats
console.log('═'.repeat(70));
console.log('📊 ESTADÍSTICAS');
console.log('═'.repeat(70) + '\n');

console.log('Formato de claves:');
console.log(`   Public Key:  ${wallets[0].publicKey.length} caracteres (Base58)`);
console.log(`   Private Key: ${wallets[0].privateKey.length} caracteres (Base58)`);
console.log(`   Secret Key:  ${wallets[0].secretKey.length} bytes (Array)\n`);

console.log('Para importar a otros wallets:');
console.log('   • Phantom: ✅ Acepta Base58 y Array');
console.log('   • Solflare: ✅ Acepta Base58');
console.log('   • Trust Wallet: ✅ Acepta Base58\n');

console.log('═'.repeat(70) + '\n');
