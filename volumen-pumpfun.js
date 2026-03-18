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

class PumpFunVolumeGenerator {
    constructor(tokenMint) {
        this.walletsFile = path.join(__dirname, 'wallets-volumen-escalonado.json');
        this.data = this.loadWallets();
        
        // Validar que tokenMint esté configurado
        if (!tokenMint && !this.data.config.tokenMint) {
            throw new Error('Debes proporcionar el token mint (contract address)');
        }
        
        this.tokenMint = tokenMint || this.data.config.tokenMint;
        this.connection = new Connection(this.data.config.rpcEndpoint, 'confirmed');
        this.cycleCount = 0;
        this.isRunning = false;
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
            console.log(`${colors.yellow}⚠ No se pudo obtener precio de SOL, usando último conocido${colors.reset}`);
            return this.solPrice || 100; // Fallback
        }
    }

    async getWalletBalance(publicKey) {
        try {
            const { PublicKey } = require('@solana/web3.js');
            const pubKey = typeof publicKey === 'string' ? new PublicKey(publicKey) : publicKey;
            const balance = await this.connection.getBalance(pubKey);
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
        console.log(`${colors.bright}${colors.cyan}╔════════════════════════════════════════════════════════════════╗${colors.reset}`);
        console.log(`${colors.bright}${colors.cyan}║        GENERADOR DE VOLUMEN PUMP.FUN - 3 WALLETS              ║${colors.reset}`);
        console.log(`${colors.bright}${colors.cyan}╚════════════════════════════════════════════════════════════════╝${colors.reset}`);
        console.log();
    }

    async printWalletStatus() {
        console.log(`${colors.bright}${colors.yellow}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`);
        console.log(`${colors.bright}ESTADO DE LAS WALLETS${colors.reset}`);
        console.log(`${colors.yellow}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`);
        
        for (const wallet of this.data.wallets) {
            const realBalance = await this.getWalletBalance(wallet.publicKey);
            const realBalanceUSD = realBalance * this.solPrice;
            
            console.log();
            console.log(`${colors.bright}${colors.blue}[${wallet.name}]${colors.reset}`);
            console.log(`  🔑 Public Key:       ${colors.cyan}${wallet.publicKey.substring(0, 20)}...${colors.reset}`);
            console.log(`  💰 Balance Real:     ${colors.green}${this.formatSOL(realBalance)}${colors.reset} (${this.formatCurrency(realBalanceUSD)})`);
            console.log(`  💸 Total Gastado:    ${colors.magenta}${this.formatCurrency(wallet.totalSpent)}${colors.reset}`);
            console.log(`  🛒 Total Compras:    ${colors.yellow}${wallet.totalPurchases}${colors.reset}`);
        }
        
        console.log();
        console.log(`${colors.yellow}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`);
    }

    async executePurchase(wallet, amountSOL, delaySeconds) {
        const timestamp = new Date().toLocaleTimeString('es-ES');
        
        console.log();
        console.log(`${colors.bright}${colors.cyan}⏳ Esperando ${delaySeconds} segundos...${colors.reset}`);
        await this.sleep(delaySeconds);
        
        const amountUSD = parseFloat(amountSOL) * this.solPrice;
        
        try {
            console.log(`${colors.yellow}⏳${colors.reset} ${colors.bright}[${timestamp}]${colors.reset} ${colors.blue}${wallet.name}${colors.reset} → Comprando ${colors.green}${this.formatSOL(amountSOL)}${colors.reset} (${this.formatCurrency(amountUSD)})...`);
            
            // Ejecutar compra con PumpPortal API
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
                // Actualizar estadísticas
                wallet.totalSpent += amountUSD;
                wallet.totalPurchases += 1;
                
                // Guardar transacción
                wallet.transactions.push({
                    timestamp: new Date().toISOString(),
                    type: 'buy',
                    amountSOL: parseFloat(amountSOL),
                    amountUSD: amountUSD,
                    signature: result.signature,
                    solPrice: this.solPrice
                });
                
                console.log(`${colors.green}✓${colors.reset} ${colors.bright}[${timestamp}]${colors.reset} ${colors.green}Compra exitosa${colors.reset}`);
                console.log(`  └─ Signature: ${colors.cyan}${result.signature}${colors.reset}`);
                console.log(`  └─ Explorer: ${colors.blue}https://solscan.io/tx/${result.signature}${colors.reset}`);
                console.log(`  └─ Gastado: ${colors.magenta}${this.formatCurrency(amountUSD)}${colors.reset}`);
                
                return { success: true, signature: result.signature, amountSOL, amountUSD };
            } else {
                throw new Error('Compra falló sin excepción');
            }
            
        } catch (error) {
            console.log(`${colors.red}✗${colors.reset} ${colors.bright}[${timestamp}]${colors.reset} ${colors.red}Error en ${wallet.name}${colors.reset}`);
            console.log(`  └─ ${colors.red}${error.message}${colors.reset}`);
            
            return { success: false, error: error.message };
        }
    }

    async runCycle() {
        this.cycleCount++;
        
        console.log();
        console.log(`${colors.bright}${colors.magenta}╔════════════════════════════════════════════════════════════════╗${colors.reset}`);
        console.log(`${colors.bright}${colors.magenta}║                    CICLO #${this.cycleCount.toString().padStart(3, '0')} INICIADO                       ║${colors.reset}`);
        console.log(`${colors.bright}${colors.magenta}╚════════════════════════════════════════════════════════════════╝${colors.reset}`);
        
        let successCount = 0;
        const results = [];
        
        // Ejecutar compras una por una
        for (let i = 0; i < this.data.wallets.length; i++) {
            const wallet = this.data.wallets[i];
            const amountSOL = this.getRandomAmount();
            const delay = i === 0 ? 0 : this.getRandomDelay(); // Primera wallet sin delay
            
            const result = await this.executePurchase(wallet, amountSOL, delay);
            results.push(result);
            
            if (result.success) {
                successCount++;
            }
        }
        
        // Guardar estado actualizado
        this.saveWallets();
        
        // Mostrar resumen del ciclo
        console.log();
        console.log(`${colors.bright}${colors.magenta}╔════════════════════════════════════════════════════════════════╗${colors.reset}`);
        console.log(`${colors.bright}${colors.magenta}║                  CICLO #${this.cycleCount.toString().padStart(3, '0')} COMPLETADO                     ║${colors.reset}`);
        console.log(`${colors.bright}${colors.magenta}║                  Exitosas: ${successCount}/${this.data.wallets.length}                                 ║${colors.reset}`);
        console.log(`${colors.bright}${colors.magenta}╚════════════════════════════════════════════════════════════════╝${colors.reset}`);
        
        await this.printWalletStatus();
        
        return successCount > 0;
    }

    async start(maxCycles = null) {
        this.isRunning = true;
        this.printHeader();
        
        // Obtener precio de SOL
        console.log(`${colors.yellow}⏳ Obteniendo precio de SOL...${colors.reset}`);
        this.solPrice = await this.getSolPrice();
        console.log(`${colors.green}✓ Precio de SOL: ${this.formatCurrency(this.solPrice)}${colors.reset}\n`);
        
        console.log(`${colors.bright}📋 Configuración:${colors.reset}`);
        console.log(`  • Token Mint: ${colors.cyan}${this.tokenMint}${colors.reset}`);
        console.log(`  • Wallets: ${colors.cyan}${this.data.wallets.length}${colors.reset}`);
        console.log(`  • Rango de compra: ${colors.green}${this.formatSOL(this.data.config.minPurchaseAmountSOL)} - ${this.formatSOL(this.data.config.maxPurchaseAmountSOL)}${colors.reset}`);
        const minUSD = this.data.config.minPurchaseAmountSOL * this.solPrice;
        const maxUSD = this.data.config.maxPurchaseAmountSOL * this.solPrice;
        console.log(`  • Rango en USD: ${colors.green}${this.formatCurrency(minUSD)} - ${this.formatCurrency(maxUSD)}${colors.reset}`);
        console.log(`  • Intervalo: ${colors.yellow}${this.data.config.minDelaySeconds}-${this.data.config.maxDelaySeconds} segundos${colors.reset}`);
        console.log(`  • Slippage: ${colors.yellow}${this.data.config.slippage}%${colors.reset}`);
        console.log(`  • Priority Fee: ${colors.yellow}${this.formatSOL(this.data.config.priorityFee)}${colors.reset}`);
        
        if (maxCycles) {
            console.log(`  • Ciclos máximos: ${colors.cyan}${maxCycles}${colors.reset}`);
        } else {
            console.log(`  • Modo: ${colors.cyan}Continuo (Ctrl+C para detener)${colors.reset}`);
        }
        
        await this.printWalletStatus();
        
        console.log();
        console.log(`${colors.green}${colors.bright}▶ Iniciando operaciones AHORA...${colors.reset}`);
        console.log();
        
        while (this.isRunning) {
            const canContinue = await this.runCycle();
            
            if (maxCycles && this.cycleCount >= maxCycles) {
                console.log();
                console.log(`${colors.green}${colors.bright}✓ Ciclos completados: ${this.cycleCount}/${maxCycles}${colors.reset}`);
                break;
            }
            
            // Actualizar precio de SOL cada ciclo
            this.solPrice = await this.getSolPrice();
            
            // Pequeña pausa entre ciclos
            await this.sleep(3);
        }
        
        await this.printFinalSummary();
    }

    async printFinalSummary() {
        console.log();
        console.log(`${colors.bright}${colors.cyan}╔════════════════════════════════════════════════════════════════╗${colors.reset}`);
        console.log(`${colors.bright}${colors.cyan}║                      RESUMEN FINAL                             ║${colors.reset}`);
        console.log(`${colors.bright}${colors.cyan}╚════════════════════════════════════════════════════════════════╝${colors.reset}`);
        console.log();
        
        let totalSpent = 0;
        let totalPurchases = 0;
        let totalSOLSpent = 0;
        
        this.data.wallets.forEach(wallet => {
            totalSpent += wallet.totalSpent;
            totalPurchases += wallet.totalPurchases;
            wallet.transactions.forEach(tx => {
                if (tx.type === 'buy') {
                    totalSOLSpent += tx.amountSOL;
                }
            });
        });
        
        const avgPurchase = totalPurchases > 0 ? totalSpent / totalPurchases : 0;
        const avgSOL = totalPurchases > 0 ? totalSOLSpent / totalPurchases : 0;
        
        console.log(`${colors.bright}📊 Estadísticas Globales:${colors.reset}`);
        console.log(`  • Token: ${colors.cyan}${this.tokenMint}${colors.reset}`);
        console.log(`  • Total de ciclos: ${colors.cyan}${this.cycleCount}${colors.reset}`);
        console.log(`  • Total de compras: ${colors.green}${totalPurchases}${colors.reset}`);
        console.log(`  • Total gastado: ${colors.magenta}${this.formatCurrency(totalSpent)}${colors.reset} (${this.formatSOL(totalSOLSpent)})`);
        console.log(`  • Compra promedio: ${colors.yellow}${this.formatCurrency(avgPurchase)}${colors.reset} (${this.formatSOL(avgSOL)})`);
        console.log();
        
        console.log(`${colors.bright}💼 Estado Final por Wallet:${colors.reset}`);
        for (const wallet of this.data.wallets) {
            const realBalance = await this.getWalletBalance(wallet.publicKey);
            console.log(`  ${colors.blue}${wallet.name}${colors.reset}:`);
            console.log(`    └─ Balance real: ${colors.green}${this.formatSOL(realBalance)}${colors.reset}`);
            console.log(`    └─ Compras: ${colors.yellow}${wallet.totalPurchases}${colors.reset} | Gastado: ${colors.magenta}${this.formatCurrency(wallet.totalSpent)}${colors.reset}`);
        }
        
        console.log();
        console.log(`${colors.green}${colors.bright}✓ Sesión finalizada correctamente${colors.reset}`);
        console.log();
    }

    stop() {
        this.isRunning = false;
    }
}

// Manejo de señales para detener gracefully
let generator = null;

process.on('SIGINT', () => {
    console.log(`\n${colors.yellow}⚠ Deteniendo operaciones...${colors.reset}`);
    if (generator) {
        generator.stop();
    }
});

// Iniciar generador
const args = process.argv.slice(2);

if (args.length === 0) {
    console.log(`${colors.red}❌ Error: Debes proporcionar el token mint (contract address)${colors.reset}`);
    console.log(`\n${colors.cyan}Uso:${colors.reset}`);
    console.log(`  node volumen-pumpfun.js <TOKEN_MINT> [CICLOS_MAXIMOS]`);
    console.log(`\n${colors.cyan}Ejemplo:${colors.reset}`);
    console.log(`  node volumen-pumpfun.js 91WNez8D22NwBssQbkzjy4s2ipFrzpmn5hfvWVe2aY5p`);
    console.log(`  node volumen-pumpfun.js 91WNez8D22NwBssQbkzjy4s2ipFrzpmn5hfvWVe2aY5p 10`);
    process.exit(1);
}

const tokenMint = args[0];
const maxCycles = args[1] ? parseInt(args[1]) : null;

try {
    generator = new PumpFunVolumeGenerator(tokenMint);
    
    if (maxCycles) {
        console.log(`${colors.cyan}Ejecutando ${maxCycles} ciclos en token ${tokenMint}...${colors.reset}\n`);
    } else {
        console.log(`${colors.cyan}Ejecutando en modo continuo en token ${tokenMint}...${colors.reset}\n`);
    }
    
    generator.start(maxCycles).catch(error => {
        console.error(`${colors.red}Error fatal: ${error.message}${colors.reset}`);
        process.exit(1);
    });
    
} catch (error) {
    console.error(`${colors.red}Error al inicializar: ${error.message}${colors.reset}`);
    process.exit(1);
}
