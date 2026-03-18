const fs = require('fs');
const path = require('path');
const { Connection, LAMPORTS_PER_SOL, PublicKey } = require('@solana/web3.js');

const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m',
    magenta: '\x1b[35m',
    red: '\x1b[31m'
};

async function verifyRealMoneySetup() {
    console.log(`${colors.bright}${colors.red}╔════════════════════════════════════════════════════════════════╗${colors.reset}`);
    console.log(`${colors.bright}${colors.red}║             VERIFICACIÓN - DINERO REAL                         ║${colors.reset}`);
    console.log(`${colors.bright}${colors.red}║              ⚠️  NO ES SIMULACIÓN ⚠️                            ║${colors.reset}`);
    console.log(`${colors.bright}${colors.red}╚════════════════════════════════════════════════════════════════╝${colors.reset}`);
    console.log();

    // Cargar configuración
    const walletsFile = path.join(__dirname, 'wallets-volumen-escalonado.json');
    const data = JSON.parse(fs.readFileSync(walletsFile, 'utf8'));
    
    console.log(`${colors.yellow}⚠️  ADVERTENCIA: Este sistema usa DINERO REAL${colors.reset}`);
    console.log(`${colors.yellow}⚠️  Las transacciones son IRREVERSIBLES${colors.reset}`);
    console.log(`${colors.yellow}⚠️  Verifica TODO antes de ejecutar${colors.reset}`);
    console.log();

    // Verificar token mint
    console.log(`${colors.bright}[VERIFICACIÓN 1] Token Mint${colors.reset}`);
    if (!data.config.tokenMint || data.config.tokenMint === "") {
        console.log(`${colors.red}✗ ERROR: Token mint no configurado${colors.reset}`);
        console.log(`${colors.yellow}  └─ Edita wallets-volumen-escalonado.json y configura "tokenMint"${colors.reset}`);
        process.exit(1);
    } else {
        console.log(`${colors.green}✓${colors.reset} Token: ${colors.cyan}${data.config.tokenMint}${colors.reset}`);
    }
    console.log();

    // Obtener precio de SOL
    console.log(`${colors.bright}[VERIFICACIÓN 2] Precio de SOL${colors.reset}`);
    let solPrice = 0;
    try {
        const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd');
        const priceData = await response.json();
        solPrice = priceData.solana.usd;
        console.log(`${colors.green}✓${colors.reset} Precio actual: ${colors.green}$${solPrice.toFixed(2)} USD${colors.reset}`);
    } catch (error) {
        console.log(`${colors.red}✗${colors.reset} Error al obtener precio: ${error.message}`);
        process.exit(1);
    }
    console.log();

    // Verificar conexión a Solana
    console.log(`${colors.bright}[VERIFICACIÓN 3] Conexión a Solana${colors.reset}`);
    const connection = new Connection(data.config.rpcEndpoint, 'confirmed');
    try {
        const version = await connection.getVersion();
        console.log(`${colors.green}✓${colors.reset} Conectado a Solana ${colors.cyan}${version['solana-core']}${colors.reset}`);
        console.log(`${colors.green}✓${colors.reset} Red: ${colors.cyan}MAINNET (REAL)${colors.reset}`);
    } catch (error) {
        console.log(`${colors.red}✗${colors.reset} Error de conexión: ${error.message}`);
        process.exit(1);
    }
    console.log();

    // Verificar wallets y balances REALES
    console.log(`${colors.bright}[VERIFICACIÓN 4] Balances Reales en Blockchain${colors.reset}`);
    let totalSOL = 0;
    let walletsReady = 0;
    const minSOLNeeded = data.config.minPurchaseAmountSOL + 0.001; // + fee

    for (const wallet of data.wallets) {
        try {
            const publicKey = new PublicKey(wallet.publicKey);
            const balance = await connection.getBalance(publicKey);
            const balanceSOL = balance / LAMPORTS_PER_SOL;
            const balanceUSD = balanceSOL * solPrice;
            totalSOL += balanceSOL;

            console.log(`${colors.blue}${wallet.name}${colors.reset}`);
            console.log(`  └─ Public: ${colors.cyan}${wallet.publicKey}${colors.reset}`);
            console.log(`  └─ Balance REAL: ${colors.green}${balanceSOL.toFixed(6)} SOL${colors.reset} (${colors.green}$${balanceUSD.toFixed(2)} USD${colors.reset})`);
            
            if (balanceSOL >= minSOLNeeded) {
                console.log(`  └─ Estado: ${colors.green}✓ LISTO PARA OPERAR${colors.reset}`);
                walletsReady++;
            } else {
                console.log(`  └─ Estado: ${colors.red}✗ FONDOS INSUFICIENTES${colors.reset}`);
                console.log(`  └─ Necesitas mínimo: ${colors.yellow}${minSOLNeeded.toFixed(6)} SOL${colors.reset} ($${(minSOLNeeded * solPrice).toFixed(2)} USD)`);
            }
        } catch (error) {
            console.log(`${colors.red}✗${colors.reset} Error al verificar ${wallet.name}: ${error.message}`);
        }
        console.log();
    }

    const totalUSD = totalSOL * solPrice;
    console.log(`${colors.bright}Balance Total Real:${colors.reset} ${colors.green}${totalSOL.toFixed(6)} SOL${colors.reset} (${colors.green}$${totalUSD.toFixed(2)} USD${colors.reset})`);
    console.log();

    // Configuración de compra
    console.log(`${colors.bright}[VERIFICACIÓN 5] Configuración de Compras REALES${colors.reset}`);
    const minUSD = data.config.minPurchaseAmountSOL * solPrice;
    const maxUSD = data.config.maxPurchaseAmountSOL * solPrice;
    
    console.log(`  • Rango por compra: ${colors.yellow}${data.config.minPurchaseAmountSOL.toFixed(4)} - ${data.config.maxPurchaseAmountSOL.toFixed(4)} SOL${colors.reset}`);
    console.log(`  • Equivalente USD: ${colors.yellow}$${minUSD.toFixed(2)} - $${maxUSD.toFixed(2)} USD${colors.reset}`);
    console.log(`  • Intervalo: ${colors.yellow}${data.config.minDelaySeconds}-${data.config.maxDelaySeconds} segundos${colors.reset}`);
    console.log(`  • Slippage: ${colors.yellow}${data.config.slippage}%${colors.reset}`);
    console.log(`  • Priority Fee: ${colors.yellow}${data.config.priorityFee} SOL${colors.reset} ($${(data.config.priorityFee * solPrice).toFixed(4)} USD)`);
    console.log();

    // Estimación de ciclos
    const avgPurchaseSOL = (data.config.minPurchaseAmountSOL + data.config.maxPurchaseAmountSOL) / 2;
    const solPerCycle = avgPurchaseSOL * data.wallets.length;
    const maxCycles = Math.floor(totalSOL / solPerCycle);
    
    console.log(`${colors.bright}[ESTIMACIÓN] Ciclos Posibles${colors.reset}`);
    console.log(`  • SOL por ciclo: ${colors.cyan}~${solPerCycle.toFixed(4)} SOL${colors.reset} ($${(solPerCycle * solPrice).toFixed(2)} USD)`);
    console.log(`  • Ciclos estimados: ${colors.cyan}~${maxCycles} ciclos${colors.reset}`);
    console.log(`  • Total a gastar: ${colors.cyan}~${totalSOL.toFixed(4)} SOL${colors.reset} ($${totalUSD.toFixed(2)} USD)`);
    console.log();

    // Resumen final
    console.log(`${colors.bright}${colors.red}╔════════════════════════════════════════════════════════════════╗${colors.reset}`);
    console.log(`${colors.bright}${colors.red}║                    RESUMEN DE VERIFICACIÓN                     ║${colors.reset}`);
    console.log(`${colors.bright}${colors.red}╚════════════════════════════════════════════════════════════════╝${colors.reset}`);
    console.log();
    
    console.log(`${colors.bright}Estado del Sistema:${colors.reset}`);
    console.log(`  • Token configurado: ${data.config.tokenMint ? colors.green + '✓' : colors.red + '✗'}${colors.reset}`);
    console.log(`  • Red Solana: ${colors.green}✓ MAINNET (REAL)${colors.reset}`);
    console.log(`  • Wallets listas: ${walletsReady === 3 ? colors.green : colors.red}${walletsReady}/3${colors.reset}`);
    console.log(`  • Balance total: ${colors.cyan}${totalSOL.toFixed(6)} SOL${colors.reset} ($${totalUSD.toFixed(2)} USD)`);
    console.log();

    if (walletsReady === 3) {
        console.log(`${colors.green}${colors.bright}✓ SISTEMA LISTO PARA OPERAR CON DINERO REAL${colors.reset}`);
        console.log();
        console.log(`${colors.cyan}Para ejecutar:${colors.reset}`);
        console.log(`  ${colors.bright}node volumen-pumpfun.js ${data.config.tokenMint}${colors.reset}`);
        console.log();
        console.log(`${colors.yellow}RECUERDA: Las transacciones son REALES e IRREVERSIBLES${colors.reset}`);
    } else {
        console.log(`${colors.red}${colors.bright}✗ NO LISTO: Necesitas fondear las wallets${colors.reset}`);
        console.log();
        console.log(`${colors.yellow}Pasos para fondear:${colors.reset}`);
        data.wallets.forEach((wallet, i) => {
            console.log(`  ${i + 1}. Envía ${minSOLNeeded.toFixed(6)} SOL a:`);
            console.log(`     ${colors.cyan}${wallet.publicKey}${colors.reset}`);
        });
    }
    
    console.log();
}

verifyRealMoneySetup().catch(error => {
    console.error(`${colors.red}Error fatal: ${error.message}${colors.reset}`);
    process.exit(1);
});
