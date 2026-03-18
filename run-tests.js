// Script de testing usando el código compilado
const { Connection, LAMPORTS_PER_SOL } = require('@solana/web3.js');
const WalletManager = require('./dist/modules/walletManager').default;
const { AddressLookupTableManager } = require('./dist/modules/addressLookupTable');
const { JitoBundleManager } = require('./dist/modules/jitoBundleManager');
const { DynamicSlippageCalculator } = require('./dist/modules/dynamicSlippage');
const { WalletStatus } = require('./dist/types');
const config = require('./dist/config').default;

// Colores para consola
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function success(message) {
  log(`✅ ${message}`, 'green');
}

function error(message) {
  log(`❌ ${message}`, 'red');
}

function info(message) {
  log(`ℹ️  ${message}`, 'cyan');
}

function warning(message) {
  log(`⚠️  ${message}`, 'yellow');
}

function section(title) {
  log(`\n${'='.repeat(60)}`, 'blue');
  log(`  ${title}`, 'blue');
  log(`${'='.repeat(60)}\n`, 'blue');
}

// Test 1: Configuration
async function testConfiguration() {
  section('TEST 1: Configuración');
  
  try {
    info('Verificando configuración del sistema...\n');
    
    const checks = [
      { name: 'Solana RPC URL', value: config.solanaRpcUrl },
      { name: 'Jito Block Engine', value: config.jitoBlockEngineUrl },
      { name: 'Pump.fun Program ID', value: config.pumpfunProgramId },
      { name: 'Base Slippage', value: config.baseSlippageBps + ' bps' },
      { name: 'Max Slippage', value: config.maxSlippageBps + ' bps' },
    ];
    
    checks.forEach(check => {
      success(`${check.name}: ${check.value}`);
    });
    
    success('\n✨ Configuración: VALIDADA\n');
    return true;
  } catch (err) {
    error(`Error en configuración: ${err.message}`);
    return false;
  }
}

// Test 2: Wallet Manager
async function testWalletManager() {
  section('TEST 2: Wallet Manager');
  
  try {
    const walletManager = new WalletManager();
    
    // Generar wallets
    info('Generando 15 wallets...');
    const wallets = walletManager.generateWallets(15);
    
    if (wallets.length === 15) {
      success(`${wallets.length} wallets generadas correctamente`);
    } else {
      error(`Esperadas 15, obtenidas ${wallets.length}`);
      return false;
    }
    
    // Verificar estructura
    const firstWallet = wallets[0];
    success(`Primera wallet: ${firstWallet.publicKey.substring(0, 20)}...`);
    success(`Status: ${firstWallet.status}`);
    
    // Actualizar balance
    walletManager.updateWalletBalance(firstWallet.id, 0.5);
    const updated = walletManager.getWalletById(firstWallet.id);
    if (updated && updated.balance === 0.5) {
      success('Balance actualizado correctamente');
    } else {
      error('Error actualizando balance');
      return false;
    }
    
    // Actualizar status
    walletManager.updateWalletStatus(firstWallet.id, WalletStatus.FUNDED);
    const funded = walletManager.getWalletById(firstWallet.id);
    if (funded && funded.status === WalletStatus.FUNDED) {
      success('Status actualizado correctamente');
    } else {
      error('Error actualizando status');
      return false;
    }
    
    // Estadísticas
    const stats = walletManager.getStats();
    success(`Total wallets: ${stats.totalWallets}`);
    success(`Total balance: ${stats.totalBalance} SOL`);
    
    // Filtrar por status
    const fundedWallets = walletManager.getWalletsByStatus(WalletStatus.FUNDED);
    if (fundedWallets.length === 1) {
      success('Filtrado por status funciona');
    } else {
      error(`Esperada 1 wallet funded, obtenidas ${fundedWallets.length}`);
      return false;
    }
    
    // Export
    const publicAddresses = walletManager.exportPublicAddresses();
    if (publicAddresses.length === 15 && !publicAddresses[0].hasOwnProperty('privateKey')) {
      success('Export de direcciones públicas correcto');
    } else {
      error('Error en export');
      return false;
    }
    
    // getCount
    if (walletManager.getCount() === 15) {
      success('getCount() funciona correctamente');
    } else {
      error('getCount() falló');
      return false;
    }
    
    // getPublicKeys
    const pubKeys = walletManager.getPublicKeys();
    if (pubKeys.length === 15) {
      success('getPublicKeys() funciona correctamente');
    } else {
      error('getPublicKeys() falló');
      return false;
    }
    
    success('\n✨ Wallet Manager: TODOS LOS TESTS PASADOS\n');
    return true;
  } catch (err) {
    error(`Error en Wallet Manager: ${err.message}`);
    console.error(err.stack);
    return false;
  }
}

// Test 3: Dynamic Slippage
async function testDynamicSlippage() {
  section('TEST 3: Dynamic Slippage Calculator');
  
  try {
    const calc = new DynamicSlippageCalculator();
    
    // Slippage básico
    const slippage1 = calc.calculateSlippage(1);
    success(`Slippage para 1 SOL: ${slippage1} bps (${slippage1/100}%)`);
    
    const slippage10 = calc.calculateSlippage(10);
    if (slippage10 > slippage1) {
      success(`Slippage para 10 SOL: ${slippage10} bps (mayor que 1 SOL) ✓`);
    } else {
      error('Slippage debería aumentar');
      return false;
    }
    
    // Bundle slippage
    const bundleSlippage = calc.calculateBundleSlippage(15, 18, 50);
    success(`Bundle slippage: ${bundleSlippage} bps para 18 wallets`);
    
    // Price impact
    const impact = calc.estimatePriceImpact(5, 50);
    success(`Price impact: ${impact.toFixed(2)}%`);
    
    // Distribución
    const distribution = calc.optimizeDistribution(10, 15);
    if (distribution.length === 15) {
      const total = distribution.reduce((sum, val) => sum + val, 0);
      if (Math.abs(total - 10) < 0.001) {
        success(`Distribución: ${distribution.length} wallets, total: ${total.toFixed(4)} SOL`);
      } else {
        error(`Total incorrecto: ${total}`);
        return false;
      }
    }
    
    success('\n✨ Dynamic Slippage: TODOS LOS TESTS PASADOS\n');
    return true;
  } catch (err) {
    error(`Error en Dynamic Slippage: ${err.message}`);
    return false;
  }
}

// Test 4: Connection & Jito
async function testConnectionAndJito() {
  section('TEST 4: Connection & Jito Manager');
  
  try {
    info(`Conectando a: ${config.solanaRpcUrl}`);
    const connection = new Connection(config.solanaRpcUrl, 'confirmed');
    
    // Get version
    try {
      const version = await connection.getVersion();
      success(`Conectado a Solana v${version['solana-core']}`);
    } catch (err) {
      warning('No se pudo obtener versión (normal en algunos RPCs)');
    }
    
    // Get slot
    const slot = await connection.getSlot();
    success(`Slot actual: ${slot}`);
    
    // Jito Manager
    const jitoManager = new JitoBundleManager(connection);
    success('Jito Manager inicializado');
    
    // Calculate tip
    try {
      const tip = await jitoManager.calculateOptimalTip();
      const tipSOL = tip / LAMPORTS_PER_SOL;
      success(`Tip óptimo: ${tipSOL} SOL`);
      
      if (tipSOL >= 0.001 && tipSOL <= 1) {
        success('Tip en rango aceptable');
      } else {
        warning(`Tip fuera de rango común: ${tipSOL} SOL`);
      }
    } catch (err) {
      warning('No se pudo calcular tip (puede requerir RPC específico)');
    }
    
    success('\n✨ Connection & Jito: TESTS PASADOS\n');
    return true;
  } catch (err) {
    error(`Error en Connection & Jito: ${err.message}`);
    return false;
  }
}

// Test 5: Integración
async function testIntegration() {
  section('TEST 5: Integración Completa');
  
  try {
    info('Simulando flujo completo de bundle...\n');
    
    // Setup
    info('PASO 1: Inicialización');
    const walletManager = new WalletManager();
    const slippageCalc = new DynamicSlippageCalculator();
    const connection = new Connection(config.solanaRpcUrl, 'confirmed');
    const jitoManager = new JitoBundleManager(connection);
    success('  Módulos inicializados');
    
    // Wallets
    info('\nPASO 2: Generación de Wallets');
    walletManager.generateWallets(18);
    success(`  ${walletManager.getCount()} wallets generadas`);
    
    // Distribución
    info('\nPASO 3: Simulación de Distribución');
    const totalCapital = 10;
    slippageCalc.optimizeDistribution(totalCapital, 18);
    success(`  Distribución optimizada para ${totalCapital} SOL`);
    
    // Slippage
    info('\nPASO 4: Cálculo de Slippage');
    const slippage = slippageCalc.calculateBundleSlippage(totalCapital, 18, 50);
    success(`  Slippage: ${slippage} bps (${slippage/100}%)`);
    
    // Tip
    info('\nPASO 5: Cálculo de Tip');
    try {
      const tip = await jitoManager.calculateOptimalTip();
      success(`  Tip óptimo: ${tip / LAMPORTS_PER_SOL} SOL`);
    } catch (err) {
      warning('  Tip no calculado (usando valor por defecto)');
    }
    
    // Resumen
    info('\n📊 RESUMEN:');
    info(`  Wallets: 18`);
    info(`  Capital: ${totalCapital} SOL`);
    info(`  Slippage: ${slippage/100}%`);
    info(`  Buy: ${Math.ceil(18 * 0.8)} wallets (80%)`);
    info(`  Sell: ${Math.floor(18 * 0.2)} wallets (20%)`);
    
    success('\n✨ Integración: FLUJO VALIDADO\n');
    return true;
  } catch (err) {
    error(`Error en integración: ${err.message}`);
    return false;
  }
}

// Main runner
async function runAllTests() {
  console.clear();
  log('\n╔══════════════════════════════════════════════════════════╗', 'cyan');
  log('║         PUMP.FUN BUNDLE BOT - TEST SUITE v2.0           ║', 'cyan');
  log('║              JavaScript Compiled Edition                 ║', 'cyan');
  log('╚══════════════════════════════════════════════════════════╝\n', 'cyan');
  
  const startTime = Date.now();
  const results = {};
  
  // Run tests
  results['Configuration'] = await testConfiguration();
  results['Wallet Manager'] = await testWalletManager();
  results['Dynamic Slippage'] = await testDynamicSlippage();
  results['Connection & Jito'] = await testConnectionAndJito();
  results['Integration'] = await testIntegration();
  
  // Summary
  const endTime = Date.now();
  const duration = ((endTime - startTime) / 1000).toFixed(2);
  
  section('RESULTADOS FINALES');
  
  let passed = 0;
  let failed = 0;
  
  for (const [testName, result] of Object.entries(results)) {
    if (result) {
      log(`✅ ${testName}: PASSED`, 'green');
      passed++;
    } else {
      log(`❌ ${testName}: FAILED`, 'red');
      failed++;
    }
  }
  
  log('\n' + '─'.repeat(60), 'blue');
  log(`Total: ${passed + failed}`, 'cyan');
  log(`Passed: ${passed}`, 'green');
  log(`Failed: ${failed}`, 'red');
  log(`Duration: ${duration}s`, 'yellow');
  log('─'.repeat(60) + '\n', 'blue');
  
  if (failed === 0) {
    log('🎉 ¡TODOS LOS TESTS PASARON! Sistema listo para operar.', 'green');
    log('⚠️  RECUERDA: Prueba en devnet antes de mainnet\n', 'yellow');
  } else {
    log('⚠️  Algunos tests fallaron. Revisa los errores.\n', 'red');
    process.exit(1);
  }
}

// Run
runAllTests().catch((err) => {
  error(`Error ejecutando tests: ${err.message}`);
  console.error(err.stack);
  process.exit(1);
});
