const { Connection, LAMPORTS_PER_SOL, PublicKey } = require('@solana/web3.js');
const fs = require('fs');
const path = require('path');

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

async function testPumpFunConnection() {
    console.log(`${colors.bright}${colors.cyan}╔════════════════════════════════════════════════════════════════╗${colors.reset}`);
    console.log(`${colors.bright}${colors.cyan}║           TEST DE CONEXIÓN - PUMPFUN API                       ║${colors.reset}`);
    console.log(`${colors.bright}${colors.cyan}╚════════════════════════════════════════════════════════════════╝${colors.reset}`);
    console.log();

    // Cargar wallets
    const walletsFile = path.join(__dirname, 'wallets-volumen-escalonado.json');
    const data = JSON.parse(fs.readFileSync(walletsFile, 'utf8'));
    
    // Test 1: Conexión a Solana
    console.log(`${colors.yellow}[TEST 1]${colors.reset} Probando conexión a Solana...`);
    const connection = new Connection(data.config.rpcEndpoint, 'confirmed');
    
    try {
        const version = await connection.getVersion();
        console.log(`${colors.green}✓${colors.reset} Conexión exitosa a Solana`);
        console.log(`  └─ Versión: ${colors.cyan}${version['solana-core']}${colors.reset}`);
    } catch (error) {
        console.log(`${colors.red}✗${colors.reset} Error de conexión: ${error.message}`);
        return;
    }
    console.log();

    // Test 2: Verificar wallets
    console.log(`${colors.yellow}[TEST 2]${colors.reset} Verificando wallets...`);
    for (let i = 0; i < data.wallets.length; i++) {
        const wallet = data.wallets[i];
        try {
            const publicKey = new PublicKey(wallet.publicKey);
            const balance = await connection.getBalance(publicKey);
            const balanceSOL = balance / LAMPORTS_PER_SOL;
            
            console.log(`${colors.green}✓${colors.reset} ${colors.blue}${wallet.name}${colors.reset}`);
            console.log(`  └─ Public Key: ${colors.cyan}${wallet.publicKey}${colors.reset}`);
            console.log(`  └─ Balance: ${colors.green}${balanceSOL.toFixed(4)} SOL${colors.reset}`);
            
            if (balanceSOL < 0.02) {
                console.log(`  └─ ${colors.red}⚠ ADVERTENCIA: Balance bajo, necesitas al menos 0.02 SOL${colors.reset}`);
            }
        } catch (error) {
            console.log(`${colors.red}✗${colors.reset} Error en ${wallet.name}: ${error.message}`);
        }
    }
    console.log();

    // Test 3: Verificar PumpPortal API
    console.log(`${colors.yellow}[TEST 3]${colors.reset} Probando PumpPortal API...`);
    try {
        const response = await fetch('https://pumpportal.fun/api/trade-local', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                publicKey: data.wallets[0].publicKey,
                action: 'buy',
                mint: 'TEST_MINT_INVALID',
                denominatedInSol: 'true',
                amount: 0.01,
                slippage: 10,
                priorityFee: 0.0005,
                pool: 'pump'
            })
        });
        
        console.log(`${colors.green}✓${colors.reset} PumpPortal API responde`);
        console.log(`  └─ Status: ${colors.cyan}${response.status}${colors.reset}`);
        
        if (response.status === 400) {
            console.log(`  └─ ${colors.yellow}(Status 400 es normal para token de prueba inválido)${colors.reset}`);
        }
    } catch (error) {
        console.log(`${colors.red}✗${colors.reset} Error al conectar con PumpPortal API: ${error.message}`);
    }
    console.log();

    // Test 4: Obtener precio de SOL
    console.log(`${colors.yellow}[TEST 4]${colors.reset} Obteniendo precio de SOL...`);
    try {
        const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd');
        const priceData = await response.json();
        const solPrice = priceData.solana.usd;
        
        console.log(`${colors.green}✓${colors.reset} Precio de SOL obtenido`);
        console.log(`  └─ Precio: ${colors.green}$${solPrice.toFixed(2)} USD${colors.reset}`);
        
        // Calcular valor aproximado de compras
        const minUSD = data.config.minPurchaseAmountSOL * solPrice;
        const maxUSD = data.config.maxPurchaseAmountSOL * solPrice;
        
        console.log();
        console.log(`${colors.cyan}Rango de compras configurado:${colors.reset}`);
        console.log(`  • SOL: ${colors.yellow}${data.config.minPurchaseAmountSOL} - ${data.config.maxPurchaseAmountSOL} SOL${colors.reset}`);
        console.log(`  • USD: ${colors.yellow}$${minUSD.toFixed(2)} - $${maxUSD.toFixed(2)} USD${colors.reset}`);
        
    } catch (error) {
        console.log(`${colors.red}✗${colors.reset} Error al obtener precio: ${error.message}`);
    }
    console.log();

    // Resumen
    console.log(`${colors.bright}${colors.cyan}╔════════════════════════════════════════════════════════════════╗${colors.reset}`);
    console.log(`${colors.bright}${colors.cyan}║                      RESUMEN DEL TEST                          ║${colors.reset}`);
    console.log(`${colors.bright}${colors.cyan}╚════════════════════════════════════════════════════════════════╝${colors.reset}`);
    console.log();
    
    // Calcular balance total
    let totalSOL = 0;
    for (const wallet of data.wallets) {
        try {
            const publicKey = new PublicKey(wallet.publicKey);
            const balance = await connection.getBalance(publicKey);
            totalSOL += balance / LAMPORTS_PER_SOL;
        } catch (error) {
            // ignorar
        }
    }
    
    const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd');
    const priceData = await response.json();
    const solPrice = priceData.solana.usd;
    const totalUSD = totalSOL * solPrice;
    
    console.log(`${colors.bright}Balance Total:${colors.reset}`);
    console.log(`  • ${colors.green}${totalSOL.toFixed(4)} SOL${colors.reset}`);
    console.log(`  • ${colors.green}$${totalUSD.toFixed(2)} USD${colors.reset}`);
    console.log();
    
    const minPurchase = data.config.minPurchaseAmountSOL;
    const maxCycles = Math.floor(totalSOL / (minPurchase * data.wallets.length));
    
    console.log(`${colors.bright}Estimación de ciclos posibles:${colors.reset}`);
    console.log(`  • ${colors.cyan}~${maxCycles} ciclos completos${colors.reset} (aproximado)`);
    console.log();
    
    console.log(`${colors.green}${colors.bright}✓ Todos los tests completados${colors.reset}`);
    console.log();
    console.log(`${colors.yellow}Para ejecutar el bot:${colors.reset}`);
    console.log(`  ${colors.cyan}node volumen-pumpfun.js <TOKEN_MINT>${colors.reset}`);
    console.log();
    console.log(`${colors.yellow}Ejemplo:${colors.reset}`);
    console.log(`  ${colors.cyan}node volumen-pumpfun.js 91WNez8D22NwBssQbkzjy4s2ipFrzpmn5hfvWVe2aY5p${colors.reset}`);
    console.log();
}

testPumpFunConnection().catch(error => {
    console.error(`${colors.red}Error fatal: ${error.message}${colors.reset}`);
    process.exit(1);
});
