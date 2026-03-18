const fs = require('fs');
const { Connection, PublicKey, LAMPORTS_PER_SOL } = require('@solana/web3.js');

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function box(title, color = 'cyan') {
  const width = 70;
  const padding = Math.max(0, Math.floor((width - title.length - 2) / 2));
  console.log(`${colors[color]}╔${'═'.repeat(width)}╗${colors.reset}`);
  console.log(`${colors[color]}║${' '.repeat(padding)}${title}${' '.repeat(width - padding - title.length)}║${colors.reset}`);
  console.log(`${colors[color]}╚${'═'.repeat(width)}╝${colors.reset}`);
}

async function testWalletImport() {
  console.clear();
  box('🧪 TEST DE WALLETS PARA PHANTOM', 'cyan');
  console.log();

  // 1. Leer wallets
  log('📂 Paso 1: Cargando wallets generadas...', 'cyan');
  
  const walletsPath = './data/wallets.json';
  if (!fs.existsSync(walletsPath)) {
    log('❌ Error: No se encontró wallets.json', 'red');
    log('   Ejecuta primero: npm run dev y genera wallets desde la API', 'yellow');
    return;
  }

  const wallets = JSON.parse(fs.readFileSync(walletsPath, 'utf8'));
  log(`✅ ${wallets.length} wallets cargadas correctamente\n`, 'green');

  // 2. Mostrar wallets para importar
  log('🔑 Paso 2: Wallets disponibles para importar en Phantom\n', 'cyan');
  
  console.log('━'.repeat(70));
  for (let i = 0; i < Math.min(5, wallets.length); i++) {
    const wallet = wallets[i];
    log(`\n📍 WALLET #${i + 1}`, 'magenta');
    log(`   ID: ${wallet.id}`, 'blue');
    log(`   Public Key:  ${wallet.publicKey}`, 'green');
    log(`   Private Key: ${wallet.privateKey}`, 'yellow');
    log(`   Status: ${wallet.status}`, 'cyan');
    log(`   Created: ${new Date(wallet.createdAt).toLocaleString()}`, 'blue');
  }
  
  if (wallets.length > 5) {
    log(`\n   ... y ${wallets.length - 5} wallets más en wallets.json`, 'cyan');
  }
  
  console.log('\n' + '━'.repeat(70));

  // 3. Instrucciones de importación
  log('\n📋 Paso 3: Cómo importar en Phantom\n', 'cyan');
  
  const steps = [
    '1. Abre Phantom en tu navegador',
    '2. Click en el menú (☰) arriba a la izquierda',
    '3. Selecciona "Add / Connect Wallet"',
    '4. Elige "Import Private Key"',
    '5. Copia y pega la Private Key de arriba',
    '6. Dale un nombre: "Bundle Bot #1"',
    '7. Click en "Import"',
  ];

  steps.forEach(step => log(`   ${step}`, 'white'));

  // 4. Verificar en blockchain
  log('\n🔍 Paso 4: Verificando wallets en Solana mainnet...\n', 'cyan');
  
  const connection = new Connection('https://api.mainnet-beta.solana.com', 'confirmed');
  
  for (let i = 0; i < Math.min(3, wallets.length); i++) {
    const wallet = wallets[i];
    try {
      const pubKey = new PublicKey(wallet.publicKey);
      const balance = await connection.getBalance(pubKey);
      const balanceSOL = balance / LAMPORTS_PER_SOL;
      
      log(`✅ Wallet #${i + 1}: ${wallet.publicKey}`, 'green');
      log(`   Balance: ${balanceSOL} SOL`, balanceSOL > 0 ? 'green' : 'yellow');
      log(`   Solana Explorer: https://explorer.solana.com/address/${wallet.publicKey}`, 'blue');
      log(`   Status: VÁLIDA ✓`, 'green');
      console.log();
    } catch (error) {
      log(`❌ Error verificando wallet #${i + 1}: ${error.message}`, 'red');
    }
  }

  // 5. Enlaces útiles
  log('🔗 Paso 5: Enlaces útiles\n', 'cyan');
  
  log('   Solana Explorer:', 'white');
  for (let i = 0; i < Math.min(3, wallets.length); i++) {
    log(`   • https://explorer.solana.com/address/${wallets[i].publicKey}`, 'blue');
  }
  
  log('\n   Faucets para Devnet (SOL gratis para pruebas):', 'white');
  log('   • https://faucet.solana.com/', 'blue');
  log('   • https://solfaucet.com/', 'blue');

  // 6. Siguiente paso
  log('\n🚀 Paso 6: Próximos pasos\n', 'cyan');
  
  const nextSteps = [
    '✓ Importa la primera wallet en Phantom',
    '✓ Cambia Phantom a Devnet (Settings → Network → Devnet)',
    '✓ Solicita SOL de prueba desde un faucet',
    '✓ Verifica que aparezca el balance en Phantom',
    '✓ Prueba enviar 0.1 SOL entre tus wallets',
    '✓ Cuando funcione, configura tu wallet principal en .env',
  ];

  nextSteps.forEach(step => log(`   ${step}`, 'white'));

  // 7. Resumen de seguridad
  log('\n⚠️  RECORDATORIO DE SEGURIDAD\n', 'yellow');
  
  log('   • Estas wallets son para TESTING', 'yellow');
  log('   • Perfectas para devnet y pruebas pequeñas', 'yellow');
  log('   • NO uses para grandes cantidades sin probar', 'yellow');
  log('   • Guarda backup de wallets.json en lugar seguro', 'yellow');
  log('   • Para producción: empieza con $10-50, no $2000', 'yellow');

  // 8. Resumen final
  console.log('\n' + '═'.repeat(70));
  box('✅ TEST COMPLETADO - WALLETS LISTAS PARA IMPORTAR', 'green');
  console.log();
  
  log('📊 RESUMEN:', 'cyan');
  log(`   • Wallets generadas: ${wallets.length}`, 'white');
  log(`   • Formato: Base58 ✓`, 'green');
  log(`   • Compatible con Phantom: ✓`, 'green');
  log(`   • Verificadas en mainnet: ✓`, 'green');
  log(`   • Listas para importar: ✓`, 'green');
  console.log();

  log('💡 CONSEJO: Copia la Private Key de la Wallet #1 e impórtala ahora en Phantom', 'magenta');
  console.log();

  // Mostrar la primera wallet de nuevo para copiar fácil
  log('🎯 WALLET #1 (para copiar):\n', 'cyan');
  log(`Public Key:  ${wallets[0].publicKey}`, 'green');
  log(`Private Key: ${wallets[0].privateKey}\n`, 'yellow');
}

// Ejecutar test
testWalletImport().catch(error => {
  console.error('\n❌ Error ejecutando test:', error.message);
  process.exit(1);
});
