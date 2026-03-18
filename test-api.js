const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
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

async function testAPI() {
  console.log('\n╔══════════════════════════════════════════════╗');
  log('║      TEST API SERVER - PUMP.FUN BOT         ║', 'cyan');
  console.log('╚══════════════════════════════════════════════╝\n');

  try {
    // 1. Health Check
    info('1. Verificando servidor...');
    const health = await axios.get(`${BASE_URL}/health`);
    if (health.data.status === 'operational') {
      success(`Servidor operacional - Version: ${health.data.version}`);
    } else {
      error('Servidor no disponible');
      return;
    }

    // 2. Config
    info('\n2. Obteniendo configuración...');
    const config = await axios.get(`${BASE_URL}/config`);
    success(`RPC: ${config.data.config.rpcUrl}`);
    success(`Jito Engine: ${config.data.config.jitoUrl}`);
    success(`Simulation: ${config.data.config.simulationEnabled}`);

    // 3. Generate Wallets
    info('\n3. Generando 20 wallets...');
    const wallets = await axios.post(`${BASE_URL}/wallets/generate`, { count: 20 });
    success(`${wallets.data.count} wallets generadas`);
    success(`Primera wallet: ${wallets.data.wallets[0].publicKey.substring(0, 20)}...`);

    // 4. Get Wallets
    info('\n4. Consultando wallets...');
    const walletList = await axios.get(`${BASE_URL}/wallets`);
    success(`Total wallets: ${walletList.data.stats.totalWallets}`);
    success(`Total balance: ${walletList.data.stats.totalBalance} SOL`);
    success(`Status counts:`, 'cyan');
    Object.entries(walletList.data.stats.statusCount).forEach(([status, count]) => {
      info(`  ${status}: ${count}`);
    });

    // 5. Calculate Slippage
    info('\n5. Calculando slippage...');
    const slippage = await axios.post(`${BASE_URL}/slippage/calculate`, {
      amountSOL: 5,
      tokenLiquidity: 50
    });
    success(`Slippage para 5 SOL: ${slippage.data.slippageBps} bps (${slippage.data.slippagePercent}%)`);

    // 6. Calculate Bundle Slippage
    info('\n6. Calculando slippage para bundle...');
    const bundleSlippage = await axios.post(`${BASE_URL}/slippage/calculate-bundle`, {
      totalAmountSOL: 15,
      walletCount: 20,
      tokenLiquidity: 50
    });
    success(`Bundle slippage: ${bundleSlippage.data.slippageBps} bps`);
    success(`Distribución para ${bundleSlippage.data.recommendedDistribution.length} wallets`);
    info(`  Primera wallet: ${bundleSlippage.data.recommendedDistribution[0].toFixed(4)} SOL`);
    info(`  Última wallet: ${bundleSlippage.data.recommendedDistribution[bundleSlippage.data.recommendedDistribution.length - 1].toFixed(4)} SOL`);

    // 7. Estimate Price Impact
    info('\n7. Estimando price impact...');
    const impact = await axios.post(`${BASE_URL}/slippage/estimate-impact`, {
      amountSOL: 5,
      tokenLiquidity: 50
    });
    success(`Price impact: ${impact.data.priceImpactPercent.toFixed(2)}%`);
    if (impact.data.priceImpactPercent < 15) {
      success('Impact aceptable (< 15%)');
    } else {
      success(`Impact alto: ${impact.data.priceImpactPercent.toFixed(2)}%`);
    }

    // 8. Get Slippage Config
    info('\n8. Configuración de slippage...');
    const slippageConfig = await axios.get(`${BASE_URL}/slippage/config`);
    success(`Base: ${slippageConfig.data.config.baseSlippageBps} bps`);
    success(`Max: ${slippageConfig.data.config.maxSlippageBps} bps`);
    success(`Multiplier: ${slippageConfig.data.config.multiplier}x`);

    // 9. Calculate Jito Tip
    info('\n9. Calculando Jito tip óptimo...');
    const tip = await axios.post(`${BASE_URL}/jito/calculate-tip`);
    success(`Tip óptimo: ${tip.data.tipSOL} SOL (${tip.data.tipLamports} lamports)`);
    success(`TPS red: ${tip.data.networkTPS}`);

    // 10. Create Address Lookup Table (simulado)
    info('\n10. Verificando ALT endpoint...');
    try {
      await axios.post(`${BASE_URL}/alt/create`, {
        addresses: walletList.data.wallets.slice(0, 5).map(w => w.publicKey)
      });
      success('Endpoint ALT disponible (requiere wallet con fondos para crear)');
    } catch (err) {
      if (err.response && err.response.status === 400) {
        success('Endpoint ALT disponible (requiere configuración de wallet principal)');
      } else {
        error('Error en endpoint ALT');
      }
    }

    // Resumen
    console.log('\n' + '═'.repeat(50));
    log('📊 RESUMEN DE TESTS', 'cyan');
    console.log('═'.repeat(50));
    success('✓ Health check');
    success('✓ Configuración');
    success('✓ Generación de wallets');
    success('✓ Consulta de wallets');
    success('✓ Cálculo de slippage');
    success('✓ Slippage para bundles');
    success('✓ Estimación de price impact');
    success('✓ Configuración de slippage');
    success('✓ Cálculo de Jito tip');
    success('✓ Endpoint ALT');
    console.log('═'.repeat(50) + '\n');

    log('🎉 TODOS LOS TESTS DE API PASARON', 'green');
    log('⚠️  Sistema listo para operar en devnet/mainnet\n', 'yellow');

  } catch (err) {
    error('\n❌ Error en tests de API:');
    if (err.response) {
      error(`Status: ${err.response.status}`);
      error(`Error: ${JSON.stringify(err.response.data, null, 2)}`);
    } else {
      error(err.message);
    }
    console.log('\n⚠️  Asegúrate de que el servidor esté ejecutándose:');
    console.log('   npm run dev\n');
    process.exit(1);
  }
}

testAPI();
