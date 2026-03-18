const fs = require('fs');
const path = require('path');
const { Connection, LAMPORTS_PER_SOL } = require('@solana/web3.js');
const { buyToken } = require('./pumpportal-api');

// Colores para la consola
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

class PumpFunTest1Ciclo {
    constructor(tokenMint) {
        this.walletsFile = path.join(__dirname, 'wallets-test-1ciclo.json');
        this.data = this.loadWallets();
        
        if (!tokenMint && !this.data.config.tokenMint) {
            throw new Error('Debes proporcionar el token mint (contract address)');
        }
        
        this.tokenMint = tokenMint || this.data.config.tokenMint;
        this.connection = new Connection(this.data.config.rpcEndpoint, 'confirmed');
        this.solPrice = 0;
    }

    loadWallets() {
        try {
            const data = fs.readFileSync(this.walletsFile, 'utf8');
            return JSON.parse(data);
        } catch (error) {
            console.error(`${colors.red}Error al cargar wallets:${colors.reset}`, error.message);
            process.exit(1);
        }
    }

    saveWallets() {
        try {
            fs.writeFileSync(this.walletsFile, JSON.stringify(this.data, null, 2));
        } catch (error) {
            console.error(`${colors.red}Error al guardar wallets:${colors.reset}`, error.message);
        }
    }

    async getSolPrice() {
        try {
            const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd');
            const data = await response.json();
            return data.solana.usd;
        } catch (error) {
            console.log(`${colors.yellow}⚠ No se pudo obtener precio de SOL, usando fallback${colors.reset}`);
            return 130;
        }
    }

    async getWalletBalance(publicKey) {
        try {
            const balance = await this.connection.getBalance(publicKey);
            return balance / LAMPORTS_PER_SOL;
        } catch (error) {
            console.error(`${colors.red}Error al obtener balance:${colors.reset}`, error.message);
            return 0;
        }
    }

    getRandomAmount() {
        const min = this.data.config.minPurchaseAmountSOL;
        const max = this.data.config.maxPurchaseAmountSOL;
        return (Math.random() * (max - min) + min).toFixed(4);
    }

    getRandomDelay() {
        const min = this.data.config.minDelaySeconds;
        const max = this.data.config.maxDelaySeconds;
        return Math.floor(Math.random() * (max - min + 1) + min);
    }

    sleep(seconds) {
        return new Promise(resolve => setTimeout(resolve, seconds * 1000));
    }

    formatCurrency(amount) {
        return `$${amount.toFixed(2)}`;
    }

    formatSOL(amount) {
        return `${parseFloat(amount).toFixed(4)} SOL`;
    }

    printHeader() {
        console.clear();
        console.log(`${colors.bright}${colors.red}╔════════════════════════════════════════════════════════════════╗${colors.reset}`);
        console.log(`${colors.bright}${colors.red}║              TEST 1 CICLO - 3 COMPRAS DE $3                    ║${colors.reset}`);
        console.log(`${colors.bright}${colors.red}║                  ⚠️  DINERO REAL ⚠️                             ║${colors.reset}`);
        console.log(`${colors.bright}${colors.red}╚════════════════════════════════════════════════════════════════╝${colors.reset}`);
        console.log();
    }

    async executePurchase(wallet, amountSOL, delaySeconds, walletNumber) {
        const timestamp = new Date().toLocaleTimeString('es-ES');
        
        console.log();
        console.log(`${colors.bright}${colors.cyan}════════════════════════════════════════════════════════════════${colors.reset}`);
        console.log(`${colors.bright}${colors.yellow}COMPRA ${walletNumber}/3${colors.reset}`);
        console.log(`${colors.cyan}════════════════════════════════════════════════════════════════${colors.reset}`);
        console.log(`${colors.bright}${colors.cyan}⏳ Esperando ${delaySeconds} segundos...${colors.reset}`);
        await this.sleep(delaySeconds);
        
        const amountUSD = parseFloat(amountSOL) * this.solPrice;
        
        try {
            console.log(`${colors.yellow}⏳${colors.reset} ${colors.bright}[${timestamp}]${colors.reset} ${colors.blue}${wallet.name}${colors.reset}`);
            console.log(`${colors.cyan}  → Comprando ${colors.green}${this.formatSOL(amountSOL)}${colors.reset} (${colors.green}${this.formatCurrency(amountUSD)}${colors.reset})...`);
            
            const result = await buyToken(
                wallet,
                this.tokenMint,
                parseFloat(amountSOL),
                this.connection,
                {
                    slippage: this.data.config.slippage,
                    priorityFee: this.data.config.priorityFee,
                    pool: 'pump',
                    skipPreflight: true
                }
            );
            
            if (result.success) {
                wallet.currentBalance -= amountUSD;
                wallet.totalSpent += amountUSD;
                wallet.totalPurchases += 1;
                
                wallet.transactions.push({
                    timestamp: new Date().toISOString(),
                    type: 'buy',
                    amountSOL: parseFloat(amountSOL),
                    amountUSD: amountUSD,
                    signature: result.signature,
                    solPrice: this.solPrice
                });
                
                console.log(`${colors.green}✓${colors.reset} ${colors.bright}${colors.green}COMPRA EXITOSA${colors.reset}`);
                console.log(`  ${colors.cyan}├─${colors.reset} Signature: ${colors.bright}${result.signature}${colors.reset}`);
                console.log(`  ${colors.cyan}├─${colors.reset} Explorer: ${colors.blue}https://solscan.io/tx/${result.signature}${colors.reset}`);
                console.log(`  ${colors.cyan}└─${colors.reset} Gastado: ${colors.magenta}${this.formatCurrency(amountUSD)}${colors.reset}`);
                
                return { success: true, signature: result.signature, amountSOL, amountUSD };
            } else {
                throw new Error('Compra falló sin excepción');
            }
            
        } catch (error) {
            console.log(`${colors.red}✗${colors.reset} ${colors.bright}${colors.red}ERROR${colors.reset}`);
            console.log(`  ${colors.red}└─${colors.reset} ${error.message}`);
            return { success: false, error: error.message };
        }
    }

    async runTest() {
        this.printHeader();
        
        console.log(`${colors.yellow}⏳ Obteniendo precio de SOL...${colors.reset}`);
        this.solPrice = await this.getSolPrice();
        console.log(`${colors.green}✓ Precio de SOL: ${this.formatCurrency(this.solPrice)}${colors.reset}\n`);
        
        console.log(`${colors.bright}📋 Configuración del Test:${colors.reset}`);
        console.log(`  • Token: ${colors.cyan}${this.tokenMint}${colors.reset}`);
        console.log(`  • Wallets: ${colors.cyan}3${colors.reset}`);
        console.log(`  • Compra por wallet: ${colors.green}~$3 USD${colors.reset} (${this.formatSOL(this.data.config.minPurchaseAmountSOL)} - ${this.formatSOL(this.data.config.maxPurchaseAmountSOL)})`);
        console.log(`  • Total a gastar: ${colors.green}~$9 USD${colors.reset}`);
        console.log(`  • Ciclos: ${colors.yellow}1 CICLO ÚNICAMENTE${colors.reset}`);
        console.log();
        
        // Verificar balances antes
        console.log(`${colors.bright}💰 Balances Iniciales:${colors.reset}`);
        for (const wallet of this.data.wallets) {
            const balance = await this.getWalletBalance(wallet.publicKey);
            const balanceUSD = balance * this.solPrice;
            console.log(`  • ${colors.blue}${wallet.name}${colors.reset}: ${colors.green}${this.formatSOL(balance)}${colors.reset} ($${balanceUSD.toFixed(2)})`);
        }
        console.log();
        
        console.log(`${colors.red}${colors.bright}⚠️  INICIANDO EN 5 SEGUNDOS - TRANSACCIONES REALES ⚠️${colors.reset}`);
        await this.sleep(5);
        
        let successCount = 0;
        const results = [];
        
        // Ejecutar 3 compras (1 ciclo)
        for (let i = 0; i < this.data.wallets.length; i++) {
            const wallet = this.data.wallets[i];
            const amountSOL = this.getRandomAmount();
            const delay = i === 0 ? 0 : this.getRandomDelay(); // Primera sin delay
            
            const result = await this.executePurchase(wallet, amountSOL, delay, i + 1);
            results.push(result);
            
            if (result.success) {
                successCount++;
            }
        }
        
        this.saveWallets();
        
        // Resumen Final
        console.log();
        console.log(`${colors.bright}${colors.cyan}╔════════════════════════════════════════════════════════════════╗${colors.reset}`);
        console.log(`${colors.bright}${colors.cyan}║                      TEST COMPLETADO                           ║${colors.reset}`);
        console.log(`${colors.bright}${colors.cyan}╚════════════════════════════════════════════════════════════════╝${colors.reset}`);
        console.log();
        
        let totalSpent = 0;
        this.data.wallets.forEach(wallet => {
            totalSpent += wallet.totalSpent;
        });
        
        console.log(`${colors.bright}📊 Resultados:${colors.reset}`);
        console.log(`  • Compras exitosas: ${successCount === 3 ? colors.green : colors.red}${successCount}/3${colors.reset}`);
        console.log(`  • Total gastado: ${colors.magenta}${this.formatCurrency(totalSpent)}${colors.reset}`);
        console.log();
        
        console.log(`${colors.bright}💼 Estado Final:${colors.reset}`);
        for (const wallet of this.data.wallets) {
            const balance = await this.getWalletBalance(wallet.publicKey);
            console.log(`  • ${colors.blue}${wallet.name}${colors.reset}:`);
            console.log(`    └─ Balance: ${colors.green}${this.formatSOL(balance)}${colors.reset} | Gastado: ${colors.magenta}${this.formatCurrency(wallet.totalSpent)}${colors.reset}`);
        }
        console.log();
        
        console.log(`${colors.bright}🔗 Transacciones en Solscan:${colors.reset}`);
        results.forEach((result, i) => {
            if (result.success) {
                console.log(`  ${i + 1}. ${colors.blue}https://solscan.io/tx/${result.signature}${colors.reset}`);
            }
        });
        console.log();
        
        if (successCount === 3) {
            console.log(`${colors.green}${colors.bright}✓ TEST EXITOSO - 3 COMPRAS REALES COMPLETADAS${colors.reset}`);
        } else {
            console.log(`${colors.yellow}⚠ TEST PARCIAL - ${successCount}/3 compras exitosas${colors.reset}`);
        }
        console.log();
    }
}

// Iniciar test
const args = process.argv.slice(2);

if (args.length === 0) {
    console.log(`${colors.red}❌ Error: Debes proporcionar el token mint${colors.reset}`);
    console.log(`\n${colors.cyan}Uso:${colors.reset}`);
    console.log(`  node test-1ciclo.js <TOKEN_MINT>`);
    console.log(`\n${colors.cyan}Ejemplo:${colors.reset}`);
    console.log(`  node test-1ciclo.js 91WNez8D22NwBssQbkzjy4s2ipFrzpmn5hfvWVe2aY5p`);
    process.exit(1);
}

const tokenMint = args[0];

try {
    const tester = new PumpFunTest1Ciclo(tokenMint);
    tester.runTest().catch(error => {
        console.error(`${colors.red}Error fatal: ${error.message}${colors.reset}`);
        process.exit(1);
    });
} catch (error) {
    console.error(`${colors.red}Error al inicializar: ${error.message}${colors.reset}`);
    process.exit(1);
}
