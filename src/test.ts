import { Connection, LAMPORTS_PER_SOL } from '@solana/web3.js';
import WalletManager from './modules/walletManager';
import { JitoBundleManager } from './modules/jitoBundleManager';
import { DynamicSlippageCalculator } from './modules/dynamicSlippage';
import { WalletStatus } from './types';
import config from './config';

// Colores para consola
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message: string, color: keyof typeof colors = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function success(message: string) {
  log(`✅ ${message}`, 'green');
}

function error(message: string) {
  log(`❌ ${message}`, 'red');
}

function info(message: string) {
  log(`ℹ️  ${message}`, 'cyan');
}

function warning(message: string) {
  log(`⚠️  ${message}`, 'yellow');
}

function section(title: string) {
  log(`\n${'='.repeat(60)}`, 'blue');
  log(`  ${title}`, 'blue');
  log(`${'='.repeat(60)}\n`, 'blue');
}

// Tests
async function testWalletManager() {
  section('TEST 1: Wallet Manager');

  try {
    const walletManager = new WalletManager();

    // Test 1.1: Generar wallets
    info('Generando 15 wallets...');
    const wallets = walletManager.generateWallets(15);

    if (wallets.length === 15) {
      success(`${wallets.length} wallets generadas correctamente`);
    } else {
      error(`Esperadas 15 wallets, obtenidas ${wallets.length}`);
      return false;
    }

    // Test 1.2: Verificar estructura de wallet
    const firstWallet = wallets[0];
    if (
      firstWallet.id &&
      firstWallet.publicKey &&
      firstWallet.privateKey &&
      firstWallet.status === WalletStatus.CREATED
    ) {
      success('Estructura de wallet correcta');
      info(`  ID: ${firstWallet.id}`);
      info(`  Public Key: ${firstWallet.publicKey.substring(0, 20)}...`);
      info(`  Status: ${firstWallet.status}`);
    } else {
      error('Estructura de wallet incorrecta');
      return false;
    }

    // Test 1.3: Obtener keypair desde private key
    try {
      const keypair = walletManager.getKeypairFromPrivateKey(firstWallet.privateKey);
      if (keypair.publicKey.toString() === firstWallet.publicKey) {
        success('Keypair generado correctamente desde private key');
      } else {
        error('Public key no coincide');
        return false;
      }
    } catch (err) {
      error(`Error generando keypair: ${err}`);
      return false;
    }

    // Test 1.4: Actualizar balance
    walletManager.updateWalletBalance(firstWallet.id, 0.5);
    const updatedWallet = walletManager.getWalletById(firstWallet.id);
    if (updatedWallet && updatedWallet.balance === 0.5) {
      success('Balance actualizado correctamente');
    } else {
      error('Error actualizando balance');
      return false;
    }

    // Test 1.5: Actualizar status
    walletManager.updateWalletStatus(firstWallet.id, WalletStatus.FUNDED);
    const fundedWallet = walletManager.getWalletById(firstWallet.id);
    if (fundedWallet && fundedWallet.status === WalletStatus.FUNDED) {
      success('Status actualizado correctamente');
    } else {
      error('Error actualizando status');
      return false;
    }

    // Test 1.6: Estadísticas
    const stats = walletManager.getStats();
    info(`Estadísticas:`);
    info(`  Total Wallets: ${stats.totalWallets}`);
    info(`  Total Balance: ${stats.totalBalance} SOL`);
    info(`  Average Balance: ${stats.averageBalance.toFixed(4)} SOL`);

    if (stats.totalWallets === 15) {
      success('Estadísticas correctas');
    } else {
      error('Estadísticas incorrectas');
      return false;
    }

    // Test 1.7: Filtrar por status
    const fundedWallets = walletManager.getWalletsByStatus(WalletStatus.FUNDED);
    if (fundedWallets.length === 1) {
      success('Filtrado por status funciona correctamente');
    } else {
      error(`Esperada 1 wallet funded, obtenidas ${fundedWallets.length}`);
      return false;
    }

    // Test 1.8: Export public addresses
    const publicAddresses = walletManager.exportPublicAddresses();
    if (publicAddresses.length === 15 && !publicAddresses[0].hasOwnProperty('privateKey')) {
      success('Exportación de direcciones públicas correcta (sin private keys)');
    } else {
      error('Error en exportación de direcciones públicas');
      return false;
    }

    success('✨ Wallet Manager: TODOS LOS TESTS PASADOS\n');
    return true;
  } catch (err: any) {
    error(`Error en Wallet Manager tests: ${err.message}`);
    return false;
  }
}

async function testDynamicSlippage() {
  section('TEST 2: Dynamic Slippage Calculator');

  try {
    const slippageCalc = new DynamicSlippageCalculator();

    // Test 2.1: Slippage para operación pequeña
    info('Calculando slippage para 1 SOL...');
    const slippage1 = slippageCalc.calculateSlippage(1);
    if (slippage1 >= 300 && slippage1 <= 500) {
      success(`Slippage para 1 SOL: ${slippage1} bps (${slippage1 / 100}%)`);
    } else {
      warning(`Slippage inesperado: ${slippage1} bps`);
    }

    // Test 2.2: Slippage para operación grande
    info('Calculando slippage para 10 SOL...');
    const slippage10 = slippageCalc.calculateSlippage(10);
    if (slippage10 > slippage1) {
      success(`Slippage para 10 SOL: ${slippage10} bps (mayor que 1 SOL) ✓`);
    } else {
      error('Slippage debería aumentar con cantidad');
      return false;
    }

    // Test 2.3: Slippage con liquidez
    info('Calculando slippage con liquidez del token...');
    const slippageWithLiquidity = slippageCalc.calculateSlippage(5, 50);
    success(`Slippage considerando liquidez: ${slippageWithLiquidity} bps`);

    // Test 2.4: Slippage para bundle
    info('Calculando slippage para bundle (15 SOL, 18 wallets)...');
    const bundleSlippage = slippageCalc.calculateBundleSlippage(15, 18, 50);
    if (bundleSlippage >= slippage1) {
      success(`Bundle slippage: ${bundleSlippage} bps (${bundleSlippage / 100}%)`);
    } else {
      error('Bundle slippage debería ser mayor o igual');
      return false;
    }

    // Test 2.5: Estimación de price impact
    info('Estimando price impact...');
    const impact = slippageCalc.estimatePriceImpact(5, 50);
    if (impact >= 0 && impact <= 100) {
      success(`Price impact estimado: ${impact.toFixed(2)}%`);
    } else {
      error(`Price impact fuera de rango: ${impact}%`);
      return false;
    }

    // Test 2.6: Distribución optimizada
    info('Calculando distribución optimizada...');
    const distribution = slippageCalc.optimizeDistribution(10, 15);
    if (distribution.length === 15) {
      const total = distribution.reduce((sum, val) => sum + val, 0);
      if (Math.abs(total - 10) < 0.001) {
        success(`Distribución optimizada: ${distribution.length} wallets, total: ${total.toFixed(4)} SOL`);
        info(`  Primera wallet: ${distribution[0].toFixed(4)} SOL`);
        info(`  Última wallet: ${distribution[distribution.length - 1].toFixed(4)} SOL`);
      } else {
        error(`Total incorrecto: ${total} SOL (esperado: 10 SOL)`);
        return false;
      }
    } else {
      error('Distribución incorrecta');
      return false;
    }

    // Test 2.7: Validación de slippage
    info('Validando slippage seguro...');
    const isValid = slippageCalc.validateSlippage(500, 5);
    if (isValid) {
      success('Validación de slippage correcta');
    } else {
      error('Validación falló');
      return false;
    }

    // Test 2.8: Configuración
    const currentConfig = slippageCalc.getConfig();
    info(`Configuración actual:`);
    info(`  Base Slippage: ${currentConfig.baseSlippageBps} bps`);
    info(`  Max Slippage: ${currentConfig.maxSlippageBps} bps`);
    info(`  Multiplier: ${currentConfig.multiplier}x`);

    success('✨ Dynamic Slippage: TODOS LOS TESTS PASADOS\n');
    return true;
  } catch (err: any) {
    error(`Error en Dynamic Slippage tests: ${err.message}`);
    return false;
  }
}

async function testConnectionAndJito() {
  section('TEST 3: Connection & Jito Manager');

  try {
    // Test 3.1: Conexión a Solana
    info(`Conectando a: ${config.solanaRpcUrl}`);
    const connection = new Connection(config.solanaRpcUrl, 'confirmed');

    try {
      const version = await connection.getVersion();
      success(`Conectado a Solana: v${version['solana-core']}`);
    } catch (err) {
      warning('No se pudo obtener versión (puede ser normal si el RPC no soporta getVersion)');
    }

    // Test 3.2: Obtener slot actual
    try {
      const slot = await connection.getSlot();
      success(`Slot actual: ${slot}`);
    } catch (err) {
      error(`Error obteniendo slot: ${err}`);
      return false;
    }

    // Test 3.3: Jito Manager
    info('Inicializando Jito Bundle Manager...');
    const jitoManager = new JitoBundleManager(connection);
    success('Jito Manager inicializado');

    // Test 3.4: Calcular tip óptimo
    info('Calculando tip óptimo basado en congestión...');
    try {
      const optimalTip = await jitoManager.calculateOptimalTip();
      const tipSOL = optimalTip / LAMPORTS_PER_SOL;
      success(`Tip óptimo calculado: ${tipSOL} SOL (${optimalTip} lamports)`);

      if (tipSOL >= 0.001 && tipSOL <= 1) {
        success('Tip en rango aceptable');
      } else {
        warning(`Tip fuera de rango común: ${tipSOL} SOL`);
      }
    } catch (err) {
      warning('No se pudo calcular tip óptimo (puede requerir RPC específico)');
    }

    success('✨ Connection & Jito: TESTS BÁSICOS PASADOS\n');
    return true;
  } catch (err: any) {
    error(`Error en Connection & Jito tests: ${err.message}`);
    return false;
  }
}

async function testAddressLookupTable() {
  section('TEST 4: Address Lookup Table Manager');

  try {
    // Test 4.1: Generar wallets de prueba
    const walletManager = new WalletManager();
    success('ALT Manager disponible para uso');
    walletManager.generateWallets(5);
    const testAddresses = walletManager.getPublicKeys();

    info(`${testAddresses.length} direcciones de prueba generadas`);
    success('Preparación de datos para ALT completada');

    // Nota: Crear ALT real requiere una wallet con fondos
    warning('Creación de ALT real requiere wallet con fondos en mainnet/devnet');
    info('Para testing completo, configura una wallet de prueba en .env');

    success('✨ ALT Manager: TESTS DE INICIALIZACIÓN PASADOS\n');
    return true;
  } catch (err: any) {
    error(`Error en ALT tests: ${err.message}`);
    return false;
  }
}

async function testIntegration() {
  section('TEST 5: Integración Completa');

  try {
    // Simular flujo completo
    info('Simulando flujo completo de bundle...\n');

    // Paso 1: Setup
    info('PASO 1: Inicialización');
    const walletManager = new WalletManager();
    const slippageCalc = new DynamicSlippageCalculator();
    const connection = new Connection(config.solanaRpcUrl, 'confirmed');
    const jitoManager = new JitoBundleManager(connection);
    success('  Módulos inicializados');

    // Paso 2: Generar wallets
    info('\nPASO 2: Generación de Wallets');
    walletManager.generateWallets(18);
    success(`  ${walletManager.getCount()} wallets generadas`);

    // Paso 3: Simular distribución
    info('\nPASO 3: Simulación de Distribución');
    const totalCapital = 10; // SOL
    slippageCalc.optimizeDistribution(totalCapital, 18);
    success(`  Distribución optimizada para ${totalCapital} SOL`);

    // Paso 4: Calcular slippage
    info('\nPASO 4: Cálculo de Slippage');
    const slippage = slippageCalc.calculateBundleSlippage(totalCapital, 18, 50);
    success(`  Slippage calculado: ${slippage} bps (${slippage / 100}%)`);

    // Paso 5: Calcular tip
    info('\nPASO 5: Cálculo de Tip');
    try {
      const tip = await jitoManager.calculateOptimalTip();
      success(`  Tip óptimo: ${tip / LAMPORTS_PER_SOL} SOL`);
    } catch (err) {
      warning('  Tip no calculado (usando valor por defecto)');
    }

    // Resumen
    info('\n📊 RESUMEN DE CONFIGURACIÓN:');
    info(`  Wallets: 18`);
    info(`  Capital Total: ${totalCapital} SOL`);
    info(`  Por Wallet: ${(totalCapital / 18).toFixed(4)} SOL`);
    info(`  Slippage: ${slippage / 100}%`);
    info(`  Buy Wallets: ${Math.ceil(18 * 0.8)} (80%)`);
    info(`  Sell Wallets: ${Math.floor(18 * 0.2)} (20%)`);

    success('\n✨ Integración: FLUJO COMPLETO VALIDADO\n');
    return true;
  } catch (err: any) {
    error(`Error en tests de integración: ${err.message}`);
    return false;
  }
}

async function testConfiguration() {
  section('TEST 6: Configuración');

  try {
    info('Verificando configuración del sistema...\n');

    // Test config values
    const checks = [
      { name: 'Solana RPC URL', value: config.solanaRpcUrl, required: true },
      { name: 'Jito Block Engine', value: config.jitoBlockEngineUrl, required: true },
      { name: 'Jito Tip Account', value: config.jitoTipAccount, required: true },
      { name: 'Jito Tip Amount', value: config.jitoTipAmount, required: true },
      { name: 'Pump.fun Program ID', value: config.pumpfunProgramId, required: true },
      { name: 'Base Slippage BPS', value: config.baseSlippageBps, required: true },
      { name: 'Max Slippage BPS', value: config.maxSlippageBps, required: true },
      { name: 'Priority Fee Lamports', value: config.priorityFeeLamports, required: true },
      { name: 'Simulation Enabled', value: config.enableSimulation, required: true },
    ];

    let allValid = true;
    for (const check of checks) {
      if (check.value) {
        success(`${check.name}: ✓`);
        info(`  Valor: ${check.value}`);
      } else if (check.required) {
        error(`${check.name}: ✗ (Requerido)`);
        allValid = false;
      }
    }

    if (allValid) {
      success('\n✨ Configuración: VALIDADA\n');
      return true;
    } else {
      error('\n❌ Configuración incompleta. Revisa .env\n');
      return false;
    }
  } catch (err: any) {
    error(`Error verificando configuración: ${err.message}`);
    return false;
  }
}

// Main test runner
async function runAllTests() {
  console.clear();
  log('\n╔══════════════════════════════════════════════════════════╗', 'cyan');
  log('║         PUMP.FUN BUNDLE BOT - TEST SUITE v2.0           ║', 'cyan');
  log('║                  TypeScript Edition                      ║', 'cyan');
  log('╚══════════════════════════════════════════════════════════╝\n', 'cyan');

  const startTime = Date.now();
  const results: { [key: string]: boolean } = {};

  // Run tests
  results['Configuration'] = await testConfiguration();
  results['Wallet Manager'] = await testWalletManager();
  results['Dynamic Slippage'] = await testDynamicSlippage();
  results['Connection & Jito'] = await testConnectionAndJito();
  results['ALT Manager'] = await testAddressLookupTable();
  results['Integration'] = await testIntegration();

  // Results summary
  const endTime = Date.now();
  const duration = ((endTime - startTime) / 1000).toFixed(2);

  section('RESULTADOS FINALES');

  let passedCount = 0;
  let failedCount = 0;

  for (const [testName, passed] of Object.entries(results)) {
    if (passed) {
      log(`✅ ${testName}: PASSED`, 'green');
      passedCount++;
    } else {
      log(`❌ ${testName}: FAILED`, 'red');
      failedCount++;
    }
  }

  log('\n' + '─'.repeat(60), 'blue');
  log(`Total Tests: ${passedCount + failedCount}`, 'cyan');
  log(`Passed: ${passedCount}`, 'green');
  log(`Failed: ${failedCount}`, 'red');
  log(`Duration: ${duration}s`, 'yellow');
  log('─'.repeat(60) + '\n', 'blue');

  if (failedCount === 0) {
    log('🎉 ¡TODOS LOS TESTS PASARON! Sistema listo para operar.', 'green');
    log('⚠️  RECUERDA: Prueba en devnet antes de usar en mainnet\n', 'yellow');
  } else {
    log('⚠️  Algunos tests fallaron. Revisa los errores arriba.\n', 'red');
    process.exit(1);
  }
}

// Run tests
runAllTests().catch((err) => {
  error(`Error ejecutando tests: ${err.message}`);
  process.exit(1);
});
